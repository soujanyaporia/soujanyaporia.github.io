import {HAND_WARMED} from './warm';
import {describe,it,expect} from 'vitest';
import {LESSONS} from './catalog';
import {CHAPTERS,chapterOf} from './arc';
import {VOICE} from './voice';
import {stageItems,stagesFor} from './LessonPlayer';

const order=CHAPTERS.map(c=>c.id);
describe('The lesson arc',()=>{
 it('runs every lesson through the five chapters in order, in at most twelve screens',()=>{
  for(const l of LESSONS){
   const at=stagesFor(l,'learn').map(s=>order.indexOf(chapterOf(s)));
   expect(at,l.id).toEqual([...at].sort((a,b)=>a-b));expect(new Set(at).size,l.id).toBe(5);expect(at.length,l.id).toBeLessThanOrEqual(12);
  }
 });
 it('names every lesson and its big idea, short enough to read at a glance',()=>{
  expect(new Set(LESSONS.map(l=>l.id))).toEqual(new Set(VOICE.keys()));
  for(const l of LESSONS){const v=VOICE.get(l.id)!;expect(l.title).toBe(v.title);expect(v.title.length,l.id).toBeLessThanOrEqual(40);expect(v.idea.split(' ').length,l.id).toBeLessThanOrEqual(24);expect(v.idea,l.id).toMatch(/[.?]$/);}
 });
 it('ends independent practice with stories and keeps every question key distinct',()=>{
  for(const l of LESSONS)for(const [i,s] of stagesFor(l,'learn').entries()){
   const items=stageItems(s,4711,i);expect(new Set(items.map(x=>x.key)).size,`${l.id}:${s.title}`).toBe(items.length);
   if(s.kind==='practice'&&s.mode==='independent'&&s.title==='Now on your own'&&items.length===4)expect(['word','unfamiliar'],l.id).toContain(items.at(-1)!.facet);if(s.kind==='practice'&&s.mode==='independent'&&s.title==='Now on your own')expect(s.stories,l.id).toBeGreaterThan(0);
  }
 },30000);
 it('gives each reason once in a walkthrough, and hand-written warm-ups to lessons that exist',()=>{
  for(const l of LESSONS)for(const s of l.stages)if(s.kind==='explain'&&s.frames){const why=s.frames.flatMap(f=>f.because?[f.because]:[]);expect(why.every((w,i)=>w!==why[i+1]),l.id).toBe(true);}
  for(const id of HAND_WARMED){const l=LESSONS.find(x=>x.id===id);expect(l,id).toBeTruthy();const s=l!.stages[0];expect(s.kind==='readiness'&&s.items[0].key,id).toBe(`warm-${id}`);}
 });
 it('answers a wrong prediction with a pointer, never with the answer itself',()=>{
  for(const l of LESSONS)for(const s of l.stages)if(s.kind==='notice'){const right=s.options.find(o=>o.correct)!;for(const o of s.options)if(!o.correct)expect(o.reply,`${l.id}: ${o.text}`).not.toBe(right.reply);}
 });
});
