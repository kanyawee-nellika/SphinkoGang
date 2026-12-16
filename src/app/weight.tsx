import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from "react-native";

import { addWeight, deleteWeight, getCatsWeights, type CatWeights } from "@/database/weightQueries";
import { styles } from "@/styles/weight.styles";
import { formatDate } from "@/utils/date";

function diffText(diff: number | null) {
    if (diff === null) return "";
    if (diff === 0) return "±0 kg";
    return `${diff > 0 ? "+" : ""}${diff} kg`;
}

function diffColor(diff: number | null) {
  if (diff === null || diff === 0) return "#A58B7C"; // no change / first entry
  return diff > 0 ? "#3B9B5A" : "#D04444"; // gained = green, lost = red
}

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    // Reject impossible dates (e.g. 2026-02-31) and future dates
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date <= new Date();
}

function daysAgo(n: number) {
    const date = new Date();
    date.setDate(date.getDate() - n);
    return formatDate(date);
}

export default function WeightScreen() {
    const [data, setData] = useState<CatWeights[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [catId, setCatId] = useState<string | null>(null);
    const [weight, setWeight] = useState("");
    const [saving, setSaving] = useState(false);
    const [date, setDate] = useState(formatDate(new Date()));

    const load = useCallback(async () => {
        try {
            setData(await getCatsWeights(10));
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load]),
    );

    const value = Number(weight);
    const validWeight = weight.trim() !== "" && Number.isFinite(value) && value > 0;
    const validDate = isValidDate(date);
    const canSave = catId !== null && validWeight && validDate && !saving;

    const handleSave = async () => {
        if (!catId || !validWeight) return;

        setSaving(true);

        try {
            await addWeight(catId, value, date);
            setWeight("");
            await load();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not save weight.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteWeight(id);
            await load();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not delete weight.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Weight ⚖️</Text>

                {error && <Text style={styles.error}>{error}</Text>}

                {/* Add weight */}
                <View style={styles.card}>
                    <Text style={styles.label}>Cat</Text>
                    <View style={styles.chips}>
                        {(data ?? []).map((cat) => (
                            <Pressable key={cat.cat_id} style={[styles.chip, catId === cat.cat_id && styles.chipSelected]} onPress={() => setCatId(cat.cat_id)}>
                                <Text style={[styles.chipText, catId === cat.cat_id && styles.chipTextSelected]}>{cat.cat_name}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <Text style={styles.label}>Date</Text>
                    <View style={styles.chips}>
                        <Pressable style={[styles.chip, date === daysAgo(0) && styles.chipSelected]} onPress={() => setDate(daysAgo(0))}>
                            <Text style={[styles.chipText, date === daysAgo(0) && styles.chipTextSelected]}>Today</Text>
                        </Pressable>
                    </View>

                    <TextInput
                        style={styles.input}
                        value={date}
                        onChangeText={setDate}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#B9A69B"
                        autoCapitalize="none"
                    />
                    {!validDate && <Text style={styles.error}>Use format YYYY-MM-DD (not a future date)</Text>}

                    <Text style={styles.label}>Weight (kg)</Text>
                    <TextInput
                        style={styles.input}
                        value={weight}
                        onChangeText={setWeight}
                        keyboardType="decimal-pad"
                        placeholder="e.g. 4.25"
                        placeholderTextColor="#B9A69B"
                    />

                    <Pressable style={[styles.saveButton, !canSave && styles.saveButtonDisabled]} onPress={handleSave} disabled={!canSave}>
                        <Text style={styles.saveButtonText}>{saving ? "Saving..." : "Save weight"}</Text>
                    </Pressable>
                </View>

                {/* History per cat */}
                {!data ? (
                    <ActivityIndicator size="large" color="#B87556" />
                ) : (
                    data.map((cat) => (
                        <View key={cat.cat_id} style={styles.card}>
                            <View style={styles.catHeader}>
                                <Text style={styles.catName}>{cat.cat_name}</Text>
                                <Text style={styles.latest}>{cat.logs.length > 0 ? `${cat.logs[0].weight_kg} kg` : "–"}</Text>
                            </View>

                            {cat.logs.length === 0 ? (
                                <Text style={styles.empty}>No weight recorded yet</Text>
                            ) : (
                                cat.logs.map((log) => (
                                    <View key={log.id} style={styles.logRow}>
                                        <Text style={styles.logDate}>{log.weigh_date}</Text>
                                        <Text style={[styles.logWeight, { color: diffColor(log.diff) }]}>{log.weight_kg} kg</Text>
                                        <Text style={[styles.logDiff, { color: diffColor(log.diff) }]}>{diffText(log.diff)}</Text>
                                        <Pressable onPress={() => handleDelete(log.id)} hitSlop={8}>
                                            <Text style={styles.deleteText}>Delete</Text>
                                        </Pressable>
                                    </View>
                                ))
                            )}
                        </View>
                    ))
                )}

<Text style={styles.empty}>Change = compared with the previous weigh-in. 🟢 gained, 🔴 lost.</Text>
            </ScrollView>
        </SafeAreaView>
    );
}