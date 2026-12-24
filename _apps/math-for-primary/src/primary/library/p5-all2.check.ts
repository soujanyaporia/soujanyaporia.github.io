import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
/** Named points are the letters written on the figure. */
const points=(q:Seen)=>Object.fromEntries(items(q).flatMap(i=>i.k==='text'?[[i.t,i.at]]:[])) as Record<string,Pt>;
/** Measures the angle marked “?”, after checking every labelled angle is drawn to size. */
const measure=(q:Seen)=>{let out=NaN;for(const i of items(q))if(i.k==='angle'){const d=angleOf(i.at,i.a,i.b);if(i.t==='?')out=Math.round(d);else if(Math.abs(d-nums(i.t!)[0])>.01)throw Error('not to scale');}return out;};
const bar=(q:Seen)=>(q.picture as {values:number[];labels:string[]});
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const one=<T,>(a:T[])=>{if(a.length!==1)throw Error(`answers: ${a.length}`);return a[0];};
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const sub=(a:Pt,b:Pt):Pt=>[a[0]-b[0],a[1]-b[1]];
const dot=(a:Pt,b:Pt)=>a[0]*b[0]+a[1]*b[1],cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0],len=(a:Pt)=>Math.hypot(a[0],a[1]);
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const mins=(t:string)=>{const m=t.match(/(\d+):(\d+) (a|p)\.m\./)!;return (Number(m[1])%12)*60+Number(m[2])+(m[3]==='p'?720:0);};
const show=(t:number)=>`${Math.floor(t/60)%12||12}:${String(t%60).padStart(2,'0')} ${t<720?'a.m.':'p.m.'}`;
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const frac=(n:number,d:number)=>`${n/gcd(n,d)}/${d/gcd(n,d)}`;

const checks:Record<string,Check>={
 'p5-trapezium-angles':measure,
 'p5-trapezium-isosceles':measure,
 'p5-equilateral-isosceles':measure,
 'p5-complete-trapezium':q=>{const P=points(q),k=/3 times/.test(q.context![1])?3:2,u=sub(P.B,P.A);return one(['P','Q','R','S'].filter(n=>{const dc=sub(P.C,P[n]);return near(cross(u,dc),0)&&dot(u,dc)>0&&near(len(dc),k*len(u));}));},
 'p5-complete-triangle':q=>{const P=points(q),t=q.context!.join(' '),atA=/∠BAE/.test(t),v=atA?P.A:P.B,other=atA?P.B:P.A,ab=len(sub(P.B,P.A)),want=atA?ab:/BC is twice/.test(t)?2*ab:ab/2;return one(['P','Q','R','S'].filter(n=>{const s=sub(P[n],v);return near(dot(s,sub(other,v)),0)&&near(len(s),want)&&cross(sub(P.B,P.A),sub(P[n],P.A))>0;}));},
 'p5-constant-use':q=>{const t=q.context!.join(' '),[d1,a,b,d2,left]=nums(t.slice(t.indexOf('After')));const out:number[]=[];for(let total=1;total<=3000;total++){const day=total*(b-a)/b/d1;if(near(total-day*(d1+d2),left))out.push(total);}return one(out);},
 'p5-hours-and-minutes':q=>{const t=[q.prompt,...(q.context??[])].join(' ');const f=t.match(/(\d+) (\d+)\/(\d+) h/);if(f)return Number(f[1])*60+60*Number(f[2])/Number(f[3]);let m=nums(q.prompt)[0],h=0;while(m>=60){m-=60;h++;}return JSON.stringify([String(h),String(m)]);},
 'p5-graph-takings':q=>{const {values,labels}=bar(q);if(/most money/.test(q.prompt)){const price=labels.map(l=>Number(q.context![1].match(new RegExp(`${l} \\$(\\d+)`))![1])),t=values.map((v,i)=>v*price[i]),best=Math.max(...t);return one(labels.filter((_,i)=>t[i]===best));}
  const price=nums(q.context![1])[0],idx=[...q.prompt.matchAll(/(Monday|Tuesday|Wednesday|Thursday|Friday)/g)].map(m=>DAYS.indexOf(m[1])),[a,b]=idx.map(i=>values[i]*Math.round(price*100));return (/more money/.test(q.prompt)?a-b:a+b)/100;},
 'p5-later-growing-term':q=>{const t=nums(q.display!),n=nums(q.prompt)[0],d=t.slice(1).map((x,i)=>x-t[i]),step=one([...new Set(d.slice(1).map((x,i)=>x-d[i]))]);let x=t[t.length-1],j=d[d.length-1];for(let i=t.length;i<n;i++){j+=step;x+=j;}return x;},
 'p5-qualifying-score':q=>{const t=q.context!.join(' '),r=rows(q),[N]=nums(t),pct=Number(t.match(/(\d+)%/)![1]);const all=r.flatMap(([band,c])=>Array<number>(Number(c)).fill(nums(band)[0]));if(all.length!==N)throw Error('total');all.sort((a,b)=>a-b);const out=/did not go on/.test(t)?N*pct/100:N-N*pct/100;if(all[out-1]===all[out])throw Error('tie');return all[out];},
 'p5-graph-remainder':q=>{const {values}=bar(q),t=q.context![0];if(/fraction/.test(q.prompt)){const total=nums(t)[0];return frac(total-sum(values),total);}const total=nums(t)[0];if(/unsold/.test(q.prompt)){let left=total;const end=DAYS.findIndex(d=>q.prompt.includes(d));for(let i=0;i<=end;i++)left-=values[i];return left;}return total-sum(values);},
 'p5-at-least':q=>{const {values}=bar(q),m=q.prompt.match(/(at least|more than|fewer than) (\d)/)!,k=Number(m[2]);return sum(values.filter((_,i)=>m[1]==='at least'?i>=k:m[1]==='more than'?i>k:i<k));},
 'p5-savings-and-spending':q=>{const {values}=bar(q),pay=nums(q.context![0])[0],full=['January','February','March','April','May'];if(/spend the most/.test(q.prompt)){const spent=values.map(v=>pay-v),b=Math.max(...spent);return full[one(spent.flatMap((x,i)=>x===b?[i]:[]))];}const x=values[full.findIndex(f=>q.prompt.includes(f))];return /fraction/.test(q.prompt)?frac(x,pay):pay-x;},
 'p5-number-table-rows':q=>{const r=rows(q),c=r[0].length-1,all:number[][]=[];let next=1,forward=true;while(all.length<60){const row=Array.from({length:c},()=>next++);all.push(forward?row:row.reverse());forward=!forward;}
  if(r.some((row,i)=>row.slice(1).join()!==all[i].join()))throw Error('table');const n=nums(q.prompt)[0];if(/Fill/.test(q.prompt))return JSON.stringify(all[n-1].map(String));if(/which row/.test(q.prompt))return all.findIndex(row=>row.includes(n))+1;return sum(all[n-1]);},
 'p5-ferry-time-zone':q=>{const r=rows(q),arr=r.map(x=>{const h=x[2].match(/(\d+) h/),m=x[2].match(/(\d+) min/);return mins(x[1])+(h?60*Number(h[1]):0)+(m?Number(m[1]):0)-60;});
  if(/takes/.test(q.prompt))return show(arr[r.findIndex(x=>q.prompt.includes(x[0]))]);const meet=mins(q.prompt),day=DAYS.find(d=>q.prompt.includes(d));
  const ok=r.map((_,i)=>i).filter(i=>day?r[i][3].includes(day.slice(0,3)):arr[i]>=meet),best=Math.min(...ok.map(i=>Math.abs(arr[i]-meet)));return r[one(ok.filter(i=>Math.abs(arr[i]-meet)===best))][0];},
 'p5-odd-seat-rows':q=>{const r=rows(q),first=r[0][1].split(',').length,seats:number[][]=[];let next=1;while(seats.length<60){seats.push(Array.from({length:first+seats.length},()=>{const s=next;next+=2;return s;}));}
  if(r.some((row,i)=>row[1]!==seats[i].join(', ')))throw Error('table');const n=nums(q.prompt)[0];if(/greatest/.test(q.prompt))return Math.max(...seats[n-1]);if(/smallest/.test(q.prompt))return Math.min(...seats[n-1]);return seats.findIndex(s=>s.includes(n))+1;},
 'p5-postage-charges':q=>{const r=rows(q),cents=(t:string)=>Math.round(nums(t)[0]*100),w=nums(q.prompt)[0];if(w<=50)return cents(r[0][1])/100;let paid=cents(r[1][1]),covered=100;while(covered<w){covered+=50;paid+=cents(r[2][1]);}return paid/100;},
 'p5-two-kinds-of-notes':q=>{const t=q.context!.join(' '),[a,b]=nums(q.context![0]),k=/twice/.test(t)?2:nums(t.match(/(\d+) times/)![0])[0],total=nums(t.match(/worth \$\d+/)![0])[0],asked=nums(q.prompt)[0];const out:number[]=[];for(let n=1;n<=500;n++)if(a*k*n+b*n===total)out.push(asked===a?k*n:n);return one(out);},
 'p5-share-as-mixed':q=>{const [n,k]=nums(q.context![0]);let w=0,r=n;while(r>=k){r-=k;w++;}return `${w} ${r}/${k}`;},
 'p5-times-then-half':q=>{const [a,b]=nums(q.context![0]);const out:number[]=[];const times=/times a number/.test(q.context![0]);for(let n=1;n<=2000;n++)if(times?a*n===b:n/a===b)out.push(times?n/2:n*2);return one(out);},
};
export default checks;
