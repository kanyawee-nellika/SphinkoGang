import { ActivityIndicator, Pressable, Text, View } from "react-native";

import VetVisitEditForm from "@/components/vetVisits/VetVisitEditForm";
import { type VetVisit } from "@/database/vetVisitQueries";
import { styles } from "@/styles/vetVisits.styles";
import { styles as actionStyles } from "@/styles/catHistory.styles";

type Props = {
  loading: boolean;
  visits: VetVisit[];
  editingVisitId: string | null;
  onStartEdit: (visit: VetVisit) => void;
  onCancelEdit: () => void;
  onSaved: () => void;
  onDelete: (visit: VetVisit) => void;
};

function formatDate(date: string) {
  if (!date) return "-";

  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export default function VetVisitHistory({ loading, visits, editingVisitId, onStartEdit, onCancelEdit, onSaved, onDelete }: Props) {
  if (loading) {
    return <ActivityIndicator color="#B87556" />;
  }

  if (visits.length === 0) {
    return <Text style={styles.empty}>ยังไม่มีประวัติการรักษา</Text>;
  }

  return (
    <>
      {visits.map((visit) =>
        editingVisitId === visit.id ? (
          <VetVisitEditForm key={visit.id} visit={visit} onSaved={onSaved} onCancel={onCancelEdit} />
        ) : (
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

            <View style={actionStyles.rowActions}>
              <Pressable onPress={() => onStartEdit(visit)}>
                <Text style={actionStyles.editText}>แก้ไข</Text>
              </Pressable>

              <Pressable onPress={() => onDelete(visit)}>
                <Text style={actionStyles.deleteText}>ลบ</Text>
              </Pressable>
            </View>
          </View>
        ),
      )}
    </>
  );
}
