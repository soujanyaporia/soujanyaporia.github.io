import {describe,expect,it} from 'vitest';
import {structuredResponseCorrect} from './batch6MiddleResponse';
import {RAG_PATTERN,makeRagQuestion} from './ragConstructTriangleArea';
import type {Question} from '../generate';

type Pt=[number,number];
const same=(a:number,b:number)=>Math.abs(a-b)<1e-9;
const points=(text:string)=>{
 const out:Record<string,Pt>={};
 for(const m of text.matchAll(/([A-Z])(?: is )?\((\d+), (\d+)\)/g))out[m[1]]=[Number(m[2]),Number(m[3])];
 return out;
};
const get=(p:Record<string,Pt>,label:string):Pt=>{const v=p[label];if(!v)throw new Error(`Missing point ${label}`);return v;};
const shoelace=(a:Pt,b:Pt,c:Pt)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
const dist2=(a:Pt,b:Pt)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
const dot=(o:Pt,a:Pt,b:Pt)=>(a[0]-o[0])*(b[0]-o[0])+(a[1]-o[1])*(b[1]-o[1]);

/** Solves from the visible context and prompt only, then checks the geometry of the answer. */
function solveAndVerify(q:Question):{kind:string;expected:Pt}{
 const text=[...(q.context??[]),q.prompt].join(' ');
 const p=points(text);
 if(q.prompt.startsWith('Which grid point is R')){
  const P=get(p,'P'),Q=get(p,'Q'),area=Number(/area is (\d+) cm²/.exec(text)?.[1]);
  const base=Q[0]-P[0],height=2*area/base;
  const R:Pt=[(P[0]+Q[0])/2,P[1]+height];
  expect(same(shoelace(P,Q,R),area)).toBe(true);
  expect(same(dist2(P,R),dist2(Q,R))).toBe(true);
  expect(R[1]>P[1]).toBe(true);
  return {kind:'iso',expected:R};
 }
 if(q.prompt.startsWith('Which grid point is X')){
  const A=get(p,'A'),B=get(p,'B'),C=get(p,'C'),corner=/right angle at ([BC])/.exec(text)?.[1];
  const area=shoelace(A,B,C),base=C[0]-B[0],height=2*area/base;
  const vertex=corner==='B'?B:C;
  const X:Pt=[vertex[0],B[1]+height];
  expect(same(shoelace(B,C,X),area)).toBe(true);
  expect(same(dot(vertex,corner==='B'?C:B,X),0)).toBe(true);
  expect(X[1]>B[1]).toBe(true);
  return {kind:'right',expected:X};
 }
 expect(q.prompt.startsWith('Which grid point is D')).toBe(true);
 const A=get(p,'A'),B=get(p,'B'),C=get(p,'C'),k=Number(/area is (\d+) times/.exec(text)?.[1]);
 const length=Math.abs(B[1]-C[1]),distance=B[0]-A[0],areaABC=length*Math.abs(distance)/2;
 const D:Pt=[B[0]+k*distance,(B[1]+C[1])/2];
 expect(same(shoelace(B,C,D),k*areaABC)).toBe(true);
 expect(same(dist2(D,B),dist2(D,C))).toBe(true);
 expect((D[0]-B[0])*(A[0]-B[0])<0).toBe(true);
 return {kind:'scaled',expected:D};
}

describe('construct a triangle with a specified area',()=>{
 it('has valid pattern metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-construct-triangle-target-area');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P5\.S\.(AREA|SHAPE)\.\d\d$/);
 });

 it('accepts the independently solved corner and rejects wrong responses across many seeds',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   const {kind,expected}=solveAndVerify(q);
   kinds.add(kind);
   expect(Number.isInteger(expected[0])&&Number.isInteger(expected[1])).toBe(true);
   expect(expected[0]>=0&&expected[0]<=20&&expected[1]>=0&&expected[1]<=14).toBe(true);
   const stored=JSON.parse(q.answer) as string[];
   expect(same(Number(stored[0]),expected[0])&&same(Number(stored[1]),expected[1])).toBe(true);
   const spec=q.structuredResponse;
   expect(spec).toBeDefined();
   if(!spec)continue;
   const reply=(x:number,y:number)=>JSON.stringify([String(x),String(y)]);
   expect(structuredResponseCorrect(spec,q.answer,reply(expected[0],expected[1]))).toBe(true);
   expect(structuredResponseCorrect(spec,q.answer,reply(expected[0]+1,expected[1]))).toBe(false);
   expect(structuredResponseCorrect(spec,q.answer,reply(expected[0],expected[1]+1))).toBe(false);
   if(expected[0]!==expected[1])expect(structuredResponseCorrect(spec,q.answer,reply(expected[1],expected[0]))).toBe(false);
   expect(structuredResponseCorrect(spec,q.answer,`${expected[0]},${expected[1]}`)).toBe(false);
   expect(q.prompt+q.context?.join(' ')).not.toContain(`(${expected[0]}, ${expected[1]})`);
  }
  expect([...kinds].sort()).toEqual(['iso','right','scaled']);
 });

 it('is deterministic and varied',()=>{
  expect(makeRagQuestion(11,2)).toEqual(makeRagQuestion(11,2));
  const seen=new Set<string>();
  for(let seed=1;seed<=60;seed++){const q=makeRagQuestion(seed,0);seen.add(JSON.stringify([q.context,q.prompt]));}
  expect(seen.size).toBeGreaterThanOrEqual(40);
 });

 it('cycles all three variants over consecutive indexes and gives worked steps',()=>{
  const kinds=new Set<string>();
  for(let index=0;index<3;index++){
   const q=makeRagQuestion(7,index);
   kinds.add(solveAndVerify(q).kind);
   expect(q.hint.length).toBeGreaterThan(10);
   expect((q.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   for(const step of q.workedSteps??[])expect(step.text.length).toBeGreaterThan(5);
   expect(q.explanation.length).toBeGreaterThan(20);
  }
  expect(kinds.size).toBe(3);
 });
});
