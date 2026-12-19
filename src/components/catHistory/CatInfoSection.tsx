import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { CAT_INFO_FIELDS, updateCatInfo, type CatInfo, type CatProfile } from "@/database/catProfileQueries";
import { styles } from "@/styles/catHistory.styles";
import { getAgeText, isValidDateString } from "@/utils/date";

type Props = {
  cat: CatProfile;
  onSaved: () => void;
};

export default function CatInfoSection({ cat, onSaved }: Props) {
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<CatInfo>({ microchip_id: null, birth_date: null });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const age = cat.birth_date && isValidDateString(cat.birth_date) ? getAgeText(cat.birth_date) : "";

  const startEditing = () => {
    setDrafts({ microchip_id: cat.microchip_id, birth_date: cat.birth_date });
    setError(null);
    setEditing(true);
  };

  const handleSave = async () => {
    const birthDate = (drafts.birth_date ?? "").trim();

    if (birthDate !== "" && !isValidDateString(birthDate)) {
      setError("Birthday must be a real date in YYYY-MM-DD format.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await updateCatInfo(cat.id, {
        microchip_id: (drafts.microchip_id ?? "").trim() || null,
        birth_date: birthDate || null,
      });

      setEditing(false);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save general info.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      {error && <Text style={styles.errorText}>{error}</Text>}

      {editing ? (
        <>
          {CAT_INFO_FIELDS.map((field) => (
            <View key={field.key}>
              <Text style={styles.label}>{field.label}</Text>

              <TextInput value={drafts[field.key] ?? ""} onChangeText={(value) => setDrafts((previous) => ({ ...previous, [field.key]: value }))} placeholder="—" placeholderTextColor="#B9A69B" autoCapitalize="none" style={styles.input} />
            </View>
          ))}

          <View style={styles.inputRow}>
            <Pressable onPress={() => setEditing(false)} disabled={saving} style={[styles.button, styles.cancelButton, styles.flexOne]}>
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>

            <Pressable onPress={handleSave} disabled={saving} style={[styles.button, styles.flexOne, saving && styles.buttonDisabled]}>
              <Text style={styles.buttonText}>{saving ? "Saving..." : "Save"}</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          {CAT_INFO_FIELDS.map((field) => (
            <View key={field.key} style={styles.row}>
              <Text style={styles.label}>{field.label}</Text>
              <Text style={styles.rowText}>{cat[field.key] || "—"}</Text>
            </View>
          ))}

          {age !== "" && <Text style={styles.helper}>Age: {age}</Text>}

          <View style={styles.rowActions}>
            <Pressable onPress={startEditing}>
              <Text style={styles.editText}>Edit general info</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}
