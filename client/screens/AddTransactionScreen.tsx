import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
      <View style={styles.amountSection}>
        <ThemedText
          type="small"
          style={[styles.label, { color: theme.textSecondary }]}
        >
          Amount
        </ThemedText>
        <View style={styles.amountRow}>
          <ThemedText type="h1" style={styles.dollarSign}>
            $
          </ThemedText>
          <TextInput
            style={[styles.amountInput, { color: theme.text }]}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={theme.textSecondary}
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
                  type === "expense" ? theme.error + "20" : theme.backgroundDefault,
                borderColor: type === "expense" ? theme.error : theme.border,
              },
            ]}
            onPress={() => {
              setType("expense");
              Haptics.selectionAsync();
            }}
          >
            <Feather
              name="arrow-down-circle"
              size={20}
              color={type === "expense" ? theme.error : theme.textSecondary}
            />
            <ThemedText
              type="body"
              style={[
                styles.typeLabel,
                { color: type === "expense" ? theme.error : theme.text },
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
                  type === "income" ? theme.success + "20" : theme.backgroundDefault,
                borderColor: type === "income" ? theme.success : theme.border,
              },
            ]}
            onPress={() => {
              setType("income");
              Haptics.selectionAsync();
            }}
          >
            <Feather
              name="arrow-up-circle"
              size={20}
              color={type === "income" ? theme.success : theme.textSecondary}
            />
            <ThemedText
              type="body"
              style={[
                styles.typeLabel,
                { color: type === "income" ? theme.success : theme.text },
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
                      ? cat.color + "40"
                      : theme.backgroundDefault,
                  borderColor: category === cat.id ? cat.color : theme.border,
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
                  { backgroundColor: cat.color + "60" },
                ]}
              >
                <Feather name={cat.icon as any} size={18} color={cat.color} />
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
          Description (optional)
        </ThemedText>
        <TextInput
          style={[
            styles.descriptionInput,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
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
        style={[
          styles.saveButton,
          {
            backgroundColor: isValid
              ? BudgetColors.primary
              : theme.backgroundSecondary,
            opacity: saving ? 0.7 : 1,
          },
        ]}
        onPress={handleSave}
        disabled={!isValid || saving}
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
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  amountSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  label: {
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dollarSign: {
    fontSize: 40,
    fontWeight: "300",
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: "700",
    minWidth: 150,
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
    borderRadius: BorderRadius.lg,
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
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    padding: Spacing.xs,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: 10,
    textAlign: "center",
  },
  descriptionInput: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
    fontSize: 16,
  },
  saveButton: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  saveButtonText: {
    fontWeight: "600",
  },
});
