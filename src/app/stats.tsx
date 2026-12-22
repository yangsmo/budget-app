import { CATEGORIES, CATEGORY_COLORS, type Expense, loadExpenses } from "@/lib/expenses";
import { COLORS } from "@/lib/theme";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";
function toMonth(d: Date) {
    const month = String(d.getMonth() + 1).padStart(2, "0");
    return `${d.getFullYear()}-${month}`;
}

export default function Stats() {
    const [expenses, setExpenses] = useState<Expense[]>([]);

    useFocusEffect(
        useCallback(() => {
            setExpenses(loadExpenses());
        }, [])
    );

        const [month, setMonth] = useState(toMonth(new Date()));

    function moveMonth(diff: number) {
        const [year, m] = month.split("-").map(Number);
        setMonth(toMonth(new Date(year, m - 1 + diff, 1)));
    }

    const monthExpenses = expenses.filter((e) => e.date.startsWith(month));
    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = CATEGORIES.map((category) => {
    const sum = monthExpenses
      .filter((e) => e.category === category)
      .reduce((acc, e) => acc + e.amount, 0);
    const percent = total === 0 ? 0 : Math.round((sum / total) * 100);
    return { category, sum, percent };
  })
    .filter((c) => c.sum > 0)
    .sort((a, b) => b.sum - a.sum);
    
  const pieData = byCategory.map((c) => ({
    value: c.sum,
    color: CATEGORY_COLORS[c.category],
  }));

    return (
                        <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
            <View style={styles.monthRow}>
                <Pressable onPress={() => moveMonth(-1)}>
                    <Text style={styles.arrow}>◀</Text>
                </Pressable>
                <Text style={styles.month}>{month}</Text>
                <Pressable onPress={() => moveMonth(1)}>
                    <Text style={styles.arrow}>▶</Text>
                </Pressable>
            </View>
            <Text style={styles.label}>총지출</Text>
            <Text style={styles.total}>{total.toLocaleString()}원</Text>
            <Text style={styles.count}>{monthExpenses.length}건</Text>
            {total === 0 && <Text style={styles.empty}>이 달에는 지출이 없어요</Text>}
            {total > 0 && (
                <View style={styles.card}>
                    <PieChart data={pieData} donut radius={100} innerRadius={60} />
                    {byCategory.map((c) => (
                        <View key={c.category} style={styles.row}>
                            <View style={[styles.dot, { backgroundColor: CATEGORY_COLORS[c.category] }]} />
                            <Text style={styles.rowText}>
                                {c.category} {c.percent}%
                            </Text>
                            <Text style={styles.rowAmount}>{c.sum.toLocaleString()}원</Text>
                        </View>
                    ))}
                </View>
            )}
                </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { backgroundColor: COLORS.background },
    container: { padding: 16, alignItems: "center", gap: 8 },
    monthRow: { flexDirection: "row", alignItems: "center", gap: 24 },
    arrow: { fontSize: 22, color: COLORS.primary, padding: 8 },
    month: { fontSize: 18, fontWeight: "bold", color: COLORS.text },
    label: { fontSize: 14, color: COLORS.muted, marginTop: 8 },
    total: { fontSize: 36, fontWeight: "bold", color: COLORS.primary },
    count: { fontSize: 14, color: COLORS.muted },
    empty: { fontSize: 16, color: COLORS.muted, marginTop: 40 },
    card: {
        alignSelf: "stretch",
        alignItems: "center",
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 16,
        marginTop: 8,
    },
    row: { flexDirection: "row", alignItems: "center", alignSelf: "stretch", paddingVertical: 12 },
    dot: { width: 12, height: 12, borderRadius: 6, marginRight: 10 },
    rowText: { fontSize: 16, flex: 1, color: COLORS.text },
    rowAmount: { fontSize: 16, fontWeight: "bold", color: COLORS.text },
});