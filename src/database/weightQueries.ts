import { supabase } from "@/utils/supabase";

export type WeightLog = {
  id: string;
  cat_id: string;
  weigh_date: string;
  weight_kg: number;
  diff: number | null; // change from the previous weigh-in of the same cat
};

export type CatWeights = {
  cat_id: string;
  cat_name: string;
  logs: WeightLog[]; // newest first
};

const round = (value: number) => Number(value.toFixed(2));

export async function getCatsWeights(limit = 10): Promise<CatWeights[]> {
  const [catsResult, logsResult] = await Promise.all([
    supabase.from("cats").select("id, name").order("name"),
    supabase.from("weight_logs").select("id, cat_id, weigh_date, weight_kg, created_at").order("weigh_date", { ascending: false }).order("created_at", { ascending: false }),
  ]);

  if (catsResult.error) throw catsResult.error;
  if (logsResult.error) throw logsResult.error;

  return catsResult.data.map((cat) => {
    const catLogs = logsResult.data.filter((log) => log.cat_id === cat.id);

    const logs: WeightLog[] = catLogs.slice(0, limit).map((log, index) => {
      const previous = catLogs[index + 1]; // older entry (list is newest first)

      return {
        id: log.id,
        cat_id: log.cat_id,
        weigh_date: log.weigh_date,
        weight_kg: Number(log.weight_kg),
        diff: previous ? round(Number(log.weight_kg) - Number(previous.weight_kg)) : null,
      };
    });

    return { cat_id: cat.id, cat_name: cat.name, logs };
  });
}

export async function addWeight(catId: string, weightKg: number, date: string) {
  const { error } = await supabase.from("weight_logs").insert({
    id: `weight-${Date.now()}-${catId}`,
    cat_id: catId,
    weigh_date: date,
    weight_kg: weightKg,
  });

  if (error) throw error;
}

export async function deleteWeight(id: string) {
  const { error } = await supabase.from("weight_logs").delete().eq("id", id);

  if (error) throw error;
}

export async function updateWeight(id: string, weightKg: number, date: string) {
  const { error } = await supabase.from("weight_logs").update({ weigh_date: date, weight_kg: weightKg }).eq("id", id);

  if (error) throw error;
}

export type LatestWeight = {
  weight_kg: number;
  weigh_date: string;
  diff: number | null; // change from the previous weigh-in
};

export async function getLatestWeights(): Promise<Record<string, LatestWeight>> {
  const { data, error } = await supabase.from("weight_logs").select("cat_id, weigh_date, weight_kg, created_at").order("weigh_date", { ascending: false }).order("created_at", { ascending: false });

  if (error) throw error;

  const result: Record<string, LatestWeight> = {};
  const seen: Record<string, number> = {};

  for (const log of data) {
    seen[log.cat_id] = (seen[log.cat_id] ?? 0) + 1;

    if (seen[log.cat_id] === 1) {
      // newest entry for this cat
      result[log.cat_id] = {
        weight_kg: Number(log.weight_kg),
        weigh_date: log.weigh_date,
        diff: null,
      };
    } else if (seen[log.cat_id] === 2) {
      // second newest = previous weigh-in
      const latest = result[log.cat_id];
      latest.diff = Number((latest.weight_kg - Number(log.weight_kg)).toFixed(2));
    }
  }

  return result;
}
