import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Transaction, getCategoryInfo } from "@/types/budget";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TransactionItem({
  transaction,
  onPress,
}: TransactionItemProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const categoryInfo = getCategoryInfo(transaction.category);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const formattedAmount =
    transaction.type === "income"
      ? `+$${transaction.amount.toFixed(2)}`
      : `-$${transaction.amount.toFixed(2)}`;

  const amountColor =
    transaction.type === "income" ? BudgetColors.successDark : BudgetColors.errorDark;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault, borderColor: BudgetColors.border },
        animatedStyle,
      ]}
    >
      <CategoryIcon category={transaction.category} size={46} />
      <View style={styles.content}>
        <ThemedText type="body" style={styles.description} numberOfLines={1}>
          {transaction.description || categoryInfo.name}
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.category, { color: theme.textSecondary }]}
        >
          {categoryInfo.name}
        </ThemedText>
      </View>
      <ThemedText type="body" style={[styles.amount, { color: amountColor }]}>
        {formattedAmount}
      </ThemedText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  content: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  description: {
    fontWeight: "500",
  },
  category: {
    marginTop: 2,
  },
  amount: {
    fontWeight: "700",
    fontSize: 17,
  },
});
