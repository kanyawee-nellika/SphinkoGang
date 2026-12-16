
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import {
  ensureDailyFeedingRecords,
  getDailyFeedingRecords,
  saveActualQuantity,
  saveFeedingStatus,
} from '@/database/dailyFeedingQueries';

import type {
  DailyFeedingRecord,
  FeedingMeal,
} from '@/database/dailyFeedingQueries';

type FeedingProgress = {
  completed: number;
  total: number;
};

export function useDailyFeeding(date: string) {
  const db = useSQLiteContext();

  const [records, setRecords] = useState<DailyFeedingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setLoading(true);

    try {
      await ensureDailyFeedingRecords(db, date);
      const result = await getDailyFeedingRecords(db, date);
      setRecords(result);
    } finally {
      setLoading(false);
    }
  }, [db, date]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const toggleFeeding = async (
    catId: string,
    meal: FeedingMeal
  ) => {
    const currentRecord = records.find(
      (record) =>
        record.cat_id === catId &&
        record.meal === meal
    );

    const completed =
      currentRecord?.status !== 'COMPLETED';

    await saveFeedingStatus(
      db,
      date,
      catId,
      meal,
      completed
    );

    await loadRecords();
  };

const saveActual = async (
  dailyFeedingItemId: string,
  actualQuantity: number | null
) => {
  await saveActualQuantity(db, dailyFeedingItemId, actualQuantity);

  setRecords((previous) =>
    previous.map((record) =>
      record.daily_feeding_item_id === dailyFeedingItemId
        ? {
            ...record,
            actual_quantity: actualQuantity,
            status: actualQuantity === null ? 'PENDING' : 'COMPLETED',
          }
        : record
    )
  );
};

const getProgress = (meal: FeedingMeal): FeedingProgress => {
  const mealRecords = records.filter(
    (record) => record.meal === meal
  );

  return {
    completed: mealRecords.filter(
      (record) => record.actual_quantity !== null
    ).length,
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
