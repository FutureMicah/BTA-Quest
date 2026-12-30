import { View } from "react-native";
import { SymbolView } from "expo-symbols";

import type { PublicWinner } from "@/lib/quest/types";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { Text } from "../ui/Text";

/**
 * A winner as the board shows them. The record only ever carries what the winner agreed to publish: chosen name,
 * campaign, prize and win date. An email, a payout account or a purchase screenshot is never part of this type.
 */
export function WinnerCard({ winner }: { winner: PublicWinner }) {
  const colors = useThemeColors();

  return (
    <View className="w-[220px] gap-stack rounded-card bg-card p-inset">
      <View className="h-[36px] w-[36px] items-center justify-center rounded-full bg-primary/15">
        <SymbolView {...symbolProps("rosette")} size={20} tintColor={colors.primary} />
      </View>
      <View>
        <Text className="text-[17px] font-semibold text-foreground">{winner.chosenName}</Text>
        <Text className="mt-[2px] text-[14px] text-muted-foreground">{winner.campaign}</Text>
      </View>
      <View className="mt-auto flex-row items-center justify-between">
        <Text className="text-[15px] font-semibold text-primary">{winner.prize}</Text>
        <Text className="text-[13px] text-muted-foreground">{winner.winDate}</Text>
      </View>
    </View>
  );
}

/** A past winner as one row, for the full board. */
export function WinnerRow({ winner }: { winner: PublicWinner }) {
  return (
    <View className="min-h-[64px] flex-row items-center justify-between py-[16px]">
      <View className="min-w-0 flex-1 pr-item">
        <Text className="text-[17px] font-semibold text-foreground">{winner.chosenName}</Text>
        <Text className="mt-[4px] text-[15px] text-muted-foreground">{winner.campaign}</Text>
      </View>
      <View className="items-end gap-[4px]">
        <Text className="text-[17px] font-semibold text-foreground">{winner.prize}</Text>
        <Text className="text-[13px] text-muted-foreground">{winner.winDate}</Text>
      </View>
    </View>
  );
}
