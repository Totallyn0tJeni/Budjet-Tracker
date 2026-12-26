import React, { useState } from "react";
import { View, StyleSheet, Pressable } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import {
  Spacing,
  BorderRadius,
  BudgetColors,
  Shadows,
} from "@/constants/theme";
import { MonthTotals, niceMax } from "@/lib/monthly";

interface MonthlyChartProps {
  months: MonthTotals[];
}

const CHART_HEIGHT = 140;

function money(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function shortMoney(value: number): string {
  if (value >= 1000) {
    const thousands = value / 1000;
    return `$${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
  }
  return `$${value.toFixed(0)}`;
}

/**
 * Income and spending side by side for each recent month.
 * Tap a month to see its totals under the chart.
 */
export function MonthlyChart({ months }: MonthlyChartProps) {
  const { theme } = useTheme();
  const [selected, setSelected] = useState(months.length - 1);

  const top = niceMax(
    Math.max(0, ...months.map((m) => Math.max(m.income, m.expenses))),
  );
  const current = months[Math.min(selected, months.length - 1)];
  const balance = current ? current.income - current.expenses : 0;

  const barHeight = (value: number) =>
    value > 0 ? Math.max(4, (value / top) * CHART_HEIGHT) : 0;

  return (
    <View
      style={[
        styles.card,
        Shadows.card,
        { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
      ]}
    >
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[styles.dot, { backgroundColor: BudgetColors.successDark }]}
          />
          <ThemedText
            type="small"
            style={[styles.caption, { color: theme.textSecondary }]}
          >
            Income
          </ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.dot, { backgroundColor: BudgetColors.errorDark }]}
          />
          <ThemedText
            type="small"
            style={[styles.caption, { color: theme.textSecondary }]}
          >
            Spending
          </ThemedText>
        </View>
        <ThemedText
          type="small"
          style={[styles.caption, styles.scale, { color: theme.textSecondary }]}
        >
          Top line {shortMoney(top)}
        </ThemedText>
      </View>

      <View style={[styles.plot, { borderBottomColor: theme.border }]}>
        <View
          style={[styles.topLine, { borderTopColor: theme.border }]}
          pointerEvents="none"
        />
        {months.map((month, index) => {
          const isSelected = index === selected;
          return (
            <Pressable
              key={month.key}
              style={styles.column}
              onPress={() => setSelected(index)}
              accessibilityRole="button"
              accessibilityLabel={`${month.longLabel}: income ${money(
                month.income,
              )}, spending ${money(month.expenses)}`}
            >
              <View
                style={[
                  styles.columnBackground,
                  isSelected && { backgroundColor: theme.backgroundSecondary },
                ]}
              >
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight(month.income),
                      backgroundColor: BudgetColors.successDark,
                      opacity: isSelected ? 1 : 0.55,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight(month.expenses),
                      backgroundColor: BudgetColors.errorDark,
                      opacity: isSelected ? 1 : 0.55,
                    },
                  ]}
                />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.labels}>
        {months.map((month, index) => (
          <ThemedText
            key={month.key}
            type="small"
            style={[
              styles.caption,
              styles.monthLabel,
              {
                color:
                  index === selected
                    ? BudgetColors.primary
                    : theme.textSecondary,
                fontWeight: index === selected ? "700" : "400",
              },
            ]}
          >
            {month.label}
          </ThemedText>
        ))}
      </View>

      {current ? (
        <View style={[styles.details, { borderTopColor: theme.border }]}>
          <ThemedText type="small" style={styles.detailsTitle}>
            {current.longLabel}
          </ThemedText>
          <View style={styles.detailsRow}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Income
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: BudgetColors.successDark, fontWeight: "600" }}
            >
              {money(current.income)}
            </ThemedText>
          </View>
          <View style={styles.detailsRow}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Spending
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: BudgetColors.errorDark, fontWeight: "600" }}
            >
              {money(current.expenses)}
            </ThemedText>
          </View>
          <View style={styles.detailsRow}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {balance >= 0 ? "Saved" : "Overspent"}
            </ThemedText>
            <ThemedText type="small" style={{ fontWeight: "700" }}>
              {money(Math.abs(balance))}
            </ThemedText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
  },
  scale: {
    marginLeft: "auto",
  },
  plot: {
    height: CHART_HEIGHT,
    flexDirection: "row",
    alignItems: "flex-end",
    borderBottomWidth: 1,
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  column: {
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
  },
  columnBackground: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 3,
    marginHorizontal: 3,
    borderTopLeftRadius: BorderRadius.xs,
    borderTopRightRadius: BorderRadius.xs,
  },
  bar: {
    width: 10,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  labels: {
    flexDirection: "row",
    marginTop: Spacing.xs,
  },
  monthLabel: {
    flex: 1,
    textAlign: "center",
  },
  details: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    gap: 2,
  },
  detailsTitle: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
