import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Each question is solved again from the words and the drawing: by searching, counting cells, or reading the picture's own coordinates. */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const ctx=(q:Seen,i:number)=>q.context![i];
const tidy=(n:number)=>Number(n.toFixed(6));
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('answers that fit: '+list.join(' / '));return list[0];};
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i]:[]);
const dist=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const shoelace=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*y;},0))/2;
const ringLength=(p:Pt[])=>p.reduce((s,a,i)=>s+dist(a,p[(i+1)%p.length]),0);
const PI22=22/7;

/** Perimeter of the union of drawn polygons: every edge drawn once counts, every edge drawn twice is inside. */
function outsideEdges(ps:Pt[][]){
 const seen=new Map<string,[Pt,Pt,number]>(),key=(p:Pt)=>`${p[0].toFixed(4)},${p[1].toFixed(4)}`;
 for(const p of ps)p.forEach((a,i)=>{const b=p[(i+1)%p.length],k=[key(a),key(b)].sort().join('|');const e=seen.get(k);seen.set(k,[a,b,(e?.[2]??0)+1]);});
 return [...seen.values()].filter(e=>e[2]===1).reduce((s,e)=>s+dist(e[0],e[1]),0);
}
function hull(pts:Pt[]):Pt[]{
 const p=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o:Pt,a:Pt,b:Pt)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo:Pt[]=[],up:Pt[]=[];
 for(const x of p){while(lo.length>1&&cross(lo[lo.length-2],lo[lo.length-1],x)<=1e-9)lo.pop();lo.push(x);}
 for(const x of [...p].reverse()){while(up.length>1&&cross(up[up.length-2],up[up.length-1],x)<=1e-9)up.pop();up.push(x);}
 return [...lo.slice(0,-1),...up.slice(0,-1)];
}
const evalAt=(f:(y:number)=>number,g:(y:number)=>number)=>[1,2,3,7,50].every(y=>Math.abs(f(y)-g(y))<1e-9);

const checks:Record<string,Check>={
 'p6-shapes3-breadth-from-area':q=>{
  if(/cut into two/.test(ctx(q,0))){const [A]=nums(ctx(q,0)),[p,r,wq]=nums(ctx(q,1)),wp=wq*p/r;return only(Array.from({length:500},(_,i)=>i+1).filter(b=>Math.abs(b*(wp+wq)-A)<1e-6));}
  const [A,L]=nums(q.context!.join(' '));return only(Array.from({length:2000},(_,i)=>i+1).filter(b=>b*L===A));},
 'p6-shapes3-circle-perimeter-scale':q=>{
  if(/three-quarter/.test(ctx(q,0))){const [T]=nums(ctx(q,1)),r=only(Array.from({length:100},(_,i)=>i+1).filter(r=>r*r===T));return tidy(270/360*2*PI22*r+2*r);}
  const [a,b,dA]=nums(ctx(q,1)),D=only(Array.from({length:300},(_,i)=>i+1).filter(d=>d*d*a===b*dA*dA));return `${dA+D}π`;},
 'p6-shapes3-folded-paper':q=>{
  if(!/circular/.test(ctx(q,0))){
   const m=/folded (in half|into (\d) equal layers)\. The folded strip is then folded (in half|into (\d) equal layers)/.exec(ctx(q,0))!,k=m[2]?Number(m[2]):2,j=m[4]?Number(m[4]):2,[a,b]=nums(ctx(q,1));return k*j*a*b;}
  const [R]=nums(ctx(q,0));
  const r=/semicircle of radius (\d+) cm/.test(ctx(q,1))?Number(/radius (\d+) cm/.exec(ctx(q,1))![1]):Number(/radius (\d+) cm/.exec(ctx(q,1))![1]);
  const centre:Pt=/semicircle/.test(ctx(q,1))?[nums(ctx(q,1)).at(-1)!,0]:[0,0];
  const images=new Set<string>();for(const sx of [1,-1])for(const sy of [1,-1])images.add(`${centre[0]*sx},${centre[1]*sy}`);
  return tidy(2*3.14*(R+images.size*r));},
 'p6-shapes3-assess-claim':q=>{
  const [a,k,p,s]=/AD = (\d+) cm, AB = (\d+)y cm and BJ = \((\d+)y \+ (\d+)\) cm/.exec(ctx(q,1))!.slice(1).map(Number),st=ctx(q,3);
  const perim=(y:number)=>k*y+2*(p*y+s)+k*y+a;
  let truth:boolean|undefined;
  const m1=/area of rectangle ABCD is (\d+)y/.exec(st),m2=/\((\d+)y \+ (\d+)\) cm/.exec(st),m3=/more than (\d+) cm/.exec(st);
  if(m1)truth=evalAt(y=>Number(m1[1])*y,y=>k*y*a);
  else if(m2)truth=evalAt(y=>Number(m2[1])*y+Number(m2[2]),perim);
  else if(m3){const N=Number(m3[1]),lo=perim(0.001)>N,hi=perim(1000)>N;if(lo!==hi)return 'Not possible to tell';truth=lo;}
  return truth?'True':'False';},
 'p6-shapes3-land-fractions':q=>{
  const f=[...ctx(q,0).matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]),[left,known]=nums(ctx(q,1)),[[p1,q1],[p2,q2]]=f;
  const T=only(Array.from({length:5000},(_,i)=>i+1).filter(t=>t*(q1-p1)*(q2-p2)===left*q1*q2));return T/known;},
 'p6-shapes3-equal-area-trapezium':q=>{
  const ps=polys(q)[0].p,w=Math.max(...ps.map(p=>p[0]))-Math.min(...ps.map(p=>p[0])),h=Math.max(...ps.map(p=>p[1]))-Math.min(...ps.map(p=>p[1])),area=shoelace(ps);
  if(Math.abs(area-w*h/2)>1e-6)throw Error('not a rhombus');
  if(q.choices)return only(q.choices.filter(c=>{const [x,y,hh]=nums(c);return Math.abs((x+y)*hh/2-area)<1e-9;}));
  const [a,b]=nums(ctx(q,0));return 2*area/(a+b);},
 'p6-shapes3-square-quarter-cut':q=>{
  const [Pq,Pl]=nums(ctx(q,1)),r=only(Array.from({length:300},(_,i)=>i+1).filter(r=>Math.abs(11*r/7+2*r-Pq)<1e-6)),s=only(Array.from({length:400},(_,i)=>i+1).filter(s=>Math.abs(4*s-2*r+11*r/7-Pl)<1e-6));
  return JSON.stringify([String(r),String(tidy(s*s-PI22*r*r/4))]);},
 'p6-shapes3-rectangles-round-square':q=>{
  const [P]=nums(ctx(q,1)),[D]=nums(ctx(q,2)),more=/greater/.test(ctx(q,2)),sol:number[]=[];
  for(let l=2;l<P;l++){const w=P/2-l;if(w<1||w>=l)continue;if((l-w)**2-4*l*w===(more?D:-D))sol.push(l-w);}
  return only(sol);},
 'p6-shapes3-kite-area':q=>shoelace(polys(q)[0].p),
 'p6-shapes3-four-part-areas':q=>{
  const t=items(q).flatMap(i=>i.k==='text'?[i]:[]),u=t.find(x=>x.t.includes('?'))!,others=t.filter(x=>x!==u);
  const opp=only(others.filter(x=>x.at[0]!==u.at[0]&&x.at[1]!==u.at[1])),adj=others.filter(x=>x!==opp);
  return adj.reduce((s,x)=>s*nums(x.t)[0],1)/nums(opp.t)[0];},
 'p6-shapes3-perimeter-change':q=>{
  const [d]=nums(ctx(q,0)),[pc]=nums(ctx(q,1));
  return only(Array.from({length:2000},(_,i)=>i+1).filter(PQ=>{const TQ=d/2;return Math.abs(TQ*100-pc*PQ)<1e-9;}).map(PQ=>PQ-d/2));},
 'p6-shapes3-equal-perimeter':q=>{
  const P=ringLength(polys(q)[0].p);
  if(q.choices)return only(q.choices.filter(c=>{const [a,b]=nums(c);return Math.abs(2*(a+b)-P)<1e-9;}));
  return P/2-nums(ctx(q,0))[0];},
 'p6-shapes3-overlap-outline':q=>{
  const [a,b]=polys(q),box=(p:Pt[])=>[Math.min(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[0])),Math.max(...p.map(x=>x[1]))];
  const A=box(a.p),B=box(b.p),inside=(x:number,y:number)=>[A,B].some(([x0,y0,x1,y1])=>x>=x0&&x<x1&&y>=y0&&y<y1);
  let edges=0;for(let x=-2;x<60;x++)for(let y=-2;y<60;y++)if(inside(x,y)){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!inside(x+dx,y+dy))edges++;}
  return edges;},
 'p6-shapes3-quadrants-cut':q=>{
  const [H,r]=nums(ctx(q,0)),[left]=nums(ctx(q,1)),L=(left+4*(PI22*r*r/4))/H;
  return /length of BC/.test(q.prompt)?L-2*r:L;},
 'p6-shapes3-tight-band':q=>{
  const circles=items(q).flatMap(i=>i.k==='circle'?[i]:[]),r=circles[0].r,h=hull(circles.map(c=>c.c));
  return tidy(ringLength(h)+2*3.14*r);},
 'p6-shapes3-rolled-tube':q=>{
  const t=ctx(q,1),n=nums(t);
  if(/circumference of the tube/.test(t))return 2*(n[0]+n[1]);
  if(/diameter of the tube/.test(t))return 2*(PI22*n[0]+n[1]);
  return (n[0]/2-n[1])/PI22;},
 'p6-shapes3-wire-framework':q=>{
  const total=items(q).flatMap(i=>i.k==='line'?[i]:[]).reduce((s,l)=>s+ringLength(l.p)/2,0),[v]=nums(ctx(q,1));
  return /length of one side/.test(q.prompt)?v/total:v*total;},
 'p6-shapes3-composite-perimeter':q=>tidy(outsideEdges(polys(q).map(p=>p.p))),
};
export default checks;
