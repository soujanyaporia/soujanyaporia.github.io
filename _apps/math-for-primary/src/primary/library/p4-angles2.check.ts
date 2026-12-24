import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const angles=(q:Seen)=>items(q).flatMap(i=>i.k==='angle'?[{t:i.t,size:i.reflex?360-angleOf(i.at,i.a,i.b):angleOf(i.at,i.a,i.b)}]:[]);
const checks:Record<string,Check>={
 'p4-angle-statements':q=>{
  const P=new Map(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at] as [string,Pt]]:[]));
  const at=(n:string)=>angleOf(P.get(n[1])!,P.get(n[0])!,P.get(n[2])!),near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
  const truth=(t:string)=>{
   const names=[...t.matchAll(/∠([A-Z]{3})/g)].map(x=>at(x[1])),[a,b]=names;
   if(/add up to/.test(t))return near(a+b,nums(t)[0]);
   if(/is equal to/.test(t))return near(a,b);
   if(/right angle/.test(t))return /greater/.test(t)?a>90.001:a<89.999;
   if(/is greater than ∠/.test(t))return a>b+1e-6;
   return near(a,nums(t)[0]);
  };
  const want=/true/.test(q.prompt);
  return only(q.choices!.filter(c=>truth(c)===want));
 },
 'p4-angle-estimate':q=>{
  if(/best estimate/.test(q.prompt)){const x=angles(q)[0].size,gap=(c:string)=>Math.abs(nums(c)[0]-x),best=Math.min(...q.choices!.map(gap));return only(q.choices!.filter(c=>gap(c)<best+1));}
  if(/closest to/.test(q.prompt)){const t=nums(q.prompt)[0],all=angles(q),best=Math.min(...all.map(a=>Math.abs(a.size-t)));return `∠${only(all.filter(a=>Math.abs(a.size-t)<best+1)).t}`;}
  const L=new Map(items(q).flatMap(i=>i.k==='text'?[[i.t,i.at] as [string,Pt]]:[]));
  const [x,y]=L.get('B')!,turn=(Math.atan2(y,x)*180/Math.PI+360)%360/360;
  return only(q.choices!.filter(c=>{const f=[...c.matchAll(/(\d)\/(\d)/g)].map(m=>Number(m[1])/Number(m[2]));const lo=/between 0 /.test(c)?0:f[0],hi=/whole turn/.test(c)?1:f.at(-1)!;return turn>lo&&turn<hi;}));
 },
 'p4-clock-turn-fraction':q=>{
  const t=q.context![0],minute=/minute hand/.test(q.prompt);
  const times=[...t.matchAll(/(\d+)(?:\.(\d\d))? (a\.m\.|p\.m\.|noon)/g)].map(x=>{const h=Number(x[1])%12+(x[3]==='a.m.'?0:12);return h*60+Number(x[2]??0);});
  if(times.length!==2)throw Error('times');
  // walk the hand one minute at a time and count its degrees
  let turned=0;for(let i=times[0];i<times[1];i++)turned+=minute?6:.5;
  let n=Math.round(turned),d=360;for(let k=2;k<=n;k++)while(n%k===0&&d%k===0){n/=k;d/=k;}
  return `${n}/${d}`;
 },
};
export default checks;
