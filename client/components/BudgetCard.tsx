import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Budget, getCategoryInfo } from "@/types/budget";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface BudgetCardProps {
  budget: Budget;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function BudgetCard({ budget, onPress }: BudgetCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const categoryInfo = getCategoryInfo(budget.category);

  const progress = Math.min(budget.spent / budget.limit, 1);
  const percentage = Math.round(progress * 100);
  const isOverBudget = budget.spent > budget.limit;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const progressColor = isOverBudget ? theme.error : categoryInfo.color;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <CategoryIcon category={budget.category} size={48} />
        <View style={styles.headerContent}>
          <ThemedText type="body" style={styles.categoryName}>
            {categoryInfo.name}
          </ThemedText>
          <ThemedText
            type="small"
            style={[styles.amounts, { color: theme.textSecondary }]}
          >
            ${budget.spent.toFixed(2)} / ${budget.limit.toFixed(2)}
          </ThemedText>
        </View>
        <View
          style={[
            styles.percentageBadge,
            { backgroundColor: progressColor + "20" },
          ]}
        >
          <ThemedText
            type="small"
            style={[styles.percentage, { color: progressColor }]}
          >
            {percentage}%
          </ThemedText>
        </View>
      </View>

      <View
        style={[styles.progressTrack, { backgroundColor: theme.border }]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(percentage, 100)}%`,
              backgroundColor: progressColor,
            },
          ]}
        />
      </View>

      {isOverBudget ? (
        <ThemedText
          type="small"
          style={[styles.warning, { color: theme.error }]}
        >
          Over budget by ${(budget.spent - budget.limit).toFixed(2)}
        </ThemedText>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  categoryName: {
    fontWeight: "600",
  },
  amounts: {
    marginTop: 2,
  },
  percentageBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  percentage: {
    fontWeight: "600",
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  warning: {
    marginTop: Spacing.sm,
    fontWeight: "500",
  },
});
