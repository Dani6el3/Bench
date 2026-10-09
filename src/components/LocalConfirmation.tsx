import type { Procedure } from '../content/schema';
import { MathText } from './MathText';
import { useStore } from '../lib/store';
import { fieldsFor, readConfirmation } from '../lib/local-fields';
export function LocalProgress({p}:{p:Procedure}) {
 useStore();
 const fields=fieldsFor(p);
 const done=fields.filter(f=>{const r=readConfirmation(p.id,f.id); return r.verified&&r.value.trim();}).length;
 return <a className="local-chip" href={`#/bench/${p.benchId}/setup?procedure=${p.id}`}>{done} of {fields.length} confirmed · Local setup</a>;
}
export function LocalText({p,text}:{p:Procedure;text:string}) {
 useStore();
 return <>{text.split(/(\[CONFIRM AT BENCH[^\]]*\])/g).map((part,i)=>{
 if(!part.startsWith('[CONFIRM AT BENCH')) return <MathText key={i} text={part}/>;
 const label=part.replace(/^\[CONFIRM AT BENCH:?\s*/,'').replace(/\]$/,'');
 const field=fieldsFor(p).find(f=>f.label===label);
 const record=field?readConfirmation(p.id,field.id):null;
 return <a key={i} className="local-chip" href={`#/bench/${p.benchId}/setup?procedure=${p.id}${field?`&field=${field.id}`:''}`}>{record?.verified&&record.value.trim()?`Local: ${record.value}`:'Local value required'}</a>;
 })}</>;
}
export function LocalValues({p,anchor}:{p:Procedure;anchor:string}) {
 useStore();
 return <>{fieldsFor(p).filter(f=>f.anchors.includes(anchor)).map(f=>{
 const record=readConfirmation(p.id,f.id);
 return <a key={f.id} className="local-chip" href={`#/bench/${p.benchId}/setup?procedure=${p.id}&field=${f.id}`}>
 {record.verified&&record.value.trim()?`Local · ${f.label}: ${record.value}`:`Local value required · ${f.label}`}</a>;
 })}</>;
}
