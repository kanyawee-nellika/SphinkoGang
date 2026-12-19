import type { LatestWeight } from "@/database/weightQueries";
import { Pressable, StyleSheet, Text, View } from "react-native";

type CatCardProps = {
  name: string;
  isRenal?: boolean;
  weight?: LatestWeight;
  onPress?: () => void;
};

export default function CatCard({ name, isRenal = false, weight, onPress }: CatCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.catCard, pressed && styles.catCardPressed]}>
      <Text style={styles.catEmoji}>🐱</Text>

      <Text style={styles.catName}>{name}</Text>

      {isRenal && (
        <View style={styles.renalBadge}>
          <Text style={styles.renalText}>RENAL</Text>
        </View>
      )}

      <Text style={styles.catWeight}>
        น้ำหนัก:{" "}
        {weight ? (
          <>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#80513D" }}>{weight.weight_kg} kg</Text>
            {weight.diff !== null && weight.diff !== 0 && (
              <Text style={{ fontSize: 12, fontWeight: "600", color: weight.diff > 0 ? "#3B9B5A" : "#D04444" }}>
                {weight.diff > 0 ? "+" : ""}
                {weight.diff} kg
              </Text>
            )}
          </>
        ) : (
          <Text style={{ fontSize: 12, color: "#A58B7C" }}>ยังไม่มีน้ำหนัก</Text>
        )}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  catCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F0E5DD",
  },
  catCardPressed: {
    opacity: 0.8,
  },
  catEmoji: {
    fontSize: 27,
    marginBottom: 6,
  },
  catName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#594438",
  },
  catWeight: {
    fontSize: 11,
    color: "#A58B7C",
    marginTop: 8,
  },
  renalBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FCE8D7",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
  },
  renalText: {
    color: "#A65D32",
    fontSize: 10,
    fontWeight: "800",
  },
});
