# Open tasks

- Website (`src/routes/index.tsx`, `src/routes/winners.tsx`): the giveaway page and the public past winners page are live, reading the same campaign definition as the phone. Sign-up, entry and the account area on the website are not built: they need Lovable Cloud accounts, not device-only storage.

- Add the admin screen that records a win and creates a one-use private approval link, and show only opted-in winners on the public screen. The backend web app is scaffolded; waiting on Lovable Cloud, which could not be enabled because the workspace has no remaining credits.

## In progress: the entrant slice (phone app)

Built on the phone side only, no backend, no schema changes (Lovable owns `supabase/migrations/` and `drizzle/`; neither directory exists yet).

- Accounts (`expo/app/account.tsx`, `expo/lib/quest/state.tsx`): email, display name and password. Email and password are validated, the password is dropped and never stored; the account lives on this device.
- Campaign (`expo/lib/quest/campaign.ts`): one object holds prizes, winners count, referrals required, tasks, rules version, disclosures, timezone, dates, countries and minimum age. Screens read every requirement from it.
- Tasks (`expo/lib/quest/progress.ts`): social tasks are proof `review` (participant marks done, organizer approves later). The referral task is the only one the app settles itself.
- Referrals: each account gets a code; a code credits once, never itself, and the count only moves on sign-up. Email verification is not built, so the screen says a referral is not verified yet rather than counting it as valid.
- Entry: blocked while the organizer still has to set the prize amount, dates, countries or minimum age, while rules are unaccepted, or while a required task is open. Entry records `enteredAt` only.
- Winners (`expo/app/winners.tsx`, `PublicWinner`): name, campaign, prize and date, and nothing else. No email, payout account or purchase screenshot exists on that type; the list is empty until the backend returns opted-in records.
- Future eligibility (`futureEligibilityTask`): a prop-account purchase is thanked with a screenshot and earns the next campaign only, never a change to this draw.
- Dark style: `userInterfaceStyle: "dark"`, `palette.dark`, one card style, pills, a progress bar, a thumb-reachable tab bar.

Not built yet, and the honest gap in this slice: the draw itself has no implementation on the phone (no seeded order, no audit record), because a draw that cannot be replayed by an auditor is not worth shipping. That belongs in the backend together with everything else below.

Still blocked on the backend (Lovable Cloud, no credits): real email verification, shared campaign and referral state, proof upload and the review queue, the draw with a published seed and audit trail, payout records, the winner consent link, and the admin screens. `expo/lib/quest` is the seam those routes replace.
