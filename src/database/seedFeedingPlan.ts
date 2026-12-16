
import type { SQLiteDatabase } from 'expo-sqlite';

const PLAN_ID = 'plan-001';
const DRY_FOOD_ID = 'food-001';

export async function seedFeedingPlan(db: SQLiteDatabase) {
  // Create the default feeding plan
  await db.runAsync(
    `INSERT OR IGNORE INTO feeding_plans (
      id,
      name,
      start_date
    ) VALUES (?, ?, ?)`,
    [PLAN_ID, 'Normal Cats Feeding Plan', '2026-12-11']
  );

  // Dry food targets for the five normal cats
  const cats = [
    {
      id: 'cat-004',
      name: 'น้องเสือ',
      wetDay: [
        [26, 29],
        [29, 31.5],
        [31.5, 34.5],
        [34.5, 37.5],
      ],
      dryOnlyDay: [28, 30.5, 33, 35],
    },
    {
      id: 'cat-006',
      name: 'ตัวเล็ก',
      wetDay: [
        [26, 29],
        [29.5, 32.5],
        [32.5, 36],
        [36, 39.5],
      ],
      dryOnlyDay: [28.5, 31, 33.5, 36],
    },
    {
      id: 'cat-005',
      name: 'แสบ',
      wetDay: [
        [26, 31.5],
        [31.5, 36.5],
        [36.5, 42],
        [42, 47.5],
      ],
      dryOnlyDay: [29.5, 33, 36.5, 40],
    },
    {
      id: 'cat-003',
      name: 'มีโชค',
      wetDay: [
        [26, 27.5],
        [27.5, 28.5],
        [28.5, 30],
        [30, 31.5],
      ],
      dryOnlyDay: [27.5, 29, 30.5, 32],
    },
    {
      id: 'cat-002',
      name: 'ละออ',
      wetDay: [
        [26, 31],
        [31, 36],
        [36, 41],
        [41, 45.5],
      ],
      dryOnlyDay: [29.5, 33, 36, 39.5],
    },
  ];

  const meals = ['MORNING', 'EVENING'] as const;

  for (const cat of cats) {
    for (let week = 1; week <= 4; week++) {
      // Wet food days: different morning and evening targets
      for (let i = 0; i < meals.length; i++) {
        await db.runAsync(
          `INSERT OR IGNORE INTO feeding_plan_items (
            id,
            plan_id,
            cat_id,
            day_type,
            week_no,
            meal,
            food_id,
            target_quantity,
            unit
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `plan-item-${cat.id}-wet-${week}-${i}`,
            PLAN_ID,
            cat.id,
            'WET_DAY',
            week,
            meals[i],
            DRY_FOOD_ID,
            cat.wetDay[week - 1][i],
            'g',
          ]
        );
      }

      // Dry-only days: same target for both meals
      for (let i = 0; i < meals.length; i++) {
        await db.runAsync(
          `INSERT OR IGNORE INTO feeding_plan_items (
            id,
            plan_id,
            cat_id,
            day_type,
            week_no,
            meal,
            food_id,
            target_quantity,
            unit
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `plan-item-${cat.id}-dry-${week}-${i}`,
            PLAN_ID,
            cat.id,
            'DRY_ONLY_DAY',
            week,
            meals[i],
            DRY_FOOD_ID,
            cat.dryOnlyDay[week - 1],
            'g',
          ]
        );
      }
    }
  }

  // Shared wet food schedule for all five cats
  // weekday: Sunday = 0, Monday = 1, ... Saturday = 6
  const wetSchedule = [
    // Monday: RC 1 + Pramy Red 3
    {
      id: 'wet-mon-rc',
      weekday: 1,
      parity: 'ALL',
      foodId: 'food-003',
      quantity: 1,
      order: 1,
    },
    {
      id: 'wet-mon-pramy',
      weekday: 1,
      parity: 'ALL',
      foodId: 'food-004',
      quantity: 3,
      order: 2,
    },

    // Wednesday: Odd week = Nekko Blue 4
    {
      id: 'wet-wed-odd',
      weekday: 3,
      parity: 'ODD',
      foodId: 'food-007',
      quantity: 4,
      order: 1,
    },

    // Wednesday: Even week = Nekko Orange 4
    {
      id: 'wet-wed-even',
      weekday: 3,
      parity: 'EVEN',
      foodId: 'food-006',
      quantity: 4,
      order: 1,
    },

    // Friday: Pramy Blue 4
    {
      id: 'wet-fri-pramy',
      weekday: 5,
      parity: 'ALL',
      foodId: 'food-005',
      quantity: 4,
      order: 1,
    },

    // Sunday: Odd week = Nekko Red 4
    {
      id: 'wet-sun-odd',
      weekday: 0,
      parity: 'ODD',
      foodId: 'food-009',
      quantity: 4,
      order: 1,
    },

    // Sunday: Even week = Nekko Green 4
    {
      id: 'wet-sun-even',
      weekday: 0,
      parity: 'EVEN',
      foodId: 'food-008',
      quantity: 4,
      order: 1,
    },
  ];

  for (const item of wetSchedule) {
    await db.runAsync(
      `INSERT OR IGNORE INTO wet_food_schedule (
        id,
        plan_id,
        weekday,
        week_parity,
        food_id,
        quantity,
        unit,
        sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        PLAN_ID,
        item.weekday,
        item.parity,
        item.foodId,
        item.quantity,
        'pouch',
        item.order,
      ]
    );
  }
}
