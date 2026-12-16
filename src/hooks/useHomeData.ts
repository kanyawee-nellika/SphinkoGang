
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { getDailyFeedingPlan } from '@/database/feedingQueries';
import type { Cat } from '@/types/cat';

type DailyFeedingPlan = Awaited<
  ReturnType<typeof getDailyFeedingPlan>
>;

export function useHomeData() {
  const db = useSQLiteContext();

  const [cats, setCats] = useState<Cat[]>([]);
  const [feedingPlan, setFeedingPlan] =
    useState<DailyFeedingPlan | null>(null);
  const [feedingError, setFeedingError] =
    useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const catResult = await db.getAllAsync<Cat>(
          'SELECT * FROM cats'
        );

        const planResult = await getDailyFeedingPlan(
          db,
          new Date()
        );

        if (isMounted) {
          setCats(catResult);
          setFeedingPlan(planResult);
          setFeedingError(null);
        }
      } catch (error) {
        if (isMounted) {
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
      isMounted = false;
    };
  }, [db]);

  return {
    cats,
    feedingPlan,
    feedingError,
  };
}
