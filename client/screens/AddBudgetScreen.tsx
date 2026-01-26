import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";
import { saveBudget, getBudgets, generateId } from "@/lib/storage";
import { CategoryType, CATEGORIES, Budget } from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AddBudgetScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const [limit, setLimit] = useState("");
  const [category, setCategory] = useState<CategoryType | null>(null);
  const [existingCategories, setExistingCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadExistingBudgets();
  }, []);

  const loadExistingBudgets = async () => {
    const budgets = await getBudgets();
    setExistingCategories(budgets.map((b) => b.category));
  };

  const availableCategories = CATEGORIES.filter(
    (c) => !existingCategories.includes(c.id),
  );

  const handleSave = async () => {
    if (!limit || parseFloat(limit) <= 0 || !category) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setSaving(true);
    try {
      const budget: Budget = {
        id: generateId(),
        category,
        limit: parseFloat(limit),
        spent: 0,
        createdAt: new Date().toISOString(),
      };

      await saveBudget(budget);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      console.error("Error saving budget:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSaving(false);
    }
  };

  const isValid = limit && parseFloat(limit) > 0 && category;

  if (availableCategories.length === 0) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight },
        ]}
      >
        <View style={styles.emptyContainer}>
          <ThemedText type="h4" style={styles.emptyTitle}>
            All set!
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.emptySubtitle, { color: theme.textSecondary }]}
          >
            You've created budgets for all categories. Edit existing ones to adjust limits.
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.label, { color: theme.textSecondary }]}
        >
          Select Category
        </ThemedText>
        <View style={styles.categoriesGrid}>
          {availableCategories.map((cat) => (
            <Pressable
              key={cat.id}
              style={[
                styles.categoryButton,
                {
                  backgroundColor:
                    category === cat.id
                      ? cat.color + "50"
                      : theme.backgroundDefault,
                  borderColor: category === cat.id ? cat.color : BudgetColors.border,
                },
              ]}
              onPress={() => {
                setCategory(cat.id);
                Haptics.selectionAsync();
              }}
            >
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: cat.color + "70" },
                ]}
              >
                <Feather name={cat.icon as any} size={22} color="#FFFFFF" />
              </View>
              <ThemedText type="small" style={styles.categoryLabel} numberOfLines={1}>
                {cat.name}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.label, { color: theme.textSecondary }]}
        >
          Monthly Limit
        </ThemedText>
        <View
          style={[
            styles.inputContainer,
            { backgroundColor: BudgetColors.primarySoft, borderColor: BudgetColors.border },
          ]}
        >
          <ThemedText type="h3" style={[styles.dollarSign, { color: BudgetColors.primary }]}>
            $
          </ThemedText>
          <TextInput
            style={[styles.limitInput, { color: theme.text }]}
            value={limit}
            onChangeText={setLimit}
            placeholder="0.00"
            placeholderTextColor={theme.textSecondary}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <Pressable
        style={[styles.saveButton, { opacity: saving ? 0.7 : 1 }]}
        onPress={handleSave}
        disabled={!isValid || saving}
      >
        <LinearGradient
          colors={isValid ? [BudgetColors.primary, BudgetColors.accent] : [BudgetColors.border, BudgetColors.border]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.saveGradient}
        >
          <ThemedText
            type="body"
            style={[
              styles.saveButtonText,
              { color: isValid ? "#FFFFFF" : theme.textSecondary },
            ]}
          >
            {saving ? "Saving..." : "Create Budget"}
          </ThemedText>
        </LinearGradient>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    textAlign: "center",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    marginBottom: Spacing.md,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "600",
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryButton: {
    width: "31%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    padding: Spacing.sm,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  categoryLabel: {
    fontSize: 12,
    textAlign: "center",
    fontWeight: "600",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
  },
  dollarSign: {
    marginRight: Spacing.sm,
  },
  limitInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: "700",
  },
  saveButton: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  saveGradient: {
    padding: Spacing.lg,
    alignItems: "center",
  },
  saveButtonText: {
    fontWeight: "700",
    fontSize: 17,
  },
});
