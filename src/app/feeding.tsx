import { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, Text } from "react-native";

import MealCard from "@/components/feeding/MealCard";
import WetFoodCard from "@/components/feeding/WetFoodCard";
import { getDailyFeedingPlan } from "@/database/feedingQueries";
import { useActualInputs } from "@/hooks/useActualInputs";
import { useDailyFeeding } from "@/hooks/useDailyFeeding";
import { styles } from "@/styles/feedingScreen.styles";
import { formatDate } from "@/utils/date";
import { router } from "expo-router";
import { Pressable } from "react-native";

type DailyFeedingPlan = Awaited<ReturnType<typeof getDailyFeedingPlan>>;

const MEALS = [
  { key: "MORNING", title: "🌅 Morning" },
  { key: "EVENING", title: "🌙 Dinner" },
] as const;

export default function FeedingScreen() {
  const [selectedDate] = useState(new Date());
  const [plan, setPlan] = useState<DailyFeedingPlan | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  const date = formatDate(selectedDate);

  const { records, loading, saveActual, getProgress } = useDailyFeeding(date);
  const { inputs, savingItems, changeInput, addAmount } = useActualInputs({
    records,
    saveActual,
    onError: setPlanError,
  });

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
        <Pressable style={styles.historyButton} onPress={() => router.push("/history")}>
          <Text style={styles.historyButtonText}>📊 View Feeding History</Text>
        </Pressable>
        <Pressable style={styles.historyButton} onPress={() => router.push("/events")}>
          <Text style={styles.historyButtonText}>📝 Log an Event</Text>
        </Pressable>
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
              />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
