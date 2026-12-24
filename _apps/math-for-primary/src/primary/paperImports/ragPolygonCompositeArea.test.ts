import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragPolygonCompositeArea';
import type {Question} from '../generate';

type AnyMark={kind:string;x1?:number;y1?:number;x2?:number;y2?:number;text?:string;d?:string;fill?:string};
const marksOf=(q:Question)=>(q.picture as unknown as {type:string;marks:AnyMark[]}).marks;
const grab=(re:RegExp,t:string)=>{const m=re.exec(t);if(!m)throw new Error(`Missing given: ${re}`);return m.slice(1).map(Number);};
const ctx=(q:Question)=>(q.context??[]).join(' ');
const kindOf=(q:Question)=>ctx(q).includes('square WXYZ')?'diagonal':ctx(q).includes('PQRS is a rectangle')?'triangle':ctx(q).includes('Square ABCD')?'overlap':'unknown';

function solve(q:Question):number{
 const t=ctx(q),kind=kindOf(q);
 if(kind==='diagonal'){
  const [s]=grab(/WZ = (\d+) cm/,t),d=Math.SQRT2*s;
  // Rectangle: length = diagonal, width = distance from the diagonal to the opposite corner X = d/2.
  const rectangle=d*(d/2),square=s*s,triangleWXY=s*s/2;
  return Math.round((rectangle+square-triangleWXY)*1e6)/1e6;
 }
 if(kind==='triangle'){
  const [w,h]=grab(/PQ = (\d+) cm and QR = (\d+) cm/,t),[A]=grab(/triangle PTS is (\d+) cm²/,t);
  const tx=2*A/h,uy=-h*(w-tx)/tx;
  const pts=[[0,h],[w,h],[w,0],[tx,0],[w,uy],[0,0]];
  let sum=0;pts.forEach((p,i)=>{const o=pts[(i+1)%pts.length];sum+=p[0]*o[1]-o[0]*p[1];});
  return Math.abs(sum)/2;
 }
 if(kind==='overlap'){
  const [s]=grab(/side (\d+) cm/,t),[l,w]=grab(/is (\d+) cm long and (\d+) cm wide/,t);
  const ox=Math.max(0,Math.min(s,s/2+l)-s/2),oy=Math.max(0,Math.min(s,s/2+w)-s/2);
  return s*s+l*w-ox*oy;
 }
 throw new Error('Unknown question kind');
}

const all=(seeds:number)=>{const out:Question[]=[];for(let seed=1;seed<=seeds;seed++)for(let index=0;index<3;index++)out.push(makeRagQuestion(seed,index));return out;};

describe('RAG polygon composite area',()=>{
 it('has valid pattern metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-polygon-composite-area-from-dimensions');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P\d\.S\.[A-Z]+\.\d\d$/);
 });

 it('matches an independent solution from the visible givens',()=>{
  for(const q of all(40)){
   expect(kindOf(q)).not.toBe('unknown');
   expect(Math.abs(Number(q.answer)-solve(q))).toBeLessThan(1e-6);
   expect(q.unit).toBe('cm²');
  }
 });

 it('uses all three variants and varies the questions',()=>{
  const qs=all(60);
  expect(new Set(qs.map(kindOf))).toEqual(new Set(['diagonal','triangle','overlap']));
  expect(new Set(qs.map(q=>ctx(q)+q.prompt)).size).toBeGreaterThan(12);
 });

 it('is deterministic and has distinct keys',()=>{
  expect(makeRagQuestion(7,1)).toEqual(makeRagQuestion(7,1));
  expect(new Set(all(20).map(q=>q.key)).size).toBe(60);
 });

 it('keeps givens inside the geometry each variant depends on',()=>{
  for(const q of all(60)){
   const t=ctx(q),kind=kindOf(q);
   if(kind==='diagonal'){const [s]=grab(/WZ = (\d+) cm/,t);expect(s%2).toBe(0);}
   if(kind==='triangle'){
    const [w,h]=grab(/PQ = (\d+) cm and QR = (\d+) cm/,t),[A]=grab(/triangle PTS is (\d+) cm²/,t);
    const k=2*A/h,m=w-k,u=h*m/k;
    expect(h%2).toBe(0);expect(k).toBeGreaterThan(0);expect(m).toBeGreaterThan(0);
    expect(Number.isInteger(k)).toBe(true);expect(Number.isInteger(u)).toBe(true);expect(u).toBeGreaterThan(0);
   }
   if(kind==='overlap'){
    const [s]=grab(/side (\d+) cm/,t),[l,w]=grab(/is (\d+) cm long and (\d+) cm wide/,t);
    expect(s%2).toBe(0);expect(s).toBeGreaterThanOrEqual(8);
    expect(l).toBeGreaterThan(s/2);expect(w).toBeGreaterThan(s/2);
    expect(l).toBeLessThanOrEqual(1.5*s);expect(w).toBeLessThanOrEqual(1.5*s);
   }
  }
 });

 it('shows the givens on the diagram and keeps the drawing consistent',()=>{
  for(const q of all(30)){
   const t=ctx(q),kind=kindOf(q),marks=marksOf(q),labels=marks.filter(m=>m.kind==='text').map(m=>m.text);
   if(kind==='diagonal'){
    const [s]=grab(/WZ = (\d+) cm/,t);expect(labels).toContain(`${s} cm`);
    const lines=marks.filter(m=>m.kind==='line');
    expect(lines.length).toBe(8);
    const W=[lines[0].x1!,lines[0].y1!],X=[lines[0].x2!,lines[0].y2!],Y=[lines[4].x2!,lines[4].y2!],U=[lines[5].x2!,lines[5].y2!],V=[lines[6].x2!,lines[6].y2!];
    expect((U[0]+V[0])/2).toBeCloseTo(X[0],2);expect((U[1]+V[1])/2).toBeCloseTo(X[1],2);
    expect((U[0]-W[0])*(Y[0]-W[0])+(U[1]-W[1])*(Y[1]-W[1])).toBeCloseTo(0,2);
    expect(Math.hypot(U[0]-W[0],U[1]-W[1])*2).toBeCloseTo(Math.hypot(Y[0]-W[0],Y[1]-W[1]),2);
   }
   if(kind==='triangle'){
    const [w,h]=grab(/PQ = (\d+) cm and QR = (\d+) cm/,t),[A]=grab(/triangle PTS is (\d+) cm²/,t);
    expect(labels).toContain(`${w} cm`);expect(labels).toContain(`${h} cm`);expect(labels).toContain(`${A} cm²`);
    const poly=marks.find(m=>m.kind==='path')!,v=poly.d!.match(/-?\d+(?:\.\d+)?/g)!.map(Number),pts:number[][]=[];
    for(let i=0;i<v.length;i+=2)pts.push([v[i],v[i+1]]);
    expect(pts.length).toBe(6);
    const xs=pts.map(p=>p[0]),sc=(Math.max(...xs)-Math.min(...xs))/w;
    let sum=0;pts.forEach((p,i)=>{const o=pts[(i+1)%pts.length];sum+=p[0]*o[1]-o[0]*p[1];});
    const drawn=Math.abs(sum)/2/(sc*sc);
    expect(Math.abs(drawn-Number(q.answer))/Number(q.answer)).toBeLessThan(0.01);
   }
   if(kind==='overlap'){
    const [s]=grab(/side (\d+) cm/,t),[l,w]=grab(/is (\d+) cm long and (\d+) cm wide/,t);
    expect(labels).toContain(`${s} cm`);expect(labels).toContain(`${l} cm`);expect(labels).toContain(`${w} cm`);
   }
  }
 });

 it('has worked steps ending at the answer, plus a hint',()=>{
  for(const q of all(15)){
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(3);
   const last=q.workedSteps![q.workedSteps!.length-1];
   expect(`${last.text} ${last.equation??''}`).toContain(q.answer);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation).toContain(q.answer);
  }
 });
});
