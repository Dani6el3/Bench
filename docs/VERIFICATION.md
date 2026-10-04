# Verification — 30 September 2026

- Production build: typed content checks, TypeScript and Vite bundling passed.
- Nine automated tests cover fuzzy search, empty search, query timing, timer deadline recovery, invalid dilution inputs, review scheduling, source references, local-approval constraints and malformed values/tables.
- Seeded search test: slowest query approximately 8 ms on the desktop test run; not a phone benchmark.
- Browser checks: Home, source-labelled manual, direct result-section navigation, misspelled “crosmatch” search, Bench Mode step selection, timer restored after reload, screen-wake status, Q&A reveal and Study answer reveal.
- Offline regression found and fixed: the preview server sets `Vary: Origin`, so cross-origin-mode module/style requests missed precached responses. Static same-origin precache matching now ignores Vary. Verified reload, CLED search and Study while the preview server was stopped.
- Visual checks: desktop dark layout; mobile at 390px; light theme at 320px with no page-level horizontal overflow.
- Service worker caches the shell, JavaScript, CSS, both bundled manuals, manifest and app icons. External bibliography links are intentionally not cached.

Not established by these checks: physical-phone cold start under two seconds, sustained 60fps, screen-reader audit on iOS/Android, closed-app alarm delivery, clinical approval of either manual. No claim of those validations is made.

## Delivered beyond Phase 1

The local Study layer, simple spaced-repetition queue, weak spots, bookmarks, personal text notes, photo-attachment implementation and text-progress export were also implemented. The design document preserves the original staged specification; these are now included. Photo upload/export behavior has not received a full device matrix test; exported JSON deliberately excludes photo blobs.
