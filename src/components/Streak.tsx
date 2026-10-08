import { useEffect, useState } from 'react';
import { Flame, Check, BookOpen } from 'lucide-react';
import { useAccount } from '../lib/auth';
import { useStore, recordDailyVisit } from '../lib/store';
import { localDay, streakStats } from '../lib/streak';
import { drillStreak } from '../lib/engagement';

// Mounted once at app level, so visits count on any screen, including offline.
export function useDailyVisit() {
  const {identity}=useAccount();
  useEffect(()=>{
    if(!identity)return;
    const record=()=>{if(!document.hidden)recordDailyVisit(identity.id);};
    record();
    const timer=setInterval(record,30000);
    window.addEventListener('focus',record);
    document.addEventListener('visibilitychange',record);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',record);document.removeEventListener('visibilitychange',record);};
  },[identity?.id]);
}
export function Streak({detail=false}:{detail?:boolean}) {
  const {identity}=useAccount();
  const state=useStore();
  const [today,setToday]=useState(localDay);
  useEffect(()=>{const refresh=()=>setToday(localDay());const timer=setInterval(refresh,30000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[]);
  if(!identity)return null;
  const daily=streakStats(state.streakDays,today),drill=drillStreak(state.engagement,today);
  return <div className="streak-pair">
    <section className="streak-card" aria-label="Daily sign-in streak">
      <div className="streak-label"><Flame size={20} aria-hidden="true"/><h2>Daily streak</h2></div>
      <strong className="streak-count">{daily.current}<span>{daily.current===1?'day':'days'}</span></strong>
      <p>{daily.today?'Checked in today':'Open bench. each day'}</p>
      {daily.today&&<span className="streak-today"><Check size={16} aria-hidden="true"/> Today</span>}
      {detail&&<p>Best: {daily.longest} days · {daily.total} visit days. Consecutive daily visits; no freeze.</p>}
    </section>
    <section className="streak-card" aria-label="Daily drill streak">
      <div className="streak-label"><BookOpen size={20} aria-hidden="true"/><h2>Drill streak</h2></div>
      <strong className="streak-count">{drill.current}<span>{drill.current===1?'day':'days'}</span></strong>
      <p>{drill.today?'Five questions completed':'Complete all five questions'}</p>
      {drill.today?<span className="streak-today"><Check size={16} aria-hidden="true"/> Today</span>:<a className="text-link" href="#/study">Start daily drill →</a>}
      {detail&&<p>Best: {drill.best} days · {drill.total} drill days. One automatic freeze per Monday–Sunday week; {drill.freezeAvailable?'available':'used'}. Visits and other study activities do not count here.</p>}
    </section>
  </div>;
}
