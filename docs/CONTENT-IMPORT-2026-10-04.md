# Supplied-document import — 4 October 2026

All three supplied files are integrated into the native app. Original snapshots and SHA-256 hashes are retained in `content/imports/source/` and `content/imports/import-report.json`.

## What is available

- 95 chapters from all nine volumes, preserving paragraphs, numbered procedures, tables, cases and references.
- Nine volume introductions with department-level UITH confirmation checklists.
- A Word supplement containing 168 blocks not matched to JSON after whitespace and numbering normalization. This includes assessment forms and additional passages. Differences are preserved rather than automatically overriding either source.
- One institutional UITH configuration checklist; 67 chapter-specific checklists from the local overlay.
- Ten original question/answer pairs from the phlebotomy examination table now participate in the existing Study scheduler.
- Existing Urine MCS, Crossmatch and venipuncture manuals, URLs and personal records retained. Total native library: 109 entries, including 106 new references.

## Navigation

The original five departments remain. Transfusion stays in Haematology; parasitology and mycology stay in Microbiology. Cytology has its own bench within Histopathology. Immunology & Serology and Molecular Diagnostics & Laboratory Systems are additional proposed department groupings, not claims about UITH's organisational chart.

Open Phlebotomy → Blood collection for capillary sampling, cultures, timed specimens, exposure response, collection containers and the remaining Volume 1 chapters. Word additions and institutional configuration are under Molecular & Systems → Laboratory Systems & Learning. Search indexes chapter sections and tables; reading progress, bookmarks and personal notes work on every reference.

## Source and clinical limits

The supplied pack is an educational draft. Its chapters are not uniformly structured as complete 14-block procedure manuals. They therefore use a distinct `kind: reference` schema variant, retain their original section structure, and do not enter operational Bench Mode. Existing structured procedure manuals continue to require their original mandatory sections and guided steps. Reference chapters cannot be marked `local-approved` by schema validation.

All 67 local procedure parameter sets are null. Nothing has been filled from inference. Null fields display explicit confirmation items, including approval/effective dates. Existing user-reported tube notes are retained in venipuncture. The importer refuses populated procedure parameters until their evidence and approval are reviewed.

STD/TEXT tags describe recognisable cited source classes; they do not certify claim-level support. Other source classes remain labelled `SOURCE TIER UNCONFIRMED`. Blocks with no linked citation show `CONFIRM AT BENCH: Claim-level source pending`; the imported manuscript is provenance, not fabricated LOCAL/STD/TEXT evidence. Clinical values retain an SOP/reagent-insert confirmation reminder. There are 942 unlinked imported blocks (including nonclinical introductory and administrative material), not 942 individually adjudicated clinical claims.

Two targeted checks were made: WHO's 2024 PEP guidance at https://www.who.int/publications/i/item/9789240095137 and CLSI's listing of M100 Ed36 (2026) at https://clsi.org/shop/packages/ast-m100-pkg/. The remaining citations have not been independently clinically reviewed. No AST breakpoints were invented. Ten-week schedules in the source are teaching examples, not a change to Daniel's 24-week posting history.

## Rebuilding and verification

Run `scripts/import-volumes.py` with Python 3 to regenerate references from the three snapshots. The importer uses only the standard library. Each generated chapter is an ordinary validated JSON file in `src/content/procedures/`; the existing glob loader discovers it automatically.

`npm test`: 14 passing tests, including complete source paragraph/table-cell coverage, 95-chapter bench mapping, all 67 configuration checklists, approval restrictions and typo-tolerant search. Expanded-library searches measured approximately 15–33 ms on the test host; this is not a phone performance guarantee.

`npm run build`: passed TypeScript, content validation and production/service-worker generation. The data-rich entry bundle is approximately 1.49 MB (262 KB gzipped); Vite emits a size advisory. Mobile cold-start/60fps budgets have not been certified on physical devices.

`node scripts/verify-import-ui.cjs`: passed headless Edge checks at 390px and 1440px, native phlebotomy navigation, reference Bench Mode exclusion, mobile horizontal-overflow check, offline chapter reload and search, and preservation of original venipuncture Bench Mode. No page errors. Screenshots are in `docs/screenshots/imports/`.

The production service worker caches the bundled imported content. An already-open installation needs **Me → Apply update & reload** after the new service worker downloads. This does not clear notes or learning records.
