import type { ReactNode } from "react";
import { View } from "react-native";

import { cn } from "@/lib/utils";

import { Text } from "../ui/Text";

/** A small capsule: a status ("Entry open"), a count ("20 winners"), a rule in three words. */
export function Pill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "accent" | "positive" | "muted";
}) {
  const styles = {
    neutral: "bg-secondary",
    accent: "bg-primary/15",
    positive: "bg-primary/20",
    muted: "bg-transparent",
  } as const;
  const textStyles = {
    neutral: "text-foreground",
    accent: "text-primary",
    positive: "text-primary",
    muted: "text-muted-foreground",
  } as const;

  return (
    <View className={cn("self-start rounded-full px-[10px] py-[5px]", styles[tone])}>
      <Text className={cn("text-[12px] font-semibold", textStyles[tone])}>{label}</Text>
    </View>
  );
}

/** A thin bar for "3 of 5 referrals". Reads at a glance without a chart. */
export function ProgressBar({ value, total }: { value: number; total: number }) {
  const ratio = total <= 0 ? 0 : Math.min(1, Math.max(0, value / total));
  return (
    <View
      className="h-[6px] w-full overflow-hidden rounded-full bg-secondary"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: value }}
    >
      <View className="h-full rounded-full bg-primary" style={{ width: `${ratio * 100}%` }} />
    </View>
  );
}

/** A titled block: heading, optional note, then the rows the caller passes. */
export function Section({
  title,
  note,
  action,
  children,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View>
      <View className="mb-item flex-row items-center justify-between">
        <Text className="text-[13px] font-semibold uppercase tracking-[1.2px] text-muted-foreground">
          {title}
        </Text>
        {action}
      </View>
      {children}
      {note ? (
        <Text className="mt-stack text-[13px] leading-[19px] text-muted-foreground">{note}</Text>
      ) : null}
    </View>
  );
}

/** A quiet card for rules, disclosures and anything else that is read rather than tapped. */
export function InfoCard({ children }: { children: ReactNode }) {
  return <View className="gap-stack rounded-card bg-card p-inset">{children}</View>;
}
