import {describe,expect,it} from 'vitest';
import {correctAnswer} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragPartToWholeFraction';

type Q=ReturnType<typeof makeRagQuestion>;
type Bars={type:'bars';labels:string[];values:number[];scale:number;line?:boolean};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const simplest=(n:number,d:number)=>`${n/gcd(n,d)}/${d/gcd(n,d)}`;
const bars=(q:Q)=>q.picture as unknown as Bars;
const num=(text:string,re:RegExp)=>{const m=re.exec(text);if(!m)throw new Error(`No match for ${re} in ${text}`);return Number(m[1]);};

/** Independent solver: reads only the visible context, prompt and picture. */
function solve(q:Q):{variant:number;answer:string}{
 const text=(q.context??[]).join(' ');
 if(q.picture&&bars(q).type==='bars'&&!bars(q).line){
  const salary=num(text,/earns \$(\d+) each month/),values=bars(q).values;
  const earned=values.length*salary,saved=earned-values.reduce((a,b)=>a+b,0);
  return {variant:0,answer:simplest(saved,earned)};
 }
 if(q.picture&&bars(q).type==='bars'&&bars(q).line){
  const salary=num(text,/earns \$(\d+) each month/),month=/save in (\w+)\?/.exec(q.prompt)![1],k=bars(q).labels.indexOf(month);
  return {variant:1,answer:simplest(bars(q).values[k],salary)};
 }
 if(/has \d+ \w+ \w+ and/.test(text)){
  const m=/has (\d+) (\w+) (\w+) and (\d+) (\w+) \3\./.exec(text)!,colour=/are (\w+)\?/.exec(q.prompt)![1];
  const a=Number(m[1]),b=Number(m[4]),target=colour===m[2]?a:b;
  return {variant:2,answer:simplest(target,a+b)};
 }
 const monthly=num(text,/earns \$(\d+) each month/),saved=num(text,/saves \$(\d+) altogether/),months=num(text,/In (\d+) months/);
 return {variant:3,answer:simplest(saved,monthly*months)};
}

const all=(seeds:number)=>Array.from({length:seeds},(_,seed)=>Array.from({length:8},(_,index)=>makeRagQuestion(seed*7+3,index))).flat();

describe('part-to-whole fraction generator',()=>{
 it('declares valid metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-part-to-whole-fraction');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });
 it('matches an independent solution from the visible givens',()=>{
  for(const q of all(60))expect(solve(q).answer).toBe(q.answer);
 });
 it('uses all four variants',()=>{
  expect(new Set(all(10).map(q=>solve(q).variant))).toEqual(new Set([0,1,2,3]));
 });
 it('accepts the answer and rejects an unsimplified equivalent',()=>{
  for(const q of all(40)){
   expect(correctAnswer(q,q.answer)).toBe(true);
   const [n,d]=q.answer.split('/').map(Number);
   expect(Number.isInteger(n)&&Number.isInteger(d)&&n>0&&n<d&&gcd(n,d)===1).toBe(true);
   expect(correctAnswer(q,`${n*2}/${d*2}`)).toBe(false);
  }
 });
 it('keeps graph readings on the scale and below the salary',()=>{
  for(const q of all(60).filter(q=>q.picture)){
   const pic=bars(q),salary=num((q.context??[]).join(' '),/earns \$(\d+) each month/);
   expect(pic.values.length).toBe(pic.labels.length);
   for(const v of pic.values){expect(v%pic.scale).toBe(0);expect(v).toBeGreaterThan(0);expect(v).toBeLessThan(salary);}
  }
 });
 it('is deterministic and gives complete worked steps',()=>{
  const a=makeRagQuestion(11,2),b=makeRagQuestion(11,2);
  expect(a).toEqual(b);
  for(const q of all(10)){expect(q.workedSteps!.length).toBeGreaterThan(0);expect(q.hint.length).toBeGreaterThan(0);expect(q.key).toContain(RAG_PATTERN.id);}
 });
});
