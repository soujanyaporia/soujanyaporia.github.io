import {describe,expect,it} from 'vitest';
import {correctAnswer} from '../generate';
import type {Question} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {RAG_PATTERN,makeRagQuestion} from './ragWeightedCategoryFractions';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const reduce=(n:number,d:number)=>{const g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const allFractions=(line:string):[number,number][]=>[...line.matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
const firstFraction=(line:string):[number,number]=>{const f=allFractions(line)[0];if(!f)throw new Error('no fraction');return f;};
const grab=(re:RegExp,line:string)=>{const m=re.exec(line);if(!m)throw new Error('no match');return Number(m[1]);};

/** Independent solver: reads only the visible context lines. */
function solve(q:Question):string{
 const [l0='',l1='',l2='',l3='']=q.context??[];
 if(/times as many/.test(l0)){
  const m=grab(/(\d+) times/,l0),[an,ad]=firstFraction(l1),[bn,bd]=firstFraction(l2);
  return reduce(m*an*bd+bn*ad,(m+1)*ad*bd);
 }
 if(l3){
  const total=grab(/there are (\d+)/,l0),[hn,hd]=firstFraction(l1),[pn,pd]=firstFraction(l2),roundPink=grab(/, (\d+) are/,l3);
  const shape=total*hn/hd,pinkShape=shape*pn/pd;
  expect(Number.isInteger(shape)).toBe(true);
  expect(Number.isInteger(pinkShape)).toBe(true);
  expect(roundPink).toBeLessThan(total-shape);
  return reduce(pinkShape+roundPink,total);
 }
 const [pn,pd]=firstFraction(l0),sold=allFractions(l1),left=grab(/^(\d+)/,l2);
 const [s1n,s1d]=sold[0]??[0,1],[s2n,s2d]=sold[1]??[0,1];
 const num=pn*(s1d-s1n)*s2d+(pd-pn)*(s2d-s2n)*s1d,den=pd*s1d*s2d;
 const total=left*den/num;
 expect(Number.isInteger(total)).toBe(true);
 return String(total);
}

const variantOf=(q:Question)=>/times as many/.test(q.context?.[0]??'')?0:(q.context?.length===4?1:2);

describe('p5 weighted category fractions',()=>{
 it('has valid metadata with real curriculum skills',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-weighted-category-fractions');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.answer).toBe(solve(q));
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(q.workedSteps?.length).toBeGreaterThan(1);
   expect(q.hint.length).toBeGreaterThan(10);
  }
 });

 it('covers all three variants and varies the numbers',()=>{
  const variants=new Set<number>(),prompts=new Set<string>(),answers=new Set<string>();
  for(let index=0;index<9;index++)variants.add(variantOf(makeRagQuestion(7,index)));
  for(let seed=1;seed<=40;seed++){const q=makeRagQuestion(seed,0);prompts.add(JSON.stringify(q.context));answers.add(q.answer);}
  expect(variants.size).toBe(3);
  expect(prompts.size).toBeGreaterThan(20);
  expect(answers.size).toBeGreaterThan(10);
 });

 it('is deterministic for the same seed and index',()=>{
  expect(JSON.stringify(makeRagQuestion(11,4))).toBe(JSON.stringify(makeRagQuestion(11,4)));
 });

 it('requires simplest form for the fraction variants and a whole count for the original-total variant',()=>{
  for(let seed=1;seed<=30;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   if(variantOf(q)===2){
    expect(q.answer).toMatch(/^\d+$/);
    expect(Number(q.answer)).toBeLessThanOrEqual(1000);
    expect(q.unit).toBeTruthy();
   }else{
    const m=/^(\d+)\/(\d+)$/.exec(q.answer);
    expect(m).not.toBeNull();
    const n=Number(m?.[1]),d=Number(m?.[2]);
    expect(gcd(n,d)).toBe(1);
    expect(n).toBeLessThan(d);
    expect(q.requireSimplified).toBe(true);
    expect(correctAnswer(q,`${2*n}/${2*d}`)).toBe(false);
   }
  }
 });

 it('contains no copied source names',()=>{
  const text=JSON.stringify(makeRagQuestion(3,1))+JSON.stringify(makeRagQuestion(3,2));
  expect(text).not.toMatch(/Siting|sgexam|Henry Park/i);
 });
});
