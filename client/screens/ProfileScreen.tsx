import React from "react";
import { View, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const settingsItems: {
    icon: string;
    label: string;
    value: string;
    onPress?: () => void;
  }[] = [
    {
      icon: "upload",
      label: "Import from a bank file",
      value: "",
      onPress: () => navigation.navigate("ImportTransactions"),
    },
    { icon: "moon", label: "Appearance", value: "System" },
    { icon: "dollar-sign", label: "Currency", value: "USD" },
    { icon: "bell", label: "Notifications", value: "On" },
    { icon: "shield", label: "Privacy", value: "" },
    { icon: "help-circle", label: "Help", value: "" },
  ];

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.profileSection}>
        <LinearGradient
          colors={[BudgetColors.primaryLight, BudgetColors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarContainer}
        >
          <Image
            source={require("../../assets/images/avatar-preset.png")}
            style={styles.avatar}
            resizeMode="cover"
          />
        </LinearGradient>
        <ThemedText type="h3" style={styles.name}>
          Budget Buddy
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.subtitle, { color: theme.textSecondary }]}
        >
          Managing finances with care
        </ThemedText>
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Settings
        </ThemedText>
        <View
          style={[styles.settingsCard, { backgroundColor: theme.backgroundDefault, borderColor: BudgetColors.border }]}
        >
          {settingsItems.map((item, index) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.settingsItem,
                index < settingsItems.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: BudgetColors.border,
                },
              ]}
            >
              <LinearGradient
                colors={[BudgetColors.primaryLight, BudgetColors.primarySoft]}
                style={styles.iconContainer}
              >
                <Feather
                  name={item.icon as any}
                  size={18}
                  color={BudgetColors.primary}
                />
              </LinearGradient>
              <ThemedText type="body" style={styles.settingsLabel}>
                {item.label}
              </ThemedText>
              <View style={styles.settingsRight}>
                {item.value ? (
                  <ThemedText
                    type="small"
                    style={{ color: theme.textSecondary, marginRight: Spacing.xs }}
                  >
                    {item.value}
                  </ThemedText>
                ) : null}
                <Feather
                  name="chevron-right"
                  size={18}
                  color={BudgetColors.textSecondary}
                />
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Budget Tracker v1.0.0
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.footerSubtext, { color: BudgetColors.primary }]}
        >
          Made with love
        </ThemedText>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatarContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    padding: 4,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 55,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    opacity: 0.7,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  settingsCard: {
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    borderWidth: 1,
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingsLabel: {
    flex: 1,
    fontWeight: "500",
  },
  settingsRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  footerSubtext: {
    marginTop: Spacing.xs,
    fontWeight: "600",
  },
});
