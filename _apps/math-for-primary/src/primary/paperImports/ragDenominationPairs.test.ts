import {describe,expect,it} from 'vitest';
import type {Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragDenominationPairs';

/** Independent solver: reads only the visible context and prompt, then searches counts. */
function solve(q:Pick<Question,'prompt'|'context'>):number{
 const text=(q.context??[]).join(' ');
 const total=Number(/\$(\d+) in all/.exec(text)![1]);
 const ask=Number(/How many \$(\d+) /.exec(q.prompt)![1]);
 let moreVal:number,lessVal:number,k:number;
 const more=/(\d+) more \$(\d+) (?:notes|coins) than \$(\d+)/.exec(text);
 if(more){k=Number(more[1]);moreVal=Number(more[2]);lessVal=Number(more[3]);}
 else{
  const same=/the same number of \$(\d+) (?:notes|coins) and \$(\d+)/.exec(text)!;
  k=0;moreVal=Number(same[1]);lessVal=Number(same[2]);
 }
 const found:number[]=[];
 for(let n=0;n<=1000;n++)if(n*lessVal+(n+k)*moreVal===total)found.push(n);
 expect(found.length).toBe(1);
 const n=found[0];
 return ask===moreVal?n+k:n;
}

describe('ragDenominationPairs',()=>{
 it('declares matching metadata',()=>{
  expect(RAG_PATTERN.level).toBe(3);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId.startsWith('p3-')).toBe(true);
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  expect(RAG_PATTERN.skillIds.every(id=>/^P3\.S\.(MD|AS)\.0\d$/.test(id))).toBe(true);
 });
 it('stored answers match an independent solution from the visible givens',()=>{
  for(let seed=1;seed<=300;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   expect(Number(q.answer)).toBe(solve(q));
   expect(Number.isInteger(Number(q.answer))).toBe(true);
  }
 });
 it('covers all three variants, several denomination pairs and both asked kinds',()=>{
  const kinds=new Set<string>(),pairs=new Set<string>(),asks=new Set<string>();
  for(let seed=1;seed<=120;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),text=(q.context??[]).join(' ');
   kinds.add(/same number/.test(text)?'equal':/more \$/.test(text)?'excess':'?');
   kinds.add(/How many/.test(q.prompt)&&/more \$/.test(text)?(Number(/How many \$(\d+) /.exec(q.prompt)![1])===Number(/more \$(\d+)/.exec(text)![1])?'ask-more':'ask-less'):'equal-ask');
   pairs.add([...text.matchAll(/\$(\d+) (?:notes|coins)/g)].map(m=>m[1]).sort().join('/'));
   asks.add(/How many \$(\d+) /.exec(q.prompt)![1]);
  }
  expect(kinds.has('equal')&&kinds.has('excess')&&kinds.has('ask-more')&&kinds.has('ask-less')).toBe(true);
  expect(pairs.size).toBeGreaterThanOrEqual(3);
  expect(asks.size).toBeGreaterThanOrEqual(2);
 });
 it('keeps divisors to one digit and totals within three digits',()=>{
  for(let seed=1;seed<=200;seed++){
   const q=makeRagQuestion(seed,seed%5),text=(q.context??[]).join(' ');
   const total=Number(/\$(\d+) in all/.exec(text)![1]);
   const values=[...text.matchAll(/\$(\d+) (?:notes|coins)/g)].map(m=>Number(m[1]));
   expect(new Set(values).size).toBe(2);
   expect(values[0]+values[1]).toBeLessThanOrEqual(9);
   expect(total).toBeLessThan(1000);
  }
 });
 it('is deterministic and supplies hint, steps and no picture',()=>{
  for(let seed=1;seed<=30;seed++){
   const a=makeRagQuestion(seed,1),b=makeRagQuestion(seed,1);
   expect(a).toEqual(b);
   expect(a.hint.length).toBeGreaterThan(10);
   expect((a.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   expect(a.workedSteps!.some(s=>(s.equation??'').includes(a.answer))).toBe(true);
   expect(a.picture).toBeUndefined();
   expect(a.key).toContain(`${seed}:1`);
   expect(JSON.stringify(a)).not.toMatch(/Osman|Ahmad/);
  }
 });
 it('changes the numbers between seeds',()=>{
  const totals=new Set<string>();
  for(let seed=1;seed<=60;seed++)totals.add(makeRagQuestion(seed,0).answer);
  expect(totals.size).toBeGreaterThan(10);
 });
});
