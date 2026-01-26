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
  { id: "food", name: "Food & Dining", icon: "coffee", color: "#FFB3BA" },
  { id: "transport", name: "Transport", icon: "truck", color: "#BAE1FF" },
  { id: "shopping", name: "Shopping", icon: "shopping-bag", color: "#FFFFBA" },
  {
    id: "entertainment",
    name: "Entertainment",
    icon: "film",
    color: "#BAFFC9",
  },
  { id: "bills", name: "Bills", icon: "file-text", color: "#FFD6BA" },
  { id: "health", name: "Health", icon: "heart", color: "#E2BAFF" },
  { id: "education", name: "Education", icon: "book", color: "#BAF2FF" },
  { id: "other", name: "Other", icon: "more-horizontal", color: "#D4D4D4" },
];

export function getCategoryInfo(categoryId: CategoryType): CategoryInfo {
  return (
    CATEGORIES.find((c) => c.id === categoryId) || {
      id: "other",
      name: "Other",
      icon: "more-horizontal",
      color: "#D4D4D4",
    }
  );
}
