import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { TransactionItem } from "@/components/TransactionItem";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";
import { getTransactions, saveTransactions, generateId } from "@/lib/storage";
import {
  ImportError,
  ImportResult,
  ImportedRow,
  flipTypes,
  readBankFile,
  splitDuplicates,
} from "@/lib/bankImport";
import { Transaction } from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const PREVIEW_COUNT = 8;

interface Prepared {
  fileName: string;
  result: ImportResult;
  fresh: ImportedRow[];
  duplicates: number;
  flipped: boolean;
}

async function readPickedFile(
  asset: DocumentPicker.DocumentPickerAsset,
): Promise<string> {
  if (Platform.OS === "web") {
    if (asset.file) return asset.file.text();
    const response = await fetch(asset.uri);
    return response.text();
  }
  return new File(asset.uri).text();
}

function toTransaction(row: ImportedRow, now: string): Transaction {
  return { ...row, id: generateId(), createdAt: now };
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ImportTransactionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [pasted, setPasted] = useState("");
  const [busy, setBusy] = useState(false);

  const prepare = async (text: string, fileName: string) => {
    setError(null);
    setPrepared(null);
    try {
      const result = readBankFile(text);
      const existing = await getTransactions();
      const { fresh, duplicates } = splitDuplicates(result.rows, existing);
      setPrepared({ fileName, result, fresh, duplicates, flipped: false });
      Haptics.selectionAsync();
    } catch (e) {
      setError(
        e instanceof ImportError
          ? e.message
          : "Something went wrong while reading this file.",
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleChooseFile = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: [
          "text/csv",
          "text/comma-separated-values",
          "application/csv",
          "application/vnd.ms-excel",
          "text/plain",
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (picked.canceled || picked.assets.length === 0) return;
      const asset = picked.assets[0];
      if (/\.(xlsx|xls|numbers)$/i.test(asset.name)) {
        setPrepared(null);
        setError(
          "This is a workbook file. Open it in your spreadsheet app and save it as a .csv file first.",
        );
        return;
      }
      setBusy(true);
      const text = await readPickedFile(asset);
      await prepare(text, asset.name);
    } catch (e) {
      console.error("Error choosing file:", e);
      setError("That file couldn't be opened.");
    } finally {
      setBusy(false);
    }
  };

  const handleReadPasted = async () => {
    if (!pasted.trim()) return;
    setBusy(true);
    await prepare(pasted, "Pasted text");
    setBusy(false);
  };

  const handleFlip = async () => {
    if (!prepared) return;
    const flippedRows = flipTypes(prepared.result.rows);
    const existing = await getTransactions();
    const { fresh, duplicates } = splitDuplicates(flippedRows, existing);
    setPrepared({
      ...prepared,
      result: { ...prepared.result, rows: flippedRows },
      fresh,
      duplicates,
      flipped: !prepared.flipped,
    });
    Haptics.selectionAsync();
  };

  const handleImport = async () => {
    if (!prepared || prepared.fresh.length === 0) return;
    setBusy(true);
    try {
      const now = new Date().toISOString();
      await saveTransactions(
        prepared.fresh.map((row) => toTransaction(row, now)),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (e) {
      console.error("Error importing transactions:", e);
      setError("These transactions couldn't be saved. Please try again.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setBusy(false);
    }
  };

  const fresh = prepared?.fresh ?? [];
  const spendingCount = fresh.filter((r) => r.type === "expense").length;
  const incomeCount = fresh.length - spendingCount;
  const sortedDates = fresh.map((r) => r.date).sort();
  const previewNow = new Date().toISOString();

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View
        style={[styles.intro, { backgroundColor: BudgetColors.primarySoft }]}
      >
        <Feather name="file-text" size={28} color={BudgetColors.primary} />
        <ThemedText type="body" style={styles.introText}>
          Download your transactions from your bank’s website as a spreadsheet
          file (.csv), then choose it here.
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.introHint, { color: BudgetColors.textSecondary }]}
        >
          Nothing is sent anywhere. The file is read on this device, and
          anything you have already imported is skipped.
        </ThemedText>
      </View>

      <Pressable
        style={[styles.primaryButton, { opacity: busy ? 0.7 : 1 }]}
        onPress={handleChooseFile}
        disabled={busy}
        accessibilityRole="button"
      >
        <LinearGradient
          colors={[BudgetColors.primary, BudgetColors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <Feather name="upload" size={18} color="#FFFFFF" />
          <ThemedText type="body" style={styles.primaryButtonText}>
            Choose a File
          </ThemedText>
        </LinearGradient>
      </Pressable>

      <Pressable
        style={styles.linkButton}
        onPress={() => setShowPaste(!showPaste)}
        accessibilityRole="button"
      >
        <ThemedText
          type="small"
          style={{ color: BudgetColors.primary, fontWeight: "600" }}
        >
          {showPaste ? "Hide the text box" : "Or paste the file's text instead"}
        </ThemedText>
      </Pressable>

      {showPaste ? (
        <View style={styles.section}>
          <TextInput
            style={[
              styles.pasteInput,
              {
                backgroundColor: theme.backgroundDefault,
                color: theme.text,
                borderColor: BudgetColors.border,
              },
            ]}
            value={pasted}
            onChangeText={setPasted}
            placeholder={"Date,Description,Amount\n2026-12-01,Coffee,-4.25"}
            placeholderTextColor={theme.textSecondary}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable
            style={[
              styles.secondaryButton,
              {
                borderColor: BudgetColors.primary,
                opacity: pasted.trim() ? 1 : 0.5,
              },
            ]}
            onPress={handleReadPasted}
            disabled={!pasted.trim() || busy}
            accessibilityRole="button"
          >
            <ThemedText
              type="body"
              style={{ color: BudgetColors.primary, fontWeight: "600" }}
            >
              Read Pasted Text
            </ThemedText>
          </Pressable>
        </View>
      ) : null}

      {error ? (
        <View
          style={[
            styles.message,
            { backgroundColor: BudgetColors.error + "30" },
          ]}
        >
          <Feather
            name="alert-circle"
            size={18}
            color={BudgetColors.errorDark}
          />
          <ThemedText type="small" style={styles.messageText}>
            {error}
          </ThemedText>
        </View>
      ) : null}

      {prepared ? (
        <View style={styles.section}>
          <View
            style={[
              styles.summary,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: BudgetColors.border,
              },
            ]}
          >
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {prepared.fileName}
            </ThemedText>
            <ThemedText type="h4" style={styles.summaryTitle}>
              {fresh.length === 0
                ? "Nothing new to import"
                : `${fresh.length} new transaction${fresh.length === 1 ? "" : "s"}`}
            </ThemedText>
            {fresh.length > 0 ? (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {spendingCount} spending and {incomeCount} income, from{" "}
                {formatDay(sortedDates[0])} to{" "}
                {formatDay(sortedDates[sortedDates.length - 1])}.
              </ThemedText>
            ) : null}
            {prepared.duplicates > 0 ? (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {prepared.duplicates} already in the app will be skipped.
              </ThemedText>
            ) : null}
            {prepared.result.skippedLines > 0 ? (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {prepared.result.skippedLines} line
                {prepared.result.skippedLines === 1 ? " had" : "s had"} no date
                or amount, such as totals, and will be left out.
              </ThemedText>
            ) : null}
            <ThemedText
              type="small"
              style={[styles.note, { color: theme.textSecondary }]}
            >
              {prepared.flipped
                ? "Spending and income are swapped from how the file shows them."
                : prepared.result.amountNote}
            </ThemedText>
            <Pressable
              style={styles.linkButton}
              onPress={handleFlip}
              accessibilityRole="button"
            >
              <ThemedText
                type="small"
                style={{ color: BudgetColors.primary, fontWeight: "600" }}
              >
                {prepared.flipped
                  ? "Swap them back"
                  : "Spending showing as income? Swap them"}
              </ThemedText>
            </Pressable>
          </View>

          {fresh.slice(0, PREVIEW_COUNT).map((row, index) => (
            <TransactionItem
              key={`${row.date}-${index}`}
              transaction={{
                ...row,
                id: `preview-${index}`,
                createdAt: previewNow,
              }}
            />
          ))}
          {fresh.length > PREVIEW_COUNT ? (
            <ThemedText
              type="small"
              style={[styles.more, { color: theme.textSecondary }]}
            >
              and {fresh.length - PREVIEW_COUNT} more
            </ThemedText>
          ) : null}
          <ThemedText
            type="small"
            style={[styles.note, { color: theme.textSecondary }]}
          >
            Categories are a best guess from each description, and anything
            without a match goes under Other. You can see them all on the
            Transactions tab afterwards.
          </ThemedText>

          {fresh.length > 0 ? (
            <Pressable
              style={[styles.primaryButton, { opacity: busy ? 0.7 : 1 }]}
              onPress={handleImport}
              disabled={busy}
              accessibilityRole="button"
            >
              <LinearGradient
                colors={[BudgetColors.primary, BudgetColors.accent]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                <ThemedText type="body" style={styles.primaryButtonText}>
                  {busy
                    ? "Importing..."
                    : `Import ${fresh.length} Transaction${fresh.length === 1 ? "" : "s"}`}
                </ThemedText>
              </LinearGradient>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  intro: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  introText: {
    textAlign: "center",
    fontWeight: "500",
  },
  introHint: {
    textAlign: "center",
  },
  primaryButton: {
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    marginTop: Spacing.md,
  },
  gradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 17,
  },
  linkButton: {
    alignSelf: "center",
    paddingVertical: Spacing.md,
  },
  section: {
    marginTop: Spacing.lg,
  },
  pasteInput: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: 140,
    textAlignVertical: "top",
    fontSize: 14,
    fontFamily: Platform.select({
      ios: "Menlo",
      android: "monospace",
      default: "monospace",
    }),
  },
  secondaryButton: {
    marginTop: Spacing.md,
    borderWidth: 2,
    borderRadius: BorderRadius.full,
    padding: Spacing.md,
    alignItems: "center",
  },
  message: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  messageText: {
    flex: 1,
  },
  summary: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    gap: 2,
  },
  summaryTitle: {
    marginVertical: Spacing.xs,
  },
  note: {
    marginTop: Spacing.sm,
  },
  more: {
    textAlign: "center",
    marginTop: Spacing.xs,
  },
});
