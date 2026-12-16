import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { ShoppingItem } from "@/database/shoppingQueries";
import { styles } from "@/styles/wetFoodShoping.styles";

type Props = {
  loading: boolean;
  items: ShoppingItem[];
  onToggle: (item: ShoppingItem) => void;
  onOpenProductLink: (url: string) => void;
};

export default function MonthlyShoppingList({ loading, items, onToggle, onOpenProductLink }: Props) {
  if (loading) {
    return <ActivityIndicator size="small" color="#B77B61" />;
  }

  if (items.length === 0) {
    return <Text style={styles.emptyText}>ยังไม่มีรายการซื้อประจำ เพิ่มรายการได้ด้านล่างค่ะ</Text>;
  }

  return (
    <>
      {items.map((item) => (
        <View key={item.id} style={styles.shoppingRow}>
          <Pressable onPress={() => onToggle(item)} style={styles.shoppingCheckArea}>
            <Text style={styles.checkbox}>{item.is_purchased ? "☑" : "☐"}</Text>
          </Pressable>

          <View style={styles.flexOne}>
            <Text style={[styles.shoppingName, item.is_purchased && styles.purchasedText]}>{item.name}</Text>

            <Text style={styles.helper}>
              {item.quantity} {item.unit}
            </Text>

            {item.note ? <Text style={styles.helper}>{item.note}</Text> : null}

            {item.product_url ? (
              <Pressable onPress={() => onOpenProductLink(item.product_url!)} style={styles.orderButton}>
                <Text style={styles.orderButtonText}>🛍️ สั่งซื้อ</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}
    </>
  );
}
