import { View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";

import { InfoCard, Section } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { WinnerRow } from "@/components/quest/winner-card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/**
 * The public winners board. It renders exactly what the backend returned and nothing else: no placeholder winner, no
 * "example" row, no name typed in by hand. A record only exists here after that winner opted in.
 */
export default function PastWinnersScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const { winners } = useQuest();

  return (
    <QuestScreen title="Past winners" eyebrow="Consent only">
      {winners.length === 0 ? (
        <View className="items-center gap-item pt-group">
          <View className="mb-stack h-[72px] w-[72px] items-center justify-center rounded-full bg-secondary">
            <SymbolView
              {...symbolProps("trophy.fill")}
              size={34}
              tintColor={colors.primary}
              accessibilityLabel="Trophy"
            />
          </View>
          <Text className="text-center text-[22px] font-bold text-foreground">
            No public winners yet
          </Text>
          <Text className="max-w-[300px] text-center text-[15px] leading-[22px] text-muted-foreground">
            Winners appear here after they choose to be listed. This is the first campaign, so the
            board starts empty.
          </Text>
        </View>
      ) : (
        <View className="rounded-card bg-card px-inset">
          {winners.map((winner, index) => (
            <View key={winner.id} className={index === 0 ? undefined : "border-t border-border"}>
              <WinnerRow winner={winner} />
            </View>
          ))}
        </View>
      )}

      <Section title="What is public">
        <InfoCard>
          <View className="flex-row items-center gap-stack">
            <SymbolView
              {...symbolProps("lock.fill")}
              size={18}
              tintColor={colors.primary}
              accessibilityLabel="Privacy"
            />
            <Text className="text-[15px] font-semibold text-foreground">
              Only consented details are public
            </Text>
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            After a winner opts in, the board shows only their chosen name, campaign, prize and win
            date. Email, payout details and purchase screenshots are never shown.
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Opting in is not a condition of winning, and it can be turned off later from your
            account.
          </Text>
        </InfoCard>
      </Section>

      <Button variant="tinted" onPress={() => router.navigate("/account")}>
        Manage my board consent
      </Button>
    </QuestScreen>
  );
}
