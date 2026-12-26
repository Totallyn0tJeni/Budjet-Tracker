import AsyncStorage from "@react-native-async-storage/async-storage";
import { Transaction, Budget } from "@/types/budget";

const TRANSACTIONS_KEY = "@budget_transactions";
const BUDGETS_KEY = "@budget_budgets";

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting transactions:", error);
    return [];
  }
}

export async function saveTransaction(
  transaction: Transaction,
): Promise<void> {
  try {
    const transactions = await getTransactions();
    transactions.unshift(transaction);
    await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Error saving transaction:", error);
    throw error;
  }
}

/**
 * Saves many transactions at once, such as rows from a bank file, and keeps
 * the whole list in date order, newest first.
 */
export async function saveTransactions(
  newTransactions: Transaction[],
): Promise<void> {
  try {
    const transactions = await getTransactions();
    const merged = [...newTransactions, ...transactions];
    merged.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(merged));
  } catch (error) {
    console.error("Error saving transactions:", error);
    throw error;
  }
}

export async function deleteTransaction(id: string): Promise<void> {
  try {
    const transactions = await getTransactions();
    const filtered = transactions.filter((t) => t.id !== id);
    await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
}

export async function getBudgets(): Promise<Budget[]> {
  try {
    const data = await AsyncStorage.getItem(BUDGETS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting budgets:", error);
    return [];
  }
}

export async function saveBudget(budget: Budget): Promise<void> {
  try {
    const budgets = await getBudgets();
    const existingIndex = budgets.findIndex((b) => b.id === budget.id);
    if (existingIndex >= 0) {
      budgets[existingIndex] = budget;
    } else {
      budgets.push(budget);
    }
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  } catch (error) {
    console.error("Error saving budget:", error);
    throw error;
  }
}

export async function deleteBudget(id: string): Promise<void> {
  try {
    const budgets = await getBudgets();
    const filtered = budgets.filter((b) => b.id !== id);
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting budget:", error);
    throw error;
  }
}

export async function updateBudgetSpent(
  category: string,
  amount: number,
  isAddition: boolean,
): Promise<void> {
  try {
    const budgets = await getBudgets();
    const budget = budgets.find((b) => b.category === category);
    if (budget) {
      budget.spent = isAddition
        ? budget.spent + amount
        : Math.max(0, budget.spent - amount);
      await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
    }
  } catch (error) {
    console.error("Error updating budget spent:", error);
    throw error;
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
