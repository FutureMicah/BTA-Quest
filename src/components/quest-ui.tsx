import type { ReactNode } from "react";

/**
 * The website's share of the campaign's visual language, ported from the phone app (expo/lib/quest/visual.ts).
 *
 * Every surface here is lit the same way: a bright rim along the top and left where it faces the light, a shallow
 * shade along the bottom where it turns away, and one soft violet or gold bounce under it. That is what makes a card
 * read as a rounded solid instead of a flat plate with a border.
 */

type Rim = { top: string; left: string; bottom: string; bounce: string };

const rimViolet: Rim = {
  top: "oklch(1 0 0 / 0.22)",
  left: "oklch(1 0 0 / 0.1)",
  bottom: "oklch(0.06 0.02 296 / 0.55)",
  bounce: "oklch(0.574 0.251 288.7 / 0.18)",
};

const rimGold: Rim = {
  top: "oklch(0.97 0.06 90 / 0.42)",
  left: "oklch(0.845 0.137 84 / 0.2)",
  bottom: "oklch(0.24 0.06 80 / 0.5)",
  bounce: "oklch(0.845 0.137 84 / 0.2)",
};

const strengthScale = { card: 1.1, control: 0.85, hero: 1.5 } as const;

/**
 * The three edge gradients of a lit, curved surface. Each band is drawn in both the width and the height of the
 * shape's radius, so the light follows the curve instead of stopping short of it.
 */
export function EdgeLight({
  radius,
  tone = "violet",
  strength = "card",
}: {
  radius: number;
  tone?: "violet" | "gold";
  strength?: keyof typeof strengthScale;
}) {
  const rim = tone === "gold" ? rimGold : rimViolet;
  const depth = Math.max(10, Math.round(radius * strengthScale[strength]));

  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ borderRadius: radius }}>
      <span
        className="absolute inset-x-0 top-0"
        style={{ height: depth, backgroundImage: `linear-gradient(118deg, ${rim.top}, transparent 82%)` }}
      />
      <span
        className="absolute inset-y-0 left-0"
        style={{ width: Math.max(6, Math.round(radius * 0.6)), backgroundImage: `linear-gradient(105deg, ${rim.left}, transparent 78%)` }}
      />
      <span
        className="absolute inset-x-0 bottom-0"
        style={{
          height: Math.max(14, Math.round(radius * 0.8)),
          backgroundImage: `linear-gradient(to top, ${rim.bottom}, transparent 92%)`,
        }}
      />
    </span>
  );
}

const radiusMap = { control: 16, inset: 20, card: 28, hero: 36 } as const;

export type SurfaceTone = "card" | "glass" | "gold" | "violet" | "inset";

/**
 * A curved surface on the canvas. `card` is the plain panel, `glass` is the frosted pane used inside the hero,
 * `gold` carries the winners board, `violet` is the one filled accent that stays dark under white type.
 */
export function Surface({
  children,
  tone = "card",
  radius = "card",
  className = "",
  padded = true,
}: {
  children: ReactNode;
  tone?: SurfaceTone;
  radius?: keyof typeof radiusMap;
  className?: string;
  padded?: boolean;
}) {
  const r = radiusMap[radius];
  const fill =
    tone === "glass"
      ? "bg-white/8 border-white/14"
      : tone === "gold"
        ? "bg-card border-gold/25"
        : tone === "violet"
          ? "q-hero border-white/18"
          : tone === "inset"
            ? "bg-white/4 border-white/8"
            : "bg-card border-white/8";

  return (
    <div
      className={`relative overflow-hidden border ${fill} ${padded ? "p-5" : ""} ${className}`}
      style={{
        borderRadius: r,
        boxShadow:
          tone === "gold"
            ? "0 22px 44px -28px oklch(0.06 0.02 296 / 0.9), inset 0 1px 0 oklch(0.97 0.06 90 / 0.12)"
            : "0 22px 44px -28px oklch(0.06 0.02 296 / 0.9)",
      }}
    >
      {tone === "gold" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(110% 90% at 88% -20%, oklch(0.845 0.137 84 / 0.18), transparent 62%), radial-gradient(80% 70% at -10% 110%, oklch(0.574 0.251 288.7 / 0.16), transparent 60%)",
          }}
        />
      ) : null}
      {tone === "card" || tone === "violet" ? (
        <span aria-hidden className="q-sheen pointer-events-none absolute inset-0 opacity-70" />
      ) : null}
      <EdgeLight radius={r} tone={tone === "gold" ? "gold" : "violet"} strength={tone === "glass" ? "control" : "card"} />
      <div className="relative">{children}</div>
    </div>
  );
}

export function Section({
  title,
  hint,
  action,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`mt-8 ${className}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-1">
        <div className="min-w-0">
          <h2 className="text-[19px] font-extrabold tracking-[-0.3px] text-foreground">{title}</h2>
          {hint ? <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{hint}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

/** The small capsule that labels a state: gold once something is settled, frosted while it is not. */
export function Pill({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "violet" | "quiet";
  className?: string;
}) {
  const styles =
    tone === "gold"
      ? "q-gold border-white/40 text-[oklch(0.211_0.037_76.4)]"
      : tone === "violet"
        ? "bg-primary/22 border-primary/45 text-primary"
        : tone === "quiet"
          ? "bg-white/6 border-white/10 text-muted-foreground"
          : "bg-white/14 border-white/22 text-foreground";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold tracking-[0.2px] whitespace-nowrap ${styles} ${className}`}
    >
      {children}
    </span>
  );
}

/** A rounded tile behind an icon, lit like everything else: violet for actions, gold for the board. */
export function IconTile({
  children,
  tone = "violet",
  size = 42,
}: {
  children: ReactNode;
  tone?: "violet" | "gold" | "quiet";
  size?: number;
}) {
  const r = Math.round(size * 0.34);
  const fill = tone === "gold" ? "q-gold text-[oklch(0.211_0.037_76.4)]" : tone === "quiet" ? "bg-white/8 text-foreground" : "q-action text-foreground";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/18 ${fill}`}
      style={{ width: size, height: size, borderRadius: r, boxShadow: "0 10px 18px -12px oklch(0.06 0.02 296 / 0.9)" }}
    >
      <span aria-hidden className="q-sheen pointer-events-none absolute inset-0 opacity-80" />
      <EdgeLight radius={r} tone={tone === "gold" ? "gold" : "violet"} strength="control" />
      <span className="relative">{children}</span>
    </span>
  );
}
