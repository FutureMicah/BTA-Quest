import { Linking, Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";

import { type TaskView } from "@/lib/quest/progress";
import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";
import { useQuestVisual } from "@/lib/quest/visual";
import { cn } from "@/lib/utils";

import { Text } from "../ui/Text";
import { Pill, ProgressBar, Surface } from "./bits";

type TaskRowProps = {
  task: TaskView;
  /** The row's place in the checklist, so the list has a spine without a separate column. */
  index?: number;
  referrals: number;
  referralsRequired: number;
  /** Referrals settle themselves, so the row shows a count instead of a button. */
  signedIn: boolean;
  onSubmit: (taskId: string) => void;
  onWithdraw: (taskId: string) => void;
};

/**
 * One task. A task with proof "review" says what the participant did and waits for the organizer; the row never
 * claims a submission was approved, because on this device nothing has been reviewed yet.
 *
 * The numbered marker fills in violet with a tick once the row is settled, so the checklist can be scanned by shape
 * alone; the status capsule on the right still carries the exact word.
 */
export function TaskRow({
  task,
  index,
  referrals,
  referralsRequired,
  signedIn,
  onSubmit,
  onWithdraw,
}: TaskRowProps) {
  const colors = useThemeColors();
  const v = useQuestVisual();
  const referral = task.kind === "referral";
  const done = referral ? referrals >= referralsRequired : task.state !== "todo";
  const submitted = task.state === "submitted" || task.state === "approved";

  const status = referral
    ? done
      ? "Counted"
      : `${referrals} of ${referralsRequired}`
    : task.state === "approved"
      ? "Done"
      : task.state === "submitted"
        ? "In review"
        : "To do";

  return (
    <Surface className="gap-item">
      <View className="flex-row items-start gap-item">
        {done ? (
          <LinearGradient
            colors={[v.violet[0], v.violet[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 30,
              width: 30,
              borderRadius: radius.pill,
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: "rgba(255,255,255,0.30)",
            }}
          >
            {/* The disc is lit like the hero's: a highlight across the top curve, shade underneath. */}
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(255,255,255,0.34)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.4, y: 1 }}
              style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14 }}
            />
            <SymbolView {...symbolProps("checkmark")} size={15} tintColor="#ffffff" />
          </LinearGradient>
        ) : (
          <View
            style={{
              height: 30,
              width: 30,
              borderRadius: radius.pill,
              backgroundColor: colors.secondary,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: v.card.line,
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(255,255,255,0.16)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.4, y: 1 }}
              style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14 }}
            />
            <Text className="text-[13px] font-bold text-muted-foreground">
              {typeof index === "number" ? index + 1 : "•"}
            </Text>
          </View>
        )}

        <View className="min-w-0 flex-1">
          <View className="flex-row items-start justify-between gap-stack">
            <Text className="flex-1 text-[17px] font-semibold leading-[22px] tracking-[-0.2px] text-foreground">
              {task.title}
            </Text>
            <Pill
              label={status}
              dot={!done}
              tone={done ? "positive" : submitted || referral ? "accent" : "muted"}
            />
          </View>
          <Text className="mt-[5px] text-[14px] leading-[20px] text-muted-foreground">
            {task.detail}
          </Text>
        </View>
      </View>

      {referral ? (
        <View className="gap-stack">
          <ProgressBar value={referrals} total={referralsRequired} />
          <View className="flex-row items-center justify-between">
            <Text className="text-[13px] text-muted-foreground">
              {referrals} of {referralsRequired} counted
            </Text>
            <Text className="text-[13px] text-muted-foreground">Credits on sign-up</Text>
          </View>
        </View>
      ) : (
        <View className="flex-row items-center justify-between gap-stack">
          <Text
            className={cn(
              "min-w-0 flex-1 text-[13px] leading-[18px]",
              submitted ? "text-primary" : "text-muted-foreground",
            )}
          >
            {task.state === "approved"
              ? "Confirmed by the organizer"
              : task.state === "submitted"
                ? "Submitted, waiting on review"
                : signedIn
                  ? "Not done yet"
                  : "Sign in to track this"}
          </Text>

          <View className="flex-row items-center gap-stack">
            {task.url ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => void Linking.openURL(task.url as string)}
                className="min-h-[36px] flex-row items-center gap-[5px] rounded-full px-[13px] active:opacity-70"
                style={{
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: v.card.line,
                  backgroundColor: colors.secondary,
                }}
              >
                <Text className="text-[13px] font-semibold text-foreground">Open</Text>
                <SymbolView
                  {...symbolProps("arrow.up.right")}
                  size={11}
                  tintColor={colors.foreground}
                />
              </Pressable>
            ) : null}

            {submitted ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => onWithdraw(task.id)}
                className="min-h-[36px] justify-center rounded-full px-[14px] active:opacity-70"
                style={{
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: v.card.line,
                  backgroundColor: colors.secondary,
                }}
              >
                <Text className="text-[13px] font-semibold text-foreground">Undo</Text>
              </Pressable>
            ) : signedIn ? (
              <LinearGradient
                colors={[v.violet[0], v.violet[1]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: radius.pill,
                  overflow: "hidden",
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: "rgba(255,255,255,0.26)",
                }}
              >
                <LinearGradient
                  pointerEvents="none"
                  colors={["rgba(255,255,255,0.30)", "rgba(255,255,255,0)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.3, y: 1 }}
                  style={{ position: "absolute", top: 0, left: 0, right: 0, height: 18 }}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSubmit(task.id)}
                  className="min-h-[36px] justify-center rounded-full px-[15px] active:opacity-80"
                >
                  <Text className="text-[13px] font-bold text-white">Mark done</Text>
                </Pressable>
              </LinearGradient>
            ) : (
              <Pressable
                accessibilityRole="button"
                disabled
                className="min-h-[36px] justify-center rounded-full px-[14px]"
                style={{ backgroundColor: colors.secondary, opacity: 0.6 }}
              >
                <Text className="text-[13px] font-semibold text-muted-foreground">Mark done</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </Surface>
  );
}
