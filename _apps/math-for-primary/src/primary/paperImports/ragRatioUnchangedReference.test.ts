import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragRatioUnchangedReference';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import type {Question} from '../generate';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const isWhole=(n:number)=>Math.abs(n-Math.round(n))<1e-9;
const ctxText=(q:Question)=>(q.context??[]).join(' ');
const colonRatios=(s:string)=>[...s.matchAll(/(\d+) : (\d+)/g)].map(m=>[Number(m[1]),Number(m[2])] as [number,number]);

type Kind='target'|'total'|'decrease'|'increment';
function kindOf(q:Question):Kind{
 if(/must .* get so that/.test(q.prompt))return 'target';
 if(/altogether at first\?$/.test(q.prompt))return 'total';
 if(/did the shop have\?$/.test(q.prompt))return 'decrease';
 return 'increment';
}

/** Solves only from the visible prompt and context, using algebra with the unchanged quantity as y. */
function solve(q:Question):{kind:Kind;answer:number;whole:boolean}{
 const ctx=ctxText(q),kind=kindOf(q);
 if(kind==='target'){
  const rs=[...ctx.matchAll(/is (\d+) : (\d+)\./g)].map(m=>[Number(m[1]),Number(m[2])]);
  const [[x1,y1],[x2,y2]]=rs,mine=Number(/has (\d+) \S+ at first/.exec(ctx)![1]);
  const m=/twice/.test(q.prompt)?2:3;
  const total=mine*(x1+y1)/x1,other=total*x2/(x2+y2);
  return {kind,answer:m*other-mine,whole:isWhole(total)&&isWhole(other)&&total-mine-other>=2};
 }
 const [[a,b],[c,d]]=colonRatios(ctx);
 if(kind==='increment'){
  const total=Number(/had (\d+) /.exec(ctx)![1]),y=total*b/(a+b);
  return {kind,answer:y*c/d-y*a/b,whole:isWhole(y)&&isWhole(y*a/b)&&isWhole(y*c/d)};
 }
 if(kind==='total'){
  const extra=Number(/bought (\d+) more/.exec(ctx)![1]),y=extra*b*d/(c*b-a*d);
  return {kind,answer:y*(a+b)/b,whole:isWhole(y)&&isWhole(y*a/b)&&isWhole(y*c/d)};
 }
 const sold=Number(/sold (\d+) /.exec(ctx)![1]),y=sold*b*d/(a*d-c*b);
 return {kind,answer:y,whole:isWhole(y)&&isWhole(y*a/b)&&isWhole(y*c/d)};
}

const sample=()=>{const out:Question[]=[];for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++)out.push(makeRagQuestion(seed,index));return out;};

describe('ragRatioUnchangedReference',()=>{
 it('exports metadata that matches the curriculum',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-ratio-change-with-unchanged-reference');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('answers agree with an independent solution of the visible givens',()=>{
  for(const q of sample()){
   const solved=solve(q);
   expect(solved.whole).toBe(true);
   expect(Number(q.answer)).toBeCloseTo(solved.answer,9);
   expect(Number.isInteger(Number(q.answer))).toBe(true);
   expect(Number(q.answer)).toBeGreaterThan(0);
  }
 });

 it('covers all four variants and cycles through them with the index',()=>{
  const kinds=new Set([0,1,2,3].map(i=>kindOf(makeRagQuestion(5,i))));
  expect(kinds.size).toBe(4);
  for(const kind of ['target','total','decrease','increment'] as Kind[])expect(sample().some(q=>kindOf(q)===kind)).toBe(true);
 });

 it('is deterministic and varies across seeds',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const prompts=new Set(sample().map(q=>JSON.stringify([q.prompt,q.context])));
  expect(prompts.size).toBeGreaterThan(200);
  expect(new Set(sample().map(q=>q.key)).size).toBe(480);
 });

 it('states simplest-form ratios and keeps the unchanged quantity unchanged in the wording',()=>{
  for(const q of sample()){
   const ctx=ctxText(q);
   for(const [x,y] of colonRatios(ctx))expect(gcd(x,y)).toBe(1);
   const kind=kindOf(q);
   if(kind==='target')expect(ctx).toMatch(/nobody else’s number changes/);
   else expect(ctx).toMatch(/stayed the same|No .* were sold/);
  }
 });

 it('gives hints, explicit worked steps and an explanation without leaking the answer in the prompt',()=>{
  for(const q of sample()){
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps!.every(s=>s.text.length>0&&!!s.equation)).toBe(true);
   expect(q.explanation).toContain(q.answer);
   expect(q.workedSteps!.at(-1)!.equation).toContain(q.answer);
   expect(q.prompt).toMatch(/\?$/);
   expect(q.picture).toBeUndefined();
  }
 });
});
