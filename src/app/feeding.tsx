
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { getDailyFeedingPlan } from '@/database/feedingQueries';
import { useDailyFeeding } from '@/hooks/useDailyFeeding';

type DailyFeedingPlan = Awaited<
    ReturnType<typeof getDailyFeedingPlan>
>;

export default function FeedingScreen() {
    const db = useSQLiteContext();

    const [selectedDate] = useState(new Date());
    const [plan, setPlan] = useState<DailyFeedingPlan | null>(null);
    const [planError, setPlanError] = useState<string | null>(null);

    const [actualInputs, setActualInputs] = useState<
        Record<string, string>
    >({});

    const [savingItems, setSavingItems] = useState<
        Record<string, boolean>
    >({});

    const saveTimers = useRef<
        Record<string, ReturnType<typeof setTimeout>>
    >({});

    const date = [
        selectedDate.getFullYear(),
        String(selectedDate.getMonth() + 1).padStart(2, '0'),
        String(selectedDate.getDate()).padStart(2, '0'),
    ].join('-');

    const {
        records,
        loading,
        saveActual,
        getProgress,
    } = useDailyFeeding(date);

    // Load feeding plan
    useEffect(() => {
        let isActive = true;

        async function loadPlan() {
            try {
                const result = await getDailyFeedingPlan(
                    db,
                    selectedDate
                );

                if (isActive) {
                    setPlan(result);
                    setPlanError(null);
                }
            } catch (error) {
                if (isActive) {
                    setPlanError(
                        error instanceof Error
                            ? error.message
                            : 'Something went wrong.'
                    );
                }
            }
        }

        loadPlan();

        return () => {
            isActive = false;
        };
    }, [db, selectedDate]);

    // Load saved actual amounts
    useEffect(() => {
        const inputs: Record<string, string> = {};

        records.forEach((record) => {
            inputs[record.daily_feeding_item_id] =
                record.actual_quantity === null
                    ? ''
                    : String(record.actual_quantity);
        });

        setActualInputs(inputs);
    }, [records]);

    // Auto-save actual amount
    const handleActualChange = (
        itemId: string,
        value: string
    ) => {
        setActualInputs((previous) => ({
            ...previous,
            [itemId]: value,
        }));

        if (saveTimers.current[itemId]) {
            clearTimeout(saveTimers.current[itemId]);
        }

        saveTimers.current[itemId] = setTimeout(async () => {
            const trimmedValue = value.trim();

            const actualQuantity =
                trimmedValue === '' ? null : Number(trimmedValue);

            if (
                actualQuantity !== null &&
                (!Number.isFinite(actualQuantity) || actualQuantity < 0)
            ) {
                return;
            }

            setSavingItems((previous) => ({
                ...previous,
                [itemId]: true,
            }));

            try {
                await saveActual(itemId, actualQuantity);
                setPlanError(null);
            } catch (error) {
                setPlanError(
                    error instanceof Error
                        ? error.message
                        : 'Could not save actual amount.'
                );
            } finally {
                setSavingItems((previous) => ({
                    ...previous,
                    [itemId]: false,
                }));
            }
        }, 800);
    };

    // Clear pending timers when leaving the screen
    useEffect(() => {
        return () => {
            Object.values(saveTimers.current).forEach(clearTimeout);
        };
    }, []);

    const meals = [
        { key: 'MORNING' as const, title: '🌅 Morning' },
        { key: 'EVENING' as const, title: '🌙 Dinner' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Daily Feeding 🐾</Text>

                <Text style={styles.date}>{date}</Text>

                {planError && (
                    <Text style={styles.error}>{planError}</Text>
                )}

                {loading || !plan ? (
                    <ActivityIndicator
                        size="large"
                        color="#B87556"
                    />
                ) : (
                    <>
                        {/* Shared wet food */}
                        {plan.dateInfo.dayType === 'WET_DAY' && (
                            <View style={styles.card}>
                                <Text style={styles.mealTitle}>
                                    🥫 Today's Wet Food
                                </Text>

                                <Text style={styles.note}>
                                    Shared food for all five cats
                                </Text>

                                {plan.wetFoods.map((food, index) => (
                                    <Text key={index} style={styles.foodRow}>
                                        • {food.food_name}: {food.quantity} {food.unit}
                                    </Text>
                                ))}
                            </View>
                        )}

                        {/* Morning and evening */}
                        {meals.map((meal) => {
                            const progress = getProgress(meal.key);

                            return (
                                <View key={meal.key} style={styles.card}>
                                    <Text style={styles.mealTitle}>
                                        {meal.title}
                                    </Text>

                                    <Text style={styles.progress}>
                                        {progress.completed} / {progress.total} cats recorded
                                    </Text>

                                    {records
                                        .filter((record) => record.meal === meal.key)
                                        .map((record) => {
                                            const itemId =
                                                record.daily_feeding_item_id;

                                            const inputValue =
                                                actualInputs[itemId] ?? '';

                                            const actualValue =
                                                inputValue.trim() === ''
                                                    ? null
                                                    : Number(inputValue);

                                            const validActual =
                                                actualValue !== null &&
                                                Number.isFinite(actualValue) &&
                                                actualValue >= 0;

                                            const difference = validActual
                                                ? actualValue - record.planned_quantity
                                                : null;

                                            const isSaved =
                                                record.actual_quantity !== null;

                                            return (
                                                <View
                                                    key={itemId}
                                                    style={styles.catCard}
                                                >
                                                    {/* Cat name */}
                                                    <View style={styles.catHeader}>
                                                        <View>
                                                            <Text style={styles.catName}>
                                                                {isSaved ? '✓' : '○'}{' '}
                                                                {record.cat_name}
                                                            </Text>

                                                            <Text style={styles.foodName}>
                                                                {record.food_name}
                                                            </Text>
                                                        </View>

                                                        <Text style={styles.saveStatus}>
                                                            {savingItems[itemId]
                                                                ? 'Saving...'
                                                                : isSaved
                                                                    ? 'Recorded'
                                                                    : 'Not recorded'}
                                                        </Text>
                                                    </View>

                                                    {/* Expected and actual */}
                                                    <View style={styles.amountRow}>
                                                        <View style={styles.amountColumn}>
                                                            <Text style={styles.label}>
                                                                Expected
                                                            </Text>

                                                            <Text style={styles.expected}>
                                                                {record.planned_quantity} g
                                                            </Text>
                                                        </View>

                                                        <View style={styles.amountColumn}>
                                                            <Text style={styles.label}>
                                                                Actual eaten (g)
                                                            </Text>

                                                            <TextInput
                                                                style={styles.input}
                                                                value={inputValue}
                                                                onChangeText={(value) =>
                                                                    handleActualChange(itemId, value)
                                                                }
                                                                keyboardType="decimal-pad"
                                                                placeholder="Enter grams"
                                                                placeholderTextColor="#B9A69B"
                                                            />
                                                        </View>
                                                    </View>

                                                    {/* Difference */}
                                                    <View style={styles.bottomRow}>
                                                        <Text style={styles.difference}>
                                                            Difference:{' '}
                                                            {difference === null
                                                                ? '—'
                                                                : `${difference > 0 ? '+' : ''}${Number(difference.toFixed(2))} g`}
                                                        </Text>
                                                    </View>
                                                </View>
                                            );
                                        })}
                                </View>
                            );
                        })}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF9F5',
    },
    content: {
        padding: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#594438',
    },
    date: {
        fontSize: 14,
        color: '#A58B7C',
        marginTop: 6,
        marginBottom: 20,
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F0E5DD',
    },
    mealTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#80513D',
    },
    progress: {
        fontSize: 13,
        color: '#A58B7C',
        marginTop: 6,
        marginBottom: 14,
    },
    note: {
        fontSize: 12,
        color: '#A58B7C',
        marginTop: 6,
        marginBottom: 10,
    },
    foodRow: {
        fontSize: 14,
        color: '#594438',
        paddingVertical: 4,
    },
    catCard: {
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#F5EDE7',
    },
    catHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    catName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#594438',
    },
    foodName: {
        fontSize: 12,
        color: '#A58B7C',
        marginTop: 4,
    },
    saveStatus: {
        fontSize: 11,
        color: '#A58B7C',
    },
    amountRow: {
        flexDirection: 'row',
        gap: 20,
    },
    amountColumn: {
        flex: 1,
    },
    label: {
        fontSize: 12,
        color: '#A58B7C',
        marginBottom: 6,
    },
    expected: {
        fontSize: 18,
        fontWeight: '700',
        color: '#80513D',
        paddingVertical: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E8D8CD',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        fontSize: 17,
        color: '#594438',
        backgroundColor: '#FFFCFA',
    },
    bottomRow: {
        marginTop: 12,
    },
    difference: {
        fontSize: 13,
        fontWeight: '600',
        color: '#80513D',
    },
    error: {
        color: '#D04444',
        marginBottom: 12,
    },
});
