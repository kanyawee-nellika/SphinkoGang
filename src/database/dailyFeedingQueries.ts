
import { getFeedingDayInfo } from '@/utils/feedingPlan';
import type { SQLiteDatabase } from 'expo-sqlite';

export type FeedingMeal = 'MORNING' | 'EVENING';

export type DailyFeedingRecord = {
    id: string;
    cat_id: string;
    cat_name: string;
    meal: FeedingMeal;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    daily_feeding_item_id: string;
    food_name: string;
    planned_quantity: number;
    actual_quantity: number | null;
    unit: string;
};

export async function getDailyFeedingRecords(
    db: SQLiteDatabase,
    date: string
) {
    return db.getAllAsync<DailyFeedingRecord>(
        `SELECT
       df.id,
       df.cat_id,
       c.name AS cat_name,
       df.meal,
       df.status,
       dfi.id AS daily_feeding_item_id,
       f.name AS food_name,
       dfi.planned_quantity,
       fl.actual_quantity,
       dfi.unit
     FROM daily_feedings df
     INNER JOIN cats c
       ON c.id = df.cat_id
     INNER JOIN daily_feeding_items dfi
       ON dfi.daily_feeding_id = df.id
     INNER JOIN foods f
       ON f.id = dfi.food_id
     LEFT JOIN feeding_logs fl
       ON fl.daily_feeding_item_id = dfi.id
     WHERE df.feeding_date = ?
       AND c.care_type = 'NORMAL'
     ORDER BY
       c.name,
       CASE df.meal
         WHEN 'MORNING' THEN 1
         ELSE 2
       END`,
        [date]
    );
}

export async function saveFeedingStatus(
    db: SQLiteDatabase,
    date: string,
    catId: string,
    meal: FeedingMeal,
    completed: boolean
) {
    const id = `feeding-${date}-${catId}-${meal}`;

    await db.runAsync(
        `INSERT INTO daily_feedings (
       id,
       feeding_date,
       cat_id,
       meal,
       status
     )
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(feeding_date, cat_id, meal)
     DO UPDATE SET status = excluded.status`,
        [
            id,
            date,
            catId,
            meal,
            completed ? 'COMPLETED' : 'PENDING',
        ]
    );
}


export async function ensureDailyFeedingRecords(
    db: SQLiteDatabase,
    date: string
) {
    // 1. Create daily feeding sessions for five normal cats
    await db.runAsync(
        `INSERT OR IGNORE INTO daily_feedings (
       id,
       feeding_date,
       cat_id,
       meal,
       status
     )
     SELECT
       'feeding-' || ? || '-' || c.id || '-' || meals.meal,
       ?,
       c.id,
       meals.meal,
       'PENDING'
     FROM cats c
     CROSS JOIN (
       SELECT 'MORNING' AS meal
       UNION ALL
       SELECT 'EVENING'
     ) meals
     WHERE c.care_type = 'NORMAL'`,
        [date, date]
    );

    // 2. Get the active feeding plan
    const plan = await db.getFirstAsync<{
        id: string;
        start_date: string;
    }>(
        `SELECT id, start_date
     FROM feeding_plans
     WHERE is_active = 1
     ORDER BY created_at DESC
     LIMIT 1`
    );

    if (!plan) {
        throw new Error('No active feeding plan found.');
    }

    // 3. Calculate the feeding week and day type
    const [year, month, day] = date.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);

    const dayInfo = getFeedingDayInfo(
        selectedDate,
        plan.start_date
    );

    // 4. Create planned food items for each cat and meal
    await db.runAsync(
        `INSERT OR IGNORE INTO daily_feeding_items (
       id,
       daily_feeding_id,
       food_id,
       planned_quantity,
       unit,
       sort_order
     )
     SELECT
       'daily-item-' || df.feeding_date || '-' ||
         df.cat_id || '-' || df.meal || '-' || fpi.food_id,
       df.id,
       fpi.food_id,
       fpi.target_quantity,
       fpi.unit,
       1
     FROM daily_feedings df
     INNER JOIN feeding_plan_items fpi
       ON fpi.cat_id = df.cat_id
       AND fpi.meal = df.meal
     WHERE df.feeding_date = ?
       AND fpi.plan_id = ?
       AND fpi.day_type = ?
       AND fpi.week_no = ?
       AND df.cat_id IN (
         SELECT id FROM cats WHERE care_type = 'NORMAL'
       )`,
        [date, plan.id, dayInfo.dayType, dayInfo.weekNo]
    );
}

export async function saveActualQuantity(
    db: SQLiteDatabase,
    dailyFeedingItemId: string,
    actualQuantity: number | null
) {
    const id = `log-${dailyFeedingItemId}`;

    if (actualQuantity === null) {
        // Delete the saved actual amount
        await db.runAsync(
            `DELETE FROM feeding_logs
       WHERE id = ?`,
            [id]
        );
    } else {
        // Insert or update the actual amount
        await db.runAsync(
            `INSERT INTO feeding_logs (
         id,
         daily_feeding_item_id,
         actual_quantity,
         unit,
         logged_at
       )
       VALUES (?, ?, ?, 'g', CURRENT_TIMESTAMP)
       ON CONFLICT(id)
       DO UPDATE SET
         actual_quantity = excluded.actual_quantity,
         logged_at = CURRENT_TIMESTAMP`,
            [id, dailyFeedingItemId, actualQuantity]
        );
    }

    // Update the feeding status
    await db.runAsync(
        `UPDATE daily_feedings
     SET status = CASE
       WHEN EXISTS (
         SELECT 1
         FROM daily_feeding_items dfi
         INNER JOIN feeding_logs fl
           ON fl.daily_feeding_item_id = dfi.id
         WHERE dfi.daily_feeding_id = daily_feedings.id
       )
       THEN 'COMPLETED'
       ELSE 'PENDING'
     END
     WHERE id = (
       SELECT daily_feeding_id
       FROM daily_feeding_items
       WHERE id = ?
     )`,
        [dailyFeedingItemId]
    );
}
