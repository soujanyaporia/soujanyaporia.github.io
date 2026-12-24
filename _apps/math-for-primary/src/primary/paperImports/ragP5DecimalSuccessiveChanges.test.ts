import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP5DecimalSuccessiveChanges';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

/** Parse a decimal string into whole hundredths without floating point. */
const toH=(text:string)=>{const [w,f='']=text.split('.');return Number(w)*100+Number(f.padEnd(2,'0').slice(0,2));};
const firstNumber=(text:string)=>{const m=/\d+(?:\.\d+)?/.exec(text);if(!m)throw new Error('no number in '+text);return toH(m[0]);};
const fmt=(h:number)=>{const w=Math.floor(h/100),f=h%100;return f===0?String(w):`${w}.${String(f).padStart(2,'0').replace(/0$/,'')}`;};

/** Solves from visible prompt and context only. */
function solve(q:{prompt:string;context?:string[]}):{variant:string;answer:number;dirs?:string}{
 const place=/^How much greater is (\d+) (tens|hundreds) than (\d+) (tenths|hundredths)\?$/.exec(q.prompt);
 if(place){
  const big=Number(place[1])*(place[2]==='tens'?1000:10000),small=Number(place[3])*(place[4]==='tenths'?10:1);
  return {variant:'place',answer:big-small};
 }
 const ctx=q.context??[];
 expect(ctx).toHaveLength(3);
 if(ctx[1].includes(' than ')){
  const more=(s:string)=>/\b(further|more|longer)\b/.test(s);
  const a=firstNumber(ctx[0]),x=firstNumber(ctx[1]),y=firstNumber(ctx[2]);
  const b=more(ctx[1])?a-x:a+x;
  const c=more(ctx[2])?b+y:b-y;
  return {variant:'chain',answer:c,dirs:`${more(ctx[1])}-${more(ctx[2])}`};
 }
 const [s,d1,d2]=ctx.map(firstNumber);
 return {variant:'successive',answer:s-d1-d2};
}

describe('P5 decimal place-value differences and successive changes',()=>{
 it('declares metadata with real curriculum skills',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-decimal-addition-subtraction-successive-changes');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution of the visible givens across many seeds',()=>{
  const seen=new Set<string>(),dirs=new Set<string>();
  for(let seed=1;seed<=250;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),solved=solve(q);
   seen.add(solved.variant);if(solved.dirs)dirs.add(solved.dirs);
   expect(solved.answer).toBeGreaterThan(0);
   expect(toH(q.answer)).toBe(solved.answer);
   expect(q.answer).toBe(fmt(solved.answer));
   expect(q.answer).toMatch(/^\d+(?:\.\d{1,2})?$/);
  }
  expect([...seen].sort()).toEqual(['chain','place','successive']);
  expect(dirs.size).toBe(4);
 });

 it('keeps the place-value quantity larger and avoids repeated stems',()=>{
  const stems=new Set<string>();
  for(let seed=0;seed<120;seed++){
   const q=makeRagQuestion(seed,0),m=/^How much greater is (\d+) (tens|hundreds) than (\d+) (tenths|hundredths)\?$/.exec(q.prompt);
   if(!m)continue;
   expect(Number(m[1])*(m[2]==='tens'?1000:10000)).toBeGreaterThan(Number(m[3])*(m[4]==='tenths'?10:1));
   stems.add(q.prompt);
  }
  expect(stems.size).toBeGreaterThan(10);
 });

 it('is deterministic, with distinct keys and varied givens',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const keys=new Set<string>(),givens=new Set<string>();
  for(let seed=0;seed<60;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);keys.add(q.key);givens.add(JSON.stringify([q.prompt,q.context]));
  }
  expect(keys.size).toBe(180);
  expect(givens.size).toBeGreaterThan(150);
 });

 it('supplies a hint, explanation and worked steps that end on the answer',()=>{
  for(let seed=0;seed<60;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(2);
   const last=q.workedSteps![q.workedSteps!.length-1].equation!;
   const rhs=/= (\d+(?:\.\d+)?)$/.exec(last);
   expect(rhs).not.toBeNull();
   expect(toH(rhs![1])).toBe(toH(q.answer));
   expect(JSON.stringify(q)).not.toContain('$');
  }
 });
});
