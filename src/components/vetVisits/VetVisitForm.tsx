import { Pressable, Text, TextInput, View } from "react-native";

import { type AddVetVisitInput, type VetVisitCatInput, type VetVisitVaccinationInput } from "@/database/vetVisitQueries";
import { styles } from "@/styles/vetVisits.styles";
import VetVisitCatForm from "./VetVisitCatForm";

type CatOption = {
  id: string;
  name: string;
};

type FormData = Omit<AddVetVisitInput, "cats">;

type Props = {
  form: FormData;
  cats: CatOption[];
  selectedCatIds: string[];
  catDetails: Record<string, VetVisitCatInput>;
  saving: boolean;
  onUpdateForm: (field: keyof FormData, value: string) => void;
  onToggleCat: (catId: string) => void;
  onUpdateCatDetail: (catId: string, field: keyof VetVisitCatInput, value: string) => void;
  onAddVaccination: (catId: string) => void;
  onUpdateVaccination: (catId: string, index: number, field: keyof VetVisitVaccinationInput, value: string) => void;
  onRemoveVaccination: (catId: string, index: number) => void;
  onSave: () => void;
};

export default function VetVisitForm({
  form,
  cats,
  selectedCatIds,
  catDetails,
  saving,
  onUpdateForm,
  onToggleCat,
  onUpdateCatDetail,
  onAddVaccination,
  onUpdateVaccination,
  onRemoveVaccination,
  onSave,
}: Props) {
  const renderInput = (label: string, value: string, onChangeText: (value: string) => void, placeholder = "", multiline = false, keyboardType: "default" | "numeric" = "default") => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, multiline && styles.textArea]} value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} keyboardType={keyboardType} />
    </>
  );

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>บันทึกการไปพบสัตวแพทย์</Text>

      {renderInput("วันที่ไปพบสัตวแพทย์ (YYYY-MM-DD)", form.visit_date, (value) => onUpdateForm("visit_date", value), "2026-12-16")}

      {renderInput("โรงพยาบาลสัตว์", form.hospital_name, (value) => onUpdateForm("hospital_name", value), "ชื่อโรงพยาบาล")}

      {renderInput("สัตวแพทย์", form.veterinarian, (value) => onUpdateForm("veterinarian", value), "ชื่อสัตวแพทย์")}

      {renderInput("สาเหตุที่ไป", form.reason, (value) => onUpdateForm("reason", value), "เช่น ตรวจสุขภาพ / มีอาการผิดปกติ", true)}

      {renderInput("ค่าใช้จ่ายรวม", form.total_cost === null ? "" : String(form.total_cost), (value) => onUpdateForm("total_cost", value), "0", false, "numeric")}

      {renderInput("นัดหมายครั้งถัดไป (YYYY-MM-DD)", form.next_appointment ?? "", (value) => onUpdateForm("next_appointment", value), "2027-01-16")}

      {renderInput("บันทึกเพิ่มเติม", form.general_note, (value) => onUpdateForm("general_note", value), "รายละเอียดเพิ่มเติม", true)}

      <Text style={styles.label}>เลือกแมวที่ไปพบสัตวแพทย์</Text>

      <View style={styles.chips}>
        {cats.map((cat) => {
          const selected = selectedCatIds.includes(cat.id);

          return (
            <Pressable key={cat.id} style={[styles.chip, selected && styles.chipSelected]} onPress={() => onToggleCat(cat.id)}>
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
          <VetVisitCatForm
            key={catId}
            catName={cat?.name ?? "รายละเอียดแมว"}
            detail={detail}
            onUpdateDetail={(field, value) => onUpdateCatDetail(catId, field, value)}
            onAddVaccination={() => onAddVaccination(catId)}
            onUpdateVaccination={(index, field, value) => onUpdateVaccination(catId, index, field, value)}
            onRemoveVaccination={(index) => onRemoveVaccination(catId, index)}
            toNumberDisplay={(value) => (value === null ? "" : String(value))}
          />
        );
      })}

      <Pressable style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={onSave} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}</Text>
      </Pressable>
    </View>
  );
}
