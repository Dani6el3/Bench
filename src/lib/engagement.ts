import { z } from 'zod';
import { dayNumber, localDay } from './streak';
import { competencySchema } from './competency-model';
const daySchema=z.string().refine(d=>Number.isFinite(dayNumber(d)));
export const gradeSchema=z.enum(['again','hard','good']);
export const engagementRecord=z.discriminatedUnion('type',[
 competencySchema,
 z.object({type:z.literal('deck'),day:daySchema,keys:z.array(z.string()).max(5).refine(keys=>new Set(keys).size===keys.length)}),
 z.object({type:z.literal('answer'),day:daySchema,card:z.string(),grade:gradeSchema,at:z.number()}),
 z.object({type:z.literal('learning'),day:daySchema,activity:z.string()}),
 z.object({type:z.literal('photo'),id:z.string().uuid(),procedureId:z.string(),caption:z.string(),at:z.number(),mime:z.enum(['image/jpeg','image/png','image/webp']),deleted:z.boolean()}),
]);
export type Engagement=z.infer<typeof engagementRecord>;
export type EngagementMap=Record<string,Engagement>;
export type QuestionRef={key:string};
function hash(s:string){let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function dailySelection<T extends QuestionRef>(cards:T[],schedule:Record<string,{due:number;weak:boolean}>,day:string,now:number):string[]{
 return [...cards].sort((a,b)=>{
  const rank=(k:string)=>schedule[k]?.due<=now?(schedule[k].weak?0:1):!schedule[k]?2:3;
  return rank(a.key)-rank(b.key) || hash(day+a.key)-hash(day+b.key) || a.key.localeCompare(b.key);
 }).slice(0,5).map(c=>c.key);
}
export function drillAnswers(records:EngagementMap,day:string,keys:string[]){
 return keys.map(key=>records[`answer:${day}:${key}`]).filter((r):r is Extract<Engagement,{type:'answer'}>=>r?.type==='answer'&&r.day===day&&keys.includes(r.card));
}
export function learningDays(records:EngagementMap){
 const days:Record<string,boolean>={};
 for(const r of Object.values(records)) {
  if(r.type==='learning')days[r.day]=true;
  if(r.type==='deck'&&r.keys.length===5&&drillAnswers(records,r.day,r.keys).length===5)days[r.day]=true;
 }
 return days;
}
// One automatic freeze per Monday–Sunday week; no stacking and no visit credit.
export function learningStreak(records:EngagementMap,today=localDay()){
 const real=learningDays(records), now=dayNumber(today);
 const days=Object.keys(real).map(dayNumber).filter(n=>Number.isFinite(n)&&n<=now).sort((a,b)=>a-b);
 const frozen:number[]=[],weeks=new Set<number>();let run=0,best=0,prior=-Infinity;
 for(const n of days){
  if(n===prior+1)run++;
  else if(n===prior+2&&!weeks.has(Math.floor((n-1+3)/7))){weeks.add(Math.floor((n-1+3)/7));frozen.push(n-1);run+=2;}
  else run=1;
  best=Math.max(best,run);prior=n;
 }
 let current=prior>=now-1?run:0;
 if(prior===now-2&&!weeks.has(Math.floor((now-1+3)/7))){weeks.add(Math.floor((now-1+3)/7));frozen.push(now-1);current=run+1;best=Math.max(best,current);}
 return {current,best,total:days.length,today:!!real[today],frozen,freezeAvailable:!weeks.has(Math.floor((now+3)/7))};
}

// Keep attendance and other completed study separate from the five-question drill.
export function drillStreak(records:EngagementMap,today=localDay()) {
 return learningStreak(Object.fromEntries(Object.entries(records).filter(([,r])=>r.type==='deck'||r.type==='answer')),today);
}
