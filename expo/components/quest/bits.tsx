import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";

import type { SFSymbol } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { radius, space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { withAlpha, useQuestVisual } from "@/lib/quest/visual";

import { Text } from "../ui/Text";
import { EdgeLight } from "./edge-light";

/**
 * The app's card: one curved surface with a hairline edge, a sheen across its face and light caught along its rim.
 *
 * Every block on every screen is this shape, so the screens read as one product. The corner is `radius.card` (28), the
 * corner every block shares, and the lighting is three gradients rather than a border, so it follows the curve and
 * fades at the sides the way a real light does.
 */
export function Surface({
  children,
  tone = "card",
  className,
  padded = true,
}: {
  children: ReactNode;
  /** "raised" is the hero's own rounder surface; "inset" is a well inside a card. */
  tone?: "card" | "inset" | "gold";
  className?: string;
  padded?: boolean;
}) {
  const v = useQuestVisual();
  const colors = useThemeColors();

  const fill = tone === "inset" ? colors.secondary : colors.card;
  const edge = tone === "gold" ? "rgba(246,196,88,0.22)" : v.card.line;

  return (
    <View
      className={cn("overflow-hidden rounded-card", padded && "p-inset", className)}
      style={{
        backgroundColor: fill,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: edge,
        // Lifted just off the canvas so the curved edge has something to sit on.
        ...(tone === "inset" ? null : { shadowColor: "#1b0f38", shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 3 }),
      }}
    >
      <LinearGradient
        pointerEvents="none"
        colors={
          tone === "gold"
            ? ["rgba(246,196,88,0.15)", "rgba(246,196,88,0.04)", "rgba(246,196,88,0)"]
            : [v.card.sheen, withAlpha(v.card.sheen, 0.35), "rgba(255,255,255,0)"]
        }
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.55, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 150 }}
      />
      <EdgeLight radius={radius.card} tone={tone === "gold" ? "gold" : "violet"} strength={tone === "inset" ? "control" : "card"} />
      {children}
    </View>
  );
}

/**
 * A rounded icon plate: the app's one shape for "this block has an icon".
 *
 * Violet for the campaign's own things, gold for the board, plain for a rule. The gradient plus the soft highlight in
 * its corner is what stops it reading as a flat colored square.
 */
export function IconTile({
  icon,
  tone = "violet",
  size = 40,
}: {
  icon: SFSymbol;
  tone?: "violet" | "gold" | "plain";
  size?: number;
}) {
  const v = useQuestVisual();
  const colors = useThemeColors();
  const iconSize = Math.round(size * 0.5);
  // A squircle, not a square: the plate keeps the same curvature as a card at its own scale.
  const boxRadius = Math.round(size * 0.38);

  if (tone === "plain") {
    return (
      <View
        style={{
          height: size,
          width: size,
          borderRadius: boxRadius,
          backgroundColor: colors.secondary,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: v.card.line,
        }}
      >
        <SymbolView {...symbolProps(icon)} size={iconSize} tintColor={colors.mutedForeground} />
      </View>
    );
  }

  const stops = tone === "gold" ? v.gold : v.violet;
  return (
    <LinearGradient
      colors={[stops[0], stops[1]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        height: size,
        width: size,
        borderRadius: boxRadius,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: -size * 0.4,
          right: -size * 0.4,
          height: size * 0.9,
          width: size * 0.9,
          borderRadius: size * 0.45,
          backgroundColor: "rgba(255,255,255,0.22)",
        }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0.34)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: Math.round(size * 0.5) }}
      />
      <SymbolView
        {...symbolProps(icon)}
        size={iconSize}
        tintColor={tone === "gold" ? "#221604" : "#ffffff"}
      />
    </LinearGradient>
  );
}

/** A small capsule: a status ("Entry open"), a count ("20 winners"), a rule in three words. */
export function Pill({
  label,
  tone = "neutral",
  dot = false,
}: {
  label: string;
  tone?: "neutral" | "accent" | "positive" | "muted" | "gold";
  /** A leading dot, so a status reads as a state rather than a label. */
  dot?: boolean;
}) {
  const v = useQuestVisual();
  const colors = useThemeColors();

  const boxes = {
    neutral: { backgroundColor: colors.secondary, borderColor: v.card.line },
    accent: { backgroundColor: "rgba(185,140,255,0.14)", borderColor: "rgba(185,140,255,0.34)" },
    positive: { backgroundColor: "rgba(185,140,255,0.20)", borderColor: "rgba(185,140,255,0.44)" },
    muted: { backgroundColor: "transparent", borderColor: v.card.line },
    gold: { backgroundColor: "rgba(246,196,88,0.14)", borderColor: "rgba(246,196,88,0.34)" },
  } as const;
  const textStyles = {
    neutral: "text-foreground",
    accent: "text-primary",
    positive: "text-primary",
    muted: "text-muted-foreground",
    gold: "text-gold",
  } as const;
  const dotColors = {
    neutral: colors.mutedForeground,
    accent: colors.primary,
    positive: colors.primary,
    muted: colors.mutedForeground,
    gold: colors.gold,
  } as const;

  return (
    <View
      className="flex-row items-center gap-[6px] self-start overflow-hidden rounded-pill px-[11px] py-[6px]"
      style={{ borderWidth: StyleSheet.hairlineWidth, ...boxes[tone] }}
    >
      {/* The capsule's own top light, so a small shape is lit exactly like a card. */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0.16)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12 }}
      />
      {dot ? (
        <View style={{ height: 6, width: 6, borderRadius: 3, backgroundColor: dotColors[tone] }} />
      ) : null}
      <Text className={cn("text-[12px] font-semibold", textStyles[tone])}>{label}</Text>
    </View>
  );
}

/** A thin bar for "3 of 5 referrals". Reads at a glance without a chart. */
export function ProgressBar({ value, total }: { value: number; total: number }) {
  const v = useQuestVisual();
  const colors = useThemeColors();
  const ratio = total <= 0 ? 0 : Math.min(1, Math.max(0, value / total));

  return (
    <View
      className="h-[9px] w-full overflow-hidden rounded-pill"
      style={{ backgroundColor: colors.secondary, borderWidth: StyleSheet.hairlineWidth, borderColor: v.card.line }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: value }}
    >
      {/* The hollow the fill sits in: dark at the top, so the track reads as a groove. */}
      <LinearGradient
        pointerEvents="none"
        colors={[v.well.top, "rgba(0,0,0,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5 }}
      />
      <LinearGradient
        colors={[v.violet[0], v.violet[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          height: "100%",
          width: `${Math.max(ratio * 100, ratio > 0 ? 6 : 0)}%`,
          borderRadius: radius.pill,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0.36)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{ height: "55%" }}
        />
      </LinearGradient>
    </View>
  );
}

/**
 * The same progress as a row of segments. One segment per required step, so "2 of 5" is countable at a glance
 * instead of inferred from an arc.
 */
export function SegmentedRail({ done, total }: { done: number; total: number }) {
  const v = useQuestVisual();
  const colors = useThemeColors();
  if (total <= 0) return null;

  return (
    <View className="flex-row gap-[7px]" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: total }).map((_, index) => {
        const filled = index < done;
        return filled ? (
          <LinearGradient
            key={index}
            colors={[v.violet[0], v.violet[1]]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ flex: 1, height: 6, borderRadius: radius.pill, overflow: "hidden" }}
          >
            <LinearGradient
              pointerEvents="none"
              colors={["rgba(255,255,255,0.4)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{ height: "50%" }}
            />
          </LinearGradient>
        ) : (
          <View
            key={index}
            style={{
              flex: 1,
              height: 6,
              borderRadius: radius.pill,
              backgroundColor: colors.secondary,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: v.card.line,
            }}
          />
        );
      })}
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
  const colors = useThemeColors();

  return (
    <View>
      <View className="mb-item flex-row items-center justify-between">
        <View className="flex-row items-center gap-stack">
          {/* A capsule rather than a rule: the section marker is curved like everything else. */}
          <View style={{ height: 14, width: 4, borderRadius: 2, backgroundColor: colors.primary }} />
          <Text className="text-[12px] font-bold uppercase tracking-[1.6px] text-muted-foreground">
            {title}
          </Text>
        </View>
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
export function InfoCard({
  children,
  tone = "card",
}: {
  children: ReactNode;
  tone?: "card" | "inset" | "gold";
}) {
  return (
    <Surface tone={tone}>
      <View className="gap-stack">{children}</View>
    </Surface>
  );
}

/** A label on the left, its value on the right: the shape every rule and account fact takes. */
export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between gap-item">
      <Text className="text-[14px] text-muted-foreground">{label}</Text>
      <Text className="max-w-[62%] text-right text-[14px] font-semibold text-foreground">
        {value}
      </Text>
    </View>
  );
}

/** A hairline between two rows inside one card, where a second card would be too much. */
export function Divider() {
  const v = useQuestVisual();
  const colors = useThemeColors();

  return (
    <LinearGradient
      colors={["transparent", v.card.line, "transparent"]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={{ height: StyleSheet.hairlineWidth, width: "100%", backgroundColor: colors.border }}
    />
  );
}

/** Re-exported so a card can pad itself by the shared step instead of a magic number. */
export const cardPadding = space.inset;
export const cardRadius = radius.card;
