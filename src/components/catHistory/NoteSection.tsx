import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { addCatNote, deleteCatNote, getCatNotes, updateCatNote, type CatNote } from "@/database/catProfileQueries";
import { styles } from "@/styles/catHistory.styles";
import { confirmAction } from "@/utils/confirmAction";
import { formatDate, isValidDateString } from "@/utils/date";

type Props = {
  catId: string;
};

export default function NoteSection({ catId }: Props) {
  const [notes, setNotes] = useState<CatNote[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(formatDate(new Date()));
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editText, setEditText] = useState("");

  const load = useCallback(async () => {
    try {
      setNotes(await getCatNotes(catId));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load notes.");
    }
  }, [catId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    if (!isValidDateString(date) || text.trim() === "") {
      setError("Please enter a valid date and a note.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await addCatNote(catId, date, text);

      setText("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save note.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (note: CatNote) => {
    setEditingId(note.id);
    setEditDate(note.note_date);
    setEditText(note.note);
  };

  const handleUpdate = async (id: string) => {
    if (!isValidDateString(editDate) || editText.trim() === "") {
      setError("Please enter a valid date and a note.");
      return;
    }

    try {
      setError(null);

      await updateCatNote(id, editDate, editText);

      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update note.");
    }
  };

  const handleDelete = (note: CatNote) => {
    confirmAction("Delete note?", `The note from ${note.note_date} will be deleted.`, "Delete", async () => {
      try {
        await deleteCatNote(note.id);
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete note.");
      }
    });
  };

  return (
    <View>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput value={date} onChangeText={setDate} autoCapitalize="none" placeholder="YYYY-MM-DD" placeholderTextColor="#B9A69B" style={styles.input} />

        <TextInput value={text} onChangeText={setText} multiline placeholder="Write a note..." placeholderTextColor="#B9A69B" style={[styles.input, styles.multiline]} />

        <Pressable onPress={handleAdd} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "Saving..." : "+ Add note"}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {notes === null ? null : notes.length === 0 ? (
          <Text style={styles.empty}>No notes yet</Text>
        ) : (
          notes.map((note) =>
            editingId === note.id ? (
              <View key={note.id} style={styles.row}>
                <TextInput value={editDate} onChangeText={setEditDate} autoCapitalize="none" style={styles.input} />
                <TextInput value={editText} onChangeText={setEditText} multiline style={[styles.input, styles.multiline]} />

                <View style={styles.rowActions}>
                  <Pressable onPress={() => handleUpdate(note.id)}>
                    <Text style={styles.editText}>Save</Text>
                  </Pressable>

                  <Pressable onPress={() => setEditingId(null)}>
                    <Text style={styles.helper}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View key={note.id} style={styles.row}>
                <Text style={styles.rowDate}>{note.note_date}</Text>
                <Text style={styles.rowText}>{note.note}</Text>

                <View style={styles.rowActions}>
                  <Pressable onPress={() => startEdit(note)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDelete(note)}>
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
