import {describe,expect,it} from 'vitest';
import {makeRagQuestion,RAG_PATTERN} from './ragP2NumberBondMissing';

/** Independent solver: reads only the visible bond (part labels, total label). */
function solveVisible(q:ReturnType<typeof makeRagQuestion>):number{
 const pic=q.picture as any;
 expect(pic.type).toBe('paper');
 expect(pic.layout).toBe('bars');
 const labels:string[]=pic.rows[0].parts.map((p:{label:string})=>p.label);
 const total:string=pic.totalLabel;
 const blanks=[...labels,total].filter(v=>v==='?').length;
 expect(blanks).toBe(1);
 if(total==='?')return labels.reduce((s,v)=>s+Number(v),0);
 const known=labels.filter(v=>v!=='?').map(Number);
 expect(known.length).toBe(1);
 return Number(total)-known[0];
}

describe('P2 number bond with a missing entry',()=>{
 it('has valid metadata',()=>{
 expect(RAG_PATTERN.level).toBe(2);
 expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
 expect(RAG_PATTERN.canonicalPatternId).toBe('p2-number-bond-missing-entry');
 expect(RAG_PATTERN.skillIds).toEqual(['P2.S.AS.01']);
 });

 it('answer matches the visible bond across many seeds and indices',()=>{
 for(let seed=1;seed<=150;seed++)for(let index=0;index<6;index++){
  const q=makeRagQuestion(seed,index);
  expect(Number(q.answer)).toBe(solveVisible(q));
  expect(Number.isInteger(Number(q.answer))).toBe(true);
  expect(Number(q.answer)).toBeGreaterThan(10);
  expect(Number(q.answer)).toBeLessThanOrEqual(999);
 }
 });

 it('keeps the whole within three digits and every given positive',()=>{
 for(let seed=1;seed<=100;seed++){
  const q=makeRagQuestion(seed,0),pic=q.picture as any;
  const nums=[...pic.rows[0].parts.map((p:any)=>p.label),pic.totalLabel].filter((v:string)=>v!=='?').map(Number);
  for(const n of nums){expect(n).toBeGreaterThanOrEqual(11);expect(n).toBeLessThanOrEqual(999);}
 }
 });

 it('covers missing whole, first part and second part',()=>{
 const seen=new Set<string>();
 for(let seed=1;seed<=12;seed++){
  const pic=makeRagQuestion(seed,0).picture as any;
  seen.add(pic.totalLabel==='?'?'whole':pic.rows[0].parts[0].label==='?'?'first':'second');
 }
 expect([...seen].sort()).toEqual(['first','second','whole']);
 });

 it('is deterministic, has distinct keys and complete worked steps',()=>{
 expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
 const keys=new Set<string>();
 for(let seed=1;seed<=20;seed++)for(let index=0;index<4;index++){
  const q=makeRagQuestion(seed,index);
  keys.add(q.key);
  expect(q.workedSteps?.length).toBeGreaterThanOrEqual(2);
  expect(q.hint.length).toBeGreaterThan(5);
  expect(q.explanation).toContain(q.answer);
  expect(q.prompt).not.toContain(q.answer);
  expect(JSON.stringify(q)).not.toMatch(/sgexam|Rosyth/i);
 }
 expect(keys.size).toBe(80);
 });

 it('does not simply reproduce the source numbers',()=>{
 for(let seed=1;seed<=100;seed++){
  const pic=makeRagQuestion(seed,0).picture as any;
  const text=JSON.stringify(pic);
  expect(text.includes('"42"')&&text.includes('"219"')).toBe(false);
 }
 });
});
