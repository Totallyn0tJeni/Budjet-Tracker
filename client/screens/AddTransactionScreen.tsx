import React, { useState } from "react";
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
import { saveTransaction, generateId } from "@/lib/storage";
import {
  TransactionType,
  CategoryType,
  CATEGORIES,
  Transaction,
} from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AddTransactionScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<CategoryType>("food");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setSaving(true);
    try {
      const transaction: Transaction = {
        id: generateId(),
        amount: parseFloat(amount),
        type,
        category,
        description: description.trim(),
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      await saveTransaction(transaction);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      console.error("Error saving transaction:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSaving(false);
    }
  };

  const isValid = amount && parseFloat(amount) > 0;

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={[styles.amountSection, { backgroundColor: BudgetColors.primarySoft }]}>
        <ThemedText
          type="small"
          style={[styles.label, { color: BudgetColors.textSecondary }]}
        >
          Amount
        </ThemedText>
        <View style={styles.amountRow}>
          <ThemedText type="h1" style={[styles.dollarSign, { color: BudgetColors.primary }]}>
            $
          </ThemedText>
          <TextInput
            style={[styles.amountInput, { color: theme.text }]}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={BudgetColors.textSecondary}
            keyboardType="decimal-pad"
            autoFocus
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.label, { color: theme.textSecondary }]}
        >
          Type
        </ThemedText>
        <View style={styles.typeRow}>
          <Pressable
            style={[
              styles.typeButton,
              {
                backgroundColor:
                  type === "expense" ? BudgetColors.error + "30" : theme.backgroundDefault,
                borderColor: type === "expense" ? BudgetColors.errorDark : BudgetColors.border,
              },
            ]}
            onPress={() => {
              setType("expense");
              Haptics.selectionAsync();
            }}
          >
            <Feather
              name="arrow-down-circle"
              size={22}
              color={type === "expense" ? BudgetColors.errorDark : theme.textSecondary}
            />
            <ThemedText
              type="body"
              style={[
                styles.typeLabel,
                { color: type === "expense" ? BudgetColors.errorDark : theme.text },
              ]}
            >
              Expense
            </ThemedText>
          </Pressable>
          <Pressable
            style={[
              styles.typeButton,
              {
                backgroundColor:
                  type === "income" ? BudgetColors.success + "40" : theme.backgroundDefault,
                borderColor: type === "income" ? BudgetColors.successDark : BudgetColors.border,
              },
            ]}
            onPress={() => {
              setType("income");
              Haptics.selectionAsync();
            }}
          >
            <Feather
              name="arrow-up-circle"
              size={22}
              color={type === "income" ? BudgetColors.successDark : theme.textSecondary}
            />
            <ThemedText
              type="body"
              style={[
                styles.typeLabel,
                { color: type === "income" ? BudgetColors.successDark : theme.text },
              ]}
            >
              Income
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.label, { color: theme.textSecondary }]}
        >
          Category
        </ThemedText>
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((cat) => (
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
                <Feather name={cat.icon as any} size={18} color="#FFFFFF" />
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
          Note (optional)
        </ThemedText>
        <TextInput
          style={[
            styles.descriptionInput,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: BudgetColors.border,
            },
          ]}
          value={description}
          onChangeText={setDescription}
          placeholder="What was this for?"
          placeholderTextColor={theme.textSecondary}
          multiline
        />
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
            {saving ? "Saving..." : "Add Transaction"}
          </ThemedText>
        </LinearGradient>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  amountSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  label: {
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "600",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dollarSign: {
    fontSize: 36,
    fontWeight: "300",
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 44,
    fontWeight: "700",
    minWidth: 120,
    textAlign: "center",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  typeRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    gap: Spacing.sm,
  },
  typeLabel: {
    fontWeight: "600",
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryButton: {
    width: "23%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    padding: Spacing.xs,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: 10,
    textAlign: "center",
    fontWeight: "500",
  },
  descriptionInput: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
    fontSize: 16,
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
