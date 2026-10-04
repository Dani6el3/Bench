# Optional accounts for bench.

## Architecture

Supabase owns password authentication, PKCE OAuth, verification, refresh tokens and session persistence. Guest is the default; no manual route has an auth guard. Profile/account routes offer sign-in without blocking the library. An unconfigured build clearly disables account submissions while leaving all educational features usable.

Local storage remains the UI's immediate source of truth, using the existing small-record storage architecture. Each account has a separate `bench-data:<user-id>` envelope containing its validated state and timestamped record ledger. The guest envelope is separate; legacy `bench-v2` content migrates on sign-in. Supabase persists its own session. Bench separately caches only the display identity and profile, never passwords or custom tokens. Photos use account-scoped IndexedDB databases and remain device-only.

Tables: `bench_profiles` stores one profile document per auth user; `bench_records` stores individual bookmarks, notes, local setup entries, study cards, rehearsal sessions, reading records and settings. Both have ownership RLS and auth-user cascade deletion. Writes use a narrow SQL RPC with `auth.uid()` ownership and an expected-user check to reject requests crossing an account switch. Its conditional upsert applies last-write-wins by `(updated_ms, device)` atomically. Bookmark deletion uses retained tombstones. Devices should have automatic date/time enabled; future-clock edits can dominate older timestamps.

The sync loop pulls a paginated snapshot, merges records, and uploads changed/new records in batches. It runs after sign-in, on focus/reconnection, every 30 seconds, and after local edits settle. Failures leave the local ledger intact for retry. Remote notes/setup conflicts get an exportable archive; profile/progress records use LWW. No realtime subscription or server dependency is required to read or edit locally. Very large records (over 1 MiB) are rejected by the backend; export and reduce an oversized note/backup before retrying.

Guest-to-account merge unions bookmarks, retains each side's independent entries and archives the complete original guest state before clearing its old namespace. This avoids losing conflicting guest notes/progress. Existing account values win immediate key collisions; subsequent device conflicts use LWW. Archives sync and can be downloaded from Profile → Export records & merge backups. Guest photos move locally into the account photo database. Guest mode after sign-out cannot display the account's notes or photos.

## Connect your project

1. Create a Supabase project in a region you have reviewed for data-protection requirements. Record the actual region, controller contact, retention policy and cross-border safeguards. These have **not** been chosen or legally approved by this implementation.
2. Run `supabase/migrations/202610040001_accounts.sql` in the SQL editor. Review the two narrowly scoped SECURITY DEFINER functions; only authenticated callers may invoke them. No arbitrary user ID is accepted as an owner.
3. Copy `.env.example` to `.env.local`; fill `VITE_SUPABASE_URL` and the project's **publishable key** (`sb_publishable_...`). The client intentionally does not accept service/secret keys. Configure `VITE_DATA_REGION` and `VITE_PRIVACY_CONTACT` before production use. Environment files are ignored by Git.
4. Enable email/password in Auth. Keep **Confirm email enabled**. Set minimum password length to at least 8 and configure production SMTP/delivery limits. Supabase may deliberately obscure duplicate-email status; the UI preserves this protection.
5. In Auth URL Configuration set the production Site URL and explicitly allow these development redirects (plus equivalent HTTPS production URLs):
   - `http://127.0.0.1:5173/?auth=verify`
   - `http://127.0.0.1:5173/?auth=recovery`
   - `http://127.0.0.1:5173/?auth=google`
   - The same three paths on port `4173` for production preview.
   - Add `localhost` separately only if you actually use it. It has a different local cache from `127.0.0.1`.
6. Restart `npm run dev`, or run `npm run build` then `npm run preview`. Apply the available app update in the preview browser. Vite embeds public configuration at build time.

Verification/reset PKCE links should be opened in the browser that requested them; if the verifier is unavailable, request a fresh link there. Redirect callbacks use the URL query, leaving the app's hash routes available. Password reset is guarded by the SDK recovery event/session; account existence is never disclosed by the reset response.

## Google

Create a Google Cloud OAuth web client and configure its consent screen, app identity/privacy-policy URL and test users while in testing mode. Use the callback URL shown in **Supabase Auth → Providers → Google** (typically `https://<project-ref>.supabase.co/auth/v1/callback`) as the Google authorised redirect URI. Add your real development/production origins as required by Google's client setup. Put the Google client ID and secret in Supabase's provider configuration, **never Vite**. Enable manual identity linking in Supabase if the Profile → Link Google option is to be used.

The app uses hosted full-page redirects rather than popups to avoid mobile popup blockers. Google cancellation returns to the auth screen with a safe message. Provider-owned verified identity linking is used; the app never merges accounts by email itself. Sign in through the original method before using Link Google. A Google given name/photo prefills the profile editor without overwriting an existing cloud profile; greetings fall back to the cached provider name.

## Sign-out, deletion and privacy

Sign-out uses Supabase's local-session revocation. Shared-device removal is the default checkbox in Profile; export or sync unsent changes before using it. Ordinary sign-out hides the local account copy and restores guest mode. Shared-device sign-out deletes that account's local envelope and photos. Session revocation and cloud deletion need connectivity; this never prevents access to manuals.

Account deletion requires typing DELETE, verifies the current user with the provider, then calls `delete_own_bench_account(expected_user)`. The function can delete only the caller's auth row; foreign keys cascade to learning/profile rows. Device data is cleared only after cloud deletion succeeds. No Supabase Storage objects are created by this app. If you later add cloud photos, include storage deletion in this workflow. Offline copies on other devices and downloaded exports cannot be remotely erased; provider backups have a separate retention policy which the operator must specify.

The in-app privacy policy is explicitly a draft. Confirm controller/contact, lawful basis, processor agreements, retention, rights handling, and any international transfer safeguards under Nigeria's Data Protection Act 2023 before public signup. Do not collect patient identifiers or clinical records.

## Validation and release gate

Automated local tests cover provider-call contracts for sign-up/verification, sign-in errors, Google/linking/cancellation, neutral reset messaging, password update, local sign-out and own-account deletion; greeting, LWW/tombstones, guest merge, cached offline cold start and account isolation are also tested. These use mocks/local storage fixtures; they do **not** prove delivery or hosted-provider configuration.

Run `npm test` and `npm run build`. Run `supabase/tests/ownership.sql` only against a disposable/local Supabase database after the migration. That integration test checks user isolation, stale-write rejection, account-switch guards and deletion cascade. It was not run here because no project/database credentials were supplied.

Before release, validate with two test accounts and two browser profiles: actual verification email, Google grant/cancel/link, expired/revoked session, reset link, offline reload while signed in, independent note edits plus removed bookmarks, guest merge including photos, shared sign-out, deletion and forbidden access to the other user's rows. Test a real phone keyboard and safe-area device. Do not describe hosted auth/RLS/SMTP as production-verified until this pass succeeds.

Official references: [Supabase password auth](https://supabase.com/docs/guides/auth/passwords), [Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking), [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security), [NDPC Act](https://www.ndpc.gov.ng/ndp-act-2023/).
