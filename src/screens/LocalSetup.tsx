import { useEffect, useState } from 'react';
import { procedures } from '../content';
import { benches } from '../content/catalogue';
import { fieldsFor, readConfirmation, saveConfirmation, overlayKey } from '../lib/local-fields';
import type { Field } from '../lib/local-fields';
import type { Procedure } from '../content/schema';
import { useStore, storageProblem } from '../lib/store';
import { Personal } from '../components/Personal';
import { LocalProgress } from '../components/LocalConfirmation';
function Entry({p,f,open}:{p:Procedure;f:Field & {id:string};open:boolean}) {
 useStore();
 const r=readConfirmation(p.id,f.id);
 return <details className="manual-section" open={open || undefined}>
 <summary><span>{r.verified&&r.value.trim()?'✓ Confirmed':'○ Not confirmed'} · {f.label}</span></summary>
 <div className="section-body">
 <label className="field">Lab value / SOP revision<textarea value={r.value} onChange={e=>saveConfirmation(p.id,f.id,{value:e.target.value,verified:false,updatedAt:Date.now()})}/></label>
 <label className="confirmation-check"><input type="checkbox" checked={r.verified} disabled={!r.value.trim()} onChange={e=>saveConfirmation(p.id,f.id,{...r,verified:e.target.checked,updatedAt:Date.now()})}/>Verified against local evidence</label>
 <p>{f.evidence}. Editing a value clears its verification.</p>
 <Personal procedureId={overlayKey(p.id,f.id)} evidenceOnly />
 </div></details>;
}
export function LocalSetup({benchId,query}:{benchId:string;query:string}) {
 const params=new URLSearchParams(query);
 const [selected,setSelected]=useState(params.get('procedure')||'');
 useEffect(()=>setSelected(params.get('procedure')||''),[query]);
 const bench=benches.find(b=>b.id===benchId);
 const list=procedures.filter(p=>p.benchId===benchId);
 return <div className="local-setup"><a className="back-link" href={`#/bench/${benchId}`}>← Back to bench</a>
 <h1>Local setup</h1><p>{bench?.name || benchId} · UITH Ilorin</p>
 <p>Personal lab overlay. Confirmations record your evidence; they do not approve or replace the laboratory SOP. Evidence photos save on this device and sync privately when signed in.</p>
 {storageProblem()&&<p role="alert">Saving unavailable. Check device storage.</p>}
 <label className="field">Procedure<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">All procedures</option>{list.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
 {list.filter(p=>!selected||p.id===selected).map(p=><section key={p.id}><h2>{p.title}</h2><LocalProgress p={p}/>{fieldsFor(p).length===0&&<p>No applicable local fields listed for this chapter.</p>}{fieldsFor(p).map(f=><Entry key={f.id} p={p} f={f} open={params.get('field')===f.id&&selected===p.id}/>)}</section>)}
 </div>;
}
