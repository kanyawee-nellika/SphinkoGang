import { getFeedingDayInfo } from "@/utils/feedingPlan";
import { supabase } from "@/utils/supabase";

type FeedingCat = {
  cat_id: string;
  cat_name: string;
  meal: "MORNING" | "EVENING";
  food_id: string;
  target_quantity: number;
  food_name: string;
  brand: string;
};

type WetFood = {
  brand: string;
  food_name: string;
  quantity: number;
  unit: string;
  sort_order: number;
};

export type FeedingProgress = {
  morningCompleted: number;
  eveningCompleted: number;
};

export async function getDailyFeedingPlan(selectedDate: Date) {
  // 1. Get the active feeding plan
  const { data: plan, error: planError } = await supabase.from("feeding_plans").select("id, start_date").eq("is_active", 1).order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (planError) throw planError;

  if (!plan) {
    throw new Error("No active feeding plan found.");
  }

  // 2. Calculate the week and day type
  const dayInfo = getFeedingDayInfo(selectedDate, plan.start_date);

  // 3. Get data needed for the feeding plan
  const [itemsResult, catsResult, foodsResult] = await Promise.all([
    supabase.from("feeding_plan_items").select("cat_id, meal, food_id, target_quantity").eq("plan_id", plan.id).eq("day_type", dayInfo.dayType).eq("week_no", dayInfo.weekNo),

    supabase.from("cats").select("id, name").eq("care_type", "NORMAL"),

    supabase.from("foods").select("id, name, brand"),
  ]);

  if (itemsResult.error) throw itemsResult.error;
  if (catsResult.error) throw catsResult.error;
  if (foodsResult.error) throw foodsResult.error;

  const catMap = new Map(catsResult.data.map((cat) => [cat.id, cat.name]));

  const foodMap = new Map<string, { name: string; brand: string }>(foodsResult.data.map((food) => [food.id, { name: food.name, brand: food.brand ?? "" }]));

  const cats: FeedingCat[] = itemsResult.data
    .filter((item) => catMap.has(item.cat_id))
    .map((item) => ({
      cat_id: item.cat_id,
      cat_name: catMap.get(item.cat_id)!,
      meal: item.meal,
      food_id: item.food_id,
      target_quantity: item.target_quantity,
      food_name: foodMap.get(item.food_id)?.name ?? "",
      brand: foodMap.get(item.food_id)?.brand ?? "",
    }))
    .sort((a, b) => {
      const catOrder = a.cat_id.localeCompare(b.cat_id);

      if (catOrder !== 0) return catOrder;

      return a.meal === "MORNING" ? -1 : 1;
    });

  // 4. Get the shared wet-food menu
  let wetFoods: WetFood[] = [];

  if (dayInfo.dayType === "WET_DAY") {
    const { data: schedule, error: scheduleError } = await supabase
      .from("wet_food_schedule")
      .select("food_id, quantity, unit, sort_order")
      .eq("plan_id", plan.id)
      .eq("weekday", dayInfo.weekday)
      .in("week_parity", ["ALL", dayInfo.weekParity])
      .order("sort_order");

    if (scheduleError) throw scheduleError;

    wetFoods = schedule.map((item) => ({
      brand: foodMap.get(item.food_id)?.brand ?? "",
      food_name: foodMap.get(item.food_id)?.name ?? "",
      quantity: item.quantity,
      unit: item.unit,
      sort_order: item.sort_order,
    }));
  }

  return {
    dateInfo: dayInfo,
    cats,
    wetFoods,
  };
}

export async function getFeedingProgress(date: string): Promise<FeedingProgress> {
  const { data: sessions, error: sessionsError } = await supabase.from("daily_feedings").select("cat_id, meal").eq("feeding_date", date).eq("status", "COMPLETED");

  if (sessionsError) throw sessionsError;

  const { data: cats, error: catsError } = await supabase.from("cats").select("id").eq("care_type", "NORMAL");

  if (catsError) throw catsError;

  const normalIds = new Set(cats.map((c) => c.id));
  const normal = sessions.filter((s) => normalIds.has(s.cat_id));

  return {
    morningCompleted: normal.filter((s) => s.meal === "MORNING").length,
    eveningCompleted: normal.filter((s) => s.meal === "EVENING").length,
  };
}
