import { Text, View } from "react-native";

import { styles } from "@/styles/wetFoodShoping.styles";
import type { WetFoodPurchaseResult } from "@/utils/wetFoodShopping";

type Props = {
  results: WetFoodPurchaseResult[];
};

export default function WetFoodResultSection({ results }: Props) {
  return (
    <>
      <Text style={styles.subTitle}>สรุปจำนวนที่ต้องซื้อ</Text>

      {results.map((item) => (
        <View key={item.food_id} style={styles.compactResultCard}>
          <View style={styles.compactHeader}>
            <View style={styles.flexOne}>
              <Text style={styles.foodName}>{item.brand}</Text>
              <Text style={styles.label}>{item.name}</Text>
            </View>

            <View style={styles.compactPurchase}>
              <Text style={styles.compactPurchaseLabel}>ต้องซื้อ</Text>
              <Text style={styles.compactPurchaseAmount}>{item.purchase} ซอง</Text>
            </View>
          </View>

          <View style={styles.compactDetails}>
            <View style={styles.compactDetailItem}>
              <Text style={styles.label}>ต้องใช้</Text>
              <Text style={styles.compactValue}>{item.required}</Text>
            </View>

            <View style={styles.compactDetailItem}>
              <Text style={styles.label}>มีเหลือ</Text>
              <Text style={styles.compactValue}>{item.stock}</Text>
            </View>

            <View style={styles.compactDetailItem}>
              <Text style={styles.label}>ขาด</Text>
              <Text style={styles.compactValue}>{item.shortage}</Text>
            </View>

            <View style={styles.compactDetailItem}>
              <Text style={styles.label}>จำนวนโหล</Text>
              <Text style={styles.compactValue}>{item.purchase / 12}</Text>
            </View>
          </View>
        </View>
      ))}

      <Text style={styles.unit}>* ระบบปัดยอดซื้อขึ้นเป็นจำนวนเต็มของ 12 ซองเสมอ</Text>
    </>
  );
}
