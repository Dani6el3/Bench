import { useState } from 'react';
import { procedures } from '../content';
import { departments } from '../content/catalogue';
import spec from '../content/competency.json';
import { getOwner,getState,updateState,useStore } from '../lib/store';
import { competencySchema } from '../lib/competency-model';
import type { Competency,Assessment } from '../lib/competency-model';
import { useAssessments } from '../lib/competency-sync';
import { syncNow } from '../lib/sync';
import { supabase } from '../lib/supabase';
import { localDay } from '../lib/streak';
const benches=departments.flatMap(d=>d.benches.map(b=>({id:b.id as string,name:b.name as string})));
export function CompetencyScreen(){
 const state=useStore(),owner=getOwner(),signed=owner!=='guest',receipts=useAssessments();
 const [bench,setBench]=useState(state.pinned||benches[0].id),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const entries=Object.values(state.engagement).filter((r):r is Competency=>r.type==='competency'&&r.bench===bench).sort((a,b)=>b.createdAt-a.createdAt);
 async function save(event:React.FormEvent<HTMLFormElement>){event.preventDefault();const form=event.currentTarget,values=Object.fromEntries(new FormData(form));
  try{const p=procedures.find(p=>p.id===values.procedure)!;
   const r=competencySchema.parse({...values,type:'competency',id:crypto.randomUUID(),bench,version:p.version,createdAt:Date.now(),safetyConcern:values.safetyConcern==='on'});
   if(!signed||getOwner()!==owner)throw Error('Sign in to save a competency record.');
   if(r.assessor===owner)throw Error('Use a separate supervisor account for sign-off.');
   if(r.date>localDay())throw Error('The observation date cannot be in the future.');
   updateState({engagement:{...getState().engagement,[`competency:${r.id}`]:r}});form.reset();setMessage('Observation saved locally. New observations preserve earlier entries.');void syncNow();
  }catch(error){setMessage(error instanceof Error&& !('issues' in error)?error.message:'Complete every field. Assessor ID must be a valid account ID, or left blank.');}
 }
 return <article className="account-page"><a href="#/study" className="back-link">← Study</a><div className="page-heading"><p className="eyebrow">PRACTICE WITH EVIDENCE</p><h1>Competency log</h1><p>Record supervised learning. A recorded level does not authorise independent clinical work.</p></div>
 <label>Bench<select value={bench} onChange={e=>setBench(e.target.value)}>{benches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
 {!signed?<div className="panel"><h2>Your first observation starts here</h2><p>Sign in to save observations, request a supervisor review and export your logbook. All manuals remain available.</p><a className="button primary" href="#/auth">Sign in to save</a></div>:<>
 <details className="panel"><summary>Add an observation</summary><form onSubmit={save} className="engagement-form" key={bench}>
 <p>No patient names, identifiers, results or clinical photographs. Use training observations only.</p>
 <label>Procedure<select name="procedure" required>{procedures.filter(p=>p.benchId===bench).map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
 <label>Date<input name="date" type="date" defaultValue={localDay()} max={localDay()} required/></label>
 <label>Level reached<select name="level">{spec.levels.map(l=><option key={l}>{l}</option>)}</select></label>
 {spec.fields.map(f=><label key={f.id}>{f.label}<textarea name={f.id} required maxLength={f.id==='observations'?3000:['device','setting','authorisation'].includes(f.id)?500:1500}/></label>)}
 <label className="row"><input type="checkbox" name="safetyConcern"/>Unresolved safety concern — reassessment required</label>
 <label>Supervisor account ID (optional)<input name="assessor" placeholder="Ask the supervisor to copy their ID below" autoComplete="off"/></label>
 <p className="small">Adding this ID shares the complete observation with that account. Confirm the ID with your supervisor. Blank means a self-record only.</p>
 <button className="button primary" type="submit">Save observation</button></form></details>
 <button className="button secondary" disabled={!entries.length||busy} onClick={async()=>{setBusy(true);try{const {exportLogbook}=await import('../lib/learning-export');await exportLogbook(state.profile.firstName||'Learner',bench,entries,receipts,Object.fromEntries(procedures.map(p=>[p.id,p.title])));}catch{setMessage('Export failed. Try again after the app has downloaded its offline files.');}finally{setBusy(false);}}}>{busy?'Preparing PDF…':'Export bench logbook PDF'}</button>
 {!entries.length&&<div className="panel"><h2>Build your evidence, one observation at a time</h2><p>After your next supervised task, record what went well and the next action agreed with your supervisor.</p></div>}
 {entries.map(local=>{const receipt=receipts.find(x=>x.id===local.id);const r=receipt?.snapshot||local;return <details className="panel" key={r.id}><summary>{r.date} · {r.level} · {procedures.find(p=>p.id===r.procedure)?.title}</summary><p className="chip">{receipt?.status|| (r.assessor?'Review waiting to sync':'Self-recorded · unsigned')}</p>{spec.fields.map(f=><p key={f.id}><strong>{f.label}: </strong>{r[f.id as keyof Competency] as string}</p>)}{receipt?.signed_at&&<p>Reviewed by {receipt.assessor_name} ({receipt.qualification}), {new Date(receipt.signed_at).toLocaleString()}. {receipt.review_note}</p>}</details>})}
 <section className="panel"><h2>Supervisor inbox</h2><p className="small">Your account ID (share only with the learner requesting review):</p><code className="account-id">{owner}</code><p>Account identity is authenticated; qualifications are self-declared. This is a learning sign-off, not institutional certification.</p>
 {receipts.filter(r=>r.assessor_id===owner&&r.status==='pending').map(r=><Review key={r.id} receipt={r}/>)}
 {!receipts.some(r=>r.assessor_id===owner&&r.status==='pending')&&<p>No pending requests on this device. Give your account ID to a learner after observing their work, then reconnect to receive the request.</p>}
 </section></>}
 <p role="status">{message}</p><p className="small muted">Fields follow the supplied manual’s <a href="#/p/bench-v1-ch17">Supervisor sign-off guidance</a>. Levels: observed, assisted, supervised, independent. Reminders are off; no notification permission is requested.</p></article>;
}
function Review({receipt:r}:{receipt:Assessment}){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 return <details className="panel"><summary>{r.snapshot.date} · {r.snapshot.device}</summary><p>Learner account: <code className="account-id">{r.learner_id}</code></p>{spec.fields.map(f=><p key={f.id}><strong>{f.label}: </strong>{r.snapshot[f.id as keyof Competency] as string}</p>)}<p>Level: {r.snapshot.level}. Unresolved safety concern: {r.snapshot.safetyConcern?'Yes':'No'}.</p>
 <form className="engagement-form" onSubmit={async e=>{e.preventDefault();if(!supabase||!navigator.onLine){setMessage('Reconnect to submit the authenticated review.');return;}const data=new FormData(e.currentTarget),owner=getOwner();setBusy(true);try{const {error}=await supabase.rpc('review_bench_assessment',{assessment_id:r.id,decision:data.get('decision'),reviewer_name:data.get('name'),reviewer_qualification:data.get('qualification'),feedback:data.get('feedback'),expected_user:owner});if(error)throw error;setMessage('Review submitted.');await syncNow();}catch{setMessage('Review not submitted. Check your connection, account and database setup.');}finally{setBusy(false);}}}>
 <label>Your name<input name="name" required minLength={2} maxLength={160}/></label><label>Qualification<input name="qualification" required minLength={2} maxLength={160}/></label><label>Review feedback<textarea name="feedback" required maxLength={3000}/></label><label>Decision<select name="decision"><option value="reassessment">Reassessment required</option><option value="confirmed" disabled={r.snapshot.safetyConcern}>Confirm observed level</option></select></label><p>Submit only for work you personally observed. This decision cannot overwrite a prior review.</p><button className="button primary" disabled={busy}>{busy?'Submitting…':'Submit supervisor review'}</button><p role="status">{message}</p></form></details>;
}
