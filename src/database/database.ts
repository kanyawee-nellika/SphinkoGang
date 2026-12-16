
import type { SQLiteDatabase } from 'expo-sqlite';

import { createTables } from './schema';
import { seedCats } from './seedCats';
import { seedFeedingPlan } from './seedFeedingPlan';
import { seedFoods } from './seedFoods';

export async function initializeDatabase(
  db: SQLiteDatabase
) {
  await createTables(db);
  await seedCats(db);
  await seedFoods(db);
  await seedFeedingPlan(db);
}
