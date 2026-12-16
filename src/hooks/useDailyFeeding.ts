import { useCallback, useEffect, useState } from "react";

import { ensureDailyFeedingRecords, getDailyFeedingRecords, saveActualQuantity, saveFeedingStatus } from "@/database/dailyFeedingQueries";

import type { DailyFeedingRecord, FeedingMeal } from "@/database/dailyFeedingQueries";

type FeedingProgress = {
  completed: number;
  total: number;
};

export function useDailyFeeding(date: string) {
  const [records, setRecords] = useState<DailyFeedingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setLoading(true);

    try {
      await ensureDailyFeedingRecords(date);
      const result = await getDailyFeedingRecords(date);
      setRecords(result);
    } catch (error) {
      console.error("Failed to load daily feeding:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadRecords().catch(() => {});
  }, [loadRecords]);

  const toggleFeeding = async (catId: string, meal: FeedingMeal) => {
    const currentRecord = records.find((record) => record.cat_id === catId && record.meal === meal);

    const completed = currentRecord?.status !== "COMPLETED";

    await saveFeedingStatus(date, catId, meal, completed);

    await loadRecords();
  };

  const saveActual = async (dailyFeedingItemId: string, actualQuantity: number | null) => {
    await saveActualQuantity(dailyFeedingItemId, actualQuantity);

    setRecords((previous) => previous.map((record) => (record.daily_feeding_item_id === dailyFeedingItemId ? { ...record, actual_quantity: actualQuantity } : record)));
  };

  const getProgress = (meal: FeedingMeal): FeedingProgress => {
    const mealRecords = records.filter((record) => record.meal === meal);

    return {
      completed: mealRecords.filter((record) => record.actual_quantity !== null).length,
      total: 5,
    };
  };

  return {
    records,
    loading,
    toggleFeeding,
    saveActual,
    getProgress,
    refresh: loadRecords,
  };
}
