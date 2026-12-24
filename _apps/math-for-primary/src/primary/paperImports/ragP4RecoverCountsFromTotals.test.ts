import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP4RecoverCountsFromTotals';

type Fig={columns:string[];rows:{label:string;values:(number|null)[]}[]};
const figure=(q:{picture?:unknown}):Fig=>q.picture as Fig;

/** Solves from the visible table and prompt only; it never reads q.answer. */
function solve(q:{prompt:string;picture?:unknown}):number{
 const {columns,rows}=figure(q),prompt=q.prompt.toLowerCase();
 if(columns.join('|')==='Girls|Boys'){
  const total=rows.find(r=>r.label==='Total')!,body=rows.filter(r=>r!==total);
  const target=body.find(r=>prompt.includes(r.label.toLowerCase()))!;
  const others=body.filter(r=>r!==target);
  return columns.reduce((s,_,c)=>s+total.values[c]!-others.reduce((x,r)=>x+r.values[c]!,0),0);
 }
 if(columns[columns.length-1]==='Total'){
  const phrases:[string,string][]=[['No pet','do not have a pet'],['Has a pet','have a pet'],['By bus','by bus'],['On foot','walk to school']];
  const column=phrases.find(([name,phrase])=>columns.includes(name)&&prompt.includes(phrase))![0],c=columns.indexOf(column),other=1-c;
  return rows.reduce((s,r)=>s+(r.values[c]!==null?r.values[c]!:r.values[2]!-r.values[other]!),0);
 }
 expect(columns).toEqual(['In the class','Present']);
 return rows.reduce((s,r)=>s+(r.values[0]!-r.values[1]!),0);
}

describe('ragP4RecoverCountsFromTotals',()=>{
 it('exports matching pattern metadata',()=>{
  expect(RAG_PATTERN.level).toBe(4);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p4-recover-counts-from-totals-table');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });

 it('matches an independent solution from the visible table across many seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   expect(Number.isInteger(Number(q.answer))).toBe(true);
   expect(Number(q.answer)).toBeGreaterThan(0);
   expect(Number(q.answer)).toBe(solve(q));
   expect(q.unit).toBe('pupils');
  }
 });

 it('uses all three variants and is deterministic',()=>{
  const kinds=new Set<string>();
  for(let index=0;index<6;index++){
   const q=makeRagQuestion(7,index);
   kinds.add(figure(q).columns.join('|'));
   expect(makeRagQuestion(7,index)).toEqual(q);
  }
  expect(kinds.size).toBe(3);
 });

 it('hides exactly the cells the pupil must recover',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),{columns,rows}=figure(q);
   if(columns.join('|')==='Girls|Boys'){
    const hidden=rows.filter(r=>r.values.every(v=>v===null));
    expect(hidden).toHaveLength(1);
    expect(rows.filter(r=>r.label==='Total')).toHaveLength(1);
    expect(rows.find(r=>r.label==='Total')!.values.every(v=>typeof v==='number')).toBe(true);
   }else if(columns[columns.length-1]==='Total'){
    for(const r of rows){
     expect(r.values.slice(0,2).filter(v=>v===null)).toHaveLength(1);
     expect(typeof r.values[2]).toBe('number');
    }
   }else{
    for(const r of rows)expect(r.values[0]!).toBeGreaterThan(r.values[1]!);
   }
  }
 });

 it('provides hint, explanation, worked steps and a unique key per question',()=>{
  const keys=new Set<string>();
  for(let index=0;index<12;index++){
   const q=makeRagQuestion(3,index);
   keys.add(q.key);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation).toContain(q.answer);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps!.at(-1)!.equation).toContain(`= ${q.answer}`);
   expect(q.choices).toBeUndefined();
  }
  expect(keys.size).toBe(12);
 });
});
