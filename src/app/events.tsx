import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from "react-native";

import { addEvent, deleteEvent, EVENT_TYPES, getCatsForEvents, getRecentEvents, type CatEvent, type EventType } from "@/database/eventQueries";
import { styles } from "@/styles/events.styles";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";

export default function EventsScreen() {
  const [cats, setCats] = useState<{ id: string; name: string }[]>([]);
  const [events, setEvents] = useState<CatEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [catId, setCatId] = useState<string | null>(null);
  const [type, setType] = useState<EventType | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [catList, eventList] = await Promise.all([getCatsForEvents(), getRecentEvents(30)]);
      setCats(catList);
      setEvents(eventList);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const canSave = catId !== null && type !== null && !saving;

  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6, // compress to keep uploads small
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!catId || !type) return;

    setSaving(true);

    try {
      await addEvent(catId, type, note, photoUri);
      setType(null);
      setNote("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save event.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete event.");
    }
  };

  const typeLabel = (key: EventType) => EVENT_TYPES.find((t) => t.key === key)?.label ?? key;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Events 📝</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        {/* Add event */}
        <View style={styles.card}>
          <Text style={styles.label}>Cat</Text>
          <View style={styles.chips}>
            {cats.map((cat) => (
              <Pressable key={cat.id} style={[styles.chip, catId === cat.id && styles.chipSelected]} onPress={() => setCatId(cat.id)}>
                <Text style={[styles.chipText, catId === cat.id && styles.chipTextSelected]}>{cat.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>What happened?</Text>
          <View style={styles.chips}>
            {EVENT_TYPES.map((t) => (
              <Pressable key={t.key} style={[styles.chip, type === t.key && styles.chipSelected]} onPress={() => setType(t.key)}>
                <Text style={[styles.chipText, type === t.key && styles.chipTextSelected]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>

          <TextInput style={styles.input} value={note} onChangeText={setNote} placeholder="Note (optional)" placeholderTextColor="#B9A69B" />

          <Pressable style={styles.photoButton} onPress={pickPhoto}>
            <Text style={styles.photoButtonText}>{photoUri ? "📷 Change photo" : "📷 Add photo"}</Text>
          </Pressable>

          {photoUri && (
            <View style={styles.previewWrap}>
              <Image source={{ uri: photoUri }} style={styles.preview} />
              <Pressable onPress={() => setPhotoUri(null)} hitSlop={8}>
                <Text style={styles.deleteText}>Remove photo</Text>
              </Pressable>
            </View>
          )}

          <Pressable style={[styles.saveButton, !canSave && styles.saveButtonDisabled]} onPress={handleSave} disabled={!canSave}>
            <Text style={styles.saveButtonText}>{saving ? "Saving..." : "Save event"}</Text>
          </Pressable>
        </View>

        {/* Recent events */}
        <Text style={styles.sectionTitle}>Last 30 days</Text>

        {!events ? (
          <ActivityIndicator size="large" color="#B87556" />
        ) : events.length === 0 ? (
          <Text style={styles.empty}>No events recorded 🎉</Text>
        ) : (
          <View style={styles.card}>
            {events.map((event) => (
              <View key={event.id} style={styles.eventRow}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventMain}>
                    {event.cat_name} · {typeLabel(event.type)}
                  </Text>
                  {event.note && <Text style={styles.eventNote}>{event.note}</Text>}
                  <Text style={styles.eventDate}>{event.event_date}</Text>
                </View>

                {event.photo_path && <Image source={{ uri: event.photo_path }} style={styles.eventPhoto} />}

                <Pressable onPress={() => handleDelete(event.id)} hitSlop={8}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
