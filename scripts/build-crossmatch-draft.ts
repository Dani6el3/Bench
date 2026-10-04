import { mkdirSync, writeFileSync } from 'node:fs';
import { manualSchema } from '../content/schema';

const flags = [
 ['authority','high','Current UITH crossmatch SOP number, revision, approval date and permitted IS / incubation / AHG sequence; resolve differences with the actual insert.','Signed SOP and current manufacturer insert'],
 ['sample','high','Accepted serum or plasma, collection container/additive, minimum fill and usable volume (mL), collection-to-testing interval, storage temperature (°C), stability and repeat-sampling rules after transfusion or pregnancy.','Sample acceptance SOP'],
 ['reject','high','Action for identifier mismatch, missing collection time, incorrect container, clot in anticoagulated blood, insufficient volume, leakage and pre-existing haemolysis; emergency exceptions require named authorisation.','Rejection and emergency specimen policy'],
 ['donor','high','Donor segment-to-unit linkage, component type, ABO/RhD verification and historical antibody requirements for unit selection.','Unit selection and traceability SOP'],
 ['equipment','routine','Serological centrifuge make/model and validated setting (RCF or model-specific rpm and seconds); incubator/water bath make/model; calibrated thermometer, pipettes, timer and cell washer if used.','Equipment register and validation records'],
 ['reagents','high','AHG specificity (anti-IgG or polyspecific), brand, lot, expiry, storage and current insert; saline specification; enhancement reagent if required; IgG-sensitised check-cell product and control materials.','In-use bottles and lot-specific/current inserts'],
 ['mix','high','Donor-cell suspension concentration (%), recipient serum/plasma and cell volumes (µL or validated drops), order of addition, enhancement volume and compatibility with sample type.','Validated tube-method worksheet'],
 ['spin','high','IS centrifugation setting/duration, resuspension technique, reading interval, haemolysis assessment and grading chart.','Centrifuge programme and reading SOP'],
 ['incubate','high','Whether a 37°C stage applies; target temperature/tolerance (°C), incubation duration (min), enhancement medium and whether a separate pre-AHG reading is required.','Local SOP plus actual enhancement insert'],
 ['wash','high','Wash solution, volume (mL), cycle count, centrifugation, decanting and allowed delay before AHG addition.','AHG insert and washing validation'],
 ['ahg','high','AHG volume, post-AHG spin setting/duration, resuspension and maximum reading delay; handling of haemolysis or weak/mixed-field findings.','Current AHG insert and grading SOP'],
 ['controls','high','Check-cell volume, spin/read conditions, required reaction strength and restart point after failure; daily/batch positive and negative controls, lot acceptance, frequency and corrective action.','QC SOP and check-cell insert'],
 ['report','high','Approved compatibility wording, phase/grade fields, unit number, patient identifiers, component, dates/times, operator/verifier, sample expiry, issue authorisation and critical-result communication/read-back.','Report template and release policy'],
 ['tat','routine','Routine/urgent turnaround target (min), start/end definition, escalation contacts, result retention and emergency release documentation.','Service agreement and emergency issue SOP'],
 ['safety','routine','Bench PPE, splash protection, decontaminant and contact time, spill response, sharps disposal, exposure reporting and hand hygiene arrangements.','Local risk assessment and biosafety SOP'],
 ['photos','routine','Supply approved photographs of equipment labels, phase setup and graded reactions without patient or donor identifiers; record who verified each annotation.','De-identified bench photographs'],
] .map(([id,priority,check,evidence])=>({id,priority,check,evidence}));
const S=(text:string,source:string)=>({text:`[STD] ${text}`,tier:'STD',sourceIds:[source],confirmIds:[]});
const C=(key:string)=>({text:`[CONFIRM AT BENCH: ${flags.find(x=>x.id===key)!.check}]`,sourceIds:[],confirmIds:[key]});
const B=(id:string,title:string,claims:any[]=[],table?:any)=>({id,title,claims,...(table?{table}:{})});
const source=(id:string,title:string,version:string,url:string,locator:string,limitations:string)=>({id,tier:'STD',title,version,url,locator,limitations});
const sources=[
 source('who-serology','WHO — Safe Blood and Blood Products, Module 3: Blood Group Serology','Reprinted 2009','https://cdn.who.int/media/docs/default-source/blood-transfusion-safety/guidelines-and-principles-for-safe-blood-transfusion-practice-module-3-.pdf?sfvrsn=e942e4c9_1','Sections 3.4, 6.5, 7.16 and 7.21; Appendix 1','Historical teaching reference, not a 2026 UITH SOP. Do not import its operating parameters or older alternative-method advice.'),
 source('who-model','WHO — Model Standard Operating Procedures for Blood Transfusion Services','2002','https://iris.who.int/bitstream/handle/10665/205533/B0235.pdf?sequence=1','SP 002: Antiglobulin cross-match; interpretation, limitations and documentation','Historical model. Indexed WHO-hosted extract verified; full PDF retrieval unavailable. Used only for explicit interpretation/control statements; no example volumes adopted.'),
 source('who-qms','WHO — Laboratory Quality Management System handbook','2011','https://www.who.int/publications/i/item/9789241548274','Chapters 7–8; qualitative and semiquantitative QC','General laboratory quality framework, not a reagent-specific QC prescription.'),
 source('who-process','WHO — Clinical transfusion process and patient safety','WHO/EHT/10.05, 2010','https://www.who.int/publications/i/item/WHO-EHT-10.05','Clinical transfusion chain: identification, sampling, testing and issue','General safety guidance; local workflow not verified.'),
 source('who-biosafety','WHO — Laboratory Biosafety Manual','4th edition, 2020','https://www.who.int/publications/i/item/9789240011311','Risk-based biosafety framework','PPE and disinfectant choices require local risk assessment.'),
 source('who-clinical','WHO — The Clinical Use of Blood: Handbook','2001','https://iris.who.int/bitstream/handle/10665/42396/9241545399.pdf?sequence=1','Blood safety and risks of red-cell transfusion, printed p. 5','Historical general safety principles; not a current product-selection policy.'),
 source('who-eqa','WHO — External quality assessment of transfusion laboratory practice','2004','https://www.who.int/publications/i/item/9241591250','Overview: EQA in blood group serology','No claim that UITH participates in any particular scheme.'),
];
const blocks=[
 B('aim','1. Aim',[S('Assess recipient serum/plasma against donor red cells for serological incompatibility.','who-serology')]),
 B('principle','2. Principle',[
  S('IS chiefly checks ABO incompatibility. Incubation permits antibody binding; anti-IgG bridges IgG-coated cells after unbound globulin is washed away. Polyspecific AHG may additionally detect complement coating.','who-serology'),
  C('authority'),C('reagents')]),
 B('specimen','3. Specimen',[C('sample'),C('reject'),C('donor')]),
 B('materials','4. Materials and Equipment',[C('equipment'),C('reagents'),C('photos')]),
 B('safety','5. Safety and PPE',[S('Select protective measures through a task-specific risk assessment covering blood handling, splashes, centrifugation and waste.','who-biosafety'),C('safety')]),
 B('procedure','6. Procedure',[
  S('Teaching sequence only: pair identified recipient material with identified donor cells, perform the validated phases, read reactions and validate negative AHG tests.','who-serology'),
  C('authority')],{columns:['Number / stage','Operating instruction and timing'],rows:[
   [S('1. Identity / acceptance','who-process'),C('sample')],
   [S('2. Link donor and recipient','who-process'),C('donor')],
   [S('3. Prepare test mixture','who-serology'),C('mix')],
   [S('4. IS','who-serology'),C('spin')],
   [S('5. Incubation','who-serology'),C('incubate')],
   [S('6. Washing','who-serology'),C('wash')],
   [S('7. AHG','who-serology'),C('ahg')],
   [S('8. Validate negative AHG','who-model'),C('controls')],
   [S('9. Review and authorise','who-process'),C('report')],
  ]}),
 B('qc','7. Quality Control',[
  S('Treat reaction grades as qualitative/semiquantitative observations. Do not apply concentration-based Levey–Jennings limits or Westgard rules to 0–4+ grades. Use appropriate positive/negative control material and record acceptability before reporting.','who-qms'),
  S('Negative tube AHG reactions need IgG-sensitised check-cell validation. An inadequate check-cell reaction invalidates the negative test.','who-model'),
  S('EQA assesses performance against an external comparison; document findings and corrective action.','who-eqa'),C('controls')]),
 B('results','8. Results / Reference Range',[
  S('No concentration unit or numeric reference interval applies to this qualitative compatibility conclusion. Retain individual reaction observations.','who-qms')],{columns:['Finding','Interpretation / action'],rows:[
   [S('Agglutination or reaction-associated haemolysis','who-model'),S('Serological incompatibility: withhold routine compatible reporting; investigate.','who-model')],
   [S('Nonreactive phases; required controls acceptable','who-model'),S('Supports serological compatibility within the completed method.','who-model')],
   [S('Negative AHG; check cells inadequate','who-model'),S('Invalid: investigate and repeat; no compatible conclusion.','who-model')],
   [C('ahg'),C('report')],
  ]}),
 B('reporting','9. Reporting',[
  S('Traceability must connect the patient, sample, tested unit and issue record. Testing does not replace bedside identity checks.','who-process'),C('report'),C('tat')]),
 B('significance','10. Clinical Significance',[
  S('Incompatible red-cell transfusion can cause serious haemolytic reactions. Compatibility testing is one safety barrier; it does not replace infection screening, appropriate prescribing or safe storage.','who-clinical'),
  S('A compatible crossmatch does not guarantee normal donor-cell survival or prevent subsequent alloimmunisation.','who-model')]),
 B('errors','11. Sources of Error and Troubleshooting',[
  S('Insufficient washing can leave globulin that neutralises AHG, producing false reassurance.','who-serology'),
  S('Identity errors undermine an otherwise correct analytical result; resolve identification before routine issue.','who-process'),C('wash'),C('controls'),C('reject')]),
 B('cases','12. Clinical Case Scenarios'),B('qa','13. Q&A Bank'),B('references','14. References'),
];
const cases=[
 {id:'failed-validation',title:'Negative is not yet valid',scenario:'Illustrative case: a crossmatch tube looks nonreactive; added check cells also look nonreactive.',questions:['Can compatibility be reported?','Which local instructions determine the repeat sequence?'],answer:S('The negative AHG result is invalid. Investigate and repeat under the approved method.','who-model')},
 {id:'identity-conflict',title:'A satisfactory tube, an uncertain identity',scenario:'Illustrative case: the request and specimen carry different hospital numbers.',questions:['Can a satisfactory reaction resolve the mismatch?','Which rejection or emergency pathway applies?'],answer:S('Resolve the patient–sample identity discrepancy; an analytical result cannot establish identity.','who-process')},
 {id:'unverified-recipe',title:'Two different incubation instructions',scenario:'Illustrative case: a teaching handout and the bottle insert give different incubation instructions.',questions:['Which method was locally validated?','Does the local SOP match the actual reagent and enhancement system?'],answer:C('authority')},
];
const qa=[
 ['pair','recall','Which materials form the major serological crossmatch?',S('Recipient serum/plasma and donor red cells.','who-serology')],
 ['mechanism','reasoning','Why can anti-IgG reveal sensitisation?',S('It links IgG-coated cells into visible agglutinates.','who-serology')],
 ['wash','reasoning','Why is washing important?',S('It removes globulin that could neutralise AHG.','who-serology')],
 ['invalid','viva','AHG negative, check cells negative: report?',S('Invalid; repeat after investigation.','who-model')],
 ['range','recall','What is the normal numerical crossmatch range?',S('None: report qualitative compatibility with valid controls.','who-qms')],
 ['westgard','reasoning','Should 1+, 2+ and 3+ be treated as quantitative QC concentrations?',S('No. Use the qualitative/semiquantitative control framework.','who-qms')],
 ['identity','viva','Can a correct test compensate for a mismatched identifier?',S('No; establish the correct patient–sample linkage.','who-process')],
 ['volume','viva','What recipient and donor-cell volumes apply here?',C('mix')],
 ['time','recall','What is the incubation duration?',C('incubate')],
 ['sample-life','viva','How long is this sample valid after a recent transfusion?',C('sample')],
 ['urgent','viva','Who authorises emergency release and how is it documented?',C('tat')],
 ['grade','reasoning','What qualifies as an acceptable check-cell reaction?',C('controls')],
].map(([id,kind,question,answer])=>({id,kind,question,answer}));
const manual=manualSchema.parse({schemaVersion:2,id:'crossmatch',bench:'blood-bank',department:'haematology',title:'Crossmatch — tube method',version:'2026.2-first-pass',updatedAt:'2026-10-01',status:'draft-local-confirmation',scope:'Educational first pass for UITH posting. No local SOP, original Crossmatch HTML, reagent insert or bench photographs verified. No LOCAL claims. Not an executable clinical SOP until local parameters are supplied.',blocks,cases,qa,confirmFlags:flags,sources});
mkdirSync('content/procedures',{recursive:true}); mkdirSync('public/manuals',{recursive:true});
writeFileSync('content/procedures/crossmatch.json',JSON.stringify(manual,null,2)+'\n');
writeFileSync('public/manuals/crossmatch-confirm-list.md','# Crossmatch — bench confirmation checklist\n\nVersion '+manual.version+' · 1 October 2026\n\nRecord evidence, SOP/insert revision, reviewer and date for each item. Unchecked items remain unresolved.\n\n'+flags.map(f=>`- [ ] **${f.id} · ${f.priority}** — [CONFIRM AT BENCH: ${f.check}]\n  Evidence: ${f.evidence}. Record: ____________________\n`).join('\n')+'\n## Source conflicts\n\nThe historical WHO model and teaching module are not UITH instructions. No local comparator was supplied, so no actual local conflict can be adjudicated. If a local SOP and current reagent insert disagree, document both versions and obtain authorised resolution/validation; do not mix timings, volumes or control thresholds.\n');
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const claim=(c:any)=>`<p class="${c.confirmIds.length?'confirm':''}">${esc(c.text)} ${c.sourceIds.map((id:string)=>`<a class="source" href="#ref-${id}">${esc(id)}</a>`).join(' ')}</p>`;
const diagram=`<figure><svg viewBox="0 0 680 170" role="img" aria-labelledby="diagram-title"><title id="diagram-title">Conceptual IgG coating, wash and AHG bridge; not a grading chart</title><g fill="none" stroke="currentColor" stroke-width="3"><circle cx="85" cy="68" r="27"/><circle cx="330" cy="68" r="27"/><circle cx="430" cy="68" r="27"/><path d="M112 68h70m-10-8 10 8-10 8M357 68h46M360 60l20 8 20-8"/></g><g fill="currentColor" font-size="17" font-family="sans-serif"><text x="30" y="124">IgG-coated cell</text><text x="140" y="35">Wash → AHG</text><text x="283" y="124">AHG links coated cells</text><text x="485" y="65">Schematic only</text><text x="485" y="91">Not to scale</text></g></svg><figcaption>[STD] Principle diagram — <a href="#ref-who-serology">WHO Module 3</a>. No UITH photograph or validated grading scale is implied.</figcaption></figure>`;
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crossmatch · bench.</title><style>
:root{color-scheme:light dark;--bg:#f5f6f0;--card:#fff;--fg:#193e30;--muted:#536158;--line:#cdd3c9;--accent:#854a43;--flag:#fff0d1}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,sans-serif}header,main,footer{max-width:1000px;margin:auto;padding:24px}header{border-bottom:4px solid var(--accent)}.brand{font-weight:850;font-size:32px;letter-spacing:-2px}h1{line-height:1.15}h2{font-size:1.2rem}a{color:inherit;text-underline-offset:3px}nav{display:flex;gap:8px;overflow:auto;position:sticky;top:0;background:var(--bg);padding:8px;z-index:2}nav a,button{min-height:48px;display:inline-flex;align-items:center;padding:8px 16px;border:1px solid var(--line);border-radius:12px;white-space:nowrap;background:var(--card);color:var(--fg);font:inherit;cursor:pointer}section,figure{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px;margin:18px 0;scroll-margin-top:90px}figure{margin:0}svg{width:100%;height:auto}.confirm{border-left:4px solid #916524;background:var(--flag);padding:14px;color:#523809}.source{font-size:.75rem}.muted,figcaption{color:var(--muted)}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:12px;border:1px solid var(--line);text-align:left;vertical-align:top}td p{margin:0}details{border-top:1px solid var(--line);padding:8px 0}summary{cursor:pointer;min-height:48px;padding:12px 0;font-weight:650}label{display:flex;gap:12px;align-items:start;min-height:48px;padding:12px 0}input{width:22px;height:22px;flex-shrink:0}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.table-wrap{overflow:auto}.tools{display:flex;gap:8px;flex-wrap:wrap}li{margin:12px 0} @media(max-width:600px){header,main,footer{padding:16px}section{padding:16px}th,td{padding:8px;font-size:.85rem}}@media(prefers-color-scheme:dark){:root{--bg:#14221d;--card:#1b3027;--fg:#ecf2e7;--muted:#c0cbbc;--line:#526457;--accent:#dfa39a;--flag:#40351c}.confirm{color:#ffe4ac}}@media print{nav,.tools{display:none}section{break-inside:auto}body{font-size:11pt}details>div{display:block}a{overflow-wrap:anywhere}}
</style><header><div class="brand">bench.</div><p class="muted">HAEMATOLOGY / BLOOD TRANSFUSION SCIENCE · 2026</p><h1>${esc(manual.title)}</h1><p>${esc(manual.scope)}</p><p><strong>Source key:</strong> [STD] WHO guidance; [LOCAL] requires verified bench evidence; [TEXT] requires an identified textbook source. This pass uses [STD] only.</p><div class="tools"><button onclick="window.print()">Print manual</button><button onclick="document.querySelectorAll('details').forEach(d=>d.open=true)">Reveal all answers</button><a href="#confirm-list">Bench checklist ↓</a></div></header><main><nav aria-label="Manual blocks">${blocks.map(b=>`<a href="#${b.id}">${esc(b.title)}</a>`).join('')}</nav>${manual.blocks.map(b=>`<section id="${b.id}"><h2>${esc(b.title)}</h2>${b.claims.map(claim).join('')}${b.id==='principle'?diagram:''}${b.table?`<div class="table-wrap"><table><thead><tr>${b.table.columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map(r=>`<tr>${r.map(c=>`<td>${claim(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}${b.id==='cases'?manual.cases.map(c=>`<article><h3>${esc(c.title)}</h3><p>${esc(c.scenario)}</p><ol>${c.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol><details><summary>Discuss the case</summary><div>${claim(c.answer)}</div></details></article>`).join(''):''}${b.id==='qa'?manual.qa.map((q,i)=>`<details><summary>${i+1}. ${esc(q.question)} <small>(${q.kind})</small></summary><div>${claim(q.answer)}</div></details>`).join(''):''}${b.id==='references'?`<p>No current UITH comparator supplied. Historical examples and local practice cannot be reconciled until the actual SOP and insert are available. Resolve any conflict with the authorised laboratory lead; never combine recipes.</p><ol>${manual.sources.map(s=>`<li id="ref-${s.id}"><strong>[${s.tier}] <a href="${esc(s.url)}">${esc(s.title)}</a></strong> — ${esc(s.version)}. ${esc(s.locator)}. <span class="muted">${esc(s.limitations)}</span></li>`).join('')}</ol>`:''}</section>`).join('')}<section id="confirm-list"><h2>Consolidated bench checklist</h2><p>Checks are for this preview session only. Print or use the accompanying Markdown checklist to record evidence.</p>${flags.map(f=>`<label><input type="checkbox"><span><strong>${esc(f.id)} · ${esc(f.priority)}</strong><br>[CONFIRM AT BENCH: ${esc(f.check)}]<br><small>Evidence: ${esc(f.evidence)}</small></span></label>`).join('')}</section></main><footer>${manual.version} · Evidence reviewed 1 October 2026. Text and schematic are embedded for offline reading; external references need connectivity.</footer></html>`;
writeFileSync('public/manuals/crossmatch-first-pass.html',html);
console.log(`Validated: ${manual.blocks.length} ordered blocks, ${manual.cases.length} cases, ${manual.qa.length} Q&A, ${flags.length} confirmation flags. HTML and checklist generated.`);
