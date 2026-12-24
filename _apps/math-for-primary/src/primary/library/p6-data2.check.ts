import type {Check,Seen} from './check';
import {nums} from './check';

type Bars={labels:string[];values:number[]};
type Table={head:string[];rows:string[][]};
type Item={k:string;t?:string;from?:number;to?:number;p?:number[][];fill?:string};
type Fig={label:string;items:Item[]};
const ctx=(q:Seen)=>q.context??[];
const text=(q:Seen)=>ctx(q).join(' ');
const chart=(q:Seen)=>q.picture as unknown as Bars;
const tab=(q:Seen)=>q.picture as unknown as Table;
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
const FULL:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
const cells=(r:string[])=>r.slice(1).map(Number);
/** Names and shares read from the pie: share comes from the drawn slice. */
const slices=(q:Seen)=>{const items=(q.picture as unknown as Fig).items,out:{name:string;share:number}[]=[];for(let i=0;i<items.length;i++)if(items[i].k==='sector')out.push({name:items[i+1].t!,share:(items[i].to!-items[i].from!)/360});return out;};

const checks:Record<string,Check>={
 'p6-scale-from-difference':q=>{
  if((q.picture as unknown as Fig).items.some(i=>i.k==='sector')){
   const sl=slices(q),sentence=ctx(q)[1],d=nums(sentence)[0],named=sl.filter(s=>sentence.includes(s.name)).sort((a,b)=>sentence.indexOf(a.name)-sentence.indexOf(b.name));
   if(named.length!==2)throw Error('two names');
   const target=only(sl.filter(s=>q.prompt.includes(s.name))),whole=d/(named[0].share-named[1].share);return whole*target.share;
  }
  const items=(q.picture as unknown as Fig).items,heights=items.filter(i=>['a','b','c','d'].includes(i.fill??'')).map(i=>Math.max(...i.p!.map(p=>p[1]))),labels=items.filter(i=>i.k==='text').map(i=>i.t!);
  const h=(day:string)=>heights[labels.findIndex(l=>FULL[l]===day)],s=text(q),big=need(s.match(/On (\w+), there were ([\d,]+) more/)),small=need(s.match(/than on (\w+)\./)),want=need(q.prompt.match(/on (\w+)\?/))[1];
  const d=Number(big[2].replace(/,/g,'')),perSquare=d/(h(big[1])-h(small[1]));return perSquare*h(want);},
 'p6-average-count-customers':q=>{const all=total(tab(q).rows.flatMap(cells)),k=nums(ctx(q)[1])[0];if(all%k)throw Error('not whole');return all/k;},
 'p6-average-whole-number-limits':q=>{
  if(/^X, Y and Z/.test(ctx(q)[0])){const A=nums(ctx(q)[1])[0],k=nums(ctx(q)[2])[0],fits:number[]=[];for(let x=10;x<=99;x++){const y=k*x,z=3*A-x-y;if(y>=10&&y<=99&&z>=10&&z<=99)fits.push(x);}return Math.min(...fits);}
  const [s,cap]=nums(ctx(q)[0]),[S,P]=nums(ctx(q)[1]),fits:number[]=[];
  for(let n=1;n<cap;n++){const cents=(s+n)*Math.round(P*100)-S*100;if(cents>0&&cents%100===0)fits.push(n);}
  return only(fits);},
 'p6-average-ratio-split':q=>{const t=ctx(q);
  if(/times as much/.test(text(q))){const A=nums(t[0])[0],e=nums(t[1])[0],k=nums(t[2])[0],fits:number[]=[];for(let c=0;c<=3*A;c++)if(e+k*c+c===3*A)fits.push(k*c);return only(fits);}
  const A=nums(t[0])[0],[p,r]=nums(t[1]),fits:number[]=[];for(let u=1;u<=2*A;u++)if((p+r)*u===2*A)fits.push(Math.min(p,r)*u);return only(fits);},
 'p6-average-reverse-changes':q=>{const t=ctx(q);
  if(/average of \$/.test(t[0])){const avg=nums(t[0])[0],[x,y]=nums(t[1]),fits:number[]=[];for(let F=2;F<=600;F+=2){const a=F+x,b=F-y,c=F/2;if(a+b+c===3*avg)fits.push(a);}return only(fits);}
  const T=nums(t[0])[0],[give,spent]=nums(t[1]),fits:number[]=[];
  for(let a=0;a<=T;a++)for(let b=0;a+b<=T;b++){const c=T-a-b,A=2*a,B=b+give,C=c-spent;if(C>0&&A===2*B&&B===2*C)fits.push(/average/.test(q.prompt)?(A+B+C)/3:b);}
  return only(fits);},
 'p6-table-bar-mismatch':q=>{const {labels,values}=chart(q),known=new Map<string,number>(),t=ctx(q);
  for(const m of t[0].matchAll(/(\w+) (\d+) children/g))known.set(m[1],Number(m[2]));
  const T=nums(t[1])[0],lost=labels.filter(l=>!known.has(l));if(lost.length!==1)throw Error('one lost');
  known.set(lost[0],T-total([...known.values()]));
  return only(labels.filter((l,i)=>known.get(l)!==values[i]));},
 'p6-two-tanks-table':q=>{const t=tab(q),times=cells(t.head);
  if(t.rows.length===2){const a=cells(t.rows[0]),b=cells(t.rows[1]);return only(times.filter((_,i)=>a[i]===b[i]));}
  const v=cells(t.rows[0]),drops=v.slice(1).map((x,i)=>v[i]-x);
  if(/How many litres/.test(q.prompt))return drops[drops.length-1]/(times[times.length-1]-times[times.length-2]);
  const at=drops.findIndex(d=>d!==drops[0]);if(at<0)throw Error('no change');return times[at];},
 'p6-bars-match-shares':q=>{const sh=[...ctx(q)[0].matchAll(/(\w+) (\d+)%/g)].map(m=>({name:m[1],share:Number(m[2])})),{values}=chart(q);
  const byShare=[...sh].sort((a,b)=>b.share-a.share),byBar=[...values].sort((a,b)=>b-a),count=(n:string)=>byBar[byShare.findIndex(s=>s.name===n)];
  const named=sh.filter(s=>q.prompt.includes(s.name)).sort((a,b)=>q.prompt.indexOf(a.name)-q.prompt.indexOf(b.name));
  if(named.length!==2)throw Error('two names');
  return /more/.test(q.prompt)?count(named[0].name)-count(named[1].name):count(named[0].name)+count(named[1].name);},
 'p6-net-score-savings':q=>{const t=tab(q);
  if(t.head[0]==='Student'){const [p,d]=nums(ctx(q)[0]),sc=t.rows.map(r=>({name:r[0],pts:Number(r[1])*p-Number(r[2])*d})),best=Math.max(...sc.map(s=>s.pts)),low=Math.min(...sc.map(s=>s.pts));
   if(/Which student/.test(q.prompt))return only(sc.filter(s=>s.pts===best)).name;if(/highest score\?/.test(q.prompt))return best;return best-low;}
  const [from,to]=need(q.prompt.match(/from (\w+) to (\w+)\?/)).slice(1).map(w=>t.head.slice(1).findIndex(h=>w.startsWith(h))+1),inc=cells(t.rows[0]),sp=cells(t.rows[1]);
  let s=0;for(let i=from-1;i<to;i++)s+=inc[i]-sp[i];return s;},
 'p6-graph-percent-change':q=>{const {labels,values}=chart(q),pair=(i:number)=>`${labels[i]} and ${labels[i+1]}`,P=q.prompt,ok=(i:number)=>{const a=values[i],b=values[i+1];
   if(/double/.test(P))return b===2*a;const e=P.match(/exactly (\d+)%/);if(e)return b*100===a*(100+Number(e[1]));const mo=need(P.match(/more than (\d+)%/));return b*100>a*(100+Number(mo[1]));};
  return only([0,1,2,3].filter(ok).map(pair));},
 'p6-cumulative-cutoff':q=>{const t=tab(q),vals=t.head.slice(1).map(Number),cnt=cells(t.rows[0]),N=total(cnt),P=q.prompt;
  if(/least number of points/.test(P)){const x=nums(ctx(q)[1])[0];let c=0;for(let i=0;i<vals.length-1;i++){c+=cnt[i];if(c===x)return vals[i+1];}throw Error('no cut');}
  if(/slowest time/.test(P)){const x=nums(ctx(q)[1])[0];let c=0;for(let i=0;i<vals.length;i++){c+=cnt[i];if(c===x)return vals[i];}throw Error('no cut');}
  const T=nums(P)[0];
  if(/percentage/.test(P)){let c=0;vals.forEach((v,i)=>{if(v<T)c+=cnt[i];});return c*100/N;}
  let c=0;vals.forEach((v,i)=>{if(v>=T)c+=cnt[i];});return c;},
 'p6-average-pair-difference':q=>{const t=ctx(q),[n,A]=nums(t[0]),known=total(nums(t[1])),diff=nums(t[2])[0],m=need(t[2].match(/^(\w+) scored/)),fits:number[]=[];
  for(let small=0;small<=100;small++)if(known+small+small+diff===n*A)fits.push(small);
  const small=only(fits);return q.prompt.includes(m[1])?small+diff:small;},
 'p6-average-from-pair-sums':q=>{const r=need(ctx(q)[1].match(/are: (.*)\.$/))[1].split(', ').map(Number),n=r.length===3?3:4;
  // every item is in n-1 pairs
  let all=0;for(const x of r)all+=x;let each=0;while(each*(n-1)<all-1e-9)each+=.5;return Math.round(each/n*1000)/1000;},
 'p6-average-best-scores-target':q=>{const [known,...sc]=nums(ctx(q)[0]),[k]=nums(ctx(q)[1]),T=nums(q.prompt)[0];
  if(sc.length!==known)throw Error('scores');
  for(let s=0;s<=100;s++){const top=[...sc,s].sort((a,b)=>b-a).slice(0,k);if(total(top)>=k*T)return s;}throw Error('none');},
};
export default checks;
