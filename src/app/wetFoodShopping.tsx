import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StatusBar, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getWetFoodShoppingSource } from "@/database/wetFoodShoppingQueries";
import { calculateWetFoodPurchase, formatLocalDate, type WetFoodItem, type WetFoodSchedule } from "@/utils/wetFoodShopping";

type ShoppingSource = {
  planStartDate: string;
  schedules: WetFoodSchedule[];
  foods: WetFoodItem[];
};

function getToday(): string {
  return formatLocalDate(new Date());
}

export default function WetFoodShoppingScreen() {
  const [checkedDate, setCheckedDate] = useState(getToday());
  const [stocks, setStocks] = useState<Record<string, string>>({});
  const [source, setSource] = useState<ShoppingSource | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const endDate = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedDate)) return "";

    const [year, month, day] = checkedDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";

    const end = new Date(year, month + 1, 0);
    return formatLocalDate(end);
  }, [checkedDate]);

  const updateStock = (foodId: string, value: string) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) return;

    setStocks((previous) => ({
      ...previous,
      [foodId]: value,
    }));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF9F5" }}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={{ fontSize: 25, fontWeight: "700", color: "#49352D", marginTop: 20 }}>🛒 คำนวณอาหารเปียกที่ต้องซื้อ</Text>

        <Text style={{ color: "#927B70", marginTop: 6, marginBottom: 20 }}>กรอกจำนวนอาหารที่เหลือ เพื่อคำนวณยอดซื้อจนถึงสิ้นเดือนถัดไป</Text>

        <View style={cardStyle}>
          <Text style={labelStyle}>วันที่ตรวจนับสต็อก</Text>
          <TextInput value={checkedDate} onChangeText={setCheckedDate} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" style={inputStyle} />
          <Text style={{ color: "#927B70", fontSize: 12, marginTop: 6 }}>วันที่สิ้นสุด: {endDate || "กรุณากรอกวันที่ให้ถูกต้อง"}</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#B77B61" />
        ) : error ? (
          <View style={cardStyle}>
            <Text style={{ color: "#C0392B" }}>{error}</Text>
            <Pressable onPress={() => router.replace("/wetFoodShopping")} style={buttonStyle}>
              <Text style={buttonTextStyle}>ลองอีกครั้ง</Text>
            </Pressable>
          </View>
        ) : !source ? null : (
          <>
            <Text style={sectionTitleStyle}>อาหารที่เหลือ</Text>

            {source.foods.map((food) => (
              <View key={food.id} style={cardStyle}>
                <View style={{ flex: 1 }}>
                  <Text style={foodNameStyle}>{food.brand}</Text>
                  <Text style={labelStyle}>{food.name}</Text>
                </View>

                <View style={{ width: 100 }}>
                  <TextInput
                    value={stocks[food.id] ?? "0"}
                    onChangeText={(value) => updateStock(food.id, value)}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    style={[inputStyle, { textAlign: "center" }]}
                  />
                  <Text style={unitStyle}>ซอง</Text>
                </View>
              </View>
            ))}

            <Text style={sectionTitleStyle}>สรุปจำนวนที่ต้องซื้อ</Text>

            {results.map((item) => (
              <View
                key={item.food_id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 18,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: "#F0E3DC",
                }}
              >
                {/* ชื่ออาหาร */}
                <Text style={{ fontSize: 17, fontWeight: "700", color: "#49352D" }}>{item.brand}</Text>
                <Text style={{ fontSize: 14, color: "#927B70", marginTop: 3 }}>{item.name}</Text>

                {/* รายละเอียดจำนวน */}
                <View style={{ marginTop: 16, gap: 10 }}>
                  {[
                    { label: "ต้องใช้", value: item.required },
                    { label: "มีเหลือ", value: item.stock },
                    { label: "ขาด", value: item.shortage },
                  ].map((row) => (
                    <View
                      key={row.label}
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ color: "#927B70", fontSize: 14 }}>{row.label}</Text>
                      <Text style={{ color: "#49352D", fontSize: 14, fontWeight: "600" }}>{row.value} ซอง</Text>
                    </View>
                  ))}
                </View>

                {/* จำนวนที่ต้องซื้อ */}
                <View
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: "#F0E3DC",
                    marginTop: 16,
                    paddingTop: 14,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: "700", color: "#49352D" }}>ต้องซื้อ</Text>
                    <Text style={{ fontSize: 12, color: "#927B70", marginTop: 3 }}>{item.purchase} ซอง</Text>
                  </View>

                  <Text style={{ fontSize: 25, fontWeight: "800", color: "#B36B4D" }}>{item.purchase / 12} โหล</Text>
                </View>
              </View>
            ))}

            <Text style={unitStyle}>* ระบบปัดยอดซื้อขึ้นเป็นจำนวนเต็มของ 12 ซองเสมอ</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const cardStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 16,
  marginBottom: 12,
  flexDirection: "row" as const,
  alignItems: "center" as const,
  justifyContent: "space-between" as const,
  gap: 12,
};

const labelStyle = {
  color: "#927B70",
  fontSize: 14,
};

const inputStyle = {
  backgroundColor: "#FFF9F5",
  borderWidth: 1,
  borderColor: "#EADBD2",
  borderRadius: 10,
  padding: 10,
  color: "#49352D",
  fontSize: 16,
};

const foodNameStyle = {
  fontSize: 16,
  fontWeight: "700" as const,
  color: "#49352D",
};

const unitStyle = {
  fontSize: 12,
  color: "#927B70",
  textAlign: "right" as const,
  marginTop: 4,
};

const sectionTitleStyle = {
  fontSize: 18,
  fontWeight: "700" as const,
  color: "#49352D",
  marginTop: 16,
  marginBottom: 12,
};

const summaryRowStyle = {
  flexDirection: "row" as const,
  justifyContent: "space-between" as const,
  marginTop: 8,
};

const valueStyle = {
  color: "#49352D",
  fontWeight: "600" as const,
};

const buttonStyle = {
  backgroundColor: "#B77B61",
  padding: 12,
  borderRadius: 10,
  marginTop: 12,
};

const buttonTextStyle = {
  color: "#FFFFFF",
  textAlign: "center" as const,
  fontWeight: "700" as const,
};
