import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import NewPlanForm from "@/components/feedingPlan/NewPlanForm";
import PlanList from "@/components/feedingPlan/PlanList";
import TargetEditor from "@/components/feedingPlan/TargetEditor";
import type { FeedingMeal } from "@/database/dailyFeedingQueries";
import { createFeedingPlan, deleteFeedingPlan, getActiveFeedingPlan, getAllFeedingPlans, getNormalCats, getPlanItems, getTargetKey, MEALS, savePlanTargets, setActiveFeedingPlan, type FeedingPlan, type NormalCat, type TargetInput } from "@/database/feedingPlanQueries";
import { styles } from "@/styles/feedingPlan.styles";
import { confirmAction } from "@/utils/confirmAction";
import { formatFeedingWeekRange, getDefaultPlanName, type FeedingDayType } from "@/utils/feedingPlan";

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export default function FeedingPlanScreen() {
  const [plan, setPlan] = useState<FeedingPlan | null>(null);
  const [plans, setPlans] = useState<FeedingPlan[]>([]);
  const [cats, setCats] = useState<NormalCat[]>([]);

  const [newPlanStartDate, setNewPlanStartDate] = useState("");

  const [weekNo, setWeekNo] = useState(1);
  const [dayType, setDayType] = useState<FeedingDayType>("WET_DAY");
  const [targets, setTargets] = useState<Record<string, string>>({});
  const [targetsLoading, setTargetsLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Load the active plan and the list of all plans
  const loadPlans = useCallback(async () => {
    const [activePlan, allPlans] = await Promise.all([getActiveFeedingPlan(), getAllFeedingPlans()]);

    setPlan(activePlan);
    setPlans(allPlans);
  }, []);

  // Load the plans and the normal cats
  useEffect(() => {
    let isActive = true;

    Promise.all([loadPlans(), getNormalCats()])
      .then(([, normalCats]) => {
        if (isActive) {
          setCats(normalCats);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err instanceof Error ? err.message : "Could not load feeding plan.");
        }
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [loadPlans]);

  // Load the targets for the selected week and day type.
  // Saving stays blocked until they load, so an empty box never deletes a target by mistake.
  useEffect(() => {
    if (!plan) return;

    let isActive = true;

    setTargetsLoading(true);
    setTargets({});

    getPlanItems(plan.id, dayType, weekNo)
      .then((items) => {
        if (isActive) {
          setTargets(Object.fromEntries(items.map((item) => [getTargetKey(item.cat_id, item.meal), String(item.target_quantity)])));
          setTargetsLoading(false);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err instanceof Error ? err.message : "Could not load targets.");
        }
      });

    return () => {
      isActive = false;
    };
  }, [plan, dayType, weekNo]);

  const changeTarget = (catId: string, meal: FeedingMeal, value: string) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) return;

    setTargets((previous) => ({
      ...previous,
      [getTargetKey(catId, meal)]: value,
    }));
  };

  // Runs a change to the plans, then reloads them
  const runPlanAction = async (action: () => Promise<void>, successMessage: string) => {
    try {
      setSaving(true);
      setError(null);
      setMessage(null);

      await action();
      await loadPlans();

      setMessage(successMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const createPlan = (startDate: string) => {
    if (!plan) return;

    const name = getDefaultPlanName(startDate);

    runPlanAction(async () => {
      await createFeedingPlan(plan.id, name, startDate);
      setNewPlanStartDate("");
    }, `Created "${name}" and made it the active plan.`);
  };

  // Creating a plan changes the plan the whole app uses, so confirm first
  const handleCreatePlan = () => {
    if (!plan) return;

    const startDate = newPlanStartDate.trim();

    if (!isValidDate(startDate)) {
      setError("Start date must be a real date in YYYY-MM-DD format.");
      return;
    }

    confirmAction("Create new plan?", "The new plan will copy the current targets and wet food menu, then become the active plan. The current plan will be turned off.", "Create", () => createPlan(startDate));
  };

  const handleSetActive = (selected: FeedingPlan) => {
    confirmAction("Set active plan?", `"${selected.name}" will become the plan the app uses. The current plan will be turned off.`, "Set active", () =>
      runPlanAction(() => setActiveFeedingPlan(selected.id), `"${selected.name}" is now the active plan.`),
    );
  };

  const handleDelete = (selected: FeedingPlan) => {
    confirmAction("Delete plan?", `"${selected.name}" and its targets and wet food menu will be deleted. This cannot be undone.`, "Delete", () =>
      runPlanAction(() => deleteFeedingPlan(selected.id), `"${selected.name}" was deleted.`),
    );
  };

  const handleSaveTargets = async () => {
    if (!plan || targetsLoading) return;

    const inputs: TargetInput[] = [];

    for (const cat of cats) {
      for (const meal of MEALS) {
        const value = (targets[getTargetKey(cat.id, meal)] ?? "").trim();

        if (value === "") continue;

        const quantity = Number(value);

        if (!Number.isFinite(quantity) || quantity <= 0) {
          setError(`Please enter a valid amount for ${cat.name}.`);
          return;
        }

        inputs.push({ cat_id: cat.id, meal, target_quantity: quantity });
      }
    }

    try {
      setSaving(true);
      setError(null);
      setMessage(null);

      await savePlanTargets(plan.id, dayType, weekNo, inputs);

      setMessage(`Targets saved for Week ${weekNo}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save targets.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>📋 Feeding Plan</Text>

        <Text style={styles.description}>Choose the active plan, edit the daily food targets, or create a new plan.</Text>

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={() => setError(null)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        )}

        {message && <Text style={styles.message}>{message}</Text>}

        {loading ? (
          <ActivityIndicator size="large" color="#B77B61" />
        ) : (
          plan && (
            <>
              <Text style={styles.sectionTitle}>1. Plans</Text>

              <Text style={styles.helper}>The active plan is used by the app. The active plan cannot be deleted.</Text>

              <PlanList plans={plans} activePlanId={plan.id} saving={saving} onSetActive={handleSetActive} onDelete={handleDelete} />

              <Text style={styles.sectionTitle}>2. Daily targets</Text>

              <TargetEditor
                cats={cats}
                weekNo={weekNo}
                weekRangeText={formatFeedingWeekRange(plan.start_date, weekNo)}
                dayType={dayType}
                targets={targets}
                targetsLoading={targetsLoading}
                saving={saving}
                onWeekChange={setWeekNo}
                onDayTypeChange={setDayType}
                onTargetChange={changeTarget}
                onSave={handleSaveTargets}
              />

              <Text style={styles.sectionTitle}>3. Create new plan</Text>

              <Text style={styles.helper}>The new plan copies the current targets and wet food menu. Its name is set from the start date.</Text>

              <NewPlanForm startDate={newPlanStartDate} saving={saving} onStartDateChange={setNewPlanStartDate} onCreate={handleCreatePlan} />
            </>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
