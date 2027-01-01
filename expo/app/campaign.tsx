import { useState } from "react";
import { Pressable, Share, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { LinearGradient } from "expo-linear-gradient";

import { ProgressRing } from "@/components/native";
import {
  DetailRow,
  Divider,
  IconTile,
  InfoCard,
  Pill,
  Section,
  SegmentedRail,
  Surface,
} from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { TaskRow } from "@/components/quest/task-row";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { currentCampaign, futureEligibilityTask } from "@/lib/quest/campaign";
import { campaignDateTime } from "@/lib/quest/format";
import { isTaskDone } from "@/lib/quest/progress";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

/**
 * The tasks screen: the checklist, the entry decision and the rules.
 *
 * Everything a participant must satisfy is read from `lib/quest/campaign.ts`, so an organizer changes the campaign in
 * one file instead of hunting through components.
 */
export default function CampaignScreen() {
  const colors = useThemeColors();
  const v = useQuestVisual();
  const router = useRouter();
  const quest = useQuest();
  const [feedback, setFeedback] = useState<string | null>(null);

  const campaign = currentCampaign;
  const participant = quest.participant;
  const signedIn = Boolean(participant);
  const entered = Boolean(participant?.enteredAt);

  const rows = quest.tasks.map((task, index) => ({ task, index }));
  const pending = rows.filter((row) => !isTaskDone(row.task, participant));
  const finished = rows.filter((row) => isTaskDone(row.task, participant));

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
      <Surface className="gap-inset">
        <View className="flex-row items-center justify-between">
          <Pill
            label={entered ? "Entered" : quest.entryOpen ? "Not entered yet" : "Entry not open"}
            tone={entered ? "positive" : quest.entryOpen ? "accent" : "muted"}
            dot
          />
          <Text className="text-[12px] font-bold uppercase tracking-[1.4px] text-muted-foreground">
            {quest.progress.done} of {quest.progress.total} required
          </Text>
        </View>

        <View className="flex-row items-center gap-inset">
          <ProgressRing
            progress={quest.progress.total > 0 ? quest.progress.done / quest.progress.total : 0}
            size={92}
            label={`${quest.progress.done}/${quest.progress.total}`}
            accessibilityLabel={`${quest.progress.done} of ${quest.progress.total} required steps done`}
          />
          <View className="min-w-0 flex-1">
            <Text className="text-[18px] font-extrabold leading-[23px] tracking-[-0.4px] text-foreground">
              {entered ? "Your entry is in" : "Entry needs every step below"}
            </Text>
            <Text className="mt-[4px] text-[13px] leading-[19px] text-muted-foreground">
              {entered
                ? "Payout details are collected after the draw, in a separate secure step; this app never stores them."
                : "A required task blocks entry until it is submitted, and nothing is confirmed until the organizer reviews it."}
            </Text>
          </View>
        </View>

        <SegmentedRail done={quest.progress.done} total={quest.progress.total} />

        {!entered && quest.blockers.length > 0 ? (
          <View
            className="gap-item rounded-control p-item"
            style={{
              backgroundColor: "rgba(185,140,255,0.08)",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: "rgba(185,140,255,0.24)",
            }}
          >
            {quest.blockers.map((blocker) => (
              <View key={blocker.label} className="flex-row items-start gap-stack">
                <View className="pt-[7px]">
                  <View
                    style={{
                      height: 6,
                      width: 6,
                      borderRadius: 3,
                      backgroundColor: colors.primary,
                    }}
                  />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[14px] font-bold text-foreground">{blocker.label}</Text>
                  <Text className="mt-[1px] text-[13px] leading-[19px] text-muted-foreground">
                    {blocker.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {feedback ? (
          <Text className="text-[14px] leading-[20px] font-semibold text-primary">{feedback}</Text>
        ) : null}

        {!signedIn ? (
          <Button onPress={() => router.navigate("/account")}>Create your account</Button>
        ) : entered ? (
          <View className="flex-row items-center gap-stack">
            <SymbolView
              {...symbolProps("checkmark.seal.fill")}
              size={20}
              tintColor={colors.gold}
            />
            <Text className="flex-1 text-[14px] leading-[20px] text-muted-foreground">
              You are on the entry list for the draw.
            </Text>
          </View>
        ) : (
          <Button disabled={!quest.entryOpen} onPress={onEnter}>
            {quest.entryOpen ? "Enter the giveaway" : "Entry is not open yet"}
          </Button>
        )}
      </Surface>

      <Section
        title="Left to do"
        note={
          campaign.tasks.some((task) => task.proof === "review")
            ? "A task marked done goes to the organizer for review. Nothing is confirmed until they approve it."
            : undefined
        }
      >
        <View className="gap-item">
          {pending.length === 0 ? (
            <InfoCard>
              <View className="flex-row items-center gap-stack">
                <IconTile icon="checkmark.circle.fill" tone="violet" size={34} />
                <Text className="flex-1 text-[15px] font-bold text-foreground">
                  Nothing left to submit
                </Text>
              </View>
              <Text className="text-[14px] leading-[20px] text-muted-foreground">
                Every task here has been submitted. Anything marked in review is waiting on the
                organizer.
              </Text>
            </InfoCard>
          ) : (
            pending.map((row) => (
              <TaskRow
                key={row.task.id}
                task={row.task}
                index={row.index}
                referrals={quest.referrals}
                referralsRequired={campaign.referralsRequired}
                signedIn={signedIn}
                onSubmit={(taskId) => {
                  const result = quest.submitTask(taskId);
                  if (!result.ok) setFeedback(result.error);
                }}
                onWithdraw={quest.withdrawTask}
              />
            ))
          )}
        </View>
      </Section>

      {finished.length > 0 ? (
        <Section title="Done">
          <View className="gap-item">
            {finished.map((row) => (
              <TaskRow
                key={row.task.id}
                task={row.task}
                index={row.index}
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
      ) : null}

      <Section
        title="Your referral code"
        note="A referral only counts once a new person signs up and verifies their email. Until the campaign backend is connected this counter is local to your device and is not a verified referral; the invite link goes live with the backend, so share the code for now."
      >
        <Surface padded={false} className="p-inset gap-inset">
          <LinearGradient
            pointerEvents="none"
            colors={[v.gold[0], v.gold[1], v.gold[2]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3 }}
          />
          <Text className="text-[10px] font-bold uppercase tracking-[1.6px] text-muted-foreground">
            Your code
          </Text>
          <Text className="text-[32px] font-extrabold leading-[38px] tracking-[4px] text-foreground">
            {participant ? participant.referralCode : "Sign in first"}
          </Text>
          <Divider />
          <View className="flex-row items-center justify-between gap-item">
            <View className="min-w-0 flex-1">
              <Text className="text-[13px] font-semibold text-foreground">
                {quest.referrals} of {campaign.referralsRequired} counted
              </Text>
              <Text className="mt-[2px] text-[12px] text-muted-foreground">
                Local to this device
              </Text>
            </View>
            <Button
              variant="tinted"
              className="min-h-[40px] px-3"
              disabled={!participant}
              onPress={onShare}
            >
              Share my code
            </Button>
          </View>
        </Surface>
      </Section>

      <Section title="Rules">
        <InfoCard>
          <View className="gap-stack">
            <DetailRow
              label="Winners"
              value={`${campaign.winnersCount}, drawn at random from valid entries`}
            />
            <DetailRow label="Entry fee" value={campaign.entryFeeNote} />
            <DetailRow
              label="Referrals"
              value={`${campaign.referralsRequired} new verified people through your link. Self-referrals and duplicates do not count.`}
            />
            <DetailRow
              label="Eligible countries"
              value={
                campaign.countries.length > 0 ? campaign.countries.join(", ") : "Not set yet"
              }
            />
            <DetailRow
              label="Minimum age"
              value={campaign.minimumAge === null ? "Not set yet" : `${campaign.minimumAge}+`}
            />
            <DetailRow label="Entry opens" value={campaignDateTime(campaign.opensAt)} />
            <DetailRow label="Entry closes" value={campaignDateTime(campaign.closesAt)} />
            <DetailRow label="Draw" value={campaignDateTime(campaign.drawAt)} />
            <DetailRow label="Rules version" value={campaign.rulesVersion} />
          </View>
          <Divider />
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

        <Surface tone="inset" className="gap-inset">
          <View className="flex-row items-center gap-stack">
            <IconTile
              icon={participant?.rulesAccepted ? "checkmark.seal.fill" : "doc.text"}
              tone={participant?.rulesAccepted ? "violet" : "plain"}
              size={34}
            />
            <Text className="flex-1 text-[15px] font-bold text-foreground">
              Accept the rules for {campaign.rulesVersion}
            </Text>
          </View>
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
            <Text className="text-[14px] font-bold text-primary">Rules accepted</Text>
          ) : (
            <Button variant="tinted" onPress={() => quest.acceptRules()}>
              I accept these rules
            </Button>
          )}
        </Surface>
      </Section>

      <Section title="After you win">
        <InfoCard>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            Winners are paid cash so each one buys and registers their own prop account. The account
            is fully theirs, which is why the app never asks for it before the draw.
          </Text>
          <View className="gap-[6px] rounded-control bg-secondary p-item">
            <View className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("gift.fill")} size={18} tintColor={colors.gold} />
              <Text className="flex-1 text-[15px] font-bold text-foreground">
                {futureEligibilityTask.title}
              </Text>
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              {futureEligibilityTask.detail}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.navigate("/account")}>
              <Text className="text-[13px] font-bold text-primary">
                Manage what shows on the winners board
              </Text>
            </Pressable>
          </View>
        </InfoCard>
      </Section>
    </QuestScreen>
  );
}
