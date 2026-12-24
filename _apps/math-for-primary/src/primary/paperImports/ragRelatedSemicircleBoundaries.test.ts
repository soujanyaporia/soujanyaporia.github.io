import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragRelatedSemicircleBoundaries';
import {correctAnswer} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

/** Independent solver: reads only the visible context text, never the stored answer. */
function solveFromVisible(context:string[]):{answer:number;given:number;kind:string}{
 const t=context.join(' ');
 const piMatch=/π = (3\.14|22\/7)/.exec(t);
 if(!piMatch)throw new Error('pi value not shown');
 const pi=piMatch[1]==='22/7'?22/7:3.14;
 const num=(re:RegExp)=>{const m=re.exec(t);if(!m)throw new Error('missing given '+re);return Number(m[1]);};
 const semi=(diameter:number)=>pi*diameter/2;
 let total:number,given:number,kind:string;
 if(/heart/.test(t)){
  const d=num(/diameter of (\d+) cm/);given=d;kind='heart';
  total=2*semi(d)+(4-2)*d;
 }else if(/two identical smaller semicircles/.test(t)){
  const ab=/AB = (\d+) cm/.exec(t);
  const radius=ab?Number(ab[1])/2:num(/radius of the large semicircle is (\d+) cm/);
  given=ab?Number(ab[1]):radius;kind='hanging';
  total=semi(2*radius)+2*semi(radius);
 }else if(/side by side/.test(t)){
  const n=num(/(\d+) identical semicircles/),L=num(/AB is (\d+) cm long/);given=L;kind='row';
  total=Array.from({length:n},()=>semi(L/n)).reduce((a,b)=>a+b,0)+L;
 }else{
  const R=num(/radius is (\d+) cm/);given=R;kind='half';
  total=semi(2*R)+semi(R)+R;
 }
 return {answer:Math.round(total*100)/100,given,kind};
}

describe('related semicircle boundaries',()=>{
 it('declares valid pattern metadata',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-related-semicircle-boundary-perimeter');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution of the visible givens across seeds and indices',()=>{
  const kinds=new Set<string>(),pis=new Set<string>();
  for(let seed=1;seed<=80;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   const solved=solveFromVisible(q.context??[]);
   kinds.add(solved.kind);
   pis.add(/π = (3\.14|22\/7)/.exec((q.context??[]).join(' '))![1]);
   expect(Math.abs(solved.answer-Number(q.answer))).toBeLessThan(1e-6);
   expect(q.unit).toBe('cm');
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(correctAnswer(q,String(Number(q.answer)+1))).toBe(false);
  }
  expect([...kinds].sort()).toEqual(['half','hanging','heart','row']);
  expect([...pis].sort()).toEqual(['22/7','3.14']);
 });

 it('shows the given length in the figure and gives worked steps ending in the answer',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   const {given}=solveFromVisible(q.context??[]);
   const picture=q.picture as unknown as {type:string;label:string;marks:{kind:string}[]};
   expect(picture.type).toBe('batch11-upper');
   expect(picture.label).toContain('semicircle');
   expect(picture.label).toContain(`${given} cm`);
   expect(picture.marks.some(m=>m.kind==='path')).toBe(true);
   expect(q.hint.length).toBeGreaterThan(10);
   expect((q.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps![q.workedSteps!.length-1].text).toContain(q.answer);
  }
 });

 it('is deterministic and varies the numbers',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const answers=new Set(Array.from({length:40},(_,i)=>makeRagQuestion(i+1,0).answer));
  expect(answers.size).toBeGreaterThan(10);
 });
});
