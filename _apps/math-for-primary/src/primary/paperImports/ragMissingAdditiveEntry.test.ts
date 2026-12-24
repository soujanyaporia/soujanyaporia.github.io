import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragMissingAdditiveEntry';

/** Independent solver: reads only the visible display text. */
function solveVisible(display:string):{answer:string;kind:'relation'|'digit'}{
 let m=/^(\d+) − (\d+) = □ \+ (\d+)$/.exec(display);
 if(m)return {kind:'relation',answer:String(Number(m[1])-Number(m[2])-Number(m[3]))};
 m=/^□ \+ (\d+) = (\d+) − (\d+)$/.exec(display);
 if(m)return {kind:'relation',answer:String(Number(m[2])-Number(m[3])-Number(m[1]))};
 m=/^(\d+) \+ ([\d□]{3}) = (\d+)$/.exec(display);
 if(m){
  const full=String(Number(m[3])-Number(m[1])),shown=m[2],at=shown.indexOf('□');
  expect(shown.split('□').length).toBe(2);
  expect(full).toHaveLength(3);
  for(let i=0;i<3;i++)if(i!==at)expect(shown[i]).toBe(full[i]);
  return {kind:'digit',answer:full[at]};
 }
 throw new Error(`Unrecognised display: ${display}`);
}

describe('p3 missing entry in an additive equation',()=>{
 it('declares valid metadata',()=>{
  expect(RAG_PATTERN.canonicalPatternId).toBe('p3-missing-entry-additive-equation');
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(3);
  expect(RAG_PATTERN.skillIds).toEqual(['P3.S.AS.01']);
 });
 it('matches an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=150;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.display).toBeTruthy();
   const solved=solveVisible(q.display!);
   expect(q.answer).toBe(solved.answer);
   expect(q.answer).toMatch(/^\d+$/);
   if(solved.kind==='digit')expect(q.answer).toHaveLength(1);
  }
 });
 it('uses both variants and stays within four-digit bounds',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=100;seed++){
   const q=makeRagQuestion(seed,0);
   const solved=solveVisible(q.display!);
   kinds.add(solved.kind);
   const numbers=(q.display!.match(/\d+/g)??[]).map(Number);
   for(const n of numbers)expect(n).toBeLessThan(10000);
   if(solved.kind==='relation')expect(Number(q.answer)).toBeGreaterThanOrEqual(1000);
  }
  expect([...kinds].sort()).toEqual(['digit','relation']);
 });
 it('is deterministic and varies with the seed',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const displays=new Set(Array.from({length:60},(_,i)=>makeRagQuestion(i+1,0).display));
  expect(displays.size).toBeGreaterThan(50);
 });
 it('has arithmetically true worked steps, a hint and an explanation',()=>{
  for(let seed=1;seed<=100;seed++){
   const q=makeRagQuestion(seed,1);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   for(const step of q.workedSteps!){
    const m=step.equation&&/^(\d+) ([−+]) (\d+) = (\d+)$/.exec(step.equation);
    if(m){const a=Number(m[1]),b=Number(m[3]);expect(m[2]==='+'?a+b:a-b).toBe(Number(m[4]));}
   }
  }
 });
 it('does not reproduce the source questions',()=>{
  for(let seed=1;seed<=200;seed++){
   const d=makeRagQuestion(seed,0).display;
   expect(d).not.toBe('8030 − 340 = □ + 470');
   expect(d).not.toBe('4356 + □87 = 5043');
  }
 });
});
