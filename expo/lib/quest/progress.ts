import { currentCampaign } from "./campaign";
import type { Campaign, CampaignTask, Participant, TaskProgress, TaskState } from "./types";

/** One task as the checklist shows it: the definition plus this participant's state. */
export type TaskView = CampaignTask & { state: TaskState };

export function taskViews(
  participant: Participant | null,
  progress: Record<string, TaskProgress>,
): TaskView[] {
  return currentCampaign.tasks.map((task) => ({
    ...task,
    state: participant ? (progress[task.id]?.state ?? "todo") : "todo",
  }));
}

/** Referrals that count toward the requirement: people who joined through this code and finished signing up. */
export function referralCount(participant: Participant | null): number {
  if (!participant) return 0;
  // One code can only be credited once, so a duplicate sign-up cannot inflate the count.
  return new Set(participant.referredCodes).size;
}

/** The referral task is the one task the app can decide on its own. */
export function isTaskDone(task: TaskView, participant: Participant | null): boolean {
  if (task.kind === "referral")
    return referralCount(participant) >= currentCampaign.referralsRequired;
  return task.state !== "todo";
}

export type EntryBlocker = {
  /** Short label for the checklist row. */
  label: string;
  /** What the participant has to do about it. */
  detail: string;
};

/** Everything still between this participant and a valid entry, in the order they should fix it. */
export function entryBlockers(
  participant: Participant | null,
  tasks: TaskView[],
  campaign: Campaign,
  entryOpen: boolean,
  missing: string[],
): EntryBlocker[] {
  const blockers: EntryBlocker[] = [];

  if (missing.length > 0) {
    blockers.push({
      label: "Campaign not finished",
      detail: `The organizer still has to set: ${missing.join(", ")}.`,
    });
  } else if (!entryOpen) {
    blockers.push({
      label: "Entry is closed",
      detail: "Entry opens when the organizer opens the campaign.",
    });
  }
  if (!participant) {
    blockers.push({ label: "Create your account", detail: "Sign up with your email to enter." });
  }
  if (participant && !participant.rulesAccepted) {
    blockers.push({
      label: "Accept the campaign rules",
      detail: "Read and accept the rules for this campaign.",
    });
  }
  for (const task of tasks) {
    if (!task.required || isTaskDone(task, participant)) continue;
    blockers.push({
      label: task.title,
      detail:
        task.kind === "referral"
          ? `${referralCount(participant)} of ${campaign.referralsRequired} referrals counted.`
          : task.detail,
    });
  }
  return blockers;
}

/** How many required tasks are settled, for the progress ring and the checklist header. */
export function requiredProgress(
  participant: Participant | null,
  tasks: TaskView[],
): { done: number; total: number } {
  const required = tasks.filter((task) => task.required);
  return {
    done: required.filter((task) => isTaskDone(task, participant)).length,
    total: required.length,
  };
}
