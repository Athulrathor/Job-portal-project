
import { DarkTheme, DefaultTheme, type Theme } from "expo-router";

export const THEME = {
  light: {
    background: "hsl(0 0% 100%)",
    foreground: "hsl(0 0% 9%)",

    surface: "hsl(0 0% 100%)",
    surfaceForeground: "hsl(0 0% 9%)",
    surfaceMuted: "hsl(0 0% 97%)",

    card: "hsl(0 0% 100%)",
    cardForeground: "hsl(0 0% 9%)",
    cardActive: "hsl(0 0% 96%)",

    popover: "hsl(0 0% 100%)",
    popoverForeground: "hsl(0 0% 9%)",

    primary: "hsl(0 0% 9%)",
    primaryForeground: "hsl(0 0% 98%)",
    primaryHover: "hsl(0 0% 18%)",
    primaryPressed: "hsl(0 0% 25%)",

    secondary: "hsl(0 0% 96%)",
    secondaryForeground: "hsl(0 0% 9%)",
    secondaryHover: "hsl(0 0% 92%)",

    accent: "hsl(0 0% 96%)",
    accentForeground: "hsl(0 0% 9%)",

    muted: "hsl(0 0% 96%)",
    mutedForeground: "hsl(0 0% 45%)",

    textPrimary: "hsl(0 0% 9%)",
    textSecondary: "hsl(0 0% 35%)",
    textMuted: "hsl(0 0% 50%)",
    textDisabled: "hsl(0 0% 70%)",
    textInverse: "hsl(0 0% 100%)",

    border: "hsl(0 0% 89%)",
    borderSubtle: "hsl(0 0% 94%)",
    borderActive: "hsl(0 0% 35%)",
    borderFocus: "hsl(0 0% 25%)",

    input: "hsl(0 0% 89%)",
    inputActive: "hsl(0 0% 35%)",
    ring: "hsl(0 0% 45%)",

    success: "hsl(142 71% 35%)",
    successForeground: "hsl(0 0% 100%)",
    successMuted: "hsl(142 50% 95%)",

    destructive: "hsl(0 72% 50%)",
    destructiveForeground: "hsl(0 0% 100%)",
    destructiveMuted: "hsl(0 80% 96%)",

    warning: "hsl(38 92% 40%)",
    warningForeground: "hsl(0 0% 100%)",
    warningMuted: "hsl(38 90% 95%)",

    info: "hsl(210 80% 48%)",
    infoForeground: "hsl(0 0% 100%)",
    infoMuted: "hsl(210 80% 96%)",

    disabled: "hsl(0 0% 94%)",
    disabledForeground: "hsl(0 0% 65%)",
    overlay: "hsl(0 0% 0%)",
  },

  dark: {
    background: "hsl(0 0% 7%)",
    foreground: "hsl(0 0% 98%)",

    surface: "hsl(0 0% 9%)",
    surfaceForeground: "hsl(0 0% 98%)",
    surfaceMuted: "hsl(0 0% 13%)",

    card: "hsl(0 0% 10%)",
    cardForeground: "hsl(0 0% 98%)",
    cardActive: "hsl(0 0% 16%)",

    popover: "hsl(0 0% 10%)",
    popoverForeground: "hsl(0 0% 98%)",

    primary: "hsl(0 0% 98%)",
    primaryForeground: "hsl(0 0% 9%)",
    primaryHover: "hsl(0 0% 88%)",
    primaryPressed: "hsl(0 0% 80%)",

    secondary: "hsl(0 0% 16%)",
    secondaryForeground: "hsl(0 0% 98%)",
    secondaryHover: "hsl(0 0% 21%)",

    accent: "hsl(0 0% 16%)",
    accentForeground: "hsl(0 0% 98%)",

    muted: "hsl(0 0% 16%)",
    mutedForeground: "hsl(0 0% 64%)",

    textPrimary: "hsl(0 0% 98%)",
    textSecondary: "hsl(0 0% 78%)",
    textMuted: "hsl(0 0% 60%)",
    textDisabled: "hsl(0 0% 40%)",
    textInverse: "hsl(0 0% 9%)",

    border: "hsl(0 0% 22%)",
    borderSubtle: "hsl(0 0% 16%)",
    borderActive: "hsl(0 0% 65%)",
    borderFocus: "hsl(0 0% 80%)",

    input: "hsl(0 0% 22%)",
    inputActive: "hsl(0 0% 65%)",
    ring: "hsl(0 0% 65%)",

    success: "hsl(142 60% 55%)",
    successForeground: "hsl(0 0% 7%)",
    successMuted: "hsl(142 35% 17%)",

    destructive: "hsl(0 70% 62%)",
    destructiveForeground: "hsl(0 0% 100%)",
    destructiveMuted: "hsl(0 45% 18%)",

    warning: "hsl(38 90% 60%)",
    warningForeground: "hsl(0 0% 7%)",
    warningMuted: "hsl(38 45% 18%)",

    info: "hsl(210 85% 65%)",
    infoForeground: "hsl(0 0% 7%)",
    infoMuted: "hsl(210 40% 18%)",

    disabled: "hsl(0 0% 17%)",
    disabledForeground: "hsl(0 0% 45%)",
    overlay: "hsl(0 0% 0%)",
  },
} as const;

export const DESIGN_TOKENS = {
  typography: {
    fontFamily: {
      display: "Inter",
      body: "Inter",
      mono: "monospace",
      serif: "Georgia",
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      "2xl": 24,
      "3xl": 30,
      "4xl": 36,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.625,
    },
    fontWeight: {
      regular: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
  },

  spacing: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
    12: 48,
  },

  radius: {
    sm: 6,
    md: 8,
    lg: 10,
    xl: 14,
    "2xl": 16,
    full: 9999,
  },

  sizing: {
    buttonSm: 32,
    buttonMd: 40,
    buttonLg: 48,
    input: 44,
    header: 56,
    tabBar: 64,
  },

  motion: {
    duration: {
      fast: 120,
      normal: 200,
      slow: 300,
    },
  },
} as const;

export const NAV_THEME: Record<"light" | "dark", Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },

  dark: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
