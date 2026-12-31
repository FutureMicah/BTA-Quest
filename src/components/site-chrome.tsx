import { Link } from "@tanstack/react-router";

const navLink =
  "inline-flex min-h-11 items-center rounded-full px-2.5 text-sm font-semibold text-muted-foreground sm:px-4 transition-colors hover:text-foreground";
const navActive = { className: "bg-secondary text-foreground" };

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0 text-base font-extrabold tracking-tight">
          BlackTrade <span className="text-primary">Quest</span>
        </Link>
        <nav aria-label="Main" className="flex shrink-0 items-center gap-1">
          <Link to="/" className={navLink} activeProps={navActive} activeOptions={{ exact: true }}>
            Giveaway
          </Link>
          <Link to="/winners" className={navLink} activeProps={navActive}>
            Past winners
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-5xl px-4 py-8 text-sm leading-6 text-muted-foreground sm:px-6">
        <p className="font-semibold text-foreground">BlackTradeAcademy</p>
        <p className="mt-1 max-w-2xl">
          Free to enter. Winners are listed only with their consent, and emails, payout details and purchase
          screenshots are never shown.
        </p>
      </div>
    </footer>
  );
}
