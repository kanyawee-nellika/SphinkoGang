import { Pressable, Text, View } from "react-native";

import type { DailyFeedingRecord } from "@/database/dailyFeedingQueries";
import { styles } from "@/styles/feedingScreen.styles";

import FeedingRecordRow from "./FeedingRecordRow";

type Props = {
  title: string;
  records: DailyFeedingRecord[];
  progress: { completed: number; total: number };
  inputs: Record<string, string>;
  savingItems: Record<string, boolean>;
  quickAmounts: number[];
  onChange: (itemId: string, value: string) => void;
  onAdd: (itemId: string, amount: number) => Promise<boolean>;
  onSetAmount: (itemId: string, amount: number | null) => Promise<void>;
  isExpanded: boolean;
  onToggle: () => void;
};

export default function MealCard({ title, records, progress, inputs, savingItems, quickAmounts, onChange, onAdd, onSetAmount, isExpanded, onToggle }: Props) {
  return (
    <View style={styles.card}>
      <Pressable onPress={onToggle}>
        <Text style={styles.mealTitle}>
          {title} {isExpanded ? "▲" : "▼"}
        </Text>
      </Pressable>

      {isExpanded && (
        <>
          <Text style={styles.progress}>
            {progress.completed} / {progress.total} cats recorded
          </Text>

          {records.map((record) => {
            const itemId = record.daily_feeding_item_id;

            return (
              <FeedingRecordRow
                key={itemId}
                record={record}
                inputValue={inputs[itemId] ?? ""}
                saving={savingItems[itemId] ?? false}
                quickAmounts={quickAmounts}
                onChange={(value) => onChange(itemId, value)}
                onAdd={(amount) => onAdd(itemId, amount)}
                onSetAmount={(amount) => onSetAmount(itemId, amount)}
              />
            );
          })}
        </>
      )}
    </View>
  );
}
