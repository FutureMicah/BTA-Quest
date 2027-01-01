import type { ReactNode } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useThemeColors } from "@/lib/theme";
import { glowStyle, useQuestVisual } from "@/lib/quest/visual";

import { QuestTabBar } from "./tab-bar";
import { Text } from "../ui/Text";

/** The academy's own logo, cropped to the bull emblem for the small header badge. */
const logo = require("../../assets/brand/bta-mark.jpg");

/**
 * Space a screen's last card needs under it so the floating tab bar never covers a line of text:
 * the bar's own height, its offset from the bottom, and the home indicator.
 */
export const TAB_BAR_SPACE = 60 + 16 + 12;

type QuestScreenProps = {
  title: string;
  /** Small label above the title, the way the campaign names itself. */
  eyebrow?: string;
  children: ReactNode;
};

/**
 * Every screen's frame: a lit canvas, a small brand lockup, one big title, a scrolling body, and the tab bar.
 *
 * The light is painted once here rather than per screen: a violet glow from above, a gold one from below, and a wash
 * down the top edge. Content scrolls over it, so every screen is lit from the same place.
 */
export function QuestScreen({ title, eyebrow, children }: QuestScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const v = useQuestVisual();

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />

      {/* The atmosphere: never scrolls, never takes a tap. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={[v.atmosphere.wash, "transparent"]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 360 }}
        />
        <View style={[glowStyle(320, v.atmosphere.violet), { top: -170, right: -110 }]} />
        <View style={[glowStyle(260, v.atmosphere.gold), { bottom: 40, left: -150 }]} />
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + space.group - 6,
          paddingHorizontal: space.margin,
          paddingBottom: TAB_BAR_SPACE + Math.max(insets.bottom, 10) + space.group,
        }}
      >
        <View className="mb-group flex-row items-center gap-stack">
          {/* The real mark: the academy's own bull-and-city logo, curved into a badge so it matches every other surface. */}
          <View
            style={{
              height: 26,
              width: 26,
              borderRadius: 8,
              overflow: "hidden",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: "rgba(255,255,255,0.22)",
              backgroundColor: "#000000",
            }}
            accessibilityRole="image"
            accessibilityLabel="BlackTradeAcademy"
          >
            <Image source={logo} style={{ height: 26, width: 26 }} resizeMode="cover" />
          </View>
          <Text className="flex-1 text-[11px] font-bold uppercase tracking-[1.8px] text-muted-foreground">
            {eyebrow ?? "BlackTradeAcademy"}
          </Text>
          <View
            style={{
              height: 22,
              width: 22,
              borderRadius: 11,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: "rgba(246,196,88,0.45)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View style={{ height: 6, width: 6, borderRadius: 3, backgroundColor: "#f6c458" }} />
          </View>
        </View>

        <Text
          accessibilityRole="header"
          className="text-[34px] font-extrabold leading-[38px] tracking-[-1.1px] text-foreground"
        >
          {title}
        </Text>

        <View className="mt-inset gap-group">{children}</View>
      </ScrollView>

      <QuestTabBar />
    </View>
  );
}
