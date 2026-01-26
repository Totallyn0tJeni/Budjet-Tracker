import { Platform } from "react-native";

export const BudgetColors = {
  primary: "#FF9EC9",
  primaryLight: "#FFD4E5",
  secondary: "#A7C7E7",
  background: "#FFFBF5",
  surface: "#FFFFFF",
  textPrimary: "#3D3D3D",
  textSecondary: "#8B8B8B",
  success: "#A8E6B4",
  error: "#FFABAB",
  border: "#F0EBE3",
  income: "#A8E6B4",
  expense: "#FFABAB",
};

export const CategoryColors = {
  food: "#FFB3BA",
  transport: "#BAE1FF",
  shopping: "#FFFFBA",
  entertainment: "#BAFFC9",
  bills: "#FFD6BA",
  health: "#E2BAFF",
  education: "#BAF2FF",
  other: "#D4D4D4",
};

const tintColorLight = BudgetColors.primary;
const tintColorDark = "#FF9EC9";

export const Colors = {
  light: {
    text: BudgetColors.textPrimary,
    textSecondary: BudgetColors.textSecondary,
    buttonText: "#FFFFFF",
    tabIconDefault: BudgetColors.textSecondary,
    tabIconSelected: tintColorLight,
    link: BudgetColors.primary,
    backgroundRoot: BudgetColors.background,
    backgroundDefault: BudgetColors.surface,
    backgroundSecondary: "#FFF5F8",
    backgroundTertiary: BudgetColors.primaryLight,
    border: BudgetColors.border,
    success: BudgetColors.success,
    error: BudgetColors.error,
    primary: BudgetColors.primary,
    primaryLight: BudgetColors.primaryLight,
    secondary: BudgetColors.secondary,
  },
  dark: {
    text: "#ECEDEE",
    textSecondary: "#9BA1A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
    link: tintColorDark,
    backgroundRoot: "#1F2123",
    backgroundDefault: "#2A2C2E",
    backgroundSecondary: "#353739",
    backgroundTertiary: "#404244",
    border: "#404244",
    success: "#6BBF7B",
    error: "#FF8A8A",
    primary: BudgetColors.primary,
    primaryLight: "#4D3D44",
    secondary: "#7A9BBD",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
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
