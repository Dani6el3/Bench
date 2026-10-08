# Signed-in learning features — 7 October 2026

## Implementation

Local account-scoped storage is the UI source of truth. Manuals, search, rehearsal and timers remain available without an account. Daily Drill is five existing Q&A items, prioritising due missed questions, then due questions, then unseen questions. Ratings schedule Again at 10 minutes, Hard at one day and Good at twice the previous interval, capped at 90 days. Guests receive one sample on the device; sample answers are not saved. Existing guest bookmarks, notes and recall records still merge at sign-in.

Only completion of a five-question drill, a recall session, a rehearsal, a mock viva or a written case reflection earns a learning day. Opening the app does not earn drill progress; it counts only toward the separate attendance streak. One missed day may be bridged automatically per Monday–Sunday week; unused freezes do not accumulate. Updated 8 October: attendance is displayed separately as Daily streak, using the preserved daily visit dates. The adjacent Drill streak counts completed five-question daily drills only (with the weekly freeze). Other activities remain stored as learning records but do not increase the displayed drill counter. Signed-in visits are recorded on any visible app screen, including offline, once per local calendar day. Calendar days use device time, so this is a personal habit aid, not a tamper-proof achievement system.

Home shows three compact progress cards, prioritising the pinned and most recently opened bench. “View all progress” expands the other benches. Rings count current-version manuals explicitly marked reviewed, not competency. Exact-section resume retains the existing last-reading-position record.

Competency fields come from supplied chapter bench-v1-ch17; the four progression labels were explicitly requested for the app. Observations are append-only snapshots, not replacements for previous observations. An optional supervisor account ID shares that observation with that account. A separate designated account must submit the review online. Unresolved safety concerns prohibit confirmation. Account identity is authenticated; professional qualification is self-declared and must be checked locally. Neither a recorded level nor the exported logbook grants clinical authorisation.

Case of the Day rotates existing manual case sections by calendar day. It saves completion, not free-text reflections. Mock viva uses the chosen bank's first five questions and self-ratings; no audio is captured. Progress cards are previewed and downloaded as PNG, with first name and learning totals only. No automatic sharing or reminder permissions.

## Schema and persistence

`src/lib/engagement.ts` is the typed discriminated union; `src/lib/competency-model.ts` validates observations and review receipts. `src/content/competency.json` defines the levels and supplied sign-off fields.

| Record | Local key | Cloud location |
| --- | --- | --- |
| Daily deck | `deck:YYYY-MM-DD` | existing `bench_records`, kind `setting`, key `engagement:<local key>` |
| Answer | `answer:<day>:<procedure>:<version>:<question>` | same, one LWW record per answer |
| Completed activity | `learning:<day>:<activity>` | same; streak derived from completions |
| Photo manifest | `photo:<UUID>` | same; deletion uses a tombstone |
| Competency observation | `competency:<UUID>` | same, plus immutable review snapshot when submitted |
| Review receipt/inbox | `bench-assessments:<account ID>` device cache | new `bench_assessments` table |
| Photo bytes | account-scoped IndexedDB | private `bench-personal/<account ID>/<photo UUID>` Storage object |

Bookmarks, card scheduling/weak spots, notes, pinned bench, last position and local-setup entries retain the existing per-record sync. Timestamp then device ID resolves ties. Different answer records merge independently. Concurrent conflicting daily decks resolve LWW; all individual answers remain stored. A guest merge keeps an exportable archive for conflicts and copies guest photo blobs into the account namespace before background upload. No service-role key is used by the app.

## Database changes — apply before deployment

Existing migration `202610040001_accounts.sql` must already be installed.

1. Run `supabase/migrations/202610060002_personal_photos.sql`. Creates the private 5 MB JPEG/PNG/WebP bucket. SELECT, INSERT and DELETE require the first object-path component to equal `auth.uid()`. No public access or UPDATE policy. New images use new UUIDs.
2. Run `supabase/migrations/202610070003_competency.sql`. Creates `bench_assessments` and two security-definer RPCs with a fixed empty search path and explicit authenticated identity checks. SELECT RLS allows only the learner or designated assessor. Direct INSERT/UPDATE/DELETE are not granted. Submission rejects self-assessment and mismatched expected accounts; review is limited to the designated account, pending status and one decision. Original snapshots are immutable. Deleting the learner cascades their rows; deleting an assessor clears the account reference while preserving the learner's historic review text.

The existing owner-only `bench_profiles` and `bench_records` RLS remain unchanged. Photo or review sync errors do not block manuals or already-synced learning. Me reports pending sync. Shared-device sign-out clears photo and assessment caches. Account deletion removes private cloud photo objects before deleting the auth account and local copies.

## Validation

- 30 automated tests passed: scheduling, completed-only streaks, weekly freeze, account isolation, guest merge, offline cached state, LWW/tombstones, content/search/timers, schema rejection and multipage PDF export using the immutable server snapshot.
- Production build passed, including TypeScript and content validation. PDF export loads lazily; all generated chunks are included in the offline cache.
- Guest sample drill previously exercised through five answers to its completion summary.
- Production dependency audit reported zero known vulnerabilities (`npm audit --omit=dev`).

Not yet verified against the hosted project: migrations, two-account photo transfer/deletion, participant RLS, supervisor RPCs and full account deletion. No privileged database session was available; these SQL files have not been applied by the agent. Before release, use two test accounts and a third unrelated account to verify that only the learner and nominated assessor see an observation, only that assessor can review it, the learner cannot self-sign, and safety concerns require reassessment. Check photos never download across accounts. Test offline edits on both devices followed by reconnect; original observations and all independent answers must remain. Verify shared-device sign-out and account deletion remove their caches.

The privacy policy still needs the owner's real data region, contact, retention and transfer arrangements before public account rollout. Reminders remain off.
