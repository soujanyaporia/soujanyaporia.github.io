import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragTieredPricing';

const cents=(s:string)=>Math.round(Number(s)*100);
const to24=(h:number,ap:string)=>(h%12)+(ap==='pm'?12:0);

/** Solves from visible context and prompt only. */
function solve(context:string[]):{kind:'count'|'money';value:number}{
 if(context[0].startsWith('The first')){
  const a=/^The first (\d+) [a-z ]+ cost \$(\d+\.\d\d) each\.$/.exec(context[0]);
  const b=/^Every [a-z ]+ after the first (\d+) costs \$(\d+\.\d\d)\.$/.exec(context[1]);
  const c=/^\w+ has \$(\d+\.\d\d)\.$/.exec(context[2]);
  if(!a||!b||!c)throw new Error('unparsed '+context.join('|'));
  const first=Number(a[1]),p1=cents(a[2]),p2=cents(b[2]),budget=cents(c[1]);
  expect(Number(b[1])).toBe(first);
  const cost=(n:number)=>n<=first?n*p1:first*p1+(n-first)*p2;
  let best=0;
  for(let n=0;n<=500;n++)if(cost(n)<=budget)best=n;
  return {kind:'count',value:best};
 }
 const g=/^A group of (\d+) friends each rent one [a-z]+\.$/.exec(context[0]);
 const p=/^The charge for each [a-z]+ is \$(\d+\.\d\d) for the first hour and \$(\d+\.\d\d) for every additional hour or part of an hour\.$/.exec(context[1]);
 const t=/^They rent from (\d+):(\d\d) (am|pm) to (\d+):(\d\d) (am|pm)\.$/.exec(context[2]);
 if(!g||!p||!t)throw new Error('unparsed '+context.join('|'));
 const start=to24(Number(t[1]),t[3])*60+Number(t[2]),end=to24(Number(t[4]),t[6])*60+Number(t[5]);
 const duration=end-start;
 expect(duration).toBeGreaterThan(60);
 let charge=cents(p[1]),remaining=duration-60;
 while(remaining>0){charge+=cents(p[2]);remaining-=60;}
 return {kind:'money',value:Number(g[1])*charge};
}

describe('p5 tiered pricing generator',()=>{
 it('matches an independent solution of the visible givens across many seeds',()=>{
  const kinds=new Set<string>(),answers=new Set<string>();
  for(let seed=1;seed<=80;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solve(q.context??[]);
   kinds.add(solved.kind);answers.add(q.answer);
   const label=`${q.key}: ${(q.context??[]).join(' ')}`;
   if(solved.kind==='count')expect(Number(q.answer),label).toBe(solved.value);
   else expect(Number(q.answer)*100,label).toBeCloseTo(solved.value,5);
   expect(q.prompt.length).toBeGreaterThan(10);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps?.length??0).toBeGreaterThanOrEqual(3);
   expect(q.explanation.length).toBeGreaterThan(20);
  }
  expect(kinds.size).toBe(2);
  expect(answers.size).toBeGreaterThan(20);
 });
 it('requires rounding down for budgets and rounding up for started hours',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),ctx=q.context??[];
   if(ctx[0].startsWith('The first')){
    const first=Number(/^The first (\d+)/.exec(ctx[0])![1]),ans=Number(q.answer);
    expect(ans).toBeGreaterThanOrEqual(first+5);
    const p1=cents(/cost \$(\d+\.\d\d) each/.exec(ctx[0])![1]),p2=cents(/costs \$(\d+\.\d\d)/.exec(ctx[1])![1]),b=cents(/\$(\d+\.\d\d)\.$/.exec(ctx[2])![1]);
    const spent=first*p1+(ans-first)*p2;
    expect(b-spent).toBeGreaterThan(0);
    expect(b-spent).toBeLessThan(p2);
   }else{
    const t=/from (\d+):(\d\d) (am|pm) to (\d+):(\d\d) (am|pm)/.exec(ctx[2])!;
    const d=(to24(Number(t[4]),t[6])*60+Number(t[5]))-(to24(Number(t[1]),t[3])*60+Number(t[2]));
    expect(d%60).not.toBe(0);
    expect(d).toBeGreaterThan(60);
    expect(d).toBeLessThanOrEqual(305);
   }
  }
 });
 it('is deterministic and exposes valid metadata',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-tiered-pricing');
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });
});
