import { Platform } from "react-native";

export const BudgetColors = {
  primary: "#FF85B3",
  primaryLight: "#FFD1E3",
  primarySoft: "#FFF0F5",
  secondary: "#E8D5FF",
  secondaryLight: "#F5EEFF",
  accent: "#FFB8D0",
  background: "#FFF8FB",
  surface: "#FFFFFF",
  textPrimary: "#5C4D5C",
  textSecondary: "#9B8A9B",
  success: "#B8E5C8",
  successDark: "#7BC994",
  error: "#FFB3B3",
  errorDark: "#FF8A8A",
  border: "#FFE4EE",
  income: "#B8E5C8",
  expense: "#FFB3B3",
};

export const CategoryColors = {
  food: "#FFB8D0",
  transport: "#D4E5FF",
  shopping: "#FFE5B8",
  entertainment: "#D4FFE5",
  bills: "#FFD4B8",
  health: "#E5D4FF",
  education: "#D4F5FF",
  other: "#E8E0E8",
};

const tintColorLight = BudgetColors.primary;
const tintColorDark = "#FF85B3";

export const Colors = {
  light: {
    text: BudgetColors.textPrimary,
    textSecondary: BudgetColors.textSecondary,
    buttonText: "#FFFFFF",
    tabIconDefault: "#C4B8C4",
    tabIconSelected: tintColorLight,
    link: BudgetColors.primary,
    backgroundRoot: BudgetColors.background,
    backgroundDefault: BudgetColors.surface,
    backgroundSecondary: BudgetColors.primarySoft,
    backgroundTertiary: BudgetColors.primaryLight,
    border: BudgetColors.border,
    success: BudgetColors.success,
    error: BudgetColors.error,
    primary: BudgetColors.primary,
    primaryLight: BudgetColors.primaryLight,
    secondary: BudgetColors.secondary,
  },
  dark: {
    text: "#F5E8F5",
    textSecondary: "#B8A8B8",
    buttonText: "#FFFFFF",
    tabIconDefault: "#8A7A8A",
    tabIconSelected: tintColorDark,
    link: tintColorDark,
    backgroundRoot: "#2A2030",
    backgroundDefault: "#3A2A40",
    backgroundSecondary: "#4A3A50",
    backgroundTertiary: "#5A4A60",
    border: "#5A4A60",
    success: "#7BC994",
    error: "#FF8A8A",
    primary: BudgetColors.primary,
    primaryLight: "#5A4060",
    secondary: "#8A6AAA",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 56,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  card: {
    shadowColor: "#FF85B3",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  fab: {
    shadowColor: "#FF85B3",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
