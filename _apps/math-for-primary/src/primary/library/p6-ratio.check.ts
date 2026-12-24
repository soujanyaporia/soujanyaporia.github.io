import type {Check,Seen} from './check';
import {nums} from './check';

/** Every answer is found again by trying whole numbers until the story fits. */
const words=(q:Seen)=>(q.context??[]).join(' ');
const all=(q:Seen)=>`${words(q)} ${q.prompt}`;
/** Simplest form, found by trying every divisor. */
const sr=(...v:number[])=>{for(let g=Math.max(...v);g>0;g--)if(v.every(x=>Math.abs(x/g-Math.round(x/g))<1e-9))return v.map(x=>Math.round(x/g)).join(' : ');throw Error('no ratio');};
/** The only value in 1…max that passes. */
const only=(max:number,ok:(n:number)=>boolean,step=1)=>{const found:number[]=[];for(let i=1;i*step<=max;i++)if(ok(i*step))found.push(i*step);if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const same=(a:number,b:number)=>Math.abs(a-b)<1e-7;
/** a : b holds for x and y. */
const is=(x:number,y:number,a:number,b:number)=>x>=0&&y>=0&&same(x*b,y*a);

const checks:Record<string,Check>={
 'p6-ratio-part-and-rest':q=>{
  if(q.picture){const rows=(q.picture as {rows:string[][]}).rows,asked=rows.map(r=>q.prompt.includes(r[0]));if(asked.some(x=>!x))throw Error('rows');let rest=0;for(const [,n] of rows.slice(1))rest+=Number(n);return sr(Number(rows[0][1]),rest);}
  const [total,part]=nums(words(q)),other=only(total,n=>n+part===total);return sr(other,/total number/.test(q.prompt)?total:part);
 },
 'p6-ratio-equal-fractions':q=>{
  const n=nums(words(q));
  if(/times/.test(words(q))){const [a,b,t]=n,y=a*b*t,x=only(y*b*t*4,x=>x*a===t*y*b);return sr(x,y);}
  const [a,b,c,d,total]=n,x=b*d*c,y=only(100000,y=>x*a*d===y*c*b);
  if(total===undefined)return sr(x,y);
  return only(total,v=>v*a*d===(total-v)*c*b);
 },
 'p6-ratio-difference-scale':q=>{
  const n=nums(words(q));
  if(/biscuit/.test(words(q))){const [n1,g1,n2,g2,diff]=n;for(let mass=1;mass<=200000;mass++)if(mass%g1===0&&mass%g2===0){const x=mass/g1*n1,y=mass/g2*n2;if(y-x===diff)return x+y;}throw Error('no dough');}
  if(/Group/.test(words(q))){const [a,b,c,d]=n,t=/twice/.test(words(q))?2:3,diff=n[n.length-1],more=/more boys/.test(words(q))?1:-1;
   return only(6000,T=>{const P=T/(1+t),Q=T-P,pb=P*a/(a+b),qb=Q*c/(c+d);return Number.isInteger(P)&&Number.isInteger(pb)&&Number.isInteger(qb)&&more*((pb+qb)-(T-pb-qb))===diff;});}
  const diff=n[0];
  if(/times as much/.test(words(q))){const k=n[1];return only(diff*10,T=>{const b=T/(k+1);return same(k*b-b,diff);});}
  const [,a,b,c,d]=n;return only(20000,T=>{const x=(T+diff)/2,y=(T-diff)/2;return y>0&&same(x*a/b,y*c/d);});
 },
 'p6-ratio-transfer':q=>{
  const n=nums(words(q));
  if(/same amount/.test(words(q))){const [a,b,x]=n;return only(20000,T=>{const A=T*a/(a+b),B=T-A;return Number.isInteger(A)&&A-x===B+x;});}
  if(/altogether/.test(words(q))){const [T,x,p,r]=n;return only(T,A=>is(A-x,T-A+x,p,r));}
  const [a,b,diff,p,r]=n;let A=0;A=only(20000,v=>is(v,v-diff,a,b));const T=2*A-diff;return only(A,x=>is(A-x,T-A+x,p,r));
 },
 'p6-ratio-linked-total':q=>{
  const n=nums(words(q)),s=words(q);let A:number,B:number,C:number;
  if(/% more/.test(s)){B=100;A=B+n[0];C=B-n[1];}
  else if(/times as many/.test(s)){B=1;A=n[0]*B;C=n[1]*A;}
  else{const [a,b,c,d]=n;B=b*d;A=only(1000,x=>is(x,B,a,b));C=only(1000,x=>is(x,B,c,d));}
  return /: total/.test(q.prompt)?sr(A,B,A+B+C):sr(C,A+B+C);
 },
 'p6-ratio-removal-final-total':q=>{
  const n=nums(words(q)),[a,b,c,x,y]=n,add=/received/.test(words(q))?n[5]:0,L=n[n.length-1];
  const k=only(5000,v=>{const u=v/y;return same((a+b+c-c*x/y)*u*1,L-add);});const u=k/y;
  return /at first/.test(q.prompt)?Math.round((a+b+c)*u):Math.round(c*u*x/y);
 },
 'p6-ratio-shares-and-difference':q=>{
  const n=nums(words(q));
  if(/grams/.test(q.prompt)){const [a,b,kg]=n,g=Math.round(kg*1000);return only(g,x=>is(x,g-x,a,b));}
  if(/stamps/.test(q.prompt)){const [T,x,y]=n,A=only(T,A=>same(A*(x/y),T-A));return 2*A-T;}
  const [T,a,b]=n,A=only(T,A=>is(A,T-A,a,b));return 2*A-T;
 },
 'p6-ratio-from-fraction':q=>{
  const n=nums(words(q));
  if(/not sold/.test(words(q)))return sr(100,100-n[0]);
  if(/times/.test(words(q))){const [w,a,b]=n;return sr(w*b+a,b);}
  const [a,b]=n;return sr(b-a,a);
 },
 'p6-ratio-reverse-changes':q=>{
  const n=nums(words(q));
  if(/clips/.test(words(q))){const [T,x,pc,a,b]=n;const blue=only(T,B=>{const given=B*pc/100;return Number.isInteger(given)&&is(T-B-x,B-given,a,b);});return blue*pc/100;}
  if(/mass/.test(words(q))){const [T,up,down]=n;return only(T,b=>{const bEnd=b+up,cEnd=bEnd/2,c=cEnd+down,a=2*bEnd/2;return a+b+c===T;});}
  const [T,s,t,p,r]=n;return only(T,A=>is(A-s,T-A-t,p,r));
 },
 'p6-ratio-combined-shares':q=>{
  const s=words(q),n=nums(s);
  if(/swam/.test(s)){const [a,b,c,known]=n,u=only(5000,u=>c*u===known);return a*u+b*u;}
  if(/buttons/.test(s)){const [a,b,red]=n,gold=only(5000,g=>is(red,g,a,b));return gold+gold;}
  if(/club/.test(s)){const [p,w,x,y]=n;return only(5000,art=>is(art,art+x+y,p,w));}
  const [,a,b,c,cm]=n,u=only(5000,u=>c*u===cm);return (a+b)*u/100;
 },
 'p6-ratio-equal-removal':q=>{
  const s=words(q),n=nums(s);
  if(/left altogether/.test(s)){const [a,b,p,r,L]=n,A=only(L,v=>is(v,L-v,p,r)),B=L-A;return 2*only(20000,x=>is(A+x,B+x,a,b));}
  if(/At first, there were/.test(s)){const [T,a,b,p,r]=n,A=only(T,v=>is(v,T-v,a,b));return only(Math.min(A,T-A),x=>is(A-x,T-A-x,p,r));}
  const [a,b,x]=n,p=n[n.length-2],r=n[n.length-1];return only(20000,A=>is(A-x,A*b/a-x,p,r)&&Number.isInteger(A*b/a));
 },
 'p6-ratio-spend-and-give':q=>{
  const n=nums(words(q));
  if(/20%|spent \d+%/.test(words(q))){const [a,b,pc,s,p,r]=n,u=only(3000,u=>is(a*u*(100-pc)/100,b*u-s,p,r));return a*u*(100-pc)/100+b*u-s;}
  const [a,b,s,g,p,r]=n,u=only(3000,u=>a*u-s-g>0&&is(a*u-s-g,b*u+g,p,r));return /at the end/.test(q.prompt)?a*u-s-g:b*u;
 },
 'p6-ratio-fraction-transfer':q=>{
  const n=nums(words(q)),[a,b,x,y,gap]=n;
  const run=(u:number)=>{const A=a*u,B=b*u,mv=B*x/y;return {A:A+mv,B:B-mv,mv,T:A+B};};
  if(gap===undefined){const r=run(y);return sr(r.A,r.B);}
  const u=only(5000,u=>{const r=run(u);return same(r.A-r.B,gap);});return /altogether/.test(q.prompt)?run(u).T:run(u).mv;
 },
 'p6-ratio-chain':q=>{
  const n=nums(words(q));
  if(/price/.test(words(q))){const [x,y]=n;return sr(1,x*(y*1));}
  const [a,b,c,d]=n,K=b*c,J=only(5000,j=>is(j,K,a,b)),L=only(5000,l=>same(l*c/d,K));return sr(J,L);
 },
 'p6-ratio-equal-left-or-used':q=>{
  const [a,b,c,d]=nums(words(q));
  if(/sold/.test(words(q))){const left=(b-a)*(d-c),x=only(20000,x=>same(x*(b-a)/b,left)),y=only(20000,y=>same(y*(d-c)/d,left));return sr(x,y);}
  const used=(b-a)*(d-c),x=only(20000,x=>same(x-x*a/b,used)),y=only(20000,y=>same(y-y*c/d,used));return sr(2*used,x+y-2*used);
 },
 'p6-ratio-weighted-tickets':q=>{
  const s=words(q),n=nums(s);
  if(/senior/.test(s)){const [paid,,d,a,b,pc,pa,ps]=n;const T=only(5000,T=>{const c=T/d,rest=T-c,x=rest*a/(a+b);return Number.isInteger(c)&&Number.isInteger(x)&&c*pc+x*pa+(rest-x)*ps===paid;});return T/d;}
  const d=n[4],a=n[8],b=n[9],diff=n[11],sign=/\$50 tickets was/.test(s)?1:-1;
  const money=(T:number)=>{const z=T/d,rest=T-z,y=rest*a/(a+b),x=rest-y;return Number.isInteger(z)&&Number.isInteger(y)?[x,y,z]:null;};
  const T=only(20000,T=>{const m=money(T);return !!m&&sign*(m[2]*50-m[0]*20)===diff;});const [x,y,z]=money(T)!;return x*20+y*30+z*50;
 },
 'p6-ratio-two-removals':q=>{
  const [N,P,Q,w,x,y]=nums(words(q));const found=new Set<number>();
  for(let R=N;R<=600;R++)for(let B=w+1;B<=600;B++)if(is(R-N,B,P,Q)&&is(R,B-w,x,y))found.add(R+B);
  if(found.size!==1)throw Error('boxes '+[...found]);return [...found][0];
 },
 'p6-ratio-added-difference':q=>{
  const n=nums(words(q));
  if(/tall/.test(words(q))){const h=Math.round(n[0]*100),H=h+n[1];return sr(H,h+H);}
  const [s,d]=n,l=s+d;return /total/.test(q.prompt)?sr(l,s+l):sr(l,s);
 },
 'p6-ratio-after-changes':q=>{
  const n=nums(words(q));
  if(/zoo/.test(words(q))){const [a,b,c,up,down]=n;return sr(a*100,b*100+b*up,c*100-c*down);}
  const [a,b,x,y]=n,B=b*y;let sold=0;for(let i=0;i<B;i+=y)sold+=x;return sr(a*y,B-sold);
 },
 'p6-ratio-price-quantity':q=>{
  const n=nums(words(q));
  if(/shirts/.test(words(q))){const [ms,mc,less,a,b]=n;const u=only(2000,u=>same(ms/(a*u)-mc/(b*u),less));return b*u;}
  const [p,a,r,b,extra]=n;
  if(/fraction/.test(q.prompt)){const money=p*r*a*b,c=money/p*a,v=money/r*b;for(let d=2;d<=c+v;d++)for(let k=1;k<d;k++)if(k*(c+v)===d*c)return `${k}/${d}`;throw Error('fraction');}
  const each=only(3000,k=>Number.isInteger(k/a)&&Number.isInteger(k/b)&&k/a*p-k/b*r===extra);return 2*each;
 },
 'p6-ratio-ages':q=>{
  const s=all(q),n=nums(words(q));
  if(/How old was/.test(q.prompt)){const [f,times]=n,k=nums(q.prompt)[0],child=f/times;const t=only(child,t=>f-t===k*(child-t));return f-t;}
  if(/In how many years/.test(s)){const k=n[0],c=n[1],times=nums(q.prompt)[0];return only(80,t=>k*c+t===times*(c+t));}
  const [y,future,times]=n,child=only(future,c=>c+y===future);return child+times*child;
 },
};
export default checks;
