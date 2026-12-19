import { formatDate } from "@/utils/date";
import { supabase } from "@/utils/supabase";

export type EventType = "VOMIT" | "DIARRHEA" | "NOT_EATING" | "OTHER";

export const EVENT_TYPES: { key: EventType; label: string }[] = [
  { key: "VOMIT", label: "🤮 อาเจียน" },
  { key: "DIARRHEA", label: "💩 ท้องเสีย" },
  { key: "NOT_EATING", label: "🍽️ ไม่กินอาหาร" },
  { key: "OTHER", label: "📝 อื่น ๆ" },
];

export type CatEvent = {
  id: string;
  cat_id: string;
  cat_name: string;
  event_date: string;
  type: EventType;
  note: string | null;
  photo_path: string | null;
};

export async function getCatsForEvents() {
  const { data, error } = await supabase.from("cats").select("id, name").order("name");

  if (error) throw error;

  return data as { id: string; name: string }[];
}

export async function getRecentEvents(days = 30): Promise<CatEvent[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [eventsResult, catsResult] = await Promise.all([
    supabase
      .from("cat_events")
      .select("id, cat_id, event_date, type, note, photo_path")
      .gte("event_date", formatDate(since))
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("cats").select("id, name"),
  ]);

  if (eventsResult.error) throw eventsResult.error;
  if (catsResult.error) throw catsResult.error;

  const catMap = new Map(catsResult.data.map((cat) => [cat.id, cat.name]));

  return eventsResult.data.map((event) => ({
    id: event.id,
    cat_id: event.cat_id,
    cat_name: catMap.get(event.cat_id) ?? "",
    event_date: event.event_date,
    type: event.type,
    note: event.note,
    photo_path: event.photo_path ? supabase.storage.from("event-photos").getPublicUrl(event.photo_path).data.publicUrl : null,
  })) as CatEvent[];
}

export async function addEvent(catId: string, type: EventType, note: string, photoUri: string | null) {
  const id = `event-${Date.now()}-${catId}`;
  let photoPath: string | null = null;

  if (photoUri) {
    // Works on both web and mobile
    const response = await fetch(photoUri);
    const blob = await response.blob();

    photoPath = `${id}.jpg`;

    const { error: uploadError } = await supabase.storage.from("event-photos").upload(photoPath, blob, { contentType: "image/jpeg" });

    if (uploadError) throw uploadError;
  }

  const { error } = await supabase.from("cat_events").insert({
    id,
    cat_id: catId,
    event_date: formatDate(new Date()),
    type,
    note: note.trim() === "" ? null : note.trim(),
    photo_path: photoPath,
  });

  if (error) throw error;
}

export async function deleteEvent(id: string) {
  const { data } = await supabase.from("cat_events").select("photo_path").eq("id", id).maybeSingle();

  const { error } = await supabase.from("cat_events").delete().eq("id", id);

  if (error) throw error;

  // Remove the photo file too (ignore errors, the event is already gone)
  if (data?.photo_path) {
    await supabase.storage.from("event-photos").remove([data.photo_path]);
  }
}

// Changes the type and note only (the photo stays as it is)
export async function updateEvent(id: string, type: EventType, note: string) {
  const { error } = await supabase
    .from("cat_events")
    .update({ type, note: note.trim() === "" ? null : note.trim() })
    .eq("id", id);

  if (error) throw error;
}
