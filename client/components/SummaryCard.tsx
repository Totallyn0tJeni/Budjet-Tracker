import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, BudgetColors } from "@/constants/theme";

interface SummaryCardProps {
  income: number;
  expenses: number;
}

export function SummaryCard({ income, expenses }: SummaryCardProps) {
  const { theme } = useTheme();
  const balance = income - expenses;
  const total = income + expenses;
  const incomePercentage = total > 0 ? (income / total) * 100 : 50;

  return (
    <LinearGradient
      colors={[BudgetColors.primaryLight, BudgetColors.primarySoft]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, Shadows.card]}
    >
      <View style={styles.sparkle} />
      <View style={styles.sparkle2} />
      
      <ThemedText
        type="small"
        style={[styles.label, { color: BudgetColors.textSecondary }]}
      >
        This Month
      </ThemedText>
      <ThemedText
        type="h1"
        style={[
          styles.balance,
          { color: balance >= 0 ? BudgetColors.successDark : BudgetColors.errorDark },
        ]}
      >
        ${Math.abs(balance).toFixed(2)}
      </ThemedText>
      <ThemedText
        type="small"
        style={[styles.balanceLabel, { color: BudgetColors.textSecondary }]}
      >
        {balance >= 0 ? "You saved" : "Overspent"}
      </ThemedText>

      <View style={styles.barContainer}>
        <View
          style={[styles.barTrack, { backgroundColor: BudgetColors.error + "40" }]}
        >
          <View
            style={[
              styles.barFill,
              {
                width: `${incomePercentage}%`,
                backgroundColor: BudgetColors.successDark,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <View style={styles.statRow}>
            <View
              style={[styles.dot, { backgroundColor: BudgetColors.successDark }]}
            />
            <ThemedText
              type="small"
              style={{ color: BudgetColors.textSecondary }}
            >
              Income
            </ThemedText>
          </View>
          <ThemedText type="body" style={[styles.statValue, { color: BudgetColors.successDark }]}>
            +${income.toFixed(2)}
          </ThemedText>
        </View>
        <View style={styles.stat}>
          <View style={styles.statRow}>
            <View style={[styles.dot, { backgroundColor: BudgetColors.errorDark }]} />
            <ThemedText
              type="small"
              style={{ color: BudgetColors.textSecondary }}
            >
              Expenses
            </ThemedText>
          </View>
          <ThemedText type="body" style={[styles.statValue, { color: BudgetColors.errorDark }]}>
            -${expenses.toFixed(2)}
          </ThemedText>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
    overflow: "hidden",
  },
  sparkle: {
    position: "absolute",
    top: 20,
    right: 30,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    opacity: 0.6,
  },
  sparkle2: {
    position: "absolute",
    top: 40,
    right: 60,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#FFFFFF",
    opacity: 0.4,
  },
  label: {
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  balance: {
    textAlign: "center",
    fontWeight: "700",
  },
  balanceLabel: {
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  barContainer: {
    marginBottom: Spacing.lg,
  },
  barTrack: {
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 6,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    flex: 1,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  statValue: {
    fontWeight: "600",
  },
});
