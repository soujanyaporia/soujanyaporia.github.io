import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragTieredFinancialSchedules';

const num=(s:string)=>Number(s.replace(/,/g,''));
const dollars=(s:string):number[]=>(s.match(/\$[\d,]*\d(?:\.\d+)?/g)??[]).map(t=>num(t.slice(1)));
const percents=(s:string):number[]=>(s.match(/\d+(?:\.\d+)?(?=%)/g)??[]).map(Number);

type Q={prompt:string;context?:string[];answer:string};
type Kind='interest'|'tax'|'income';

function kindOf(q:Q):Kind{
 if(/earn/.test(q.prompt))return 'income';
 if(/interest/.test(q.prompt))return 'interest';
 return 'tax';
}

/** Solves from the visible context and prompt only. */
function solve(q:Q):number{
 const c=q.context??[];
 expect(c.length).toBe(4);
 const kind=kindOf(q);
 if(kind==='interest'){
  const deposit=dollars(c[3])[0];
  const interests=[c[1],c[2]].map(line=>{
   const threshold=dollars(line)[0];
   const pcts=percents(line);
   expect(pcts.length).toBe(2);
   return deposit*(deposit<=threshold?pcts[0]:pcts[1])/100;
  });
  return Math.abs(interests[0]-interests[1]);
 }
 const d1=dollars(c[1]),d2=dollars(c[2]);
 expect(d1.length).toBe(5);
 expect(d2.length).toBe(4);
 const [A,B,F1]=d1,[B2,F2]=d2;
 const p1=percents(c[1])[0],p2=percents(c[2])[0];
 expect(B2).toBe(B);
 // The schedule is continuous at the boundary, so a tax belongs to exactly one income.
 expect(F2).toBeCloseTo(F1+p1*(B-A)/100,6);
 const given=dollars(c[3])[0];
 if(kind==='tax')return given<=B?F1+p1*(given-A)/100:F2+p2*(given-B)/100;
 const income=given<F2?A+(given-F1)*100/p1:B+(given-F2)*100/p2;
 if(given<F2){expect(income).toBeGreaterThan(A);expect(income).toBeLessThan(B);}
 else expect(income).toBeGreaterThan(B);
 return income;
}

describe('tiered financial schedules',()=>{
 it('exports the pattern metadata',()=>{
  expect(RAG_PATTERN.id).toBe('tiered-financial-schedules');
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-tiered-financial-schedules');
  expect(RAG_PATTERN.skillIds).toEqual(['P5.S.PCT.03','P5.S.PCT.04']);
 });

 it('answers match an independent solution of the visible givens across many seeds',()=>{
  const kinds=new Set<Kind>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   kinds.add(kindOf(q));
   expect(Number(q.answer)).toBeCloseTo(solve(q),6);
   expect(Number.isInteger(Number(q.answer))).toBe(true);
   expect(Number(q.answer)).toBeGreaterThan(0);
  }
  expect(kinds.size).toBe(3);
 });

 it('inverse questions give a tax that fits only one band and recompute to the same tax',()=>{
  let checked=0;
  for(let seed=1;seed<=60;seed++){
   const q=makeRagQuestion(seed,0);
   if(kindOf(q)!=='income')continue;
   const c=q.context??[];
   const [A,B,F1]=dollars(c[1]),F2=dollars(c[2])[1];
   const p1=percents(c[1])[0],p2=percents(c[2])[0];
   const tax=dollars(c[3])[0],income=Number(q.answer);
   expect(tax).not.toBe(F2);
   const recomputed=income<=B?F1+p1*(income-A)/100:F2+p2*(income-B)/100;
   expect(recomputed).toBeCloseTo(tax,6);
   expect(income).not.toBe(B);
   checked++;
  }
  expect(checked).toBeGreaterThan(5);
 });

 it('interest questions have a real difference and either bank can win',()=>{
  const winners=new Set<number>();
  for(let seed=1;seed<=90;seed++){
   const q=makeRagQuestion(seed,0);
   if(kindOf(q)!=='interest')continue;
   const c=q.context??[];
   const deposit=dollars(c[3])[0];
   const interests=[c[1],c[2]].map(line=>{const t=dollars(line)[0],p=percents(line);return deposit*(deposit<=t?p[0]:p[1])/100;});
   expect(interests[0]).not.toBe(interests[1]);
   winners.add(interests[0]>interests[1]?0:1);
  }
  expect(winners.size).toBe(2);
 });

 it('is deterministic and gives worked steps, a hint and a dollar unit',()=>{
  for(let seed=1;seed<=12;seed++){
   const a=makeRagQuestion(seed,1),b=makeRagQuestion(seed,1);
   expect(a).toEqual(b);
   expect(a.unit).toBe('dollars');
   expect(a.hint.length).toBeGreaterThan(10);
   expect((a.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   expect(a.explanation.length).toBeGreaterThan(20);
   expect(a.choices).toBeUndefined();
  }
 });
});
