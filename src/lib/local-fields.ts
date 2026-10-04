import data from '../content/local-fields.json';
import type { Procedure } from '../content/schema';
import { getState, updateState } from './store';
export type Field = {label:string; anchors:string[]; evidence:string};
export type Configuration = {applicable_fields:string[]; fields:Record<string,Field>};
export const configurations = data as Record<string,Configuration>;
export function fieldsFor(p:Procedure) {
 const c=configurations[p.id];
 return (c?.applicable_fields || []).map(id=>({id,...c.fields[id]}));
}
export const labId='uith-ilorin';
export type Confirmation = {value:string; verified:boolean; updatedAt:number};
export const overlayKey=(p:string,f:string)=>`local/${labId}/${p}/${f}`;
export function readConfirmation(p:string,f:string):Confirmation {
 try {return JSON.parse(getState().localSetup[overlayKey(p,f)] || 'null') || {value:'',verified:false,updatedAt:0};}
 catch {return {value:'',verified:false,updatedAt:0};}
}
export function saveConfirmation(p:string,f:string,value:Confirmation) {
 if(!configurations[p]?.applicable_fields.includes(f)) throw new Error('Field is not applicable');
 updateState({localSetup:{...getState().localSetup,[overlayKey(p,f)]:JSON.stringify(value)}});
}
export function sourceDisplay(s:Procedure['sources'][number]) {
 if(s.id==='import-provenance'||s.id.startsWith('pending-')) return null;
 const tier=s.title.match(/^\[(STD|TEXT|LOCAL)\]/)?.[1];
 const clean=s.title.replace(/^\[[^\]]+\]\s*/,'').replace(/https?:\/\/\S+/g,'').trim();
 const split=clean.indexOf('. ');
 return {tier,author:split>0?clean.slice(0,split):'',title:split>0?clean.slice(split+2):clean,
 year: (s.version+' '+clean).match(/\b(?:19|20)\d{2}\b/)?.[0],url:s.url};
}
