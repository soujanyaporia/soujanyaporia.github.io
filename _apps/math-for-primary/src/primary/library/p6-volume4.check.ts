import type {Check,Seen} from './check';
import {nums} from './check';
/** Each answer is found again from the words and drawing alone, by counting, trying values or simulating. */
const text=(q:Seen)=>q.context!.join(' ');
type Item={k:string;p?:number[][];c?:number[];r?:number;t?:string};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const only=<T,>(list:T[])=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
const upTo=(n:number)=>Array.from({length:n},(_,i)=>i+1);
const clean=(x:number)=>Number(x.toFixed(3));
const area=(p:number[][])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
const BASE:Record<string,number>={cm:1,m:100,kg:1000,g:1,ℓ:1000,ml:1,km:1000};
/** Adds up every measure written in a sentence, in the smallest unit (cm, g or ml). */
const measure=(s:string)=>[...s.replace(/(\d),(?=\d{3})/g,'$1').matchAll(/(\d+(?:\.\d+)?) (cm|ml|kg|km|g|ℓ|m)(?![a-zℓ])/g)].reduce((t,x)=>t+Number(x[1])*BASE[x[2]],0);
const sentences=(q:Seen)=>text(q).split(/(?<=\.) /);

const checks:Record<string,Check>={
 'p6-v4-rearrange-cube':q=>{
  if(q.picture){const t=q.picture as unknown as {head:string[];rows:string[][]};
   const good=t.head.slice(1).filter((_,i)=>{const n=Number(t.rows[0][i+1]);return upTo(20).some(c=>c**3===n);});return only(good);}
  const n=nums(text(q))[0];let c=0;while((c+1)**3<=n)c++;return n-c**3;},
 'p6-v4-cubes-fill-tank':q=>{
  const t=text(q),[L,W,H]=nums(t.split('.')[0]),e=Number(t.match(/edges of (\d+) cm/)![1]);
  const fr=[...t.matchAll(/(\d+)\/(\d+) full/g)].map(x=>Number(x[1])/Number(x[2]));
  const before=/empty/.test(t)?0:fr[0],after=fr[fr.length-1],added=(after-before)*L*W*H;
    return only(upTo(60).filter(n=>Math.abs(n*e**3-added)<1e-6));},
 'p6-v4-stepped-block':q=>{
  const W=Number(text(q).match(/(\d+) cm wide/)![1]),its=items(q),poly=its.find(i=>i.k==='poly')!,dash=its.find(i=>i.k==='line')!;
  const solid=area(poly.p!)*W,whole=area(dash.p!.slice(0,4))*W;
  return clean(/cut away/.test(q.prompt)?whole-solid:solid);},
 'p6-v4-mixed-number-convert':q=>{
  const x=q.prompt.match(/(\d+) (\d+)\/(\d+) (km|kg|ℓ|m)/)!,small:Record<string,[string,number]>={km:['m',1000],kg:['g',1000],ℓ:['ml',1000],m:['cm',100]},[u,f]=small[x[4]];
  const v=clean((Number(x[1])+Number(x[2])/Number(x[3]))*f);
  if(q.choices)return only(q.choices.filter(c=>Number(c.replace(/,/g,'').split(' ')[0])===v&&c.endsWith(' '+u)));
  return v;},
 'p6-v4-whole-pieces-stock':q=>{
  const t=text(q),roll=Number(t.match(/(\d+(?:\.\d+)?) (cm|m) long/)![1])*(/ m long/.test(t)?100:1),[n,p]=(t.match(/needs (\d+) pieces of \w+, each (\d+) cm/)!).slice(1).map(Number);
  let y=0;for(let used=p;used<=roll;used+=p)y++;
  let rolls=0,left=n;while(left>0){rolls++;left-=y;}
  return /\(a\)/.test(q.prompt)?JSON.stringify([String(y),String(rolls)]):rolls;},
 'p6-v4-circumference-arranged':q=>{
  const pi=/22\/7/.test(q.prompt)?22/7:3.14,circles=items(q).filter(i=>i.k==='circle'),r=circles[0].r!;
  if(circles.length>1&&Math.abs(circles.length*2*r-nums(text(q))[1])>1e-9)throw Error('row');
  return clean(pi*2*r);},
 'p6-v4-cuboid-edges':q=>{
  const t=text(q),n=nums(t);
  if(/wire/.test(t))return 12*0+4*(n[0]+n[1]+n[2]);
  const [T,l,w]=n,h=only(upTo(300).filter(h=>4*(l+w+h)===T));
  return /volume/.test(q.prompt)?l*w*h:h;},
 'p6-v4-circles-in-sheet':q=>{
  const t=text(q),[A,B]=t.match(/measures (\d+) cm by (\d+) cm/)!.slice(1).map(Number),x=t.match(/(radius|diameter) of (\d+) cm/)!,d=x[1]==='radius'?2*Number(x[2]):Number(x[2]);
  let across=0,down=0;for(let at=0;at+d<=A;at+=d)across++;for(let at=0;at+d<=B;at+=d)down++;return across*down;},
 'p6-v4-fraction-of-measure':q=>{
  const x=q.prompt.match(/(\d+)\/(\d+) of (\d+) (ℓ|kg|km|m) in/)!,f=x[4]==='m'?100:1000;
  return clean(Number(x[1])*Number(x[3])*f/Number(x[2]));},
 'p6-v4-total-and-difference':q=>{const [a,b]=sentences(q);return clean(measure(a)-2*measure(b));},
 'p6-v4-overlapping-strips':q=>{
  const word=text(q).match(/^(Two|Three)/)![1],n=word==='Two'?2:3,o=Number(text(q).match(/(\d+) cm long/)![1]);
  const label=items(q).find(i=>i.k==='side'&&/ m$/.test(i.t!))!,total=Math.round(Number(label.t!.replace(' m',''))*100);
  return only(upTo(1000).filter(a=>n*a-(n-1)*o===total));},
 'p6-v4-wheel-marks':q=>{
  const starts=items(q).filter(i=>i.k==='poly').map(i=>Math.min(...i.p!.map(p=>p[0]))).sort((a,b)=>a-b),C=clean(starts[1]-starts[0]);
  return /diameter/.test(q.prompt)?clean(C*7/22):C;},
 'p6-v4-measure-left':q=>{const [a,b]=sentences(q);return clean(measure(a)-measure(b));},
 'p6-v4-faulty-scale':q=>{
  const [n,R1,k,R2,r]=nums(text(q)),b=(R1-R2)/k;let found:number[]=[];
  for(let e=0;e<=R1*1000;e+=5){const e1=e/1000;if(Math.abs(R1-e1-b/r-n*b)<1e-6)found.push(e1);}
  return clean(only(found));},
};
export default checks;
