import { createFileRoute, Link } from "@tanstack/react-router";
import { Trophy } from "lucide-react";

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

function Fact({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <div className={`${tint} flex min-h-36 w-56 shrink-0 snap-start flex-col justify-between rounded-3xl p-5 sm:w-auto`}>
      <dt className="text-sm font-bold text-foreground">{label}</dt>
      <dd className="mt-6 text-xl leading-tight font-extrabold text-foreground">{value}</dd>
    </div>
  );
}

function Index() {
  const campaign = currentCampaign;
  const open = isEntryOpen(campaign);
  const missing = missingRequirements(campaign);

  return (
    <main className="mx-auto max-w-5xl px-3 pt-2 pb-10 sm:px-6">
      <section className="rounded-[2rem] bg-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-lg font-bold">Giveaway</p>
          <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-sm font-bold text-muted-foreground">
            <Trophy aria-hidden className="size-4 shrink-0 text-primary" />
            {campaign.winnersCount} winners
          </span>
        </div>
        <h1 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">
          {campaign.winnersCount} winners, paid to buy their own prop account.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          {campaign.entryFeeNote}
        </p>
        <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold">
          <span aria-hidden className={`size-2.5 rounded-full ${open ? "bg-success" : "bg-muted-foreground"}`} />
          <span className={open ? "text-success" : "text-foreground"}>
            {open ? "Entry is open" : "Entry is not open yet"}
          </span>
        </p>
        {!open && missing.length > 0 ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Still to be announced before entry opens: {missing.join(", ")}.
          </p>
        ) : null}
      </section>

      <section className="mt-10 px-2 sm:px-0">
        <h2 className="text-2xl font-bold tracking-tight">The details</h2>
        <p className="text-sm text-muted-foreground">{campaign.prize.note}.</p>
      </section>
      <dl className="mt-5 flex snap-x gap-3 overflow-x-auto px-2 pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        <Fact tint="tint-ember" label="Prize per winner" value={prizeLabel(campaign)} />
        <Fact tint="tint-plum" label="Entry opens" value={campaignTime(campaign.opensAt, campaign)} />
        <Fact tint="tint-violet" label="Entry closes" value={campaignTime(campaign.closesAt, campaign)} />
        <Fact tint="tint-ink" label="Draw" value={campaignTime(campaign.drawAt, campaign)} />
      </dl>

      <section className="mt-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-2 sm:px-0">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight">How to enter</h2>
            <p className="text-sm text-muted-foreground">Complete every step</p>
          </div>
          <Link to="/winners" className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-foreground hover:text-primary">
            See winners
          </Link>
        </div>
        <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {campaign.tasks.map((task, index) => (
            <li key={task.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-3xl bg-card p-5">
              <span className={`${index % 2 === 0 ? "ring-warm" : "ring-cool"} flex size-12 shrink-0 rounded-full p-[3px]`}>
                <span className="flex size-full items-center justify-center rounded-full bg-card text-base font-extrabold text-foreground">
                  {index + 1}
                </span>
              </span>
              <div className="min-w-0">
                <h3 className="font-bold text-foreground">{task.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{task.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <div className="px-2 sm:px-0">
          <h2 className="text-2xl font-bold tracking-tight">Good to know</h2>
          <p className="text-sm text-muted-foreground">Rules version {campaign.rulesVersion}</p>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-3xl bg-card p-5">
            <h3 className="font-bold">Referral link disclosure</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{campaign.referralDisclosure}</p>
          </div>
          <div className="rounded-3xl bg-card p-5">
            <h3 className="font-bold">Buying is never required</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{campaign.purchaseProofNote}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
