import {describe,expect,it} from 'vitest';
import {makeRagQuestion,RAG_PATTERN} from './ragUnionOverlapArea';
import {correctAnswer,type Question} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

type Solved={answer:number;tolerance:number;feasible:boolean;givens:number[]};

function tiltedUnion(s:number):number{
 const M:[number,number]=[s/2,s],d=Math.hypot(M[0],M[1]);
 const a=(s*s-(s/2)**2+d*d)/(2*d),h=Math.sqrt(s*s-a*a);
 const ux=M[0]/d,uy=M[1]/d,bx=ux*a,by=uy*a;
 const candidates:[number,number][]=[[bx-uy*h,by+ux*h],[bx+uy*h,by-ux*h]];
 const corner=candidates.find(([x,y])=>x>1e-6&&x<s&&y>1e-6&&y<s-1e-6);
 if(!corner)throw new Error('No interior corner X');
 const u=corner,v:[number,number]=[2*(M[0]-corner[0]),2*(M[1]-corner[1])];
 expect(Math.abs(Math.hypot(u[0],u[1])-s)).toBeLessThan(1e-6);
 expect(Math.abs(Math.hypot(v[0],v[1])-s)).toBeLessThan(1e-6);
 expect(Math.abs(u[0]*v[0]+u[1]*v[1])).toBeLessThan(1e-6);
 const step=0.1;let count=0;
 for(let x=-s+step/2;x<1.1*s;x+=step)for(let y=step/2;y<1.5*s;y+=step){
  const inFirst=x>=0&&x<=s&&y>=0&&y<=s;
  const alpha=(x*u[0]+y*u[1])/(s*s),beta=(x*v[0]+y*v[1])/(s*s);
  if(inFirst||(alpha>=0&&alpha<=1&&beta>=0&&beta<=1))count++;
 }
 return count*step*step;
}

function solve(q:Question):Solved{
 const t=(q.context??[]).join(' ');
 const tri=/right angle of each triangle are ([0-9]+) cm and ([0-9]+) cm[^]*total area of ([0-9]+) cm²/.exec(t);
 if(tri){
  const a=Number(tri[1]),b=Number(tri[2]),u=Number(tri[3]),o=(a*b-u)/2;
  return {answer:o,tolerance:0,feasible:o>0&&o<a*b/4,givens:[a,b,u]};
 }
 const base=/JK is a straight line, ([0-9]+) cm long[^]*right angles to line JK, is ([0-9]+) cm[^]*area of ([0-9]+) cm²/.exec(t);
 if(base){
  const b=Number(base[1]),h=Number(base[2]),u=Number(base[3]),o=b*h-u;
  return {answer:o,tolerance:0,feasible:o>0&&b*b*h/(4*o)>b,givens:[b,h,u]};
 }
 const squares=/Square PQRS has sides of ([0-9]+) cm/.exec(t);
 if(squares){
  const s=Number(squares[1]),area=tiltedUnion(s);
  return {answer:area,tolerance:0.03*area,feasible:true,givens:[s]};
 }
 throw new Error('Unrecognised question');
}

describe('union and overlap area accounting',()=>{
 it('declares metadata with existing curriculum skills',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-union-overlap-area-accounting');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('cycles through three distinct variants for consecutive indexes',()=>{
  const prompts=new Set([0,1,2].map(i=>makeRagQuestion(5,i).prompt));
  expect(prompts.size).toBe(3);
 });

 it('is deterministic for the same seed and index',()=>{
  expect(makeRagQuestion(9,4)).toEqual(makeRagQuestion(9,4));
  expect(makeRagQuestion(9,4).key).not.toBe(makeRagQuestion(9,5).key);
 });

 it('matches an independent solution from the visible givens across seeds',()=>{
  for(let seed=1;seed<=30;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solve(q);
   expect(solved.feasible).toBe(true);
   expect(Math.abs(Number(q.answer)-solved.answer)).toBeLessThanOrEqual(solved.tolerance+1e-9);
   expect(Number.isInteger(Number(q.answer))).toBe(true);
   expect(Number(q.answer)).toBeGreaterThan(0);
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(correctAnswer(q,String(Number(q.answer)+1))).toBe(false);
  }
 });

 it('keeps every given number visible in the diagram description',()=>{
  for(let seed=1;seed<=15;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),pic=q.picture as unknown as {type:string;label:string;marks:{kind:string;text?:string}[]};
   expect(pic.type).toBe('batch11-upper');
   for(const n of solve(q).givens)expect(pic.label).toContain(String(n));
   expect(pic.marks.some(m=>m.kind==='path')).toBe(true);
  }
 });

 it('varies numbers and avoids the three source number sets',()=>{
  const answers=new Set<string>();
  for(let seed=1;seed<=40;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),g=solve(q).givens;
   answers.add(`${index}:${q.answer}`);
   expect(g).not.toEqual([12,7,68]);
   expect(g).not.toEqual([7,12,68]);
   expect(g).not.toEqual([7,24,140]);
   expect(g).not.toEqual([16]);
  }
  expect(answers.size).toBeGreaterThan(20);
 });

 it('provides hints and worked steps',()=>{
  for(let index=0;index<3;index++){
   const q=makeRagQuestion(3,index);
   expect(q.hint.length).toBeGreaterThan(10);
   expect((q.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   expect(q.unit).toBe('cm²');
  }
 });
});
