import { Link } from "@tanstack/react-router";
import { Gift, Trophy } from "lucide-react";

const tab =
  "inline-flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground sm:min-w-36";
const tabActive = { className: "bg-primary text-primary-foreground hover:text-primary-foreground" };

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 pt-6 pb-4 sm:px-6">
      <Link to="/" className="shrink-0 text-2xl font-extrabold tracking-tighter">
        BlackTrade <span className="text-primary">Quest</span>
      </Link>
      <span className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-card px-3.5 text-xs font-bold text-muted-foreground">
        Free to enter
      </span>
    </header>
  );
}

/** The site's main menu: a floating capsule at the bottom of the screen, within thumb reach. */
export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(1rem_+_env(safe-area-inset-bottom))] z-20 flex justify-center px-4"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-card/90 p-1.5 shadow-nav backdrop-blur-xl">
        <Link to="/" className={tab} activeProps={tabActive} activeOptions={{ exact: true }}>
          <Gift aria-hidden className="size-5 shrink-0" />
          Giveaway
        </Link>
        <Link to="/winners" className={tab} activeProps={tabActive}>
          <Trophy aria-hidden className="size-5 shrink-0" />
          Winners
        </Link>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-5 pt-4 pb-32 text-sm leading-6 text-muted-foreground sm:px-6">
      <p className="font-bold text-foreground">BlackTradeAcademy</p>
      <p className="mt-1 max-w-2xl">
        Free to enter. Winners are listed only with their consent, and emails, payout details and purchase
        screenshots are never shown.
      </p>
    </footer>
  );
}
