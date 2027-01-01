import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { radius, useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

import { Text } from "../ui/Text";

export type Step = { title: string; body: string };

/**
 * The whole giveaway in numbered lines, for someone who has not signed up yet.
 *
 * Three rows with a rail: what happens, in the order it happens, short enough to read on one screen. It is the only
 * place the app explains the campaign as a sequence, so the rest of the app can assume it.
 *
 * The rail fades between markers instead of drawing a hard line, so the sequence reads as one path.
 */
export function Steps({ items }: { items: Step[] }) {
  const colors = useThemeColors();
  const v = useQuestVisual();

  return (
    <View>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <View key={item.title} className="flex-row gap-item">
            <View className="items-center">
              <LinearGradient
                colors={["#a473ff", "#6133c4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  height: 30,
                  width: 30,
                  borderRadius: radius.pill,
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: "rgba(255,255,255,0.30)",
                }}
              >
                <LinearGradient
                  pointerEvents="none"
                  colors={["rgba(255,255,255,0.34)", "rgba(255,255,255,0)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.4, y: 1 }}
                  style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14 }}
                />
                <Text className="text-[13px] font-extrabold text-white">{index + 1}</Text>
              </LinearGradient>
              {last ? null : (
                <LinearGradient
                  colors={[v.violet[1], colors.border]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{
                    width: 2,
                    flex: 1,
                    marginTop: 4,
                    marginBottom: 4,
                    borderRadius: 1,
                    minHeight: 18,
                  }}
                />
              )}
            </View>
            <View className={last ? "min-w-0 flex-1" : "min-w-0 flex-1 pb-group"}>
              <Text className="text-[17px] font-semibold leading-[22px] tracking-[-0.2px] text-foreground">
                {item.title}
              </Text>
              <Text className="mt-[5px] text-[14px] leading-[20px] text-muted-foreground">
                {item.body}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** The tile a numbered step uses, shared so a screen can show the same marker outside a list. */
export function StepDot({ n }: { n: number }) {
  return (
    <LinearGradient
      colors={["#a473ff", "#6133c4"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}
    >
      <Text className="text-[13px] font-extrabold text-white">{n}</Text>
    </LinearGradient>
  );
}
