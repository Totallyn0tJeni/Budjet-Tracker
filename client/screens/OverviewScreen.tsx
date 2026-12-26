import React, { useCallback, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { SummaryCard } from "@/components/SummaryCard";
import { MonthlyChart } from "@/components/MonthlyChart";
import { TransactionItem } from "@/components/TransactionItem";
import { EmptyState } from "@/components/EmptyState";
import { FAB } from "@/components/FAB";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";
import { getTransactions } from "@/lib/storage";
import { getMonthlyTotals } from "@/lib/monthly";
import { Transaction, getCategoryInfo, CategoryType } from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function OverviewScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Error loading transactions:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const currentMonth = new Date().toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const thisMonthTransactions = transactions.filter((t) => {
    const transactionDate = new Date(t.date);
    const now = new Date();
    return (
      transactionDate.getMonth() === now.getMonth() &&
      transactionDate.getFullYear() === now.getFullYear()
    );
  });

  const income = thisMonthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = thisMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const recentTransactions = thisMonthTransactions.slice(0, 5);

  const monthlyTotals = getMonthlyTotals(transactions, 6);

  const categoryTotals = thisMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce(
      (acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

  const topCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const handleAddTransaction = () => {
    navigation.navigate("AddTransaction");
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight },
        ]}
      />
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ScrollView
          contentContainerStyle={[
            styles.emptyContainer,
            {
              paddingTop: headerHeight + Spacing.xl,
              paddingBottom: tabBarHeight + 100,
            },
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BudgetColors.primary} />
          }
        >
          <EmptyState
            image={require("../../assets/images/empty-overview.png")}
            title="Start tracking!"
            subtitle="Add your first transaction to see your budget overview"
          />
        </ScrollView>
        <FAB onPress={handleAddTransaction} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + 100,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BudgetColors.primary} />
        }
      >
        <ThemedText
          type="small"
          style={[styles.monthLabel, { color: theme.textSecondary }]}
        >
          {currentMonth}
        </ThemedText>

        <SummaryCard income={income} expenses={expenses} />

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Last 6 Months
          </ThemedText>
          <MonthlyChart months={monthlyTotals} />
        </View>

        {topCategories.length > 0 ? (
          <View style={styles.section}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Top Categories
            </ThemedText>
            <View style={styles.categoriesRow}>
              {topCategories.map(([category, amount]) => {
                const info = getCategoryInfo(category as CategoryType);
                return (
                  <View
                    key={category}
                    style={[
                      styles.categoryCard,
                      { backgroundColor: info.color + "30", borderColor: info.color + "50" },
                    ]}
                  >
                    <View
                      style={[
                        styles.categoryIcon,
                        { backgroundColor: info.color + "60" },
                      ]}
                    >
                      <Feather
                        name={info.icon as any}
                        size={18}
                        color="#FFFFFF"
                      />
                    </View>
                    <ThemedText type="small" style={styles.categoryName}>
                      {info.name}
                    </ThemedText>
                    <ThemedText type="body" style={styles.categoryAmount}>
                      ${amount.toFixed(0)}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {recentTransactions.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Recent
              </ThemedText>
              <Pressable
                onPress={() => navigation.navigate("Main", { screen: "TransactionsTab" } as any)}
              >
                <ThemedText type="link" style={{ color: BudgetColors.primary }}>See All</ThemedText>
              </Pressable>
            </View>
            {recentTransactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
          </View>
        ) : null}
      </ScrollView>
      <FAB onPress={handleAddTransaction} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  monthLabel: {
    textAlign: "center",
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    fontWeight: "600",
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  categoriesRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  categoryCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    borderWidth: 1,
  },
  categoryIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  categoryName: {
    fontSize: 11,
    textAlign: "center",
    marginBottom: 2,
    fontWeight: "500",
  },
  categoryAmount: {
    fontWeight: "700",
  },
});
