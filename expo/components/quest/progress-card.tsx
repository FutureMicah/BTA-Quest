import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";

import { ProgressRing } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { stepsLeft } from "@/lib/quest/format";
import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

import { SegmentedRail, Surface } from "./bits";

/**
 * How far an entrant is, and the one thing left.
 *
 * The ring carries the count, the rail under it carries the same count in countable units, the copy carries the
 * meaning, and the button is the only way forward: a person who opens the app and taps once should land where the
 * work is.
 */
export function ProgressCard({
  done,
  total,
  next,
  actionLabel,
  onAction,
}: {
  done: number;
  total: number;
  next: string | null;
  actionLabel: string;
  onAction: () => void;
}) {
  const colors = useThemeColors();
  const v = useQuestVisual();
  const complete = total > 0 && done >= total;
  const headline = complete ? "Every required step is done" : stepsLeft(total - done);
  const body = complete
    ? "Nothing left to submit. The draw picks from every valid entry."
    : (next ?? "Open the checklist to see what is left.");

  return (
    <Surface className="gap-inset">
      <View className="flex-row items-center gap-inset">
        <ProgressRing
          progress={total > 0 ? done / total : 0}
          size={88}
          label={`${done}/${total}`}
          accessibilityLabel={`${done} of ${total} required steps done`}
        />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-[6px]">
            <View
              style={{
                height: 5,
                width: 5,
                borderRadius: 3,
                backgroundColor: complete ? colors.gold : colors.primary,
              }}
            />
            <Text className="text-[10px] font-bold uppercase tracking-[1.4px] text-muted-foreground">
              Your progress
            </Text>
          </View>
          <Text className="mt-[5px] text-[17px] font-bold leading-[22px] tracking-[-0.3px] text-foreground">
            {headline}
          </Text>
          <Text className="mt-[3px] text-[13px] leading-[19px] text-muted-foreground">{body}</Text>
        </View>
      </View>

      <View className="gap-[7px]">
        <SegmentedRail done={done} total={total} />
        <View className="flex-row items-center justify-between">
          <Text className="text-[12px] font-semibold text-muted-foreground">
            {done} of {total} required steps
          </Text>
          <Text className="text-[12px] font-semibold text-muted-foreground">
            {complete ? "Complete" : stepsLeft(total - done)}
          </Text>
        </View>
      </View>

      <Pressable accessibilityRole="button" onPress={onAction}>
        <LinearGradient
          colors={["rgba(170,120,255,0.28)", "rgba(122,69,224,0.16)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            minHeight: 48,
            borderRadius: radius.pill,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: "rgba(185,140,255,0.36)",
            overflow: "hidden",
          }}
        >
          {/* A curved glass capsule: light along the top, the fill receding along the bottom. */}
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.3, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 22 }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(38,15,84,0)", "rgba(38,15,84,0.28)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 14 }}
          />
          <Text className="text-[15px] font-bold text-primary">{actionLabel}</Text>
          <SymbolView {...symbolProps("chevron.right")} size={12} tintColor={colors.primary} />
        </LinearGradient>
      </Pressable>
    </Surface>
  );
}
