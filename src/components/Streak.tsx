import { useEffect, useState } from 'react';
import { Flame, Check } from 'lucide-react';
import { useAccount } from '../lib/auth';
import { useStore, recordDailyVisit } from '../lib/store';
import { localDay, streakStats } from '../lib/streak';

export function useDailyVisit() {
  const {identity} = useAccount();
  useEffect(()=>{
    if(!identity) return;
    const visit=()=>{if(document.visibilityState==='visible') recordDailyVisit(identity.id);};
    visit();
    window.addEventListener('focus',visit);
    document.addEventListener('visibilitychange',visit);
    const timer=window.setInterval(visit,30000);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',visit);document.removeEventListener('visibilitychange',visit);};
  },[identity?.id]);
}
export function Streak({detail=false}:{detail?:boolean}) {
  const {identity}=useAccount();
  const state=useStore();
  const [today,setToday]=useState(localDay);
  useEffect(()=>{const timer=setInterval(()=>setToday(localDay()),30000);return ()=>clearInterval(timer);},[]);
  if(!identity) return null;
  const stats=streakStats(state.streakDays,today);
  return <section className="streak-card" aria-label="Daily visit streak">
    <Flame size={26} strokeWidth={1.7} aria-hidden="true"/>
    <div className="grow"><strong>{stats.current}-day streak</strong>
    <p>{stats.today?'You showed up today. See you tomorrow.':'Open bench. today to keep it going.'}</p>
    {detail && <p>Best: {stats.longest} {stats.longest===1?'day':'days'} · {stats.total} days visited<br/>One visit per local calendar day. Missing a whole day starts a new streak. Offline visits count; history starts with this update.</p>}</div>
    {stats.today && <span className="streak-today"><Check size={16} aria-hidden="true"/> Today</span>}
  </section>;
}
