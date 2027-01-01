import { currentCampaign } from "./campaign";
import type { Campaign } from "./types";

/**
 * How the campaign's own facts are written down.
 *
 * Every date reads in the campaign's timezone, not the phone's, so an entrant in another country sees the same
 * deadline the organizer published. A value the organizer has not set says so; nothing here guesses an amount, a
 * date or a country.
 */
const ZONE = currentCampaign.timezone;

function parse(iso: string | null): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "12 Jan" - the short form for a stat tile. */
export function campaignDay(iso: string | null): string {
  const date = parse(iso);
  if (!date) return "Not set";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: ZONE,
  });
}

/** "12 Jan 2027" - the full form for a rule row. */
export function campaignDate(iso: string | null): string {
  const date = parse(iso);
  if (!date) return "Not set yet";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ZONE,
  });
}

/** "12 Jan, 20:00" - a deadline, with the time the organizer set it to. */
export function campaignDateTime(iso: string | null): string {
  const date = parse(iso);
  if (!date) return "Not set yet";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ZONE,
  });
}

/** "Sun 12 Jan" - for a row that has to carry the weekday too. */
export function campaignWeekday(iso: string | null): string {
  const date = parse(iso);
  if (!date) return "Not set yet";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: ZONE,
  });
}

/**
 * The prize as written, in words this app can stand behind: the organizer's note while the amount is unset, and the
 * amount itself once they set one.
 */
export function prizeLine(campaign: Campaign): string {
  const { amount, currency, note } = campaign.prize;
  if (amount === null || !currency) return note;
  return `${currency} ${amount.toLocaleString("en-GB")} per winner`;
}

/** "MT" from "Micah T." - the monogram the account screen shows. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

/** "1 step left" / "3 steps left" - reads right at every count, including zero. */
export function stepsLeft(count: number): string {
  if (count <= 0) return "Nothing left";
  return count === 1 ? "1 step left" : `${count} steps left`;
}
