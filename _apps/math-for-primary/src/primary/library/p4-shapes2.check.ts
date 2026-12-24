import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const ctx=(q:Seen,i:number)=>(q.context??[])[i]??'';
const fig=(q:Seen)=>q.picture as FigurePicture;
const polys=(q:Seen,fills?:string[])=>fig(q).items.filter((i):i is Extract<FigureItem,{k:'poly'}>=>i.k==='poly'&&(!fills||fills.includes(i.fill??'none'))).map(i=>i.p);
const perim=(p:Pt[])=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+Math.hypot(b[0]-a[0],b[1]-a[1]);},0);
const bx=(p:Pt[])=>({x0:Math.min(...p.map(a=>a[0])),x1:Math.max(...p.map(a=>a[0])),y0:Math.min(...p.map(a=>a[1])),y1:Math.max(...p.map(a=>a[1]))});
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const dots=(q:Seen)=>fig(q).items.filter(i=>i.k==='dot').length;

const checks:Record<string,Check>={
 'p4-s2-moved-square':q=>{
  const [L,W]=nums(ctx(q,0)),[P]=nums(ctx(q,2)),poly=polys(q)[0],b=bx(poly);
  if(!near(perim(poly),P))throw Error('drawn outline does not have the stated perimeter');
  if(!near(b.y1,W))throw Error('height');
  const s=b.x1-L;
  // try every square size: stuck on a side adds two sides to the perimeter of the rectangle
  const fits=[];for(let t=1;t<W;t++)if(2*(L+W)+2*t===P)fits.push(t);
  if(fits.length!==1||fits[0]!==s)throw Error('square size not unique');
  return JSON.stringify([String(2*(L+W)),String(s*s)]);
 },
 'p4-s2-square-hole-side':q=>{
  const [A,B]=nums(ctx(q,0).replace(/ABCD|AB|BC/g,'')),[sh]=nums(ctx(q,1).replace(/Square Z/,'')),sol=[];
  for(let s=1;s<Math.min(A,B);s++)if(A*B-s*s===sh)sol.push(s);
  if(sol.length!==1)throw Error('no unique side');
  const sq=polys(q,['paper'])[0],b=bx(sq);if(!near(b.x1-b.x0,sol[0]))throw Error('drawn square differs');
  return sol[0];
 },
 'p4-s2-grid-rectangle-point':q=>{
  const A=nums(q.prompt)[0],items=fig(q).items,main=items.find(i=>i.k==='line'&&!i.thin) as Extract<FigureItem,{k:'line'}>,a=main.p[1][0]-main.p[0][0];
  const letters=items.filter((i):i is Extract<FigureItem,{k:'text'}>=>i.k==='text'&&/^[PQRS]$/.test(i.t)),hit=letters.filter(t=>near(a*(t.at[1]-main.p[0][1]),A)&&near(t.at[0],main.p[1][0]));
  if(hit.length!==1)throw Error('not exactly one point');return hit[0].t;
 },
 'p4-s2-wire-square-rectangle':q=>{
  const [T]=nums(ctx(q,0)),pic=fig(q),r=bx(polys(q)[0]),l=r.x1-r.x0,w=r.y1-r.y0,sol=[];
  for(let s=1;4*s<T;s++)if(4*s+2*(l+w)===T)sol.push(s);
  if(sol.length!==1)throw Error('side not unique');
  const [cl,cw]=nums(ctx(q,1));if(!near(cl,l)||!near(cw,w))throw Error('words differ from drawing');void pic;
  return /side/.test(q.prompt)?sol[0]:sol[0]*sol[0];
 },
 'p4-s2-symmetric-house':q=>{
  const [rc,tri]=polys(q),rb=bx(rc),W=rb.x1-rb.x0,H=rb.y1-rb.y0,top=W;
  // outline = rectangle + triangle − the shared base counted twice
  const P=perim(rc)+perim(tri)-2*top;
  const marked=fig(q).items.filter((i):i is Extract<FigureItem,{k:'side'}>=>i.k==='side').map(i=>({len:Math.hypot(i.b[0]-i.a[0],i.b[1]-i.a[1]),t:Number(i.t.replace(/[^\d.]/g,''))}));
  for(const x of marked)if(x.t>0&&!near(x.t,x.len)&&!near(x.t,x.len*2))throw Error(`label ${x.t} vs ${x.len}`);
  void H;return Math.round(P*1e6)/1e6;
 },
 'p4-s2-rectangle-perimeter-shaded':q=>{
  const b=nums(ctx(q,0))[0],[n,s]=nums(ctx(q,1)),sh=nums(ctx(q,2))[0],sol=[];
  for(let l=1;l<300;l++)if(l*b-n*s*s===sh)sol.push(l);
  if(sol.length!==1)throw Error('length not unique');
  const r=bx(polys(q,['shade'])[0]);if(!near(r.x1-r.x0,sol[0]))throw Error('drawn length differs');
  if(polys(q,['paper']).length!==n)throw Error('number of squares drawn');
  return 2*(sol[0]+b);
 },
 'p4-s2-two-squares-rectangle':q=>{
  const [A,B]=nums(ctx(q,1)),root=(v:number)=>{for(let i=1;i<=v;i++)if(i*i===v)return i;throw Error('not a square');};
  const a=root(A),b=root(B),big=bx(polys(q)[0]),small=bx(polys(q)[1]);
  if(!near(big.x1-big.x0,a)||!near(small.x1-small.x0,b))throw Error('drawing differs');
  if(/area of one/.test(q.prompt))return a*b;if(/perimeter/.test(q.prompt))return 4*(a+b);return (a+b)*(a+b);
 },
 'p4-s2-closed-path-markers':q=>{
  const c=ctx(q,0),d=dots(q);
  if(/rectangular field/.test(c)){const [,,gap]=nums(c);if(d*gap!==2*(nums(c)[0]+nums(c)[1]))throw Error('dots do not match the path');return d;}
  const [n,x]=nums(c);if(n!==d)throw Error('dots differ');
  return /How many|How far apart/.test(q.prompt)?(x/n):n*x;
 },
 'p4-s2-square-rectangle-area-ratio':q=>{
  const [sq,rc]=polys(q),a=bx(sq),r=bx(rc),sArea=(a.x1-a.x0)*(a.y1-a.y0),rArea=(r.x1-r.x0)*(r.y1-r.y0);
  if(!near(a.y1-a.y0,r.y1-r.y0))throw Error('not equally tall');
  const c=ctx(q,1),ratio=nums(c)[0];
  if(!near(rArea/sArea,ratio))throw Error('areas drawn differ from words');
  return /Rectangle R\?/.test(q.prompt)?r.x1-r.x0:r.x1-a.x0;
 },
 'p4-s2-corner-squares-cut':q=>{
  const poly=polys(q)[0],b=bx(poly);
  return Math.round(perim(poly)*1e6)/1e6+0*b.x0;
 },
};
export default checks;
