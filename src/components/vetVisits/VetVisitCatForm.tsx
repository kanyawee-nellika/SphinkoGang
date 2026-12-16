import { Pressable, Text, TextInput, View } from "react-native";

import { type VetVisitCatInput, type VetVisitVaccinationInput } from "@/database/vetVisitQueries";
import { styles } from "@/styles/vetVisits.styles";

type Props = {
  catName: string;
  detail: VetVisitCatInput;
  onUpdateDetail: (field: keyof VetVisitCatInput, value: string) => void;
  onAddVaccination: () => void;
  onUpdateVaccination: (index: number, field: keyof VetVisitVaccinationInput, value: string) => void;
  onRemoveVaccination: (index: number) => void;
  toNumberDisplay: (value: number | null) => string;
};

export default function VetVisitCatForm({ catName, detail, onUpdateDetail, onAddVaccination, onUpdateVaccination, onRemoveVaccination, toNumberDisplay }: Props) {
  const renderInput = (label: string, value: string, onChangeText: (value: string) => void, placeholder = "", multiline = false, keyboardType: "default" | "numeric" = "default") => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, multiline && styles.textArea]} value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} keyboardType={keyboardType} />
    </>
  );

  return (
    <View style={styles.subCard}>
      <Text style={styles.subTitle}>{catName}</Text>

      {renderInput("อาการ", detail.symptoms, (value) => onUpdateDetail("symptoms", value), "อาการที่พบ", true)}

      {renderInput("ผลการวินิจฉัย", detail.diagnosis, (value) => onUpdateDetail("diagnosis", value), "ผลการวินิจฉัย", true)}

      {renderInput("ผลการตรวจ", detail.examination, (value) => onUpdateDetail("examination", value), "ผลตรวจ / ค่าตรวจ", true)}

      {renderInput("การรักษา", detail.treatment, (value) => onUpdateDetail("treatment", value), "รายละเอียดการรักษา", true)}

      {renderInput("ยา", detail.medication, (value) => onUpdateDetail("medication", value), "ชื่อยา / วิธีใช้", true)}

      {renderInput("ค่าใช้จ่ายของตัวนี้", toNumberDisplay(detail.cost), (value) => onUpdateDetail("cost", value), "0", false, "numeric")}

      {renderInput("หมายเหตุ", detail.note, (value) => onUpdateDetail("note", value), "รายละเอียดเพิ่มเติม", true)}

      <View style={{ marginTop: 16 }}>
        <Text style={styles.subTitle}>💉 วัคซีนที่ได้รับ</Text>

        {(detail.vaccinations ?? []).map((vaccination, index) => (
          <View
            key={`${detail.cat_id}-vaccination-${index}`}
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              backgroundColor: "#FFF9F5",
            }}
          >
            <Text style={styles.label}>วัคซีนรายการที่ {index + 1}</Text>

            {renderInput("ชื่อวัคซีน", vaccination.vaccine_name, (value) => onUpdateVaccination(index, "vaccine_name", value), "เช่น วัคซีนรวมแมว")}

            {renderInput("นัดฉีดครั้งถัดไป (YYYY-MM-DD)", vaccination.next_due_date ?? "", (value) => onUpdateVaccination(index, "next_due_date", value), "เว้นว่างได้")}

            {renderInput("หมายเหตุ", vaccination.note, (value) => onUpdateVaccination(index, "note", value), "รายละเอียดเพิ่มเติม", true)}

            <Pressable style={[styles.chip, { alignSelf: "flex-start" }]} onPress={() => onRemoveVaccination(index)}>
              <Text style={styles.chipText}>ลบวัคซีนรายการนี้</Text>
            </Pressable>
          </View>
        ))}

        <Pressable style={[styles.chip, { alignSelf: "flex-start", marginTop: 12 }]} onPress={onAddVaccination}>
          <Text style={styles.chipText}>+ เพิ่มวัคซีน</Text>
        </Pressable>
      </View>
    </View>
  );
}
