import { useState } from 'react';
import { procedures } from '../content';
import { benches } from '../content/catalogue';
import { useStore } from '../lib/store';
import { Icon } from './UI';
export function BenchProgress({benchId,compact=false}:{benchId:string;compact?:boolean}){
 const state=useStore(),all=procedures.filter(p=>p.benchId===benchId);
 const done=all.filter(p=>state.reviewed[p.id]===p.version).length;
 const percent=all.length?Math.round(done/all.length*100):0;
 return <span className={`bench-progress${compact?' compact':''}`}><span className="bench-progress-ring"><svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" opacity=".16" strokeWidth="3"/><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray={`${percent} 100`} strokeLinecap={percent?'round':'butt'} transform="rotate(-90 24 24)"/></svg><span className="mono">{percent}<small>%</small></span></span>{!compact&&<span>{done} of {all.length} reviewed</span>}</span>;
}
export function BenchProgressList(){
 const state=useStore(),[expanded,setExpanded]=useState(false);
 const recent=procedures.find(p=>p.id===state.last?.id)?.benchId;
 const count=(id:string)=>procedures.filter(p=>p.benchId===id&&state.reviewed[p.id]===p.version).length;
 const ranked=[...benches].sort((a,b)=>Number(b.id===state.pinned)-Number(a.id===state.pinned)||Number(b.id===recent)-Number(a.id===recent)||count(b.id)-count(a.id));
 const visible=expanded?ranked:ranked.slice(0,3);
 return <section className="bench-progress-section" aria-labelledby="bench-progress-title"><div className="bench-progress-heading"><div><p className="eyebrow">YOUR LEARNING</p><h2 id="bench-progress-title">Bench progress</h2></div><button className="text-link" aria-expanded={expanded} aria-controls="bench-progress-cards" onClick={()=>setExpanded(!expanded)}>{expanded?'Show less':'View all progress'}<Icon name="chevron" size={16}/></button></div><div className="bench-progress-list" id="bench-progress-cards">{visible.map(b=>{const all=procedures.filter(p=>p.benchId===b.id).length;return <a className={`bench-progress-card ${b.department.accent}`} key={b.id} href={`#/bench/${b.id}`}><div className="bench-progress-copy"><span className="bench-progress-kicker">{state.pinned===b.id?'Pinned bench':recent===b.id?'Recently opened':b.department.short}</span><h3>{b.name}</h3><p>{count(b.id)} of {all} manuals reviewed</p></div><BenchProgress benchId={b.id} compact/></a>;})}</div><p className="bench-progress-caption">Based on manuals you mark reviewed. Competency is recorded separately.</p></section>;
}
