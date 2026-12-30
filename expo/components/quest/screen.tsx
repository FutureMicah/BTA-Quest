import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useThemeColors } from "@/lib/theme";

import { QuestTabBar } from "./tab-bar";
import { Text } from "../ui/Text";

/** Bottom space a screen's last card needs to clear the floating tab bar plus the home indicator. */
const TAB_BAR_CLEARANCE = 76;

type QuestScreenProps = {
  title: string;
  /** Small label above the title, the way the campaign names itself. */
  eyebrow?: string;
  children: ReactNode;
};

/**
 * Every screen's frame: dark canvas, one big title, a scrolling body, and the tab bar. The native header is off on
 * purpose: the title is part of the content, which is what the app's dark style was drawn around.
 */
export function QuestScreen({ title, eyebrow, children }: QuestScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + space.group,
          paddingHorizontal: space.margin,
          paddingBottom: TAB_BAR_CLEARANCE + Math.max(insets.bottom, 8) + space.group,
        }}
      >
        {eyebrow ? (
          <Text className="mb-stack text-[13px] font-semibold uppercase tracking-[1.2px] text-primary">
            {eyebrow}
          </Text>
        ) : null}
        <Text
          accessibilityRole="header"
          className="text-[32px] font-bold leading-[36px] tracking-[-0.6px] text-foreground"
        >
          {title}
        </Text>
        <View className="mt-inset gap-group">{children}</View>
      </ScrollView>
      <QuestTabBar />
    </View>
  );
}
