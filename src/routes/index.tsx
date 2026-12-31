import { createFileRoute, Link } from "@tanstack/react-router";

import { campaignTime, currentCampaign, isEntryOpen, missingRequirements, prizeLabel } from "@/lib/campaign";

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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card p-5">
      <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-2 text-lg font-bold text-foreground">{value}</dd>
    </div>
  );
}

function Index() {
  const campaign = currentCampaign;
  const open = isEntryOpen(campaign);
  const missing = missingRequirements(campaign);

  return (
    <main className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6 sm:pt-20">
      <section>
        <p className="text-sm font-semibold tracking-wider text-primary uppercase">
          {campaign.organizer} · {campaign.name}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">
          {campaign.winnersCount} winners, paid to buy their own prop account.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{campaign.entryFeeNote}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span
            className={
              open
                ? "inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"
                : "inline-flex min-h-11 items-center rounded-full bg-secondary px-5 text-sm font-bold text-foreground"
            }
          >
            {open ? "Entry is open" : "Entry is not open yet"}
          </span>
          <Link
            to="/winners"
            className="inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            See past winners
          </Link>
        </div>
        {!open && missing.length > 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            Still to be announced before entry opens: {missing.join(", ")}.
          </p>
        ) : null}
      </section>

      <dl className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Prize per winner" value={prizeLabel(campaign)} />
        <Fact label="Entry opens" value={campaignTime(campaign.opensAt, campaign)} />
        <Fact label="Entry closes" value={campaignTime(campaign.closesAt, campaign)} />
        <Fact label="Draw" value={campaignTime(campaign.drawAt, campaign)} />
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{campaign.prize.note}.</p>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight">How to enter</h2>
        <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          {campaign.tasks.map((task, index) => (
            <li key={task.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl bg-card p-5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-foreground">{task.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{task.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight">Good to know</h2>
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-card p-5">
            <h3 className="font-semibold">Referral link disclosure</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{campaign.referralDisclosure}</p>
          </div>
          <div className="rounded-2xl bg-card p-5">
            <h3 className="font-semibold">Buying is never required</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{campaign.purchaseProofNote}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Rules version {campaign.rulesVersion}</p>
      </section>
    </main>
  );
}
