import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture} from './figure';
import type {Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const tab=(q:Seen)=>q.picture as unknown as {head:string[];rows:string[][]};
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const texts=(q:Seen)=>items(q).flatMap(i=>i.k==='text'?[i]:[]);
const bx=(p:Pt[])=>({x0:Math.min(...p.map(a=>a[0])),x1:Math.max(...p.map(a=>a[0])),y0:Math.min(...p.map(a=>a[1]))});

const checks:Record<string,Check>={
 'p2-count-unit-tiles':q=>{
  const polys=items(q).flatMap(i=>i.k==='poly'?[i]:[]);
  const unitCells=polys.filter(p=>bx(p.p).x0<0).reduce((a,p)=>a+Math.round((bx(p.p).x1-bx(p.p).x0)),0),cells=polys.filter(p=>bx(p.p).x0>=0).length;
  if(!unitCells||cells%unitCells)throw Error('cannot tile');return cells/unitCells;},
 'p2-fraction-sequence':q=>{
  const t=texts(q).sort((a,b)=>a.at[0]-b.at[0]),miss=t.findIndex(x=>x.t==='?');
  const parts=t.map(x=>x.t==='?'?null:x.t.split('/').map(Number));
  const known=parts.map((p,i)=>p?i:-1).filter(i=>i>=0);
  const fit=(c:number)=>{const [i,j]=known,step=(parts[j]![c]-parts[i]![c])/(j-i);for(const k of known)if(parts[k]![c]!==parts[i]![c]+step*(k-i))throw Error('not constant');return parts[i]![c]+step*(miss-i);};
  return `${fit(0)}/${fit(1)}`;},
 'p2-equal-groups-table':q=>{
  const rows=tab(q).rows,full=rows.filter(r=>r.every(c=>!c.includes('(')));const k=Number(full[0][1])/Number(full[0][0]);
  if(!full.every(r=>Number(r[1])===Number(r[0])*k))throw Error('rows disagree');
  const out:number[]=[];for(const r of rows){const ci=r.findIndex(c=>c.includes('('));if(ci<0)continue;out.push(ci===0?Number(r[1])/k:Number(r[0])*k);}
  return JSON.stringify(out.map(String));},
 'p2-growing-figure-count':q=>{
  const circles=items(q).flatMap(i=>i.k==='circle'?[i]:[]).sort((a,b)=>a.c[0]-b.c[0]),groups:number[]=[];let prev=-99;
  for(const c of circles){if(c.c[0]-prev>3.9)groups.push(0);groups[groups.length-1]++;prev=c.c[0];}
  const step=groups[1]-groups[0];if(groups[2]-groups[1]!==step)throw Error('step');
  const n=nums(q.prompt)[0];
  if(/Which figure/.test(q.prompt)){const k=(n-groups[0])/step+1;if(!Number.isInteger(k))throw Error('no such figure');return k;}
  return groups[0]+step*(n-1);},
 'p2-flat-faces-cut':q=>{
  const t=ctx(q),a=q.prompt;
  const base=/cylinder/.test(t)?2:/cone/.test(t)?1:6;
  if(/wedge/.test(t))return base+2;
  if(/two equal halves/.test(t))return base+1;
  if(/corner/.test(t))return base+1;
  if(/parallel/.test(t)){
   if(/cone/.test(t))return /top piece/.test(a)?1:2;
   return base;}
  throw Error('unknown');},
 'p2-step-table-story':q=>{
  const r=tab(q).rows[0],first=Number(r[1]),last=Number(r[5]),step=(last-first)/4;
  if(!Number.isInteger(step))throw Error('step');
  if(!new RegExp(String(Math.abs(step))).test(ctx(q)))throw Error('step not in story');
  return JSON.stringify([1,2,3].map(i=>String(first+step*i)));},
 'p2-between-flags':q=>{
  const flags=items(q).filter(i=>i.k==='poly').length,per=nums(ctx(q))[1];
  const balls=(flags-1)*per;return /flags are there altogether|and flags/.test(q.prompt)?balls+flags:balls;},
 'p2-ones-digit-rule':q=>{
  const rule=/increases by 1/.test(ctx(q))?1:/decreases by 1/.test(ctx(q))?-1:/increases by 2/.test(ctx(q))?2:0;
  const ok=(c:string)=>{const o=nums(c).map(n=>n%10);return o.every((v,i)=>i===0||v-o[i-1]===rule);};
  const good=q.choices!.filter(ok);if(good.length!==1)throw Error(`${good.length} fit`);return good[0];},
 'p2-diagram-relationship':q=>{
  const lab=(q.picture as FigurePicture).label,d=[...lab.matchAll(/Diagram (\d): top numbers (\d+|missing) and (\d+), bottom number (\d+|missing)/g)].map(x=>[x[2]==='missing'?NaN:Number(x[2]),Number(x[3]),x[4]==='missing'?NaN:Number(x[4])]);
  if(d.length!==3)throw Error('diagrams');
  const rules=[(a:number,b:number)=>a+b,(a:number,b:number)=>a-b,(a:number,b:number)=>a*b];
  const good=rules.filter(f=>d.slice(0,2).every(x=>f(x[0],x[1])===x[2])),found=new Set<number>();
  for(const f of good)for(let v=0;v<=1000;v++){const t=d[2];if(Number.isNaN(t[0])?f(v,t[1])===t[2]:f(t[0],t[1])===v)found.add(v);}
  if(good.length!==1||found.size!==1)throw Error('ambiguous');return [...found][0];},
 'p2-compare-prices':q=>{
  const rows=tab(q).rows.map(r=>[r[0],Number(r[1].slice(1))]),most=/most expensive/.test(q.prompt);
  const best=rows.reduce((a,b)=>most?(b[1]>a[1]?b:a):(b[1]<a[1]?b:a));
  if(rows.filter(r=>r[1]===best[1]).length!==1)throw Error('tie');return String(best[0]);},
};
export default checks;
