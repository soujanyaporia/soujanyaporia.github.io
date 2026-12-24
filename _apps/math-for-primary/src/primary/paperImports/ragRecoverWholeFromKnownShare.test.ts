import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragRecoverWholeFromKnownShare';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const int=(text:string,re:RegExp):number=>{const m=re.exec(text);if(!m)throw new Error(`No match for ${re} in ${text}`);return Number(m[1]);};

/** Solves only from visible context and prompt, never from the stored answer. */
function solveVisible(q:{context?:string[];prompt:string}):number{
 const c=q.context??[];
 if(q.prompt.startsWith('How many pages')){
  const days=int(c[0],/in (\d+) days/),a=int(c[1],/reads (\d+)% of the book\./),b=int(c[1],/another (\d+)%/),perDay=int(c[2],/reads (\d+) pages/);
  const left=100-a-b,daysLeft=days-2;
  return perDay*daysLeft*100/left;
 }
 if(q.prompt.startsWith('What is')){
  const n=int(c[1],/^(\d+)\/\d+ of the/),d=int(c[1],/^\d+\/(\d+) of the/),known=int(c[1],/there are (\d+) red/),pct=int(q.prompt,/What is (\d+)% of/);
  return known*d/n*pct/100;
 }
 const first=int(c[0],/^(\d+)% of the/),known=int(c[1],/^(\d+) /),third=int(c[2],/^The other (\d+)%/);
 const knownPct=100-first-third,total=known*100/knownPct;
 return total*third/100;
}

describe('rag recover whole from known share',()=>{
 it('exports valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-recover-whole-from-known-share');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('answers match an independent solution of the visible givens',()=>{
  for(let seed=1;seed<=80;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),solved=solveVisible(q);
   expect(Number.isInteger(solved)).toBe(true);
   expect(solved).toBeGreaterThan(0);
   expect(Number(q.answer)).toBe(solved);
  }
 });

 it('covers all three variants and varies the numbers',()=>{
  const kinds=new Set<string>(),contexts=new Set<string>();
  for(let seed=1;seed<=45;seed++){
   const q=makeRagQuestion(seed,0);
   kinds.add(q.prompt.startsWith('How many pages')?'progress':q.prompt.startsWith('What is')?'fraction':'category');
   contexts.add(JSON.stringify([q.context,q.prompt]));
  }
  expect(kinds.size).toBe(3);
  expect(contexts.size).toBeGreaterThan(25);
 });

 it('is deterministic and provides support text',()=>{
  const a=makeRagQuestion(7,2),b=makeRagQuestion(7,2);
  expect(a).toEqual(b);
  for(let seed=1;seed<=30;seed++){
   const q=makeRagQuestion(seed,1);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(3);
   expect(q.explanation.length).toBeGreaterThan(20);
   expect(q.picture).toBeUndefined();
  }
 });

 it('keeps givens within sensible bounds',()=>{
  for(let seed=1;seed<=80;seed++){
   const q=makeRagQuestion(seed,2),c=q.context??[],percents=c.join(' ').match(/(\d+)%/g)?.map(s=>Number(s.replace('%','')))??[];
   if(q.prompt.startsWith('How many pages')){
    expect(percents[0]+percents[1]).toBeLessThan(80);
    expect(Number(q.answer)).toBeLessThanOrEqual(600);
   }else if(!q.prompt.startsWith('What is')){
    expect(percents[0]+percents[1]).toBeLessThanOrEqual(95);
    expect(percents[1]).toBeGreaterThanOrEqual(5);
   }
  }
 });
});
