// Maintainer utility: creates the two educational seeds. Normal authoring uses JSON directly.
import { mkdirSync, writeFileSync } from "node:fs";
const text = (text, ...sourceIds) => ({ type: "text", text, sourceIds });
const list = (items, ...sourceIds) => ({ type: "list", items, sourceIds });
const note = (title, text, ...sourceIds) => ({
  type: "callout",
  tone: "warning",
  title,
  text,
  sourceIds,
});
const table = (caption, columns, rows, ...sourceIds) => ({
  type: "table",
  caption,
  columns,
  rows,
  sourceIds,
});
const section = (id, title, summary, ...blocks) => ({
  id,
  title,
  summary,
  blocks,
});
const step = (id, title, action, why, sourceIds, caution, timerLabel) => ({
  id,
  title,
  action,
  why,
  sourceIds,
  ...(caution ? { caution } : {}),
  ...(timerLabel ? { timerLabel } : {}),
});
const qa = (id, question, answer, ...sourceIds) => ({
  id,
  question,
  answer,
  sourceIds,
});
const user = {
  id: "daniel",
  title: "Daniel James · Urine MCS reference",
  version: "User-supplied web manual, accessed 29 September 2026",
  url: "https://d4wyyzswsqreu.ok.kimi.link/",
  note: "Content/tone reference. Local practice and technical assertions are not independently approved.",
};
const brief = {
  id: "brief",
  title: "Daniel James · project brief",
  version: "2026 task instructions",
  note: "Confirms tube crossmatch phase names only. Original Crossmatch HTML, local SOP and bench photos not supplied.",
};
const smi = {
  id: "smi",
  title: "UK SMI B 41 · Investigation of urine",
  version: "Issue 8.8 · 5 December 2025",
  url: "https://www.rcpath.org/resourceLibrary/uk-smi-b-41i88-investigation-of-urine-december-2025pdf.html",
  note: "External standard, not the UITH SOP.",
};
const eucast = {
  id: "eucast",
  title: "EUCAST · Disk diffusion and quality control",
  version: "Method v13.0 (2025); QC v16.0 (2026)",
  url: "https://www.eucast.org/bacteria/methodology-and-instructions/disk-diffusion-and-quality-control/",
  note: "Use the method, current breakpoints and QC tables from one adopted system. UITH adoption unconfirmed.",
};
const idsa = {
  id: "idsa",
  title: "IDSA · Asymptomatic bacteriuria guideline",
  version: "2019 guideline",
  url: "https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/",
};
const cled = {
  id: "cled",
  title: "Thermo Fisher Scientific · CLED PP2014 specification",
  version: "Revised September 2018",
  url: "https://assets.thermofisher.com/TFS-Assets/MBD/Specification-Sheets/CLED-PP2014.pdf",
  note: "Illustrates medium chemistry; not a claim that this brand is used at UITH.",
};
const cbs = {
  id: "cbs",
  title: "Canadian Blood Services · Pre-transfusion testing",
  version: "Clinical Guide, Chapter 8 · 2019",
  url: "https://professionaleducation.blood.ca/en/transfusion/clinical-guide/pre-transfusion-testing",
  note: "Educational principles; Canadian policies are not substituted for UITH policy.",
};
const ahg = {
  id: "ahg",
  title: "Anti-Human Globulin Anti-IgG (Rabbit) · package insert",
  version: "FDA-hosted insert · 2017 listing",
  url: "https://www.fda.gov/media/107535/download",
  note: "Reagent-specific example, not the confirmed UITH reagent. Do not transfer volumes or timings to another product.",
};
const jpac = {
  id: "jpac",
  title: "JPAC · Pre-transfusion testing",
  version: "Online Red Book §13.3 · accessed 29 September 2026",
  url: "https://www.transfusionguidelines.org/red-book/chapter-13-patient-testing-red-cell-immunohaematology/13-3-pre-transfusion-testing/.pdf",
};
const common = {
  schemaVersion: 1,
  version: "2026.1-educational",
  updatedAt: "2026-09-29",
  status: "educational",
};
const urine = {
  ...common,
  id: "urine-mcs",
  departmentId: "microbiology",
  benchId: "bacteriology",
  title: "Urine MCS",
  subtitle: "Microscopy · Culture · Sensitivity",
  category: "Culture & susceptibility",
  summary:
    "Follow a urine specimen from reception through microscopy, culture, organism workup and a contextual report.",
  localReview:
    "Adapted educational manual. UITH SOP, reagent inserts and local parameters still require confirmation.",
  keywords: [
    "urine",
    "UTI",
    "CLED",
    "MacConkey",
    "SBA",
    "MHA",
    "Mueller-Hinton",
    "GNB",
    "GPB",
    "GNC",
    "GPC",
    "Escherichia coli",
    "Klebsiella",
    "Proteus",
    "microscope",
    "centrifuge",
    "reference range",
    "McFarland",
    "boric acid",
  ],
  sources: [user, smi, eucast, idsa, cled],
  localRequirements: [
    "Specimen acceptance, preservation and transport limits",
    "Wet preparation method, volume, centrifugal force and reporting units",
    "Media brands, loop volume, incubation conditions and read schedule",
    "AST system, adopted edition, disc contents and QC limits",
  ],
  sections: [
    section(
      "aim",
      "Aim",
      "What the investigation is intended to answer.",
      text(
        "Examine urine for cellular and microbial findings, recover and identify clinically relevant organisms, and perform susceptibility testing when indicated. Interpret all components with the specimen type and clinical context.",
        "daniel",
      ),
    ),
    section(
      "principle",
      "Principle",
      "Microscopy, viable growth and susceptibility answer different questions.",
      text(
        "Microscopy describes formed elements and microbial morphology. Culture detects viable organisms under the conditions used; a calibrated inoculum permits a colony-count estimate. Identification combines colony appearance with appropriate confirmatory testing. AST evaluates the isolate, not the original mixed specimen.",
        "daniel",
      ),
      text(
        "CLED contains lactose and a pH indicator; acid production changes the medium colour. Its electrolyte deficiency limits Proteus swarming. This helps separate colonies but does not identify a species by itself.",
        "cled",
      ),
      text(
        "Disk diffusion is a standardised method. Organism identity, medium, inoculum, incubation and the adopted interpretive system must agree. Do not mix CLSI disc contents with EUCAST interpretation.",
        "eucast",
      ),
    ),
    section(
      "materials",
      "Materials & equipment",
      "Confirm the actual kit on your bench.",
      list(
        [
          "Labelled urine container and matching request; appropriate PPE and approved waste route.",
          "Microscope, slides, coverslips and Gram-stain reagents; centrifuge only if required by the local microscopy method.",
          "Calibrated loop, approved urine culture plates, incubator and organism-identification reagents.",
          "SBA (sheep blood agar), MacConkey or CLED as selected locally; Mueller-Hinton Agar for the relevant standardised AST method.",
          "AST discs, turbidity standard or densitometer, measuring device and specified QC strains.",
        ],
        "daniel",
      ),
      note(
        "CONFIRM AT BENCH",
        "Media brands, instrument models, reagent chemistry, lot checks and all operating settings must be recorded from the local SOP and inserts.",
        "daniel",
      ),
    ),
    section(
      "procedure",
      "Procedure",
      "Eight stages from receipt to report.",
      text(
        "The step sequence below is a learning workflow. It omits unconfirmed operating parameters deliberately. Use Bench Mode to rehearse the sequence; consult the authorised SOP for actual specimen testing.",
        "daniel",
      ),
    ),
    section(
      "results",
      "Results / reference range",
      "Report observations before drawing clinical conclusions.",
      table(
        "Reporting framework — local ranges are not supplied",
        ["Component", "Record", "Interpret with"],
        [
          [
            "Macroscopy",
            "Colour and clarity",
            "Appearance alone does not diagnose infection",
          ],
          [
            "Microscopy",
            "Cells, organisms and reporting units",
            "Method and local reference criteria",
          ],
          [
            "Culture",
            "Organism, count and growth pattern",
            "Collection method, symptoms and antibiotics",
          ],
          [
            "AST",
            "Adopted category and method",
            "Organism-specific breakpoints and valid QC",
          ],
        ],
        "daniel",
      ),
      note(
        "No universal UTI cutoff",
        "Low counts may be relevant; high counts alone do not mandate treatment. Specimen type, collection quality and clinical context change interpretation. Local reporting rules: [CONFIRM AT BENCH].",
        "smi",
      ),
      {
        type: "visual",
        kind: "gram",
        caption:
          "Gram shorthand describes staining and shape, not species identification.",
        sourceIds: ["daniel"],
      },
      text(
        "GNB = Gram-negative Bacilli; GPB = Gram-positive Bacilli; GNC = Gram-negative cocci; GPC = Gram-positive cocci. Record arrangement where relevant. A Gram appearance is a workup clue, not a final identification.",
        "daniel",
      ),
    ),
    section(
      "significance",
      "Clinical significance",
      "Separate infection, colonisation and contamination.",
      text(
        "Bacteriuria without attributable symptoms is not automatically symptomatic UTI. Asymptomatic bacteriuria can occur with or without pyuria. Guideline exceptions for screening/treatment include pregnancy and selected endoscopic urologic procedures with mucosal trauma; a laboratory result alone is not a prescription.",
        "idsa",
      ),
      text(
        "Pyuria without routine culture growth has several possible explanations, including prior antimicrobial exposure and causes requiring other investigations. Correlate the history and seek appropriate further testing; do not report “no infection” solely from no growth.",
        "smi",
      ),
    ),
    section(
      "qc",
      "Quality control",
      "Check the process before accepting the report.",
      list(
        [
          "Check media identity, expiry, appearance and documented performance before use.",
          "Use appropriate staining controls; assess microscopy preparation and instrument condition.",
          "Verify calibrated inoculum delivery, traceable incubation and reporting units.",
          "Record deviations and escalate failed controls before patient reporting.",
        ],
        "daniel",
      ),
      text(
        "AST controls must satisfy the ranges and frequency specified by the adopted method and current QC document. Investigate failure before releasing affected results.",
        "eucast",
      ),
    ),
    section(
      "errors",
      "Troubleshooting",
      "Recognise the error, its consequence and the next check.",
      table(
        "Common bench problems",
        ["Finding", "Possible problem", "Next check"],
        [
          [
            "Unexpected mixed growth",
            "Collection contamination or complex specimen",
            "Collection method, clinical context and repeat policy",
          ],
          [
            "Gram reaction inconsistent",
            "Preparation or decolourisation issue",
            "Control slide and approved stain method",
          ],
          [
            "AST lawn uneven",
            "Inoculum or swabbing issue",
            "Repeat under validated conditions",
          ],
          [
            "Count inconsistent with loop",
            "Wrong volume or calculation",
            "Loop calibration and recorded units",
          ],
        ],
        "daniel",
      ),
      note(
        "Corrections to the supplied reference",
        "Do not label bag collection as clean catch; do not assume all cultures require the same final incubation time. Chromogenic colours are product-specific. A metallic sheen is not a routine MacConkey identification criterion.",
        "smi",
      ),
    ),
    section(
      "cases",
      "Clinical cases",
      "Illustrative learning cases, not treatment instructions.",
      note(
        "Case · symptoms with a predominant isolate",
        "A patient reports dysuria. Culture yields a predominant isolate with pyuria. Check collection quality, identify the isolate and perform indicated AST; interpret alongside the history instead of selecting an antibiotic from appearance alone.",
        "daniel",
      ),
      note(
        "Case · bacteria without symptoms",
        "A high count is reported in a patient without urinary symptoms. Clarify clinical context and special indications; do not automatically label the result a symptomatic UTI.",
        "idsa",
      ),
      note(
        "Case · mixed growth",
        "Several colony types appear after difficult collection. Review the specimen and local mixed-growth policy before deciding whether a repeat is appropriate.",
        "daniel",
      ),
    ),
    section("qa", "Bench Q&A", "Reveal one answer at a time."),
    section(
      "photos",
      "Bench photos",
      "No bench photographs have been supplied.",
      text(
        "Add labelled, de-identified images from the actual bench. Each photo needs a caption, source, alt text and annotations. Schematics in this seed are teaching illustrations, not bench photographs.",
        "daniel",
      ),
    ),
    section(
      "sources",
      "Sources & local review",
      "Source editions stay distinct from the 2026 app edition.",
    ),
  ],
  steps: [
    step(
      "receive",
      "Receive and verify",
      "Match specimen identity to the request. Check collection method, container, collection time and relevant clinical information. Resolve discrepancies before processing.",
      "Interpretation starts with a valid, traceable specimen.",
      ["daniel"],
      "Acceptance and stability limits: [CONFIRM AT BENCH].",
    ),
    step(
      "inspect",
      "Mix and inspect",
      "Mix as the local method requires. Record colour and clarity without treating appearance as a diagnosis.",
      "The written observation is distinct from its clinical interpretation.",
      ["daniel"],
    ),
    step(
      "microscopy",
      "Prepare and examine microscopy",
      "Use the approved wet-preparation and Gram-stain methods. Record cells and organisms with the laboratory’s reporting units.",
      "Preparation method affects the concentration and apparent number of formed elements.",
      ["daniel"],
      "Volume, centrifugation and reference criteria: [CONFIRM AT BENCH].",
      "Microscopy preparation",
    ),
    step(
      "inoculate",
      "Inoculate the culture media",
      "Use the locally specified calibrated loop and culture plates. Record the inoculum volume before estimating colony concentration.",
      "A colony count has no interpretable concentration without a known inoculated volume.",
      ["daniel"],
      "Loop volume and plate selection: [CONFIRM AT BENCH].",
    ),
    step(
      "incubate",
      "Incubate under the validated conditions",
      "Place the labelled culture under the approved atmosphere and temperature. Record the start time and planned reading time.",
      "Growth and the meaning of a negative culture depend on the method used.",
      ["daniel"],
      "Time, atmosphere and temperature: [CONFIRM AT BENCH].",
      "Culture incubation",
    ),
    step(
      "identify",
      "Read growth and identify",
      "Describe each relevant colony type, quantify where appropriate, and select a pure colony for the indicated identification pathway.",
      "Colony appearance and Gram grouping guide testing; neither alone establishes a species.",
      ["daniel"],
    ),
    step(
      "ast",
      "Set up indicated susceptibility testing",
      "Use a pure isolate, the adopted method and its linked interpretive standard. Confirm QC before accepting the run.",
      "Standardised conditions make zone interpretation meaningful.",
      ["eucast"],
      "Method edition, disc contents and conditions: [CONFIRM AT BENCH].",
      "AST incubation",
    ),
    step(
      "report",
      "Integrate and report",
      "Check identity, microscopy, culture and AST together. Use the authorised reporting terminology and refer discordant or uncertain findings for review.",
      "A coherent report preserves observations and communicates limitations.",
      ["daniel"],
    ),
  ],
  qa: [
    qa(
      "mcs",
      "What does each part of MCS contribute?",
      "Microscopy describes cells and microbial forms; culture recovers viable organisms under the test conditions; sensitivity testing characterises the isolate’s response under a standardised method.",
      "daniel",
    ),
    qa(
      "cled",
      "Why does CLED help with Proteus cultures?",
      "Electrolyte deficiency limits swarming, making discrete colony observation easier.",
      "cled",
    ),
    qa(
      "gnb",
      "What does GNB mean?",
      "Gram-negative Bacilli. It describes a staining and shape category, not a species.",
      "daniel",
    ),
    qa(
      "mha",
      "What is the role of Mueller-Hinton Agar here?",
      "It is the standard base medium for many disk-diffusion tests. Organism-specific requirements and supplements depend on the adopted method.",
      "eucast",
    ),
    qa(
      "count",
      "Does a high colony count automatically mean treatment is required?",
      "No. Clinical symptoms, specimen context and recognised exceptions matter. Asymptomatic bacteriuria is not equivalent to symptomatic UTI.",
      "idsa",
    ),
    qa(
      "mixed",
      "What should you do with mixed growth?",
      "Review collection, organism pattern and the clinical context against the local reporting policy; do not automatically identify and test every colony.",
      "daniel",
    ),
  ],
};
const cross = {
  ...common,
  id: "crossmatch",
  departmentId: "haematology",
  benchId: "blood-bank",
  title: "Crossmatch",
  subtitle: "Tube method · IS / 37°C / AHG",
  category: "Compatibility testing",
  summary:
    "Understand the compatibility workflow, phase interpretation and controls before reporting a tube crossmatch.",
  localReview:
    "Educational seed. Daniel’s original Crossmatch HTML has not been supplied. Reagent-specific and UITH approval details are missing.",
  keywords: [
    "crossmatch",
    "cross match",
    "blood bank",
    "compatibility",
    "AHG",
    "IAT",
    "IS",
    "anti-human globulin",
    "Coombs",
    "IgG",
    "check cells",
    "saline",
    "37°C",
    "centrifuge",
    "agglutination",
  ],
  sources: [brief, cbs, ahg, jpac],
  localRequirements: [
    "Original Crossmatch manual and authorised UITH SOP",
    "Patient-sample validity and donor-segment checks",
    "Cell suspension, serum/plasma ratio, enhancement reagent and reagent brand",
    "Incubation duration, centrifugation, washing and AHG volumes",
    "Reaction grading chart, controls and escalation rules",
  ],
  sections: [
    section(
      "aim",
      "Aim",
      "Assess donor–recipient red-cell compatibility.",
      text(
        "A serological crossmatch tests donor red cells against recipient plasma as part of pre-transfusion testing. It complements ABO/RhD typing and antibody investigation; it does not replace them.",
        "cbs",
      ),
    ),
    section(
      "principle",
      "Principle",
      "Different phases reveal different reaction mechanisms.",
      text(
        "The supplied project brief specifies immediate-spin, 37°C and AHG phases. Their exact implementation depends on the validated tube method, enhancement medium and reagent insert.",
        "brief",
      ),
      text(
        "In an indirect antiglobulin method, IgG may coat red cells during incubation. Washing removes unbound protein; anti-IgG reagent makes sensitisation detectable by agglutination.",
        "ahg",
      ),
      text(
        "Prior antibodies and complex serology influence the investigation. Autoantibodies and therapeutic monoclonal antibodies can interfere; unresolved reactions require specialist review.",
        "jpac",
      ),
    ),
    section(
      "materials",
      "Materials & equipment",
      "Reagent identity is part of the method.",
      list(
        [
          "Recipient specimen, request and transfusion history; uniquely linked donor segment.",
          "Labelled tubes, transfer devices, validated centrifuge and temperature-controlled incubation equipment.",
          "Approved saline, AHG reagent and IgG-sensitised check cells appropriate to the method.",
          "Enhancement reagent if specified, controls and the authorised reaction-grading chart.",
        ],
        "brief",
      ),
      note(
        "CONFIRM AT BENCH",
        "These are a proposed equipment/reagent checklist, not a verified UITH inventory. Record brands, models and current inserts before clinical use.",
        "brief",
      ),
    ),
    section(
      "procedure",
      "Procedure",
      "Seven teaching stages; exact local parameters are withheld.",
      text(
        "Rehearse the workflow below. This is not a substitute for the missing local tube-method instruction. No operational volume or incubation duration is inferred.",
        "brief",
      ),
    ),
    section(
      "results",
      "Results / interpretation",
      "A negative appearance requires valid controls.",
      table(
        "Interpretation checkpoints",
        ["Finding", "Meaning / next action"],
        [
          [
            "Reactive donor–recipient test",
            "Investigate before routine release; follow the authorised escalation pathway.",
          ],
          [
            "No visible AHG reaction",
            "Validate the negative test with the required check-cell procedure.",
          ],
          [
            "Check cells fail to react",
            "The negative AHG result is invalid; repeat as required by the reagent method.",
          ],
          [
            "Discordant or ambiguous finding",
            "Document the phase and pattern; obtain senior review.",
          ],
        ],
        "ahg",
        "jpac",
      ),
      {
        type: "visual",
        kind: "agglutination",
        caption:
          "Conceptual cluster scale only. Local grading chart and weak/mixed-field definitions: [CONFIRM AT BENCH].",
        sourceIds: ["brief"],
      },
      note(
        "No numeric reference interval",
        "Crossmatch is interpreted as a compatibility investigation, not a concentration with a normal range. A grade alone is not authority to issue a unit.",
        "cbs",
      ),
    ),
    section(
      "significance",
      "Clinical significance",
      "Interpret within the complete transfusion history.",
      text(
        "Clinically significant antibodies may require selection of antigen-negative units followed by serological compatibility testing. Urgent release outside the routine pathway is an authorised clinical decision, not a student decision based on this app.",
        "cbs",
      ),
    ),
    section(
      "qc",
      "Quality control",
      "Validate negative reactions and the testing system.",
      text(
        "Use the reagent’s required controls. In a tube anti-IgG method, IgG-sensitised cells must react when added to a negative AHG test; failure means the negative result cannot be accepted.",
        "ahg",
      ),
      list(
        [
          "Verify specimen and unit traceability.",
          "Confirm equipment checks, reagent storage, expiry and lot acceptance.",
          "Document phase results and control outcomes using the local SOP.",
        ],
        "brief",
      ),
    ),
    section(
      "errors",
      "Troubleshooting",
      "Do not hide unexpected reactions behind a final label.",
      table(
        "Checks before accepting a result",
        ["Problem", "Check"],
        [
          [
            "Negative control validation fails",
            "Washing, AHG addition/activity and check-cell handling.",
          ],
          [
            "Unexpected broad reactivity",
            "Clinical history, autoantibody or treatment-related interference.",
          ],
          [
            "Tube identity uncertain",
            "Stop and restore traceability; do not infer identity from position.",
          ],
        ],
        "ahg",
        "jpac",
        "brief",
      ),
    ),
    section(
      "cases",
      "Clinical cases",
      "Illustrative cases for supervision.",
      note(
        "Case · negative AHG, failed check cells",
        "A tube appears negative but the required check cells do not react. The negative test is not validated. Investigate and repeat under the approved method rather than reporting compatibility.",
        "ahg",
      ),
      note(
        "Case · antibody history",
        "A patient has a history of a clinically significant antibody. A currently reassuring screen does not erase that history; follow the appropriate unit-selection and compatibility pathway.",
        "cbs",
      ),
      note(
        "Case · interfering therapy",
        "Unexpected reactivity occurs in a patient receiving a therapeutic monoclonal antibody. Refer the history and pattern for the validated specialist investigation.",
        "jpac",
      ),
    ),
    section(
      "qa",
      "Bench Q&A",
      "Self-check the reasoning, not just the phase names.",
    ),
    section(
      "photos",
      "Bench photos",
      "Original manual and photographs still needed.",
      text(
        "No images have been supplied. Add actual tube-phase and grading photographs only with their verified captions and source. The cluster graphic is deliberately labelled schematic.",
        "brief",
      ),
    ),
    section(
      "sources",
      "Sources & local review",
      "External principles; local operating method unconfirmed.",
    ),
  ],
  steps: [
    step(
      "identity",
      "Verify identity and history",
      "Match recipient, request and donor identifiers. Review the available antibody and transfusion history against the local acceptance policy.",
      "An analytically correct test on the wrong material cannot establish compatibility.",
      ["brief"],
      "Sample validity and history rules: [CONFIRM AT BENCH].",
    ),
    step(
      "prepare",
      "Prepare the labelled test",
      "Set up recipient material and donor cells using the validated suspension and ratio. Check the reagent instructions before adding any enhancement medium.",
      "The selected method determines the preparation.",
      ["brief"],
      "Suspension, ratio and reagent brand: [CONFIRM AT BENCH].",
    ),
    step(
      "is",
      "Immediate-spin phase",
      "Follow the local immediate-spin procedure and record the observed reaction. Resolve unexpected reactivity before proceeding under the authorised pathway.",
      "Phase-level records preserve where a problem first appeared.",
      ["brief"],
      "Centrifugation and reading method: [CONFIRM AT BENCH].",
    ),
    step(
      "warm",
      "37°C phase",
      "Use the prescribed incubation system and enhancement method. Record the incubation start and end and any required phase observation.",
      "Incubation conditions are part of the validated method.",
      ["brief"],
      "37°C phase named in project brief; time and tolerance require local confirmation.",
      "37°C incubation",
    ),
    step(
      "ahg",
      "Wash and perform the AHG phase",
      "Complete the prescribed washing sequence, then add the correct AHG reagent and read using its instructions.",
      "Unbound protein can compromise the AHG stage.",
      ["ahg"],
      "Wash count, volumes, timing and centrifugation: [CONFIRM AT BENCH].",
    ),
    step(
      "validate",
      "Validate a negative AHG result",
      "Use the required IgG-sensitised check-cell procedure. If the check cells do not react as required, reject the unvalidated negative result.",
      "A negative appearance alone is insufficient.",
      ["ahg"],
    ),
    step(
      "review",
      "Review and document",
      "Review all phase and control findings. Record the approved interpretation and escalate unresolved discrepancies before routine issue.",
      "Reporting and release belong to the authorised compatibility pathway.",
      ["brief"],
    ),
  ],
  qa: [
    qa(
      "pair",
      "Which materials are paired in a serological crossmatch?",
      "Donor red cells and recipient plasma are tested for compatibility.",
      "cbs",
    ),
    qa(
      "ahg",
      "What is AHG detecting in an anti-IgG tube method?",
      "It helps reveal IgG sensitisation of red cells that may not otherwise produce visible agglutination.",
      "ahg",
    ),
    qa(
      "check",
      "Why add check cells to a negative AHG test?",
      "Their expected reaction validates the negative stage. Failure to react invalidates that negative result.",
      "ahg",
    ),
    qa(
      "history",
      "Can you ignore a previously detected clinically significant antibody?",
      "No. Historical antibodies remain relevant to unit selection and the compatibility pathway.",
      "cbs",
    ),
    qa(
      "timing",
      "What incubation time should you use?",
      "Use the current validated local SOP and the actual reagent/ enhancement instructions. This seed intentionally supplies no universal duration.",
      "brief",
    ),
  ],
};
mkdirSync("src/content/procedures", { recursive: true });
for (const p of [urine, cross])
  writeFileSync(
    `src/content/procedures/${p.id}.json`,
    JSON.stringify(p, null, 2) + "\n",
  );
console.log(
  "Wrote educational seeds. Local clinical approval remains outstanding.",
);
