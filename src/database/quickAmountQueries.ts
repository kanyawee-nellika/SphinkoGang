import Storage from "expo-sqlite/kv-store";

export const DEFAULT_QUICK_AMOUNTS = [1, 3, 5, 10];

const STORAGE_KEY = "feedingPlan.quickAmounts";

function isValidAmounts(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === DEFAULT_QUICK_AMOUNTS.length && value.every((item) => typeof item === "number" && Number.isFinite(item) && item > 0);
}

export async function getQuickAmounts() {
  const saved = await Storage.getItem(STORAGE_KEY);

  if (!saved) return DEFAULT_QUICK_AMOUNTS;

  const parsed: unknown = JSON.parse(saved);

  return isValidAmounts(parsed) ? parsed : DEFAULT_QUICK_AMOUNTS;
}

export async function saveQuickAmounts(amounts: number[]) {
  await Storage.setItem(STORAGE_KEY, JSON.stringify(amounts));
}
