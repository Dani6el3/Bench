import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { adaptManual } from '../src/content/adapt-manual';
// One-time editorial migration: persist explicit allowlists, never infer at runtime.
const rules: Record<string, RegExp> = {
 'method name': /assay|method|measurement/i, 'method version': /assay|method/i,
 'sop reference': /SOP|local policy|local procedure/i,
 'instrument or kit': /analyser|analyzer|instrument|platform|kit/i,
 'ifu revision': /insert|manufacturer|IFU/i,
 'specimen type': /specimen|serum|plasma|whole blood/i,
 'minimum volume': /volume|underfill/i,
 'collection requirements': /collect|fasting|patient preparation/i,
 'transport and stability': /transport|stability|storage|delay|separate cells/i,
 'reagent preparation': /reagent|working solution/i,
 'sample and reagent volumes': /pipett|aliquot|reagent volume/i,
 'wavelength or detection channels': /wavelength|absorbance|fluorescen|detection channel/i,
 'temperature': /temperature|warm|cool|°C/i,
 'incubation and read times': /incubat|read time|timed/i,
 'centrifugation rcf time': /centrifug|RCF/i,
 'calibration model': /calibrat/i,
 'control materials and frequency': /control|quality assurance/i,
 'control acceptance': /control|Westgard|Levey/i,
 'counting or reading endpoint': /count|endpoint|readout/i,
 'calculation and units': /calculat|units|mmol|mg\/|formula/i,
 'measuring and reporting limits': /measuring|reportable|detection limit|quantification/i,
 'dilution method': /dilut/i,
 'interference limits': /interferen|haemolysis|lipaemia|icterus/i,
 'reference intervals': /reference interval|reference range/i,
 'clinical decision limits': /decision|diagnostic threshold/i,
 'critical limits and contacts': /critical|urgent|notification/i,
 'result comments': /report|interpret/i,
 'referral pathway': /refer|escalat/i,
 'approved by': /authoris|approval|approved/i,
 'effective date': /effective date/i, 'review date': /review date/i,
};
const all = readdirSync('src/content/procedures').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync('src/content/procedures/'+f,'utf8')));
for(const f of readdirSync('content/procedures').filter(f=>f.endsWith('.json'))) {
 const p=adaptManual(JSON.parse(readFileSync('content/procedures/'+f,'utf8')));
 if(!all.some(x=>x.id===p.id)) all.push(p);
}
const result: Record<string, unknown> = {};
for(const p of all) {
 const fields: Record<string, unknown>={};
 const body=p.sections.filter((s:any)=>!['aim','sources'].includes(s.id));
 for(const [i,raw] of p.localRequirements.entries()) {
  const label=raw.replace(/^\[CONFIRM AT BENCH:\s*/,'').replace(/\]$/,'');
  const rule=rules[label];
  const anchors=body.flatMap((s:any)=>s.blocks.flatMap((b:any,j:number)=>!rule || rule.test(JSON.stringify(b)) ? [`${s.id}:${j}`]:[]));
  if(rule && !anchors.length) continue;
  const id=`field-${i+1}`;
  fields[id]={label:label.replace(/\[CONFIRM AT BENCH:\s*/g,'').replace(/\]/g,''), anchors: rule ? anchors : [], evidence:'SOP or reagent insert photo, revision and date'};
 }
 // Explicit in-text placeholders are genuine procedure-specific dependencies.
 for(const section of p.sections.filter((s:any)=>s.id!=='sources')) for(const [j,block] of section.blocks.entries()) {
  for(const match of JSON.stringify(block).matchAll(/\[CONFIRM AT BENCH(?::\s*([^\]]+))?\]/g)) {
   const label=match[1] || 'Local operating detail for '+section.title;
   let entry=Object.entries(fields).find(([,v]:any)=>v.label===label);
   if(!entry) {const id=`inline-${Object.keys(fields).length+1}`;fields[id]={label,anchors:[],evidence:'SOP or reagent insert photo, revision and date'};entry=[id,fields[id]];}
   const f=entry[1] as any; if(!f.anchors.includes(`${section.id}:${j}`)) f.anchors.push(`${section.id}:${j}`);
  }
 }
 result[p.id]={applicable_fields:Object.keys(fields),fields};
}
writeFileSync('src/content/local-fields.json',JSON.stringify(result,null,2)+'\n');
