import { Platform, type ViewStyle } from "react-native";

import { useAppColorScheme, type ColorScheme } from "../theme";

/**
 * The campaign's own visual language: the light, the metal and the glass.
 *
 * Everything a screen needs to look layered lives here instead of inside a component, so the Quest hero, the tab bar
 * and the ticket cards all draw their light from the same two sources: a violet glow from the top of the screen and a
 * gold one from the bottom. None of this carries campaign meaning; it is only how the app looks.
 */
export const questVisual = {
  /** Two soft lights behind every screen, so the black canvas reads as depth rather than a flat fill. */
  atmosphere: {
    dark: { violet: "rgba(124,73,255,0.34)", gold: "rgba(246,196,88,0.10)", wash: "rgba(38,20,74,0.55)" },
    light: { violet: "rgba(93,55,184,0.16)", gold: "rgba(180,120,20,0.10)", wash: "rgba(255,255,255,0.6)" },
  },
  /** The one filled surface: a deep violet that stays dark under white type in both schemes. */
  hero: {
    dark: ["#3a1e78", "#26134f", "#150b2c", "#0b0618"] as const,
    light: ["#4a2a91", "#2f1a63", "#1b1038", "#140c27"] as const,
  },
  /** The accent that means "this is the action": brushed gold, dark ink. */
  gold: ["#f9d47a", "#f0b94f", "#dfa032"] as const,
  /** Violet fills: tiles, rails, the active tab. */
  violet: {
    dark: ["#a473ff", "#7a45e0"] as const,
    light: ["#7b4bd0", "#5d37b8"] as const,
  },
  /** Frosted panels that sit on top of the hero gradient. */
  glass: {
    fill: "rgba(255,255,255,0.07)",
    fillStrong: "rgba(255,255,255,0.12)",
    line: "rgba(255,255,255,0.13)",
    lineSoft: "rgba(255,255,255,0.08)",
    text: "rgba(255,255,255,0.72)",
    textDim: "rgba(255,255,255,0.55)",
  },
  /** Hairlines and inner highlights on a card. */
  card: {
    dark: { line: "rgba(255,255,255,0.09)", sheen: "rgba(255,255,255,0.06)" },
    light: { line: "rgba(16,9,29,0.08)", sheen: "rgba(255,255,255,0.9)" },
  },
  /**
   * Edge lighting. Every curved surface is lit from the top-left: a bright rim on the top and left edges, a shallow
   * shadow along the bottom where the shape turns away, and one soft coloured bounce under it. Three gradients in
   * total, so a card reads as a rounded solid and not as a flat plate with a border.
   */
  rim: {
    dark: {
      top: "rgba(255,255,255,0.22)",
      left: "rgba(255,255,255,0.10)",
      bottom: "rgba(6,2,16,0.55)",
      bounce: "rgba(124,73,255,0.18)",
    },
    light: {
      top: "rgba(255,255,255,0.92)",
      left: "rgba(255,255,255,0.55)",
      bottom: "rgba(30,16,58,0.10)",
      bounce: "rgba(124,73,255,0.12)",
    },
  },
  /** The brushed gold rim, for anything on the winners board. */
  rimGold: {
    dark: { top: "rgba(255,231,170,0.42)", left: "rgba(246,196,88,0.18)", bottom: "rgba(40,24,2,0.5)", bounce: "rgba(246,196,88,0.20)" },
    light: { top: "rgba(255,255,255,0.95)", left: "rgba(255,235,180,0.6)", bottom: "rgba(70,45,4,0.10)", bounce: "rgba(246,196,88,0.18)" },
  },
  /** The violet fill behind a primary action, polished darker toward the bottom edge. */
  action: {
    dark: ["#b98cff", "#8654ee", "#6c37d2"] as const,
    light: ["#8155d6", "#6a3fc4", "#522b9f"] as const,
  },
  /** The well inside a curved card: darker at the top, so the inset reads as a hollow. */
  well: {
    dark: { fill: "rgba(255,255,255,0.045)", top: "rgba(4,1,12,0.45)" },
    light: { fill: "rgba(24,12,48,0.03)", top: "rgba(24,12,48,0.07)" },
  },
} as const;

export function useQuestVisual() {
  const scheme: ColorScheme = useAppColorScheme();
  return {
    scheme,
    atmosphere: questVisual.atmosphere[scheme],
    hero: questVisual.hero[scheme],
    violet: questVisual.violet[scheme],
    card: questVisual.card[scheme],
    rim: questVisual.rim[scheme],
    rimGold: questVisual.rimGold[scheme],
    action: questVisual.action[scheme],
    well: questVisual.well[scheme],
    gold: questVisual.gold,
    glass: questVisual.glass,
  };
}

/**
 * The three edge gradients of a lit, curved surface, for use inside an overflow-hidden rounded container.
 *
 * Each band is drawn in both the width and the height of the shape's radius, so the light follows the curve instead of
 * stopping short of it. Pointer events pass through: this is light, never a target.
 */
export function rimBands(
  rim: { top: string; left: string; bottom: string; bounce: string },
  radius: number,
  strength: "card" | "control" | "hero" = "card",
) {
  const depth = Math.max(10, Math.round(radius * (strength === "hero" ? 1.5 : strength === "control" ? 0.85 : 1.1)));
  return {
    top: {
      colors: [rim.top, withAlpha(rim.top, 0)] as [string, string],
      start: { x: 0, y: 0 },
      end: { x: 0.35, y: 1 },
      style: { position: "absolute" as const, top: 0, left: 0, right: 0, height: depth },
    },
    left: {
      colors: [rim.left, withAlpha(rim.left, 0)] as [string, string],
      start: { x: 0, y: 0.2 },
      end: { x: 1, y: 0.9 },
      style: { position: "absolute" as const, top: 0, left: 0, bottom: 0, width: Math.max(6, radius * 0.6) },
    },
    bottom: {
      colors: [withAlpha(rim.bottom, 0), rim.bottom] as [string, string],
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      style: { position: "absolute" as const, bottom: 0, left: 0, right: 0, height: Math.max(14, Math.round(radius * 0.8)) },
    },
    bounce: {
      colors: [withAlpha(rim.bounce, 0), rim.bounce] as [string, string],
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      style: { position: "absolute" as const, bottom: -radius * 0.9, left: radius * 0.2, right: radius * 0.2, height: radius * 1.6 },
    },
    depth,
  };
}

/** rgba(...) at a new alpha, so a rim colour can fade to nothing without a second token. */
export function withAlpha(color: string, alpha: number): string {
  const match = /^rgba?\(([^)]+)\)$/.exec(color);
  if (!match) return color;
  const [r, g, b] = match[1].split(",").map((part) => part.trim());
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * The lift under a floating bar or a filled card. iOS takes a tinted shadow; Android and web only honour elevation,
 * so they get one step instead of a blur that would render as a hard edge.
 */
export function lift(radius: number, opacity: number, color = "#1b0f38"): ViewStyle {
  return Platform.OS === "ios"
    ? { shadowColor: color, shadowOpacity: opacity, shadowRadius: radius, shadowOffset: { width: 0, height: radius / 2 } }
    : { elevation: Math.round(radius / 3) };
}

/** A circle's worth of soft light, for the glows drawn behind content. */
export function glowStyle(size: number, color: string): ViewStyle {
  return { position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: color };
}
