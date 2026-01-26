import React, { useCallback, useState } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ThemedText";
import { TransactionItem } from "@/components/TransactionItem";
import { EmptyState } from "@/components/EmptyState";
import { FAB } from "@/components/FAB";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { getTransactions } from "@/lib/storage";
import { Transaction } from "@/types/budget";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface GroupedTransactions {
  date: string;
  data: Transaction[];
}

export default function TransactionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Error loading transactions:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleAddTransaction = () => {
    navigation.navigate("AddTransaction");
  };

  const groupedTransactions: GroupedTransactions[] = transactions.reduce(
    (groups: GroupedTransactions[], transaction) => {
      const date = new Date(transaction.date).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });

      const existingGroup = groups.find((g) => g.date === date);
      if (existingGroup) {
        existingGroup.data.push(transaction);
      } else {
        groups.push({ date, data: [transaction] });
      }
      return groups;
    },
    [],
  );

  const renderItem = ({ item }: { item: GroupedTransactions }) => (
    <View style={styles.group}>
      <ThemedText
        type="small"
        style={[styles.dateHeader, { color: theme.textSecondary }]}
      >
        {item.date}
      </ThemedText>
      {item.data.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} />
      ))}
    </View>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight },
        ]}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={groupedTransactions}
        renderItem={renderItem}
        keyExtractor={(item) => item.date}
        contentContainerStyle={[
          transactions.length === 0 ? styles.emptyContainer : null,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + 80,
            paddingHorizontal: Spacing.lg,
            flexGrow: transactions.length === 0 ? 1 : undefined,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            image={require("../../assets/images/empty-transactions.png")}
            title="No transactions yet"
            subtitle="Tap the + button to add your first transaction"
          />
        }
      />
      <FAB onPress={handleAddTransaction} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    justifyContent: "center",
  },
  group: {
    marginBottom: Spacing.lg,
  },
  dateHeader: {
    marginBottom: Spacing.sm,
    fontWeight: "500",
  },
});
