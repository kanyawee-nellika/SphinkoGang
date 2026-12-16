import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import type { FeedingProgress } from "@/database/feedingQueries";
import { getDailyFeedingPlan, getFeedingProgress } from "@/database/feedingQueries";
import type { Cat } from "@/types/cat";
import { supabase } from "@/utils/supabase";

type DailyFeedingPlan = Awaited<ReturnType<typeof getDailyFeedingPlan>>;

function getTodayDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function useHomeData() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [feedingPlan, setFeedingPlan] = useState<DailyFeedingPlan | null>(null);
  const [feedingError, setFeedingError] = useState<string | null>(null);

  const [feedingProgress, setFeedingProgress] = useState<FeedingProgress>({
    morningCompleted: 0,
    eveningCompleted: 0,
  });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadData() {
        try {
          const now = new Date();
          const today = getTodayDate(now);

          const [catResult, planResult, progress] = await Promise.all([supabase.from("cats").select("*").order("id"), getDailyFeedingPlan(now), getFeedingProgress(today)]);

          if (catResult.error) {
            throw catResult.error;
          }

          if (isActive) {
            setCats(catResult.data as Cat[]);
            setFeedingPlan(planResult);
            setFeedingProgress(progress);
            setFeedingError(null);
          }
        } catch (error) {
          if (isActive) {
            setFeedingError(error instanceof Error ? error.message : "Something went wrong.");
          }
        }
      }

      loadData();

      return () => {
        isActive = false;
      };
    }, []),
  );

  return {
    cats,
    feedingPlan,
    feedingError,
    feedingProgress,
  };
}
