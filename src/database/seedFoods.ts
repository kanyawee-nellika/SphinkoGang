
import type { SQLiteDatabase } from 'expo-sqlite';

export async function seedFoods(db: SQLiteDatabase) {
  const foods = [
    {
      id: 'food-001',
      name: 'Indoor 7+',
      brand: 'Royal Canin',
      food_type: 'DRY',
      unit: 'g',
      package_size_g: null,
      kcal_per_100g: 377.3,
    },
    {
      id: 'food-002',
      name: 'Renal',
      brand: 'SmartHeart',
      food_type: 'DRY',
      unit: 'g',
      package_size_g: null,
      kcal_per_100g: null,
    },
    {
      id: 'food-003',
      name: 'Wet',
      brand: 'Royal Canin',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 85,
      kcal_per_100g: 81.3,
    },
    {
      id: 'food-004',
      name: 'Red',
      brand: 'Pramy',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 35.80,
    },
    {
      id: 'food-005',
      name: 'Blue',
      brand: 'Pramy',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 44.05,
    },
    {
      id: 'food-006',
      name: 'Orange',
      brand: 'Nekko',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 48.17,
    },
    {
      id: 'food-007',
      name: 'Blue',
      brand: 'Nekko',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 42.99,
    },
    {
      id: 'food-008',
      name: 'Green',
      brand: 'Nekko',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 47.37,
    },
    {
      id: 'food-009',
      name: 'Red',
      brand: 'Nekko',
      food_type: 'WET',
      unit: 'pouch',
      package_size_g: 70,
      kcal_per_100g: 43.23,
    },
  ];

  for (const food of foods) {
    await db.runAsync(
      `INSERT OR IGNORE INTO foods (
        id,
        name,
        brand,
        food_type,
        unit,
        package_size_g,
        kcal_per_100g
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        food.id,
        food.name,
        food.brand,
        food.food_type,
        food.unit,
        food.package_size_g,
        food.kcal_per_100g,
      ]
    );
  }

  // Update the brand if this food already existed
  await db.runAsync(
    `UPDATE foods
     SET brand = 'SmartHeart'
     WHERE id = 'food-002'`
  );
}
