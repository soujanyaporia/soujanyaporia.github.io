import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const mins=(t:string)=>[...t.matchAll(/(\d{1,2})\.(\d{2}) (a|p)\.m\./g)].map(x=>(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]));
const hhmm=(t:string)=>[...t.matchAll(/(\d{2})(\d{2}) h/g)].map(x=>Number(x[1])*60+Number(x[2]));
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
const h24=(t:number)=>{const x=((t%1440)+1440)%1440;return `${String(Math.floor(x/60)).padStart(2,'0')}${String(x%60).padStart(2,'0')} h`;};
const face=(t:number)=>{const x=((t%720)+720)%720,h=Math.floor(x/60);return `${h||12}.${String(x%60).padStart(2,'0')}`;};
const MONTHS:Record<string,number>={March:31,April:30,May:31,June:30,July:31,August:31,September:30,October:31,November:30};
const ORDER=Object.keys(MONTHS);
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const checks:Record<string,Check>={
 'p4-minute-hand-turn':q=>{const t=text(q)+' '+q.prompt;
  if(/What fraction/.test(q.prompt)){let [a,b]=mins(t);if(b<a)b+=1440;let k=0;for(let x=a;x<b;x++)k++;const g=(x:number,y:number):number=>y?g(y,x%y):x,d=g(k,60);return `${k/d}/${60/d}`;}
  const at=mins(text(q))[0],mixed=/round (\d+) (\d+)\/(\d+) times/.exec(text(q)),simple=/(\d+)\/(\d+) of a full turn/.exec(text(q));
  let turnsMin=0;if(mixed){turnsMin=60*Number(mixed[1]);for(let i=0;i<Number(mixed[2]);i++)turnsMin+=60/Number(mixed[3]);}else{for(let i=0;i<Number(simple![1]);i++)turnsMin+=60/Number(simple![2]);}
  const hit=q.choices!.filter(c=>c===clock(at+turnsMin));if(hit.length!==1)throw Error('time');return hit[0];},
 'p4-next-shared-time':q=>{const t=text(q),every=[...t.matchAll(/every (\d+) (?:days|minutes)/g)].map(x=>Number(x[1]));let n=1;while(n%every[0]||n%every[1])n++;
  if(/After how many/.test(q.prompt))return n;
  if(/At what time/.test(q.prompt)){const at=mins(t)[0];return q.choices!.filter(c=>mins(c)[0]===((at+n)%1440))[0];}
  const [day]=nums(t.split('on ')[1]),month=ORDER.find(x=>t.includes(x))!;let d=day,mi=ORDER.indexOf(month);for(let i=0;i<n;i++){d++;if(d>MONTHS[ORDER[mi]]){d=1;mi++;}}return `${d} ${ORDER[mi]}`;},
 'p4-combined-ages-later':q=>{const t=text(q),yrs=nums(q.prompt)[0];let ages:number[];
  if(/years (older|younger) than/.test(t)){const [x,gap]=nums(t),older=/older than/.test(t);ages=[x,older?x+gap:x-gap];}
  else ages=nums(t);
  let total=0;for(const a of ages){let b=a;for(let i=0;i<yrs;i++)b++;total+=b;}return total;},
 'p4-fast-slow-clock':q=>{const t=text(q),d=nums(t)[0],fast=/minutes fast/.test(t),shown=(q.picture as unknown as {minutes:number}).minutes;
  let actual=shown;for(let i=0;i<d;i++)actual+=fast?-1:1;
  if(/arrived/.test(q.prompt)){const j=nums(t)[1];for(let i=0;i<j;i++)actual++;}
  return face(actual);},
 'p4-weekday-from-calendar':q=>{const t=text(q),target=q.prompt.match(/is (\d+) (\w+)\?/)!,date=Number(target[1]),tm=target[2];
  if(q.picture){const rows=(q.picture as unknown as {rows:string[][]}).rows,flat=rows.flat(),len=Math.max(...flat.filter(Boolean).map(Number)),first=flat.indexOf('1');let dow=(first+len-1)%7;for(let i=0;i<date;i++)dow=(dow+1)%7;return DAYS[dow];}
  if(/^In a certain year, 1 /.test(t)){let dow=DAYS.indexOf(/is a (\w+)/.exec(t)![1]);for(let i=1;i<date;i++)dow=(dow+1)%7;return DAYS[dow];}
  const known=/(\d+) (\w+) is a (\w+)\. \w+ has (\d+) days/.exec(t)!;let dow=DAYS.indexOf(known[3]),d=Number(known[1]),len=Number(known[4]),month=known[2];
  if(len!==MONTHS[month])throw Error('month length');
  while(!(d===date&&month===tm)){d++;dow=(dow+1)%7;if(d>len){d=1;month=ORDER[ORDER.indexOf(month)+1];len=MONTHS[month];}}return DAYS[dow];},
 'p4-leave-earlier-punctual':q=>{const t=text(q),is24=/\d{4} h/.test(t),times=is24?hhmm(t):mins(t),[meet,dep]=times,k=nums(t.split('arrived')[1])[0],late=/late/.test(t),
  arrive=late?meet+k:meet-k,journey=arrive-dep,go=meet-journey;return is24?h24(go):clock(go);},
 'p4-longest-activity':q=>{const rows=(q.picture as unknown as {rows:string[][]}).rows,t=rows.map(r=>mins(r[0])[0]),d=rows.slice(0,-1).map((r,i)=>({n:r[1],d:t[i+1]-t[i]}));
  if(/How many minutes/.test(q.prompt))return Math.max(...d.map(x=>x.d));
  const want=/shortest/.test(q.prompt)?Math.min(...d.map(x=>x.d)):Math.max(...d.map(x=>x.d)),hit=d.filter(x=>x.d===want);if(hit.length!==1)throw Error('tie');return hit[0].n;},
};
export default checks;
