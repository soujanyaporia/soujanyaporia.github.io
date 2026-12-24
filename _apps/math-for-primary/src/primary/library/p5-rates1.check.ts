import type {Check} from './check';
import {nums} from './check';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const UNIT:Record<string,number>={second:1,minute:60,hour:3600,day:86400,week:604800};
/** Total seconds in some text such as "1 hour 30 minutes". */
const span=(t:string)=>[...t.matchAll(/(\d+(?:\.\d+)?)\s*(second|minute|hour|day|week)s?/g)].reduce((s,x)=>s+Number(x[1])*UNIT[x[2]],0);
const clocks=(t:string)=>[...t.matchAll(/(\d{1,2}):(\d{2}) (a|p)\.m\./g)].map(x=>(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]));
const money=(t:string)=>nums(t.replace(/\$/g,''));
const only=(xs:string[],pred:(x:string)=>boolean)=>{const r=xs.filter(pred);if(r.length!==1)throw Error('not one answer');return r[0];};

const checks:Record<string,Check>={
 'p5-production-rounded':q=>{
  if(/box|pack|crate|tin/.test(q.prompt)){const [P,s]=nums(q.context![0]),[w]=nums(q.prompt);let boxes=0;for(let d=0;d<7*w;d++)boxes+=P/s;return Math.round(boxes/100)*100;}
  const [k,d]=nums(q.context![0]),dpw=nums(q.context![1])[0],n=nums(q.prompt)[0];let t=0;while(t*k<n*d)t++;let weeks=0;while(weeks*dpw<t)weeks++;return weeks;},
 'p5-batch-bonus-quantity':q=>{
  const [a]=money(q.context![0]),[g,b]=money(q.context![1]),[T]=money(q.context![2]);let found=-1;
  for(let n=0;n<5000;n++)if(n*a+Math.floor(n/g)*b===T){if(found>=0)throw Error('two');found=n;}
  if(found<0)throw Error('none');return /bonus/.test(q.prompt)?Math.floor(found/g)*b:found;},
 'p5-fraction-of-duration':q=>{
  const [x,y]=q.prompt.replace(/^Express /,'').replace(/ in its simplest form\.$/,'').split(' as a fraction of '),a=span(x),b=span(y),g=gcd(a,b);return `${a/g}/${b/g}`;},
 'p5-repeated-activity-time':q=>{
  const c=q.context!;
  if(!q.choices){const [s,e]=clocks(c[0]),days=nums(q.prompt)[0];return 2*(e-s)*days;}
  const [a,b,x,y]=nums(c[0]),[s]=clocks(c[1]),end=s+a*x+b*y;return only(q.choices,ch=>clocks(ch)[0]===end);},
 'p5-equal-allocation-rounded':q=>{
  const c=q.context!,money$=/\$/.test(c[0]);
  if(money$){const [T,g]=nums(c[0]);return Math.round(T/(g*12));}
  const [T,p,g]=nums(c[0]),v=T/(g*p),dp=/decimal place/.test(q.prompt)?1:0;return Number(v.toFixed(dp));},
 'p5-shipment-tariff':q=>{
  const t=q.picture as {head:string[];rows:string[][]};let total=0;
  for(const line of q.context!){const mt=/parcel of ([\d.]+) (g|kg) to (\w+)/.exec(line)!,g=Number(mt[1])*(mt[2]==='kg'?1000:1),col=t.head.indexOf(mt[3]);if(col<0)throw Error('place');
   const row=g<=500?0:g<=1000?1:2;total+=Number(t.rows[row][col].replace('$',''));}
  return Number(total.toFixed(2));},
 'p5-two-threshold-points':q=>{
  const [p1,t1,p2,t2]=nums(q.context![0]),S=nums(q.context![1]).reduce((a,b)=>a+b,0);let pts=0;for(let x=t1;x<=S;x+=t1)pts+=p1;for(let x=t2;x<=S;x+=t2)pts+=p2;return pts;},
 'p5-time-saved-mixed':q=>{
  const r=[...q.context!.join(' ').matchAll(/(\d+) (\d+)\/(\d+) hours/g)].map(x=>(Number(x[1])*Number(x[3])+Number(x[2]))/Number(x[3]));
  if(r.length!==2)throw Error('parse');const D=27720,diff=Math.round(Math.abs(r[0]-r[1])*D),g=gcd(diff,D),n=diff/g,d=D/g,w=Math.floor(n/d),rest=n%d;return !rest?String(w):w?`${w} ${rest}/${d}`:`${rest}/${d}`;},
 'p5-rounded-block-end-time':q=>{
  const t=q.picture as {rows:string[][]},[a]=money(t.rows[0][1]),[b]=money(t.rows[1][1]),f=/First (\d)/.exec(t.rows[0][0])?.[1]??'1',blk=nums(t.rows[1][0])[0],[P]=money(q.context![1]),[s]=clocks(q.context![0]);
  return only(q.choices!,ch=>{const dur=clocks(ch)[0]-s;if(dur<=0)return false;const first=Number(f)*60,k=dur<=first?0:Math.ceil((dur-first)/blk);return Math.round(a*100+k*b*100)===Math.round(P*100);});},
 'p5-queue-people-ahead':q=>{const serve=span(q.context![0].replace(/^A [a-z -]+ takes/,'takes')),wait=span(q.context![1]);return wait/serve-1;},
 'p5-lights-together-nth':q=>{
  const c=q.context!,[a,b]=nums(c[0]),n=Number(/the (\d)(st|nd|rd|th) time/.exec(q.prompt)![1]);let t=0,count=0;while(count<n){t++;if(t%a===0&&t%b===0)count++;}
  if(!q.choices)return t;const [s]=clocks(c[1]);return only(q.choices,ch=>clocks(ch)[0]===s+t);},
 'p5-minute-hand-turn':q=>{
  const c=q.context!;
  if(q.choices){const [s]=clocks(c[0]),mins=nums(c[1])[0]/6;return only(q.choices,ch=>clocks(ch)[0]===s+mins);}
  const [s,e]=clocks(c[0]);return (e-s)*6;},
};
export default checks;
