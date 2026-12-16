import { useCallback, useEffect, useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AddShoppingItemForm from "@/components/shopping/AddShoppingItemForm";
import MonthlyShoppingList from "@/components/shopping/MonthlyShoppingList";
import ShoppingProgress from "@/components/shopping/ShoppingProgress";
import WetFoodResultSection from "@/components/shopping/WetFoodResultSection";
import WetFoodShoppingList from "@/components/shopping/WetFoodShoppingList";
import WetFoodStockSection from "@/components/shopping/WetFoodStockSection";

import { addShoppingTemplate, getMonthlyShoppingItems, getShoppingPurchaseChecks, updateShoppingItemPurchased, updateShoppingPurchaseCheck, type ShoppingItem } from "@/database/shoppingQueries";

import { getWetFoodShoppingSource } from "@/database/wetFoodShoppingQueries";

import { styles } from "@/styles/wetFoodShoping.styles";

import { calculateWetFoodPurchase, formatLocalDate, type WetFoodItem, type WetFoodSchedule } from "@/utils/wetFoodShopping";

type ShoppingSource = {
  planStartDate: string;
  schedules: WetFoodSchedule[];
  foods: WetFoodItem[];
};

function getToday(): string {
  return formatLocalDate(new Date());
}

function getCurrentMonth(): string {
  return `${getToday().slice(0, 7)}-01`;
}

export default function WetFoodShoppingScreen() {
  const [checkedDate, setCheckedDate] = useState(getToday());
  const [stocks, setStocks] = useState<Record<string, string>>({});
  const [source, setSource] = useState<ShoppingSource | null>(null);

  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [purchaseChecks, setPurchaseChecks] = useState<Record<string, boolean>>({});

  const [loading, setLoading] = useState(true);
  const [shoppingLoading, setShoppingLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState("1");
  const [newUnit, setNewUnit] = useState("ชิ้น");
  const [newProductUrl, setNewProductUrl] = useState("");

  const currentMonth = getCurrentMonth();

  // โหลดรายการซื้อประจำและสถานะ Checkbox
  const loadShoppingItems = useCallback(async () => {
    try {
      setShoppingLoading(true);

      const [items, checks] = await Promise.all([getMonthlyShoppingItems(currentMonth), getShoppingPurchaseChecks(currentMonth)]);

      setShoppingItems(items);
      setPurchaseChecks(checks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถโหลดรายการซื้อได้");
    } finally {
      setShoppingLoading(false);
    }
  }, [currentMonth]);

  // โหลดข้อมูลอาหารเปียก
  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const result = await getWetFoodShoppingSource();

        if (mounted) {
          setSource(result);

          setStocks(Object.fromEntries(result.foods.map((food) => [food.id, "0"])));
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลอาหารได้");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  // โหลดรายการ Shopping
  useEffect(() => {
    loadShoppingItems();
  }, [loadShoppingItems]);

  // คำนวณจำนวนอาหารเปียกที่ต้องซื้อ
  const results = useMemo(() => {
    if (!source) return [];

    return calculateWetFoodPurchase({
      checkedDate,
      planStartDate: source.planStartDate,
      schedules: source.schedules,
      foods: source.foods,
      stocks: Object.fromEntries(Object.entries(stocks).map(([id, value]) => [id, value.trim() === "" ? 0 : Number(value)])),
    });
  }, [source, checkedDate, stocks]);

  // คำนวณวันสิ้นสุด
  const endDate = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedDate)) return "";

    const [year, month, day] = checkedDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return "";
    }

    const end = new Date(year, month + 1, 0);
    return formatLocalDate(end);
  }, [checkedDate]);

  // อัปเดตจำนวนอาหารที่เหลือ
  const updateStock = (foodId: string, value: string) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) return;

    setStocks((previous) => ({
      ...previous,
      [foodId]: value,
    }));
  };

  // เปิดลิงก์สินค้า
  const openProductLink = async (url: string) => {
    const trimmedUrl = url.trim();

    if (!/^https?:\/\/\S+$/i.test(trimmedUrl)) {
      setError("ลิงก์สินค้าไม่ถูกต้อง กรุณาตรวจสอบ URL");
      return;
    }

    try {
      await Linking.openURL(trimmedUrl);
    } catch {
      setError("ไม่สามารถเปิดลิงก์สินค้าได้");
    }
  };

  // บันทึก Checkbox ของอาหารเปียก
  const toggleWetFood = async (itemKey: string) => {
    const previous = purchaseChecks[itemKey] ?? false;
    const next = !previous;

    setPurchaseChecks((current) => ({
      ...current,
      [itemKey]: next,
    }));

    try {
      await updateShoppingPurchaseCheck(currentMonth, itemKey, next);
    } catch (err) {
      setPurchaseChecks((current) => ({
        ...current,
        [itemKey]: previous,
      }));

      setError(err instanceof Error ? err.message : "บันทึกสถานะไม่สำเร็จ");
    }
  };

  // บันทึก Checkbox ของรายการซื้อประจำ
  const toggleShoppingItem = async (item: ShoppingItem) => {
    const previous = item.is_purchased;
    const next = !previous;

    setShoppingItems((current) => current.map((row) => (row.id === item.id ? { ...row, is_purchased: next } : row)));

    try {
      await updateShoppingItemPurchased(item.id, next);
    } catch (err) {
      setShoppingItems((current) => current.map((row) => (row.id === item.id ? { ...row, is_purchased: previous } : row)));

      setError(err instanceof Error ? err.message : "บันทึกสถานะไม่สำเร็จ");
    }
  };

  // เพิ่มรายการซื้อประจำ
  const handleAddItem = async () => {
    const quantity = Number(newQuantity);
    const productUrl = newProductUrl.trim();

    if (!newName.trim()) {
      setError("กรุณากรอกชื่อรายการ");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("กรุณากรอกจำนวนให้ถูกต้อง");
      return;
    }

    if (productUrl && !/^https?:\/\/\S+$/i.test(productUrl)) {
      setError("กรุณากรอก URL ที่ขึ้นต้นด้วย http:// หรือ https://");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await addShoppingTemplate({
        name: newName.trim(),
        quantity,
        unit: newUnit.trim() || "ชิ้น",
        product_url: productUrl,
      });

      setNewName("");
      setNewQuantity("1");
      setNewUnit("ชิ้น");
      setNewProductUrl("");

      await loadShoppingItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เพิ่มรายการไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  // รายการอาหารเปียกที่ต้องซื้อ
  const wetFoodShoppingList = results.filter((item) => item.purchase > 0);

  // จำนวนรายการทั้งหมด
  const totalItems = wetFoodShoppingList.length + shoppingItems.length;

  // จำนวนรายการที่ซื้อแล้ว
  const purchasedItems = wetFoodShoppingList.filter((item) => purchaseChecks[`wet-${item.food_id}`]).length + shoppingItems.filter((item) => item.is_purchased).length;

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>🛒 Shopping</Text>

        <Text style={styles.description}>คำนวณอาหารเปียกและจัดการรายการของที่ต้องซื้อประจำเดือน</Text>

        {error && (
          <View style={[styles.card, styles.errorCard]}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={() => setError(null)}>
              <Text style={styles.closeText}>ปิด</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>1. คำนวณอาหารเปียกที่ต้องซื้อ</Text>

        <Text style={styles.description}>กรอกจำนวนอาหารที่เหลือ เพื่อคำนวณยอดซื้อจนถึงสิ้นเดือนถัดไป</Text>

        <WetFoodStockSection loading={loading} foods={source?.foods ?? []} checkedDate={checkedDate} endDate={endDate} stocks={stocks} onDateChange={setCheckedDate} onUpdateStock={updateStock} />

        {source && !loading && <WetFoodResultSection results={results} />}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>2. รายการของที่ต้องซื้อ</Text>

        <Text style={styles.description}>รายการประจำเดือน {currentMonth.slice(0, 7)}</Text>

        <ShoppingProgress purchasedItems={purchasedItems} totalItems={totalItems} />

        <Text style={styles.subTitle}>อาหารเปียก</Text>

        <WetFoodShoppingList items={wetFoodShoppingList} purchaseChecks={purchaseChecks} onToggle={toggleWetFood} onOpenProductLink={openProductLink} />

        <Text style={styles.subTitle}>ของใช้ประจำ</Text>

        <MonthlyShoppingList loading={shoppingLoading} items={shoppingItems} onToggle={toggleShoppingItem} onOpenProductLink={openProductLink} />

        <Text style={styles.subTitle}>เพิ่มรายการซื้อประจำ</Text>

        <AddShoppingItemForm
          name={newName}
          quantity={newQuantity}
          unit={newUnit}
          productUrl={newProductUrl}
          saving={saving}
          onNameChange={setNewName}
          onQuantityChange={setNewQuantity}
          onUnitChange={setNewUnit}
          onProductUrlChange={setNewProductUrl}
          onSubmit={handleAddItem}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
