import type { FeedingMeal } from "@/database/dailyFeedingQueries";
import type { FeedingDayType } from "@/utils/feedingPlan";
import { supabase } from "@/utils/supabase";

export type FeedingPlan = {
  id: string;
  name: string;
  start_date: string;
};

export type NormalCat = {
  id: string;
  name: string;
};

export type PlanItem = {
  id: string;
  cat_id: string;
  meal: FeedingMeal;
  food_id: string;
  target_quantity: number;
};

export type TargetInput = {
  cat_id: string;
  meal: FeedingMeal;
  target_quantity: number;
};

export const MEALS: FeedingMeal[] = ["MORNING", "EVENING"];

export const getTargetKey = (catId: string, meal: FeedingMeal) => `${catId}-${meal}`;

export async function getActiveFeedingPlan() {
  const { data, error } = await supabase.from("feeding_plans").select("id, name, start_date").eq("is_active", 1).order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("No active feeding plan found.");

  return data as FeedingPlan;
}

export async function getAllFeedingPlans() {
  const { data, error } = await supabase.from("feeding_plans").select("id, name, start_date").order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FeedingPlan[];
}

// Makes one plan the only active plan.
// Activate the new plan first, then turn off the others, so the app never sees zero active plans.
export async function setActiveFeedingPlan(planId: string) {
  const { error: activateError } = await supabase.from("feeding_plans").update({ is_active: 1 }).eq("id", planId);

  if (activateError) throw activateError;

  // Only one plan can be active (the wet food shopping query expects a single active plan)
  const { error: deactivateError } = await supabase.from("feeding_plans").update({ is_active: 0 }).eq("is_active", 1).neq("id", planId);

  if (deactivateError) throw deactivateError;
}

// Deletes an inactive plan together with its targets and wet food menu
export async function deleteFeedingPlan(planId: string) {
  const { data: target, error: targetError } = await supabase.from("feeding_plans").select("is_active").eq("id", planId).maybeSingle();

  if (targetError) throw targetError;
  if (!target) throw new Error("Plan not found.");
  if (target.is_active === 1) throw new Error("The active plan cannot be deleted.");

  const { error: itemsError } = await supabase.from("feeding_plan_items").delete().eq("plan_id", planId);

  if (itemsError) throw itemsError;

  const { error: wetError } = await supabase.from("wet_food_schedule").delete().eq("plan_id", planId);

  if (wetError) throw wetError;

  const { error } = await supabase.from("feeding_plans").delete().eq("id", planId);

  if (error) throw error;
}

export async function getNormalCats() {
  const { data, error } = await supabase.from("cats").select("id, name").eq("care_type", "NORMAL").order("name");

  if (error) throw error;

  return data as NormalCat[];
}

export async function getPlanItems(planId: string, dayType: FeedingDayType, weekNo: number) {
  const { data, error } = await supabase.from("feeding_plan_items").select("id, cat_id, meal, food_id, target_quantity").eq("plan_id", planId).eq("day_type", dayType).eq("week_no", weekNo);

  if (error) throw error;

  return data as PlanItem[];
}

async function getDryFoodId() {
  const { data, error } = await supabase.from("foods").select("id").eq("food_type", "DRY").eq("is_active", 1).order("created_at").limit(1).maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("No active dry food found.");

  return data.id as string;
}

// Same id pattern as seedFeedingPlan, so seeded and new rows look alike
function createItemId(catId: string, dayType: FeedingDayType, weekNo: number, meal: FeedingMeal) {
  const dayKey = dayType === "WET_DAY" ? "wet" : "dry";
  const mealIndex = meal === "MORNING" ? 0 : 1;

  return `plan-item-${catId}-${dayKey}-${weekNo}-${mealIndex}`;
}

// Saves the targets for one week and day type.
// Cats/meals that are not in `targets` have their target removed.
export async function savePlanTargets(planId: string, dayType: FeedingDayType, weekNo: number, targets: TargetInput[]) {
  const existing = await getPlanItems(planId, dayType, weekNo);

  const existingByKey = new Map(existing.map((item) => [getTargetKey(item.cat_id, item.meal), item]));
  const targetKeys = new Set(targets.map((target) => getTargetKey(target.cat_id, target.meal)));

  const removedIds = existing.filter((item) => !targetKeys.has(getTargetKey(item.cat_id, item.meal))).map((item) => item.id);

  if (removedIds.length > 0) {
    const { error } = await supabase.from("feeding_plan_items").delete().in("id", removedIds);

    if (error) throw error;
  }

  if (targets.length === 0) return;

  const dryFoodId = await getDryFoodId();

  const rows = targets.map((target) => {
    const current = existingByKey.get(getTargetKey(target.cat_id, target.meal));

    return {
      id: current?.id ?? createItemId(target.cat_id, dayType, weekNo, target.meal),
      plan_id: planId,
      cat_id: target.cat_id,
      day_type: dayType,
      week_no: weekNo,
      meal: target.meal,
      food_id: current?.food_id ?? dryFoodId,
      target_quantity: target.target_quantity,
      unit: "g",
    };
  });

  const { error } = await supabase.from("feeding_plan_items").upsert(rows, { onConflict: "id" });

  if (error) throw error;
}

const PLAN_ITEM_COLUMNS = "cat_id, day_type, week_no, meal, food_id, target_quantity, unit";
const WET_SCHEDULE_COLUMNS = "weekday, week_parity, food_id, quantity, unit, sort_order";

// Copies every row of one plan table from the source plan to the new plan
async function copyPlanTable(table: "feeding_plan_items" | "wet_food_schedule", columns: string, sourcePlanId: string, newPlanId: string) {
  const { data, error } = await supabase.from(table).select(`id, ${columns}`).eq("plan_id", sourcePlanId);

  if (error) throw error;

  const rows = (data ?? []).map((row) => ({ ...row, id: `${newPlanId}-${row.id}`, plan_id: newPlanId }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from(table).insert(rows);

  if (insertError) throw insertError;
}

// Creates a new plan with a copy of the source plan's targets and wet food menu.
// The new plan becomes the only active plan.
export async function createFeedingPlan(sourcePlanId: string, name: string, startDate: string) {
  const planId = `plan-${Date.now()}`;

  // Insert as inactive first, so the app never sees an empty active plan
  const { error: insertError } = await supabase.from("feeding_plans").insert({ id: planId, name, start_date: startDate, is_active: 0 });

  if (insertError) throw insertError;

  await copyPlanTable("feeding_plan_items", PLAN_ITEM_COLUMNS, sourcePlanId, planId);
  await copyPlanTable("wet_food_schedule", WET_SCHEDULE_COLUMNS, sourcePlanId, planId);

  await setActiveFeedingPlan(planId);

  return { id: planId, name, start_date: startDate } as FeedingPlan;
}
