import { supabase } from "@/utils/supabase";

export type AddVaccinationInput = {
  vet_visit_id: string;
  cat_id: string;
  vaccine_name: string;
  next_due_date: string | null;
  note: string | null;
};

export type Vaccination = {
  id: string;
  vet_visit_id: string;
  cat_id: string;
  vaccine_name: string;
  next_due_date: string | null;
  note: string | null;
  created_at: string;

  // ข้อมูลจาก Vet Visit และ Cats
  cat_name: string;
  visit_date: string;
  hospital_name: string | null;
  veterinarian: string | null;
};

// เพิ่มประวัติวัคซีน 1 รายการ
export async function addVaccination(input: AddVaccinationInput): Promise<void> {
  const { error } = await supabase.from("cat_vaccinations").insert({
    id: `vaccination-${Date.now()}`,
    vet_visit_id: input.vet_visit_id,
    cat_id: input.cat_id,
    vaccine_name: input.vaccine_name.trim(),
    next_due_date: input.next_due_date || null,
    note: input.note?.trim() || null,
  });

  if (error) {
    throw error;
  }
}

// ดึงประวัติวัคซีนทั้งหมด
export async function getVaccinationHistory(): Promise<Vaccination[]> {
  const [{ data: vaccinationData, error: vaccinationError }, { data: visitData, error: visitError }, { data: catData, error: catError }] = await Promise.all([
    supabase.from("cat_vaccinations").select("*").order("created_at", { ascending: false }),

    supabase.from("vet_visits").select("id, visit_date, hospital_name, veterinarian"),

    supabase.from("cats").select("id, name"),
  ]);

  if (vaccinationError) throw vaccinationError;
  if (visitError) throw visitError;
  if (catError) throw catError;

  const visits = new Map((visitData ?? []).map((visit) => [visit.id, visit]));

  const cats = new Map((catData ?? []).map((cat) => [cat.id, cat]));

  return (vaccinationData ?? []).map((vaccination) => {
    const visit = visits.get(vaccination.vet_visit_id);
    const cat = cats.get(vaccination.cat_id);

    return {
      ...vaccination,
      cat_name: cat?.name ?? "ไม่พบข้อมูลแมว",
      visit_date: visit?.visit_date ?? "",
      hospital_name: visit?.hospital_name ?? null,
      veterinarian: visit?.veterinarian ?? null,
    };
  }) as Vaccination[];
}

// ดึงประวัติวัคซีนของแมวแต่ละตัว
export async function getVaccinationHistoryByCat(catId: string): Promise<Vaccination[]> {
  const vaccinations = await getVaccinationHistory();

  return vaccinations.filter((item) => item.cat_id === catId).sort((a, b) => b.visit_date.localeCompare(a.visit_date));
}

// แก้ไขวัคซีน 1 รายการ
export async function updateVaccination(id: string, vaccineName: string, nextDueDate: string | null, note: string) {
  const { error } = await supabase
    .from("cat_vaccinations")
    .update({ vaccine_name: vaccineName.trim(), next_due_date: nextDueDate || null, note: note.trim() || null })
    .eq("id", id);

  if (error) throw error;
}

// ลบวัคซีน 1 รายการ
export async function deleteVaccination(id: string) {
  const { error } = await supabase.from("cat_vaccinations").delete().eq("id", id);

  if (error) throw error;
}
