import { Linking, Pressable, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { type TaskView } from "@/lib/quest/progress";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Text } from "../ui/Text";
import { ProgressBar } from "./bits";

type TaskRowProps = {
  task: TaskView;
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
 */
export function TaskRow({
  task,
  referrals,
  referralsRequired,
  signedIn,
  onSubmit,
  onWithdraw,
}: TaskRowProps) {
  const colors = useThemeColors();
  const done = task.kind === "referral" ? referrals >= referralsRequired : task.state !== "todo";
  const submitted = task.state === "submitted" || task.state === "approved";

  const icon = done ? "checkmark.circle.fill" : task.kind === "referral" ? "person.2" : "circle";
  const iconTint = done ? colors.primary : colors.mutedForeground;

  return (
    <View className="gap-item rounded-card bg-card p-inset">
      <View className="flex-row items-start gap-item">
        <View className="pt-[2px]">
          <SymbolView {...symbolProps(icon)} size={22} tintColor={iconTint} />
        </View>
        <View className="min-w-0 flex-1">
          {task.url ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => void Linking.openURL(task.url as string)}
            >
              <Text className="text-[17px] font-semibold text-foreground">{task.title}</Text>
              <Text className="mt-[2px] text-[13px] font-semibold text-primary">
                Open the account
              </Text>
            </Pressable>
          ) : (
            <Text className="text-[17px] font-semibold text-foreground">{task.title}</Text>
          )}
          <Text className="mt-[4px] text-[15px] leading-[21px] text-muted-foreground">
            {task.detail}
          </Text>
        </View>
      </View>

      {task.kind === "referral" ? (
        <View className="gap-stack">
          <View className="flex-row items-center justify-between">
            <Text className="text-[15px] font-semibold text-foreground">
              {referrals} of {referralsRequired} counted
            </Text>
            <Text className="text-[13px] text-muted-foreground">Credits on sign-up</Text>
          </View>
          <ProgressBar value={referrals} total={referralsRequired} />
        </View>
      ) : (
        <View className="flex-row items-center justify-between">
          <Text className={cn("text-[13px]", submitted ? "text-primary" : "text-muted-foreground")}>
            {task.state === "approved"
              ? "Confirmed by the organizer"
              : task.state === "submitted"
                ? "Submitted, waiting on review"
                : signedIn
                  ? "Not done yet"
                  : "Sign in to track this"}
          </Text>
          {submitted ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onWithdraw(task.id)}
              className="min-h-[36px] justify-center rounded-full bg-secondary px-[14px] active:opacity-70"
            >
              <Text className="text-[13px] font-semibold text-foreground">Undo</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              disabled={!signedIn}
              onPress={() => onSubmit(task.id)}
              className={cn(
                "min-h-[36px] justify-center rounded-full px-[14px] active:opacity-70",
                signedIn ? "bg-primary/15" : "bg-secondary/60",
              )}
            >
              <Text
                className={cn(
                  "text-[13px] font-semibold",
                  signedIn ? "text-primary" : "text-muted-foreground",
                )}
              >
                Mark done
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
