import React from "react";
import { View, StyleSheet } from "react-native";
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
    <View
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
      ]}
    >
      <ThemedText
        type="small"
        style={[styles.label, { color: theme.textSecondary }]}
      >
        This Month
      </ThemedText>
      <ThemedText
        type="h2"
        style={[
          styles.balance,
          { color: balance >= 0 ? theme.success : theme.error },
        ]}
      >
        ${Math.abs(balance).toFixed(2)}
      </ThemedText>
      <ThemedText
        type="small"
        style={[styles.balanceLabel, { color: theme.textSecondary }]}
      >
        {balance >= 0 ? "You saved" : "Overspent"}
      </ThemedText>

      <View style={styles.barContainer}>
        <View
          style={[styles.barTrack, { backgroundColor: theme.error + "30" }]}
        >
          <View
            style={[
              styles.barFill,
              {
                width: `${incomePercentage}%`,
                backgroundColor: theme.success,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <View style={styles.statRow}>
            <View
              style={[styles.dot, { backgroundColor: theme.success }]}
            />
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary }}
            >
              Income
            </ThemedText>
          </View>
          <ThemedText type="body" style={[styles.statValue, { color: theme.success }]}>
            +${income.toFixed(2)}
          </ThemedText>
        </View>
        <View style={styles.stat}>
          <View style={styles.statRow}>
            <View style={[styles.dot, { backgroundColor: theme.error }]} />
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary }}
            >
              Expenses
            </ThemedText>
          </View>
          <ThemedText type="body" style={[styles.statValue, { color: theme.error }]}>
            -${expenses.toFixed(2)}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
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
