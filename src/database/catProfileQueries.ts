import { supabase } from "@/utils/supabase";

export type CatProfile = {
  id: string;
  name: string;
  microchip_id: string | null;
  birth_date: string | null;
};

// Fields shown in "General info".
// To add a new field later: add a column to the cats table, then add it here.
export const CAT_INFO_FIELDS: { key: keyof CatInfo; label: string }[] = [
  { key: "microchip_id", label: "Microchip ID" },
  { key: "birth_date", label: "Birthday (YYYY-MM-DD)" },
];

export type CatInfo = {
  microchip_id: string | null;
  birth_date: string | null;
};

export type CatNote = {
  id: string;
  cat_id: string;
  note_date: string;
  note: string;
};

export async function getCatProfiles() {
  const { data, error } = await supabase.from("cats").select("id, name, microchip_id, birth_date").order("name");

  if (error) throw error;

  return data as CatProfile[];
}

export async function updateCatInfo(catId: string, info: CatInfo) {
  const { error } = await supabase.from("cats").update(info).eq("id", catId);

  if (error) throw error;
}

export async function getCatNotes(catId: string) {
  const { data, error } = await supabase.from("cat_notes").select("id, cat_id, note_date, note").eq("cat_id", catId).order("note_date", { ascending: false }).order("created_at", { ascending: false });

  if (error) throw error;

  return data as CatNote[];
}

export async function addCatNote(catId: string, noteDate: string, note: string) {
  const { error } = await supabase.from("cat_notes").insert({
    id: `note-${Date.now()}-${catId}`,
    cat_id: catId,
    note_date: noteDate,
    note: note.trim(),
  });

  if (error) throw error;
}

export async function updateCatNote(id: string, noteDate: string, note: string) {
  const { error } = await supabase.from("cat_notes").update({ note_date: noteDate, note: note.trim() }).eq("id", id);

  if (error) throw error;
}

export async function deleteCatNote(id: string) {
  const { error } = await supabase.from("cat_notes").delete().eq("id", id);

  if (error) throw error;
}
