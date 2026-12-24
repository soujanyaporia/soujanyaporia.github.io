import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const texts=(q:Seen)=>items(q).flatMap(i=>i.k==='text'?[i]:[]);
const bbox=(p:Pt[])=>{const x=p.map(a=>a[0]),y=p.map(a=>a[1]);return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y),x0:Math.min(...x)};};
const polys=(q:Seen)=>items(q).flatMap((i:FigureItem)=>i.k==='poly'?[i]:[]);
const HEAD:Record<string,number>={H:100,T:10,O:1};

const checks:Record<string,Check>={
 'p2-disc-equation':q=>{
  const heads=texts(q).filter(t=>t.t in HEAD).sort((a,b)=>b.at[1]-a.at[1]||a.at[0]-b.at[0]);
  const sets=Array.from({length:heads.length/3},()=>({total:0,crossed:0}));
  for(const c of items(q)){if(c.k!=='circle')continue;
   const below=heads.map((h,i)=>({h,i})).filter(x=>x.h.at[1]<c.c[1]),top=Math.max(...below.map(x=>x.h.at[1])),row=below.filter(x=>x.h.at[1]===top);
   const best=row.reduce((p,x)=>Math.abs(x.h.at[0]-c.c[0])<Math.abs(p.h.at[0]-c.c[0])?x:p);
   const v=HEAD[best.h.t],s=sets[Math.floor(best.i/3)];s.total+=v;if(c.dash)s.crossed+=v;}
  if(/second set/.test(q.prompt))return sets[1].total;
  if(/subtraction/.test(q.prompt)){const e=`${sets[0].total} − ${sets[0].crossed} = ${sets[0].total-sets[0].crossed}`;if(!q.choices?.includes(e))throw Error('no such choice');return e;}
  const e=`${sets[0].total} + ${sets[1].total} = ${sets[0].total+sets[1].total}`;if(!q.choices?.includes(e))throw Error('no such choice');return e;
 },
 'p2-three-cards-equation':q=>{
  const s=nums(ctx(q)),found=new Set<string>();let out=0;
  for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)for(let k=0;k<s.length;k++){if(k===i||k===j)continue;
   const add=/addition/.test(q.prompt),ok=add?s[i]+s[j]===s[k]:s[i]*s[j]===s[k];
   if(ok){found.add([i,j,k].join());out=s[k];}}
  if(found.size!==1)throw Error(`${found.size} triples`);return out;
 },
 'p2-cards-count-numbers':q=>{
  const p=q.prompt;let n=0;
  if(/3-digit/.test(p)){const d=nums(ctx(q).replace(/3-digit/g,'')).slice(0,3),even=/even/.test(p);
   for(const a of d)for(const b of d)for(const c of d){if(a===0||new Set([a,b,c]).size!==3)continue;const x=a*100+b*10+c;if((x%2===0)===even)n++;}
   // each card is a distinct place in a number, and the digits are all different
   return n;}
  const m1=p.match(/add up to (\d+)/),m2=p.match(/is (\d+) more/);
  for(let x=10;x<100;x++){const t=Math.floor(x/10),o=x%10;if(m1?t+o===Number(m1[1]):t-o===Number(m2![1]))n++;}
  return n;
 },
 'p2-pairs-from-total':q=>{
  const t=ctx(q),a=Number(t.match(/Each red \w+ has (\d+)/)![1]),b=Number(t.match(/Each blue \w+ has (\d+)/)![1]),T=Number(t.match(/There are (\d+) \w+ in all/)![1]),k=Number((t.match(/(\d+) more blue/)??[0,0])[1]);
  const sol:number[]=[];for(let n=1;n<=500;n++)if(a*n+b*(n+k)===T)sol.push(n);
  if(sol.length!==1)throw Error('answers');const n=sol[0];
  if(/in the blue/.test(q.prompt))return b*n;if(/many blue/.test(q.prompt))return n+k;return n;
 },
 'p2-queue-two-ranks':q=>{
  const t=ctx(q),ords=[...t.matchAll(/(\d+)(?:st|nd|rd|th)/g)].map(x=>Number(x[1])),a=ords[0];
  const c=Number(t.match(/There were (\d+) \w+ between/)![1]),second=a+c+1;
  const tot=t.match(/There were (\d+) people in the queue/);
  if(tot)return Number(tot[1])-second;
  const sentence=t.split('. ')[1]??'';const b=/second last/.test(sentence)?2:/last/.test(sentence)?1:ords[1];
  return second+b-1;
 },
 'p2-times-as-long-picture':q=>{
  const P=polys(q),sizes=P.map(p=>bbox(p.p));
  if(sizes.every(s=>Math.abs(s.w-1)<1e-9&&Math.abs(s.h-1)<1e-9)){const cols=new Map<number,number>();for(const s of sizes)cols.set(s.x0,(cols.get(s.x0)??0)+1);const v=[...cols.values()];if(v.length!==2)throw Error('towers');return Math.max(...v)/Math.min(...v);}
  const w=sizes.map(s=>s.w);if(w.length!==2)throw Error('strips');return Math.max(...w)/Math.min(...w);
 },
 'p2-choose-bar-model':q=>{
  const tags=texts(q).filter(t=>/^Model \d$/.test(t.t)),all=texts(q),t=ctx(q),n=nums(t.replace(/\$/g,''));
  const good=tags.map(tag=>{
   const band=all.filter(x=>{if(!/^(\$?\d+|\?)$/.test(x.t))return false;const own=tags.filter(g=>g.at[1]>=x.at[1]&&Math.abs(g.at[0]-x.at[0])<45).sort((a,b)=>(a.at[1]-x.at[1])-(b.at[1]-x.at[1]))[0];return own===tag;}).sort((a,b)=>b.at[1]-a.at[1]);
   const lab=(s:string)=>s.replace('$','');
   if(/in all/.test(q.prompt)){const [r1,mid,ext]=band.map(b=>lab(b.t));return r1===String(n[0])&&mid==='?'&&ext===String(n[1]);}
   if(/more/.test(t)){const [r1,...r2]=band;const row2=r2.sort((a,b)=>a.at[0]-b.at[0]).map(b=>lab(b.t));return lab(r1.t)===String(n[0])&&row2[0]==='?'&&row2[1]===String(n[1]);}
   const [top,...low]=band,lowS=low.sort((a,b)=>a.at[0]-b.at[0]).map(b=>lab(b.t));return lab(top.t)===String(n[0])&&lowS[0]===String(n[1])&&lowS[1]==='?';
  });
  const order=tags.map((g,i)=>({k:Number(g.t.slice(6)),ok:good[i]}));
  if(good.filter(Boolean).length!==1)throw Error('models');return order.find(o=>o.ok)!.k;
 },
 'p2-undo-division-clue':q=>{
  const t=ctx(q),n=nums(t);
  if(/Then I add/.test(t))return (n[2]-n[1])*n[0];
  if(/Then I divide/.test(t))return n[2]*n[1]*n[0];
  return n[0]*n[1]/nums(q.prompt)[0];
 },
 'p2-free-items-back':q=>{
  const t=ctx(q),[f,g]=nums(t.split('. ')[0]),F=nums(t.split('. ').slice(1).join('. ')).pop()!;
  let bought=-1;for(let n=g;n<=1000;n+=g)if(Math.floor(n/g)*f===F){bought=n;break;}
  if(bought<0)throw Error('no');return /altogether/.test(q.prompt)?bought+F:bought;
 },
 'p2-equal-transfer-back':q=>{
  const t=ctx(q),n=nums(t),known=n[0],mv=n[1],first=t.split(' has ')[0].replace(/^.*\. /,''),giver=/poured from Tank A/.test(t)?'Tank A':(t.match(/\. (\w+) gives/)![1]);
  const giverKnown=first===giver;let other=-1;
  for(let u=1;u<=500;u++){const g=giverKnown?known:u,r=giverKnown?u:known;if(g-mv===r+mv){other=u;break;}}
  if(other<0)throw Error('no');
  const end=giverKnown?known-mv:known+mv;
  if(/each/.test(q.prompt))return end;return other;
 },
 'p2-price-multiple-basket':q=>{
  const t=ctx(q),k=/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]),[,ne,nc,T]=t.match(/buys (\d+) \w+ and (\d+) \w+ for \$(\d+)/)!.map(Number);
  let u=-1;for(let x=1;x<=60;x++)if(x*(k*ne+nc)===T)u=x;if(u<0)throw Error('price');
  if(/^How much would/.test(q.prompt)){const [a,b]=nums(q.prompt);return u*(k*a+b);}
  const dear=t.match(/^A (\w+) costs/)![1];return q.prompt.includes(dear)?k*u:u;
 },
 'p2-two-numbers-sum-clue':q=>{
  const t=ctx(q),[S,x]=nums(t),sol:number[][]=[];
  for(let a=1;a<S;a++){const b=S-a;if(a>=b)continue;if(/product/.test(t)?a*b===x:b%x===0)sol.push([a,b]);}
  if(sol.length!==1)throw Error('pairs');return JSON.stringify(sol[0].map(String));
 },
 'p2-combine-digit-values':q=>{
  const p=q.prompt,n=nums(p),val=(num:number,d:number)=>{const s=String(num),i=s.indexOf(String(d));return d*10**(s.length-1-i);};
  if(/numbers/.test(p))return val(n[1],n[0])+val(n[2],n[0]);
  const A=val(n[2],n[0]),B=val(n[2],n[1]);return /difference/.test(p)?Math.abs(A-B):A+B;
 },
 'p2-sum-odd-between':q=>{
  const [lo,hi]=nums(q.prompt),odd=/odd/.test(q.prompt);let s=0;for(let x=lo+1;x<hi;x++)if((x%2===1)===odd)s+=x;return s;
 },
 'p2-fewest-to-share':q=>{
  const [have,n]=nums(ctx(q).split('. ')[0]);let k=0;while((have+k)%n!==0||k===0)k++;return k;
 },
 'p2-count-a-digit-written':q=>{
  const [a,b]=nums(ctx(q)),d=q.prompt.match(/digit (\d)/)![1];let c=0;for(let x=a;x<=b;x++)for(const ch of String(x))if(ch===d)c++;return c;
 },
};
export default checks;
