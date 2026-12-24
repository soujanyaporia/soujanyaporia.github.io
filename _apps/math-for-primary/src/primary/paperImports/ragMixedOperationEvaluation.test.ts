import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragMixedOperationEvaluation';

/** Independent strict evaluator: reads only the visible expression text. */
function evaluate(text:string):number{
 const tokens=text.replace(/\s+/g,'').match(/\d+|[+−\-×÷()]/g)!;
 let pos=0;
 const peek=()=>tokens[pos];
 const expr=():number=>{
  let v=term();
  while(peek()==='+'||peek()==='−'||peek()==='-'){
   const op=tokens[pos++],w=term();
   v=op==='+'?v+w:v-w;
   if(v<0)throw new Error('negative intermediate');
  }
  return v;
 };
 const term=():number=>{
  let v=factor();
  while(peek()==='×'||peek()==='÷'){
   const op=tokens[pos++],w=factor();
   if(op==='÷'){if(w===0||v%w!==0)throw new Error('inexact division');v=v/w;}else v=v*w;
  }
  return v;
 };
 const factor=():number=>{
  const t=tokens[pos++];
  if(t==='('){const v=expr();if(tokens[pos++]!==')')throw new Error('missing bracket');return v;}
  return Number(t);
 };
 const v=expr();
 expect(pos).toBe(tokens.length);
 return v;
}

const classify=(d:string)=>/\(/.test(d)?3:/^\d+ ÷ \d+ × \d+$/.test(d)?0:/^\d+ ÷ \d+ − \d+ × \d+$/.test(d)?1:/^\d+ − \d+ × \d+ \+ \d+ ÷ \d+$/.test(d)?2:-1;

describe('ragMixedOperationEvaluation',()=>{
 it('exposes valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-evaluate-mixed-operation-expressions');
  expect(RAG_PATTERN.skillIds).toContain('P5.S.WN.03');
 });

 it('answers match an independent evaluation of the visible expression',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.display).toBeTruthy();
   const expected=evaluate(q.display!);
   expect(Number.isInteger(expected)).toBe(true);
   expect(expected).toBeGreaterThan(0);
   expect(q.answer).toBe(String(expected));
  }
 });

 it('covers all four variants with recognisable shapes',()=>{
  const seen=new Set<number>();
  for(let seed=1;seed<=20;seed++)for(let index=0;index<4;index++){const c=classify(makeRagQuestion(seed,index).display!);expect(c).toBeGreaterThanOrEqual(0);seen.add(c);}
  expect([...seen].sort()).toEqual([0,1,2,3]);
 });

 it('left-to-right variant differs from the common multiply-first mistake',()=>{
  let checked=0;
  for(let seed=1;seed<=80;seed++){
   const q=makeRagQuestion(seed,0);
   const m=/^(\d+) ÷ (\d+) × (\d+)$/.exec(q.display!);
   if(!m)continue;
   const [a,b,c]=[m[1],m[2],m[3]].map(Number);
   expect(Number(q.answer)).not.toBe(a/(b*c));
   expect(Number(q.answer)).toBe((a/b)*c);
   checked++;
  }
  expect(checked).toBeGreaterThan(0);
 });

 it('has worked steps ending with the answer, hint and explanation',()=>{
  for(let seed=1;seed<=30;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(2);
   expect(q.workedSteps!.at(-1)!.equation).toContain(`= ${q.answer}`);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
   expect(q.choices).toBeUndefined();
  }
 });

 it('is deterministic, keyed uniquely and varies numbers',()=>{
  expect(makeRagQuestion(5,2)).toEqual(makeRagQuestion(5,2));
  const keys=new Set<string>(),displays=new Set<string>();
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){const q=makeRagQuestion(seed,index);keys.add(q.key);displays.add(q.display!);}
  expect(keys.size).toBe(160);
  expect(displays.size).toBeGreaterThan(100);
 });

 it('does not reuse the source expressions',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const d=makeRagQuestion(seed,index).display!;
   expect(d).not.toBe('240 ÷ 3 × 8');
   expect(d).not.toBe('42 ÷ 6 − 3 × 2');
  }
 });
});
