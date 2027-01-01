import { usePathname, useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import type { SFSymbol } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";
import { lift, useQuestVisual } from "@/lib/quest/visual";
import { cn } from "@/lib/utils";

import { Text } from "../ui/Text";
import { EdgeLight } from "./edge-light";

type Tab = {
  href: "/" | "/campaign" | "/winners" | "/account";
  label: string;
  icon: SFSymbol;
  activeIcon: SFSymbol;
};

// Four destinations, matching the four things a giveaway entrant does: see the campaign, finish tasks, check the
// board, manage the account.
const tabs: Tab[] = [
  { href: "/", label: "Quest", icon: "trophy", activeIcon: "trophy.fill" },
  { href: "/campaign", label: "Tasks", icon: "checklist", activeIcon: "checklist" },
  { href: "/winners", label: "Winners", icon: "rosette", activeIcon: "rosette" },
  { href: "/account", label: "You", icon: "person.circle", activeIcon: "person.circle.fill" },
];

/** The bar is this tall, not counting the home indicator it sits above. */
const BAR_HEIGHT = 60;

/**
 * A floating bar: a frosted slab lifted a thumb's width off the bottom edge, with the current tab in a lit capsule.
 *
 * The template's `FloatingTabBar` is a Quick view no-op and the phones use `NativeTabs`, which needs the routes nested
 * under a tab group; this keeps the screens on one stack and still gives thumb-reachable navigation.
 */
export function QuestTabBar() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const v = useQuestVisual();
  const dark = v.scheme === "dark";

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 px-item"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      {/* Content scrolling under the floating bar fades into the canvas instead of running into the glass edge. */}
      <LinearGradient
        pointerEvents="none"
        colors={["transparent", colors.background]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{
          position: "absolute",
          left: -24,
          right: -24,
          bottom: 0,
          height: BAR_HEIGHT + Math.max(insets.bottom, 10) + 26,
        }}
      />

      <LinearGradient
        colors={
          dark
            ? ["#2a2340", "#140e24"]
            : ["#ffffff", "#f7f4fe"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={[
          {
            height: BAR_HEIGHT,
            borderRadius: radius.pill,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: dark ? "rgba(255,255,255,0.12)" : "rgba(16,9,29,0.10)",
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 7,
            overflow: "hidden",
          },
          lift(20, 0.45),
        ]}
      >
        {/* The rim light along the top edge of the slab. */}
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.6, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 26 }}
        />
        {/* The two edges that make the bar a solid: a shadow where it curves away, a violet bounce under it. */}
        <EdgeLight radius={radius.pill} tone="violet" strength="control" />

        {tabs.map((tab) => {
          const active =
            pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href));
          return (
            <Pressable
              key={tab.href}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => router.navigate(tab.href)}
              className="flex-1 items-center justify-center overflow-hidden rounded-pill active:opacity-70"
              style={{ height: BAR_HEIGHT - 12 }}
            >
              {active ? (
                <LinearGradient
                  colors={["rgba(164,115,255,0.34)", "rgba(122,69,224,0.18)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 7,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    borderRadius: radius.pill,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: "rgba(185,140,255,0.38)",
                    overflow: "hidden",
                  }}
                >
                  {/* The capsule's own rim, so the selected tab is lit the same way as every card. */}
                  <LinearGradient
                    pointerEvents="none"
                    colors={["rgba(255,255,255,0.26)", "rgba(255,255,255,0)"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.4, y: 1 }}
                    style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16 }}
                  />
                  <SymbolView
                    {...symbolProps(tab.activeIcon)}
                    size={19}
                    tintColor={colors.primary}
                  />
                  <Text className={cn("text-[12px] font-bold text-primary")}>{tab.label}</Text>
                </LinearGradient>
              ) : (
                <View className="items-center gap-[3px]">
                  <SymbolView {...symbolProps(tab.icon)} size={22} tintColor={colors.mutedForeground} />
                  <Text className="text-[10px] font-semibold text-muted-foreground">{tab.label}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}
