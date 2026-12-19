import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { styles } from "@/styles/feedingPlan.styles";

type Props = {
  amounts: number[];
  onSave: (amounts: number[]) => Promise<void>;
};

export default function QuickAmountSettings({ amounts, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setDrafts(amounts.map(String));
    setError(null);
    setEditing(true);
  };

  const changeDraft = (index: number, value: string) => {
    setDrafts((previous) => previous.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const handleSave = async () => {
    const values = drafts.map((draft) => Number(draft.trim()));

    if (values.some((value) => !Number.isFinite(value) || value <= 0)) {
      setError("Each quick amount must be a number above 0.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await onSave(values);

      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save quick amounts.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.formCard}>
      <View style={styles.quickHeader}>
        <Text style={styles.label}>Quick amounts (g)</Text>

        {!editing && (
          <Pressable onPress={startEditing}>
            <Text style={styles.linkText}>Change</Text>
          </Pressable>
        )}
      </View>

      {editing ? (
        <>
          <View style={styles.inputRow}>
            {drafts.map((draft, index) => (
              <TextInput key={index} value={draft} onChangeText={(value) => changeDraft(index, value)} keyboardType="decimal-pad" style={[styles.input, styles.quickInput]} />
            ))}
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.inputRow}>
            <Pressable onPress={() => setEditing(false)} disabled={saving} style={[styles.smallButton, styles.cancelButton]}>
              <Text style={styles.smallButtonText}>Cancel</Text>
            </Pressable>

            <Pressable onPress={handleSave} disabled={saving} style={[styles.smallButton, saving && styles.buttonDisabled]}>
              <Text style={styles.smallButtonText}>{saving ? "Saving..." : "Save"}</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <View style={styles.quickRow}>
          {amounts.map((amount) => (
            <View key={amount} style={styles.quickChip}>
              <Text style={styles.quickChipText}>+{amount}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
