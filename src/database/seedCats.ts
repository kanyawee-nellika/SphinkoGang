
import type { SQLiteDatabase } from 'expo-sqlite';

export async function seedCats(db: SQLiteDatabase) {
  const cats = [
    { id: 'cat-001', name: 'อ้วน', care_type: 'RENAL' },
    { id: 'cat-002', name: 'ละออ', care_type: 'NORMAL' },
    { id: 'cat-003', name: 'มีโชค', care_type: 'NORMAL' },
    { id: 'cat-004', name: 'น้องเสือ', care_type: 'NORMAL' },
    { id: 'cat-005', name: 'แสบ', care_type: 'NORMAL' },
    { id: 'cat-006', name: 'ตัวเล็ก', care_type: 'NORMAL' },
  ];

  for (const cat of cats) {
    await db.runAsync(
      `INSERT OR IGNORE INTO cats (
        id,
        name,
        care_type
      ) VALUES (?, ?, ?)`,
      [cat.id, cat.name, cat.care_type]
    );
  }
}
