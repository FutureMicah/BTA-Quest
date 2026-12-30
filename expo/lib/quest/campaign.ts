import type { Campaign } from "./types";

/**
 * The campaign the phone runs. Edit this object (or serve the same shape from the backend) to change what entrants
 * have to do; the screens read every requirement from here, so nothing is hard-coded in a component.
 *
 * Amounts, dates, countries and the minimum age stay null/empty until the organizer sets them. The screens show
 * "Not set yet" for those instead of a guessed value, and the entry button stays closed while a requirement is
 * missing: an entrant must never accept rules the organizer has not finished writing.
 */
export const currentCampaign: Campaign = {
  id: "founding-20",
  name: "Founding 20",
  organizer: "BlackTradeAcademy",
  status: "draft",
  winnersCount: 20,
  prize: {
    amount: null,
    currency: null,
    note: "Cash, paid to each winner so they buy and register their own prop account",
  },
  referralsRequired: 5,
  opensAt: null,
  closesAt: null,
  drawAt: null,
  timezone: "Africa/Lagos",
  countries: [],
  minimumAge: null,
  rulesVersion: "2026-12-30.1",
  entryFeeNote:
    "Free to enter. Nothing has to be bought, and buying a prop account is never required to enter or to win.",
  referralDisclosure:
    "The prop-firm link in this app is the organizer's referral link. The organizer may earn a commission when you buy through it, and the price you pay is the same either way.",
  purchaseProofNote:
    "Winners are paid cash and buy their own prop account, so the account is fully theirs. A purchase screenshot earns eligibility for the next giveaway only: it never changes a draw result in this one.",
  tasks: [
    {
      id: "follow-x",
      title: "Follow the X accounts",
      detail: "Follow @BlackTradeAcademy and the partner account named in the campaign post on X.",
      kind: "follow",
      proof: "review",
      url: "https://x.com/BlackTradeAcademy",
      required: true,
    },
    {
      id: "follow-tiktok",
      title: "Follow on TikTok",
      detail: "Follow the academy's TikTok account so campaign posts reach you.",
      kind: "follow",
      proof: "review",
      required: true,
    },
    {
      id: "repost",
      title: "Repost the campaign post",
      detail: "Repost (or quote) the pinned campaign post on X. Keep it up until the draw.",
      kind: "repost",
      proof: "review",
      required: true,
    },
    {
      id: "comment",
      title: "Comment on the campaign post",
      detail: "Leave one real comment on the campaign post with your giveaway username.",
      kind: "comment",
      proof: "review",
      required: true,
    },
    {
      id: "referrals",
      title: "Refer 5 verified people",
      detail:
        "Five new people must join through your link and verify their email. Duplicates, self-referrals and people who do not qualify do not count.",
      kind: "referral",
      proof: "auto",
      required: true,
    },
  ],
};

/**
 * A task that is never part of entry: buying a prop account through the organizer's link only earns eligibility for
 * the next campaign, so it is listed after entry, not inside it.
 */
export const futureEligibilityTask = {
  id: "prop-purchase",
  title: "Bought a prop account through the academy link",
  detail:
    "Winners only, after they are paid. Send a purchase screenshot for the next giveaway; it does not affect this draw.",
} as const;

/** Requirement gaps the organizer still has to fill before entry can open. */
export function missingRequirements(campaign: Campaign): string[] {
  const missing: string[] = [];
  if (campaign.prize.amount === null || campaign.prize.currency === null)
    missing.push("prize amount and currency");
  if (campaign.opensAt === null) missing.push("entry open time");
  if (campaign.closesAt === null) missing.push("entry close time");
  if (campaign.drawAt === null) missing.push("draw date");
  if (campaign.countries.length === 0) missing.push("eligible countries");
  if (campaign.minimumAge === null) missing.push("minimum age");
  return missing;
}

export function isEntryOpen(campaign: Campaign): boolean {
  return campaign.status === "open" && missingRequirements(campaign).length === 0;
}
