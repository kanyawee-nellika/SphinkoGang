import { router } from "expo-router";
import CatCard from "@/components/cats/CatCard";
import type { LatestWeight } from "@/database/weightQueries";
import { StyleSheet, Text, View } from "react-native";

type Cat = {
  id: string;
  name: string;
  care_type: "RENAL" | "NORMAL";
};

type CatSectionProps = {
  cats: Cat[];
  weights: Record<string, LatestWeight>;
};

export default function CatSection({ cats, weights }: CatSectionProps) {
  return (
    <View>
      <Text style={styles.sectionTitle}>สมาชิกแก๊งสฟิงโก้</Text>
      <View style={styles.catGrid}>
        {cats.map((cat) => (
          <View key={cat.id} style={styles.gridItem}>
            <CatCard name={cat.name} weight={weights[cat.id]} onPress={() => router.push({ pathname: "/catHistory", params: { catId: cat.id } })} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#594438",
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 12,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8B7161",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 14,
  },
  gridItem: {
    width: "50%",
  },
});
