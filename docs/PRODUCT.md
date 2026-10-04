# Bench / Product and interaction specification / 2026

## 1. Product principles

1. Answer before exposition. Search results land on the matching manual section; Steps and Results are always visible shortcuts. Depth stays behind disclosures.
2. Never imply more certainty than the source. Each manual carries provenance, version and local-review status. Missing parameters block clinical-use claims, not learning.
3. One-handed by default. Repeated actions sit above the bottom navigation; controls are at least 48 × 48 CSS pixels. No swipe-only actions.
4. Work without a connection. Bundled manuals and on-device search are precached with the app. First installation needs a connection; the app only claims offline readiness after cache installation succeeds.
5. Preserve context. A timestamp-based timer, saved step and last-read section survive navigation and reload. A learning record never represents an actual patient test or competence assessment.

Assumptions: React PWA + TypeScript + Tailwind; one personal device; no patient identifiers; no login; 2026 edition; source files must be supplied to recreate local manuals exactly.

## 2. Four user flows

### Bench answer

Any screen → Search (one tap) → type reagent, organism, instrument or test → instant section-level result → source-labelled answer → Steps / Results shortcut or start Bench Mode. Pinned bench → procedure is the alternative two-tap route. Typo matching uses a prebuilt local index, not a network request.

### Rotation / viva revision

Home → pinned bench or Benches → department → bench → procedure summary → Principle / Significance / Cases → expand details → mark reviewed. The procedure retains section context; phase-two bookmarks add curated revision sets.

### Self-test

Phase two: Study → due cards → question → reveal → Again / Hard / Good → local due-date scheduler → bench learning summary. Card front/back comes from the same sourced Q&A JSON, never generated clinical facts. Phase one provides in-manual self-check questions and an honest Study roadmap screen.

### Supervisor review

Home → bench → procedure → review status, provenance and reading progress → print manual. Phase two adds a dated learning summary and separately labelled personal notes. Never include patient data or claim supervisor approval from a student action.

## 3. Information architecture

```
Home
  Pinned posting bench → Bench
  Continue reading → Manual (last section)
  Quick tools → Reference sheet / dilution arithmetic
  Recent manuals → Manual
Benches
  Department → Bench → Procedure manual
  Empty benches → explicit source-needed state
Search (global)
  Section-level matches → Manual / matching expanded section
Study
  Phase-one Q&A entry points
  Phase-two due queue / weak spots / bookmarks / progress
Me
  Appearance / text size / offline status / local-data status
  Phase-two personal notes / photos / export
Manual
  Summary + provenance
  Aim / Principle / Materials / Steps / Results / Significance
  QC / Errors / Cases / Q&A / Photos / Sources
  Bench Mode → persisted step timeline + timer + why expansion
```

Navigation rationale: Search is central and available on every ordinary screen. In Bench Mode, it stays in the top utility row so the lower area is exclusively Previous / Next. Back from search restores the original route. Desktop uses a rail with the same destinations, not a separate IA.

Deviation: the full section navigator uses horizontal, labelled buttons plus a native section picker for long manuals. Materials, Errors, Photos and Sources remain first-class sections rather than being hidden by the eight-label example. Photos have a truthful empty state when no attachment exists. Study is not padded with fake scores.

## 4. Design system

### Tokens

| Token              | Light                                   | Dark                  | Rationale                                        |
| ------------------ | --------------------------------------- | --------------------- | ------------------------------------------------ |
| canvas             | #f5f6f1                                 | #101a17               | Warm neutral, no hospital-blue default           |
| surface            | #ffffff                                 | #18241f               | Distinct cards without glare                     |
| raised             | #edf1e7                                 | #23332a               | Secondary controls and section states            |
| text               | #173b30                                 | #eff5ec               | High contrast reading                            |
| muted text         | #52675b                                 | #b6c6bb               | Secondary labels remain readable                 |
| brand              | #22543d                                 | #c9e7a3               | Same identity, tuned independently               |
| on brand           | #ffffff                                 | #173b30               | Label contrast                                   |
| border             | #d7ded3                                 | #45554a               | Visible boundaries in both themes                |
| caution bg / text  | #fff3d9 / #71500d                       | #372d16 / #f2d18c     | Icon and explicit text accompany colour          |
| danger bg / text   | #fce9e5 / #963b2f                       | #392522 / #ffb7a9     | Error / invalid state                            |
| department accents | ochre / terracotta / moss / teal / plum | lighter matching hues | Used on small identifiers, never as sole meaning |

Typography: offline system sans (system-ui / Segoe UI / Arial). This avoids remote font dependencies. Numeric values use ui-monospace with tabular numerals. Type scale: 12 metadata, 14 secondary, 16 body, 20 title, 28 screen heading, 40 desktop hero; Bench Mode body 22 with 1.55 line-height. User text-size setting 100/115/130%; browser zoom supported.

Spacing: 8 / 16 / 24 / 32 / 40 / 48. Control padding may use 12 as optical inset; touch box remains 48. Radii: 12 controls, 20 cards, 28 sheets. Elevation: flat cards, subtle raised sheet shadow. Motion: 160ms ease-out for colour/opacity; no route animation, no parallax. Reduced-motion eliminates transitions and smooth scrolling.

Icons: shared outline SVG set, 24px viewBox, 1.7px rounded strokes. Decorative icons hidden from accessibility tree; icon-only controls have names.

### Component states

| Component               | Default / pressed                                                 | Disabled / loading                                               | Empty / error / offline                                                                                             |
| ----------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Department / bench card | accent marker, title, count, review progress / darkened surface   | no fake clickable placeholders; loading shell only before import | no manuals: source-needed copy; malformed JSON rejected at build; offline same local card                           |
| Accordion               | summary + chevron, explicit expanded state / raised surface       | no hidden unavailable content                                    | no photos: labelled missing attachment; source errors: callout; content works offline                               |
| Step tracker            | numbered current step + completed ticks / actionable 48px targets | previous disabled on first; next becomes Finish at end           | step restore checks content version and ID; missing parameters caution always present                               |
| Timer                   | no assumed duration, explicit input / start or cancel             | start disabled for invalid duration                              | resumed from absolute deadline; expired uses text + icon; no background alarm guarantee; persistence failure banner |
| Reference bar           | optional sourced low/high/unit + numeric boundaries               | unavailable boundaries render text only                          | missing source rejects schema; no unsupported normal range fabricated; offline local source summary                 |
| Search                  | search field + section cards / result highlight                   | index loaded synchronously from bundled JSON                     | suggestions before typing, no-results with clear action, offline works identically                                  |
| Quiz card (phase two)   | question / reveal / grade buttons                                 | grading unavailable until reveal                                 | no cards: link to manuals; local scheduler error preserves answer; no remote requirement                            |
| Bottom sheet            | titled dialog + close / backdrop                                  | visible close remains available                                  | role dialog, modal focus containment, Escape and return focus; scroll inside sheet on small screens                 |
| Source chip             | title, version, review status / opens Sources                     | no source: block clinical value                                  | offline external link clearly needs connection; cached citation text remains available                              |

Visual primitives: Gram groups pair colour with GNB/GPB/GNC/GPC and Bacilli/cocci shapes. Agglutination schematic pairs 0–4+ labels with cluster geometry, never a colour-only scale. Both are teaching illustrations, not image classifiers. Reference bars accept only explicit verified bounds; no patient-result calculator. Step timelines use numbers and state labels.

## 5. Screen specifications

### Home

Top: compact wordmark, local-cache status, theme utility. Hero: “Ready for your next bench.” Pinned posting card occupies the first actionable region; without a choice, show Choose a bench. Continue-reading card shows manual, section and review status. Lower row: reference tools and manual list. No invented streaks or clinical statistics.

### Department

Back to all departments, restrained accent, department description, benches with loaded-manual count and reviewed fraction. Display “No manual loaded” on empty benches. A pinned indicator uses icon + text. Last-viewed is based on saved user navigation, never seeded.

### Bench

Bench title, pin toggle, text filter and category chips only for existing categories; loaded manuals show version, status and last-viewed. No placeholder procedures masquerade as complete content. Footer explains what evidence is needed for an empty bench.

### Procedure

Title, bench context, brief description and caution status. Steps / Results shortcuts above the section navigator. Content uses native details for progressive disclosure, source footers and labelled tables. Sticky lower Start at bench / Rehearse steps action. Unconfirmed manual launches rehearsal with clear operational limitations. Mark reviewed is separate from step completion.

### Bench Mode

Full-height calm reading surface. Top: exit, search, screen-awake status. Progress text and segmented numbered timeline. One step per screen, action text in large type, optional Why, persistent local uncertainty. Timer controls appear only for timer-capable steps and require user-entered duration from the current SOP. Timer remains visible while moving between steps. Bottom Previous / Next. Finish records rehearsal completion, not a clinical test or proficiency.

### Search

Full screen from any destination, focus on input, clear button. Suggested concepts before input. Results show manual + section + matched excerpt and source/review status. Matching supports token prefixes and small edit distances. On result select, open the exact section and scroll it into view.

### Study / Quiz

Phase one: direct Q&A entry points for the two manuals. Phase two spec: due count, weak-spot filter, one front/back card, large Again / Hard / Good buttons, interval label, undo grade; no competitive streaks. Reading progress and quiz recall are distinct.

### Me

Author identity; light/dark/system theme; text-size controls; accurate cache and storage status; local-only explanation. Phase two notes/photos use a separate “My observations” layer; no edits to core manual. An export precedes any destructive reset design.

## 6. Edge cases and safety

- No signal: precached content and search function normally. External source links disclose connection need. First visit cannot magically work offline; cache readiness is explicit.
- First launch: no fabricated current posting or last-read; select any bench. All department routes work even with no manuals.
- Very long manual: section indexing, native disclosures, anchored results and sticky navigator. No giant animated list. Search index is built once, with a future worker threshold if content grows substantially.
- Unsafe / ambiguous value: status and citation stay next to value; no universal treatment recommendation or laboratory range. Missing local parameters stay missing in Bench Mode. No default timer uses guessed incubation time.
- Tiny phone: 320px supported, card columns collapse, section strip scrolls, table gets an explicit horizontal-scroll region, footer accommodates safe areas and text enlargement.
- Timer suspension / reload: use persisted deadline, not decremented ticks. Restore one active learning timer, including the originating procedure. Warn about device-clock changes and lack of closed-app alarm delivery.
- Cache update: versioned caches install atomically. Waiting updates are offered in Me and never force-reload Bench Mode. Old cache removed only after a new worker activates.
- Storage denial / quota: keep app usable in memory and disclose that progress/timers will not survive closing. Do not silently claim “saved”.
- Accessibility: keyboard order, visible focus, semantic headings, labelled controls, live search count, non-live ticking digits, high contrast, reduced motion, no gestures required. Automated checks supplement manual checks; device AT testing remains necessary.

## 7. Build scope and acceptance

Phase one implements Home, department/bench/manual routing, two educational seed manuals, Bench Mode, timestamp timer, wake-lock request/reacquisition, local search, offline caching, theme/text-size preferences, pinning and reading context. Q&A is included inside manuals. Study and personal-note expansions come after this foundation.

Cut now: accounts/cloud sync, social feed, leaderboards, treatment suggestions, AI-generated clinical answers, photo uploads, and patient-specific calculators. They add risk/complexity without reducing time to a sourced bench answer.

Performance budget: cold start <2s, indexed search <100ms and 60fps on the target phone are targets, not claims from desktop testing. Keep initial JS small, avoid remote fonts, avoid animation during scrolling; measure production bundle and local query latency. Real-device cold start/scrolling needs field validation.

## 8. Content contract

Drop one `*.json` into `src/content/procedures/` and rebuild. Vite imports it automatically; Zod validates it at load and the content check script validates it before build. JSON Schema is generated into `docs/procedure.schema.json`. Stable department/bench IDs link content to the catalogue without UI changes. Procedure versions and step IDs protect persisted progress. Sources, local-review status, typed sections, steps, tables, figures and Q&A live with each manual. Images, when supplied, must be local app assets and included in the offline cache.

## Source / content decisions

Urine MCS uses Daniel's supplied manual as a tone/content reference with revised uncertain claims. Crossmatch is a source-backed educational seed based on the user-described IS / 37°C / AHG structure, not a reproduction of the missing HTML. Neither is locally approved. No bench photos have been supplied. Bibliographic dates are kept intact; the app edition is 2026.

Engineering references: https://vite.dev/guide/static-deploy ; https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API . Clinical references are embedded in each procedure JSON. The complete source and local-review limitations remain visible offline.
