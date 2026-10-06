# Daily visits

Signed-in accounts earn one visit date when the app is visible. Cached accounts count offline; guests do not. Focus, visibility changes and a 30-second foreground check handle midnight and returning from background. Background tabs cannot earn days. No past visits are invented.

Dates use the device's local calendar. Current streak includes a run ending yesterday until today is missed; missing a complete day resets the current run, preserving the best run. Invalid/future dates do not count. Device clock or timezone changes can affect this personal habit metric; it is not attendance proof.

State stores `streakDays`; each day syncs independently as an existing `setting` record with key `streak-day:YYYY-MM-DD` and value `true`. No new Supabase migration is required. The existing account ownership RLS applies. Distinct days from multiple devices merge without replacing a shared counter. Account export and deletion already include these records. Existing clients should be updated for streak display support.

Validation covers empty history, gaps, yesterday grace, leap/year boundaries, invalid/future dates, repeated same-day visits, account isolation, local cold-start restoration and remote day merging. Hosted multi-device sync still depends on configured Supabase tables and permissions.
