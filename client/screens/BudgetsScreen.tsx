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
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { BudgetCard } from "@/components/BudgetCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";
import { getBudgets, getTransactions } from "@/lib/storage";
import { Budget, Transaction } from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function BudgetsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [budgetsData, transactionsData] = await Promise.all([
        getBudgets(),
        getTransactions(),
      ]);

      const now = new Date();
      const thisMonthTransactions = transactionsData.filter((t: Transaction) => {
        const date = new Date(t.date);
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear() &&
          t.type === "expense"
        );
      });

      const updatedBudgets = budgetsData.map((budget: Budget) => {
        const spent = thisMonthTransactions
          .filter((t: Transaction) => t.category === budget.category)
          .reduce((sum: number, t: Transaction) => sum + t.amount, 0);
        return { ...budget, spent };
      });

      setBudgets(updatedBudgets);
    } catch (error) {
      console.error("Error loading budgets:", error);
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

  const handleAddBudget = () => {
    navigation.navigate("AddBudget");
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const remaining = totalBudget - totalSpent;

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

  if (budgets.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ScrollView
          contentContainerStyle={[
            styles.emptyContainer,
            {
              paddingTop: headerHeight + Spacing.xl,
              paddingBottom: tabBarHeight + Spacing.xl,
            },
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BudgetColors.primary} />
          }
        >
          <EmptyState
            image={require("../../assets/images/empty-budgets.png")}
            title="Create your first budget"
            subtitle="Set spending limits to stay on track"
          />
          <Pressable style={styles.addButton} onPress={handleAddBudget}>
            <LinearGradient
              colors={[BudgetColors.primary, BudgetColors.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.addButtonGradient}
            >
              <Feather name="plus" size={20} color="#FFFFFF" />
              <ThemedText type="body" style={styles.addButtonText}>
                Add Budget
              </ThemedText>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BudgetColors.primary} />
        }
      >
        <LinearGradient
          colors={[BudgetColors.primaryLight, BudgetColors.primarySoft]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <ThemedText
            type="small"
            style={[styles.summaryLabel, { color: BudgetColors.textSecondary }]}
          >
            Budget Remaining
          </ThemedText>
          <ThemedText
            type="h1"
            style={[
              styles.summaryValue,
              { color: remaining >= 0 ? BudgetColors.successDark : BudgetColors.errorDark },
            ]}
          >
            ${Math.abs(remaining).toFixed(2)}
          </ThemedText>
          <ThemedText
            type="small"
            style={{ color: BudgetColors.textSecondary, textAlign: "center" }}
          >
            ${totalSpent.toFixed(2)} spent of ${totalBudget.toFixed(2)}
          </ThemedText>
        </LinearGradient>

        <View style={styles.header}>
          <ThemedText type="h4">Your Budgets</ThemedText>
          <Pressable onPress={handleAddBudget} style={[styles.addIconButton, { backgroundColor: BudgetColors.primaryLight }]}>
            <Feather name="plus" size={20} color={BudgetColors.primary} />
          </Pressable>
        </View>

        {budgets.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} />
        ))}
      </ScrollView>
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
    paddingHorizontal: Spacing.lg,
  },
  summaryCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  summaryLabel: {
    marginBottom: Spacing.xs,
  },
  summaryValue: {
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  addIconButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  addButton: {
    marginTop: Spacing.lg,
    alignSelf: "center",
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  addButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: Spacing.sm,
  },
});
