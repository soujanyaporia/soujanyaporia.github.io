import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,Pt} from './figure';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
const items=(q:Seen)=>(q.picture as FigurePicture).items;
const WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const word=(s:string)=>{const i=WORDS.indexOf(s);if(i<0)throw Error('word '+s);return i;};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const simple=(n:number,d:number)=>{const g=gcd(n,d);return `${n/g}/${d/g}`;};
const perimeter=(p:Pt[])=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+Math.hypot(b[0]-a[0],b[1]-a[1]);},0);
const fracs=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
/** Rows of a picture graph: each label text at x = −9 and the circles level with it. */
const rows=(q:Seen)=>{const it=items(q);return it.flatMap(i=>i.k==='text'&&i.at[0]===-9?[{label:i.t,n:it.filter(c=>c.k==='circle'&&Math.abs(c.c[1]-i.at[1])<.01).length}]:[]);};
const rowOf=(q:Seen,label:string)=>{const r=rows(q).filter(x=>x.label===label);if(r.length!==1)throw Error('row '+label);return r[0].n;};
const key=(q:Seen)=>Number(ctx(q).match(/stands for (\d+)/)![1]);
const one=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};

const checks:Record<string,Check>={
 'p2-mixed2-wire-shapes':q=>{
  const used=items(q).filter(i=>i.k==='poly').reduce((s,i)=>s+perimeter((i as {p:Pt[]}).p),0),left=nums(q.context![1])[0];
  return JSON.stringify([String(Math.round(used)),String(Math.round(used)+left)]);
 },
 'p2-mixed2-race-gap':q=>{
  const R=nums(q.context![0])[0],[a,b]=nums(q.context![1]);
  if(/How far had/.test(q.prompt)){let at=R-a;return at-b;}
  if(/apart/.test(q.prompt)){const pos=[R-a,b];return Math.abs(pos[0]-pos[1]);}
  return R-(a-b);
 },
 'p2-mixed2-like-fractions-more':q=>{
  const f=fracs(ctx(q)),d=f[0][1],a=f[0][0];
  if(/left/.test(q.prompt)){const k=f[1][0];let eaten=0;for(let i=0;i<a;i++)eaten++;for(let i=0;i<a+k;i++)eaten++;return simple(d-eaten,d);}
  if(/more than/.test(q.prompt)){let n=0;for(let i=f[1][0];i<a;i++)n++;return simple(n,d);}
  return simple(a+f[1][0],d);
 },
 'p2-mixed2-half-of-half':q=>{
  const c=q.context!,n=word(c[0].match(/into (\w+) equal/)![1]),k=word(c[1].match(/(?:among|into) (\w+)/)![1]);
  let small=0;for(let piece=0;piece<n;piece++)for(let j=0;j<k;j++)small++;
  return `1/${small}`;
 },
 'p2-mixed2-fraction-equalise':q=>{
  const f=fracs(ctx(q)),d=f[0][1],side=f[0][0],t=f[1][0],br=d-side-t;
  for(let g=0;g<=t;g++)if(t-g===br+g)return simple(g,d);
  throw Error('no equal share');
 },
 'p2-mixed2-bottles-container':q=>{
  const p=q.picture as unknown as {parts:number;filled:number},b=nums(q.context![1])[0];
  if(/not filled/.test(q.prompt))return simple(p.parts-p.filled,p.parts);
  let per=0;while(per*p.filled<b)per++;if(per*p.filled!==b)throw Error('uneven');
  return /whole/.test(q.prompt)?per*p.parts:per*(p.parts-p.filled);
 },
 'p2-mixed2-minutes-past-to':q=>{
  if(q.picture&&(q.picture as {type:string}).type==='clock'){const mm=(q.picture as unknown as {minutes:number}).minutes%60;return JSON.stringify([String(mm),String(60-mm)]);}
  if(/^\(a\)/.test(q.prompt)){const mm=Number(ctx(q).match(/[.:](\d\d)/)![1]);return JSON.stringify([String(mm),String(60-mm)]);}
  const m=ctx(q).match(/at (\d+) minutes (past|to) (\d+) o'clock in the (morning|afternoon)/)!,mins=Number(m[1]),h=Number(m[3]);
  const total=(h*60)+(m[2]==='past'?mins:-mins),hh=Math.floor(total/60),mm=total%60;
  return `${hh}.${String(mm).padStart(2,'0')} ${m[4]==='morning'?'a.m.':'p.m.'}`;
 },
 'p2-mixed2-complete-graph':q=>{
  const c=ctx(q),k=key(q),total=Number(c.match(/by all 5 teams is (\d+)/)![1]);
  const r=rows(q),known=r.filter(x=>x.n>0),unknown=r.filter(x=>x.n===0).map(x=>x.label);
  const m=c.match(/(\w+ \w) scored (\d+) more \w+ than (\w+ \w)\./)!,least=c.match(/(\w+ \w) scored the least/)![1],e=Number(m[2])/k;
  const sols:Record<string,number>[]=[];
  const go=(i:number,cur:Record<string,number>)=>{
   if(i===unknown.length){
    const sum=known.reduce((s,x)=>s+x.n,0)+Object.values(cur).reduce((s,x)=>s+x,0);if(sum*k!==total)return;
    if(cur[m[1]]!==cur[m[3]]+e)return;if(Object.values(cur).some(n=>n>9))return;
    const all=[...known.map(x=>[x.label,x.n] as [string,number]),...Object.entries(cur)];
    if(!all.every(([l,n])=>l===least||n>cur[least]))return;
    sols.push({...cur});return;
   }
   for(let n=1;n<=9;n++)go(i+1,{...cur,[unknown[i]]:n});
  };
  go(0,{});
  return one(sols)[q.prompt.match(/for (\w+ \w)\?/)![1]];
 },
 'p2-mixed2-redistribute-row':q=>{
  const k=key(q),r=rows(q),giver=q.context![1].split(' gives')[0],g=rowOf(q,giver)*k,others=r.filter(x=>x.label!==giver);
  let each=0;while(each*others.length<g)each++;if(each*others.length!==g)throw Error('uneven');
  const now=(l:string)=>rowOf(q,l)*k+each;
  if(/How many more/.test(q.prompt)){const m=q.prompt.match(/does (\w+) have than (\w+) now/)!;return now(m[1])-now(m[2]);}
  return now(q.prompt.match(/does (\w+) have now/)![1]);
 },
 'p2-mixed2-sum-category':q=>{
  const m=q.prompt.match(/as (\w+) and (\w+) together/)!,s=rowOf(q,m[1])+rowOf(q,m[2]);
  return one(rows(q).filter(x=>x.label!==m[1]&&x.label!==m[2]&&x.n===s)).label;
 },
 'p2-mixed2-transfer-multiple':q=>{
  const k=key(q),m=q.context![1].match(/^(\w+) gives some \w+ to (\w+)\. Then \w+ has (twice|three times) as many \w+ as (\w+)\./)!,mult=m[3]==='twice'?2:3;
  const G=rowOf(q,m[1])*k,B=rowOf(q,m[2])*k,T=rowOf(q,m[4])*k;let x=-1;
  for(let t=1;t<=G;t++)if(B+t===mult*T)x=t;if(x<0)throw Error('none');
  return /left/.test(q.prompt)?G-x:x;
 },
 'p2-mixed2-fewest-coins-change':q=>{
  const t=q.picture as unknown as {rows:string[][]},price=Number(ctx(q).match(/for \$(\d+\.\d\d)/)![1])*100,change=Math.round(500-price);
  const best=new Array(change+1).fill(Infinity);best[0]=0;
  for(const [name,count] of t.rows){const v=name==='$1'?100:Number(name.replace('¢',''));for(let i=0;i<Number(count);i++)for(let a=change;a>=v;a--)best[a]=Math.min(best[a],best[a-v]+1);}
  if(!isFinite(best[change]))throw Error('cannot make change');return best[change];
 },
 'p2-mixed2-unit-price-gap':q=>{
  const cost:Record<string,number>={};
  for(const m of ctx(q).matchAll(/(\d+) ([a-z ]+?)s cost \$(\d+)/g)){if(Number(m[3])%Number(m[1]))throw Error('uneven');cost[m[2]]=Number(m[3])/Number(m[1]);}
  const m=q.prompt.match(/1 ([a-z ]+) cost than 1 ([a-z ]+)\?/)!;return cost[m[1]]-cost[m[2]];
 },
 'p2-mixed2-affordable-pairs':q=>{
  const t=q.picture as unknown as {rows:string[][]},price=t.rows.map(r=>Number(r[1].replace('$',''))),b=nums(q.context![0])[0];let c=0;
  for(let mask=0;mask<1<<price.length;mask++){let bits=0,sum=0;price.forEach((p,i)=>{if(mask>>i&1){bits++;sum+=p;}});if(bits===2&&sum<=b)c++;}
  return c;
 },
};
export default checks;
