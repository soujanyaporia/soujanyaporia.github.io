import type {Check,Seen} from './check';
import {nums} from './check';
import {type FigureItem} from './figure';

/** Each question is solved again from the words and drawing, mostly by trying every value. */
const text=(q:Seen)=>(q.context??[]).join(' ');
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
type Bars={labels:string[];values:number[]};
const bars=(q:Seen)=>q.picture as unknown as Bars;
function only(from:number,to:number,ok:(x:number)=>boolean):number{const found:number[]=[];for(let x=from;x<=to;x++)if(ok(x))found.push(x);if(found.length!==1)throw Error(`${found.length} answers`);return found[0];}
const hcf=(a:number,b:number)=>{for(let d=Math.min(a,b);d>1;d--)if(a%d===0&&b%d===0)return d;return 1;};
const minutesOf=(t:string)=>{const [,h,m,half]=/(\d+)\.(\d\d) (a\.m\.|p\.m\.)/.exec(t)!;return (Number(h)%12+(half==='p.m.'?12:0))*60+Number(m);};
const times=(t:string)=>(t.match(/\d+\.\d\d [ap]\.m\./g)??[]).map(minutesOf);
const DAY:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday'};
/** Bar heights in grid intervals, by the name written under each place. */
function heights(q:Seen){const list=items(q),names=list.flatMap(i=>i.k==='text'&&i.at[1]===0&&!i.dx?[i]:[]),out:Record<string,number>={};for(const n of names){const bar=list.find(i=>i.k==='poly'&&Math.abs((i.p[0][0]+i.p[1][0])/2-n.at[0])<.01);out[n.t]=bar&&bar.k==='poly'?Math.max(...bar.p.map(p=>p[1])):-1;}return out;}

const checks:Record<string,Check>={
 'p4-graph-extremes':q=>{const v=[...bars(q).values].sort((a,b)=>a-b),lo=v[0],hi=v[v.length-1];if(/fraction/.test(q.prompt)){const g=hcf(lo,hi);return `${lo/g}/${hi/g}`;}return /total/.test(q.prompt)?lo+hi:hi-lo;},
 'p4-clock-hand-turn':q=>{
  if(/hour hand/.test(q.prompt)){const [a,b]=nums(q.prompt);let turn=0;for(let h=a;h<b;h++)turn+=30;return turn/90;}
  if(/from/.test(q.prompt)){let [a,b]=times(q.prompt);if(b<a)b+=1440;let turn=0;for(let t=a;t<b;t++)turn+=6;return turn/90;}
  let at=nums(text(q))[0]%12;const deg=nums(q.prompt)[0],step=/anticlockwise/.test(q.prompt)?-1:1;for(let d=0;d<deg;d+=30)at=(at+step+12)%12;return at||12;},
 'p4-line-graph-read':q=>{const {labels,values}=bars(q);
  if(/empty the tank/.test(q.prompt))return values.findIndex(x=>x===0);
  if(/minutes did/.test(q.prompt)){const d=nums(q.prompt)[0];return Number(labels[only(0,values.length-1,i=>values[i]===d)]);}
  for(let i=0;i<values.length;i++)if(values[i]===0)return DAY[labels[i]];throw Error('no zero');},
 'p4-equal-share-rounded':q=>{const t=text(q),n=nums(t);let total:number,parts:number;
  if(/pails/.test(t)){total=n[0]-n[1];parts=n[2];}else if(/times as much/.test(t)){total=n[0];for(let i=0;i<n[1];i++)total+=n[0];parts=n[2];}else{[total,parts]=n;}
  return only(0,5000,x=>Math.abs(total/parts-x)<.5);},
 'p4-split-times-as-many':q=>{const t=text(q),n=nums(t);
  if(/biscuits/.test(t)){const [total,p,d,k]=n,eaten=total*p/d;return k*only(1,eaten,x=>x+k*x===eaten);}
  if(/ribbon/.test(t)){const [total,c,len]=n,m=/(\d+) times as long/.exec(t)!,k=Number(m[1]);return only(1,total,x=>c*len+x+k*x===total);}
  const [total,k,more]=n,blue=only(1,total,x=>x+k*x===total);return k*blue+more;},
 'p4-adjusted-share':q=>{const t=text(q),n=nums(t);
  if(/received/.test(t)){const [start,gave,got,parts]=n,have=start-gave+got;return only(1,have,x=>x*parts===have);}
  if(/free/.test(t)){const [start,buy,free,people,,boxes]=n;let left=start;for(let i=0;i<people;i++)left-=buy+free;return only(1,left,x=>x*boxes===left);}
  const [total,sold,size]=n,rest=Number(/(\d+) \S+ left over/.exec(t)![1]);return only(1,total,x=>x*size+rest+sold===total);},
 'p4-two-removals-ratio':q=>{const t=text(q),n=nums(t);
  if(/milk/.test(t)){const [total,p,d,f]=n,k=Number(/(\d+) times the number/.exec(t)![1]);return only(f+1,total,s=>{const c=total-s;return c%d===0&&c-c/d*p===k*(s-f);});}
  const [total,p,d,f]=n,paint=only(1,total,x=>x%d===0&&x-x/d*p===total-x-f),post=total-paint;return /more/.test(q.prompt)?Math.abs(paint-post):paint;},
 'p4-left-over-or-short':q=>{const t=text(q),each=[...t.matchAll(/each friend gets (\d+)/g)].map(m=>Number(m[1])),rest=[...t.matchAll(/(?:be|need) (\d+)/g)].map(m=>Number(m[1])),sign=/will need/.test(t)?-1:1,friends=only(1,200,f=>each[0]*f+rest[0]===each[1]*f+sign*rest[1]);return /friends are there/.test(q.prompt)?friends:each[0]*friends+rest[0];},
 'p4-graph-scale':q=>{const t=text(q),h=heights(q);
  if(/question mark/.test(q.prompt)){const day=/On (\w+), (\d+)/.exec(t)!,short=Object.keys(DAY).find(k=>DAY[k]===day[1])!,each=Number(day[2])/h[short],mark=items(q).find(i=>i.k==='text'&&i.t==='?');if(!mark||mark.k!=='text')throw Error('no mark');return mark.at[1]*each;}
  const ticks=items(q).flatMap(i=>i.k==='text'&&i.dx?[[i.at[1],Number(i.t)]]:[]),each=ticks[1][1]/ticks[1][0],total=nums(t)[0];return only(1,8,x=>(h.Food+h.Books+h.Savings+x)*each===total);},
 'p4-complementary-difference':q=>{const [total,p,d]=nums(text(q));let first=0;for(let i=0;i<total;i++)if(i%d<p)first++;return Math.abs(total-2*first);},
 'p4-bill-and-difference':q=>{const t=text(q),n=nums(t);
  if(/T-shirt/.test(t)){const [total,d]=n;return only(1,total,c=>{const bag=c+d;return bag+c+bag+c===total;});}
  const [count,more,,note,change]=n;return only(1,1000,x=>count*x+(count*x+more)+change===note);},
 'p4-repeated-jobs':q=>{const t=text(q);
  if(/of an hour/.test(t)){const [a,b]=nums(t),count=Number(/has to \w+ (\d+)/.exec(t)![1]);let min=0;for(let i=0;i<count;i++)min+=60*a/b;return JSON.stringify([String(Math.floor(min/60)),String(min%60)]);}
  const each=nums(t)[0],count=Number(/(?:finished|bakes|sews|makes) (\d+)/.exec(t)![1]),known=times(t)[0],back=/start the first/.test(q.prompt);let at=known;for(let i=0;i<count;i++)at+=back?-each:each;
  const hit=q.choices!.filter(c=>minutesOf(c)===((at%1440)+1440)%1440);if(hit.length!==1)throw Error('time');return hit[0];},
 'p4-read-clock-face':q=>{const total=(q.picture as unknown as {minutes:number}).minutes,h=Math.floor(total/60)%12||12,min=total%60,next=h%12+1;
  if(/How many minutes/.test(q.prompt)){let c=0;for(let x=min;x<60;x++)c++;return c;}
  return q.choices!.find(c=>/ to /.test(c)?c===`${60-min} minutes to ${next}`:c===`${h}.${String(min).padStart(2,'0')}`)!;},
 'p4-joined-tables':q=>{const row=(q.picture as {rows:string[][]}).rows[0].slice(1).map(Number),gain=row[2]-row[1],want=nums(q.prompt)[0];let seats=row[0],n=1;if(/How many pupils/.test(q.prompt)){while(n<want){seats+=gain;n++;}return seats;}while(seats<want){seats+=gain;n++;}if(seats!==want)throw Error('not exact');return n;},
 'p4-growing-amounts':q=>{const t=text(q);
  if(/booklet/.test(t)){const n=nums(t)[0];let s=0;for(let i=1;i<=n;i++)s+=i;return s;}
  if(/in 3 days/.test(t)){const [total,,d]=nums(t);return only(1,total,a=>a+(a+d)+(a+2*d)===total);}
  const [a,d]=nums(t),target=nums(q.prompt)[0];let sum=0,day=0;while(sum<target){sum+=a+day*d;day++;}return day;},
 'p4-equal-start-times-left':q=>{const n=nums(text(q)),[big,small,k]=n;return only(big+1,20000,s=>s-small===k*(s-big));},
 'p4-bigger-square':q=>{const cells=items(q).flatMap(i=>i.k==='poly'?[`${i.p[0][0]},${i.p[0][1]}`]:[]),pts=cells.map(c=>c.split(',').map(Number));let side=1;while(!pts.every(p=>p[0]<side&&p[1]<side))side++;if(side*side<=cells.length)side++;let add=0;for(let x=0;x<side;x++)for(let y=0;y<side;y++)if(!cells.includes(`${x},${y}`))add++;return add;},
};
export default checks;
