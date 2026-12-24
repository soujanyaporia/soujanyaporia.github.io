import type {Check} from './check';
import {nums} from './check';
type It={k:string;p?:[number,number][];fill?:string};
const items=(q:{picture?:unknown}):It[]=>((q.picture as {items?:It[]}).items)??[];
const area=(p:[number,number][])=>{let s=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,v]=p[(i+1)%p.length];s+=x*v-u*y;}return Math.abs(s)/2;};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const all=(q:{context?:string[];prompt?:string;ask?:string}):string=>[...(q.context??[]),(q as {prompt:string}).prompt].join(' ');
const fracs=(t:string):[number,number][]=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
const simp=(n:number,d:number)=>{const g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const mix=(n:number,d:number)=>{const g=gcd(n,d);n/=g;d/=g;const w=Math.floor(n/d),r=n%d;return r?(w?`${w} ${r}/${d}`:`${r}/${d}`):String(w);};
const checks:Record<string,Check>={
 'p4-f2-linked-uses-left':q=>{
  const t=all(q),W=nums(q.context![0])[0],f=fracs(q.context![1]),[a,d]=f[0],[c,e]=f[1],more=/ more than /.test(q.context![1]);
  const D=d*e,first=a*(D/d),delta=c*(D/e),second=more?first+delta:first-delta;
  return mix(W*D-first-second,D)+(t?'':'');
 },
 'p4-f2-mixed-from-digits':q=>{
  const t=q.prompt,ds=(t.match(/digits (\d), (\d) and (\d)/)??[]).slice(1).map(Number),big=/greatest/.test(t);let best:[number,number,number]|null=null,bv=0;
  for(const w of ds)for(const n of ds)for(const d of ds){if(new Set([w,n,d]).size!==3||n>=d)continue;const v=w+n/d;if(!best||(big?v>bv:v<bv)){best=[w,n,d];bv=v;}}
  return `${best![0]} ${best![1]}/${best![2]}`;
 },
 'p4-f2-other-fraction-of-number':q=>{
  const t=all(q),f=fracs(t),[[a,b],[c,d]]=f.length>=2&&q.context!.length>1?[f[0],f[1]]:[f[0],f[1]];
  const rest=t.replace(/\d+\/\d+/g,' '),X=nums(rest)[0];let N=0;for(let n=1;n<=1000;n++)if(n*a/b===X)N=n;
  if(!N)throw Error('no whole');return N*c/d;
 },
 'p4-f2-smaller-group-after-share':q=>{
  const T=nums(q.context![0])[0],[[a,b]]=fracs(q.context![1]),mm=q.context![2].match(/(\d+) more (.+?) than (.+?)\./)!,gap=Number(mm[1]);
  const askB=q.prompt.includes(mm[2]);let found=-1;
  for(let c=1;c<T;c++){if(c+c+gap+T/b*a===T)found=askB?c+gap:c;}
  if(found<0)throw Error('none');return found;
 },
 'p4-f2-salary-saved':q=>{
  const t=q.context!,S=Number(t[0].match(/\$([\d,]+)/)![1].replace(/,/g,'')),[[a,b]]=fracs(t[0]),[[c,d]]=fracs(t[1]);
  const Y=S/a*b,rest=Y-S-Y*c/d,half=/half/.test(t[2]);return half?rest/2:rest/3;
 },
 'p4-f2-tiles-in-frame':q=>{
  const p=items(q).filter(i=>i.k==='poly'),frame=p.find(i=>i.fill==='none')!,tiles=p.filter(i=>i.fill==='a');
  let c=0;for(const t of tiles)c+=area(t.p!);const F=area(frame.p!),bare=/not covered/.test(q.prompt),top=bare?F-c:c,g=gcd(Math.round(top*100),Math.round(F*100));
  const [w,h]=nums(q.context![1]);if(Math.abs(w*h-F)>1e-9)throw Error('frame');
  return simp(Math.round(top*100)/g,Math.round(F*100)/g);
 },
 'p4-f2-midpoint-square-fraction':q=>{
  const p=items(q).filter(i=>i.k==='poly'),total=Math.max(...p.map(i=>area(i.p!)));let s=0;for(const i of p)if(i.fill==='shade')s+=area(i.p!);
  const n=Math.round(s*8/total*1e6)/1e6;if(!Number.isInteger(n))throw Error('not eighths');return simp(n,8);
 },
 'p4-f2-shade-decimal':q=>{
  const p=items(q).filter(i=>i.k==='poly'),n=p.length,sh=p.filter(i=>i.fill==='shade').length;
  if(/How many more/.test(q.prompt)){const dec=Number(q.prompt.match(/that (\d*\.?\d+) of/)![1]);return Math.round(dec*n)-sh;}
  return Math.round(sh/n*1e6)/1e6;
 },
};
export default checks;
