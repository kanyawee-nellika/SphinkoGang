import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, Text, View } from "react-native";

import { getIntakeTable, type IntakeCell, type IntakeTable } from "@/database/intakeQueries";
import { styles } from "@/styles/intakeTable.styles";

const COLORS = {
  red: "#D04444", // less than expected
  green: "#3B9B5A", // equal to expected
  orange: "#E08A2E", // more than expected
  gray: "#C9B8AE", // not recorded
};

function getColor(cell: IntakeCell) {
  if (!cell || cell.actual === null) return COLORS.gray;
  if (cell.actual < cell.expected) return COLORS.red;
  if (cell.actual === cell.expected) return COLORS.green;
  return COLORS.orange;
}

function MealCell({ cell }: { cell: IntakeCell }) {
  return (
    <View style={styles.mealCell}>
      <Text style={[styles.actualText, { color: getColor(cell) }]}>{cell?.actual ?? "–"}</Text>
      <Text style={styles.expectedText}>{cell ? `/ ${cell.expected} g` : ""}</Text>
    </View>
  );
}

export default function HistoryScreen() {
  const [table, setTable] = useState<IntakeTable | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      getIntakeTable(7)
        .then((result) => {
          if (isActive) {
            setTable(result);
            setError(null);
          }
        })
        .catch((e) => {
          if (isActive) setError(e instanceof Error ? e.message : "Something went wrong.");
        });

      return () => {
        isActive = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Dry Food Intake 🐾</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        {!table ? (
          <ActivityIndicator size="large" color="#B87556" />
        ) : (
          <>
            {table.rows.map((row) => (
              <View key={row.date} style={styles.dayCard}>
                <Text style={styles.dayTitle}>{row.date}</Text>

                <View style={styles.headerRow}>
                  <Text style={[styles.catCell, styles.headerText]}>Cat</Text>
                  <Text style={[styles.mealCell, styles.headerText, { textAlign: "center" }]}>🌅 Morning</Text>
                  <Text style={[styles.mealCell, styles.headerText, { textAlign: "center" }]}>🌙 Evening</Text>
                </View>

                {table.cats.map((cat) => (
                  <View key={cat.id} style={styles.row}>
                    <Text style={styles.catCell}>{cat.name}</Text>
                    <MealCell cell={row.cats[cat.id].MORNING} />
                    <MealCell cell={row.cats[cat.id].EVENING} />
                  </View>
                ))}
              </View>
            ))}

            <Text style={styles.note}>ตัวเลขใหญ่ = กินจริง, ตัวเล็ก = Expected (อาหารเม็ด) ย้อนหลัง 7 วัน</Text>
            <Text style={styles.note}>🔴 น้อยกว่า Expected  🟢 เท่ากัน  🟠 มากกว่า</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}