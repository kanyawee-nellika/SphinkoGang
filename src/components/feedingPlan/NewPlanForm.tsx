import { Pressable, Text, TextInput, View } from "react-native";

import { styles } from "@/styles/feedingPlan.styles";

type Props = {
  startDate: string;
  saving: boolean;
  onStartDateChange: (value: string) => void;
  onCreate: () => void;
};

export default function NewPlanForm({ startDate, saving, onStartDateChange, onCreate }: Props) {
  return (
    <View style={styles.formCard}>
      <Text style={styles.label}>Start date (YYYY-MM-DD)</Text>
      <TextInput value={startDate} onChangeText={onStartDateChange} placeholder="2027-01-01" placeholderTextColor="#B9A69B" autoCapitalize="none" autoCorrect={false} style={styles.input} />

      <Pressable onPress={onCreate} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
        <Text style={styles.buttonText}>{saving ? "Creating..." : "Create new plan"}</Text>
      </Pressable>
    </View>
  );
}
