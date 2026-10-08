import { useSyncExternalStore } from 'react';
import { supabase } from './supabase';
import { getOwner,getState } from './store';
import { assessmentSchema } from './competency-model';
import type { Assessment } from './competency-model';
let cached:Assessment[]=[],scope='';const listeners=new Set<()=>void>();
function load(){const owner=getOwner();if(owner!==scope){scope=owner;try{cached=assessmentSchema.array().parse(JSON.parse(localStorage.getItem(`bench-assessments:${owner}`)||'[]'));}catch{cached=[];}}return cached;}
export function useAssessments(){return useSyncExternalStore(fn=>{listeners.add(fn);return ()=>listeners.delete(fn);},load);}
export async function syncAssessments(owner:string){
 if(!supabase||owner!==getOwner())return;
 const {data}=await supabase.auth.getSession();if(data.session?.user.id!==owner)return;
 for(const r of Object.values(getState().engagement))if(r.type==='competency'&&r.assessor){
  if(getOwner()!==owner)return;
  const {error}=await supabase.rpc('submit_bench_assessment',{entry:r,expected_user:owner});if(error)throw error;
 }
 const rows:Assessment[]=[];
 for(let offset=0;;offset+=100){
  const {data,error}=await supabase.from('bench_assessments').select('*').order('created_at').range(offset,offset+99);
  if(error)throw error;rows.push(...assessmentSchema.array().parse(data));if(data.length<100)break;
 }
 if(getOwner()!==owner)return;
 cached=rows;scope=owner;localStorage.setItem(`bench-assessments:${owner}`,JSON.stringify(rows));listeners.forEach(fn=>fn());
}
export function clearAssessmentCache(owner:string){localStorage.removeItem(`bench-assessments:${owner}`);if(scope===owner){scope='';cached=[];listeners.forEach(fn=>fn());}}
