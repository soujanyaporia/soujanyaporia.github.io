import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP6EquilateralAuxiliary';
import type {Question} from '../generate';

type V=[number,number];
const rot=([x,y]:V,deg:number):V=>{const t=deg*Math.PI/180;return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];};
const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1]];
const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1]];
const dist=(a:V,b:V)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function angleAt(P:Record<string,V>,a:string,b:string,c:string){
 const u=sub(P[a],P[b]),v=sub(P[c],P[b]);
 return Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))*180/Math.PI;
}

/** Rebuilds the figure from the visible words only, then measures the asked angle. */
function solveFromGivens(q:Question):number{
 const text=(q.context??[]).join(' ');
 const x=/is a square/.test(text)?90:Number(/Angle [A-Z]{3} = (\d+)°/.exec(text)![1]);
 const t=/^Find angle ([A-Z])([A-Z])([A-Z])\.$/.exec(q.prompt)!;
 let P:Record<string,V>;
 if(/on a straight line/.test(text)){
  const A:V=[0,0],E:V=[0,-1],G=rot(E,x),B=rot(E,-60),u=sub(E,G);
  P={A,B,E,G,D:add(E,u),C:add(B,[0.8*u[0],0.8*u[1]])};
  expect(dist(P.A,P.B)).toBeCloseTo(dist(P.A,P.E),9);
  expect(dist(P.B,P.E)).toBeCloseTo(dist(P.A,P.E),9);
  expect(dist(P.A,P.G)).toBeCloseTo(dist(P.A,P.E),9);
  const bc=sub(P.C,P.B);
  expect(bc[0]*u[1]-bc[1]*u[0]).toBeCloseTo(0,9);
 }else if(/drawn outside/.test(text)){
  const B:V=[0,0],C:V=[1,0],A=rot(C,x);
  P={A,B,C,D:add(A,C),E:rot(C,-60)};
  expect(dist(P.B,P.E)).toBeCloseTo(dist(P.B,P.C),9);
 }else{
  expect(text).toMatch(/drawn inside/);
  const A:V=[0,0],B:V=[1,0],D=rot(B,x);
  P={A,B,D,C:add(B,D),E:rot(B,60)};
  expect(dist(P.A,P.E)).toBeCloseTo(dist(P.A,P.B),9);
 }
 return angleAt(P,t[1],t[2],t[3]);
}

describe('p6 equilateral auxiliary-angle generator',()=>{
 it('has valid metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.skillIds).toContain('P6.S.SHAPE.01');
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-equilateral-figures-auxiliary-equal-sides');
 });
 it('matches an independent coordinate solution built from the visible givens',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<12;index++){
   const q=makeRagQuestion(seed,index);
   expect(Number(q.answer)).toBeCloseTo(solveFromGivens(q),6);
  }
 });
 it('is deterministic and uses all three variants with varied answers',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
  const texts=new Set<string>(),answers=new Set<string>();
  for(let i=0;i<60;i++){
   const q=makeRagQuestion(5,i);
   texts.add((q.context??[]).find(c=>/drawn outside|drawn inside|straight line/.test(c))?.slice(0,30)??'');
   answers.add(q.answer);
  }
  expect(texts.size).toBe(3);
  expect(answers.size).toBeGreaterThan(8);
 });
 it('gives an integer degree answer, unit, hint, worked steps and a final equation that states the answer',()=>{
  for(let i=0;i<60;i++){
   const q=makeRagQuestion(11,i),n=Number(q.answer);
   expect(Number.isInteger(n)).toBe(true);
   expect(n).toBeGreaterThan(0);
   expect(n).toBeLessThan(180);
   expect(q.unit).toBe('°');
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps![q.workedSteps!.length-1].equation).toMatch(new RegExp(`= ${n}°$`));
  }
 });
 it('states the rhombus angle whenever the shape is not a square, and labels every vertex in the figure',()=>{
  for(let i=0;i<60;i++){
   const q=makeRagQuestion(3,i),text=(q.context??[]).join(' ');
   expect(/is a square|is a rhombus\. Angle [A-Z]{3} = \d+°/.test(text)).toBe(true);
   const marks=(q.picture as unknown as {marks:{kind:string;text?:string}[]}).marks;
   const names=marks.filter(m=>m.kind==='text').map(m=>m.text);
   for(const letter of new Set(q.prompt.replace('Find angle ','').replace('.','')))expect(names).toContain(letter);
  }
 });
});
