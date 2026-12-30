import { useRouter } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { InfoCard, Pill, ProgressBar, Section } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { WinnerCard } from "@/components/quest/winner-card";
import { Button } from "@/components/ui/Button";
import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import { currentCampaign, missingRequirements } from "@/lib/quest/campaign";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** A date the organizer has not set reads as "Not set yet", never as a plausible guess. */
function shortDate(iso: string | null): string {
  if (!iso) return "Not set";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: currentCampaign.timezone,
  });
}

function Step({ index, title, body }: { index: string; title: string; body: string }) {
  return (
    <View className="flex-row gap-item">
      <View className="h-[26px] w-[26px] items-center justify-center rounded-full bg-primary/15">
        <Text className="text-[13px] font-bold text-primary">{index}</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-[16px] font-semibold text-foreground">{title}</Text>
        <Text className="mt-[2px] text-[15px] leading-[21px] text-muted-foreground">{body}</Text>
      </View>
    </View>
  );
}

/** One campaign fact. The label is held to one line and shrinks, so a long word never breaks mid-word. */
function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-w-0 flex-1 rounded-control bg-secondary px-[10px] py-[10px]">
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        className="text-[11px] font-semibold uppercase tracking-[0.6px] text-muted-foreground"
      >
        {label}
      </Text>
      <Text numberOfLines={1} className="mt-[3px] text-[16px] font-semibold text-foreground">
        {value}
      </Text>
    </View>
  );
}

export default function QuestHomeScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const quest = useQuest();

  const campaign = currentCampaign;
  const missing = missingRequirements(campaign);
  const entered = Boolean(quest.participant?.enteredAt);
  const statusLabel = entered
    ? "You're entered"
    : quest.entryOpen
      ? "Entry open"
      : "Setup in progress";
  const cta = quest.participant
    ? entered
      ? "View your entry"
      : "Continue your entry"
    : "Create your account";

  return (
    <QuestScreen title={campaign.name} eyebrow={`${campaign.organizer} giveaway`}>
      <View className="gap-item rounded-hero border border-border bg-card p-margin">
        <View className="h-[3px] w-[46px] rounded-full bg-primary" />
        <Pill label={statusLabel} tone={entered || quest.entryOpen ? "positive" : "muted"} />

        <View className="flex-row items-baseline gap-stack">
          <DisplayText size={64} weight="800" className="text-foreground">
            {String(campaign.winnersCount)}
          </DisplayText>
          <Text className="pb-[10px] text-[17px] font-semibold text-muted-foreground">
            cash winners
          </Text>
        </View>

        <Text className="text-[15px] leading-[21px] text-foreground/90">
          {campaign.prize.note}.
        </Text>

        <View className="mt-stack flex-row gap-stack">
          <Tile label="Referrals" value={String(campaign.referralsRequired)} />
          <Tile label="Draw" value={shortDate(campaign.drawAt)} />
          <Tile
            label="Eligible"
            value={
              campaign.countries.length > 0 ? `${campaign.countries.length} countries` : "Not set"
            }
          />
        </View>

        <Button
          className="mt-stack"
          onPress={() => router.navigate(quest.participant ? "/campaign" : "/account")}
        >
          {cta}
        </Button>
      </View>

      {quest.participant ? (
        <View className="gap-stack rounded-card bg-card p-inset">
          <View className="flex-row items-center justify-between">
            <Text className="text-[15px] font-semibold text-foreground">
              {quest.progress.done} of {quest.progress.total} required steps
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.navigate("/campaign")}>
              <Text className="text-[13px] font-semibold text-primary">Open tasks</Text>
            </Pressable>
          </View>
          <ProgressBar value={quest.progress.done} total={quest.progress.total} />
        </View>
      ) : null}

      {missing.length > 0 ? (
        <InfoCard>
          <View className="flex-row items-center gap-[8px]">
            <SymbolView
              {...symbolProps("exclamationmark.triangle.fill")}
              size={18}
              tintColor={colors.primary}
            />
            <Text className="text-[15px] font-semibold text-foreground">
              The organizer is still finishing the rules
            </Text>
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Not set yet: {missing.join(", ")}. Entry opens once every one of those is filled in, so
            nobody accepts a rule that does not exist yet.
          </Text>
        </InfoCard>
      ) : null}

      <Section title="How the giveaway works">
        <InfoCard>
          <Step
            index="1"
            title="Make your account"
            body="One account per person, with an email you can verify and the name you want on the winners board."
          />
          <Step
            index="2"
            title="Finish the tasks"
            body={`Follow the accounts, repost and comment on the campaign post, and refer ${campaign.referralsRequired} verified people through your link.`}
          />
          <Step
            index="3"
            title="The draw picks the winners"
            body={`When entry closes, ${campaign.winnersCount} winners are drawn at random from every valid entry. Each winner is paid so they buy and register their own prop account.`}
          />
        </InfoCard>
      </Section>

      <Section
        title="Past winners"
        action={
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/winners")}>
            <Text className="text-[13px] font-semibold text-primary">See board</Text>
          </Pressable>
        }
      >
        {quest.winners.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            {quest.winners.map((winner) => (
              <WinnerCard key={winner.id} winner={winner} />
            ))}
          </ScrollView>
        ) : (
          <InfoCard>
            <Text className="text-[15px] font-semibold text-foreground">No public winners yet</Text>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              This is the first campaign, so the board is empty. Winners only appear after they
              choose to be listed, and only their chosen name, prize and date are ever shown.
            </Text>
          </InfoCard>
        )}
      </Section>

      <Section
        title="Worth knowing"
        note="The full rules live on the tasks screen, next to the checklist you accept."
      >
        <InfoCard>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.referralDisclosure}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.purchaseProofNote}
          </Text>
        </InfoCard>
      </Section>
    </QuestScreen>
  );
}
