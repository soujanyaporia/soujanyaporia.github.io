import type {Check,Seen} from './check';
import {nums} from './check';
import {type FigureItem,type Pt,type TablePicture} from './figure';
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const rows=(q:Seen)=>(q.picture as TablePicture).rows;
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
/** Every clock time written in some text, as minutes after midnight. */
const times=(t:string)=>[...t.matchAll(/12 noon|(\d+)\.(\d\d) (a|p)\.m\./g)].map(x=>x[0]==='12 noon'?720:(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]));
const from24=(t:string)=>{const [h,m]=t.split(' ').map(Number);return h*60+m;};
const minutes=(t:string)=>Number(t.match(/(\d+) h\b/)?.[1]??0)*60+Number(t.match(/(\d+) min/)?.[1]??0);
const say=(x:number)=>x===720?'12 noon':`${Math.floor(x/60)%12||12}.${String(x%60).padStart(2,'0')} ${x<720?'a.m.':'p.m.'}`;
const say24=(x:number)=>`${String(Math.floor(x/60)).padStart(2,'0')} ${String(x%60).padStart(2,'0')}`;
/** Plain clock readings such as 3.25, as minutes after 12. */
const reading=(t:string)=>[...t.matchAll(/\b(\d{1,2})\.(\d\d)\b/g)].map(x=>(Number(x[1])%12)*60+Number(x[2]));
const checks:Record<string,Check>={
 'p4-timetable-choose':q=>{
  if(/from start to end/.test(q.prompt)){const [come,go]=times(q.context![0]);return only(rows(q).filter(r=>{const a=times(r[1])[0];for(let t=a;t<a+minutes(r[2]);t++)if(t<come||t>=go)return false;return a>=come;}))[0];}
  if(/is on at/.test(q.prompt)){const t=times(q.prompt)[0];return only(rows(q).filter(r=>from24(r[1])<=t&&t<from24(r[2])))[0];}
  const by=times(q.context![0])[0],ride=nums(q.context![0].split('takes')[1])[0];
  return say(Math.max(...rows(q).map(r=>times(r[1])[0]).filter(t=>t+ride<=by)));
 },
 'p4-age-fraction-gap':q=>{
  const [a,b]=nums(q.context![0]);
  if(/How old will/.test(q.prompt)){const then=nums(q.prompt)[0];let x=a,y=b;while(x<then){x++;y++;}return y;}
  const k=/half/.test(q.prompt)?2:/third/.test(q.prompt)?3:4,dir=/ago/.test(q.prompt)?-1:1;
  return only(Array.from({length:60},(_,i)=>i+1).filter(n=>a+dir*n>0&&k*(a+dir*n)===b+dir*n));
 },
 'p4-events-in-window':q=>{
  const gap=nums(q.context![0].split('every')[1])[0],first=times(q.context![0])[0];
  if(/How many/.test(q.prompt)){const [a,b]=times(q.prompt);let n=0;for(let t=first;t<=b;t+=gap)if(t>=a)n++;return n;}
  const n=nums(q.prompt)[0];let t=first;for(let i=1;i<n;i++)t+=gap;return say24(t);
 },
 'p4-clock-face-choose':q=>{
  const c=q.context![0],r=reading(c),ds=[...c.matchAll(/for (\d+ h(?: \d+ min)?|\d+ min(?:utes)?)/g)].map(x=>minutes(x[1].replace('utes','')));
  const want=/started walking/.test(q.prompt)?r[0]-ds[0]:r[0]+ds.reduce((x,y)=>x+y,0);
  const all=items(q),centres=all.flatMap(i=>i.k==='circle'?[i.c]:[]);
  const at=(c0:Pt,p:Pt)=>(90-Math.atan2(p[1]-c0[1],p[0]-c0[0])*180/Math.PI+720)%360;
  const gapTo=(a:number,b:number)=>Math.abs(((a-b+540)%360)-180);
  const lines=all.flatMap(i=>i.k==='line'&&!i.thin?[i.p]:[]),hands=all.flatMap(i=>i.k==='poly'?[i.p]:[]);
  return only(centres.map((c0,i)=>({i,h:at(c0,hands[i][1]),m:at(c0,lines[i][1])})).filter(x=>gapTo(x.h,(want%720)*.5)<1&&gapTo(x.m,(want%60)*6)<1).map(x=>`Clock ${'ABCD'[x.i]}`));
 },
 'p4-clock-gains-loses':q=>{
  const [first,second]=q.context!,g=nums(first.replace(/.*?(gains|loses)/,''))[0],rate=/gains/.test(first)?60+g:60-g,set=times(second)[0],t=times(q.prompt)[0];
  // run the clock one real hour at a time
  if(/does the clock show/.test(q.prompt)){let shown=set;for(let real=set;real<t;real+=60)shown+=rate;return say(shown);}
  const fits:number[]=[];for(let real=set,shown=set;real<1440;real+=60,shown+=rate)if(shown===t)fits.push(real);
  return say(only(fits));
 },
 'p4-timeline-mark-time':q=>{
  const all=items(q),ends=all.flatMap(i=>i.k==='text'&&/^\d\d \d\d$/.test(i.t)?[{x:i.at[0],t:from24(i.t)}]:[]),[a,b]=ends,t=times(q.prompt)[0];
  const x=a.x+(t-a.t)*(b.x-a.x)/(b.t-a.t);
  return only(all.flatMap(i=>i.k==='text'&&/^[PQRS]$/.test(i.t)&&Math.abs(i.at[0]-x)<1e-6?[i.t]:[]));
 },
};
export default checks;
