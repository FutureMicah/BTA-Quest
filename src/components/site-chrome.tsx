import { Link, useRouterState } from "@tanstack/react-router";
import { Award, Trophy } from "lucide-react";
import type { ReactNode } from "react";

import { EdgeLight, Pill } from "./quest-ui";

/**
 * The Blacktradeacademy logo, cropped from the supplied artwork (expo/assets/brand/bta-logo.jpg) into a free-standing
 * emblem so it can sit in a rounded tile without dragging the wordmark along.
 */
export function BrandMark({ size = 44 }: { size?: number }) {
  const radius = Math.round(size * 0.32);

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/16 bg-black"
      style={{ width: size, height: size, borderRadius: radius, boxShadow: "0 12px 22px -14px oklch(0.06 0.02 296 / 0.95)" }}
    >
      <img src="/brand/bta-emblem.png" alt="" className="size-full object-cover" />
      <span aria-hidden className="q-sheen pointer-events-none absolute inset-0 opacity-60" />
      <EdgeLight radius={radius} strength="control" />
    </span>
  );
}

export function LogoLockup() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5">
      <BrandMark size={44} />
      <span className="min-w-0">
        <span className="block truncate text-[17px] leading-tight font-extrabold tracking-[-0.4px] text-foreground">
          BlackTrade <span className="text-primary">Quest</span>
        </span>
        <span className="mt-0.5 block truncate text-[10px] font-extrabold tracking-[1.5px] text-muted-foreground uppercase">
          BlackTradeAcademy
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5 pb-1 sm:px-6">
      <LogoLockup />
      <Pill tone="violet" className="min-h-8">
        <span aria-hidden className="q-gold size-1.5 rounded-full" />
        Free to enter
      </Pill>
    </header>
  );
}

type TabDef = { to: "/" | "/winners"; label: string; icon: ReactNode; exact?: boolean };

const tabs: TabDef[] = [
  { to: "/", label: "Quest", icon: <Trophy aria-hidden className="size-[19px] shrink-0" />, exact: true },
  { to: "/winners", label: "Winners", icon: <Award aria-hidden className="size-[19px] shrink-0" /> },
];

/** The site's main menu: a lit slab floating at thumb height, one tab of it filled violet. */
export function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(0.85rem_+_env(safe-area-inset-bottom))] z-30 flex justify-center px-4"
    >
      <div
        className="pointer-events-auto relative flex items-center gap-1 overflow-hidden rounded-full border border-white/14 bg-card/92 p-1.5 backdrop-blur-xl"
        style={{ boxShadow: "0 -6px 30px -8px oklch(0.06 0.02 296 / 0.85), 0 22px 42px -18px oklch(0.06 0.02 296 / 0.95)" }}
      >
        <EdgeLight radius={999} strength="control" />
        {tabs.map((tab) => {
          const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);

          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? "page" : undefined}
              className="relative inline-flex min-h-12 min-w-[7.5rem] items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-extrabold tracking-[-0.1px] transition-colors"
            >
              {active ? (
                <span
                  aria-hidden
                  className="q-action absolute inset-0 overflow-hidden rounded-full border border-white/22"
                  style={{ boxShadow: "0 10px 20px -12px oklch(0.4 0.2 293 / 0.95)" }}
                >
                  <span className="q-sheen pointer-events-none absolute inset-0 opacity-90" />
                  <EdgeLight radius={999} strength="control" />
                </span>
              ) : null}
              <span
                className={`relative flex items-center gap-2 ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                {tab.icon}
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-5 pt-6 pb-32 text-sm leading-6 text-muted-foreground sm:px-6">
      <div className="flex items-center gap-2.5">
        <BrandMark size={30} />
        <p className="text-[13px] font-extrabold tracking-[-0.2px] text-foreground">BlackTradeAcademy</p>
      </div>
      <p className="mt-2.5 max-w-2xl text-[13px]">
        Free to enter. Winners are listed only with their consent, and emails, payout details and purchase
        screenshots are never shown.
      </p>
    </footer>
  );
}
