import { Pressable, Text, TextInput, View } from "react-native";

import { styles } from "@/styles/wetFoodShoping.styles";

type Props = {
  name: string;
  quantity: string;
  unit: string;
  productUrl: string;
  saving: boolean;
  onNameChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
  onUnitChange: (value: string) => void;
  onProductUrlChange: (value: string) => void;
  onSubmit: () => void;
};

export default function AddShoppingItemForm({ name, quantity, unit, productUrl, saving, onNameChange, onQuantityChange, onUnitChange, onProductUrlChange, onSubmit }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.formContent}>
        <TextInput value={name} onChangeText={onNameChange} placeholder="ชื่อรายการ เช่น ทรายแมว" style={styles.input} />

        <View style={styles.inputRow}>
          <TextInput value={quantity} onChangeText={onQuantityChange} placeholder="จำนวน" keyboardType="decimal-pad" style={[styles.input, styles.quantityInput]} />

          <TextInput value={unit} onChangeText={onUnitChange} placeholder="หน่วย" style={[styles.input, styles.quantityInput]} />
        </View>

        <TextInput value={productUrl} onChangeText={onProductUrlChange} placeholder="ลิงก์สินค้า (Shopee / Lazada)" keyboardType="url" autoCapitalize="none" autoCorrect={false} style={styles.input} />

        <Pressable onPress={onSubmit} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{saving ? "กำลังบันทึก..." : "+ เพิ่มรายการ"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
