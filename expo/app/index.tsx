import { FlatList, Platform, Text, View } from "react-native";
import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useThemeColors } from "@/lib/theme";
import { symbolProps } from "@/lib/symbols";

type PublicWinnerRecord = {
  id: string;
  chosenName: string;
  campaign: string;
  prize: string;
  winDate: string;
};

// Only consented, public-safe fields belong in this collection. Real records are not connected yet.
const publicWinners: PublicWinnerRecord[] = [];

function WinnerRow({ winner }: { winner: PublicWinnerRecord }) {
  const colors = useThemeColors();

  return (
    <View className="min-h-[64px] flex-row items-center justify-between py-[16px]">
      <View className="min-w-0 flex-1 pr-[12px]">
        <Text className="text-[17px] font-semibold text-foreground">{winner.chosenName}</Text>
        <Text className="mt-[4px] text-[15px] text-muted-foreground">{winner.campaign}</Text>
      </View>
      <View className="items-end gap-[4px]">
        <Text className="text-[17px] font-semibold text-foreground">{winner.prize}</Text>
        <Text style={{ color: colors.mutedForeground, fontSize: 15 }}>{winner.winDate}</Text>
      </View>
    </View>
  );
}

function EmptyWinners() {
  const colors = useThemeColors();

  return (
    <View className="w-full items-center gap-[12px] px-[4px]">
      <View className="mb-[8px] h-[72px] w-[72px] items-center justify-center rounded-full bg-secondary">
        <SymbolView
          {...symbolProps("trophy.fill")}
          size={34}
          tintColor={colors.primary}
          accessibilityLabel="Trophy"
        />
      </View>
      <Text accessibilityRole="header" className="text-center text-[22px] font-bold text-foreground">
        No public winners yet
      </Text>
      <Text className="max-w-[300px] text-center text-[15px] leading-[22px] text-muted-foreground">
        Winners appear here after they choose to be listed.
      </Text>

      <View className="mt-[20px] w-full max-w-[340px] rounded-card bg-card p-[16px]">
        <View className="mb-[8px] flex-row items-center">
          <SymbolView
            {...symbolProps("lock.fill")}
            size={18}
            tintColor={colors.primary}
            accessibilityLabel="Privacy"
          />
          <Text className="ml-[8px] text-[15px] font-semibold text-card-foreground">
            Only consented details are public
          </Text>
        </View>
        <Text className="text-[15px] leading-[22px] text-muted-foreground">
          After a winner opts in, we show only their chosen name, campaign, prize and win date. We never show email,
          payout details or purchase screenshots.
        </Text>
      </View>
    </View>
  );
}

export default function PastWinnersScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: "Past winners",
          headerShown: true,
          headerLargeTitleEnabled: true,
          headerLargeTitleShadowVisible: false,
          headerShadowVisible: false,
          headerTintColor: colors.foreground,
          headerTitleStyle: { color: colors.foreground },
          headerLargeTitleStyle: { color: colors.foreground },
          headerStyle: Platform.OS === "web" ? { backgroundColor: colors.background } : undefined,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: publicWinners.length === 0 ? "center" : "flex-start",
          paddingHorizontal: space.margin,
          paddingTop: space.group,
          paddingBottom: Math.max(insets.bottom, space.group),
        }}
        data={publicWinners}
        keyExtractor={(winner) => winner.id}
        renderItem={({ item }) => <WinnerRow winner={item} />}
        ListEmptyComponent={<EmptyWinners />}
      />
    </View>
  );
}
