import Storage from "expo-sqlite/kv-store";
import { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const CATEGORIES = ["식비", "교통", "쇼핑", "주거", "기타"];

type Expense = {
  id: string;
  amount: number;
  date: string;
  category: string;
  memo: string;
};
const STORAGE_KEY = "expenses";

function loadExpenses(): Expense[] {
  const saved = Storage.getItemSync(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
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
        },
      },
    ]);
  }
  return (
    <View style={styles.container}>
      <Text style={styles.label}>금액</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="number-pad"
        placeholder="예: 12000"
      />

      <Text style={styles.label}>날짜</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} />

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
            <View>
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
  container: { flex: 1, padding: 20, gap: 8 },
  label: { fontSize: 16, fontWeight: "bold", marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: "#ccc", borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  chipSelected: { backgroundColor: "#2e7d32", borderColor: "#2e7d32" },
  chipTextSelected: { color: "white" },
  button: { backgroundColor: "#2e7d32", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 16 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  list: { marginTop: 16 },
  empty: { textAlign: "center", color: "#888", marginTop: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  rowTitle: { fontSize: 16 },
  rowDate: { fontSize: 13, color: "#888", marginTop: 2 },
  rowAmount: { fontSize: 16, fontWeight: "bold" },
});