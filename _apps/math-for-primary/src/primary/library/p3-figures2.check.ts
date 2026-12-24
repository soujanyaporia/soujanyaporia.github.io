import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:[number,number][];c?:[number,number]};
const items=(q:Seen)=>(q.picture as {items:Item[]}).items;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const pair=(...a:number[])=>JSON.stringify(a.map(String));
const period=(a:(string|null)[])=>{for(let p=1;p<a.length;p++)if(a.every((x,i)=>x===null||i+p>=a.length||a[i+p]===null||a[i+p]===x))return p;return a.length;};
const ordinal=(t:string)=>Number(t.match(/(\d+)(?:st|nd|rd|th)/)![1]);

const checks:Record<string,Check>={
 'p3-cycle-far-item':q=>{
  if(q.picture){
   const kind=(i:Item)=>i.k==='circle'?'circle':i.p!.length===3?'triangle':'square',cx=(i:Item)=>i.c?i.c[0]:i.p!.reduce((s,p)=>s+p[0],0)/i.p!.length;
   const seq=[...items(q)].sort((a,b)=>cx(a)-cx(b)).map(kind),p=period(seq),n=ordinal(q.prompt);
   return seq[(n-1)%p];
  }
  const seq=q.display!.replace(/…/g,'').trim().split(/,\s*|\s+/).filter(Boolean).map(x=>x==='☐'?null:x);
  if(/goes in the box/.test(q.prompt)){const p=period(seq),i=seq.indexOf(null);return (seq[(i+p)%seq.length]??seq[i-p]) as string;}
  const p=period(seq as string[]);
  if(/sum of the first/.test(q.prompt)){const n=Number(q.prompt.match(/first (\d+)/)![1]);let t=0;for(let i=0;i<n;i++)t+=Number(seq[i%p]);return t;}
  return seq[(ordinal(q.prompt)-1)%p] as string;
 },
 'p3-letter-line-pairs':q=>{
  const per=/perpendicular/.test(q.prompt),strokes=items(q).filter(i=>i.k==='line').map(i=>i.p!);
  const groups=new Map<number,[number,number][][]>();for(const s of strokes){const g=Math.floor(Math.min(s[0][0],s[1][0])/5);groups.set(g,[...(groups.get(g)??[]),s]);}
  let total=0;for(const g of groups.values())for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
   const [a,b]=[g[i],g[j]],ax=a[1][0]-a[0][0],ay=a[1][1]-a[0][1],bx=b[1][0]-b[0][0],by=b[1][1]-b[0][1];
   if(per?Math.abs(ax*bx+ay*by)<1e-9:Math.abs(ax*by-ay*bx)<1e-9)total++;}
  return total;
 },
 'p3-doubling-days':q=>{
  const t=text(q);
  if(q.picture){const row=(q.picture as {rows:string[][]}).rows[0].slice(1),a=Number(row[0]);if(Number(row[1])!==2*a)throw Error('not doubling');const [hi,lo]=[...q.prompt.matchAll(/(\d+)(?:st|nd|rd|th)/g)].map(x=>Number(x[1]));let x=a,hiv=0,lov=0;for(let d=1;d<=hi;d++){if(d===lo)lov=x;if(d===hi)hiv=x;x*=2;}return hiv-lov;}
  const a=nums(t.match(/\$(\d+)/)![0])[0];
  if(/take to save/.test(q.prompt)){const T=nums(q.prompt.match(/\$[\d,]+/)![0])[0];let tot=0,x=a,k=0;while(tot<T){tot+=x;x*=2;k++;}if(tot!==T)throw Error('not exact');return k;}
  if(/altogether/.test(q.prompt)){const n=nums(q.prompt.match(/first (\d+)/)![1])[0];let tot=0,x=a;for(let i=0;i<n;i++){tot+=x;x*=2;}return tot;}
  const n=ordinal(q.prompt);let x=a;for(let i=1;i<n;i++)x*=2;return x;
 },
 'p3-count-shape-kinds':q=>{
  const c={circle:0,triangle:0,square:0};for(const i of items(q)){if(i.k==='circle')c.circle++;else if(i.p!.length===3)c.triangle++;else c.square++;}
  if(/How many circles/.test(q.prompt))return c.circle;
  if(/more circles/.test(q.prompt))return c.circle-c.triangle-c.square;
  return c.triangle+c.square;
 },
 'p3-sum-of-two-before':q=>{
  const t=q.display!.split(', ').map(x=>/^\d+$/.test(x)?Number(x):null);
  for(let i=2;i<t.length;i++)if(t[i]!==null&&t[i-1]!==null&&t[i-2]!==null&&t[i]!==t[i-1]!+t[i-2]!)throw Error('rule');
  if(!t.some((x,i)=>i>=2&&x!==null&&t[i-1]!==null&&t[i-2]!==null))throw Error('rule not visible');
  for(let guard=0;guard<20&&t.includes(null);guard++)for(let i=0;i<t.length;i++)if(t[i]===null){
   if(i>=2&&t[i-1]!==null&&t[i-2]!==null)t[i]=t[i-1]!+t[i-2]!;
   else if(i>=1&&i+1<t.length&&t[i-1]!==null&&t[i+1]!==null)t[i]=t[i+1]!-t[i-1]!;
   else if(i+2<t.length&&t[i+1]!==null&&t[i+2]!==null)t[i]=t[i+2]!-t[i+1]!;
  }
  const idx=q.display!.split(', ').map((x,i)=>/^\d+$/.test(x)?-1:i).filter(i=>i>=0);
  return idx.length===1?t[idx[0]]!:pair(...idx.map(i=>t[i]!));
 },
 'p3-shared-corner-objects':q=>{
  const t=text(q),n=nums(t);
  const count=(per:number,sides:number)=>{const pts=new Set<string>();for(let s=0;s<sides;s++)for(let i=0;i<per;i++)pts.add(`${s+(i===per-1?1:0)}:${i===per-1?0:i}`.replace(`${sides}:`,'0:'));return pts.size;};
  if(/rectangular/.test(t)){const [a,b]=n,pts=new Set<string>();for(let i=0;i<a;i++){pts.add(`${i/(a-1)},0`);pts.add(`${i/(a-1)},1`);}for(let j=0;j<b;j++){pts.add(`0,${j/(b-1)}`);pts.add(`1,${j/(b-1)}`);}return pts.size;}
  const sides=/triangular/.test(t)?3:/square/.test(t)?4:/pentagonal/.test(t)?5:6;
  if(/on each side\?/.test(q.prompt)){for(let per=2;per<80;per++)if(count(per,sides)===n[0])return per;throw Error('none');}
  return count(n[0],sides);
 },
 'p3-periods-to-reach-total':q=>{
  const t=text(q),[a,d]=nums(q.context![0].replace(/first month|first day/,'')),T=nums(q.prompt.replace(/How many (months|days) does \w+ take to (save|make)/,''))[0];
  let tot=0,k=0,x=a;while(tot<T){tot+=x;x+=d;k++;}if(tot!==T)throw Error('not exact '+t);return k;
 },
 'p3-alternating-times-divide':q=>{
  const t=q.display!.split(', '),v=t.map(x=>/^\d+$/.test(x)?Number(x):null);
  const rate=(x:number,y:number)=>y>x?[y/x,1]:[1,x/y];
  const r0=rate(v[0]!,v[1]!),r1=rate(v[1]!,v[2]!);
  const step=(i:number,x:number)=>{const r=i%2===0?r0:r1;return x*r[0]/r[1];};
  const out:number[]=[];
  for(let i=1;i<v.length;i++){const x=step(i-1,v[i-1]!);if(!Number.isInteger(x))throw Error('whole');if(v[i]===null){v[i]=x;out.push(x);}else if(v[i]!==x)throw Error('rule');}
  return out.length===1?out[0]:pair(...out);
 },
 'p3-odd-term-out':q=>{
  const t=q.display!.split(', ').map(Number),n=t.length,diffs=t.slice(1).map((x,i)=>x-t[i]);
  const mode=(a:number[])=>{const c=new Map<number,number>();a.forEach(x=>c.set(x,(c.get(x)??0)+1));return [...c.entries()].sort((x,y)=>y[1]-x[1])[0][0];};
  const d=mode(diffs),start=mode(t.map((x,i)=>x-i*d)),bad=t.filter((x,i)=>x!==start+i*d);
  if(bad.length!==1||n<7)throw Error('one wrong');return bad[0];
 },
};
export default checks;
