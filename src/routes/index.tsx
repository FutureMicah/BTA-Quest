import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  MessageCircle,
  Music2,
  Repeat2,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { campaignTime, currentCampaign, isEntryOpen, missingRequirements, prizeLabel } from "@/lib/campaign";
import type { TaskKind } from "@/lib/campaign";
import { IconTile, Pill, Section, Surface } from "@/components/quest-ui";
import { BrandMark } from "@/components/site-chrome";

const description =
  "The BlackTradeAcademy giveaway: free to enter, 20 winners paid in cash to buy their own prop account.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BlackTrade Quest — the BlackTradeAcademy giveaway" },
      { name: "description", content: description },
      { property: "og:title", content: "BlackTrade Quest — the BlackTradeAcademy giveaway" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const taskIcons: Record<TaskKind, LucideIcon> = {
  follow: UserPlus,
  repost: Repeat2,
  comment: MessageCircle,
  referral: UserPlus,
  purchase: ShoppingBag,
};

/** The task's own icon where the platform is obvious from its id, otherwise the icon for its kind. */
function iconFor(id: string, kind: TaskKind): LucideIcon {
  if (id.includes("tiktok")) return Music2;
  return taskIcons[kind] ?? Sparkles;
}

function Fact({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="px-4 py-3.5">
      <dt className="flex items-center gap-1.5 text-[9.5px] font-extrabold tracking-[1.1px] text-muted-foreground uppercase">
        {accent ? <span aria-hidden className="q-gold size-1.5 shrink-0 rounded-full" /> : null}
        {label}
      </dt>
      <dd className={`mt-1 text-[14.5px] leading-snug font-extrabold ${accent ? "text-[var(--gold)]" : "text-foreground"}`}>
        {value}
      </dd>
    </div>
  );
}

function TaskRow({
  index,
  id,
  title,
  detail,
  kind,
  required,
  url,
}: {
  index: number;
  id: string;
  title: string;
  detail: string;
  kind: TaskKind;
  required: boolean;
  url?: string | undefined;
}) {
  const Icon = iconFor(id, kind);

  return (
    <li className="relative overflow-hidden rounded-[20px] border border-white/8 bg-white/[0.035]">
      <div className="flex items-start gap-3 p-3.5">
        <IconTile tone={index % 2 === 0 ? "violet" : "gold"} size={40}>
          <Icon aria-hidden className="size-[19px]" />
        </IconTile>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[10px] font-extrabold tracking-[1.1px] text-muted-foreground uppercase">
              Step {index + 1}
            </span>
            <Pill tone={required ? "violet" : "quiet"} className="px-2 py-0.5">
              {required ? "Required" : "Optional"}
            </Pill>
          </div>
          <h3 className="mt-1 text-[15px] leading-snug font-extrabold tracking-[-0.2px] text-foreground">{title}</h3>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{detail}</p>
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 inline-flex min-h-8 items-center gap-1 text-[12.5px] font-extrabold text-primary"
            >
              Open
              <ArrowRight aria-hidden className="size-3.5 shrink-0" />
            </a>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function Index() {
  const campaign = currentCampaign;
  const open = isEntryOpen(campaign);
  const missing = missingRequirements(campaign);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
      <Surface tone="violet" radius="hero" padded={false} className="mt-2 px-5 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-7">
        {/* The supplied bull-and-city mark, standing in as the card's own object: lit from behind, turned slightly. */}
        <div aria-hidden className="pointer-events-none absolute -right-11 -bottom-14 size-36 sm:-right-6 sm:-bottom-16 sm:size-52">
          <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle,oklch(0.574_0.251_288.7/0.42),transparent_70%)] blur-lg" />
          <img
            src="/brand/bta-emblem.png"
            alt=""
            className="relative size-full -rotate-6 object-contain opacity-60 mix-blend-screen drop-shadow-[0_18px_28px_oklch(0.06_0.02_296/0.8)]"
          />
        </div>

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="quiet" className="bg-white/10 border-white/18 text-muted-foreground">
              <span aria-hidden className="size-1.5 rounded-full bg-[var(--gold)]" />
              Giveaway
            </Pill>
            <Pill tone="gold">
              <Trophy aria-hidden className="size-3 shrink-0" />
              {campaign.winnersCount} winners
            </Pill>
          </div>

          <h1 className="mt-4 text-foreground">
            <span className="block text-[64px] leading-[0.82] font-extrabold tracking-[-3px] tabular-nums sm:text-[86px] sm:tracking-[-4px]">
              {campaign.winnersCount}
            </span>
            <span className="mt-1 block max-w-[20ch] text-[22px] leading-[1.08] font-extrabold tracking-[-0.7px] text-balance sm:max-w-[26ch] sm:text-[34px] sm:tracking-[-1.2px]">
              cash winners, paid to buy their own prop account.
            </span>
          </h1>
          <div aria-hidden className="q-gold mt-3 h-1.5 w-14 rounded-full" />
          <p className="mt-3 max-w-[34ch] text-[14px] leading-[1.55] text-muted-foreground sm:max-w-2xl sm:text-base">
            {campaign.entryFeeNote}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-white/12 bg-black/25 px-3 text-[12px] font-extrabold">
              <span
                aria-hidden
                className={`size-2 rounded-full ${open ? "bg-success" : "bg-[var(--gold)]"}`}
                style={open ? undefined : { boxShadow: "0 0 0 4px oklch(0.845 0.137 84 / 0.18)" }}
              />
              <span className={open ? "text-success" : "text-foreground"}>
                {open ? "Entry is open" : "Entry is not open yet"}
              </span>
            </span>
            {campaign.prize.amount === null ? <Pill tone="quiet">Prize amount to be announced</Pill> : null}
          </div>

          {!open && missing.length > 0 ? (
            <p className="mt-3 max-w-[27ch] text-[12.5px] leading-5 text-muted-foreground sm:max-w-xl">
              Still to be announced before entry opens: {missing.join(", ")}.
            </p>
          ) : null}
        </div>
      </Surface>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Link
          to="/"
          hash="how-to-enter"
          className="q-gold q-on-gold relative inline-flex min-h-12 items-center justify-center gap-1.5 overflow-hidden rounded-[16px] px-3 text-[13.5px] font-extrabold whitespace-nowrap shadow-[0_14px_28px_-14px_oklch(0.845_0.137_84/0.7)]"
        >
          <span aria-hidden className="q-sheen pointer-events-none absolute inset-0 opacity-70" />
          <span className="relative inline-flex items-center gap-1.5">
            How to enter
            <ArrowRight aria-hidden className="size-4 shrink-0" />
          </span>
        </Link>
        <Link
          to="/winners"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-[16px] border border-white/14 bg-white/[0.055] px-3 text-[13.5px] font-extrabold whitespace-nowrap text-foreground"
        >
          <Trophy aria-hidden className="size-4 shrink-0 text-[var(--gold)]" />
          Past winners
        </Link>
      </div>

      <Section title="The details" hint={campaign.prize.note}>
        {/* One lit capsule split into cells, the way the phone app lays its fact strip out: it wraps rather than scrolls, so nothing is ever clipped off-screen. */}
        <Surface tone="glass" radius="inset" padded={false} className="overflow-hidden">
          <dl className="grid grid-cols-2 divide-x divide-y divide-white/8 lg:grid-cols-4 lg:divide-y-0">
            <Fact accent label="Prize per winner" value={prizeLabel(campaign)} />
            <Fact label="Entry opens" value={campaignTime(campaign.opensAt, campaign)} />
            <Fact label="Entry closes" value={campaignTime(campaign.closesAt, campaign)} />
            <Fact label="Draw" value={campaignTime(campaign.drawAt, campaign)} />
          </dl>
        </Surface>
      </Section>

      <div id="how-to-enter" className="scroll-mt-6" />
      <Section
        title="How to enter"
        hint={`Complete every step · ${campaign.referralsRequired} verified referrals needed`}
      >
        <ol className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {campaign.tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              id={task.id}
              index={index}
              title={task.title}
              detail={task.detail}
              kind={task.kind}
              required={task.required}
              url={task.url}
            />
          ))}
        </ol>
      </Section>

      <Section title="Good to know" hint={`Rules version ${campaign.rulesVersion}`}>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <Surface tone="card" radius="card">
            <div className="flex items-center gap-2.5">
              <BrandMark size={30} />
              <h3 className="text-[14px] font-extrabold tracking-[-0.2px]">Referral link disclosure</h3>
            </div>
            <p className="mt-2.5 text-[13px] leading-6 text-muted-foreground">{campaign.referralDisclosure}</p>
          </Surface>
          <Surface tone="gold" radius="card">
            <div className="flex items-center gap-2.5">
              <IconTile tone="gold" size={30}>
                <ShoppingBag aria-hidden className="size-[15px]" />
              </IconTile>
              <h3 className="text-[14px] font-extrabold tracking-[-0.2px]">Buying is never required</h3>
            </div>
            <p className="mt-2.5 text-[13px] leading-6 text-muted-foreground">{campaign.purchaseProofNote}</p>
          </Surface>
        </div>
      </Section>
    </main>
  );
}
