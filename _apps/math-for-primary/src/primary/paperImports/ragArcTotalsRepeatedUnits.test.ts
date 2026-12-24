import {describe,expect,it} from 'vitest';
import type {Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragArcTotalsRepeatedUnits';

const textOf=(q:Question)=>[...(q.context??[]),q.prompt].join(' ');
const grab=(s:string,re:RegExp):string[]=>{
 const m=re.exec(s);
 if(!m)throw new Error(`Missing ${re}`);
 return m.slice(1);
};
const piOf=(s:string)=>/π = 22\/7/.test(s)?22/7:3.14;

/** Solves from the visible wording only. */
function solve(q:Question):{kind:string;value:number}{
 const s=textOf(q),pi=piOf(s);
 if(/four-pointed star/.test(s)){
  const rad=/radius (\d+) cm/.test(s)?Number(grab(s,/radius (\d+) cm/)[0]):Number(grab(s,/diameter (\d+) cm/)[0])/2;
  return {kind:'star',value:pi*2*rad};
 }
 if(/semicircles and/.test(s)){
  const [a,b]=grab(s,/(\d+) semicircles and (\d+) quarter-circles/).map(Number),[rad]=grab(s,/radius (\d+) cm/).map(Number);
  return {kind:'counts',value:pi*rad*(a+b/2)};
 }
 if(/two identical arches/.test(s)){
  const [W]=grab(s,/outer semicircle that is (\d+) cm wide/).map(Number),[t]=grab(s,/band between them is (\d+) cm wide/).map(Number),[j]=grab(s,/joins them with one straight piece of wire (\d+) cm long/).map(Number);
  const R=W/2,rr=R-t;
  return {kind:'arches',value:2*(pi*R+pi*rr+2*t)+j};
 }
 if(/two rows of circles/.test(s)){
  const [n]=grab(s,/Each row has (\d+) identical big circles/).map(Number),[L]=grab(s,/straight line (\d+) cm long/).map(Number),[m]=grab(s,/(\d+) identical small circles/).map(Number);
  const D=L/n,small=D/m;
  return {kind:'rows',value:pi*(2*n*D+2*m*small)};
 }
 throw new Error('Unknown variant');
}

describe('p6 arc totals and repeated circular units',()=>{
 it('exports matching metadata',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-arc-totals-repeated-circular-units');
  expect(RAG_PATTERN.skillIds).toContain('P6.S.CIRCLE.03');
 });

 it('matches an independent solution from the visible givens across seeds and indices',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=30;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index),solved=solve(q);
   kinds.add(solved.kind);
   expect(Number(q.answer)).toBeCloseTo(solved.value,2);
   expect(q.unit).toBe('cm');
   expect(q.workedSteps?.length).toBeGreaterThan(1);
   expect(q.hint.length).toBeGreaterThan(10);
  }
  expect([...kinds].sort()).toEqual(['arches','counts','rows','star']);
 });

 it('is deterministic for the same seed and index',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
 });

 it('uses a whole-number big diameter in the two-row variant and ignores the small-circle count',()=>{
  for(let seed=1;seed<=40;seed++){
   const q=makeRagQuestion(seed,(4-(seed%4))%4);
   const s=textOf(q);
   if(!/two rows of circles/.test(s))continue;
   const [n]=grab(s,/Each row has (\d+) identical big circles/).map(Number),[L]=grab(s,/straight line (\d+) cm long/).map(Number);
   expect(L%n).toBe(0);
   expect(Number.isInteger(Number(q.answer))).toBe(true);
  }
 });

 it('keeps the arch inner radius positive and draws a figure for diagram variants',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),s=textOf(q);
   if(/two identical arches/.test(s)){
    const W=Number(grab(s,/outer semicircle that is (\d+) cm wide/)[0]),t=Number(grab(s,/band between them is (\d+) cm wide/)[0]);
    expect(W/2-t).toBeGreaterThan(0);
    expect(q.picture).toBeDefined();
   }
   if(/two rows of circles/.test(s)||/four-pointed star/.test(s))expect(q.picture).toBeDefined();
  }
 });

 it('does not copy source names or wording',()=>{
  for(let index=0;index<8;index++){
   const s=JSON.stringify(makeRagQuestion(3,index));
   expect(s).not.toMatch(/Benson|Benjamin|hoopla|Catholic|Henry Park|sgexam/i);
  }
 });
});
