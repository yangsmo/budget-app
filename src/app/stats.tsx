import { CATEGORIES, CATEGORY_COLORS, type Expense, loadExpenses } from "@/lib/expenses";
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
                <ScrollView contentContainerStyle={styles.container}>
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
                     {total > 0 && <PieChart data={pieData} radius={110} />}   
      {byCategory.map((c) => (
        <View key={c.category} style={styles.row}>
                      <View style={[styles.dot, { backgroundColor: CATEGORY_COLORS[c.category] }]} />
          <Text style={styles.rowText}>
            {c.category} {c.percent}%
          </Text>
          <Text style={styles.rowAmount}>{c.sum.toLocaleString()}원</Text>
        </View>
      ))}
                </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, alignItems: "center", gap: 8 },
    monthRow: { flexDirection: "row", alignItems: "center", gap: 24, marginTop: 8 },
    arrow: { fontSize: 24, color: "#2e7d32", padding: 8 },
    month: { fontSize: 18, color: "#888" },
    label: { fontSize: 16, marginTop: 16 },
    total: { fontSize: 36, fontWeight: "bold", color: "#2e7d32" },
    count: { fontSize: 14, color: "#888" },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignSelf: "stretch",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
        rowText: { fontSize: 16, flex: 1 },
    dot: { width: 12, height: 12, borderRadius: 6, marginRight: 8, alignSelf: "center" },
    rowAmount: { fontSize: 16, fontWeight: "bold" },
});