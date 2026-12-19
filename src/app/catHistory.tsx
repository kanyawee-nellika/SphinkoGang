import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StatusBar, Text, View } from "react-native";

import CatInfoSection from "@/components/catHistory/CatInfoSection";
import EventSection from "@/components/catHistory/EventSection";
import FeedingSection from "@/components/catHistory/FeedingSection";
import HealthSection from "@/components/catHistory/HealthSection";
import NoteSection from "@/components/catHistory/NoteSection";
import WeightSection from "@/components/catHistory/WeightSection";
import { getCatProfiles, type CatProfile } from "@/database/catProfileQueries";
import { styles } from "@/styles/catHistory.styles";

export default function CatHistoryScreen() {
  const params = useLocalSearchParams<{ catId?: string }>();

  const [cats, setCats] = useState<CatProfile[] | null>(null);
  const [catId, setCatId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Open the cat that was tapped on the home page
  useEffect(() => {
    if (params.catId) {
      setCatId(params.catId);
    }
  }, [params.catId]);

  const load = useCallback(async () => {
    try {
      const list = await getCatProfiles();

      setCats(list);
      setCatId((current) => current ?? list[0]?.id ?? null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load cats.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const selected = cats?.find((cat) => cat.id === catId) ?? null;

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>🐱 Cat History</Text>

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={() => setError(null)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        )}

        {cats === null && !error && <ActivityIndicator size="large" color="#B77B61" />}

        {cats && (
          <>
            <View style={styles.chipRow}>
              {cats.map((cat) => (
                <Pressable key={cat.id} onPress={() => setCatId(cat.id)} style={[styles.chip, cat.id === catId && styles.chipSelected]}>
                  <Text style={[styles.chipText, cat.id === catId && styles.chipTextSelected]}>{cat.name}</Text>
                </Pressable>
              ))}
            </View>

            {selected && (
              // Keyed by cat, so each section resets when another cat is selected
              <View key={selected.id}>
                <Text style={styles.sectionTitle}>1. General info</Text>
                <CatInfoSection cat={selected} onSaved={load} />

                <Text style={styles.sectionTitle}>2. Weight</Text>
                <WeightSection catId={selected.id} />

                <Text style={styles.sectionTitle}>3. Events</Text>
                <EventSection catId={selected.id} />

                <Text style={styles.sectionTitle}>4. Vaccinations & vet visits</Text>
                <HealthSection catId={selected.id} />

                <Text style={styles.sectionTitle}>5. Notes</Text>
                <NoteSection catId={selected.id} />

                <Text style={styles.sectionTitle}>6. Feeding history</Text>
                <FeedingSection catId={selected.id} />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
