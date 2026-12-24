import {describe,expect,it} from 'vitest';
import {makeRagQuestion,RAG_PATTERN} from './ragP6FractionAddSubtract';
import {correctAnswer,type Question} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

type Q=[number,number];
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const norm=([n,d]:Q):Q=>{const k=g(n,d);return [n/k,d/k];};
const add=(a:Q,b:Q):Q=>norm([a[0]*b[1]+b[0]*a[1],a[1]*b[1]]);
const sub=(a:Q,b:Q):Q=>norm([a[0]*b[1]-b[0]*a[1],a[1]*b[1]]);
const token=(s:string):Q=>{
 const t=s.trim();
 const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
 if(m)return norm([Number(m[1]??0)*Number(m[3])+Number(m[2]),Number(m[3])]);
 if(/^\d+$/.test(t))return [Number(t),1];
 throw new Error(`Cannot parse ${s}`);
};
const kind=(q:Question)=>/^Subtract /.test(q.prompt)?'mixed':/at first\?/.test(q.prompt)?'grams':'story';
/** Solves from visible context and prompt only; never reads q.answer. */
function solve(q:Question):Q{
 if(kind(q)==='mixed'){
  const m=/^Subtract (.+?) from the sum of (.+?) and (.+?)\./.exec(q.prompt);
  if(!m)throw new Error('prompt');
  return sub(add(token(m[2]),token(m[3])),token(m[1]));
 }
 const text=(q.context??[]).join(' ');
 const f=[...text.matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])] as Q);
 if(kind(q)==='grams'){
  const grams=/(\d+) g was left/.exec(text);
  if(!grams)throw new Error('grams');
  expect(f.length).toBe(2);
  return add(add(f[0],f[1]),[Number(grams[1]),1000]);
 }
 expect(f.length).toBe(3);
 return sub(add(f[0],f[1]),f[2]);
}

describe('RAG P6 fraction add/subtract with conversion',()=>{
 it('declares valid metadata with existing skills',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-fraction-add-subtract-conversion');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('answers match an independent solution of the visible givens',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),expected=solve(q);
   expect(expected[0]).toBeGreaterThan(0);
   expect(token(q.answer)).toEqual(expected);
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(correctAnswer(q,'0')).toBe(false);
  }
 });

 it('uses simplest-form answers, never improper fractions or whole numbers',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),a=q.answer;
   const mixed=/^(\d+) (\d+)\/(\d+)$/.exec(a),simple=/^(\d+)\/(\d+)$/.exec(a);
   expect(mixed||simple).toBeTruthy();
   const [n,d]=mixed?[Number(mixed[2]),Number(mixed[3])]:[Number(simple![1]),Number(simple![2])];
   expect(n).toBeLessThan(d);
   expect(g(n,d)).toBe(1);
   expect(q.requireSimplified).toBe(true);
  }
 });

 it('accepts equivalent simplified forms and rejects unsimplified forms',()=>{
  for(let seed=1;seed<=30;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),[n,d]=solve(q);
   expect(correctAnswer(q,`${n}/${d}`)).toBe(true);
   expect(correctAnswer(q,`${2*n}/${2*d}`)).toBe(false);
   expect(correctAnswer(q,` ${q.answer} `)).toBe(true);
  }
 });

 it('keeps given fractions proper, simplified and gram remainders exact',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   const text=kind(q)==='mixed'?q.prompt.replace(/Give your answer.*$/,''):(q.context??[]).join(' ');
   for(const m of text.matchAll(/(\d+)\/(\d+)/g)){
    const n=Number(m[1]),d=Number(m[2]);
    expect(n).toBeLessThan(d);
    expect(g(n,d)).toBe(1);
   }
   if(kind(q)==='grams'){
    const grams=Number(/(\d+) g was left/.exec(text)![1]);
    expect(grams%50).toBe(0);
    expect(grams).toBeGreaterThan(0);
    expect(grams).toBeLessThan(1000);
    expect(q.unit).toBe('kg');
   }
  }
 });

 it('covers all three variants in a session and varies the data',()=>{
  const kinds=new Set<string>(),seen=new Set<string>();
  for(let seed=1;seed<=50;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   kinds.add(kind(q));
   seen.add(JSON.stringify([q.context,q.prompt]));
  }
  expect([...kinds].sort()).toEqual(['grams','mixed','story']);
  expect(seen.size).toBeGreaterThan(150);
  const session=new Set(Array.from({length:3},(_,i)=>kind(makeRagQuestion(7,i))));
  expect(session.size).toBe(3);
 });

 it('is deterministic and supplies hints and worked steps ending in the answer',()=>{
  for(let seed=1;seed<=20;seed++)for(let index=0;index<3;index++){
   const a=makeRagQuestion(seed,index),b=makeRagQuestion(seed,index);
   expect(a).toEqual(b);
   expect(a.key).toBe(`${RAG_PATTERN.id}:${seed}:${index}`);
   expect(a.hint.length).toBeGreaterThan(10);
   expect(a.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(a.workedSteps!.at(-1)!.equation).toContain(a.answer);
   expect(a.picture).toBeUndefined();
  }
 });
});
