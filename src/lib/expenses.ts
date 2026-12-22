import Storage from "expo-sqlite/kv-store";

export const CATEGORIES = ["식비", "교통", "쇼핑", "주거", "기타"];

export const CATEGORY_COLORS: Record<string, string> = {
  식비: "#e67e22",
  교통: "#2980b9",
  쇼핑: "#8e44ad",
  주거: "#27ae60",
  기타: "#7f8c8d",
};
export type Expense = {
  id: string;
  amount: number;
  date: string;
  category: string;
  memo: string;
};

export const STORAGE_KEY = "expenses";

export function loadExpenses(): Expense[] {
  const saved = Storage.getItemSync(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}