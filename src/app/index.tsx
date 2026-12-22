import Storage from "expo-sqlite/kv-store";
import { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CATEGORIES, CATEGORY_COLORS, type Expense, STORAGE_KEY, loadExpenses } from "@/lib/expenses";
import { COLORS } from "@/lib/theme";
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function isValidDate(text: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return d.getMonth() === month - 1 && d.getDate() === day;
}
export default function Index() {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [memo, setMemo] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses);
  const [editingId, setEditingId] = useState<string | null>(null);
  function handleSave() {
    const value = Number(amount);
    if (!Number.isInteger(value) || value <= 0) {
      Alert.alert("금액을 확인해 주세요", "0보다 큰 숫자만 입력할 수 있어요.");
      return;
    }
    if (!isValidDate(date)) {
      Alert.alert("날짜를 확인해 주세요", "2026-12-25처럼 입력해 주세요.");
      return;
    }
    const newExpense: Expense = {
            id: editingId ?? Date.now().toString(),
      amount: value,
      date: date,
      category: category,
      memo: memo,
    };

        const next = editingId
      ? expenses.map((e) => (e.id === editingId ? newExpense : e))
      : [newExpense, ...expenses];
    next.sort((a, b) => b.date.localeCompare(a.date));
    setExpenses(next);
    Storage.setItemSync(STORAGE_KEY, JSON.stringify(next));
    setAmount("");
    setMemo("");
    setEditingId(null);
  }
    function handleEdit(item: Expense) {
    setEditingId(item.id);
    setAmount(String(item.amount));
    setDate(item.date);
    setCategory(item.category);
    setMemo(item.memo);
  }
  function handleDelete(id: string) {
    Alert.alert("삭제할까요?", "이 기록은 되돌릴 수 없어요.", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: () => {
          const next = expenses.filter((e) => e.id !== id);
          setExpenses(next);
          Storage.setItemSync(STORAGE_KEY, JSON.stringify(next));
                    if (editingId === id) {
            setEditingId(null);
          }
        },
      },
    ]);
  }
  return (
    <View style={styles.container}>
           <View style={styles.twoColumns}>
        <View style={styles.column}>
          <Text style={styles.label}>금액</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            placeholder="예: 12000"
          />
        </View>
        <View style={styles.column}>
          <Text style={styles.label}>날짜</Text>
          <TextInput style={styles.input} value={date} onChangeText={setDate} />
        </View>
      </View>

      <Text style={styles.label}>카테고리</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategory(c)}
            style={[styles.chip, category === c && styles.chipSelected]}
          >
            <Text style={category === c && styles.chipTextSelected}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>메모</Text>
      <TextInput
        style={styles.input}
        value={memo}
        onChangeText={setMemo}
        placeholder="예: 점심"
      />

      <Pressable style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>{editingId ? "수정 완료" : "저장"}</Text>
      </Pressable>

      <FlatList
        style={styles.list}
        data={expenses}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>아직 기록이 없어요</Text>}
                renderItem={({ item }) => (
                    <Pressable style={styles.row} onPress={() => handleEdit(item)} onLongPress={() => handleDelete(item.id)}>
                        <View style={[styles.dot, { backgroundColor: CATEGORY_COLORS[item.category] }]} />
            <View style={styles.rowInfo}>
              <Text style={styles.rowTitle}>
                {item.category} · {item.memo}
              </Text>
              <Text style={styles.rowDate}>{item.date}</Text>
            </View>
            <Text style={styles.rowAmount}>{item.amount.toLocaleString()}원</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8, backgroundColor: COLORS.background },
  twoColumns: { flexDirection: "row", gap: 12 },
  column: { flex: 1, gap: 8 },
  label: { fontSize: 14, fontWeight: "bold", color: COLORS.muted, marginTop: 4 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTextSelected: { color: "white", fontWeight: "bold" },
  button: { backgroundColor: COLORS.primary, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 8 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  list: { marginTop: 8 },
  empty: { textAlign: "center", color: COLORS.muted, marginTop: 24 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: 16, color: COLORS.text },
  rowDate: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  rowAmount: { fontSize: 16, fontWeight: "bold", color: COLORS.text },
});