import { usePathname, useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import type { SFSymbol } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Text } from "../ui/Text";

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

/**
 * A plain bottom bar. The template's `FloatingTabBar` is a Quick view no-op and the phones use `NativeTabs`, which
 * needs the routes nested under a tab group; this keeps the screens on one stack and still gives thumb-reachable
 * navigation, with the bar drawing itself above the home indicator.
 */
export function QuestTabBar() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View
      className="absolute inset-x-0 bottom-0 border-t border-border bg-card/95"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      <View className="flex-row items-stretch justify-between px-inset pt-[8px]">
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
              className="min-h-[48px] flex-1 items-center justify-center gap-[4px] active:opacity-70"
            >
              <SymbolView
                {...symbolProps(active ? tab.activeIcon : tab.icon)}
                size={24}
                tintColor={active ? colors.primary : colors.mutedForeground}
              />
              <Text
                className={cn(
                  "text-[11px] font-semibold",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
