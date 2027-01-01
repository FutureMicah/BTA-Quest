import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Award, LockKeyhole, Trophy } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { publicWinners } from "@/lib/campaign";
import { IconTile, Pill, Section, Surface } from "@/components/quest-ui";
import { BrandMark } from "@/components/site-chrome";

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
    <main className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
      <Surface tone="violet" radius="hero" padded={false} className="mt-2 px-5 pt-6 pb-5 sm:px-8 sm:pt-7">
        <div aria-hidden className="pointer-events-none absolute -right-8 -bottom-10 size-40">
          <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle,oklch(0.845_0.137_84/0.4),transparent_70%)] blur-lg" />
          <img
            src="/brand/bta-emblem.png"
            alt=""
            className="relative size-full rotate-6 object-contain opacity-80 mix-blend-screen"
          />
        </div>
        <div className="relative">
          <Pill tone="quiet" className="bg-white/10 border-white/18 text-muted-foreground">
            <Award aria-hidden className="size-3 shrink-0" />
            The board
          </Pill>
          <h1 className="mt-3.5 text-[32px] leading-[1.03] font-extrabold tracking-[-1.2px] text-foreground sm:text-[44px] sm:tracking-[-1.8px]">
            Past winners
          </h1>
          <p className="mt-2 text-[13.5px] leading-6 text-muted-foreground">Listed only with their consent</p>
        </div>
      </Surface>

      {publicWinners.length === 0 ? (
        <Surface tone="card" radius="card" className="mt-4 px-6 py-10 text-center">
          <div className="flex flex-col items-center">
            <IconTile tone="gold" size={62}>
              <Trophy aria-hidden className="size-7" />
            </IconTile>
            <h2 className="mt-4 text-[20px] font-extrabold tracking-[-0.5px]">No public winners yet</h2>
            <p className="mt-2 max-w-sm text-[13px] leading-6 text-muted-foreground">
              Winners appear here after they choose to be listed. This is the first campaign, so the board starts
              empty.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[14px] border border-white/14 bg-white/[0.055] px-4 text-[13.5px] font-extrabold text-foreground"
            >
              How to enter
              <ArrowRight aria-hidden className="size-4 shrink-0 text-primary" />
            </Link>
          </div>
        </Surface>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2.5">
          {publicWinners.map((winner) => (
            <li key={winner.id}>
              <Surface tone="gold" radius="inset" className="p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <BrandMark size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-extrabold text-foreground">{winner.chosenName}</p>
                      <p className="truncate text-[12.5px] text-muted-foreground">{winner.campaign}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[14px] font-extrabold text-[var(--gold)]">{winner.prize}</p>
                    <p className="text-[12px] text-muted-foreground">{winDate(winner.winDate)}</p>
                  </div>
                </div>
              </Surface>
            </li>
          ))}
        </ul>
      )}

      <Section title="Only consented details are public">
        <Surface tone="card" radius="card">
          <div className="flex items-center gap-2.5">
            <IconTile tone="violet" size={30}>
              <LockKeyhole aria-hidden className="size-[15px]" />
            </IconTile>
            <h2 className="text-[14px] font-extrabold tracking-[-0.2px]">What the board shows</h2>
          </div>
          <p className="mt-2.5 text-[13px] leading-6 text-muted-foreground">
            After a winner opts in, the board shows only their chosen name or Telegram username, the campaign, the
            prize they received and the win date. Email, payout details and purchase screenshots are never shown.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
            Opting in is not a condition of winning, and a winner can ask to be removed at any time.
          </p>
        </Surface>
      </Section>
    </main>
  );
}
