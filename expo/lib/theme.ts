import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Idea: an illuminated manuscript at night — lapis ground, saffron for what you earn, turquoise for what is live.
export const palette = {
  light: {
    background: "#f7f8fb",
    foreground: "#10142a",
    card: "#ffffff",
    cardForeground: "#10142a",
    primary: "#24389e",
    primaryForeground: "#ffffff",
    secondary: "#e9ebf3",
    secondaryForeground: "#10142a",
    muted: "#e9ebf3",
    mutedForeground: "#555b75",
    destructive: "#c8281c",
    destructiveForeground: "#ffffff",
    border: "#e3e5ee",
    input: "#eceef5",
    gold: "#e9a92b",
    goldForeground: "#241802",
    live: "#0a857c",
  },
  dark: {
    background: "#0d1120",
    foreground: "#f2f3f8",
    card: "#161b2e",
    cardForeground: "#f2f3f8",
    primary: "#f2b441",
    primaryForeground: "#1b1403",
    secondary: "#20263c",
    secondaryForeground: "#f2f3f8",
    muted: "#20263c",
    mutedForeground: "#a3a9c2",
    destructive: "#ff6b5e",
    destructiveForeground: "#1b0503",
    border: "#262c44",
    input: "#1d2338",
    gold: "#f2b441",
    goldForeground: "#1b1403",
    live: "#45d6c4",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
