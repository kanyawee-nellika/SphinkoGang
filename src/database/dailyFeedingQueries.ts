import { getFeedingDayInfo } from "@/utils/feedingPlan";
import { supabase } from "@/utils/supabase";

export type FeedingMeal = "MORNING" | "EVENING";

export type DailyFeedingRecord = {
  id: string;
  cat_id: string;
  cat_name: string;
  meal: FeedingMeal;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  daily_feeding_item_id: string;
  food_name: string;
  planned_quantity: number;
  actual_quantity: number | null;
  unit: string;
};

type DailyFeedingSession = {
  id: string;
  cat_id: string;
  meal: FeedingMeal;
  status: DailyFeedingRecord["status"];
};

function getSelectedDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// 1. Create daily feeding sessions and planned food items
export async function ensureDailyFeedingRecords(date: string) {
  const { data: cats, error: catsError } = await supabase.from("cats").select("id").eq("care_type", "NORMAL");

  if (catsError) throw catsError;

  if (!cats.length) return;

  const sessions = (["MORNING", "EVENING"] as FeedingMeal[]).flatMap((meal) =>
    cats.map((cat) => ({
      id: `feeding-${date}-${cat.id}-${meal}`,
      feeding_date: date,
      cat_id: cat.id,
      meal,
      status: "PENDING",
    })),
  );

  const { error: sessionError } = await supabase.from("daily_feedings").upsert(sessions, {
    onConflict: "feeding_date,cat_id,meal",
    ignoreDuplicates: true,
  });

  if (sessionError) throw sessionError;

  // 2. Get active feeding plan
  const { data: plan, error: planError } = await supabase.from("feeding_plans").select("id, start_date").eq("is_active", 1).order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (planError) throw planError;

  if (!plan) {
    throw new Error("No active feeding plan found.");
  }

  // 3. Calculate feeding day information
  const selectedDate = getSelectedDate(date);

  console.log("DEBUG ensureDailyFeedingRecords:", selectedDate, selectedDate instanceof Date);

  console.log("DEBUG getFeedingDayInfo input:", {
    value: selectedDate,
    constructor: selectedDate?.constructor?.name,
    isDate: selectedDate instanceof Date,
    type: typeof selectedDate,
  });

  const dayInfo = getFeedingDayInfo(selectedDate, plan.start_date);

  console.log("DEBUG date:", date);
  console.log("DEBUG selectedDate:", selectedDate);
  console.log("DEBUG constructor:", selectedDate.constructor.name);
  console.log("DEBUG is Date:", selectedDate instanceof Date);

  // 4. Get planned food items
  const { data: planItems, error: itemsError } = await supabase
    .from("feeding_plan_items")
    .select("cat_id, meal, food_id, target_quantity, unit")
    .eq("plan_id", plan.id)
    .eq("day_type", dayInfo.dayType)
    .eq("week_no", dayInfo.weekNo)
    .in(
      "cat_id",
      cats.map((cat) => cat.id),
    );

  if (itemsError) throw itemsError;

  const dailyItems = planItems.map((item) => ({
    id: `daily-item-${date}-${item.cat_id}-${item.meal}-${item.food_id}`,
    daily_feeding_id: `feeding-${date}-${item.cat_id}-${item.meal}`,
    food_id: item.food_id,
    planned_quantity: item.target_quantity,
    unit: item.unit,
    sort_order: 1,
  }));

  if (dailyItems.length > 0) {
    const { error: dailyItemsError } = await supabase.from("daily_feeding_items").upsert(dailyItems, {
      onConflict: "id",
      ignoreDuplicates: true,
    });

    if (dailyItemsError) throw dailyItemsError;
  }
}

// 2. Read daily feeding records
export async function getDailyFeedingRecords(date: string) {
  const { data: sessions, error: sessionsError } = await supabase.from("daily_feedings").select("id, cat_id, meal, status").eq("feeding_date", date);

  if (sessionsError) throw sessionsError;

  if (!sessions.length) return [];

  const sessionIds = sessions.map((session) => session.id);
  const catIds = [...new Set(sessions.map((session) => session.cat_id))];

  const [catsResult, itemsResult] = await Promise.all([
    supabase.from("cats").select("id, name").eq("care_type", "NORMAL").in("id", catIds),

    supabase.from("daily_feeding_items").select("id, daily_feeding_id, food_id, planned_quantity, unit").in("daily_feeding_id", sessionIds),
  ]);

  if (catsResult.error) throw catsResult.error;
  if (itemsResult.error) throw itemsResult.error;

  const items = itemsResult.data;

  if (!items.length) return [];

  const foodIds = [...new Set(items.map((item) => item.food_id))];
  const itemIds = items.map((item) => item.id);

  const [foodsResult, logsResult] = await Promise.all([
    supabase.from("foods").select("id, name").in("id", foodIds),

    supabase.from("feeding_logs").select("daily_feeding_item_id, actual_quantity").in("daily_feeding_item_id", itemIds),
  ]);

  if (foodsResult.error) throw foodsResult.error;
  if (logsResult.error) throw logsResult.error;

  const catMap = new Map(catsResult.data.map((cat) => [cat.id, cat.name]));

  const foodMap = new Map(foodsResult.data.map((food) => [food.id, food.name]));

  const sessionMap = new Map(sessions.map((session) => [session.id, session]));

  const logMap = new Map(logsResult.data.map((log) => [log.daily_feeding_item_id, log.actual_quantity]));

  return items
    .map((item) => {
      const session = sessionMap.get(item.daily_feeding_id);

      if (!session || !catMap.has(session.cat_id)) {
        return null;
      }

      return {
        id: session.id,
        cat_id: session.cat_id,
        cat_name: catMap.get(session.cat_id)!,
        meal: session.meal,
        status: session.status,
        daily_feeding_item_id: item.id,
        food_name: foodMap.get(item.food_id) ?? "",
        planned_quantity: item.planned_quantity,
        actual_quantity: logMap.get(item.id) ?? null,
        unit: item.unit,
      };
    })
    .filter((record): record is DailyFeedingRecord => record !== null)
    .sort((a, b) => {
      const catOrder = a.cat_name.localeCompare(b.cat_name);

      if (catOrder !== 0) return catOrder;

      return a.meal === "MORNING" ? -1 : 1;
    });
}

// 3. Update feeding status
export async function saveFeedingStatus(date: string, catId: string, meal: FeedingMeal, completed: boolean) {
  const id = `feeding-${date}-${catId}-${meal}`;

  const { error } = await supabase.from("daily_feedings").upsert(
    {
      id,
      feeding_date: date,
      cat_id: catId,
      meal,
      status: completed ? "COMPLETED" : "PENDING",
    },
    {
      onConflict: "feeding_date,cat_id,meal",
    },
  );

  if (error) throw error;
}

// 4. Save actual quantity
export async function saveActualQuantity(dailyFeedingItemId: string, actualQuantity: number | null) {
  const { data: item, error: itemError } = await supabase.from("daily_feeding_items").select("daily_feeding_id").eq("id", dailyFeedingItemId).single();

  if (itemError) throw itemError;

  const logId = `log-${dailyFeedingItemId}`;

  if (actualQuantity === null) {
    const { error } = await supabase.from("feeding_logs").delete().eq("id", logId);

    if (error) throw error;
  } else {
    const { error } = await supabase.from("feeding_logs").upsert(
      {
        id: logId,
        daily_feeding_item_id: dailyFeedingItemId,
        actual_quantity: actualQuantity,
        unit: "g",
        logged_at: new Date().toISOString(),
      },
      {
        onConflict: "id",
      },
    );

    if (error) throw error;
  }

  // 5. Update session status based on saved actual quantities
  const { data: dailyItems, error: dailyItemsError } = await supabase.from("daily_feeding_items").select("id").eq("daily_feeding_id", item.daily_feeding_id);

  if (dailyItemsError) throw dailyItemsError;

  const dailyItemIds = dailyItems.map((row) => row.id);

  let hasActualQuantity = false;

  if (dailyItemIds.length > 0) {
    const { data: logs, error: logsError } = await supabase.from("feeding_logs").select("id").in("daily_feeding_item_id", dailyItemIds);

    if (logsError) throw logsError;

    hasActualQuantity = logs.length > 0;
  }

  const { error: statusError } = await supabase
    .from("daily_feedings")
    .update({
      status: hasActualQuantity ? "COMPLETED" : "PENDING",
    })
    .eq("id", item.daily_feeding_id);

  if (statusError) throw statusError;
}
