# Bench — UITH Laboratory Companion

React + TypeScript + Vite + Tailwind PWA. Edition 2026. The original prototype is preserved in `legacy/`.

## Run

```sh
npm ci
npm run dev
```

For the offline-capable production app:

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:4173/. Do not open index.html directly: this version requires the build/server. Deploy the contents of `dist/` at the root of an HTTPS origin for phone installation. No hosting deployment has been performed.

## Included

- Five departments, proposed benches, Urine MCS and Crossmatch educational manuals.
- Source-labelled section reader, direct section search with typo tolerance, bookmarks and pinned bench.
- Large-type Bench Mode with saved step, timestamp timer and supported screen-wake request.
- Whole-app offline cache after successful first installation, with manual update activation.
- Q&A flashcards, local review scheduling, weak spots and reading progress.
- Personal text notes and captioned local photos (IndexedDB; no upload).
- Dark/light/system appearance, text scaling, dilution arithmetic and schematic reference visuals.

## Content and documentation

- `docs/PRODUCT.md`: principles, four user flows, IA, tokens, component states, screen specifications and edge cases.
- `docs/CONTENT-AUTHORING.md`: adding a procedure by dropping in one JSON file.
- `docs/procedure.schema.json`: generated JSON Schema.
- `src/content/schema.ts`: typed validation and cross-reference rules.
- `src/content/procedures/`: editable manual JSON, automatically discovered by Vite.
- `src/screens/`, `src/components/`, `src/lib/`: modular interface, components and local logic.

Run `npm test` for search, timer, calculation, scheduling and schema tests. `npm run build` validates content, checks TypeScript, bundles the app and generates a versioned offline worker. Local source is formatted with Prettier.

## Important limits

Both seeded manuals are educational, not locally approved clinical SOPs. The actual Crossmatch HTML and bench photos were not supplied. Unconfirmed timings, reagent brands, volumes and reference ranges are explicitly withheld. Other benches have honest empty states.

Offline use requires a successful initial connected load. Browser storage can be evicted. External source links require internet. Timers reconstruct elapsed time after backgrounding but do not promise an alarm while the app is suspended or closed; device-clock changes affect deadlines. Screen-awake support depends on browser/device and permission. Only one learning timer runs at a time.

Notes, photos and progress stay in this browser. Export in Me saves text notes and progress, not photos. No account, server sync, patient records or supervisor authentication is implemented. Reading and rehearsal progress are not competency evidence.

Cold start under two seconds, 60fps and WCAG AA across actual mobile assistive technologies require target-device validation; desktop checks are not a substitute.
