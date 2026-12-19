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

export type VetVisitDetails = {
  visit_date: string;
  hospital_name: string;
  veterinarian: string;
  reason: string;
  general_note: string;
  total_cost: number | null;
  next_appointment: string | null;
};

export type VetVisitCatDetails = {
  symptoms: string;
  diagnosis: string;
  examination: string;
  treatment: string;
  medication: string;
  cost: number | null;
  note: string;
};

// Visit details are shared by every cat in the visit
export async function updateVetVisit(visitId: string, details: VetVisitDetails) {
  const { error } = await supabase
    .from("vet_visits")
    .update({
      visit_date: details.visit_date,
      hospital_name: details.hospital_name.trim() || null,
      veterinarian: details.veterinarian.trim() || null,
      reason: details.reason.trim() || null,
      general_note: details.general_note.trim() || null,
      total_cost: details.total_cost,
      next_appointment: details.next_appointment || null,
    })
    .eq("id", visitId);

  if (error) throw error;
}

// Details for one cat in the visit
export async function updateVetVisitCat(visitId: string, catId: string, details: VetVisitCatDetails) {
  const { error } = await supabase
    .from("vet_visit_cats")
    .update({
      symptoms: details.symptoms.trim() || null,
      diagnosis: details.diagnosis.trim() || null,
      examination: details.examination.trim() || null,
      treatment: details.treatment.trim() || null,
      medication: details.medication.trim() || null,
      cost: details.cost,
      note: details.note.trim() || null,
    })
    .eq("visit_id", visitId)
    .eq("cat_id", catId);

  if (error) throw error;
}

// Removes one cat from a visit, together with that cat's vaccinations and event.
// The visit itself is removed when no cats are left in it.
export async function removeCatFromVetVisit(visitId: string, catId: string) {
  const { error: vaccinationError } = await supabase.from("cat_vaccinations").delete().eq("vet_visit_id", visitId).eq("cat_id", catId);

  if (vaccinationError) throw vaccinationError;

  const { error: eventError } = await supabase.from("cat_events").delete().eq("vet_visit_id", visitId).eq("cat_id", catId);

  if (eventError) throw eventError;

  const { error: catError } = await supabase.from("vet_visit_cats").delete().eq("visit_id", visitId).eq("cat_id", catId);

  if (catError) throw catError;

  const { data: remaining, error: remainingError } = await supabase.from("vet_visit_cats").select("id").eq("visit_id", visitId).limit(1);

  if (remainingError) throw remainingError;

  if ((remaining ?? []).length === 0) {
    const { error: visitError } = await supabase.from("vet_visits").delete().eq("id", visitId);

    if (visitError) throw visitError;
  }
}

// Deletes the whole visit, with every cat's details, vaccinations, and events in it
export async function deleteVetVisit(visitId: string) {
  const { error: eventError } = await supabase.from("cat_events").delete().eq("vet_visit_id", visitId);

  if (eventError) throw eventError;

  const { error: vaccinationError } = await supabase.from("cat_vaccinations").delete().eq("vet_visit_id", visitId);

  if (vaccinationError) throw vaccinationError;

  const { error: catError } = await supabase.from("vet_visit_cats").delete().eq("visit_id", visitId);

  if (catError) throw catError;

  const { error } = await supabase.from("vet_visits").delete().eq("id", visitId);

  if (error) throw error;
}
