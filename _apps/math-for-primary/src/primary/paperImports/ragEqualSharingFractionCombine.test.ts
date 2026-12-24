import {describe,expect,it} from 'vitest';
import {correctAnswer} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {RAG_PATTERN,makeRagQuestion} from './ragEqualSharingFractionCombine';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const reduce=(n:number,d:number):[number,number]=>{const g=gcd(n,d);return [n/g,d/g];};
const add=(a:[number,number],b:[number,number]):[number,number]=>reduce(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const text=(q:{context?:string[];prompt:string})=>`${(q.context??[]).join(' ')} ${q.prompt}`;

/** Independent solver: reads only the visible context text. */
function solveVisible(q:{context?:string[];prompt:string}):[number,number]{
 const t=text(q);
 const mid=/mark A is at (\d+)\/(\d+) and mark B is at (\d+)\/(\d+)/.exec(t);
 if(mid){const [n1,d1,n2,d2]=mid.slice(1).map(Number);const s=add([n1,d1],[n2,d2]);return reduce(s[0],s[1]*2);}
 const share=/(\d+) pupils share (\d+) pizzas equally\. (\d+) teachers share (\d+) pizzas equally/.exec(t);
 if(share){const [g,a,b,c]=share.slice(1).map(Number);return add(reduce(a,g),reduce(c,b));}
 throw new Error(`Unrecognised question: ${t}`);
}
const show=([n,d]:[number,number])=>d===1?String(n):`${n}/${d}`;

describe('p5 equal sharing fraction combine',()=>{
 it('declares valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-equal-sharing-fraction-combine');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });
 it('matches an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),expected=solveVisible(q);
   expect(q.answer).toBe(show(expected));
   expect(correctAnswer(q,show(expected))).toBe(true);
   if(expected[1]!==1){
    expect(correctAnswer(q,`${expected[0]*2}/${expected[1]*2}`)).toBe(false);
    if(expected[0]>expected[1]){
     const whole=Math.floor(expected[0]/expected[1]),rem=expected[0]-whole*expected[1];
     expect(correctAnswer(q,`${whole} ${rem}/${expected[1]}`)).toBe(true);
    }
   }
   expect(correctAnswer(q,'0')).toBe(false);
  }
 });
 it('uses both variants with unlike denominators and non-whole shares',()=>{
  let mids=0,shares=0;
  for(let seed=1;seed<=40;seed++)for(let index=0;index<2;index++){
   const q=makeRagQuestion(seed,index),t=text(q);
   const mid=/mark A is at (\d+)\/(\d+) and mark B is at (\d+)\/(\d+)/.exec(t);
   if(mid){mids++;const [n1,d1,n2,d2]=mid.slice(1).map(Number);expect(d1).not.toBe(d2);expect(n1*d2).toBeLessThan(n2*d1);expect(n1).toBeLessThan(d1);expect(n2).toBeLessThan(d2);}
   const share=/(\d+) pupils share (\d+) pizzas equally\. (\d+) teachers share (\d+) pizzas equally/.exec(t);
   if(share){shares++;const [g,a,b,c]=share.slice(1).map(Number);expect(a%g).not.toBe(0);expect(c%b).not.toBe(0);expect(solveVisible(q)[1]).toBeGreaterThan(1);}
  }
  expect(mids).toBeGreaterThan(10);
  expect(shares).toBeGreaterThan(10);
 });
 it('has deterministic, explained, varied questions',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
  const prompts=new Set<string>();
  for(let seed=1;seed<=30;seed++){
   const q=makeRagQuestion(seed,0);
   prompts.add(text(q));
   expect(q.requireSimplified).toBe(true);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.explanation.length).toBeGreaterThan(20);
  }
  expect(prompts.size).toBeGreaterThan(10);
 });
});
