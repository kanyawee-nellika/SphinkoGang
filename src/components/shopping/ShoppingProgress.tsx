import { Text, View } from "react-native";

import { styles } from "@/styles/wetFoodShoping.styles";

type Props = {
  purchasedItems: number;
  totalItems: number;
};

export default function ShoppingProgress({ purchasedItems, totalItems }: Props) {
  return (
    <View style={styles.progressCard}>
      <Text style={styles.progressLabel}>ซื้อแล้ว</Text>
      <Text style={styles.progressValue}>
        {purchasedItems} / {totalItems} รายการ
      </Text>
    </View>
  );
}
