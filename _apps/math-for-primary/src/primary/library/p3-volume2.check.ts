import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
/** Lengths in cm from text such as "1 m 67 cm", "1 m" or "14 cm". */
function lens(t:string):number[]{const out:number[]=[];for(const r of t.matchAll(/(\d+) m(?: (\d+) cm)?(?![a-zA-Zℓ])|(\d+) cm/g))out.push(r[3]!==undefined?Number(r[3]):Number(r[1])*100+(r[2]?Number(r[2]):0));return out;}
/** Masses in grams from "2 kg 200 g", "1 kg" or "900 g". */
function grams(t:string):number[]{const out:number[]=[];for(const r of t.matchAll(/(\d+) kg(?: (\d+) g)?(?![a-zA-Z])|(\d+) g(?![a-zA-Z])/g))out.push(r[3]!==undefined?Number(r[3]):Number(r[1])*1000+(r[2]?Number(r[2]):0));return out;}
/** Volumes in mℓ from "1 ℓ 200 mℓ", "2 ℓ" or "450 mℓ". */
function mls(t:string):number[]{const out:number[]=[];for(const r of t.matchAll(/(\d+) ℓ(?: (\d+) mℓ)?|(\d+) mℓ/g))out.push(r[3]!==undefined?Number(r[3]):Number(r[1])*1000+(r[2]?Number(r[2]):0));return out;}
const ordinals=(t:string)=>[...t.matchAll(/(\d+)(?:st|nd|rd|th) (red|blue)/g)].map(x=>[Number(x[1]),x[2]] as [number,string]);

const checks:Record<string,Check>={
 'p3-cuts-equal-pieces':q=>{
  const t=ctx(q);
  if(/How many cuts/.test(q.prompt)){const [a,p]=nums(t),L=/\d+ m long/.test(t)?a*100:a;let cuts=0;for(let pos=p;pos<L;pos+=p)cuts++;return cuts;}
  if(/at first/.test(q.prompt)){const [c,p]=nums(t);let L=0;for(let i=0;i<=c;i++)L+=p;return L;}
  const [L,c]=nums(t);const hits=[];for(let p=1;p<=L;p++)if(p*(c+1)===L)hits.push(p);return only(hits);
 },
 'p3-blocks-height':q=>{
  const t=ctx(q),k=Number(/(\d+) identical/.exec(t)![1]),h=lens(t);
  if(/height of one/.test(q.prompt)){const [Ha,Hb]=h,sol=[];for(let x=1;x<=Ha;x++)if(Hb+k*x===Ha)sol.push(x);return only(sol);}
  if(/taller than/.test(q.prompt)){const [Hb,x,Ha]=h;let stack=0;for(let i=0;i<k;i++)stack+=x;return Hb+stack-Ha;}
  const [x,T]=h;let stack=0;for(let i=0;i<k;i++)stack+=x;return T-stack;
 },
 'p3-whole-capacity-from-part':q=>{
  const t=ctx(q),d=/half/.test(t)?2:/third/.test(t)?3:4,n=nums(t),F=/cups/.test(t)?n[0]*n[1]:n[0];let w=0;for(let i=0;i<d;i++)w+=F;return w;
 },
 'p3-spaced-end-lengths':q=>{
  const t=ctx(q),n=nums(t);
  if(/How many/.test(q.prompt)){const [L,d,e]=n;let c=0;for(let x=e;x<=L-e;x+=d)c++;return c;}
  const [k,d,e]=n,last=/at the start of the path/.test(t)?(k-1)*d:e+(k-1)*d;
  return /lamps/.test(t)?last+e:last+e;
 },
 'p3-chain-of-fills':q=>{const n=nums(ctx(q));let v=n[0];for(const f of n.slice(1))v*=f;return v/1000;},
 'p3-container-enough-space':q=>{
  const W=nums(ctx(q))[0],t=q.picture as {rows:string[][]},ok=t.rows.filter(r=>Number(r[2])-Number(r[1])>=W).map(r=>`Container ${r[0]}`);return only(ok);
 },
 'p3-mark-level-on-jug':q=>{
  const f=q.picture as {items:{k:string;at?:[number,number];t?:string;p?:[number,number][]}[]};
  const lab=f.items.filter(i=>i.k==='text'&&/^\d+ mℓ$/.test(i.t!)),[a,b]=lab,slope=(parseInt(b.t!)-parseInt(a.t!))/(b.at![1]-a.at![1]),val=(y:number)=>parseInt(a.t!)+(y-a.at![1])*slope;
  const t=ctx(q),target=/another/.test(t)?nums(t)[0]+nums(t)[1]:nums(q.prompt)[0];
  const hit=f.items.filter(i=>i.k==='text'&&/^[A-D]$/.test(i.t!)&&Math.abs(val(i.at![1])-target)<1e-6).map(i=>i.t!);return only(hit);
 },
 'p3-pick-items-total-mass':q=>{
  const rows=(q.picture as {rows:string[][]}).rows,mass=new Map(rows.map(r=>[r[0],grams(r[1])[0]])),target=grams(q.prompt)[0];
  const ok=q.choices!.filter(c=>c.split(/, | and /).reduce((t,w)=>t+mass.get(w)!,0)===target);return only(ok);
 },
 'p3-pour-until-target':q=>{
  const t=ctx(q),v=mls(t);
  if(/until Container B has/.test(t)){const [a,b,target]=v;let left=a,B=b;while(B<target){B++;left--;}return left;}
  const [a,b,cap]=v;let left=a,B=b;while(B<cap){B++;left--;}return left;
 },
 'p3-alternating-markers':q=>{
  const d=nums(q.context![0])[0],o=ordinals(q.prompt),pos=([n,c]:[number,string])=>c==='red'?(n-1)*d:(n-1)*d+d/2;return Math.abs(pos(o[0])-pos(o[1]));
 },
 'p3-posts-around-loop':q=>{
  const t=ctx(q),n=nums(t);
  if(/apart/.test(t)){const [L,W,d]=n,per=2*(L+W);let c=0;for(let x=0;x<per;x+=d)c++;return c;}
  const a=n[0],b=/each side/.test(t)?n[0]:n[1],pts=new Set<string>();for(let i=0;i<a;i++)for(let j=0;j<b;j++)if(i===0||j===0||i===a-1||j===b-1)pts.add(i+','+j);return pts.size;
 },
 'p3-empty-container-mass':q=>{const [F,H]=nums(ctx(q));const sol=[];for(let e=0;e<F;e++)if(e+(F-e)/2===H)sol.push(e);return only(sol);},
 'p3-faulty-scale-actual':q=>{
  const t=ctx(q),more=/more than/.test(t);
  if(/grams/.test(q.prompt)){const [x,r]=[nums(t)[0],grams(t.split('shows ').pop()!)[0]];return r-x;}
  const [x,r]=nums(t);return more?r-x:r+x;
 },
 'p3-one-of-each-two-sets':q=>{
  const [X,Y]=nums(ctx(q)),sol=[];for(let a=1;a<X;a++)for(let b=1;b<X;b++)if(a+2*b===X&&2*a+b===Y)sol.push(a+b);return only(sol);
 },
};
export default checks;
