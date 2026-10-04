import {saveDraft,escapeHTML as e} from './render-draft';
const flags=[
 ['sop','high','UITH adult venipuncture SOP, revision, authorised collectors, supervision and permitted vacuum/syringe devices; compare against PRE02-Ed8 and manufacturer instructions.','Approved collection SOP'],
 ['tube-labels','high','Verify all five reported cap/additive pairs against stocked labels: EDTA salt; red bottle material and absence/presence of clot activator or gel; lithium-heparin specification; fluoride/oxalate formulation; citrate concentration.','Tube photographs, labels and inserts'],
 ['fill','high','Each tube nominal draw volume (mL), minimum accepted fill, additive-to-blood requirements, mixing/inversion count and expiry; citrate underfill and high-haematocrit adjustment policy.','Manufacturer inserts and coagulation SOP'],
 ['identity','high','Required patient identifiers and bedside check, verbal/nonverbal identification, consent, barcode/manual label fields and mismatch escalation.','Identification and labelling SOP'],
 ['preparation','high','Test-specific fasting, posture/rest and medication requirements, timed-test instructions, difficult-access/limb restrictions and escalation after unsuccessful attempts.','Test directory and collection SOP'],
 ['antisepsis','high','Routine venipuncture antiseptic, concentration, contact time (s), drying instructions and allergy alternatives; do not apply this routine method to blood cultures.','Approved antiseptic insert and SOP'],
 ['timing','high','Tourniquet maximum duration and release rule (s/min), local needle/site technique and haemostasis assessment; document site restrictions and adverse-event response.','Collection competency checklist'],
 ['devices','high','Actual safety needle gauge/device, holder, syringe and needle-free/safety transfer-device compatibility; winged-set dead-space/discard requirements if citrate is first.','Device inserts and inventory'],
 ['transfer','high','Validated syringe-to-tube transfer equipment and method. Confirm how the used sharp is made safe without manual exposed-needle manipulation; stop if a safe transfer route is unavailable.','Safety-device IFU and local training'],
 ['stability','high','Test-specific collection-to-separation/testing limit (min/h), clotting interval for serum, transport temperature (°C), light protection and sample storage.','Receiving-bench test directory'],
 ['reject','high','Written rejection/conditional-acceptance rules for mismatched/unlabelled specimens, wrong additive, clotting, haemolysis, insufficient volume, leakage and delayed transport; exception authority and recollection communication.','UITH rejection policy'],
 ['record','routine','Collection record, collection/receipt times, collector ID, deviations, incident fields, routine/urgent delivery targets (min) and escalation contacts.','Request form, LIS workflow and service agreement'],
 ['qc','routine','Stock/expiry and device checks, competency assessment frequency, observed collection audit and locally agreed indicators for mislabelling, haemolysis, clotting, underfill and recollection.','Phlebotomy quality plan'],
 ['pep','high','Immediate occupational-exposure reporting contact, after-hours location, assessment access, HBV/HCV/HIV evaluation and PEP pathway. A separate needlestick-response manual is pending.','Current occupational health/PEP SOP'],
 ['culture','high','Blood-culture bottle brand and adult/paediatric bottle types, target/minimum blood volume (mL), skin/bottle antisepsis, sets/sites and transport. Separate blood-culture manual pending.','Actual bottles, IFUs and microbiology SOP'],
 ['ogtt','high','OGTT indication/population, prescribed glucose load, fasting preparation, timed specimens and handling; separate OGTT manual pending.','Endorsed OGTT protocol'],
].map(([id,priority,check,evidence])=>({id,priority,check,evidence}));
const S=(text:string,id:string)=>({text:`[STD] ${text}`,tier:'STD',sourceIds:[id],confirmIds:[]});
const L=(text:string)=>({text:`[LOCAL] ${text}`,tier:'LOCAL',sourceIds:['daniel-tubes'],confirmIds:[]});
const C=(id:string)=>({text:`[CONFIRM AT BENCH: ${flags.find(f=>f.id===id)!.check}]`,sourceIds:[],confirmIds:[id]});
const B=(id:string,title:string,claims:any[]=[],table?:any)=>({id,title,claims,...(table?{table}:{})});
const src=(id:string,title:string,version:string,url:string,locator:string,limitations:string)=>({id,tier:'STD',title,version,url,locator,limitations});
const sources=[
 {id:'daniel-tubes',tier:'LOCAL',title:'Daniel James — supplied Phlebotomy tube notes',version:'User message, 1 October 2026',locator:'Lavender EDTA; red plain bottle; green lithium heparin; gray fluoride–oxalate; blue sodium citrate.',limitations:'User-reported colour/additive mapping only. No manufacturer, fill volumes, stock audit, rejection policy or SOP approval supplied. Spelling of fluoride normalised; actual label verification pending.'},
 src('who-draw','WHO — Guidelines on drawing blood: best practices in phlebotomy','2010','https://www.who.int/publications/i/9789241599221','Chapter 2, routine adult venipuncture; Chapter 3, collection systems','General guidance, not UITH SOP. Current device-specific instructions and local authorisation remain necessary.'),
 src('clsi-order','CLSI — Order of Blood Draw Tubes and Additives','19 March 2019','https://clsi.org/resources/insights-blog/order-of-blood-draw-tubes-and-additives/','Published venous order and nonadditive-serum exception','Public explanatory guidance anchored to GP41; not a capillary order, bottle inoculation order or current local tube specification.'),
 src('clsi-current','CLSI — Collection of Diagnostic Venous Blood Specimens','PRE02, 8th edition, 13 February 2025','https://clsi.org/shop/standards/pre02/','Publication details and Overview of Changes','Replaces GP41-Ed7 (2017). Public scope/version verified; licensed full procedural text not inspected. No unverified clause-level claims attributed.'),
 src('clsi-id','CLSI — Patient and Laboratory Specimen Identification Processes','PRE01, online product scope accessed 1 October 2026','https://clsi.org/shop/standards/pre01/','Patient and specimen identification scope','Used for identification framework; exact local fields and exceptions need confirmation.'),
 src('iso','ISO — Medical laboratories: requirements for quality and competence','ISO 15189:2022, 4th edition','https://preview.sist.si/sist-preview/76677/af66ec13e5f14f5db9af4ce5db97f767/ISO-15189-2022.pdf','7.2; 7.2.4 collection/handling; 7.2.5 transport; 7.2.6 receipt; 7.2.7 preparation/storage; 8.8.2 indicators','Clause headings verified in official national-standards-body preview. Full normative text not available here; use the laboratory licensed copy for a compliance assessment.'),
 src('who-injection','WHO — Best practices for injections and related procedures toolkit','2010','https://www.who.int/publications/i/item/9789241599252','Prevention strategies and occupational exposure response','General infection-control principles; does not establish the UITH PEP service or current regimen.'),
 src('who-precautions','WHO — Standard precautions for prevention and control of infections','2022 aide-mémoire','https://cdn.who.int/media/docs/default-source/mca-documents/nbh/enc-course/revised-resources/supplemental-materials/infection-prevention/who-ipc-aide-memoire-standard-precautions.pdf?sfvrsn=c4156367_1','Safe injections, sharps and environmental cleaning','General safety guidance, not a substitute for the device IFU.'),
 src('who-quality','WHO — Laboratory quality management system handbook','2011','https://www.who.int/publications/i/item/9789241548274','Process control, sample management and quality improvement','Quality framework; no local performance targets inferred.'),
];
const tubes=[['Lavender','EDTA','#83669b'],['Red','Plain bottle','#ad514b'],['Green','Lithium heparin','#398367'],['Gray','Fluoride–oxalate','#747b80'],['Blue','Sodium citrate','#417ca5']];
const blocks=[
 B('aim','1. Aim',[S('Collect a correctly identified venous specimen suitable for the requested examination.','who-draw'),C('sop')]),
 B('principle','2. Principle',[
  S('Vacuum tubes draw blood by a pressure difference; syringes require controlled aspiration and subsequent transfer.','who-draw'),
  S('Order of draw limits additive carryover. It applies to both evacuated collection and syringe transfer.','clsi-order'),
  S('Current reference: PRE02-Ed8 (2025) replaces GP41-Ed7 (2017).','clsi-current'),C('tube-labels')]),
 B('specimen','3. Specimen',[S('Venous blood; specimen preparation depends on the requested test and collection container.','who-draw'),C('fill'),C('stability'),C('reject'),C('preparation')]),
 B('materials','4. Materials and Equipment',[L('Reported tube mapping only; colours are not manufacturer specifications.'),C('devices'),C('transfer')],{columns:['Reported cap','Reported additive / description'],rows:tubes.map(t=>[L(t[0]),L(t[1])])}),
 B('safety','5. Safety and PPE',[
  S('Use hand hygiene, gloves and single-use sterile equipment; keep a sharps container within reach. Assess splash protection for the task.','who-injection'),
  S('Do not recap, bend, break or manually remove exposed used needles. Dispose of sharps at the point of care.','who-precautions'),
  S('Report occupational exposure promptly and obtain urgent assessment.','who-injection'),C('pep')]),
 B('procedure','6. Procedure',[
  S('Routine venous order: cultures → citrate → serum → heparin → EDTA → fluoride–oxalate.','clsi-order'),
  S('Exception: verified nonadditive glass or non-clot-activator plastic serum containers may precede citrate. Clot-activator serum tubes must not. “Red” alone cannot resolve this distinction.','clsi-order'),
  C('culture')],{columns:['Step / branch','Action','Timing / local parameter'],rows:[
   [S('1. Identify','clsi-id'),S('Match patient and specimen identity with the request.','clsi-id'),C('identity')],
   [S('2. Prepare','who-draw'),S('Explain, obtain consent, check allergies/fainting history and support the patient.','who-draw'),C('preparation')],
   [S('3. Select site','who-draw'),S('Assess the vein; apply tourniquet.','who-draw'),C('timing')],
   [S('4. Clean','who-draw'),S('Clean the site; allow complete drying without touching it again.','who-draw'),C('antisepsis')],
   [S('5A. Vacuum','who-draw'),S('Enter the vein; stabilise the holder and fill successive tubes.','who-draw'),C('devices')],
   [S('5B. Syringe','who-draw'),S('Aspirate gently; avoid forceful withdrawal.','who-draw'),C('transfer')],
   [S('6. Finish puncture','who-draw'),S('Release tourniquet before withdrawing the needle; apply pressure and assess haemostasis.','who-draw'),C('timing')],
   [S('7. Transfer / mix','clsi-order'),S('For syringe collection, preserve the venous order during tube filling.','clsi-order'),C('fill')],
   [S('8. Label / transport','who-draw'),S('Label in the patient’s presence; verify details, package and dispatch.','who-draw'),C('record')],
  ]}),
 B('qc','7. Quality Control',[
  S('This collection procedure has no analytical control concentration. Levey–Jennings plots and Westgard rules belong to applicable analytical methods, not a venipuncture pass/fail score.','who-quality'),
  S('Use collection-process indicators and investigate nonconformities; include competency, supplies and specimen handling.','who-quality'),
  S('ISO 15189:2022 maps collection, transport, receipt and storage to 7.2.4–7.2.7; quality indicators are addressed in 8.8.2.','iso'),C('qc')]),
 B('results','8. Results / Reference Range',[S('The output is a specimen, not an analyte result. No clinical reference interval applies to venipuncture itself.','who-quality')],{columns:['Checkpoint','Decision needed before acceptance'],rows:[
   [S('Identity','clsi-id'),C('identity')],
   [L('Correct reported tube/additive'),C('tube-labels')],
   [S('Collection and handling','iso'),C('fill')],
   [S('Receipt / specimen condition','iso'),C('reject')],
   [S('Transport and storage','iso'),C('stability')],
  ]}),
 B('reporting','9. Reporting',[S('Maintain traceable patient–specimen identification.','clsi-id'),C('record'),C('reject')]),
 B('significance','10. Clinical Significance',[
  S('Collection errors can compromise specimen quality and subsequent clinical decisions.','who-draw'),
  S('Additive carryover can alter results in later tubes.','clsi-order'),C('ogtt')]),
 B('errors','11. Sources of Error and Troubleshooting',[
  S('Prevent unsafe sharps manipulation and blood exposure during transfer.','who-injection'),C('transfer')],{columns:['Problem to investigate','Required local decision'],rows:[
   [S('Patient/specimen identity discrepancy','clsi-id'),C('identity')],
   [L('Red bottle described as “plain”, label unclear'),C('tube-labels')],
   [S('Unexpected specimen-quality failure','who-quality'),C('reject')],
   [S('Collection-device problem','clsi-current'),C('devices')],
  ]}),
 B('cases','12. Clinical Case Scenarios'), B('qa','13. Q&A Bank'),
 B('references','14. References',[
  S('GP41 is the historical designation; use the current PRE02 edition for standard review.','clsi-current'),
  C('sop')]),
];
const cases=[
 {id:'red-tube',title:'Red does not settle the order',scenario:'Illustrative case: the bench calls a red container plain, but the label has not been checked. Citrate is also requested.',questions:['What label details must be checked?','Why is a generic colour mnemonic insufficient?'],answer:S('Check for a clot activator. Only a verified nonadditive serum container qualifies for the pre-citrate exception.','clsi-order')},
 {id:'underfill',title:'Blue tube below its intended fill',scenario:'Illustrative case: a difficult draw leaves the blue tube below the marked volume.',questions:['Which fill acceptance rule applies?','Who decides rejection or recollection?'],answer:C('fill')},
 {id:'unsafe-transfer',title:'Syringe collected; transfer equipment missing',scenario:'Illustrative case: blood is in a syringe, but the approved transfer device cannot be found.',questions:['Which exposed-sharp actions must be avoided?','What local escalation path is available?'],answer:C('transfer')},
];
const qa=[
 ['vacuum','recall','How does vacuum collection differ from syringe collection?',S('Vacuum drives tube filling; a syringe uses aspiration.','who-draw')],
 ['order','reasoning','Why preserve the order when transferring from a syringe?',S('Additive carryover remains a risk.','clsi-order')],
 ['red','viva','Does a red cap prove that a tube has no clot activator?',C('tube-labels')],
 ['lavender','recall','Which additive did Daniel report for lavender?',L('EDTA.')],
 ['green','recall','Which heparin did Daniel report for green?',L('Lithium heparin.')],
 ['gray','recall','What is the corrected name for the reported gray-tube additive?',L('Fluoride–oxalate; spelling normalised from the supplied note.')],
 ['blue','viva','What was reported for blue, and what remains unknown?',L('Sodium citrate was reported; concentration and fill specification were not supplied.')],
 ['expiry','viva','What is the universal stability time for these specimens?',C('stability')],
 ['mixing','viva','How many inversions should be used for each tube?',C('fill')],
 ['qc','reasoning','Should Westgard rules be applied to a collection checklist?',S('No. Assess collection-process performance and nonconformities.','who-quality')],
 ['id','viva','What happens when the patient details and request disagree?',C('identity')],
 ['pep','viva','Where is urgent assessment available after an occupational exposure?',C('pep')],
 ['culture','viva','Which blood-culture brand and volume are used here?',C('culture')],
 ['time','viva','Which clock defines an OGTT collection time?',C('ogtt')],
].map(([id,kind,question,answer])=>({id,kind,question,answer}));
const visual=`<figure><figcaption><strong>Tube key — not an order-of-draw diagram</strong><br>[LOCAL] Daniel’s reported colours and additives. Text labels carry the meaning as well as colour. <a href="#ref-daniel-tubes">Source note</a></figcaption><div class="tube-key">${tubes.map(t=>`<div class="tube" style="--tube:${t[2]}"><strong>${e(t[0])}</strong><span>${e(t[1])}</span><small>Reported · label check pending</small></div>`).join('')}</div><p class="diagram-note">Schematic caps only; no actual UITH photographs supplied. Fill marks, brands and dimensions are deliberately not depicted.</p></figure>`;
saveDraft({schemaVersion:2,id:'venipuncture',bench:'collection',department:'phlebotomy',title:'Venipuncture — vacuum and syringe',version:'2026.1-first-pass',updatedAt:'2026-10-01',status:'draft-local-confirmation',scope:'Routine adult peripheral venipuncture teaching draft. Tube mapping is user-reported. This is not an approved UITH operating SOP. Capillary/heel sampling, blood cultures, OGTT and needlestick response require their own manuals; local timings and device settings are unresolved.',blocks,cases,qa,confirmFlags:flags,sources},visual);
