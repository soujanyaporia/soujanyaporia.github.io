import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {correctAnswer} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragP2TotalKnownDifferences';

const NAME='(Ribbon [A-C]|[A-Z][a-z]+)';
const RELATION=new RegExp(`${NAME} is (\\d+) cm (taller|longer|shorter) than ${NAME}\\.`,'g');

/** Solve only from the visible context and prompt. */
function solveVisible(q:{prompt:string;context?:string[]}){
 const context=q.context??[];
 const total=Number(/(\d+) cm/.exec(context[0])![1]);
 const rels=[...context.slice(1).join(' ').matchAll(RELATION)].map(m=>({x:m[1],n:Number(m[2]),dir:m[3],y:m[4]}));
 const names=[...new Set(rels.flatMap(rel=>[rel.x,rel.y]))];
 expect(names.length).toBe(3);
 const off:Record<string,number>={[names[0]]:0};
 for(let pass=0;pass<5;pass++)for(const {x,n,dir,y} of rels){
  const diff=dir==='shorter'?-n:n; // height(x) - height(y)
  if(off[y]!==undefined&&off[x]===undefined)off[x]=off[y]+diff;
  else if(off[x]!==undefined&&off[y]===undefined)off[y]=off[x]-diff;
 }
 expect(Object.keys(off).length).toBe(3);
 const sum=Object.values(off).reduce((p,c)=>p+c,0);
 const base=(total-sum)/3; // height of names[0]
 const asked=/^How (?:tall|long) is (.+)\?$/.exec(q.prompt)![1];
 const heights=Object.fromEntries(names.map(nm=>[nm,base+off[nm]]));
 return {answer:heights[asked],heights,total,asked};
}

describe('p2 total with known differences',()=>{
 it('exports valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(2);
  expect(RAG_PATTERN.id).toBe('p2-total-known-differences');
  expect(RAG_PATTERN.canonicalPatternId).toBe('p2-total-known-differences');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution from the visible givens across seeds',()=>{
  for(let seed=1;seed<=150;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   const s=solveVisible(q);
   expect(Number.isInteger(s.answer)).toBe(true);
   expect(String(s.answer)).toBe(q.answer);
   const values=Object.values(s.heights);
   expect(values.every(v=>Number.isInteger(v)&&v>0)).toBe(true);
   expect(values.reduce((p,c)=>p+c,0)).toBe(s.total);
   expect(s.answer).toBe(Math.min(...values));
   expect(new Set(values).size).toBe(3);
   expect(s.total).toBeLessThan(1000);
   expect(q.unit).toBe('cm');
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(correctAnswer(q,String(s.answer+1))).toBe(false);
  }
 });

 it('is deterministic and varies in wording and numbers',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const contexts=new Set<string>(),shapes=new Set<string>();
  for(let seed=1;seed<=80;seed++){
   const q=makeRagQuestion(seed,0);
   contexts.add(q.context!.join('|'));
   shapes.add(q.context!.slice(1).map(c=>c.replace(/\d+/g,'#').replace(/Ribbon [A-C]|[A-Z][a-z]+(?= is)/g,'N').replace(/than (Ribbon [A-C]|[A-Z][a-z]+)/g,'than N')).join('|'));
  }
  expect(contexts.size).toBeGreaterThan(40);
  expect(shapes.size).toBeGreaterThanOrEqual(4);
 });

 it('shows three meaningful worked steps that agree with the answer',()=>{
  for(let seed=1;seed<=40;seed++){
   const q=makeRagQuestion(seed,1);
   expect(q.workedSteps).toHaveLength(3);
   const last=q.workedSteps![2].equation!;
   expect(last.endsWith(`= ${q.answer} cm`)).toBe(true);
   const m=/^(\d+) ÷ 3 = (\d+) cm$/.exec(last)!;
   expect(Number(m[1])).toBe(3*Number(m[2]));
   expect(q.hint.length).toBeGreaterThan(10);
  }
 });
});
