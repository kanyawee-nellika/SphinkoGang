import { getFeedingDayInfo } from "@/utils/feedingPlan";

export type WetFoodSchedule = {
  weekday: number;
  week_parity: "ODD" | "EVEN" | "ALL";
  food_id: string;
  quantity: number;
  unit: string;
};

export type WetFoodItem = {
  id: string;
  name: string;
  brand: string | null;
  product_url: string | null;
};

export type WetFoodPurchaseResult = {
  food_id: string;
  name: string;
  brand: string | null;
  product_url: string | null;
  required: number;
  stock: number;
  shortage: number;
  purchase: number;
};

function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getEndOfNextMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 2, 0);
}

export function calculateWetFoodPurchase(params: {
  checkedDate: string;
  planStartDate: string;
  schedules: WetFoodSchedule[];
  foods: WetFoodItem[];
  stocks: Record<string, number>;
}): WetFoodPurchaseResult[] {
  const { checkedDate, planStartDate, schedules, foods, stocks } = params;

  const startDate = parseDate(checkedDate);

  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid stock check date.");
  }

  const endDate = getEndOfNextMonth(startDate);
  const requiredMap: Record<string, number> = {};

  foods.forEach((food) => {
    requiredMap[food.id] = 0;
  });

  for (const currentDate = new Date(startDate); currentDate <= endDate; currentDate.setDate(currentDate.getDate() + 1)) {
    const dayInfo = getFeedingDayInfo(currentDate, planStartDate);

    schedules.forEach((item) => {
      const parityMatches = item.week_parity === "ALL" || item.week_parity === dayInfo.weekParity;

      if (item.weekday === dayInfo.weekday && parityMatches) {
        requiredMap[item.food_id] = (requiredMap[item.food_id] ?? 0) + item.quantity;
      }
    });
  }

  return foods.map((food) => {
    const required = requiredMap[food.id] ?? 0;
    const stock = Math.max(0, stocks[food.id] ?? 0);
    const shortage = Math.max(0, required - stock);

    return {
      food_id: food.id,
      name: food.name,
      brand: food.brand,
      product_url: food.product_url ?? null,
      required,
      stock,
      shortage,
      purchase: shortage === 0 ? 0 : Math.ceil(shortage / 12) * 12,
    };
  });
}
