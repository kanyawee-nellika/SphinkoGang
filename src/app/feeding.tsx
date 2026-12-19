import { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, Text } from "react-native";

import MealCard from "@/components/feeding/MealCard";
import WetFoodCard from "@/components/feeding/WetFoodCard";
import { getDailyFeedingPlan } from "@/database/feedingQueries";
import { useActualInputs } from "@/hooks/useActualInputs";
import { useDailyFeeding } from "@/hooks/useDailyFeeding";
import { styles } from "@/styles/feedingScreen.styles";
import { formatDate } from "@/utils/date";

type DailyFeedingPlan = Awaited<ReturnType<typeof getDailyFeedingPlan>>;

const MEALS = [
  { key: "MORNING", title: "🌅 Morning" },
  { key: "EVENING", title: "🌙 Evening" },
] as const;

type MealKey = (typeof MEALS)[number]["key"];

const getActiveMeal = (): MealKey => {
  const hour = new Date().getHours();

  return hour >= 16 || hour < 4 ? "EVENING" : "MORNING";
};

export default function FeedingScreen() {
  const [selectedDate] = useState(new Date());
  const [plan, setPlan] = useState<DailyFeedingPlan | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  const [expandedMeals, setExpandedMeals] = useState<Record<MealKey, boolean>>({
    MORNING: getActiveMeal() === "MORNING",
    EVENING: getActiveMeal() === "EVENING",
  });

  const date = formatDate(selectedDate);

  const { records, loading, saveActual, getProgress } = useDailyFeeding(date);

  const { inputs, savingItems, changeInput, addAmount, setAmount } = useActualInputs({
    records,
    saveActual,
    onError: setPlanError,
  });

  // Check time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const activeMeal = getActiveMeal();

      setExpandedMeals({
        MORNING: activeMeal === "MORNING",
        EVENING: activeMeal === "EVENING",
      });
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Load feeding plan
  useEffect(() => {
    let isActive = true;

    getDailyFeedingPlan(selectedDate)
      .then((result) => {
        if (isActive) {
          setPlan(result);
          setPlanError(null);
        }
      })
      .catch((error) => {
        if (isActive) {
          setPlanError(error instanceof Error ? error.message : "Something went wrong.");
        }
      });

    return () => {
      isActive = false;
    };
  }, [selectedDate]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Daily Feeding 🐾</Text>
        <Text style={styles.date}>{date}</Text>

        {planError && <Text style={styles.error}>{planError}</Text>}

        {loading || !plan ? (
          <ActivityIndicator size="large" color="#B87556" />
        ) : (
          <>
            {plan.dateInfo.dayType === "WET_DAY" && <WetFoodCard foods={plan.wetFoods} />}

            {MEALS.map((meal) => (
              <MealCard
                key={meal.key}
                title={meal.title}
                records={records.filter((record) => record.meal === meal.key)}
                progress={getProgress(meal.key)}
                inputs={inputs}
                savingItems={savingItems}
                onChange={changeInput}
                onAdd={addAmount}
                onSetAmount={setAmount}
                isExpanded={expandedMeals[meal.key]}
                onToggle={() =>
                  setExpandedMeals((prev) => ({
                    ...prev,
                    [meal.key]: !prev[meal.key],
                  }))
                }
              />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
