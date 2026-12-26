import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Each question is solved again from the words and the drawing: by counting, trying every value, or reading the picture’s own coordinates. */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const ctx=(q:Seen,i:number)=>q.context![i];
const fix=(n:number)=>Number(n.toFixed(6));
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('answers that fit: '+list.join(' / '));return list[0];};
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i]:[]);
const shoelace=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*y;},0))/2;
const same=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const PI=3.14;

/** True when the segment from a to b passes through the inside of the square [0,s]². */
function crosses(a:Pt,b:Pt,s:number){
 let t0=0,t1=1;
 for(const i of [0,1]){
  const d=b[i]-a[i];
  if(Math.abs(d)<1e-12){if(a[i]<=1e-12||a[i]>=s-1e-12)return false;continue;}
  let ta=(0-a[i])/d,tb=(s-a[i])/d;if(ta>tb)[ta,tb]=[tb,ta];
  t0=Math.max(t0,ta);t1=Math.min(t1,tb);
 }
 return t1-t0>1e-9;
}

const checks:Record<string,Check>={
 'p6-shapes4-grid-equal-area':q=>{
  const tri=polys(q).find(p=>p.fill==='shade')!,T=shoelace(tri.p),f=/twice/.test(q.prompt)?2:/half/.test(q.prompt)?.5:1,target=T*f;
  return only(q.choices!.filter(c=>{const [x,y]=nums(c);return same(x*y,target);}));
 },
 'p6-shapes4-patterned-tiles':q=>{
  const [W,H,s]=nums(ctx(q,0)),nx=W/s,ny=H/s,A=PI*(s/2)**2,B=s*s-A;
  const total=(aOnEven:boolean)=>{let t=0;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)t+=((i+j)%2===0)===aOnEven?A:B;return t;};
  if(/smallest/.test(q.prompt))return fix(Math.min(total(true),total(false)));
  if(/corner of the floor/.test(ctx(q,1)))return fix(total(true));
  const a=total(true),b=total(false);if(!same(a,b))throw Error('counts differ');return fix(a);
 },
 'p6-shapes4-square-to-rectangle':q=>{
  const ps=polys(q),pieces=ps.slice(2);let area=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const p of pieces){area+=shoelace(p.p);for(const [x,y] of p.p){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
  if(!same(area,(x1-x0)*(y1-y0)))throw Error('pieces do not make a rectangle');
  const sq=shoelace(ps[0].p)+shoelace(ps[1].p);if(!same(sq,area))throw Error('area changed');
  return JSON.stringify([String(fix(area)),String(fix(2*((x1-x0)+(y1-y0))))]);
 },
 'p6-shapes4-ring-perimeter-difference':q=>{
  const semi=/semicircle/.test(ctx(q,0)),D=nums(ctx(q,1))[0];
  const found:number[]=[];
  for(let r2=2;r2<=80;r2++){const r=r2/2,pi=PI,arc=(R:number)=>pi*R*(semi?1:.5);
   const shaded=arc(2*r)+arc(r)+2*r,small=arc(r)+(semi?2*r:2*r);if(same(shaded-small,D))found.push(r);}
  const r=only(found),area=(semi?.5:.25)*PI*((2*r)**2-r*r);
  return JSON.stringify([String(fix(r)),String(fix(area))]);
 },
 'p6-shapes4-path-tiles':q=>{
  const n=nums(ctx(q,0)),m=nums(ctx(q,1));
  if(/How many/.test(q.prompt)){const [L,B,w,d]=[n[0],n[1],n[2],m[0]];let cells=0;const step=d;for(let x=-w;x<L+w-1e-9;x+=step)for(let y=-w;y<B+w-1e-9;y+=step)if(x<-1e-9||x>L-1e-9||y<-1e-9||y>B-1e-9)cells++;return cells;}
  const w=n[0],count=m[0],t=m[1],per=new Set<number>();
  for(let L=1;L<=200;L++)for(let B=1;B<=L;B++){const tiles=((L+2*w)*(B+2*w)-L*B)/(t*t);if(same(tiles,count))per.add(2*(L+B));}
  return only([...per]);
 },
 'p6-shapes4-shared-triangle':q=>{
  const n=nums(ctx(q,2)),p=n[0],qq=n.length===3?n[1]:n[0],x=n[n.length-1],found:number[]=[];
  const e=Math.sqrt(x*x-p*p),dist=Math.abs(p*qq-0*e)/x;
  if(qq*e>=x*x)throw Error('D is not on FG');
  found.push(fix(dist));
  return only(found);
 },
 'p6-shapes4-rectangle-in-quadrant':q=>{
  const r=polys(q).find(p=>p.fill==='b')!.p,[,A,,C]=r,d=Math.hypot(A[0]-C[0],A[1]-C[1]);
  if(/area/.test(q.prompt)){const [ac]=nums(ctx(q,2));if(Math.abs(ac-d)>1e-6)throw Error('AC does not match the drawing');return fix(3.14*d*d/4);}
  return fix(d);
 },
 'p6-shapes4-border-letter':q=>{
  if(q.choices){
   const [L]=nums(ctx(q,0)),[w]=nums(ctx(q,1)),val=(y:number)=>(L+2*w)*(y+2*w)-L*y;
   return only(q.choices.filter(c=>{const [a,b]=nums(c);return [1,2,5,11].every(y=>same(a*y+b,val(y)));}));
  }
  const [L,B,P]=nums(ctx(q,0)).concat(nums(ctx(q,1)));return only([...Array(80).keys()].map(i=>(i+1)/2).filter(r=>same(2*(L+2*r+B+2*r),P)));
 },
 'p6-shapes4-triangles-meet':q=>{
  const ps=polys(q);
  if(/total area/.test(q.prompt))return fix(ps.filter(p=>p.fill==='shade').reduce((s,p)=>s+shoelace(p.p),0));
  const marks=items(q).flatMap(i=>i.k==='text'?[i]:[]),mark=marks.find(t=>t.t==='?')!,[mx,my]=mark.at;
  const inside=(p:Pt[],[x,y]:Pt)=>{const s=(a:Pt,b:Pt)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]),d=[s(p[0],p[1]),s(p[1],p[2]),s(p[2],p[0])];return d.every(v=>v>=0)||d.every(v=>v<=0);};
  return fix(shoelace(only(ps.filter(p=>inside(p.p,[mx,my]))).p));
 },
 'p6-shapes4-tethered':q=>{
  const [s]=nums(ctx(q,0)),[L]=nums(ctx(q,1)),mid=/middle/.test(ctx(q,1)),S:Pt=mid?[s/2,s]:[0,s];
  const corners:Pt[]=[[0,0],[s,0],[s,s],[0,s]],nodes:Pt[]=[S,...corners],n=nodes.length,dd:number[][]=nodes.map((a,i)=>nodes.map((b,j)=>i===j?0:crosses(a,b,s)?1e9:Math.hypot(a[0]-b[0],a[1]-b[1])));
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)dd[i][j]=Math.min(dd[i][j],dd[i][k]+dd[k][j]);
  const step=0.1;let cells=0;
  for(let x=-L-s;x<L+2*s;x+=step)for(let y=-L-s;y<L+2*s;y+=step){const p:Pt=[x+step/2,y+step/2];if(p[0]>1e-9&&p[0]<s-1e-9&&p[1]>1e-9&&p[1]<s-1e-9)continue;
   let best=crosses(S,p,s)?1e9:Math.hypot(S[0]-p[0],S[1]-p[1]);
   for(let c=1;c<n;c++)if(!crosses(nodes[c],p,s))best=Math.min(best,dd[0][c]+Math.hypot(nodes[c][0]-p[0],nodes[c][1]-p[1]));
   if(best<=L)cells++;}
  const est=cells*step*step,t=/middle/.test(ctx(q,1))?L-s/2:L-s;
  const exact=mid?PI*(.5*L*L+.5*t*t):t>0?PI*(.75*L*L+.5*t*t):PI*.75*L*L;
  if(Math.abs(est-exact)/exact>0.02)throw Error(`sampled ${est.toFixed(2)} but formula gives ${exact.toFixed(2)}`);
  return fix(exact);
 },
 'p6-shapes4-frame-tiles':q=>{
  const n=nums(ctx(q,1))[0],t=/1 cm/.test(ctx(q,0))?1:nums(ctx(q,0))[0];let best=0;
  for(let L=3;L<=n;L++)for(let B=3;B<=L;B++)if(L*B-(L-2)*(B-2)===n)best=Math.max(best,(L-2)*(B-2));
  return best*t*t;
 },
 'p6-shapes4-corner-at-centre':q=>{
  const sh=polys(q).find(p=>p.fill==='shade')!;return fix(shoelace(sh.p));
 },
};
export default checks;
