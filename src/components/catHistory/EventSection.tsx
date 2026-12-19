import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, Text, TextInput, View } from "react-native";

import { addEvent, deleteEvent, EVENT_TYPES, getRecentEvents, updateEvent, type CatEvent, type EventType } from "@/database/eventQueries";
import { styles } from "@/styles/catHistory.styles";
import { confirmAction } from "@/utils/confirmAction";

type Props = {
  catId: string;
};

// Long enough to load every event for the cat
const ALL_EVENTS_DAYS = 3650;

const typeLabel = (key: EventType) => EVENT_TYPES.find((item) => item.key === key)?.label ?? key;

export default function EventSection({ catId }: Props) {
  const [events, setEvents] = useState<CatEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<EventType | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editType, setEditType] = useState<EventType | null>(null);
  const [editNote, setEditNote] = useState("");

  const load = useCallback(async () => {
    try {
      const all = await getRecentEvents(ALL_EVENTS_DAYS);

      setEvents(all.filter((event) => event.cat_id === catId));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events.");
    }
  }, [catId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    if (!type) {
      setError("Please choose what happened.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await addEvent(catId, type, note, null);

      setType(null);
      setNote("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (event: CatEvent) => {
    setEditingId(event.id);
    setEditType(event.type);
    setEditNote(event.note ?? "");
  };

  const handleUpdate = async (id: string) => {
    if (!editType) {
      setError("Please choose what happened.");
      return;
    }

    try {
      setError(null);

      await updateEvent(id, editType, editNote);

      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update event.");
    }
  };

  const handleDelete = (event: CatEvent) => {
    confirmAction("Delete event?", `${typeLabel(event.type)} on ${event.event_date} will be deleted.`, "Delete", async () => {
      try {
        await deleteEvent(event.id);
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete event.");
      }
    });
  };

  return (
    <View>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.label}>What happened?</Text>
        <View style={styles.chipRow}>
          {EVENT_TYPES.map((item) => (
            <Pressable key={item.key} onPress={() => setType(item.key)} style={[styles.chip, type === item.key && styles.chipSelected]}>
              <Text style={[styles.chipText, type === item.key && styles.chipTextSelected]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput value={note} onChangeText={setNote} placeholder="Note (optional)" placeholderTextColor="#B9A69B" style={styles.input} />

        <Pressable onPress={handleAdd} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "Saving..." : "+ Add event"}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {events === null ? null : events.length === 0 ? (
          <Text style={styles.empty}>No events recorded</Text>
        ) : (
          events.map((event) =>
            editingId === event.id ? (
              <View key={event.id} style={styles.row}>
                <View style={styles.chipRow}>
                  {EVENT_TYPES.map((item) => (
                    <Pressable key={item.key} onPress={() => setEditType(item.key)} style={[styles.chip, editType === item.key && styles.chipSelected]}>
                      <Text style={[styles.chipText, editType === item.key && styles.chipTextSelected]}>{item.label}</Text>
                    </Pressable>
                  ))}
                </View>

                <TextInput value={editNote} onChangeText={setEditNote} placeholder="Note (optional)" placeholderTextColor="#B9A69B" style={styles.input} />

                <View style={styles.rowActions}>
                  <Pressable onPress={() => handleUpdate(event.id)}>
                    <Text style={styles.editText}>Save</Text>
                  </Pressable>

                  <Pressable onPress={() => setEditingId(null)}>
                    <Text style={styles.helper}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View key={event.id} style={styles.row}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowTitle}>{typeLabel(event.type)}</Text>
                  <Text style={styles.rowDate}>{event.event_date}</Text>
                </View>

                {event.note ? <Text style={styles.rowText}>{event.note}</Text> : null}

                {event.photo_path && <Image source={{ uri: event.photo_path }} style={styles.photo} />}

                <View style={styles.rowActions}>
                  <Pressable onPress={() => startEdit(event)}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDelete(event)}>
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
