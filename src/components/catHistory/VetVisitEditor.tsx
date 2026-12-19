import { useState } from "react";
import { Pressable, Text, TextInput, View, type KeyboardTypeOptions } from "react-native";

import { updateVetVisit, updateVetVisitCat, type VetVisit } from "@/database/vetVisitQueries";
import { styles } from "@/styles/catHistory.styles";
import { isValidDateString } from "@/utils/date";

type Props = {
  visit: VetVisit;
  catId: string;
  onSaved: () => void;
  onCancel: () => void;
};

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
};

export function Field({ label, value, onChangeText, multiline = false, keyboardType = "default" }: FieldProps) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>

      <TextInput value={value} onChangeText={onChangeText} multiline={multiline} keyboardType={keyboardType} style={[styles.input, multiline && styles.multiline]} />
    </View>
  );
}

export function isValidCost(value: string) {
  const trimmed = value.trim();

  return trimmed === "" || (Number.isFinite(Number(trimmed)) && Number(trimmed) >= 0);
}

export const toCost = (value: string) => (value.trim() === "" ? null : Number(value));

export default function VetVisitEditor({ visit, catId, onSaved, onCancel }: Props) {
  const cat = visit.cats.find((item) => item.cat_id === catId);

  const [visitDate, setVisitDate] = useState(visit.visit_date);
  const [hospital, setHospital] = useState(visit.hospital_name ?? "");
  const [veterinarian, setVeterinarian] = useState(visit.veterinarian ?? "");
  const [reason, setReason] = useState(visit.reason ?? "");
  const [generalNote, setGeneralNote] = useState(visit.general_note ?? "");
  const [totalCost, setTotalCost] = useState(visit.total_cost === null ? "" : String(visit.total_cost));
  const [nextAppointment, setNextAppointment] = useState(visit.next_appointment ?? "");

  const [symptoms, setSymptoms] = useState(cat?.symptoms ?? "");
  const [diagnosis, setDiagnosis] = useState(cat?.diagnosis ?? "");
  const [examination, setExamination] = useState(cat?.examination ?? "");
  const [treatment, setTreatment] = useState(cat?.treatment ?? "");
  const [medication, setMedication] = useState(cat?.medication ?? "");
  const [catCost, setCatCost] = useState(cat?.cost === null || cat?.cost === undefined ? "" : String(cat.cost));
  const [catNote, setCatNote] = useState(cat?.note ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!isValidDateString(visitDate)) {
      setError("Visit date must be a real date in YYYY-MM-DD format.");
      return;
    }

    if (nextAppointment.trim() !== "" && !isValidDateString(nextAppointment.trim())) {
      setError("Next appointment must be a real date in YYYY-MM-DD format.");
      return;
    }

    if (!isValidCost(totalCost) || !isValidCost(catCost)) {
      setError("Cost must be a number of 0 or more.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await updateVetVisit(visit.id, {
        visit_date: visitDate,
        hospital_name: hospital,
        veterinarian,
        reason,
        general_note: generalNote,
        total_cost: toCost(totalCost),
        next_appointment: nextAppointment.trim() || null,
      });

      await updateVetVisitCat(visit.id, catId, {
        symptoms,
        diagnosis,
        examination,
        treatment,
        medication,
        cost: toCost(catCost),
        note: catNote,
      });

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save vet visit.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.row}>
      <Text style={styles.rowTitle}>Edit vet visit</Text>
      <Text style={styles.helper}>Visit details are shared with other cats in the same visit.</Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Field label="Visit date (YYYY-MM-DD)" value={visitDate} onChangeText={setVisitDate} />
      <Field label="Hospital" value={hospital} onChangeText={setHospital} />
      <Field label="Veterinarian" value={veterinarian} onChangeText={setVeterinarian} />
      <Field label="Reason" value={reason} onChangeText={setReason} />
      <Field label="General note" value={generalNote} onChangeText={setGeneralNote} multiline />
      <Field label="Total cost" value={totalCost} onChangeText={setTotalCost} keyboardType="decimal-pad" />
      <Field label="Next appointment (YYYY-MM-DD)" value={nextAppointment} onChangeText={setNextAppointment} />

      <Text style={styles.rowTitle}>Details for this cat</Text>

      <Field label="Symptoms" value={symptoms} onChangeText={setSymptoms} multiline />
      <Field label="Diagnosis" value={diagnosis} onChangeText={setDiagnosis} multiline />
      <Field label="Examination" value={examination} onChangeText={setExamination} multiline />
      <Field label="Treatment" value={treatment} onChangeText={setTreatment} multiline />
      <Field label="Medication" value={medication} onChangeText={setMedication} multiline />
      <Field label="Cost for this cat" value={catCost} onChangeText={setCatCost} keyboardType="decimal-pad" />
      <Field label="Note" value={catNote} onChangeText={setCatNote} multiline />

      <View style={styles.inputRow}>
        <Pressable onPress={onCancel} disabled={saving} style={[styles.button, styles.cancelButton, styles.flexOne]}>
          <Text style={styles.buttonText}>Cancel</Text>
        </Pressable>

        <Pressable onPress={handleSave} disabled={saving} style={[styles.button, styles.flexOne, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "Saving..." : "Save"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
