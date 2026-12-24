import {ownLesson} from './own';
import {describe,it,expect} from 'vitest';
import {LESSONS,lessonById} from './catalog';
import {nextStageLabel,nextUnansweredQuestion} from './flow';
import {PLAN} from './build/plan';
import {visualGuide} from './build/guides';
import {measureSpec} from './build/families/measure';
import {Rng} from '../engine/random';

describe('Connected teaching sequence',()=>{
 it('routes back to unanswered questions after jumping ahead or revisiting an answer',()=>{
  const keys=['first','second','third'];
  expect(nextUnansweredQuestion(keys,{'4:third':{}},4,2)).toBe(0);
  expect(nextUnansweredQuestion(keys,{'4:first':{},'4:second':{}},4,0)).toBe(2);
  expect(nextUnansweredQuestion(keys,{'4:first':{},'4:third':{}},4,2)).toBe(1);
  expect(nextUnansweredQuestion(keys,{'4:first':{},'4:second':{},'4:third':{}},4,2)).toBeNull();
  expect(nextUnansweredQuestion(['only'],{},4,0)).toBeNull();
 });
 it('introduces the actual visual example instead of an unrelated calculation',()=>{
  const l=lessonById('p1s-as-07')!;
  const hook=l.stages.find(s=>s.kind==='notice')!,explain=l.stages.find(s=>s.kind==='explain')!,worked=l.stages.find(s=>s.kind==='worked')!;
  expect(hook.kind).toBe('notice');expect(explain.kind).toBe('explain');expect(worked.kind).toBe('worked');
  if(hook.kind!=='notice'||explain.kind!=='explain'||worked.kind!=='worked')return;
  expect(explain.example).toBe(hook.text);expect(explain.frames![0].tool).toBeDefined();
  expect(worked.problem).not.toBe(hook.text);expect(worked.flow!.transition).toContain('changing the example');
  expect(worked.steps.some(s=>s.ask)).toBe(true);
 });

 it('teaches going through 10, and its sums are true',()=>{
  const own=ownLesson('p1s-as-07')!,words=[...own.guide!.frames,...own.together!.steps];
  expect(words.map(f=>f.text).join(' ')).toMatch(/\b10\b|ten/);
  for(const f of words)for(const m of (f.math??'').matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g))expect(m[2]==='+'?+m[1]+ +m[3]:+m[1]-+m[3],f.math).toBe(+m[4]);
 });

 it('provides a purpose and a descriptive next action throughout every Learn lesson',()=>{
  for(const l of LESSONS){
   expect(l.revision,l.id).toMatch(/^(connected-flow-2026-09-12|depth-2026-09-12-v1|catalogue-depth-2026-09-12-v1|catalogue-depth-2026-09-18-v2|catalogue-depth-2026-09-19-v3|catalogue-depth-2026-09-19-v4|depth-2026-09-19-v4|catalogue-depth-2026-09-19-v5|depth-2026-09-19-v5|catalogue-depth-2026-09-19-v6|depth-2026-09-19-v6|catalogue-depth-2026-11-04-child-sequence-v1|catalogue-depth-written-columns-2026-11-04-v1|catalogue-depth-2026-11-05-p4-(parts|transfer)-v1)(\+q-2026-11-04-visual2)?(\+(names|scope)-2026-11-04)?\+arc-2026-12$/);
   for(const [i,s] of l.stages.entries()){
    expect(s.flow?.transition.length,`${l.id}:${i}`).toBeGreaterThan(25);
    expect(s.flow?.label.length,`${l.id}:${i}`).toBeGreaterThan(5);
    expect(nextStageLabel(l.stages[i+1])).not.toBe('Next →');
    if(s.kind==='explain'&&s.frames)expect(s.example?.length,l.id).toBeGreaterThan(10);
   }
  }
 });

 it('keeps prerequisite booster pictures on the same values',()=>{
  for(const l of LESSONS.filter(l=>l.mission)){
   const s=l.stages.find(s=>s.kind==='readiness')!;
   if(s.kind!=='readiness')continue;
   expect(s.booster.filter(b=>b.tool).every(b=>JSON.stringify(b.tool)===JSON.stringify(s.items[0].tool)),l.id).toBe(true);
  }
 });

 it('keeps seconds questions, pictures and reasoning about minutes and seconds',()=>{
  const p=PLAN.find(p=>p.id==='p3s-time-01')!;
  const g=visualGuide(p);
  const said=g.setup+g.frames.map(f=>f.text+(f.math??'')).join(' ');
  expect(said).toMatch(/\bs\b|seconds/);expect(said).toContain('60');expect(said).not.toMatch(/\bhour/);
  for(let seed=0;seed<20;seed++){
   const e=measureSpec(p).example(new Rng(seed),0);
   expect(e.why).toContain('60 seconds');expect(e.why).not.toContain('hour');
   expect(e.tool.kind).toBe('table');
   if(e.tool.kind==='table'){
    const [m,s]=e.tool.rows[0].map(Number);
    expect(Number(e.answer)).toBe(m*60+s);
   }
  }
 });

 it('uses topic-specific pictures instead of neighbouring syllabus topics',()=>{
  const guide=(id:string)=>visualGuide(PLAN.find(p=>p.id===id)!);
  expect(guide('p6s-ratio-01').frames.some(f=>f.tool?.kind==='ratio'&&f.tool.names.length===3)).toBe(true);
  expect(guide('p4s-dec-01').frames.some(f=>f.tool?.kind==='place'&&f.tool.digits.length===3)).toBe(true);
  for(const p of PLAN.filter(p=>p.code==='GRAPH'&&/table/.test(p.objective)))expect(visualGuide(p).frames[0].tool?.kind,p.id).toBe('table');
  for(const p of PLAN.filter(p=>p.code==='FACT'&&/multiple/.test(p.objective)))expect(visualGuide(p).frames[0].tool?.kind,p.id).toBe('line');
 });
});
