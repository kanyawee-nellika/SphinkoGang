import { Pressable, Text, View } from "react-native";

import type { FeedingPlan } from "@/database/feedingPlanQueries";
import { styles } from "@/styles/feedingPlan.styles";

type Props = {
  plans: FeedingPlan[];
  activePlanId: string;
  saving: boolean;
  onSetActive: (plan: FeedingPlan) => void;
  onDelete: (plan: FeedingPlan) => void;
};

export default function PlanList({ plans, activePlanId, saving, onSetActive, onDelete }: Props) {
  return (
    <View style={styles.formCard}>
      {plans.map((item) => {
        const isActive = item.id === activePlanId;

        return (
          <View key={item.id} style={styles.planRow}>
            <View style={styles.planInfo}>
              <Text style={styles.catName}>{item.name}</Text>

              <Text style={isActive ? styles.activeText : styles.helper}>{isActive ? "Active plan" : `Starts ${item.start_date}`}</Text>
            </View>

            {!isActive && (
              <>
                <Pressable onPress={() => onSetActive(item)} disabled={saving} style={[styles.smallButton, saving && styles.buttonDisabled]}>
                  <Text style={styles.smallButtonText}>Set active</Text>
                </Pressable>

                <Pressable onPress={() => onDelete(item)} disabled={saving} style={[styles.smallButton, styles.deleteButton, saving && styles.buttonDisabled]}>
                  <Text style={styles.smallButtonText}>Delete</Text>
                </Pressable>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}
