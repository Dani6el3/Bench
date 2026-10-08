import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailySelection,learningStreak,learningDays,engagementRecord } from './engagement';
import type { EngagementMap } from './engagement';
test('five deterministic daily questions favour missed/due cards',()=>{
 const cards=Array.from({length:12},(_,i)=>({key:`q${i}`}));
 const schedule={q8:{weak:true,due:1},q9:{weak:false,due:1}};
 const deck=dailySelection(cards,schedule,'2026-10-06',100);
 assert.equal(deck.length,5);assert.equal(new Set(deck).size,5);
 assert.deepEqual(deck.slice(0,2),['q8','q9']);assert.deepEqual(deck,dailySelection(cards,schedule,'2026-10-06',100));
});
test('incomplete drills earn no learning streak and complete drills do',()=>{
 const r:EngagementMap={deck:{type:'deck',day:'2026-10-06',keys:['a','b','c','d','e']}};
 for(const card of ['a','b','c','d'])r[`answer:2026-10-06:${card}`]={type:'answer',day:'2026-10-06',card,grade:'again',at:1};
 assert.deepEqual(learningDays(r),{});
 r['answer:2026-10-06:e']={type:'answer',day:'2026-10-06',card:'e',grade:'good',at:1};
 assert.equal(learningStreak(r,'2026-10-06').current,1);
});
test('one nonstacking freeze per Monday–Sunday week; visits alone earn nothing',()=>{
 const r:EngagementMap={};const add=(day:string)=>r[day]={type:'learning',day,activity:'review'};
 assert.equal(learningStreak(r,'2026-10-06').current,0);
 add('2026-10-05');add('2026-10-07');
 assert.equal(learningStreak(r,'2026-10-07').current,3);
 assert.equal(learningStreak(r,'2026-10-07').freezeAvailable,false);
 add('2026-10-09');assert.equal(learningStreak(r,'2026-10-09').current,1);
 add('2026-10-11');add('2026-10-13');assert.equal(learningStreak(r,'2026-10-13').current,3);
 assert.equal(learningStreak(r,'2026-10-20').current,0);
 assert.equal(learningStreak(r,'2026-10-13').total,5);
});
test('photo metadata rejects non-image content and arbitrary paths',()=>{
 assert.equal(engagementRecord.safeParse({type:'photo',id:'../other-owner',mime:'text/html'}).success,false);
});

import { competencySchema } from './competency-model';
import { buildLogbook } from './learning-export';
const observation={type:'competency' as const,id:'123e4567-e89b-42d3-a456-426614174000',bench:'collection',procedure:'venipuncture',version:'1',date:'2026-10-07',level:'supervised' as const,device:'Training simulator',setting:'Simulation',observations:'Learner completed identification and safe disposal.',failures:'None',feedback:'Continue supervised practice',nextAction:'Repeat with assessor',authorisation:'Supervised training only',safetyConcern:false,assessor:'',createdAt:1};
test('competency records reject invalid dates, levels, reviewer IDs and missing observations',()=>{
 assert.equal(competencySchema.safeParse(observation).success,true);
 for(const patch of [{date:'2026-02-30'},{level:'certified'},{assessor:'another-user'},{observations:''}])assert.equal(competencySchema.safeParse({...observation,...patch}).success,false);
 assert.equal(engagementRecord.safeParse({type:'deck',day:'2026-10-07',keys:['a','a']}).success,false);
});
test('PDF paginates long observations and uses immutable reviewed evidence',async()=>{
 const snapshot={...observation,observations:'ORIGINAL EVIDENCE '+('Long training observation. '.repeat(500))};
 const pdf=await buildLogbook('Test learner','collection',[{...observation,observations:'ALTERED EVIDENCE'}],[{id:observation.id,learner_id:'123e4567-e89b-42d3-a456-426614174001',assessor_id:'123e4567-e89b-42d3-a456-426614174002',snapshot,status:'confirmed',assessor_name:'Test assessor',qualification:'MLS',review_note:'Demonstrated in simulation',signed_at:'2026-10-07T12:00:00Z'}]);
 const text=pdf.output();assert.ok(pdf.getNumberOfPages()>1);assert.ok(text.includes('ORIGINAL EVIDENCE'));assert.ok(!text.includes('ALTERED EVIDENCE'));assert.ok(text.includes('Test assessor'));
});

import { drillStreak } from './engagement';
import { streakStats } from './streak';
test('attendance and completed drill streaks are independent and preserve daily history',()=>{
 const r:EngagementMap={review:{type:'learning',day:'2026-10-08',activity:'review'},deck:{type:'deck',day:'2026-10-08',keys:['a','b','c','d','e']}};
 const visits={'2026-10-06':true,'2026-10-07':true,'2026-10-08':true};
 assert.equal(streakStats(visits,'2026-10-08').current,3);
 assert.equal(drillStreak(r,'2026-10-08').current,0);
 for(const card of ['a','b','c','d'])r[`answer:2026-10-08:${card}`]={type:'answer',day:'2026-10-08',card,grade:'good',at:1};
 assert.equal(drillStreak(r,'2026-10-08').today,false);
 r['answer:2026-10-08:e']={type:'answer',day:'2026-10-08',card:'e',grade:'again',at:1};
 assert.equal(drillStreak(r,'2026-10-08').current,1);
 assert.equal(streakStats(visits,'2026-10-08').current,3);
});
