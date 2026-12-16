import { supabase } from "@/utils/supabase";
import type { WetFoodItem, WetFoodSchedule } from "@/utils/wetFoodShopping";

export async function getWetFoodShoppingSource() {
  const { data: plan, error: planError } = await supabase.from("feeding_plans").select("id, start_date").eq("is_active", 1).single();

  if (planError) throw planError;
  if (!plan) throw new Error("ไม่พบแผนการให้อาหารที่กำลังใช้งาน");

  const { data: scheduleData, error: scheduleError } = await supabase.from("wet_food_schedule").select("weekday, week_parity, food_id, quantity, unit").eq("plan_id", plan.id);

  if (scheduleError) throw scheduleError;

  const schedules = (scheduleData ?? []) as WetFoodSchedule[];
  const foodIds = [...new Set(schedules.map((item) => item.food_id))];

  if (foodIds.length === 0) {
    return {
      planStartDate: plan.start_date,
      schedules: [],
      foods: [],
    };
  }

  const { data: foodData, error: foodError } = await supabase.from("foods").select("id, name, brand, product_url").in("id", foodIds).eq("food_type", "WET").eq("is_active", 1);

  if (foodError) throw foodError;

  return {
    planStartDate: plan.start_date,
    schedules,
    foods: (foodData ?? []) as WetFoodItem[],
  };
}
