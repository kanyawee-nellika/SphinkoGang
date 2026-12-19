import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import VetVisitForm from "@/components/vetVisits/VetVisitForm";
import VetVisitHistory from "@/components/vetVisits/VetVisitHistory";

import { getCatsForEvents } from "@/database/eventQueries";
import { addVetVisit, deleteVetVisit, getVetVisits, type AddVetVisitInput, type VetVisit, type VetVisitCatInput, type VetVisitVaccinationInput } from "@/database/vetVisitQueries";
import { styles } from "@/styles/vetVisits.styles";
import { confirmAction } from "@/utils/confirmAction";

type CatOption = {
  id: string;
  name: string;
};

const emptyVaccination = (): VetVisitVaccinationInput => ({
  vaccine_name: "",
  next_due_date: "",
  note: "",
});

const emptyCatDetail = (): VetVisitCatInput => ({
  cat_id: "",
  symptoms: "",
  diagnosis: "",
  examination: "",
  treatment: "",
  medication: "",
  cost: null,
  note: "",
  vaccinations: [],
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

export default function VetVisitsScreen() {
  const [cats, setCats] = useState<CatOption[]>([]);
  const [visits, setVisits] = useState<VetVisit[]>([]);
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);
  const [catDetails, setCatDetails] = useState<Record<string, VetVisitCatInput>>({});
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);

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
        case "diagnosis":
        case "examination":
        case "treatment":
        case "medication":
        case "note":
          updated[field] = value;
          break;
      }

      return {
        ...prev,
        [catId]: updated,
      };
    });
  };

  const addVaccination = (catId: string) => {
    setCatDetails((prev) => {
      const current = prev[catId] ?? {
        ...emptyCatDetail(),
        cat_id: catId,
      };

      return {
        ...prev,
        [catId]: {
          ...current,
          vaccinations: [...(current.vaccinations ?? []), emptyVaccination()],
        },
      };
    });
  };

  const updateVaccination = (catId: string, index: number, field: keyof VetVisitVaccinationInput, value: string) => {
    setCatDetails((prev) => {
      const current = prev[catId];
      if (!current) return prev;

      const vaccinations = [...(current.vaccinations ?? [])];

      vaccinations[index] = {
        ...vaccinations[index],
        [field]: value,
      };

      return {
        ...prev,
        [catId]: {
          ...current,
          vaccinations,
        },
      };
    });
  };

  const removeVaccination = (catId: string, index: number) => {
    setCatDetails((prev) => {
      const current = prev[catId];
      if (!current) return prev;

      return {
        ...prev,
        [catId]: {
          ...current,
          vaccinations: (current.vaccinations ?? []).filter((_, vaccinationIndex) => vaccinationIndex !== index),
        },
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
          vaccinations: (catDetails[catId]?.vaccinations ?? []).filter((vaccination) => vaccination.vaccine_name.trim() !== ""),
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

  const handleDeleteVisit = (visit: VetVisit) => {
    confirmAction("ลบประวัติการไปหาหมอ?", `ประวัติวันที่ ${visit.visit_date} และข้อมูลของแมวทุกตัวในครั้งนี้จะถูกลบ ไม่สามารถกู้คืนได้`, "ลบ", async () => {
      try {
        setError("");

        await deleteVetVisit(visit.id);
        await loadData();
      } catch (err) {
        console.error("delete vet visit error:", err);
        setError("ลบประวัติไม่สำเร็จ กรุณาลองอีกครั้ง");
      }
    });
  };

  const handleSavedEdit = async () => {
    setEditingVisitId(null);
    await loadData();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>ประวัติการไปหาหมอ 🏥</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <VetVisitForm
          form={form}
          cats={cats}
          selectedCatIds={selectedCatIds}
          catDetails={catDetails}
          saving={saving}
          onUpdateForm={updateForm}
          onToggleCat={toggleCat}
          onUpdateCatDetail={updateCatDetail}
          onAddVaccination={addVaccination}
          onUpdateVaccination={updateVaccination}
          onRemoveVaccination={removeVaccination}
          onSave={handleSave}
        />

        <Text style={styles.sectionTitle}>ประวัติการรักษา</Text>

        <VetVisitHistory
          loading={loading}
          visits={visits}
          editingVisitId={editingVisitId}
          onStartEdit={(visit) => setEditingVisitId(visit.id)}
          onCancelEdit={() => setEditingVisitId(null)}
          onSaved={handleSavedEdit}
          onDelete={handleDeleteVisit}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
