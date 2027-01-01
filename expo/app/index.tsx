import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";

import { IconTile, InfoCard, Section, Surface } from "@/components/quest/bits";
import { QuestHero } from "@/components/quest/hero";
import { ProgressCard } from "@/components/quest/progress-card";
import { QuestScreen } from "@/components/quest/screen";
import { Steps } from "@/components/quest/steps";
import { WinnerCard } from "@/components/quest/winner-card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { currentCampaign, missingRequirements } from "@/lib/quest/campaign";
import { campaignDay, prizeLine } from "@/lib/quest/format";
import { isTaskDone } from "@/lib/quest/progress";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/**
 * The home screen: the campaign in one glance, then the shortest path into it.
 *
 * A signed-out visitor gets the three steps and one button. A signed-in entrant gets their own progress and the next
 * thing outstanding. Nothing on this screen claims a verified referral, a live account or a draw that has not
 * happened; those arrive with the backend.
 */
export default function QuestHomeScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const quest = useQuest();

  const campaign = currentCampaign;
  const participant = quest.participant;
  const entered = Boolean(participant?.enteredAt);
  const missing = missingRequirements(campaign);
  const next =
    quest.tasks.find((task) => task.required && !isTaskDone(task, participant))?.title ?? null;

  const badge = entered ? "You're entered" : quest.entryOpen ? "Entry open" : "Entry not open";
  const actionLabel = !participant
    ? "Create your account"
    : entered
      ? "See your checklist"
      : "Finish your entry";

  return (
    <QuestScreen title={campaign.name} eyebrow={`${campaign.organizer} giveaway`}>
      <QuestHero
        badge={badge}
        badgeTone={entered ? "gold" : "neutral"}
        value={String(campaign.winnersCount)}
        valueCaption="cash winners"
        note={prizeLine(campaign)}
        facts={[
          { label: "Referrals", value: `${campaign.referralsRequired} each` },
          { label: "Entries close", value: campaignDay(campaign.closesAt) },
          { label: "Draw", value: campaignDay(campaign.drawAt) },
        ]}
        actionLabel={actionLabel}
        onAction={() => router.navigate(participant ? "/campaign" : "/account")}
      />

      {participant ? (
        <ProgressCard
          done={quest.progress.done}
          total={quest.progress.total}
          next={next}
          actionLabel="Open the checklist"
          onAction={() => router.navigate("/campaign")}
        />
      ) : (
        <Section title="How entry works">
          <Surface className="gap-inset">
            <Steps
              items={[
                {
                  title: "Create your account",
                  body: "An email and the name you want on the board. The account stays on this device until the campaign backend is connected.",
                },
                {
                  title: "Finish the checklist",
                  body: `${campaign.referralsRequired} new people through your code, plus the follows and posts on the tasks screen.`,
                },
                {
                  title: "Wait for the draw",
                  body: `${campaign.winnersCount} winners are drawn at random from valid entries, and each is paid cash to buy their own prop account.`,
                },
              ]}
            />
            <Button onPress={() => router.navigate("/account")}>Create your account</Button>
          </Surface>
        </Section>
      )}

      <Section
        title="The board"
        action={
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/winners")}>
            <Text className="text-[13px] font-bold text-primary">See all</Text>
          </Pressable>
        }
      >
        {quest.winners.length === 0 ? (
          <Surface tone="gold" className="gap-inset">
            <View className="flex-row items-center gap-inset">
              <IconTile icon="trophy.fill" tone="gold" size={44} />
              <View className="min-w-0 flex-1">
                <Text className="text-[16px] font-bold tracking-[-0.2px] text-foreground">
                  The board starts empty
                </Text>
                <Text className="mt-[3px] text-[13px] leading-[19px] text-muted-foreground">
                  This is the first campaign.
                </Text>
              </View>
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              Winners appear here only after they choose to be listed, and only their chosen name,
              prize and date are shown.
            </Text>
          </Surface>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            {quest.winners.map((winner) => (
              <WinnerCard key={winner.id} winner={winner} />
            ))}
          </ScrollView>
        )}
      </Section>

      <Section title="Worth knowing">
        <InfoCard tone="inset">
          <View className="flex-row items-center gap-stack">
            <SymbolView {...symbolProps("info.circle")} size={16} tintColor={colors.mutedForeground} />
            <Text className="flex-1 text-[15px] font-semibold text-foreground">
              {campaign.entryFeeNote}
            </Text>
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.referralDisclosure}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.purchaseProofNote}
          </Text>
        </InfoCard>
      </Section>

      {missing.length > 0 ? (
        <Section title="This build">
          <InfoCard tone="inset">
            <View className="flex-row items-center gap-stack">
              <SymbolView
                {...symbolProps("wrench.and.screwdriver")}
                size={16}
                tintColor={colors.gold}
              />
              <Text className="flex-1 text-[15px] font-semibold text-foreground">
                Running on this device
              </Text>
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              Accounts, referral counts and the draw are preview responses here. They become real
              when the campaign backend is connected, so nothing on this screen is a live entry.
            </Text>
          </InfoCard>
        </Section>
      ) : null}
    </QuestScreen>
  );
}
