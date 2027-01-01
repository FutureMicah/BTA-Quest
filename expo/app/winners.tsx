import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

import { DetailRow, Divider, IconTile, InfoCard, Pill, Section, Surface } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { WinnerRow } from "@/components/quest/winner-card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { currentCampaign } from "@/lib/quest/campaign";
import { prizeLine } from "@/lib/quest/format";
import { useQuest } from "@/lib/quest/state";
import { useQuestVisual } from "@/lib/quest/visual";

/**
 * The public winners board. It renders exactly what the backend returned and nothing else: no placeholder winner, no
 * "example" row, no name typed in by hand. A record only exists here after that winner opted in.
 */
export default function PastWinnersScreen() {
  const v = useQuestVisual();
  const router = useRouter();
  const { winners } = useQuest();
  const campaign = currentCampaign;

  return (
    <QuestScreen title="Past winners" eyebrow="Consent only">
      {winners.length === 0 ? (
        <Surface tone="gold" className="items-center px-inset py-group" padded={false}>
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(246,196,88,0.20)", "rgba(246,196,88,0)"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 190 }}
          />
          <IconTile icon="trophy.fill" tone="gold" size={78} />
          <Pill label="First campaign" tone="gold" dot />
          <Text className="text-center text-[24px] font-extrabold leading-[29px] tracking-[-0.5px] text-foreground">
            No public winners yet
          </Text>
          <Text className="max-w-[300px] text-center text-[15px] leading-[22px] text-muted-foreground">
            Winners appear here after they choose to be listed. This is the first campaign, so the
            board starts empty.
          </Text>
        </Surface>
      ) : (
        <Surface padded={false} className="px-inset">
          <View className="flex-row items-center justify-between py-item">
            <Text className="text-[12px] font-bold uppercase tracking-[1.6px] text-muted-foreground">
              {winners.length === 1 ? "1 winner" : `${winners.length} winners`}
            </Text>
            <Text className="text-[12px] font-semibold text-muted-foreground">{campaign.name}</Text>
          </View>
          <Divider />
          {winners.map((winner, index) => (
            <View
              key={winner.id}
              style={
                index === 0
                  ? undefined
                  : { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: v.card.line }
              }
            >
              <WinnerRow winner={winner} />
            </View>
          ))}
        </Surface>
      )}

      <Section title="What a win is">
        <InfoCard>
          <DetailRow label="Prize" value={prizeLine(campaign)} />
          <DetailRow label="Winners" value={`${campaign.winnersCount} per campaign`} />
          <Divider />
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Winners are paid cash and buy and register their own prop account, so the account is
            fully theirs. The app never holds a login for it.
          </Text>
        </InfoCard>
      </Section>

      <Section title="What is public">
        <InfoCard>
          <View className="flex-row items-center gap-stack">
            <IconTile icon="lock.fill" tone="violet" size={34} />
            <Text className="flex-1 text-[15px] font-bold text-foreground">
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
