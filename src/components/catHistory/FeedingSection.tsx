import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { getIntakeTable, type IntakeCell, type IntakeTable } from "@/database/intakeQueries";
import { styles } from "@/styles/catHistory.styles";

type Props = {
  catId: string;
};

const DAYS = 14;

function getActualColor(cell: IntakeCell) {
  if (!cell || cell.actual === null) return "#C9B8AE"; // not recorded
  if (cell.actual < cell.expected) return "#D04444"; // less than expected
  if (cell.actual === cell.expected) return "#3B9B5A"; // equal to expected
  return "#E08A2E"; // more than expected
}

function FeedingCell({ cell }: { cell: IntakeCell }) {
  return (
    <View style={styles.feedingCell}>
      <Text style={[styles.feedingActual, { color: getActualColor(cell) }]}>{cell?.actual ?? "–"}</Text>
      <Text style={styles.feedingExpected}>{cell ? `/ ${cell.expected} g` : ""}</Text>
    </View>
  );
}

export default function FeedingSection({ catId }: Props) {
  const [table, setTable] = useState<IntakeTable | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    getIntakeTable(DAYS)
      .then((result) => {
        if (isActive) setTable(result);
      })
      .catch((err) => {
        if (isActive) setError(err instanceof Error ? err.message : "Could not load feeding history.");
      });

    return () => {
      isActive = false;
    };
  }, [catId]);

  if (error) return <Text style={styles.errorText}>{error}</Text>;

  if (!table) return null;

  // Feeding is only tracked for normal cats
  if (!table.cats.some((cat) => cat.id === catId)) {
    return (
      <View style={styles.card}>
        <Text style={styles.empty}>Feeding is not tracked for this cat.</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.feedingHeader}>
        <Text style={[styles.feedingDate, styles.feedingHeaderText]}>Date</Text>
        <Text style={styles.feedingHeaderText}>🌅 Morning</Text>
        <Text style={styles.feedingHeaderText}>🌙 Evening</Text>
      </View>

      {table.rows.map((row) => (
        <View key={row.date} style={styles.feedingRow}>
          <Text style={styles.feedingDate}>{row.date}</Text>
          <FeedingCell cell={row.cats[catId].MORNING} />
          <FeedingCell cell={row.cats[catId].EVENING} />
        </View>
      ))}

      <Text style={styles.helper}>Big number = actual eaten, small = expected. Last {DAYS} days.</Text>
    </View>
  );
}
