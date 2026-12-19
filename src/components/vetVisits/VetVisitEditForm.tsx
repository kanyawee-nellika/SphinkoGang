import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Field, isValidCost, toCost } from "@/components/catHistory/VetVisitEditor";
import { updateVetVisit, updateVetVisitCat, type VetVisit } from "@/database/vetVisitQueries";
import { styles } from "@/styles/catHistory.styles";
import { isValidDateString } from "@/utils/date";

type Props = {
  visit: VetVisit;
  onSaved: () => void;
  onCancel: () => void;
};

type CatForm = {
  symptoms: string;
  diagnosis: string;
  examination: string;
  treatment: string;
  medication: string;
  cost: string;
  note: string;
};

export default function VetVisitEditForm({ visit, onSaved, onCancel }: Props) {
  const [visitDate, setVisitDate] = useState(visit.visit_date);
  const [hospital, setHospital] = useState(visit.hospital_name ?? "");
  const [veterinarian, setVeterinarian] = useState(visit.veterinarian ?? "");
  const [reason, setReason] = useState(visit.reason ?? "");
  const [generalNote, setGeneralNote] = useState(visit.general_note ?? "");
  const [totalCost, setTotalCost] = useState(visit.total_cost === null ? "" : String(visit.total_cost));
  const [nextAppointment, setNextAppointment] = useState(visit.next_appointment ?? "");

  const [catForms, setCatForms] = useState<Record<string, CatForm>>(() =>
    Object.fromEntries(
      visit.cats.map((cat) => [
        cat.cat_id,
        {
          symptoms: cat.symptoms ?? "",
          diagnosis: cat.diagnosis ?? "",
          examination: cat.examination ?? "",
          treatment: cat.treatment ?? "",
          medication: cat.medication ?? "",
          cost: cat.cost === null ? "" : String(cat.cost),
          note: cat.note ?? "",
        },
      ]),
    ),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeCat = (catId: string, field: keyof CatForm, value: string) => {
    setCatForms((prev) => ({
      ...prev,
      [catId]: { ...prev[catId], [field]: value },
    }));
  };

  const handleSave = async () => {
    if (!isValidDateString(visitDate)) {
      setError("วันที่ไปพบสัตวแพทย์ต้องเป็นวันที่จริงในรูปแบบ YYYY-MM-DD");
      return;
    }

    if (nextAppointment.trim() !== "" && !isValidDateString(nextAppointment.trim())) {
      setError("วันที่นัดครั้งถัดไปต้องเป็นวันที่จริงในรูปแบบ YYYY-MM-DD");
      return;
    }

    const costs = [totalCost, ...Object.values(catForms).map((form) => form.cost)];

    if (!costs.every(isValidCost)) {
      setError("ค่าใช้จ่ายต้องเป็นตัวเลข 0 หรือมากกว่า");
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

      await Promise.all(
        visit.cats.map((cat) => {
          const form = catForms[cat.cat_id];

          return updateVetVisitCat(visit.id, cat.cat_id, {
            symptoms: form.symptoms,
            diagnosis: form.diagnosis,
            examination: form.examination,
            treatment: form.treatment,
            medication: form.medication,
            cost: toCost(form.cost),
            note: form.note,
          });
        }),
      );

      onSaved();
    } catch (err) {
      console.error("update vet visit error:", err);
      setError("บันทึกการแก้ไขไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.rowTitle}>แก้ไขประวัติการไปหาหมอ</Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Field label="วันที่ไปพบสัตวแพทย์ (YYYY-MM-DD)" value={visitDate} onChangeText={setVisitDate} />
      <Field label="โรงพยาบาล" value={hospital} onChangeText={setHospital} />
      <Field label="สัตวแพทย์" value={veterinarian} onChangeText={setVeterinarian} />
      <Field label="สาเหตุ" value={reason} onChangeText={setReason} />
      <Field label="หมายเหตุรวม" value={generalNote} onChangeText={setGeneralNote} multiline />
      <Field label="ค่าใช้จ่ายรวม (บาท)" value={totalCost} onChangeText={setTotalCost} keyboardType="decimal-pad" />
      <Field label="นัดครั้งถัดไป (YYYY-MM-DD)" value={nextAppointment} onChangeText={setNextAppointment} />

      {visit.cats.map((cat) => {
        const form = catForms[cat.cat_id];

        return (
          <View key={cat.cat_id} style={styles.row}>
            <Text style={styles.rowTitle}>{cat.cat_name}</Text>

            <Field label="อาการ" value={form.symptoms} onChangeText={(value) => changeCat(cat.cat_id, "symptoms", value)} multiline />
            <Field label="วินิจฉัย" value={form.diagnosis} onChangeText={(value) => changeCat(cat.cat_id, "diagnosis", value)} multiline />
            <Field label="ผลตรวจ" value={form.examination} onChangeText={(value) => changeCat(cat.cat_id, "examination", value)} multiline />
            <Field label="การรักษา" value={form.treatment} onChangeText={(value) => changeCat(cat.cat_id, "treatment", value)} multiline />
            <Field label="ยา" value={form.medication} onChangeText={(value) => changeCat(cat.cat_id, "medication", value)} multiline />
            <Field label="ค่าใช้จ่ายของแมวตัวนี้ (บาท)" value={form.cost} onChangeText={(value) => changeCat(cat.cat_id, "cost", value)} keyboardType="decimal-pad" />
            <Field label="หมายเหตุ" value={form.note} onChangeText={(value) => changeCat(cat.cat_id, "note", value)} multiline />
          </View>
        );
      })}

      <Text style={styles.helper}>วัคซีนแก้ไขได้ที่หน้า Cat History</Text>

      <View style={styles.inputRow}>
        <Pressable onPress={onCancel} disabled={saving} style={[styles.button, styles.cancelButton, styles.flexOne]}>
          <Text style={styles.buttonText}>ยกเลิก</Text>
        </Pressable>

        <Pressable onPress={handleSave} disabled={saving} style={[styles.button, styles.flexOne, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "กำลังบันทึก..." : "บันทึก"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
