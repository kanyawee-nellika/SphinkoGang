import { ActivityIndicator, Text, TextInput, View } from "react-native";

import { styles } from "@/styles/wetFoodShoping.styles";
import type { WetFoodItem } from "@/utils/wetFoodShopping";

type Props = {
  loading: boolean;
  foods: WetFoodItem[];
  checkedDate: string;
  endDate: string;
  stocks: Record<string, string>;
  onDateChange: (value: string) => void;
  onUpdateStock: (foodId: string, value: string) => void;
};

export default function WetFoodStockSection({ loading, foods, checkedDate, endDate, stocks, onDateChange, onUpdateStock }: Props) {
  return (
    <>
      <View style={styles.card}>
        <View style={styles.dateCardContent}>
          <Text style={styles.label}>วันที่ตรวจนับสต็อก</Text>

          <TextInput value={checkedDate} onChangeText={onDateChange} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" style={styles.input} />

          <Text style={styles.helper}>วันที่สิ้นสุด: {endDate || "กรุณากรอกวันที่ให้ถูกต้อง"}</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#B77B61" />
      ) : (
        <>
          <Text style={styles.subTitle}>อาหารที่เหลือ</Text>

          {foods.map((food) => (
            <View key={food.id} style={styles.card}>
              <View style={styles.flexOne}>
                <Text style={styles.foodName}>{food.brand}</Text>
                <Text style={styles.label}>{food.name}</Text>
              </View>

              <View style={styles.stockInputContainer}>
                <TextInput
                  value={stocks[food.id] ?? "0"}
                  onChangeText={(value) => onUpdateStock(food.id, value)}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  style={[styles.input, styles.centerInput]}
                />

                <Text style={styles.unit}>ซอง</Text>
              </View>
            </View>
          ))}
        </>
      )}
    </>
  );
}
