import { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, Text } from "react-native";

import MealCard from "@/components/feeding/MealCard";
import WetFoodCard from "@/components/feeding/WetFoodCard";
import QuickAmountSettings from "@/components/feedingPlan/QuickAmountSettings";
import { getDailyFeedingPlan } from "@/database/feedingQueries";
import { DEFAULT_QUICK_AMOUNTS, getQuickAmounts, saveQuickAmounts } from "@/database/quickAmountQueries";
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
  const [quickAmounts, setQuickAmounts] = useState<number[]>(DEFAULT_QUICK_AMOUNTS);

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

  // Load the saved quick amounts
  useEffect(() => {
    let isActive = true;

    getQuickAmounts()
      .then((amounts) => {
        if (isActive) {
          setQuickAmounts(amounts);
        }
      })
      .catch((error) => {
        if (isActive) {
          setPlanError(error instanceof Error ? error.message : "Could not load quick amounts.");
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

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

  // Throws on failure, so the settings box can show the error
  const handleSaveQuickAmounts = async (amounts: number[]) => {
    await saveQuickAmounts(amounts);

    setQuickAmounts(amounts);
  };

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

            <QuickAmountSettings amounts={quickAmounts} onSave={handleSaveQuickAmounts} />

            {MEALS.map((meal) => (
              <MealCard
                key={meal.key}
                title={meal.title}
                records={records.filter((record) => record.meal === meal.key)}
                progress={getProgress(meal.key)}
                inputs={inputs}
                savingItems={savingItems}
                quickAmounts={quickAmounts}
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
