import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragCategoryRevenue';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import type {Question} from '../generate';

const grab=(text:string,re:RegExp):number[]=>{const m=re.exec(text);if(!m)throw new Error(`Missing givens for ${re}`);return m.slice(1).map(Number);};
type Bars={type:string;values?:number[];scale?:number;line?:boolean;labels?:string[]};
const bars=(q:Question)=>q.picture as unknown as Bars|undefined;

/** Solves only from visible context, prompt and graph; never reads q.answer. */
function solve(q:Question):number{
 const text=(q.context??[]).join(' ');
 const pic=bars(q);
 if(pic?.type==='bars'){
  const [from,to]=grab(q.prompt,/from Day (\d+) to Day (\d+)/);
  const [n,d]=grab(text,/(\d+)\/(\d+) of the tickets sold/);
  const [pc,pa]=grab(text,/child ticket costs \$(\d+)\. An adult ticket costs \$(\d+)/);
  let total=0;for(let day=from;day<=to;day++)total+=pic.values![day-1];
  expect(total%d).toBe(0);
  const child=total*n/d,adult=total-child;
  return child*pc+adult*pa;
 }
 const [m]=grab(text,/(\d+) times as many medium cupcakes as large/);
 const [a]=grab(text,/(\d+) times as many large cupcakes as small/);
 const [ps,pm,pl]=grab(text,/small cupcake costs \$(\d+), one medium cupcake costs \$(\d+) and one large cupcake costs \$(\d+)/);
 const [f,money]=grab(text,/1\/(\d+) of the large cupcakes was \$(\d+)/);
 expect(money%pl).toBe(0);
 const large=money/pl*f,small=large/a,medium=large*m;
 expect(Number.isInteger(small)).toBe(true);
 if(/altogether/.test(q.prompt))return small+medium+large;
 return medium*pm-small*ps;
}

const kind=(q:Question)=>bars(q)?.type==='bars'?'graph':/altogether/.test(q.prompt)?'total':'difference';

describe('category revenue from proportional counts',()=>{
 it('has valid metadata and existing skill ids',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-category-revenue-from-proportional-counts');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution from the visible givens across seeds',()=>{
  for(let seed=1;seed<=80;seed++)for(let index=0;index<9;index++){
   const q=makeRagQuestion(seed,index);
   const expected=solve(q);
   expect(Number.isInteger(expected)).toBe(true);
   expect(expected).toBeGreaterThan(0);
   expect(Number(q.answer)).toBe(expected);
  }
 });

 it('uses all three variants',()=>{
  const kinds=new Set<string>();
  for(let index=0;index<9;index++)kinds.add(kind(makeRagQuestion(3,index)));
  expect([...kinds].sort()).toEqual(['difference','graph','total']);
 });

 it('is deterministic and gives varied questions',()=>{
  expect(makeRagQuestion(5,2)).toEqual(makeRagQuestion(5,2));
  const seen=new Set<string>();
  for(let index=0;index<12;index++){const q=makeRagQuestion(7,index);seen.add(JSON.stringify([q.prompt,q.context,q.picture]));}
  expect(seen.size).toBeGreaterThanOrEqual(9);
 });

 it('graph variant gives a readable line graph and whole-number splits',()=>{
  for(let seed=1;seed<=60;seed++){
   const q=makeRagQuestion(seed,2-(seed%3)+3*0+((3-(seed%3))%3)*0);
   const pic=bars(q);
   if(pic?.type!=='bars')continue;
   expect(pic.line).toBe(true);
   expect(pic.values).toHaveLength(6);
   for(const v of pic.values!){expect(v%pic.scale!).toBe(0);expect(v).toBeGreaterThan(0);expect(v).toBeLessThanOrEqual(400);}
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(5);
  }
 });

 it('difference variant states that all small and medium cupcakes were sold and has worked steps',()=>{
  for(let seed=1;seed<=30;seed++){
   const q=makeRagQuestion(seed,0);
   if(kind(q)!=='difference')continue;
   expect((q.context??[]).join(' ')).toContain('sold all the small and medium');
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(6);
   expect(q.hint.length).toBeGreaterThan(0);
  }
  const q=makeRagQuestion(1,0);
  expect(q.explanation.length).toBeGreaterThan(0);
 });

 it('does not reuse source wording',()=>{
  for(let seed=1;seed<=20;seed++){
   const q=makeRagQuestion(seed,seed%3);
   const all=JSON.stringify(q).toLowerCase();
   expect(all).not.toContain('mango');
   expect(all).not.toContain('sgexam');
   expect(all).not.toContain('concert');
  }
 });
});
