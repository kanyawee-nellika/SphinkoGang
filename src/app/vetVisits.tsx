import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getCatsForEvents } from "@/database/eventQueries";
import { addVetVisit, getVetVisits, type AddVetVisitInput, type VetVisit, type VetVisitCatInput } from "@/database/vetVisitQueries";
import { styles } from "@/styles/vetVisits.styles";

type CatOption = {
  id: string;
  name: string;
};

const emptyCatDetail = (): VetVisitCatInput => ({
  cat_id: "",
  symptoms: "",
  diagnosis: "",
  examination: "",
  treatment: "",
  medication: "",
  cost: null,
  note: "",
});

const initialForm = (): Omit<AddVetVisitInput, "cats"> => ({
  visit_date: new Date().toISOString().slice(0, 10),
  hospital_name: "",
  veterinarian: "",
  reason: "",
  general_note: "",
  total_cost: null,
  next_appointment: null,
});

function toNumber(value: string): number | null {
  if (!value.trim()) return null;

  const number = Number(value);
  return Number.isNaN(number) ? null : number;
}

function formatDate(date: string) {
  if (!date) return "-";

  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export default function VetVisitsScreen() {
  const [cats, setCats] = useState<CatOption[]>([]);
  const [visits, setVisits] = useState<VetVisit[]>([]);
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);
  const [catDetails, setCatDetails] = useState<Record<string, VetVisitCatInput>>({});
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [catData, visitData] = await Promise.all([getCatsForEvents(), getVetVisits()]);

      setCats(catData);
      setVisits(visitData);
    } catch (err) {
      console.error("load vet visits error:", err);
      setError("ไม่สามารถโหลดประวัติการรักษาได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const updateForm = (field: keyof typeof form, value: string) => {
    if (field === "total_cost") {
      setForm((prev) => ({
        ...prev,
        total_cost: toNumber(value),
      }));
      return;
    }

    if (field === "next_appointment") {
      setForm((prev) => ({
        ...prev,
        next_appointment: value || null,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleCat = (catId: string) => {
    setSelectedCatIds((prev) => {
      if (prev.includes(catId)) {
        setCatDetails((details) => {
          const next = { ...details };
          delete next[catId];
          return next;
        });

        return prev.filter((id) => id !== catId);
      }

      setCatDetails((details) => ({
        ...details,
        [catId]: {
          ...emptyCatDetail(),
          cat_id: catId,
        },
      }));

      return [...prev, catId];
    });
  };

  const updateCatDetail = (catId: string, field: keyof VetVisitCatInput, value: string) => {
    setCatDetails((prev) => {
      const current = prev[catId] ?? {
        ...emptyCatDetail(),
        cat_id: catId,
      };

      const updated = { ...current };

      switch (field) {
        case "cost":
          updated.cost = toNumber(value);
          break;
        case "symptoms":
          updated.symptoms = value;
          break;
        case "diagnosis":
          updated.diagnosis = value;
          break;
        case "examination":
          updated.examination = value;
          break;
        case "treatment":
          updated.treatment = value;
          break;
        case "medication":
          updated.medication = value;
          break;
        case "note":
          updated.note = value;
          break;
      }

      return {
        ...prev,
        [catId]: updated,
      };
    });
  };

  const handleSave = async () => {
    if (!form.visit_date) {
      setError("กรุณาระบุวันที่ไปพบสัตวแพทย์");
      return;
    }

    if (selectedCatIds.length === 0) {
      setError("กรุณาเลือกแมวอย่างน้อย 1 ตัว");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const input: AddVetVisitInput = {
        ...form,
        cats: selectedCatIds.map((catId) => ({
          ...emptyCatDetail(),
          ...catDetails[catId],
          cat_id: catId,
        })),
      };

      await addVetVisit(input);

      setForm(initialForm());
      setSelectedCatIds([]);
      setCatDetails({});

      await loadData();
    } catch (err) {
      console.error("save vet visit error:", err);
      setError("บันทึกข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (label: string, value: string, onChangeText: (value: string) => void, placeholder = "", multiline = false, keyboardType: "default" | "numeric" = "default") => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, multiline && styles.textArea]} value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} keyboardType={keyboardType} />
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>ประวัติการไปหาหมอ 🏥</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>บันทึกการไปพบสัตวแพทย์</Text>

          {renderInput("วันที่ไปพบสัตวแพทย์ (YYYY-MM-DD)", form.visit_date, (value) => updateForm("visit_date", value), "2026-12-16")}

          {renderInput("โรงพยาบาลสัตว์", form.hospital_name, (value) => updateForm("hospital_name", value), "ชื่อโรงพยาบาล")}

          {renderInput("สัตวแพทย์", form.veterinarian, (value) => updateForm("veterinarian", value), "ชื่อสัตวแพทย์")}

          {renderInput("สาเหตุที่ไป", form.reason, (value) => updateForm("reason", value), "เช่น ตรวจสุขภาพ / มีอาการผิดปกติ", true)}

          {renderInput("ค่าใช้จ่ายรวม", form.total_cost === null ? "" : String(form.total_cost), (value) => updateForm("total_cost", value), "0", false, "numeric")}

          {renderInput("นัดหมายครั้งถัดไป (YYYY-MM-DD)", form.next_appointment ?? "", (value) => updateForm("next_appointment", value), "2027-01-16")}

          {renderInput("บันทึกเพิ่มเติม", form.general_note, (value) => updateForm("general_note", value), "รายละเอียดเพิ่มเติม", true)}

          <Text style={styles.label}>เลือกแมวที่ไปพบสัตวแพทย์</Text>

          <View style={styles.chips}>
            {cats.map((cat) => {
              const selected = selectedCatIds.includes(cat.id);

              return (
                <Pressable key={cat.id} style={[styles.chip, selected && styles.chipSelected]} onPress={() => toggleCat(cat.id)}>
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{cat.name}</Text>
                </Pressable>
              );
            })}
          </View>

          {selectedCatIds.map((catId) => {
            const cat = cats.find((item) => item.id === catId);
            const detail = catDetails[catId];

            if (!detail) return null;

            return (
              <View key={catId} style={styles.subCard}>
                <Text style={styles.subTitle}>{cat?.name ?? "รายละเอียดแมว"}</Text>

                {renderInput("อาการ", detail.symptoms, (value) => updateCatDetail(catId, "symptoms", value), "อาการที่พบ", true)}

                {renderInput("ผลการวินิจฉัย", detail.diagnosis, (value) => updateCatDetail(catId, "diagnosis", value), "ผลการวินิจฉัย", true)}

                {renderInput("ผลการตรวจ", detail.examination, (value) => updateCatDetail(catId, "examination", value), "ผลตรวจ / ค่าตรวจ", true)}

                {renderInput("การรักษา", detail.treatment, (value) => updateCatDetail(catId, "treatment", value), "รายละเอียดการรักษา", true)}

                {renderInput("ยา", detail.medication, (value) => updateCatDetail(catId, "medication", value), "ชื่อยา / วิธีใช้", true)}

                {renderInput("ค่าใช้จ่ายของตัวนี้", detail.cost === null ? "" : String(detail.cost), (value) => updateCatDetail(catId, "cost", value), "0", false, "numeric")}

                {renderInput("หมายเหตุ", detail.note, (value) => updateCatDetail(catId, "note", value), "รายละเอียดเพิ่มเติม", true)}
              </View>
            );
          })}

          <Pressable style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveButtonText}>บันทึกข้อมูล</Text>}
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>ประวัติการรักษา</Text>

        {loading ? (
          <ActivityIndicator color="#B87556" />
        ) : visits.length === 0 ? (
          <Text style={styles.empty}>ยังไม่มีประวัติการรักษา</Text>
        ) : (
          visits.map((visit) => (
            <View key={visit.id} style={styles.card}>
              <Text style={styles.visitTitle}>{visit.hospital_name || "ไม่ระบุโรงพยาบาล"}</Text>

              <Text style={styles.visitDate}>{formatDate(visit.visit_date)}</Text>

              {visit.veterinarian ? <Text style={styles.visitText}>สัตวแพทย์: {visit.veterinarian}</Text> : null}

              {visit.reason ? <Text style={styles.visitText}>สาเหตุ: {visit.reason}</Text> : null}

              <Text style={styles.visitText}>ค่าใช้จ่ายรวม: {visit.total_cost?.toLocaleString("th-TH") ?? "-"} บาท</Text>

              {visit.next_appointment ? <Text style={styles.visitText}>นัดครั้งถัดไป: {formatDate(visit.next_appointment)}</Text> : null}

              {visit.general_note ? <Text style={styles.visitText}>หมายเหตุ: {visit.general_note}</Text> : null}

              {visit.cats.map((cat) => (
                <View key={cat.cat_id} style={styles.catVisit}>
                  <Text style={styles.catName}>{cat.cat_name}</Text>

                  {cat.symptoms ? <Text style={styles.detail}>อาการ: {cat.symptoms}</Text> : null}

                  {cat.diagnosis ? <Text style={styles.detail}>วินิจฉัย: {cat.diagnosis}</Text> : null}

                  {cat.examination ? <Text style={styles.detail}>ผลตรวจ: {cat.examination}</Text> : null}

                  {cat.treatment ? <Text style={styles.detail}>การรักษา: {cat.treatment}</Text> : null}

                  {cat.medication ? <Text style={styles.detail}>ยา: {cat.medication}</Text> : null}

                  <Text style={styles.detail}>ค่าใช้จ่าย: {cat.cost?.toLocaleString("th-TH") ?? "-"} บาท</Text>

                  {cat.note ? <Text style={styles.detail}>หมายเหตุ: {cat.note}</Text> : null}
                </View>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
