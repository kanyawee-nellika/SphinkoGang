
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { getDailyFeedingPlan } from '@/database/feedingQueries';
import type { Cat } from '@/types/cat';

type DailyFeedingPlan = Awaited<
  ReturnType<typeof getDailyFeedingPlan>
>;

type FeedingProgress = {
  morningCompleted: number;
  eveningCompleted: number;
};

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function useHomeData() {
  const db = useSQLiteContext();

  const [cats, setCats] = useState<Cat[]>([]);
  const [feedingPlan, setFeedingPlan] =
    useState<DailyFeedingPlan | null>(null);
  const [feedingError, setFeedingError] =
    useState<string | null>(null);

  const [feedingProgress, setFeedingProgress] =
    useState<FeedingProgress>({
      morningCompleted: 0,
      eveningCompleted: 0,
    });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadData() {
        try {
          const today = getTodayDate();

          const [catResult, planResult, progressResult] =
            await Promise.all([
              db.getAllAsync<Cat>(
                `SELECT * FROM cats`
              ),

              getDailyFeedingPlan(db, new Date()),

              db.getFirstAsync<FeedingProgress>(
                `SELECT
                   COUNT(
                     CASE WHEN df.meal = 'MORNING'
                       AND df.status = 'COMPLETED'
                     THEN 1 END
                   ) AS morningCompleted,

                   COUNT(
                     CASE WHEN df.meal = 'EVENING'
                       AND df.status = 'COMPLETED'
                     THEN 1 END
                   ) AS eveningCompleted

                 FROM daily_feedings df
                 INNER JOIN cats c
                   ON c.id = df.cat_id
                 WHERE df.feeding_date = ?
                   AND c.care_type = 'NORMAL'`,
                [today]
              ),
            ]);

          if (isActive) {
            setCats(catResult);
            setFeedingPlan(planResult);
            setFeedingProgress({
              morningCompleted:
                progressResult?.morningCompleted ?? 0,
              eveningCompleted:
                progressResult?.eveningCompleted ?? 0,
            });
            setFeedingError(null);
          }
        } catch (error) {
          if (isActive) {
            setFeedingError(
              error instanceof Error
                ? error.message
                : 'Something went wrong.'
            );
          }
        }
      }

      loadData();

      return () => {
        isActive = false;
      };
    }, [db])
  );

  return {
    cats,
    feedingPlan,
    feedingError,
    feedingProgress,
  };
}
