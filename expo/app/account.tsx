import { useState, type ReactNode } from "react";
import { StyleSheet, Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { LinearGradient } from "expo-linear-gradient";

import { DetailRow, Divider, IconTile, InfoCard, Pill, Section, Surface } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { currentCampaign } from "@/lib/quest/campaign";
import { campaignDate, initials } from "@/lib/quest/format";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";

/**
 * Account screen. Email and password are the credentials the campaign will use; until the backend that owns them is
 * connected, the account lives on this device, keeps no password, and says so instead of pretending to have verified
 * an address it never emailed.
 */
export default function AccountScreen() {
  const colors = useThemeColors();
  const v = useQuestVisual();
  const router = useRouter();
  const quest = useQuest();
  const [mode, setMode] = useState<"signUp" | "signIn">("signUp");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const participant = quest.participant;

  const onCreate = () => {
    const result = quest.signUp({ email, displayName, password });
    setError(result.ok ? null : result.error);
    if (result.ok) setPassword("");
  };

  const onSignIn = () => {
    const result = quest.signIn({ email });
    setError(result.ok ? null : result.error);
  };

  if (participant) {
    return (
      <QuestScreen title="Your account" eyebrow={currentCampaign.organizer}>
        <Surface className="gap-inset">
          <View className="flex-row items-center gap-inset">
            <LinearGradient
              colors={[v.violet[0], v.violet[1]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                height: 58,
                width: 58,
                borderRadius: 29,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: "rgba(255,255,255,0.35)",
              }}
            >
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: -18,
                  right: -18,
                  height: 44,
                  width: 44,
                  borderRadius: 22,
                  backgroundColor: "rgba(255,255,255,0.26)",
                }}
              />
              <Text className="text-[20px] font-extrabold text-white">
                {initials(participant.displayName)}
              </Text>
            </LinearGradient>
            <View className="min-w-0 flex-1 gap-[2px]">
              <Text className="text-[19px] font-extrabold tracking-[-0.3px] text-foreground" numberOfLines={1}>
                {participant.displayName}
              </Text>
              <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
                {participant.email}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-stack">
            <Pill
              label={participant.enteredAt ? "Entered" : "Not entered"}
              tone={participant.enteredAt ? "positive" : "muted"}
              dot
            />
            <Pill
              label={participant.rulesAccepted ? "Rules accepted" : "Rules pending"}
              tone={participant.rulesAccepted ? "neutral" : "gold"}
            />
            {participant.referredByCode ? (
              <Pill label={`via ${participant.referredByCode}`} tone="muted" />
            ) : null}
          </View>

          <Divider />

          <View className="gap-stack">
            <DetailRow label="Referral code" value={participant.referralCode} />
            <DetailRow
              label="Referrals counted"
              value={`${quest.referrals} of ${currentCampaign.referralsRequired}`}
            />
            <DetailRow
              label="Rules accepted"
              value={participant.rulesAccepted ? participant.rulesAccepted.version : "Not yet"}
            />
            <DetailRow
              label="Joined"
              value={participant.enteredAt ? campaignDate(participant.enteredAt) : "Not entered"}
            />
          </View>

          {participant.referredByCode ? (
            <>
              <Divider />
              <Text className="text-[13px] text-muted-foreground">
                You joined through {participant.referredByCode}.
              </Text>
            </>
          ) : null}
        </Surface>

        <Button variant="tinted" onPress={() => router.navigate("/campaign")}>
          Open your checklist
        </Button>

        <Section
          title="Email verification"
          note="This build keeps the account on this device. The campaign backend sends the verification email and owns the password; nothing here stores one."
        >
          <InfoCard>
            <View className="flex-row items-center gap-stack">
              <IconTile icon="envelope.fill" tone="violet" size={34} />
              <Text className="flex-1 text-[15px] font-bold text-foreground">
                {participant.email} is not verified yet
              </Text>
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              A referral only counts once the person behind it verifies their email, so the counter
              stays at {quest.referrals} until verification is switched on.
            </Text>
          </InfoCard>
        </Section>

        <Section title="Winners board">
          <Surface className="gap-inset">
            <View className="flex-row items-center justify-between gap-item">
              <View className="flex-row items-center gap-stack">
                <IconTile icon="rosette" tone="gold" size={34} />
                <Text className="text-[15px] font-bold text-foreground">Show me if I win</Text>
              </View>
              <Switch
                value={participant.consentToWinnersBoard}
                onValueChange={quest.setConsent}
                trackColor={{ false: colors.secondary, true: colors.primary }}
                thumbColor={colors.background}
                accessibilityLabel="Show me on the winners board if I win"
              />
            </View>
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              Lists only your chosen name, the campaign, the prize and the date. Never your email or
              payout details.
            </Text>
            <Divider />
            <Text className="text-[13px] text-muted-foreground">
              {participant.consentToWinnersBoard
                ? "On. You can turn this off at any time and the board drops you."
                : "Off. Winning does not depend on this setting either way."}
            </Text>
          </Surface>
        </Section>

        <Section title="Rules">
          <InfoCard tone="inset">
            <Text className="text-[14px] leading-[20px] text-muted-foreground">
              {participant.rulesAccepted
                ? `Accepted version ${participant.rulesAccepted.version} on ${new Date(participant.rulesAccepted.at).toLocaleDateString("en-GB")}.`
                : "Not accepted yet. Entry needs it; a new rules version asks again."}
            </Text>
          </InfoCard>
        </Section>

        <Button variant="ghost" onPress={quest.signOut}>
          Sign out
        </Button>
      </QuestScreen>
    );
  }

  return (
    <QuestScreen
      title={mode === "signUp" ? "Create your account" : "Sign in"}
      eyebrow="Email and password"
    >
      <Surface className="gap-inset">
        <View className="flex-row items-center gap-stack">
          <View
            style={{
              height: 5,
              width: 5,
              borderRadius: 3,
              backgroundColor: colors.gold,
            }}
          />
          <Text className="text-[10px] font-bold uppercase tracking-[1.4px] text-muted-foreground">
            {mode === "signUp" ? "New account" : "Returning account"}
          </Text>
        </View>

        <Field label="Email">
          <Input
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError(null);
            }}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            placeholder="you@example.com"
            accessibilityLabel="Email"
          />
        </Field>

        {mode === "signUp" ? (
          <>
            <Field label="Name on the winners board">
              <Input
                value={displayName}
                onChangeText={(value) => {
                  setDisplayName(value);
                  setError(null);
                }}
                autoCapitalize="words"
                placeholder="e.g. Micah T."
                maxLength={24}
                accessibilityLabel="Name on the winners board"
              />
            </Field>
            <Field label="Password">
              <Input
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
                secureTextEntry
                autoComplete="new-password"
                placeholder="At least 8 characters"
                accessibilityLabel="Password"
              />
            </Field>
          </>
        ) : null}

        {error ? (
          <Text className="text-[14px] leading-[20px] font-semibold text-destructive">{error}</Text>
        ) : null}

        <Button className="mt-stack" onPress={mode === "signUp" ? onCreate : onSignIn}>
          {mode === "signUp" ? "Create account" : "Sign in on this device"}
        </Button>

        <Button variant="ghost" onPress={() => setMode(mode === "signUp" ? "signIn" : "signUp")}>
          {mode === "signUp" ? "I already have an account" : "Create a new account"}
        </Button>
      </Surface>

      {quest.pendingReferralCode ? (
        <InfoCard tone="gold">
          <View className="flex-row items-center gap-stack">
            <IconTile icon="person.badge.plus" tone="gold" size={34} />
            <Text className="flex-1 text-[15px] font-bold text-foreground">
              Invited by {quest.pendingReferralCode}
            </Text>
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            The code applies to the account you create now. It credits that person, not you.
          </Text>
        </InfoCard>
      ) : null}

      <InfoCard tone="inset">
        <View className="flex-row items-center gap-stack">
          <SymbolView {...symbolProps("iphone")} size={16} tintColor={colors.mutedForeground} />
          <Text className="flex-1 text-[14px] font-bold text-foreground">Kept on this device</Text>
        </View>
        <Text className="text-[14px] leading-[20px] text-muted-foreground">
          This build keeps your account on this device: the campaign backend that sends the
          verification email and owns the password is not connected yet. Your password is never
          stored here, and signing back in on this device reopens the same account.
        </Text>
        <Text className="text-[14px] leading-[20px] text-muted-foreground">
          Payout details are collected after the draw, in a separate secure step. This app never
          asks for them.
        </Text>
      </InfoCard>
    </QuestScreen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-stack">
      <Text className="text-[10px] font-bold uppercase tracking-[1.4px] text-muted-foreground">
        {label}
      </Text>
      {children}
    </View>
  );
}
