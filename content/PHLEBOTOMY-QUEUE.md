# Phlebotomy content queue

One procedure per turn, following the agreed process.

1. Venipuncture — vacuum and syringe: integrated into the app under Phlebotomy → Blood collection, including native manual sections, Bench Mode, search, study and personal notes. Standalone HTML and checklist remain optional exports.
2. Order of draw and tube additives: dedicated reference manual pending; basic venous order and supplied tube key included in venipuncture.
3. Capillary sampling — finger and heel puncture: pending.
4. Blood culture collection: pending bottle brand, types, volumes and antisepsis protocol.
5. Patient identification, labelling and specimen rejection: pending full local policy.
6. OGTT and timed collections: pending local protocol and patient population.
7. Needlestick injury response: pending current local PEP and after-hours pathway.

Local evidence supplied on 1 October 2026: lavender/EDTA; red/plain bottle; green/lithium heparin; gray/fluoride–oxalate; blue/sodium citrate. These notes do not establish tube specifications, actual inventory counts, rejection rules, culture bottle brand or PEP arrangements.

Reference correction: CLSI PRE02-Ed8 (2025) replaces GP41-Ed7 (2017). ISO 15189:2022 clause 7.2 is the pre-examination anchor. Full licensed normative text and UITH adoption need local review.

New procedure JSON files in content/procedures are loaded by the app through src/content/adapt-manual.ts. Existing app manuals with matching IDs retain precedence until explicitly migrated (currently Crossmatch). Do not create a duplicate ID when adding a new procedure.
