import { useState } from "react";
import { Pressable, Share, View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";

import { InfoCard, Pill, ProgressBar, Section } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { TaskRow } from "@/components/quest/task-row";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { currentCampaign, futureEligibilityTask } from "@/lib/quest/campaign";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** A time the organizer sets reads in the campaign's timezone; an unset one says so. */
function when(iso: string | null): string {
  if (!iso) return "Not set yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Not set yet";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: currentCampaign.timezone,
  });
}

/**
 * The tasks screen: the checklist, the entry decision and the rules.
 *
 * Everything a participant must satisfy is read from `lib/quest/campaign.ts`, so an organizer changes the campaign in
 * one file instead of hunting through components.
 */
export default function CampaignScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const quest = useQuest();
  const [feedback, setFeedback] = useState<string | null>(null);

  const campaign = currentCampaign;
  const participant = quest.participant;
  const signedIn = Boolean(participant);
  const entered = Boolean(participant?.enteredAt);

  const onShare = () => {
    if (!participant) return;
    void Share.share({
      message: `Join BlackTrade Quest, the ${campaign.organizer} giveaway: ${campaign.winnersCount} winners get paid to buy their own prop account. Use my code ${participant.referralCode} when you sign up.`,
    });
  };

  const onEnter = () => {
    const result = quest.enterCampaign();
    setFeedback(
      result.ok ? "You're entered. The draw picks from every valid entry." : result.error,
    );
  };

  return (
    <QuestScreen title="Your entry" eyebrow={`${campaign.name} checklist`}>
      <View className="gap-stack rounded-card bg-card p-inset">
        <View className="flex-row items-center justify-between">
          <Pill
            label={entered ? "Entered" : quest.entryOpen ? "Not entered yet" : "Entry not open"}
            tone={entered ? "positive" : quest.entryOpen ? "accent" : "muted"}
          />
          <Text className="text-[13px] text-muted-foreground">
            {quest.progress.done} of {quest.progress.total} required
          </Text>
        </View>
        <ProgressBar value={quest.progress.done} total={quest.progress.total} />

        {entered ? null : (
          <View className="gap-item">
            {quest.blockers.map((blocker) => (
              <View key={blocker.label} className="flex-row items-start gap-stack">
                <View className="pt-[7px]">
                  <View className="h-[7px] w-[7px] rounded-full bg-primary/70" />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[15px] font-semibold text-foreground">{blocker.label}</Text>
                  <Text className="text-[14px] leading-[20px] text-muted-foreground">
                    {blocker.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {feedback ? (
          <Text className="text-[14px] leading-[20px] text-primary">{feedback}</Text>
        ) : null}

        {!signedIn ? (
          <Button className="mt-stack" onPress={() => router.navigate("/account")}>
            Create your account
          </Button>
        ) : entered ? (
          <View className="mt-stack flex-row items-center gap-stack">
            <SymbolView
              {...symbolProps("checkmark.circle.fill")}
              size={20}
              tintColor={colors.primary}
            />
            <Text className="flex-1 text-[14px] leading-[20px] text-muted-foreground">
              Your entry is in. Payout details are collected after the draw, in a separate secure
              step; this app never stores them.
            </Text>
          </View>
        ) : (
          <Button className="mt-stack" onPress={onEnter}>
            Enter the giveaway
          </Button>
        )}
      </View>

      <Section
        title="Tasks"
        note={
          campaign.tasks.some((task) => task.proof === "review")
            ? "A task marked done goes to the organizer for review. Nothing is confirmed until they approve it."
            : undefined
        }
      >
        <View className="gap-item">
          {quest.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              referrals={quest.referrals}
              referralsRequired={campaign.referralsRequired}
              signedIn={signedIn}
              onSubmit={(taskId) => {
                const result = quest.submitTask(taskId);
                if (!result.ok) setFeedback(result.error);
              }}
              onWithdraw={quest.withdrawTask}
            />
          ))}
        </View>
      </Section>

      <Section
        title="Your referral code"
        note="A referral only counts once a new person signs up and verifies their email. Until the campaign backend is connected this counter is local to your device and is not a verified referral; the invite link goes live with the backend, so share the code for now."
      >
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-[13px] font-semibold uppercase tracking-[1px] text-muted-foreground">
            Your code
          </Text>
          <Text className="text-[28px] font-bold tracking-[2px] text-foreground">
            {participant ? participant.referralCode : "Sign in first"}
          </Text>
          <View className="flex-row items-center gap-item">
            <Button variant="tinted" className="flex-1" disabled={!participant} onPress={onShare}>
              Share my code
            </Button>
            <Text className="text-[13px] text-muted-foreground">
              {quest.referrals}/{campaign.referralsRequired} counted
            </Text>
          </View>
        </View>
      </Section>

      <Section title="Rules">
        <InfoCard>
          <View className="gap-stack">
            <Rule
              label="Winners"
              value={`${campaign.winnersCount}, drawn at random from valid entries`}
            />
            <Rule label="Entry fee" value={campaign.entryFeeNote} />
            <Rule
              label="Referrals"
              value={`${campaign.referralsRequired} new verified people through your link. Self-referrals and duplicates do not count.`}
            />
            <Rule
              label="Eligible countries"
              value={campaign.countries.length > 0 ? campaign.countries.join(", ") : "Not set yet"}
            />
            <Rule
              label="Minimum age"
              value={campaign.minimumAge === null ? "Not set yet" : `${campaign.minimumAge}+`}
            />
            <Rule label="Entry opens" value={when(campaign.opensAt)} />
            <Rule label="Entry closes" value={when(campaign.closesAt)} />
            <Rule label="Draw" value={when(campaign.drawAt)} />
            <Rule label="Rules version" value={campaign.rulesVersion} />
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.referralDisclosure}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {campaign.purchaseProofNote}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Disqualification and replacement rules are published by the organizer with the campaign;
            this app only enforces what is written above.
          </Text>
        </InfoCard>

        <View className="mt-item gap-item rounded-card bg-card p-inset">
          <Text className="text-[15px] font-semibold text-foreground">
            Accept the rules for {campaign.rulesVersion}
          </Text>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            {participant?.rulesAccepted
              ? `Accepted on ${new Date(participant.rulesAccepted.at).toLocaleDateString("en-GB")}. A new rules version asks again.`
              : "Entry needs this. Accepting is recorded per version, so a later change asks you again."}
          </Text>
          {!participant ? (
            <Button variant="tinted" onPress={() => router.navigate("/account")}>
              Create your account
            </Button>
          ) : participant.rulesAccepted ? (
            <View className="flex-row items-center gap-stack">
              <SymbolView
                {...symbolProps("checkmark.circle.fill")}
                size={18}
                tintColor={colors.primary}
              />
              <Text className="text-[14px] font-semibold text-primary">Rules accepted</Text>
            </View>
          ) : (
            <Button variant="tinted" onPress={() => quest.acceptRules()}>
              I accept these rules
            </Button>
          )}
        </View>
      </Section>

      <Section title="After you win">
        <InfoCard>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Winners are paid cash so each one buys and registers their own prop account. The account
            is fully theirs, which is why the app never asks for it before the draw.
          </Text>
          <View className="gap-[6px] rounded-control bg-secondary p-item">
            <View className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("gift.fill")} size={18} tintColor={colors.primary} />
              <Text className="text-[15px] font-semibold text-foreground">
                {futureEligibilityTask.title}
              </Text>
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              {futureEligibilityTask.detail}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.navigate("/account")}>
              <Text className="text-[13px] font-semibold text-primary">
                Manage what shows on the winners board
              </Text>
            </Pressable>
          </View>
        </InfoCard>
      </Section>
    </QuestScreen>
  );
}

function Rule({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between gap-item">
      <Text className="text-[14px] text-muted-foreground">{label}</Text>
      <Text className="max-w-[62%] text-right text-[14px] font-semibold text-foreground">
        {value}
      </Text>
    </View>
  );
}
