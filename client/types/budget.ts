export type TransactionType = "income" | "expense";

export type CategoryType =
  | "food"
  | "transport"
  | "shopping"
  | "entertainment"
  | "bills"
  | "health"
  | "education"
  | "other";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: CategoryType;
  description: string;
  date: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  category: CategoryType;
  limit: number;
  spent: number;
  createdAt: string;
}

export interface CategoryInfo {
  id: CategoryType;
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: "food", name: "Food", icon: "coffee", color: "#FFB8D0" },
  { id: "transport", name: "Transport", icon: "truck", color: "#D4E5FF" },
  { id: "shopping", name: "Shopping", icon: "shopping-bag", color: "#FFE5B8" },
  { id: "entertainment", name: "Fun", icon: "film", color: "#D4FFE5" },
  { id: "bills", name: "Bills", icon: "file-text", color: "#FFD4B8" },
  { id: "health", name: "Health", icon: "heart", color: "#E5D4FF" },
  { id: "education", name: "Learning", icon: "book", color: "#D4F5FF" },
  { id: "other", name: "Other", icon: "more-horizontal", color: "#E8E0E8" },
];

export function getCategoryInfo(categoryId: CategoryType): CategoryInfo {
  return (
    CATEGORIES.find((c) => c.id === categoryId) || {
      id: "other",
      name: "Other",
      icon: "more-horizontal",
      color: "#E8E0E8",
    }
  );
}
