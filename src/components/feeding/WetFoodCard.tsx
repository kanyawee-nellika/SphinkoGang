import { Text, View } from "react-native";

import { styles } from "@/styles/feedingScreen.styles";

type WetFood = {
  brand: string;
  food_name: string;
  quantity: number;
  unit: string;
};

export default function WetFoodCard({ foods }: { foods: WetFood[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.mealTitle}>🥫 Today's Wet Food</Text>

      <Text style={styles.note}>Shared food for all five cats</Text>

      {foods.map((food, index) => (
        <Text key={index} style={styles.foodRow}>
          • {food.brand} {food.food_name}: {food.quantity} {food.unit}
        </Text>
      ))}
    </View>
  );
}
