import { formatDate } from "@/utils/date";
import { supabase } from "@/utils/supabase";

type Meal = "MORNING" | "EVENING";

export type IntakeCell = { actual: number | null; expected: number } | null;

export type IntakeTable = {
  cats: { id: string; name: string }[];
  rows: {
    date: string;
    cats: Record<string, Record<Meal, IntakeCell>>;
  }[];
};

const round = (value: number) => Number(value.toFixed(2));

export async function getIntakeTable(days = 7): Promise<IntakeTable> {
  // Dates, newest first
  const dates: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(formatDate(d));
  }

  const { data: cats, error: catsError } = await supabase.from("cats").select("id, name").eq("care_type", "NORMAL").order("name");

  if (catsError) throw catsError;

  // Empty table: every cell is null (no plan yet)
  const rows: IntakeTable["rows"] = dates.map((date) => ({
    date,
    cats: Object.fromEntries(cats.map((cat) => [cat.id, { MORNING: null, EVENING: null }])),
  }));

  const { data: sessions, error: sessionsError } = await supabase.from("daily_feedings").select("id, cat_id, feeding_date, meal").in("feeding_date", dates);

  if (sessionsError) throw sessionsError;
  if (!sessions.length) return { cats, rows };

  const { data: items, error: itemsError } = await supabase
    .from("daily_feeding_items")
    .select("id, daily_feeding_id, planned_quantity")
    .in(
      "daily_feeding_id",
      sessions.map((s) => s.id),
    );

  if (itemsError) throw itemsError;
  if (!items.length) return { cats, rows };

  const { data: logs, error: logsError } = await supabase
    .from("feeding_logs")
    .select("daily_feeding_item_id, actual_quantity")
    .in(
      "daily_feeding_item_id",
      items.map((i) => i.id),
    );

  if (logsError) throw logsError;

  const sessionMap = new Map(sessions.map((s) => [s.id, s]));
  const rowMap = new Map(rows.map((row) => [row.date, row]));
  const itemMap = new Map(items.map((i) => [i.id, i]));

  // Find the cell for a session (date + cat + meal)
  const getCell = (sessionId: string) => {
    const session = sessionMap.get(sessionId);
    if (!session) return null;

    const meals = rowMap.get(session.feeding_date)?.cats[session.cat_id];
    if (!meals) return null;

    const meal = session.meal as Meal;
    if (!meals[meal]) meals[meal] = { actual: null, expected: 0 };

    return meals[meal];
  };

  // Add up expected amounts
  items.forEach((item) => {
    const cell = getCell(item.daily_feeding_id);
    if (cell) cell.expected = round(cell.expected + item.planned_quantity);
  });

  // Add up actual amounts
  logs.forEach((log) => {
    const item = itemMap.get(log.daily_feeding_item_id);
    if (!item) return;

    const cell = getCell(item.daily_feeding_id);
    if (cell) cell.actual = round((cell.actual ?? 0) + log.actual_quantity);
  });

  return { cats, rows };
}
