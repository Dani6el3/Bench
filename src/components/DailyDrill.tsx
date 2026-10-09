import { LocalText } from './LocalConfirmation';
import { useState } from 'react';
import { procedures } from '../content';
import { useAccount } from '../lib/auth';
import { getOwner,getState,updateState,useStore } from '../lib/store';
import { dailySelection,drillAnswers } from '../lib/engagement';
import type { EngagementMap } from '../lib/engagement';
import { localDay } from '../lib/streak';
import { nextReview } from '../lib/core';
import { SourceLine } from './ManualContent';
const cards=procedures.flatMap(p=>p.qa.map(q=>({key:`${p.id}:${p.version}:${q.id}`,p,q})));
export function DailyDrill(){
 const account=useAccount(),state=useStore();
 const signed=!!account.identity;
 const [active,setActive]=useState(false),[reveal,setReveal]=useState(false);
 const [day,setDay]=useState(localDay),[sample,setSample]=useState<EngagementMap>({});
 const [sampleUsed,setSampleUsed]=useState(()=>{try{return localStorage.getItem('bench-sample-drill')==='done';}catch{return false;}});
 const [error,setError]=useState('');
 const records=signed?state.engagement:sample;
 const deck=records[`deck:${day}`];
 const keys=deck?.type==='deck'?deck.keys:[];
 const answers=drillAnswers(records,day,keys);
 const current=cards.find(c=>c.key===keys.find(k=>!answers.some(a=>a.card===k)));
 const completed=keys.length===5&&answers.length===5;
 const todayDeck=state.engagement[`deck:${localDay()}`];
 const todayDone=todayDeck?.type==='deck'&&drillAnswers(state.engagement,localDay(),todayDeck.keys).length===5;
 function start(){
  const date=localDay();setDay(date);setReveal(false);setActive(true);
  const existing=(signed?getState().engagement:sample)[`deck:${date}`];
  if(existing?.type==='deck')return;
  const keys=dailySelection(cards,getState().cards,date,Date.now());
  const next={...(signed?getState().engagement:sample),[`deck:${date}`]:{type:'deck' as const,day:date,keys}};
  if(signed)updateState({engagement:next});else setSample(next);
 }
 function grade(grade:'again'|'hard'|'good'){
  if(!current||!reveal)return;
  if(signed&&getOwner()!==account.identity?.id){setError('Account changed. Reopen today’s drill.');return;}
  if(localDay()!==day){setActive(false);setError('A new day has started. Your earlier answers are kept; start today’s drill.');return;}
  const next={...(signed?getState().engagement:sample),[`answer:${day}:${current.key}`]:{type:'answer' as const,day,card:current.key,grade,at:Date.now()}};
  if(signed)updateState({engagement:next,cards:{...getState().cards,[current.key]:nextReview(getState().cards[current.key]?.days||0,grade)},quizCompleted:answers.length===4||state.quizCompleted});
  else {setSample(next);if(answers.length===4){setSampleUsed(true);try{localStorage.setItem('bench-sample-drill','done');}catch{ /* In-memory sample remains available. */ }}}
  setReveal(false);
 }
 return <section className="panel daily-drill"><p className="eyebrow">DAILY BENCH DRILL</p><h2>Five questions. One useful habit.</h2>
 <p>Due and missed questions come first. Recall your answer, reveal it, then rate it honestly.</p>
 {error&&<p role="alert">{error}</p>}
 {!active?<><p>{signed?(todayDone?'Today’s drill is complete. Come back tomorrow or revise a weak spot.':'Build your next streak with five questions from your manuals.'):'Try one sample drill. Sign in to save answers, weak spots and your streak.'}</p><button className="button primary" disabled={!signed&&sampleUsed} onClick={start}>{todayDone?'View today’s summary':signed?'Start / resume daily drill':sampleUsed?'Sample completed':'Try sample drill'}</button>{!signed&&<a className="button secondary" href="#/auth">Sign in to save learning</a>}</>:
 completed?<><h3>Drill complete</h3><p>{answers.filter(a=>a.grade==='good').length} recalled confidently · {answers.filter(a=>a.grade!=='good').length} to revisit.</p><p>{signed?'Your answers and next review dates are saved locally.':'This was a sample; answers are not added to saved progress.'}</p><button className="button secondary" onClick={()=>setActive(false)}>Done</button></>:
 current?<><p>{answers.length+1} of {keys.length} · {current.p.title}</p><h3>{current.q.question}</h3>{!reveal?<button className="button primary" onClick={()=>setReveal(true)}>Reveal answer</button>:<><p><LocalText p={current.p} text={current.q.answer}/></p><SourceLine p={current.p} ids={current.q.sourceIds}/><div className="grade-actions">{(['again','hard','good'] as const).map(g=><button className="button secondary" key={g} onClick={()=>grade(g)}>{g==='again'?'Missed · 10 min':g==='hard'?'Unsure · 1 day':'Recalled'}</button>)}</div></>}<button className="text-link" onClick={()=>setActive(false)}>Pause drill</button></>:
 <p>No questions are available for this deck. Open a manual’s Q&A to keep revising.</p>}
 </section>;
}
