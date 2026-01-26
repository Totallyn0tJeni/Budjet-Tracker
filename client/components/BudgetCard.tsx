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
import { Spacing, BorderRadius, Shadows, BudgetColors } from "@/constants/theme";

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

  const progressColor = isOverBudget ? BudgetColors.errorDark : categoryInfo.color;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault, borderColor: BudgetColors.border },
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
            { backgroundColor: progressColor + "30" },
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
        style={[styles.progressTrack, { backgroundColor: BudgetColors.border }]}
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
          style={[styles.warning, { color: BudgetColors.errorDark }]}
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
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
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
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
  },
  percentage: {
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  warning: {
    marginTop: Spacing.sm,
    fontWeight: "600",
  },
});
