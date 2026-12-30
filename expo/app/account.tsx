import { useState, type ReactNode } from "react";
import { Switch, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { InfoCard, Pill, Section } from "@/components/quest/bits";
import { QuestScreen } from "@/components/quest/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { currentCampaign } from "@/lib/quest/campaign";
import { useQuest } from "@/lib/quest/state";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/**
 * Account screen. Email and password are the credentials the campaign will use; until the backend that owns them is
 * connected, the account lives on this device, keeps no password, and says so instead of pretending to have verified
 * an address it never emailed.
 */
export default function AccountScreen() {
  const colors = useThemeColors();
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
        <View className="gap-stack rounded-card bg-card p-inset">
          <View className="flex-row items-center justify-between">
            <Text className="text-[19px] font-semibold text-foreground">
              {participant.displayName}
            </Text>
            <Pill
              label={participant.enteredAt ? "Entered" : "Not entered"}
              tone={participant.enteredAt ? "positive" : "muted"}
            />
          </View>
          <Text className="text-[15px] text-muted-foreground">{participant.email}</Text>
          <View className="mt-stack flex-row items-center justify-between rounded-control bg-secondary px-item py-[10px]">
            <Text className="text-[14px] font-semibold text-foreground">Referral code</Text>
            <Text className="text-[14px] font-bold tracking-[1px] text-primary">
              {participant.referralCode}
            </Text>
          </View>
          <View className="flex-row items-center justify-between rounded-control bg-secondary px-item py-[10px]">
            <Text className="text-[14px] font-semibold text-foreground">Referrals counted</Text>
            <Text className="text-[14px] text-foreground">
              {quest.referrals} of {currentCampaign.referralsRequired}
            </Text>
          </View>
          {participant.referredByCode ? (
            <Text className="text-[13px] text-muted-foreground">
              You joined through {participant.referredByCode}.
            </Text>
          ) : null}
        </View>

        <Section
          title="Email verification"
          note="This build keeps the account on this device. The campaign backend sends the verification email and owns the password; nothing here stores one."
        >
          <InfoCard>
            <View className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("envelope.fill")} size={18} tintColor={colors.primary} />
              <Text className="text-[15px] font-semibold text-foreground">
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
          <View className="gap-item rounded-card bg-card p-inset">
            <View className="flex-row items-center justify-between gap-item">
              <View className="min-w-0 flex-1">
                <Text className="text-[15px] font-semibold text-foreground">Show me if I win</Text>
                <Text className="mt-[2px] text-[14px] leading-[20px] text-muted-foreground">
                  Lists only your chosen name, the campaign, the prize and the date. Never your
                  email or payout details.
                </Text>
              </View>
              <Switch
                value={participant.consentToWinnersBoard}
                onValueChange={quest.setConsent}
                trackColor={{ false: colors.secondary, true: colors.primary }}
                thumbColor={colors.background}
                accessibilityLabel="Show me on the winners board if I win"
              />
            </View>
            <Text className="text-[13px] text-muted-foreground">
              {participant.consentToWinnersBoard
                ? "On. You can turn this off at any time and the board drops you."
                : "Off. Winning does not depend on this setting either way."}
            </Text>
          </View>
        </Section>

        <Section title="Rules">
          <InfoCard>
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
      <View className="gap-item rounded-card bg-card p-inset">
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
          <Text className="text-[14px] leading-[20px] text-destructive">{error}</Text>
        ) : null}

        <Button className="mt-stack" onPress={mode === "signUp" ? onCreate : onSignIn}>
          {mode === "signUp" ? "Create account" : "Sign in on this device"}
        </Button>

        <Button variant="ghost" onPress={() => setMode(mode === "signUp" ? "signIn" : "signUp")}>
          {mode === "signUp" ? "I already have an account" : "Create a new account"}
        </Button>
      </View>

      {quest.pendingReferralCode ? (
        <InfoCard>
          <View className="flex-row items-center gap-stack">
            <SymbolView
              {...symbolProps("person.badge.plus")}
              size={18}
              tintColor={colors.primary}
            />
            <Text className="text-[15px] font-semibold text-foreground">
              Invited by {quest.pendingReferralCode}
            </Text>
          </View>
          <Text className="text-[14px] leading-[20px] text-muted-foreground">
            The code applies to the account you create now. It credits that person, not you.
          </Text>
        </InfoCard>
      ) : null}

      <InfoCard>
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
      <Text className="text-[13px] font-semibold uppercase tracking-[1px] text-muted-foreground">
        {label}
      </Text>
      {children}
    </View>
  );
}
