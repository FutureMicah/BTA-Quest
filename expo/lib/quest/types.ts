/**
 * Shapes for the giveaway: a campaign, its tasks, and what the phone keeps about a participant.
 *
 * The phone has no campaign database yet (`src/routes/README.md` documents the backend that serves it; the roadmap
 * lists the operations still to add), so these types are the contract that backend will fill. Nothing here stores a
 * password, a bank detail or a payout account: payout details are collected after the draw through a separate secure
 * flow and never live on this device.
 */

/** What a participant has to do. `purchase` only ever counts toward a future campaign, never entry in this one. */
export type TaskKind = "follow" | "repost" | "comment" | "referral" | "purchase";

/** How a task gets confirmed: by the app, by an organizer reviewing a screenshot, or by a link the app opens. */
export type TaskProof = "auto" | "review" | "link";

export type CampaignTask = {
  id: string;
  title: string;
  detail: string;
  kind: TaskKind;
  proof: TaskProof;
  /** Where the task happens, when it happens outside the app. Opened with `openURL`. */
  url?: string;
  /** A required task blocks entry until it is submitted. */
  required: boolean;
};

export type CampaignPrize = {
  /** Null until the organizer sets it: the app shows "not set" rather than a guessed amount. */
  amount: number | null;
  currency: string | null;
  /** What one winner receives, in words, so a cash prize reads plainly before the amount is set. */
  note: string;
};

export type Campaign = {
  id: string;
  name: string;
  organizer: string;
  status: "draft" | "open" | "closed" | "drawn";
  winnersCount: number;
  prize: CampaignPrize;
  /** Valid, email-verified referrals one entrant needs. */
  referralsRequired: number;
  opensAt: string | null;
  closesAt: string | null;
  drawAt: string | null;
  timezone: string;
  countries: string[];
  minimumAge: number | null;
  /** Bumped whenever the organizer changes the rules; consent is recorded per version. */
  rulesVersion: string;
  /** Says plainly that the prop-firm link is the organizer's referral link. */
  /** The organizer's own wording for what entry costs; never assumed by a screen. */
  entryFeeNote: string;
  referralDisclosure: string;
  /** Says plainly that a purchase is thanked with a screenshot and earns future eligibility only. */
  purchaseProofNote: string;
  tasks: CampaignTask[];
};

/** One participant's submission for one task. `submitted` waits on the organizer; `approved` is confirmed. */
export type TaskState = "todo" | "submitted" | "approved";

export type TaskProgress = {
  state: TaskState;
  /** ISO timestamp of the last change, so a reviewer can order submissions. */
  at: string;
};

/**
 * The account the phone holds. No password: credentials belong to the backend once it exists, and the local
 * sign-in is a preview that never keeps a secret on the device.
 */
export type Participant = {
  id: string;
  email: string;
  displayName: string;
  /** This participant's own referral code, shared as a link. */
  referralCode: string;
  /** The code they arrived through, kept once: a referral credits the first link used. */
  referredByCode: string | null;
  /** Codes that arrived through this participant's link and finished sign-up. */
  referredCodes: string[];
  /** Set when they entered the campaign; null means they have an account but are not an entrant yet. */
  enteredAt: string | null;
  /** Whether they agreed to appear on the public winners board if they win. Never assumed. */
  consentToWinnersBoard: boolean;
  /** Rules version they accepted, with when. */
  rulesAccepted: { version: string; at: string } | null;
};

/** The only fields the public winners board may ever show. */
export type PublicWinner = {
  id: string;
  chosenName: string;
  campaign: string;
  prize: string;
  winDate: string;
  /** The winner opted in before this record existed. */
  consented: true;
};
