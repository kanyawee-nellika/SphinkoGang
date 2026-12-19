import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const FEATURES = [
  { emoji: "📊", label: "Feeding History", href: "/history" },
  { emoji: "📝", label: "Events", href: "/events" },
  { emoji: "⚖️", label: "Weight", href: "/weight" },
  { emoji: "🛒", label: "Shopping", href: "/wetFoodShopping" },
  { emoji: "📋", label: "Feeding Plan", href: "/feedingPlan" },
  { emoji: "🐱", label: "Cat History", href: "/catHistory" },
  { emoji: "🏥", label: "Vet Visit History", href: "/vetVisits" },
] as const;

export default function FeatureMenu() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick access</Text>

      <View style={styles.grid}>
        {FEATURES.map((feature) => (
          <Pressable key={feature.href} style={styles.item} onPress={() => router.push(feature.href)}>
            <Text style={styles.emoji}>{feature.emoji}</Text>
            <Text style={styles.label}>{feature.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, marginBottom: 16 },
  title: { fontSize: 18, fontWeight: "700", color: "#80513D", marginBottom: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  item: {
    width: "47%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0E5DD",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    gap: 6,
  },
  emoji: { fontSize: 26 },
  label: { fontSize: 14, fontWeight: "600", color: "#594438", textAlign: "center" },
});
