
import type { SQLiteDatabase } from 'expo-sqlite';

export async function createTables(
  db: SQLiteDatabase
) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- 1. Cats
    CREATE TABLE IF NOT EXISTS cats (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL UNIQUE,
      care_type TEXT NOT NULL DEFAULT 'NORMAL',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- 2. Foods
    CREATE TABLE IF NOT EXISTS foods (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      brand TEXT,
      food_type TEXT NOT NULL
        CHECK (food_type IN ('DRY', 'WET')),
      unit TEXT NOT NULL DEFAULT 'g',
      package_size_g REAL,
      kcal_per_100g REAL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- 3. Feeding plans
    CREATE TABLE IF NOT EXISTS feeding_plans (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- 4. Dry food targets
    CREATE TABLE IF NOT EXISTS feeding_plan_items (
      id TEXT PRIMARY KEY NOT NULL,
      plan_id TEXT NOT NULL,
      cat_id TEXT NOT NULL,
      day_type TEXT NOT NULL
        CHECK (day_type IN ('WET_DAY', 'DRY_ONLY_DAY')),
      week_no INTEGER NOT NULL
        CHECK (week_no BETWEEN 1 AND 4),
      meal TEXT NOT NULL
        CHECK (meal IN ('MORNING', 'EVENING')),
      food_id TEXT NOT NULL,
      target_quantity REAL NOT NULL,
      unit TEXT NOT NULL DEFAULT 'g',

      FOREIGN KEY (plan_id) REFERENCES feeding_plans(id),
      FOREIGN KEY (cat_id) REFERENCES cats(id),
      FOREIGN KEY (food_id) REFERENCES foods(id),

      UNIQUE (plan_id, cat_id, day_type, week_no, meal)
    );

    -- 5. Weekly wet food schedule
    CREATE TABLE IF NOT EXISTS wet_food_schedule (
      id TEXT PRIMARY KEY NOT NULL,
      plan_id TEXT NOT NULL,
      weekday INTEGER NOT NULL
        CHECK (weekday BETWEEN 0 AND 6),
      week_parity TEXT NOT NULL DEFAULT 'ALL'
        CHECK (week_parity IN ('ALL', 'ODD', 'EVEN')),
      food_id TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit TEXT NOT NULL DEFAULT 'pouch',
      sort_order INTEGER NOT NULL DEFAULT 1,

      FOREIGN KEY (plan_id) REFERENCES feeding_plans(id),
      FOREIGN KEY (food_id) REFERENCES foods(id)
    );

    -- 6. Daily feeding sessions
    CREATE TABLE IF NOT EXISTS daily_feedings (
      id TEXT PRIMARY KEY NOT NULL,
      feeding_date TEXT NOT NULL,
      cat_id TEXT NOT NULL,
      meal TEXT NOT NULL
        CHECK (meal IN ('MORNING', 'EVENING')),
      status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),

      FOREIGN KEY (cat_id) REFERENCES cats(id),

      UNIQUE (feeding_date, cat_id, meal)
    );

    -- 7. Daily planned food
    CREATE TABLE IF NOT EXISTS daily_feeding_items (
      id TEXT PRIMARY KEY NOT NULL,
      daily_feeding_id TEXT NOT NULL,
      food_id TEXT NOT NULL,
      planned_quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 1,

      FOREIGN KEY (daily_feeding_id)
        REFERENCES daily_feedings(id),
      FOREIGN KEY (food_id) REFERENCES foods(id)
    );

    -- 8. Actual feeding logs
    CREATE TABLE IF NOT EXISTS feeding_logs (
      id TEXT PRIMARY KEY NOT NULL,
      daily_feeding_item_id TEXT NOT NULL,
      actual_quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      logged_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (daily_feeding_item_id)
        REFERENCES daily_feeding_items(id)
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_daily_feedings_date
      ON daily_feedings(feeding_date);

    CREATE INDEX IF NOT EXISTS idx_feeding_plan_items_lookup
      ON feeding_plan_items(plan_id, day_type, week_no);
  `);
}
