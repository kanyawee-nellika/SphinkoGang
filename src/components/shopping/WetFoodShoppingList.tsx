import { Pressable, Text, View } from "react-native";

import { styles } from "@/styles/wetFoodShoping.styles";
import type { WetFoodPurchaseResult } from "@/utils/wetFoodShopping";

type Props = {
  items: WetFoodPurchaseResult[];
  purchaseChecks: Record<string, boolean>;
  onToggle: (itemKey: string) => void;
  onOpenProductLink: (url: string) => void;
};

export default function WetFoodShoppingList({ items, purchaseChecks, onToggle, onOpenProductLink }: Props) {
  if (items.length === 0) {
    return <Text style={styles.emptyText}>ไม่มีอาหารเปียกที่ต้องซื้อจากการคำนวณ</Text>;
  }

  return (
    <>
      {items.map((item) => {
        const itemKey = `wet-${item.food_id}`;
        const checked = purchaseChecks[itemKey] ?? false;

        return (
          <View key={item.food_id} style={styles.shoppingRow}>
            <Pressable onPress={() => onToggle(itemKey)} style={styles.shoppingCheckArea}>
              <Text style={styles.checkbox}>{checked ? "☑" : "☐"}</Text>
            </Pressable>

            <View style={styles.flexOne}>
              <Text style={[styles.shoppingName, checked && styles.purchasedText]}>
                {item.brand} - {item.name}
              </Text>

              <Text style={styles.helper}>
                {item.purchase} ซอง ({item.purchase / 12} โหล)
              </Text>

              {item.product_url ? (
                <Pressable onPress={() => onOpenProductLink(item.product_url!)} style={styles.orderButton}>
                  <Text style={styles.orderButtonText}>🛍️ สั่งซื้อ</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </>
  );
}
