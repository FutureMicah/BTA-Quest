import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { PublicWinner } from "@/lib/quest/types";
import { radius, useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

import { Text } from "../ui/Text";
import { EdgeLight } from "./edge-light";

/**
 * A winner as the board shows them. The record only ever carries what the winner agreed to publish: chosen name,
 * campaign, prize and win date. An email, a payout account or a purchase screenshot is never part of this type.
 *
 * The board is gold rather than violet: it is the one part of the app about money already paid out, so it gets the
 * metal and the campaign keeps the violet.
 */
export function WinnerCard({ winner }: { winner: PublicWinner }) {
  const v = useQuestVisual();
  const colors = useThemeColors();

  return (
    <View
      className="w-[228px] gap-item overflow-hidden rounded-card p-inset"
      style={{
        backgroundColor: colors.card,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(246,196,88,0.26)",
      }}
    >
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(246,196,88,0.14)", "rgba(246,196,88,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 110 }}
      />
      {/* The gold card gets the same layered edge as the rest of the app, warmed by its own metal. */}
      <EdgeLight radius={radius.card} tone="gold" strength="card" />
      <LinearGradient
        colors={v.gold}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 38,
          width: 38,
          borderRadius: radius.pill,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: "rgba(255,240,200,0.55)",
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0.5)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 20 }}
        />
        <Text className="text-[17px] font-extrabold text-[#221604]">★</Text>
      </LinearGradient>
      <View>
        <Text className="text-[17px] font-semibold leading-[22px] tracking-[-0.2px] text-foreground">
          {winner.chosenName}
        </Text>
        <Text className="mt-[3px] text-[13px] text-muted-foreground">{winner.campaign}</Text>
      </View>
      <View className="mt-auto flex-row items-end justify-between gap-stack">
        <Text className="text-[14px] font-bold tracking-[-0.2px] text-gold">{winner.prize}</Text>
        <Text className="text-[12px] text-muted-foreground">{winner.winDate}</Text>
      </View>
    </View>
  );
}

/** A past winner as one row, for the full board. */
export function WinnerRow({ winner }: { winner: PublicWinner }) {
  return (
    <View className="min-h-[68px] flex-row items-center gap-item py-[14px]">
      <View
        style={{
          height: 34,
          width: 34,
          borderRadius: radius.pill,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: "rgba(246,196,88,0.14)",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: "rgba(246,196,88,0.28)",
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(246,196,88,0.30)", "rgba(246,196,88,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.4, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16 }}
        />
        <Text className="text-[14px] font-extrabold text-gold">★</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-[16px] font-semibold leading-[21px] text-foreground">
          {winner.chosenName}
        </Text>
        <Text className="mt-[3px] text-[13px] text-muted-foreground">{winner.campaign}</Text>
      </View>
      <View className="items-end gap-[3px]">
        <Text className="text-[15px] font-bold text-gold">{winner.prize}</Text>
        <Text className="text-[12px] text-muted-foreground">{winner.winDate}</Text>
      </View>
    </View>
  );
}
