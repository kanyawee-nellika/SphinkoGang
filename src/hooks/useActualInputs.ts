import { useEffect, useRef, useState } from "react";

import type { DailyFeedingRecord } from "@/database/dailyFeedingQueries";

type Options = {
  records: DailyFeedingRecord[];
  saveActual: (itemId: string, quantity: number | null) => Promise<void>;
  onError: (message: string | null) => void;
};

export function useActualInputs({ records, saveActual, onError }: Options) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [savingItems, setSavingItems] = useState<Record<string, boolean>>({});
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Fill inputs from saved records
  useEffect(() => {
    const next: Record<string, string> = {};

    records.forEach((record) => {
      next[record.daily_feeding_item_id] = record.actual_quantity === null ? "" : String(record.actual_quantity);
    });

    setInputs(next);
  }, [records]);

  // Clear pending timers when leaving the screen
  useEffect(() => {
    const timers = saveTimers.current;

    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  // Typed value is saved after the user stops typing for a moment
  const changeInput = (itemId: string, value: string) => {
    setInputs((previous) => ({ ...previous, [itemId]: value }));

    if (saveTimers.current[itemId]) {
      clearTimeout(saveTimers.current[itemId]);
    }

    saveTimers.current[itemId] = setTimeout(async () => {
      const trimmed = value.trim();
      const quantity = trimmed === "" ? null : Number(trimmed);

      if (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) {
        return;
      }

      setSavingItems((previous) => ({ ...previous, [itemId]: true }));

      try {
        await saveActual(itemId, quantity);
        onError(null);
      } catch (error) {
        onError(error instanceof Error ? error.message : "Could not save actual amount.");
      } finally {
        setSavingItems((previous) => ({ ...previous, [itemId]: false }));
      }
    }, 800);
  };

  // Set an exact amount (null clears it) and save right away
  const setAmount = async (itemId: string, amount: number | null) => {
    // Cancel any pending auto-save so it can't overwrite this change
    if (saveTimers.current[itemId]) {
      clearTimeout(saveTimers.current[itemId]);
    }

    setInputs((previous) => ({ ...previous, [itemId]: amount === null ? "" : String(amount) }));
    setSavingItems((previous) => ({ ...previous, [itemId]: true }));

    try {
      await saveActual(itemId, amount);
      onError(null);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not save actual amount.");
    } finally {
      setSavingItems((previous) => ({ ...previous, [itemId]: false }));
    }
  };

  // Add (+) or subtract (-) from the current total and save right away
  const addAmount = async (itemId: string, amount: number) => {
    if (!Number.isFinite(amount) || amount === 0) return false;

    const current = Number(inputs[itemId]);
    const base = Number.isFinite(current) ? current : 0;
    const next = Math.max(0, Number((base + amount).toFixed(2)));

    await setAmount(itemId, next === 0 ? null : next);

    return true;
  };

  return { inputs, savingItems, changeInput, addAmount, setAmount };
}
