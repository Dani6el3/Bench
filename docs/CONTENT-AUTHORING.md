# Adding a manual

1. Copy an existing file in `src/content/procedures/` to a new `procedure-id.json`.
2. Give it a unique `id`, title, category and version. Choose an existing `departmentId` and `benchId` from `src/content/catalogue.ts`.
3. Keep all twelve section IDs: `aim`, `principle`, `materials`, `procedure`, `results`, `significance`, `qc`, `errors`, `cases`, `qa`, `photos`, `sources`.
4. Replace text, steps and Q&A with verified content. Every content block, step and answer links to at least one source ID in the same file. Source entries require title and version; URLs are optional for local SOPs.
5. Record unresolved local parameters in `localRequirements`. Use `status: "educational"` until an authorised local review is actually completed. `local-approved` is not permitted with unresolved requirements.
6. Put supplied, de-identified core images in `public/images/`. Use a `photo` block with a local `/images/...` path, descriptive alt text, caption and annotation list. All public assets are precached.
7. Run `npm run content:check`, then `npm run build`. No UI changes or content registry edits are needed.

The generated `procedure.schema.json` is for editor validation. The TypeScript/Zod schema also checks cross-references, unique IDs, complete sections, table dimensions and reference-range bounds. Build checks additionally verify bench IDs and image files.

Supported block types: `text`, `list`, `callout`, `table`, `visual`, `range`, `photo`. See existing JSON for working examples. Ranges require explicit low/high, unit, context and source IDs. There are intentionally no invented reference intervals in the seeds.

Timers use optional `timerLabel` on a step. The user enters the current SOP duration; the schema does not silently fill an unconfirmed duration. Step IDs must stay stable across edits; increment the version when procedural meaning changes. Saved rehearsals reset after a version change, and recall cards are version-specific.

Catalogue scope: a new procedure can be added by JSON alone within existing benches. Adding a new department or bench is a catalogue-data edit, not a renderer change.

Personal notes/photos are separate local browser data. They never alter a core manual or become a clinical source. Text notes and learning progress can be exported in Me; photos must be preserved separately.
