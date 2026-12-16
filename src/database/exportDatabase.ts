import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import type { SQLiteDatabase } from "expo-sqlite";
import { Platform } from "react-native";

export async function exportDatabase(db: SQLiteDatabase) {
  const [cats, foods, feedingPlans, feedingPlanItems, wetFoodSchedule, dailyFeedings, dailyFeedingItems, feedingLogs] = await Promise.all([
    db.getAllAsync("SELECT * FROM cats"),
    db.getAllAsync("SELECT * FROM foods"),
    db.getAllAsync("SELECT * FROM feeding_plans"),
    db.getAllAsync("SELECT * FROM feeding_plan_items"),
    db.getAllAsync("SELECT * FROM wet_food_schedule"),
    db.getAllAsync("SELECT * FROM daily_feedings"),
    db.getAllAsync("SELECT * FROM daily_feeding_items"),
    db.getAllAsync("SELECT * FROM feeding_logs"),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    database: "sphinkogang.db",
    tables: {
      cats,
      foods,
      feeding_plans: feedingPlans,
      feeding_plan_items: feedingPlanItems,
      wet_food_schedule: wetFoodSchedule,
      daily_feedings: dailyFeedings,
      daily_feeding_items: dailyFeedingItems,
      feeding_logs: feedingLogs,
    },
  };
}

export async function downloadDatabaseBackup(db: SQLiteDatabase) {
  const backup = await exportDatabase(db);
  const json = JSON.stringify(backup, null, 2);

  const fileName = `sphinkogang-backup-${Date.now()}.json`;

  // Web: download directly through the browser
  if (Platform.OS === "web") {
    const blob = new Blob([json], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  // iOS / Android: save and share the backup file
  if (!FileSystem.documentDirectory) {
    throw new Error("Document directory is not available.");
  }

  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, json, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const canShare = await Sharing.isAvailableAsync();

  if (!canShare) {
    throw new Error("File sharing is not available on this device.");
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: "application/json",
    dialogTitle: "SphinkoGang Database Backup",
    UTI: "public.json",
  });
}
