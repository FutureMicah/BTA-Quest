import { createFileRoute } from "@tanstack/react-router";
import { LockKeyhole, Trophy } from "lucide-react";

import { publicWinners } from "@/lib/campaign";

const description =
  "Past BlackTradeAcademy giveaway winners, listed only with their consent: chosen name, campaign, prize and win date.";

export const Route = createFileRoute("/winners")({
  head: () => ({
    meta: [
      { title: "Past winners — BlackTrade Quest" },
      { name: "description", content: description },
      { property: "og:title", content: "Past winners — BlackTrade Quest" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Winners,
});

function winDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function Winners() {
  return (
    <main className="mx-auto max-w-3xl px-3 pt-2 pb-10 sm:px-6">
      <div className="px-2 pt-4 sm:px-0">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Past winners</h1>
        <p className="mt-1 text-sm text-muted-foreground">Listed only with their consent</p>
      </div>

      {publicWinners.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[2rem] bg-card px-6 py-14 text-center">
          <span className="ring-cool flex size-20 rounded-full p-[3px]">
            <span className="flex size-full items-center justify-center rounded-full bg-card text-primary">
              <Trophy aria-hidden className="size-8" />
            </span>
          </span>
          <h2 className="mt-5 text-2xl font-bold">No public winners yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Winners appear here after they choose to be listed. This is the first campaign, so the board starts
            empty.
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-[2rem] bg-card px-5">
          {publicWinners.map((winner) => (
            <li key={winner.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{winner.chosenName}</p>
                <p className="truncate text-sm text-muted-foreground">{winner.campaign}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold text-primary">{winner.prize}</p>
                <p className="text-sm text-muted-foreground">{winDate(winner.winDate)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-3 rounded-[2rem] bg-card p-6">
        <h2 className="flex items-center gap-2 font-semibold">
          <LockKeyhole aria-hidden className="size-4 shrink-0 text-primary" />
          Only consented details are public
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          After a winner opts in, the board shows only their chosen name or Telegram username, the campaign, the
          prize they received and the win date. Email, payout details and purchase screenshots are never shown.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Opting in is not a condition of winning, and a winner can ask to be removed at any time.
        </p>
      </section>
    </main>
  );
}
