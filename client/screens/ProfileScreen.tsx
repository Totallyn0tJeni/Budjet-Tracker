import React from "react";
import { View, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BudgetColors } from "@/constants/theme";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const settingsItems = [
    { icon: "moon", label: "Appearance", value: "System" },
    { icon: "dollar-sign", label: "Currency", value: "USD" },
    { icon: "bell", label: "Notifications", value: "On" },
    { icon: "shield", label: "Privacy", value: "" },
    { icon: "help-circle", label: "Help & Support", value: "" },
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
        <View
          style={[
            styles.avatarContainer,
            { backgroundColor: BudgetColors.primaryLight },
          ]}
        >
          <Image
            source={require("../../assets/images/avatar-preset.png")}
            style={styles.avatar}
            resizeMode="cover"
          />
        </View>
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
          style={[styles.settingsCard, { backgroundColor: theme.backgroundDefault }]}
        >
          {settingsItems.map((item, index) => (
            <Pressable
              key={item.label}
              style={[
                styles.settingsItem,
                index < settingsItems.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                },
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: BudgetColors.primaryLight },
                ]}
              >
                <Feather
                  name={item.icon as any}
                  size={18}
                  color={BudgetColors.primary}
                />
              </View>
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
                  color={theme.textSecondary}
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
          style={[styles.footerSubtext, { color: theme.textSecondary }]}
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
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  avatar: {
    width: "100%",
    height: "100%",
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
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  settingsLabel: {
    flex: 1,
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
    opacity: 0.6,
  },
});
