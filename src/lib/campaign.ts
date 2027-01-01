// One campaign definition for the phone app and the website: the phone's file is the source, so a requirement the
// organizer changes there changes on both.
export { currentCampaign, missingRequirements, isEntryOpen } from "../../expo/lib/quest/campaign";
export type { Campaign, CampaignTask, PublicWinner, TaskKind } from "../../expo/lib/quest/types";

import type { Campaign, PublicWinner } from "../../expo/lib/quest/types";

/**
 * Winners who agreed to be listed. Empty until consented records are stored: a row is never typed in by hand, and
 * the type carries only the chosen name, campaign, prize and win date.
 */
export const publicWinners: PublicWinner[] = [];

/** A time the organizer sets, read in the campaign's timezone; an unset one says so instead of guessing. */
export function campaignTime(iso: string | null, campaign: Campaign): string {
  if (!iso) return "To be announced";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "To be announced";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: campaign.timezone,
  });
}

export function prizeLabel(campaign: Campaign): string {
  const { amount, currency } = campaign.prize;
  if (amount === null || currency === null) return "To be announced";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}
