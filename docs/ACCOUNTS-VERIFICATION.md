# Account implementation verification

Validated on 4 October 2026. Supabase is not configured in this checkout; hosted account operations are not yet live.

## Completed checks

- Production build and TypeScript compilation passed.
- All 22 local tests passed, including provider-call contracts, reset-response privacy, guest merge, account isolation, cached state restoration, greeting fallbacks and last-write-wins/tombstone behavior.
- Updated the browser from the previous cached build using the app's Update now control. The preview server is running at http://127.0.0.1:4173/.
- Inspected Home at 390 × 844 and 1440 × 1000, and authentication at 390 × 844. Mobile has no horizontal overflow; header and bottom navigation use fixed positioning. Desktop retains its fixed sidebar.
- Guest manuals remain accessible. An unconfigured account service visibly disables submissions rather than simulating authentication.
- No browser console errors were reported during the final preview inspection.

## Before and after

Screenshots retain the device's existing dark theme and reading history.

| Viewport | Before | After |
| --- | --- | --- |
| 390 × 844 | ![Mobile before](screenshots/auth/before-390.png) | ![Mobile after](screenshots/auth/after-390.png) |
| 1440 × 1000 | ![Desktop before](screenshots/auth/before-1440.png) | ![Desktop after](screenshots/auth/after-1440.png) |

![Mobile authentication](screenshots/auth/auth-390.png)

## Pending live service validation

Follow [account setup](ACCOUNTS-SETUP.md) to configure the public project URL/key, apply the SQL migration and enable email/Google authentication. Then run the documented hosted signup, verification, sign-in, reset, linking, sign-out, cross-device sync and deletion checks. Execute the supplied SQL ownership tests in a disposable database. Local mock tests do not establish that a deployed provider or database is configured correctly.

Signed-in offline cold start has local state coverage; real browser testing with an issued Supabase session and a disconnected network remains pending. Physical mobile keyboard behavior and screen-reader testing are also pending. Fill the privacy contact and actual project data region before publishing; the privacy page is explicitly a draft.
