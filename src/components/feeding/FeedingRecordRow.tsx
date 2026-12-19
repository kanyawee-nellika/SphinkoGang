import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import type { DailyFeedingRecord } from "@/database/dailyFeedingQueries";
import { styles } from "@/styles/feedingScreen.styles";

type Props = {
  record: DailyFeedingRecord;
  inputValue: string;
  saving: boolean;
  quickAmounts: number[];
  onChange: (value: string) => void;
  onAdd: (amount: number) => Promise<boolean>;
  onSetAmount: (amount: number | null) => Promise<void>;
};

function getDifference(inputValue: string, planned: number) {
  if (inputValue.trim() === "") return null;

  const actual = Number(inputValue);

  if (!Number.isFinite(actual) || actual < 0) return null;

  return actual - planned;
}

export default function FeedingRecordRow({ record, inputValue, saving, quickAmounts, onChange, onAdd, onSetAmount }: Props) {
  const [addValue, setAddValue] = useState("");

  const difference = getDifference(inputValue, record.planned_quantity);
  const isSaved = record.actual_quantity !== null;
  const isFull = inputValue.trim() !== "" && Number(inputValue) >= record.planned_quantity;

  const differenceText = difference === null ? "—" : `${difference > 0 ? "+" : ""}${Number(difference.toFixed(2))} g`;

  const handleAdd = async (sign: 1 | -1) => {
    const value = Number(addValue);

    if (!Number.isFinite(value) || value <= 0) return;

    const ok = await onAdd(sign * value);
    if (ok) setAddValue("");
  };

  return (
    <View style={styles.catCard}>
      <View style={styles.catHeader}>
        <View style={styles.catTitleRow}>
          <Pressable style={[styles.checkbox, isFull && styles.checkboxChecked]} onPress={() => onSetAmount(isFull ? null : record.planned_quantity)} disabled={saving} hitSlop={8}>
            {isFull && <Text style={styles.checkboxMark}>✓</Text>}
          </Pressable>

          <View>
            <Text style={styles.catName}>{record.cat_name}</Text>

            <Text style={styles.foodName}>{record.food_name}</Text>
          </View>
        </View>

        <Text style={styles.saveStatus}>{saving ? "Saving..." : isSaved ? "Recorded" : "Not recorded"}</Text>
      </View>

      <View style={styles.amountRow}>
        <View style={styles.amountColumn}>
          <Text style={styles.label}>Expected</Text>
          <Text style={styles.expected}>{record.planned_quantity} g</Text>
        </View>

        <View style={styles.amountColumn}>
          <Text style={styles.label}>Actual eaten (g)</Text>

          <TextInput style={styles.input} value={inputValue} onChangeText={onChange} keyboardType="decimal-pad" placeholder="Enter grams" placeholderTextColor="#B9A69B" />
        </View>
      </View>

      {/* Quick add */}
      <View style={styles.quickRow}>
        {quickAmounts.map((amount) => (
          <Pressable key={amount} onPress={() => onAdd(amount)} disabled={saving} style={styles.quickButton}>
            <Text style={styles.quickButtonText}>+{amount}</Text>
          </Pressable>
        ))}
      </View>

      {/* Add / subtract by typing */}
      <View style={styles.addRow}>
        <TextInput style={[styles.input, styles.addInput]} value={addValue} onChangeText={setAddValue} keyboardType="decimal-pad" placeholder="ชั่ง (g)" placeholderTextColor="#B9A69B" />

        <Pressable style={[styles.addButton, styles.minusButton]} onPress={() => handleAdd(-1)}>
          <Text style={styles.addButtonText}>−</Text>
        </Pressable>

        <Pressable style={styles.addButton} onPress={() => handleAdd(1)}>
          <Text style={styles.addButtonText}>+</Text>
        </Pressable>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.difference}>Difference: {differenceText}</Text>
      </View>
    </View>
  );
}
