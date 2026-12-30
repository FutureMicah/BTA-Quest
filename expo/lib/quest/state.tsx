import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { currentCampaign, isEntryOpen, missingRequirements } from "./campaign";
import {
  entryBlockers,
  referralCount,
  requiredProgress,
  taskViews,
  type EntryBlocker,
  type TaskView,
} from "./progress";
import { readSnapshot, writeSnapshot } from "./storage";
import type { Participant, PublicWinner, TaskProgress } from "./types";

/**
 * The participant side of BlackTrade Quest, held in one snapshot.
 *
 * This is the seam for the campaign backend. `src/routes/README.md` describes the operations that belong under
 * `/api/public` (sign-up, email verification, referral credit, task proof review, the draw, winners); none of them
 * exist yet, and `AGENTS.md` keeps the database under Lovable. Until they do, every action below runs on this device
 * and the screens say so where it matters, instead of implying a shared campaign state.
 *
 * Deliberately absent: passwords (never stored, never hashed here), bank or payout details (collected after the
 * draw in a separate secure flow), and any winner the app did not receive from the backend.
 */
type Snapshot = {
  version: 1;
  accounts: Record<string, Participant>;
  /** account email -> task id -> submission. */
  taskProgress: Record<string, Record<string, TaskProgress>>;
  sessionEmail: string | null;
  /** Empty until the backend returns opted-in winners; the board never invents an entry. */
  publicWinners: PublicWinner[];
  /** A code from an invite link, applied to the next account created on this device. */
  pendingReferralCode: string | null;
};

const emptySnapshot: Snapshot = {
  version: 1,
  accounts: {},
  taskProgress: {},
  sessionEmail: null,
  publicWinners: [],
  pendingReferralCode: null,
};

export type ActionResult = { ok: true } | { ok: false; error: string };

type QuestContextValue = {
  ready: boolean;
  participant: Participant | null;
  tasks: TaskView[];
  blockers: EntryBlocker[];
  missing: string[];
  entryOpen: boolean;
  progress: { done: number; total: number };
  referrals: number;
  winners: PublicWinner[];
  pendingReferralCode: string | null;
  signUp: (input: { email: string; displayName: string; password: string }) => ActionResult;
  signIn: (input: { email: string }) => ActionResult;
  signOut: () => void;
  submitTask: (taskId: string) => ActionResult;
  withdrawTask: (taskId: string) => void;
  acceptRules: () => ActionResult;
  setConsent: (consented: boolean) => void;
  enterCampaign: () => ActionResult;
  applyReferralCode: (code: string) => void;
};

const QuestContext = createContext<QuestContextValue | null>(null);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A short, sayable code: two initials-ish letters plus six base-36 characters. */
function makeReferralCode(email: string): string {
  const seed = email.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const head = (seed.slice(0, 2) || "BQ").padEnd(2, "X");
  const tail = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "Q");
  return `${head}${tail}`;
}

export function QuestProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    void readSnapshot<Snapshot>().then((stored) => {
      if (!live) return;
      if (stored && stored.version === 1) {
        setSnapshot({ ...emptySnapshot, ...stored, version: 1 });
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void writeSnapshot(snapshot);
  }, [ready, snapshot]);

  const email = snapshot.sessionEmail;
  const participant = email ? (snapshot.accounts[email] ?? null) : null;
  const progressForParticipant = useMemo(
    () => (email ? (snapshot.taskProgress[email] ?? {}) : {}),
    [email, snapshot.taskProgress],
  );

  const patchParticipant = useCallback(
    (address: string, patch: (current: Participant) => Participant) => {
      setSnapshot((current) => {
        const account = current.accounts[address];
        if (!account) return current;
        return { ...current, accounts: { ...current.accounts, [address]: patch(account) } };
      });
    },
    [],
  );

  const signUp = useCallback<QuestContextValue["signUp"]>(
    ({ email: rawEmail, displayName, password }) => {
      const address = rawEmail.trim().toLowerCase();
      if (!EMAIL.test(address)) return { ok: false, error: "That email does not look right." };
      if (password.length < 8)
        return { ok: false, error: "Use at least 8 characters for the password." };
      const name = displayName.trim();
      if (name.length < 2)
        return { ok: false, error: "Add the name you want on the winners board." };
      if (snapshot.accounts[address])
        return { ok: false, error: "That email already has an account. Sign in instead." };

      const referralCode = makeReferralCode(address);
      const newAccount: Participant = {
        id: `${Date.now().toString(36)}-${referralCode}`,
        email: address,
        displayName: name,
        referralCode,
        referredByCode: null,
        referredCodes: [],
        enteredAt: null,
        consentToWinnersBoard: false,
        rulesAccepted: null,
      };

      setSnapshot((current) => {
        const creditedCode = current.pendingReferralCode?.toUpperCase() ?? null;
        const referrerEmail = creditedCode
          ? Object.keys(current.accounts).find(
              (key) => current.accounts[key].referralCode.toUpperCase() === creditedCode,
            )
          : undefined;
        // A self-referral is not a referral: the credit only lands when the two accounts differ.
        const accounts = { ...current.accounts, [address]: newAccount };
        if (referrerEmail && referrerEmail !== address) {
          const referrer = accounts[referrerEmail];
          accounts[referrerEmail] = {
            ...referrer,
            referredCodes: referrer.referredCodes.includes(referralCode)
              ? referrer.referredCodes
              : [...referrer.referredCodes, referralCode],
          };
          accounts[address] = { ...newAccount, referredByCode: referrer.referralCode };
        }
        return { ...current, accounts, sessionEmail: address, pendingReferralCode: null };
      });
      return { ok: true };
    },
    [snapshot.accounts],
  );

  const signIn = useCallback<QuestContextValue["signIn"]>(
    ({ email: rawEmail }) => {
      const address = rawEmail.trim().toLowerCase();
      if (!snapshot.accounts[address]) {
        return {
          ok: false,
          error: "No account on this device for that email yet. Create one first.",
        };
      }
      setSnapshot((current) => ({ ...current, sessionEmail: address }));
      return { ok: true };
    },
    [snapshot.accounts],
  );

  const signOut = useCallback(() => {
    setSnapshot((current) => ({ ...current, sessionEmail: null }));
  }, []);

  const setTaskState = useCallback(
    (taskId: string, state: TaskProgress["state"] | null) => {
      if (!email) return;
      setSnapshot((current) => {
        const forAccount = { ...(current.taskProgress[email] ?? {}) };
        if (state === null) delete forAccount[taskId];
        else forAccount[taskId] = { state, at: new Date().toISOString() };
        return { ...current, taskProgress: { ...current.taskProgress, [email]: forAccount } };
      });
    },
    [email],
  );

  const submitTask = useCallback<QuestContextValue["submitTask"]>(
    (taskId) => {
      const task = currentCampaign.tasks.find((candidate) => candidate.id === taskId);
      if (!task) return { ok: false, error: "That task is not part of this campaign." };
      if (!participant) return { ok: false, error: "Create your account before tracking tasks." };
      if (task.kind === "referral") {
        return {
          ok: false,
          error: "Referrals count on their own as people join through your link.",
        };
      }
      setTaskState(taskId, "submitted");
      return { ok: true };
    },
    [participant, setTaskState],
  );

  const withdrawTask = useCallback(
    (taskId: string) => {
      setTaskState(taskId, null);
    },
    [setTaskState],
  );

  const acceptRules = useCallback<QuestContextValue["acceptRules"]>(() => {
    if (!email) return { ok: false, error: "Create your account first." };
    patchParticipant(email, (current) => ({
      ...current,
      rulesAccepted: { version: currentCampaign.rulesVersion, at: new Date().toISOString() },
    }));
    return { ok: true };
  }, [email, patchParticipant]);

  const setConsent = useCallback(
    (consented: boolean) => {
      if (!email) return;
      patchParticipant(email, (current) => ({ ...current, consentToWinnersBoard: consented }));
    },
    [email, patchParticipant],
  );

  const applyReferralCode = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setSnapshot((current) =>
      current.sessionEmail ? current : { ...current, pendingReferralCode: clean },
    );
  }, []);

  const missing = useMemo(() => missingRequirements(currentCampaign), []);
  const entryOpen = isEntryOpen(currentCampaign);
  const tasks = useMemo(
    () => taskViews(participant, progressForParticipant),
    [participant, progressForParticipant],
  );
  const blockers = useMemo(
    () => entryBlockers(participant, tasks, currentCampaign, entryOpen, missing),
    [participant, tasks, entryOpen, missing],
  );
  const progress = useMemo(() => requiredProgress(participant, tasks), [participant, tasks]);

  const enterCampaign = useCallback<QuestContextValue["enterCampaign"]>(() => {
    if (!participant) return { ok: false, error: "Create your account first." };
    const blocking = entryBlockers(participant, tasks, currentCampaign, entryOpen, missing);
    if (blocking.length > 0) return { ok: false, error: blocking[0].detail };
    patchParticipant(participant.email, (current) => ({
      ...current,
      enteredAt: current.enteredAt ?? new Date().toISOString(),
    }));
    return { ok: true };
  }, [participant, tasks, entryOpen, missing, patchParticipant]);

  const value = useMemo<QuestContextValue>(
    () => ({
      ready,
      participant,
      tasks,
      blockers,
      missing,
      entryOpen,
      progress,
      referrals: referralCount(participant),
      winners: snapshot.publicWinners,
      pendingReferralCode: snapshot.pendingReferralCode,
      signUp,
      signIn,
      signOut,
      submitTask,
      withdrawTask,
      acceptRules,
      setConsent,
      enterCampaign,
      applyReferralCode,
    }),
    [
      ready,
      participant,
      tasks,
      blockers,
      missing,
      entryOpen,
      progress,
      snapshot.publicWinners,
      snapshot.pendingReferralCode,
      signUp,
      signIn,
      signOut,
      submitTask,
      withdrawTask,
      acceptRules,
      setConsent,
      enterCampaign,
      applyReferralCode,
    ],
  );

  return <QuestContext.Provider value={value}>{children}</QuestContext.Provider>;
}

export function useQuest(): QuestContextValue {
  const value = useContext(QuestContext);
  if (!value) throw new Error("useQuest must be used inside QuestProvider");
  return value;
}
