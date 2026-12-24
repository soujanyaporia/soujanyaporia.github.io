import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const ctx=(q:Seen,i:number)=>(q.context??[])[i]??'';
const fig=(q:Seen)=>q.picture as FigurePicture;
const polys=(q:Seen,fills:string[])=>fig(q).items.filter((i):i is Extract<FigureItem,{k:'poly'}>=>i.k==='poly'&&fills.includes(i.fill??'none')).map(i=>i.p);
const sides=(q:Seen)=>fig(q).items.filter((i):i is Extract<FigureItem,{k:'side'}>=>i.k==='side').map(i=>i.t);
const key=(x:number,y:number)=>`${x},${y}`;
/** Every unit cell covered by a set of axis-aligned rectangles. */
const cells=(rs:Pt[][])=>{const c=new Set<string>();for(const p of rs){const x0=Math.round(Math.min(...p.map(a=>a[0]))),x1=Math.round(Math.max(...p.map(a=>a[0]))),y0=Math.round(Math.min(...p.map(a=>a[1]))),y1=Math.round(Math.max(...p.map(a=>a[1])));for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++)c.add(key(x,y));}return c;};
const outline=(c:Set<string>)=>{let e=0;for(const k of c){const [x,y]=k.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!c.has(key(x+dx,y+dy)))e++;}return e;};
const only=(xs:number[])=>{if(xs.length!==1)throw Error(`${xs.length} answers`);return xs[0];};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const pair=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const choices=(q:Seen)=>((q as unknown as {choices:string[]}).choices);

const checks:Record<string,Check>={
 'p4-s3-overlap-area':q=>cells(polys(q,['a','b'])).size,

 'p4-s3-area-times-square':q=>{
  if(/cut into/.test(ctx(q,1))){
   const A=nums(ctx(q,0))[0],n=nums(ctx(q,1))[0],s=only(range(100).filter(x=>x*x===A));
   const cuts=fig(q).items.filter(i=>i.k==='line').length+1;if(cuts!==n)throw Error('strips');
   const w=s/n;return 2*(s+w);
  }
  const b=nums(ctx(q,3))[0];
  const A=/area of the square/.test(ctx(q,1))?nums(ctx(q,1))[0]:nums(ctx(q,1))[0]**2;
  const t=ctx(q,2),mult=/times/.test(t)?nums(t)[0]:/half/.test(t)?1/2:/third/.test(t)?1/3:1/4;
  return only(range(200).map(x=>x+1).filter(L=>Math.abs(L*b-mult*A)<1e-9));
 },

 'p4-s3-overlap-perimeter':q=>{
  const [a,b]=polys(q,['a','b']),ca=cells([a]),cb=cells([b]);
  if(/overlap\?|perimeter of the shaded overlap/.test(q.prompt)){const inter=new Set([...ca].filter(k=>cb.has(k)));return outline(inter);}
  const union=new Set([...ca,...cb]);
  const inter=[...ca].filter(k=>cb.has(k)).length,[w,h]=nums(ctx(q,(q.context??[]).length-1));
  if(inter!==w*h)throw Error('overlap does not match the text');
  return outline(union);
 },

 'p4-s3-wire-same-perimeter':q=>{
  const lens=sides(q).filter(t=>/^\d/.test(t)).map(t=>nums(t)[0]),sum=lens.reduce((x,y)=>x+y,0);
  if(/^\(a\)/.test(q.prompt)){const P=4*nums(ctx(q,0))[0];return pair(P,P-sum);}
  if(/square\?/.test(q.prompt))return sum/4;
  if(lens.length!==2)throw Error('rectangle sides');return 2*sum/3;
 },

 'p4-s3-square-frame':q=>{
  const rs=polys(q,['a','b','c','d']),c=cells(rs),xs=[...c].map(k=>Number(k.split(',')[0])),ys=[...c].map(k=>Number(k.split(',')[1])),S=Math.max(...xs)+1;
  if(Math.max(...ys)+1!==S)throw Error('frame is not square');
  const hole=[];for(let x=0;x<S;x++)for(let y=0;y<S;y++)if(!c.has(key(x,y)))hole.push([x,y]);
  const hx=hole.map(h=>h[0]),side=Math.max(...hx)-Math.min(...hx)+1;if(side*side!==hole.length)throw Error('hole is not square');
  const t=ctx(q,1);if(/perimeter/.test(t)&&nums(t)[0]!==4*S)throw Error('perimeter');if(/area/.test(t)&&nums(t)[0]!==S*S)throw Error('area');
  return /area of the picture/.test(q.prompt)?hole.length:side;
 },

 'p4-s3-fixed-perimeter-rectangles':q=>{
  const P=nums(ctx(q,0))[0],areas=range(P).map(x=>x+1).filter(a=>2*a<P).map(a=>a*(P/2-a));
  if(/smallest/.test(q.prompt))return Math.min(...areas);
  if(/greatest/.test(q.prompt))return Math.max(...areas);
  const ok=choices(q).filter(c=>areas.includes(Number(c)));return only(ok.map(Number));
 },

 'p4-s3-judge-area-perimeter':q=>{
  const [A,B]=polys(q,['a','b']).map(p=>({w:Math.max(...p.map(a=>a[0]))-Math.min(...p.map(a=>a[0])),h:Math.max(...p.map(a=>a[1]))-Math.min(...p.map(a=>a[1]))}));
  const ax=A.w*A.h,ay=B.w*B.h,px=A.w+A.h,py=B.w+B.h;
  const true_=(c:string)=>/same area and the same perimeter/.test(c)?ax===ay&&px===py:/same area but different/.test(c)?ax===ay&&px!==py:/same perimeter but different/.test(c)?px===py&&ax!==ay:/^A has the greater area and/.test(c)?ax>ay&&px>py:/^A has the greater area but/.test(c)?ax>ay&&px<py:/^B has the greater area but/.test(c)?ay>ax&&py<px:/^B has the greater area and/.test(c)?ay>ax&&py>px:false;
  const ok=choices(q).filter(true_);if(ok.length!==1)throw Error(`${ok.length} true statements`);return ok[0];
 },

 'p4-s3-area-and-side-difference':q=>{
  let A:number,d:number;
  if(/cut into/.test(ctx(q,0))){const [n,s]=nums(ctx(q,0));A=n*s*s;d=nums(ctx(q,1))[0];}else{A=nums(ctx(q,0))[0];d=nums(ctx(q,1))[0];}
  const b=only(range(A).map(x=>x+1).filter(x=>x*(x+d)===A)),L=b+d;
  return /perimeter/.test(q.prompt)?2*(L+b):L;
 },

 'p4-s3-corner-square-removed':q=>{
  const [P,sh]=nums(ctx(q,1)),[big]=polys(q,['shade']),S=Math.max(...big.map(a=>a[0]));
  if(4*S!==P)throw Error('figure');
  const small=only(range(100).filter(d=>S*S-d*d===sh));
  return /side/.test(q.prompt)?small:small*small;
 },

 'p4-s3-perimeter-equals-area':q=>{
  if(choices(q))return only(choices(q).map(Number).filter(c=>4*c===c*c));
  const l=sides(q).map(t=>nums(t)[0]);
  if(/side of Square B/.test(q.prompt)){const P=2*(l[0]+l[1]);return only(range(200).filter(s=>s*s===P));}
  const [s,B]=l,P=s*s;return only(range(200).filter(L=>2*(L+B)===P));
 },

 'p4-s3-square-folded-twice':q=>{
  const t=ctx(q,1),v=nums(t)[0],f=/perimeter/.test(t)?v/4:only(range(100).filter(x=>x*x===v));
  const u=only(range(300).filter(side=>(side/2)*(side/2)===f*f));
  return /perimeter/.test(q.prompt)?4*u:u*u;
 },

 'p4-s3-paths-across-field':q=>{
  const field=cells(polys(q,['a'])),paths=cells(polys(q,['shade'])),on=[...paths].filter(k=>field.has(k)).length;
  return /not covered/.test(q.prompt)?field.size-on:on;
 },

 'p4-s3-snail-over-bricks':q=>{
  const n=nums(ctx(q,0))[0],total=nums(ctx(q,2))[1],s=only(range(200).filter(x=>n*x*x===total));
  const line=fig(q).items.find((i):i is Extract<FigureItem,{k:'line'}>=>i.k==='line'&&!!i.arrow)!;
  let len=0;for(let i=1;i<line.p.length;i++)len+=Math.hypot(line.p[i][0]-line.p[i-1][0],line.p[i][1]-line.p[i-1][1]);
  return pair(s*s,Math.round(len));
 },

 'p4-s3-fold-and-cut':q=>{
  const [L,B]=nums(ctx(q,0)),[a,b]=nums(ctx(q,1)),twice=/again/.test(ctx(q,0));
  let left=0;for(let x=0;x<L;x++)for(let y=0;y<B;y++){const fx=Math.min(x+.5,L-x-.5),fy=twice?Math.min(y+.5,B-y-.5):y+.5;if(!(fx<a&&fy<b))left++;}
  return left;
 },

 'p4-s3-whole-pieces-to-cover':q=>{
  const t0=nums(ctx(q,0)),[L,B]=t0,s=t0.length===3?t0[2]:nums(ctx(q,1))[0];
  let nl=0,nb=0;for(let x=0;x<L;x+=s)nl++;for(let y=0;y<B;y+=s)nb++;
  return /cost/.test(q.prompt)?nl*nb*nums(ctx(q,1))[0]:nl*nb;
 },

 'p4-s3-two-rectangles-shared-side':q=>{
  const [Aq,Ar]=nums(ctx(q,2)),d=nums(ctx(q,3))[0];
  const l=only(range(200).map(x=>x+1).filter(l=>Aq%l===0&&l*(Aq/l+d)===Ar)),bq=Aq/l,H=2*bq+d;
  if(/perimeter/.test(q.prompt)){
   const all=polys(q,['a','b','c']).flat(),w=Math.max(...all.map(a=>a[0])),h=Math.max(...all.map(a=>a[1]));
   if(w!==l+H||h!==H)throw Error('figure');return 2*(w+h);
  }
  return H*H;
 },

 'p4-s3-flags-around-square':q=>{
  const ring=(n:number)=>{const s=new Set<string>();for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i===0||j===0||i===n-1||j===n-1)s.add(key(i,j));return s.size;};
  if(/each side of the field\?/.test(q.prompt)){const total=nums(ctx(q,0))[0];return only(range(100).map(x=>x+2).filter(n=>ring(n)===total));}
  return ring(nums(ctx(q,1))[0]);
 },
};
export default checks;
