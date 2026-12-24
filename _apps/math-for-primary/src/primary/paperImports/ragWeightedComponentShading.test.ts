import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragWeightedComponentShading';
import {correctAnswer} from '../generate';
import type {Question} from '../generate';

type Fr=[number,number];
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const reduce=([n,d]:Fr):Fr=>{const g=gcd(n,d);return [n/g,d/g];};
const add=(x:Fr,y:Fr):Fr=>reduce([x[0]*y[1]+y[0]*x[1],x[1]*y[1]]);
const show=(x:Fr)=>`${x[0]}/${x[1]}`;

/** Independent solver that reads only the visible context and prompt. */
function solve(q:Question):{answer:string;kind:'tiled'|'ratio'|'two-shapes'}{
 const text=(q.context??[]).join(' ');
 if(/three smaller rectangles/.test(text)){
  const b=Number(/rectangle B has (\d+) times the area of rectangle A/i.exec(text)![1]);
  const c=Number(/rectangle C has (\d+) times the area of rectangle B/i.exec(text)![1]);
  const areas:Record<string,number>={A:1,B:b,C:b*c};
  const pair=/rectangle ([ABC]) and rectangle ([ABC]) together/.exec(q.prompt)!;
  return {answer:show(reduce([areas[pair[1]]+areas[pair[2]],1+b+b*c])),kind:'tiled'};
 }
 if(/ratio \d+ : \d+ : \d+/.test(text)){
  const m=/ratio (\d+) : (\d+) : (\d+)/.exec(text)!;
  const areas:Record<string,number>={square:Number(m[1]),triangle:Number(m[2]),rectangle:Number(m[3])};
  const total=areas.square+areas.triangle+areas.rectangle;
  let shaded:Fr=[0,1];
  for(const s of text.matchAll(/(\d+)\/(\d+) of the (square|triangle|rectangle)/g))shaded=add(shaded,[Number(s[1])*areas[s[3]],Number(s[2])]);
  return {answer:show(reduce([shaded[0],shaded[1]*total])),kind:'ratio'};
 }
 const link=/area of shape P is (\d+)\/(\d+) of the area of shape Q/.exec(text)!;
 const areas:Record<string,number>={P:Number(link[1]),Q:Number(link[2])};
 const s=/(\d+)\/(\d+) of shape ([PQ]) is shaded/.exec(text)!;
 const shaded:Fr=[Number(s[1])*areas[s[3]],Number(s[2])];
 return {answer:show(reduce([shaded[0],shaded[1]*(areas.P+areas.Q)])),kind:'two-shapes'};
}

describe('p6 weighted component shading',()=>{
 it('declares matching metadata',()=>{
  expect(RAG_PATTERN.id).toBe('p6-weighted-component-shading');
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-weighted-component-shading');
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.skillIds).toEqual(['P6.S.RATIO.05','P5.S.FRAC.06']);
 });

 it('matches an independent solution of the visible givens across seeds',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solve(q);
   kinds.add(solved.kind);
   expect(q.answer).toBe(solved.answer);
   const [n,d]=q.answer.split('/').map(Number);
   expect(n).toBeGreaterThan(0);
   expect(n).toBeLessThan(d);
   expect(gcd(n,d)).toBe(1);
   expect(q.requireSimplified).toBe(true);
   expect(q.prompt).toContain('simplest form');
   expect(q.picture).toBeUndefined();
  }
  expect(kinds).toEqual(new Set(['tiled','ratio','two-shapes']));
 });

 it('uses distinct numbers and keys over a session',()=>{
  const answers=new Set<string>(),keys=new Set<string>(),prompts=new Set<string>();
  for(let index=0;index<30;index++){
   const q=makeRagQuestion(7,index);
   answers.add(q.answer);keys.add(q.key);prompts.add(JSON.stringify([q.context,q.prompt]));
  }
  expect(keys.size).toBe(30);
  expect(answers.size).toBeGreaterThan(8);
  expect(prompts.size).toBeGreaterThan(20);
 });

 it('is deterministic for the same seed and index',()=>{
  expect(makeRagQuestion(11,4)).toEqual(makeRagQuestion(11,4));
 });

 it('accepts the simplified fraction only',()=>{
  for(let seed=1;seed<=20;seed++){
   const q=makeRagQuestion(seed,seed%3);
   const [n,d]=q.answer.split('/').map(Number);
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(correctAnswer(q,`${n*2}/${d*2}`)).toBe(false);
  }
 });

 it('provides hints and worked steps that end with the answer',()=>{
  for(let index=0;index<6;index++){
   const q=makeRagQuestion(3,index);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(4);
   const last=q.workedSteps![q.workedSteps!.length-1];
   expect(last.equation).toContain(q.answer);
   expect(q.explanation).toContain(q.answer);
  }
 });
});
