import { Pressable, Text, TextInput, View } from "react-native";

import type { FeedingMeal } from "@/database/dailyFeedingQueries";
import { getTargetKey, MEALS, type NormalCat } from "@/database/feedingPlanQueries";
import { styles } from "@/styles/feedingPlan.styles";
import type { FeedingDayType } from "@/utils/feedingPlan";

type Props = {
  cats: NormalCat[];
  weekNo: number;
  weekRangeText: string;
  dayType: FeedingDayType;
  targets: Record<string, string>;
  targetsLoading: boolean;
  saving: boolean;
  onWeekChange: (weekNo: number) => void;
  onDayTypeChange: (dayType: FeedingDayType) => void;
  onTargetChange: (catId: string, meal: FeedingMeal, value: string) => void;
  onSave: () => void;
};

const WEEKS = [1, 2, 3, 4];

const DAY_TYPES: { value: FeedingDayType; label: string }[] = [
  { value: "WET_DAY", label: "Wet food day" },
  { value: "DRY_ONLY_DAY", label: "Dry-only day" },
];

const MEAL_LABELS: Record<FeedingMeal, string> = {
  MORNING: "Morning (g)",
  EVENING: "Evening (g)",
};

export default function TargetEditor({ cats, weekNo, weekRangeText, dayType, targets, targetsLoading, saving, onWeekChange, onDayTypeChange, onTargetChange, onSave }: Props) {
  return (
    <View>
      <Text style={styles.label}>Week</Text>
      <View style={styles.chipRow}>
        {WEEKS.map((week) => (
          <Pressable key={week} onPress={() => onWeekChange(week)} style={[styles.chip, week === weekNo && styles.chipSelected]}>
            <Text style={[styles.chipText, week === weekNo && styles.chipTextSelected]}>Week {week}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.dateText}>Dates: {weekRangeText}</Text>

      <Text style={styles.label}>Day type</Text>
      <View style={styles.chipRow}>
        {DAY_TYPES.map((type) => (
          <Pressable key={type.value} onPress={() => onDayTypeChange(type.value)} style={[styles.chip, type.value === dayType && styles.chipSelected]}>
            <Text style={[styles.chipText, type.value === dayType && styles.chipTextSelected]}>{type.label}</Text>
          </Pressable>
        ))}
      </View>

      {cats.map((cat) => (
        <View key={cat.id} style={styles.formCard}>
          <Text style={styles.catName}>{cat.name}</Text>

          <View style={styles.inputRow}>
            {MEALS.map((meal) => (
              <View key={meal} style={styles.inputColumn}>
                <Text style={styles.label}>{MEAL_LABELS[meal]}</Text>

                <TextInput value={targets[getTargetKey(cat.id, meal)] ?? ""} onChangeText={(value) => onTargetChange(cat.id, meal, value)} keyboardType="decimal-pad" placeholder="—" placeholderTextColor="#B9A69B" style={styles.input} />
              </View>
            ))}
          </View>
        </View>
      ))}

      <Text style={styles.helper}>Leave a box empty to remove that target.</Text>

      <Pressable onPress={onSave} disabled={saving || targetsLoading} style={[styles.button, (saving || targetsLoading) && styles.buttonDisabled]}>
        <Text style={styles.buttonText}>{saving ? "Saving..." : targetsLoading ? "Loading targets..." : "Save targets"}</Text>
      </Pressable>
    </View>
  );
}
