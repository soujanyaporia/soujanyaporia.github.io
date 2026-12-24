import type {Check} from './check';
import {nums} from './check';
type It={k:string;p?:[number,number][];fill?:string;a?:[number,number];b?:[number,number];t?:string};
const items=(q:{picture?:unknown}):It[]=>((q.picture as {items?:It[]}).items)??[];
const area=(p:[number,number][])=>{let s=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,v]=p[(i+1)%p.length];s+=x*v-u*y;}return Math.abs(s)/2;};
const per=(p:[number,number][])=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+Math.hypot(a[0]-b[0],a[1]-b[1]);},0);
/** Every printed length must match the length drawn. */
const sides=(q:{picture?:unknown})=>{for(const i of items(q))if(i.k==='side'){const d=Math.hypot(i.a![0]-i.b![0],i.a![1]-i.b![1]),t=nums(i.t!)[0];if(Math.abs(d-t)>1e-9)throw Error('label '+i.t+' drawn '+d);}};
const label=(q:{picture?:unknown},which:'h'|'v',skip=0)=>items(q).filter(i=>i.k==='side'&&(which==='h'?i.a![1]===i.b![1]:i.a![0]===i.b![0])).map(i=>nums(i.t!)[0])[skip];
const shaded=(q:{picture?:unknown})=>items(q).filter(i=>i.k==='poly'&&i.fill==='shade');
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const checks:Record<string,Check>={
 'p5-inner-rectangle':q=>{sides(q);const sh=shaded(q);if(sh.length!==1)throw Error('shade');
  if(/identical square tiles/.test(q.context![0])){const [n2,n,,p]=nums(q.context![0]),H=label(q,'v')!;const tiles=items(q).filter(i=>i.fill==='a').length;if(tiles!==n2)throw Error('tiles');const s=p/4;return n*s*(H-2*s);}
  return area(sh[0].p!);},
 'p5-midpoint-square-area':q=>{const [N]=nums(q.context![0]);const ps=items(q).filter(i=>i.k==='poly'&&!i.fill&&!(i as {thin?:boolean}).thin);const sh=shaded(q)[0].p!;return N*area(sh)/area(ps[0].p!);},
 'p5-count-grid-units':q=>{
  if(q.picture&&(q.picture as {type:string}).type==='table'){const t=q.picture as unknown as {rows:string[][]},h=t.rows[0].slice(1).map(Number),k=nums(q.context![0])[0];
   const cubes=new Set<string>();h.forEach((v,x)=>{for(let z=0;z<v;z++)cubes.add(`${x},0,${z}`);});let f=0;
   for(const c of cubes){const [x,y,z]=c.split(',').map(Number);for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1]])if(!cubes.has(`${x+dx},${y+dy},${z+dz}`))f++;}
   return f*k*k;}
  const k=nums(q.context![0])[0];let a=0;for(const i of shaded(q))a+=area(i.p!);return a*k*k;},
 'p5-overlap-fraction-areas':q=>{const c=q.context!;
  if(/base of/.test(c[0])){const [b,h]=nums(c[0]),[p,qq,r,s]=nums(c[1]);const T=b*h/2,x=T*p/qq;return x*s/r;}
  const n0=nums(c[0]),n1=nums(c[1]),p=n0[1],qq=n0[3],Z=n1[0],a=n1[1],b=n1[2];
  for(let x=1;x<=Z;x++)if(p*x+qq*x===Z){const T=2*x*b/a;return T-2*x;}throw Error('no x');},
 'p5-perimeter-find-length':q=>{sides(q);const poly=items(q).find(i=>i.k==='poly')!.p!,P=nums(q.context![0].replace(/^[^.]*\./,''))[0];
  if(/XY/.test(q.prompt)){if(Math.abs(per(poly)-P)>1e-9)throw Error('perimeter');return Math.max(...poly.map(p=>p[0]));}
  const L=label(q,'h')!,W=label(q,'v')!;const P2=nums(q.context![0]).at(-1)!;for(let s=1;s<L;s++)if(2*(L+W)+2*s===P2)return s;throw Error('none');},
 'p5-square-inside-frame':q=>{const [b,A]=[nums(q.context![0])[0],nums(q.context![0])[1]];let side=0,found=0;for(let s=1;s<200;s++)if((s+2*b)**2-s*s===A){side=s;found++;}if(found!==1)throw Error('not one');return /perimeter/.test(q.prompt)?4*side:side*side;},
 'p5-least-cards-square':q=>{const [l,w]=nums(q.context![0]);let n=1;while(n%l!==0||n%w!==0)n++;return /least number/.test(q.prompt)?n*n/(l*w):n;},
 'p5-most-pieces-in-board':q=>{const [L,W,a,b]=nums(q.context![0]);
  const f=(w:number,h:number,memo=new Map<number,number>()):number=>{if(w<=0||h<=0)return 0;const k=w*1000+h;if(memo.has(k))return memo.get(k)!;let best=0;if((w>=a&&h>=b)||(w>=b&&h>=a))best=1;
   for(let x=1;x<=w/2;x++)best=Math.max(best,f(x,h,memo)+f(w-x,h,memo));for(let y=1;y<=h/2;y++)best=Math.max(best,f(w,y,memo)+f(w,h-y,memo));memo.set(k,best);return best;};
  const g=f(L,W);if(g!==Math.floor(L*W/(a*b)))throw Error('not provably the most');return g;},
 'p5-fourth-subrectangle':q=>{const t=items(q).filter(i=>i.k==='text') as unknown as {t:string}[];const v:Record<string,number|null>={};for(const i of t){const k=i.t[0];v[k]=/\?/.test(i.t)?null:nums(i.t)[0];}
  const miss=Object.keys(v).find(k=>v[k]===null)!;const sols=new Set<number>(),ok=(k:string,x:number)=>k===miss||v[k]===x;
  for(let x1=1;x1<=48;x1++)for(let y1=1;y1<=48;y1++){if(!ok('A',x1*y1))continue;for(let x2=1;x2<=48;x2++){if(!ok('B',x2*y1))continue;for(let y2=1;y2<=48;y2++){if(ok('C',x1*y2)&&ok('D',x2*y2))sols.add(({A:x1*y1,B:x2*y1,C:x1*y2,D:x2*y2} as Record<string,number>)[miss]);}}}
  if(sols.size!==1)throw Error('more than one answer '+[...sols]);return [...sols][0];},
 'p5-triangle-areas-breadth':q=>{sides(q);const A=nums(q.context![0])[0];const ss=items(q).filter(i=>i.k==='side').map(i=>nums(i.t!)[0]);const [a,,c]=ss;
  let sum=0;for(const i of shaded(q))sum+=area(i.p!);if(Math.abs(sum-A)>1e-9)throw Error('drawn area');
  for(let b=1;b<=100;b++)if((a*b+c*b)/2===A)return b;throw Error('none');},
};
void gcd;
export default checks;
