
import type { SQLiteDatabase } from 'expo-sqlite';

import { getFeedingDayInfo } from '@/utils/feedingPlan';

type FeedingCat = {
    cat_id: string;
    cat_name: string;
    meal: 'MORNING' | 'EVENING';
    food_id: string;
    target_quantity: number;
    food_name: string;
};

type WetFood = {
    food_name: string;
    quantity: number;
    unit: string;
    sort_order: number;
};

export async function getDailyFeedingPlan(
    db: SQLiteDatabase,
    selectedDate: Date
) {
    // 1. Get the active feeding plan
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

    // 2. Calculate the week and day type
    const dayInfo = getFeedingDayInfo(
        selectedDate,
        plan.start_date
    );

    // 3. Get dry-food targets for the five normal cats
    const cats = await db.getAllAsync<FeedingCat>(
        `SELECT
       c.id AS cat_id,
       c.name AS cat_name,
       fpi.meal,
       fpi.food_id,
       fpi.target_quantity,
       f.name AS food_name
     FROM feeding_plan_items fpi
     INNER JOIN cats c
       ON c.id = fpi.cat_id
     INNER JOIN foods f
       ON f.id = fpi.food_id
     WHERE fpi.plan_id = ?
       AND fpi.day_type = ?
       AND fpi.week_no = ?
       AND c.care_type = 'NORMAL'
     ORDER BY
       c.id,
       CASE fpi.meal
         WHEN 'MORNING' THEN 1
         ELSE 2
       END`,
        [plan.id, dayInfo.dayType, dayInfo.weekNo]
    );

    // 4. Get the shared wet-food menu
    let wetFoods: WetFood[] = [];

    if (dayInfo.dayType === 'WET_DAY') {
        wetFoods = await db.getAllAsync<WetFood>(
            `SELECT
         f.name AS food_name,
         wfs.quantity,
         wfs.unit,
         wfs.sort_order
       FROM wet_food_schedule wfs
       INNER JOIN foods f
         ON f.id = wfs.food_id
       WHERE wfs.plan_id = ?
         AND wfs.weekday = ?
         AND (
           wfs.week_parity = 'ALL'
           OR wfs.week_parity = ?
         )
       ORDER BY wfs.sort_order`,
            [plan.id, dayInfo.weekday, dayInfo.weekParity]
        );
    }

    return {
        dateInfo: dayInfo,
        cats,
        wetFoods,
    };
}
