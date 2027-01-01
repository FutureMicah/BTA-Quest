import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { radius, space } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

import { EdgeLight } from "./edge-light";
import { DisplayText } from "../ui/DisplayText";
import { Text } from "../ui/Text";

/**
 * The top card on the home screen: the number that decides whether someone keeps reading, then the one action.
 *
 * It is the only filled surface in the app, and it is lit rather than merely filled: a violet gradient, two discs of
 * light, a ring scored into the surface and a gold sweep along the bottom edge. Everything below it is a plain card
 * on the canvas, so this is the thing the eye lands on first. The gradient is dark in both schemes, so the copy on it
 * stays white and the gold keeps its contrast.
 */

/** The ink a gold button carries. */
const INK = "#221604";

export type HeroFact = { label: string; value: string };

type HeroProps = {
  /** The status of this person's entry: "You're entered", "Entry open", "Setup in progress". */
  badge: string;
  /** Gold only for a settled state, so the accent keeps meaning something. */
  badgeTone?: "neutral" | "gold";
  /** The headline number, as the campaign states it. */
  value: string;
  valueCaption: string;
  note: string;
  facts: HeroFact[];
  actionLabel: string;
  onAction: () => void;
};

export function QuestHero({
  badge,
  badgeTone = "neutral",
  value,
  valueCaption,
  note,
  facts,
  actionLabel,
  onAction,
}: HeroProps) {
  const v = useQuestVisual();

  return (
    <View
      style={{
        borderRadius: radius.hero,
        overflow: "hidden",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.18)",
      }}
    >
      <LinearGradient
        colors={[v.hero[0], v.hero[1], v.hero[2], v.hero[3]]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ padding: space.margin, gap: space.item }}
      >
        {/* The light: a violet bloom from the top right, a gold one from the bottom left. */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -110,
            right: -80,
            height: 260,
            width: 260,
            borderRadius: 130,
            backgroundColor: "rgba(150,102,255,0.34)",
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -60,
            right: -40,
            height: 170,
            width: 170,
            borderRadius: 85,
            backgroundColor: "rgba(255,255,255,0.10)",
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            bottom: -140,
            left: -70,
            height: 240,
            width: 240,
            borderRadius: 120,
            backgroundColor: "rgba(246,196,88,0.16)",
          }}
        />
        {/* A ring scored into the surface, so the card has a line across it as well as soft light. */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -150,
            right: -130,
            height: 320,
            width: 320,
            borderRadius: 160,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: "rgba(255,255,255,0.14)",
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -190,
            right: -170,
            height: 400,
            width: 400,
            borderRadius: 200,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: "rgba(255,255,255,0.08)",
          }}
        />
        {/* The hero's own edge light: white along the top curve, violet bounce underneath. */}
        <EdgeLight radius={radius.hero} tone="violet" strength="hero" />

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-[7px]">
            <View
              style={{
                height: 7,
                width: 7,
                borderRadius: 4,
                backgroundColor: v.gold[1],
              }}
            />
            <Text className="text-[11px] font-bold uppercase tracking-[1.6px] text-[#b9aed2]">
              Cash giveaway
            </Text>
          </View>
          <View
            style={{
              borderRadius: 99,
              paddingHorizontal: 11,
              paddingVertical: 6,
              backgroundColor: badgeTone === "gold" ? v.gold[1] : "rgba(255,255,255,0.16)",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor:
                badgeTone === "gold" ? "rgba(255,240,200,0.6)" : "rgba(255,255,255,0.26)",
            }}
          >
            <Text
              className="text-[12px] font-bold"
              style={{ color: badgeTone === "gold" ? INK : "#ffffff" }}
            >
              {badge}
            </Text>
          </View>
        </View>

        <View>
          <View className="flex-row items-end gap-stack">
            <DisplayText size={76} weight="800" letterSpacing={-2.5} style={{ color: "#ffffff" }}>
              {value}
            </DisplayText>
            <Text className="mb-[14px] flex-1 text-[16px] font-semibold leading-[20px] text-[#e9e3f7]">
              {valueCaption}
            </Text>
          </View>
          <LinearGradient
            colors={[v.gold[0], v.gold[2], "rgba(246,196,88,0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ height: 3, width: 84, borderRadius: 2, marginTop: 2 }}
          />
          <Text className="mt-item text-[15px] leading-[23px] text-[#d8d0e8]">
            {note}
          </Text>
        </View>

        {/* The facts sit in their own pane of glass, so the numbers read as a strip rather than loose text. */}
        <View
          style={{
            flexDirection: "row",
            borderRadius: radius.inset,
            backgroundColor: "rgba(255,255,255,0.08)",
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: "rgba(255,255,255,0.16)",
            paddingVertical: 11,
            paddingHorizontal: 8,
            overflow: "hidden",
          }}
        >
          {/* The pane is recessed: dark along its own top edge, light along the bottom curve. */}
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(6,2,16,0.30)", "rgba(6,2,16,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14 }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(255,255,255,0.14)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 1 }}
            end={{ x: 0, y: 0 }}
            style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 12 }}
          />
          {facts.map((fact, index) => (
            <View
              key={fact.label}
              style={
                index === 0
                  ? { minWidth: 0, flex: 1 }
                  : {
                      minWidth: 0,
                      // The middle label is the longest ("Entries close"), so its column is a little wider.
                      flex: index === 1 ? 1.3 : 1,
                      borderLeftWidth: StyleSheet.hairlineWidth,
                      borderLeftColor: "rgba(255,255,255,0.18)",
                      paddingLeft: 8,
                    }
              }
            >
              {/* One line, always: on a narrow phone a two-line label made the strip taller than its numbers. */}
              <View style={{ minHeight: 13, justifyContent: "center" }}>
                <Text
                  numberOfLines={1}
                  className="text-[8.5px] font-bold uppercase tracking-[0.1px] text-[#b0a6c6]"
                >
                  {fact.label}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                className="mt-[4px] text-[15px] font-bold text-white"
              >
                {fact.value}
              </Text>
            </View>
          ))}
        </View>

        <Pressable accessibilityRole="button" onPress={onAction} style={{ marginTop: 2 }}>
          <LinearGradient
            colors={[v.gold[0], v.gold[1], v.gold[2]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              minHeight: 52,
              borderRadius: radius.pill,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(255,255,255,0.45)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={{ position: "absolute", top: 0, left: 0, right: 0, height: 26 }}
            />
            {/* Where the gold capsule turns away from the light, so it reads round and not painted. */}
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(98,60,4,0)", "rgba(98,60,4,0.28)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 16 }}
            />
            <Text className="text-[16px] font-extrabold tracking-[-0.2px]" style={{ color: INK }}>
              {actionLabel}
            </Text>
            <SymbolView {...symbolProps("arrow.right")} size={15} tintColor={INK} />
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    </View>
  );
}
