import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f4f1fa",
    foreground: "#0b0716",
    card: "#ffffff",
    cardForeground: "#0b0716",
    primary: "#5d37b8",
    primaryForeground: "#ffffff",
    secondary: "#e9e5f2",
    secondaryForeground: "#0b0716",
    muted: "#e9e5f2",
    mutedForeground: "#55505f",
    destructive: "#d70015",
    destructiveForeground: "#ffffff",
    border: "#e5e1ef",
    input: "#e9e5f2",
    gold: "#8a5800",
    goldForeground: "#ffffff",
  },
  // A violet-black canvas under a violet-card surface: the app's lit surfaces need something darker than grey to
  // read as depth. Muted text stays above 4.5:1 on the card in both schemes.
  dark: {
    background: "#07050d",
    foreground: "#ffffff",
    card: "#141021",
    cardForeground: "#ffffff",
    primary: "#b98cff",
    primaryForeground: "#120a24",
    secondary: "#241d34",
    secondaryForeground: "#ffffff",
    muted: "#241d34",
    mutedForeground: "#bab3cd",
    destructive: "#ff5f52",
    destructiveForeground: "#000000",
    border: "#2e2645",
    input: "#241d34",
    gold: "#f6c458",
    goldForeground: "#1e1504",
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
