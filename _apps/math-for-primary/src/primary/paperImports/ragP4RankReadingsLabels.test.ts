import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP4RankReadingsLabels';

type Pic={type:string;labels?:string[];values?:number[];scale?:number;cards?:{label:string;value:string}[]};

/** Solves from the visible prompt and picture only. */
function solve(q:ReturnType<typeof makeRagQuestion>):{answer:string;labels:string[];readings:number[]}{
 const pic=q.picture as unknown as Pic;
 let labels:string[],readings:number[];
 if(pic.type==='bars'){labels=pic.labels!;readings=pic.values!;}
 else{labels=pic.cards!.map(c=>c.label);readings=pic.cards!.map(c=>Number(/\d+/.exec(c.value)![0]));}
 const ranked=labels.map((l,i)=>({l,v:readings[i]})).sort((a,b)=>a.v-b.v);
 const second=/second/i.test(q.prompt);
 const least=/least|fewest|shortest/i.test(q.prompt)&&!second;
 expect(second||least).toBe(true);
 return {answer:second?ranked[1].l:ranked[0].l,labels,readings};
}

describe('P4 rank readings and identify labels',()=>{
 it('exports consistent metadata',()=>{
  expect(RAG_PATTERN.level).toBe(4);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p4-rank-readings-identify-labels');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });
 it('matches an independent solution from the visible givens across seeds',()=>{
  const kinds=new Set<string>();
  for(let seed=0;seed<150;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),s=solve(q);
   kinds.add(q.prompt.replace(/ (sold|ribbon).*$/,''));
   expect(q.answer).toBe(s.answer);
   expect(q.choices).toContain(q.answer);
   expect(new Set(q.choices).size).toBe(q.choices!.length);
   expect([...q.choices!].sort()).toEqual([...s.labels].sort());
   expect(new Set(s.readings).size).toBe(s.readings.length);
   expect(q.hint.length).toBeGreaterThan(0);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(2);
   expect(q.explanation.length).toBeGreaterThan(0);
  }
  expect(kinds.size).toBeGreaterThanOrEqual(3);
 });
 it('keeps bar graph readings on the visible scale',()=>{
  let seen=0;
  for(let seed=0;seed<100;seed++){
   const q=makeRagQuestion(seed,0),pic=q.picture as unknown as Pic;
   if(pic.type!=='bars')continue;
   seen++;
   expect([5,10]).toContain(pic.scale);
   for(const v of pic.values!){expect(v%pic.scale!).toBe(0);expect(v).toBeGreaterThan(0);expect(v).toBeLessThanOrEqual(6*pic.scale!);}
   expect(q.context![0]).toContain(`${pic.scale}`);
  }
  expect(seen).toBeGreaterThan(0);
 });
 it('is deterministic and gives unique keys',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const keys=new Set<string>();
  for(let seed=0;seed<20;seed++)for(let index=0;index<5;index++)keys.add(makeRagQuestion(seed,index).key);
  expect(keys.size).toBe(100);
 });
 it('does not reuse the source names or readings',()=>{
  for(let seed=0;seed<60;seed++)for(let index=0;index<3;index++){
   const text=JSON.stringify(makeRagQuestion(seed,index));
   expect(text).not.toMatch(/Ahmad|Gary|Ravinder|Zhi Ming|Bangkok/);
  }
 });
});
