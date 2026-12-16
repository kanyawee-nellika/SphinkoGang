import { supabase } from "@/utils/supabase";

export type VetVisitVaccinationInput = {
  vaccine_name: string;
  next_due_date: string | null;
  note: string;
};

export type VetVisitCatInput = {
  cat_id: string;
  symptoms: string;
  diagnosis: string;
  examination: string;
  treatment: string;
  medication: string;
  cost: number | null;
  note: string;
  vaccinations: VetVisitVaccinationInput[];
};

export type AddVetVisitInput = {
  visit_date: string;
  hospital_name: string;
  veterinarian: string;
  reason: string;
  general_note: string;
  total_cost: number | null;
  next_appointment: string | null;
  cats: VetVisitCatInput[];
};

export type VetVisit = {
  id: string;
  visit_date: string;
  hospital_name: string | null;
  veterinarian: string | null;
  reason: string | null;
  general_note: string | null;
  total_cost: number | null;
  next_appointment: string | null;
  cats: {
    cat_id: string;
    cat_name: string;
    symptoms: string | null;
    diagnosis: string | null;
    examination: string | null;
    treatment: string | null;
    medication: string | null;
    cost: number | null;
    note: string | null;
  }[];
};

export async function addVetVisit(input: AddVetVisitInput) {
  if (input.cats.length === 0) {
    throw new Error("กรุณาเลือกแมวอย่างน้อย 1 ตัว");
  }

  const visitId = `visit-${Date.now()}`;

  const { error: visitError } = await supabase.from("vet_visits").insert({
    id: visitId,
    visit_date: input.visit_date,
    hospital_name: input.hospital_name.trim() || null,
    veterinarian: input.veterinarian.trim() || null,
    reason: input.reason.trim() || null,
    general_note: input.general_note.trim() || null,
    total_cost: input.total_cost,
    next_appointment: input.next_appointment || null,
  });

  if (visitError) throw visitError;

  try {
    const catRows = input.cats.map((cat) => ({
      id: `${visitId}-${cat.cat_id}`,
      visit_id: visitId,
      cat_id: cat.cat_id,
      symptoms: cat.symptoms.trim() || null,
      diagnosis: cat.diagnosis.trim() || null,
      examination: cat.examination.trim() || null,
      treatment: cat.treatment.trim() || null,
      medication: cat.medication.trim() || null,
      cost: cat.cost,
      note: cat.note.trim() || null,
    }));

    const { error: catError } = await supabase.from("vet_visit_cats").insert(catRows);

    if (catError) throw catError;

    // บันทึกวัคซีนแยกเป็นรายการตามแมวและชนิดวัคซีน
    const vaccinationRows = input.cats.flatMap((cat) =>
      (cat.vaccinations ?? [])
        .filter((vaccination) => vaccination.vaccine_name.trim())
        .map((vaccination, index) => ({
          id: `vaccination-${visitId}-${cat.cat_id}-${index}`,
          vet_visit_id: visitId,
          cat_id: cat.cat_id,
          vaccine_name: vaccination.vaccine_name.trim(),
          next_due_date: vaccination.next_due_date || null,
          note: vaccination.note.trim() || null,
        })),
    );

    if (vaccinationRows.length > 0) {
      const { error: vaccinationError } = await supabase.from("cat_vaccinations").insert(vaccinationRows);

      if (vaccinationError) throw vaccinationError;
    }

    const eventRows = input.cats.map((cat) => ({
      id: `${visitId}-event-${cat.cat_id}`,
      cat_id: cat.cat_id,
      event_date: input.visit_date,
      type: "OTHER",
      note: "ไปหาหมอ",
      vet_visit_id: visitId,
    }));

    const { error: eventError } = await supabase.from("cat_events").insert(eventRows);

    if (eventError) throw eventError;

    return visitId;
  } catch (error) {
    await supabase.from("vet_visits").delete().eq("id", visitId);
    throw error;
  }
}

export async function getVetVisits(): Promise<VetVisit[]> {
  const [visitsResult, visitCatsResult, catsResult] = await Promise.all([
    supabase.from("vet_visits").select("*").order("visit_date", { ascending: false }),

    supabase.from("vet_visit_cats").select("*"),

    supabase.from("cats").select("id, name"),
  ]);

  if (visitsResult.error) throw visitsResult.error;
  if (visitCatsResult.error) throw visitCatsResult.error;
  if (catsResult.error) throw catsResult.error;

  const catMap = new Map(catsResult.data.map((cat) => [cat.id, cat.name]));

  return visitsResult.data.map((visit) => ({
    id: visit.id,
    visit_date: visit.visit_date,
    hospital_name: visit.hospital_name,
    veterinarian: visit.veterinarian,
    reason: visit.reason,
    general_note: visit.general_note,
    total_cost: visit.total_cost,
    next_appointment: visit.next_appointment,
    cats: visitCatsResult.data
      .filter((item) => item.visit_id === visit.id)
      .map((item) => ({
        cat_id: item.cat_id,
        cat_name: catMap.get(item.cat_id) ?? "",
        symptoms: item.symptoms,
        diagnosis: item.diagnosis,
        examination: item.examination,
        treatment: item.treatment,
        medication: item.medication,
        cost: item.cost,
        note: item.note,
      })),
  }));
}
