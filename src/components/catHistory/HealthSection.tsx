import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import VetVisitEditor from "@/components/catHistory/VetVisitEditor";
import { getVetVisits, removeCatFromVetVisit, type VetVisit } from "@/database/vetVisitQueries";
import { deleteVaccination, getVaccinationHistoryByCat, updateVaccination, type Vaccination } from "@/database/vaccinationQueries";
import { styles } from "@/styles/catHistory.styles";
import { confirmAction } from "@/utils/confirmAction";
import { isValidDateString } from "@/utils/date";

type Props = {
  catId: string;
};

export default function HealthSection({ catId }: Props) {
  const [vaccinations, setVaccinations] = useState<Vaccination[] | null>(null);
  const [visits, setVisits] = useState<VetVisit[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDue, setEditDue] = useState("");
  const [editNote, setEditNote] = useState("");

  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [vaccinationList, visitList] = await Promise.all([getVaccinationHistoryByCat(catId), getVetVisits()]);

      setVaccinations(vaccinationList);
      setVisits(visitList.filter((visit) => visit.cats.some((cat) => cat.cat_id === catId)));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load vaccinations and vet visits.");
    }
  }, [catId]);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (item: Vaccination) => {
    setEditingId(item.id);
    setEditName(item.vaccine_name);
    setEditDue(item.next_due_date ?? "");
    setEditNote(item.note ?? "");
  };

  const handleUpdate = async (id: string) => {
    const dueDate = editDue.trim();

    if (editName.trim() === "") {
      setError("Please enter the vaccine name.");
      return;
    }

    if (dueDate !== "" && !isValidDateString(dueDate)) {
      setError("Next due date must be a real date in YYYY-MM-DD format.");
      return;
    }

    try {
      setError(null);

      await updateVaccination(id, editName, dueDate || null, editNote);

      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update vaccination.");
    }
  };

  const handleDelete = (item: Vaccination) => {
    confirmAction("Delete vaccination?", `${item.vaccine_name} (${item.visit_date}) will be deleted.`, "Delete", async () => {
      try {
        await deleteVaccination(item.id);
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete vaccination.");
      }
    });
  };

  const handleDeleteVisit = (visit: VetVisit) => {
    confirmAction("Delete vet visit?", `The visit on ${visit.visit_date} will be removed for this cat. Its vaccinations and event for this cat are removed too.`, "Delete", async () => {
      try {
        await removeCatFromVetVisit(visit.id, catId);
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete vet visit.");
      }
    });
  };

  return (
    <View>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.label}>Vaccinations</Text>

        {vaccinations === null ? null : vaccinations.length === 0 ? (
          <Text style={styles.empty}>No vaccinations recorded</Text>
        ) : (
          vaccinations.map((item) =>
            editingId === item.id ? (
              <View key={item.id} style={styles.row}>
                <TextInput value={editName} onChangeText={setEditName} placeholder="Vaccine name" placeholderTextColor="#B9A69B" style={styles.input} />
                <TextInput value={editDue} onChangeText={setEditDue} autoCapitalize="none" placeholder="Next due (YYYY-MM-DD)" placeholderTextColor="#B9A69B" style={styles.input} />
                <TextInput value={editNote} onChangeText={setEditNote} placeholder="Note (optional)" placeholderTextColor="#B9A69B" style={styles.input} />

                <View style={styles.rowActions}>
                  <Pressable onPress={() => handleUpdate(item.id)}>
                    <Text style={styles.editText}>Save</Text>
                  </Pressable>

                  <Pressable onPress={() => setEditingId(null)}>
                    <Text style={styles.helper}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View key={item.id} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowTitle}>💉 {item.vaccine_name}</Text>
                  <Text style={styles.rowDate}>{item.visit_date}</Text>
                </View>

                <Text style={styles.rowText}>Next due: {item.next_due_date ?? "—"}</Text>
                {item.note ? <Text style={styles.helper}>{item.note}</Text> : null}

                <View style={styles.rowActions}>
                  <Pressable onPress={() => startEdit(item)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDelete(item)}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            ),
          )
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Vet visits</Text>

        {visits === null ? null : visits.length === 0 ? (
          <Text style={styles.empty}>No vet visits recorded</Text>
        ) : (
          visits.map((visit) => {
            if (editingVisitId === visit.id) {
              return (
                <VetVisitEditor
                  key={visit.id}
                  visit={visit}
                  catId={catId}
                  onSaved={async () => {
                    setEditingVisitId(null);
                    await load();
                  }}
                  onCancel={() => setEditingVisitId(null)}
                />
              );
            }

            const cat = visit.cats.find((item) => item.cat_id === catId);

            return (
              <View key={visit.id} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowTitle}>🏥 {visit.hospital_name || "Vet visit"}</Text>
                  <Text style={styles.rowDate}>{visit.visit_date}</Text>
                </View>

                {visit.reason ? <Text style={styles.rowText}>Reason: {visit.reason}</Text> : null}
                {cat?.diagnosis ? <Text style={styles.rowText}>Diagnosis: {cat.diagnosis}</Text> : null}
                {cat?.cost !== null && cat?.cost !== undefined && <Text style={styles.helper}>Cost: {cat.cost}</Text>}

                <View style={styles.rowActions}>
                  <Pressable onPress={() => setEditingVisitId(visit.id)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDeleteVisit(visit)}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}

        <Text style={styles.helper}>To add a vet visit or vaccination, use the Vet Visits page.</Text>
      </View>
    </View>
  );
}
