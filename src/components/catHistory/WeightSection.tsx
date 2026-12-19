import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { addWeight, deleteWeight, getCatsWeights, updateWeight, type WeightLog } from "@/database/weightQueries";
import { styles } from "@/styles/catHistory.styles";
import { confirmAction } from "@/utils/confirmAction";
import { formatDate, isValidDateString } from "@/utils/date";

type Props = {
  catId: string;
};

function isValidWeight(value: string) {
  const weight = Number(value);

  return value.trim() !== "" && Number.isFinite(weight) && weight > 0;
}

function getDiffText(diff: number | null) {
  if (diff === null) return "";
  if (diff === 0) return "±0 kg vs previous";

  return `${diff > 0 ? "+" : ""}${diff} kg vs previous`;
}

function getDiffStyle(diff: number | null) {
  if (diff === null || diff === 0) return styles.helper;

  return diff > 0 ? styles.diffUp : styles.diffDown;
}

export default function WeightSection({ catId }: Props) {
  const [logs, setLogs] = useState<WeightLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(formatDate(new Date()));
  const [weight, setWeight] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editWeight, setEditWeight] = useState("");

  const load = useCallback(async () => {
    try {
      const all = await getCatsWeights(1000);

      setLogs(all.find((cat) => cat.cat_id === catId)?.logs ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load weight.");
    }
  }, [catId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    if (!isValidDateString(date) || !isValidWeight(weight)) {
      setError("Please enter a valid date and weight.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await addWeight(catId, Number(weight), date);

      setWeight("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save weight.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (log: WeightLog) => {
    setEditingId(log.id);
    setEditDate(log.weigh_date);
    setEditWeight(String(log.weight_kg));
  };

  const handleUpdate = async (id: string) => {
    if (!isValidDateString(editDate) || !isValidWeight(editWeight)) {
      setError("Please enter a valid date and weight.");
      return;
    }

    try {
      setError(null);

      await updateWeight(id, Number(editWeight), editDate);

      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update weight.");
    }
  };

  const handleDelete = (log: WeightLog) => {
    confirmAction("Delete weight?", `${log.weigh_date}: ${log.weight_kg} kg will be deleted.`, "Delete", async () => {
      try {
        await deleteWeight(log.id);
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete weight.");
      }
    });
  };

  return (
    <View>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput value={date} onChangeText={setDate} autoCapitalize="none" placeholder="YYYY-MM-DD" placeholderTextColor="#B9A69B" style={styles.input} />

        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="e.g. 4.25" placeholderTextColor="#B9A69B" style={styles.input} />

        <Pressable onPress={handleAdd} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "Saving..." : "+ Add weight"}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {logs === null ? null : logs.length === 0 ? (
          <Text style={styles.empty}>No weight recorded yet</Text>
        ) : (
          logs.map((log) =>
            editingId === log.id ? (
              <View key={log.id} style={styles.row}>
                <View style={styles.inputRow}>
                  <TextInput value={editDate} onChangeText={setEditDate} autoCapitalize="none" style={[styles.input, styles.flexOne]} />
                  <TextInput value={editWeight} onChangeText={setEditWeight} keyboardType="decimal-pad" style={[styles.input, styles.flexOne]} />
                </View>

                <View style={styles.rowActions}>
                  <Pressable onPress={() => handleUpdate(log.id)}>
                    <Text style={styles.editText}>Save</Text>
                  </Pressable>

                  <Pressable onPress={() => setEditingId(null)}>
                    <Text style={styles.helper}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View key={log.id} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowTitle}>{log.weight_kg} kg</Text>
                  <Text style={styles.rowDate}>{log.weigh_date}</Text>
                </View>

                <Text style={getDiffStyle(log.diff)}>{getDiffText(log.diff)}</Text>

                <View style={styles.rowActions}>
                  <Pressable onPress={() => startEdit(log)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDelete(log)}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            ),
          )
        )}
      </View>
    </View>
  );
}
