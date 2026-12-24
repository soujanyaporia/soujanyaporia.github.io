import type {Check,Seen} from './check';
import {nums} from './check';

type Bars={labels:string[];values:number[]};
type Table={head:string[];rows:string[][]};
type Fig={label:string;items:{k:string;t?:string;from?:number;to?:number}[]};
const text=(q:Seen)=>(q.context??[]).join(' ');
const chart=(q:Seen)=>q.picture as unknown as Bars;
const tab=(q:Seen)=>q.picture as unknown as Table;
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const top=<T,>(a:T[],score:(x:T)=>number)=>{const best=Math.max(...a.map(score));return only(a.filter(x=>score(x)===best));};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
/** A simplified fraction, found by trying every bottom number. */
const frac=(x:number)=>{for(let d=1;d<=2000;d++){const n=Math.round(x*d);if(Math.abs(x*d-n)<1e-7)return d===1?String(n):`${n}/${d}`;}throw Error('fraction');};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const ratio=(a:number,b:number)=>`${a/gcd(a,b)} : ${b/gcd(a,b)}`;
/** Names and shares read from the pie: share comes from the drawn slice. */
const slices=(q:Seen)=>{const items=(q.picture as unknown as Fig).items,out:{name:string;share:number}[]=[];for(let i=0;i<items.length;i++)if(items[i].k==='sector')out.push({name:items[i+1].t!,share:(items[i].to!-items[i].from!)/360});return out;};
const find=(q:Seen,name:string)=>only(slices(q).filter(s=>s.name===name)).share;
const whole=(x:number)=>{if(Math.abs(x-Math.round(x))>1e-6)throw Error('not whole '+x);return Math.round(x);};
const mins=(s:string)=>{const m=need(s.match(/(\d+):(\d+) (a|p)/));return (Number(m[1])%12)*60+Number(m[2])+(m[3]==='p'?720:0);};
const colour=(q:Seen)=>tab(q).rows.map(r=>({name:r[0],a:Number(r[1]),b:Number(r[2])}));
const join=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const dayOf=(q:Seen)=>chart(q).labels.map((l,i)=>({name:FULL[l]??l,v:chart(q).values[i]}));

const checks:Record<string,Check>={
 'p6-read-graph':q=>{const {labels,values}=chart(q);
  if(/left at the end of/.test(q.prompt))return only(dayOf(q).filter(d=>q.prompt.includes(d.name))).v;
  const cost=Number(need(q.prompt.match(/\$(\d+)/))[1]),units=Number(labels[values.indexOf(cost)]);
  return /How many more/.test(q.prompt)?units-nums(need(text(q).match(/already used \d+/))[0])[0]:units;},
 'p6-pie-scale-counts':q=>{const m=need(text(q).match(/(\d+) pupils chose (\w+)\./)),known=Number(m[1]);
  for(let all=1;all<=2000;all++){if(Math.abs(all*find(q,m[2])-known)>1e-6)continue;return whole(all*total(slices(q).filter(s=>new RegExp(`chose .*\\b${s.name}\\b`).test(q.prompt)).map(s=>s.share)));}throw Error('no total');},
 'p6-graph-greatest-change':q=>{const {labels,values}=chart(q);
  if(/between which two months/i.test(q.prompt))return top(values.slice(1).map((v,i)=>({rise:v-values[i],name:`${FULL[labels[i]]} to ${FULL[labels[i+1]]}`})),x=>x.rise).name;
  if(/kites sold/.test(q.prompt)){let before=nums(text(q))[0];return top(dayOf(q).map(d=>{const sold=before-d.v;before=d.v;return {name:d.name,sold};}),x=>x.sold).name;}
  let before=0;return only(dayOf(q).filter(d=>{const same=d.v===before;before=d.v;return same;})).name;},
 'p6-graph-part-of-total':q=>{const p=q.prompt;
  if(/at least/.test(p)){const row=tab(q).rows[0].slice(1).map(Number),k=nums(p)[0];return frac(total(row.filter((_,i)=>i>=k))/total(row));}
  const data=q.picture&&'values' in (q.picture as object)?chart(q).labels.map((l,i)=>[l,chart(q).values[i]] as [string,number]):tab(q).rows.map(r=>[r[0],Number(r[1])] as [string,number]),all=total(data.map(d=>d[1])),get=(n:string)=>only(data.filter(d=>d[0].toLowerCase()===n.toLowerCase()))[1];
  const r=p.match(/who (.+) to the total number of pupils who (.+) or (.+)\?/),way2=(s:string)=>get(s==='walk'?'Walk':s.replace('go by ',''));if(r)return ratio(way2(r[1]),way2(r[2])+way2(r[3]));
  const way=get(/walk to school/.test(p)?'Walk':need(p.match(/by (\w+)\?/))[1]);
  return /percentage/.test(p)?way/all*100:frac(way/all);},
 'p6-graph-rank':q=>{
  if(/more than/.test(q.prompt)){const [p]=nums(q.prompt),target=nums(text(q))[0];return chart(q).values.filter(v=>v*100>p*target).length;}
  const order=tab(q).rows.map(r=>({n:r[0],t:Number(r[1])})).sort((a,b)=>a.t-b.t);
  if(new Set(order.map(o=>o.t)).size!==4)throw Error('tie');
  return /first and third/.test(q.prompt)?only(q.choices!.filter(c=>c.includes(order[0].n)&&c.includes(order[2].n))):/slowest/.test(q.prompt)?order[3].n:order[0].n;},
 'p6-graph-times-as-many':q=>{const days=dayOf(q),read=(n:string)=>only(days.filter(d=>d.name===n)).v,said=text(q)+' '+q.prompt;
  if(/not drawn/.test(said)){const f=said.match(/was 1\/(\d)/);return f?read('Tuesday')/Number(f[1]):read('Tuesday')*(/Twice/.test(said)?2:3);}
  const sum=q.prompt.match(/1\/(\d) of the total sold on (\w+) and (\w+)\?/);
  if(sum)return only(days.filter(d=>d.v*Number(sum[1])===read(sum[2])+read(sum[3]))).name;
  const m=need(q.prompt.match(/sold (?:(\d) times|1\/(\d) of) the number sold on (\w+)/)),want=m[1]?read(m[3])*Number(m[1]):read(m[3])/Number(m[2]);
  return only(days.filter(d=>d.v===want)).name;},
 'p6-table-threshold-sum':q=>{const limit=nums(q.prompt)[0],fewer=/or fewer/.test(q.prompt);let sum=0;
  for(const [range,...cells] of tab(q).rows){const [lo,hi]=nums(range);let inside=0;for(let s=lo;s<=hi;s++)if(fewer?s<=limit:s>limit)inside++;if(inside&&inside!==hi-lo+1)throw Error('row is split');if(inside)sum+=total(cells.map(Number));}return sum;},
 'p6-missing-category-fraction':q=>{const t=text(q),cells=tab(q).rows.map(r=>r[1]);
  const pct=t.match(/Red files made up (\d+)%.*blue (\d+)% and green (\d+)%/);
  if(pct){const all=Number(cells[0])*100/Number(pct[1]);return whole(all*(100-Number(pct[1])-Number(pct[2])-Number(pct[3]))/100);}
  const known=total(cells.slice(0,3).map(Number)),half=/Half of all/.test(t),m=half?['','1','2']:need(t.match(/was (\d)\/(\d) of/)),f=Number(m[1])/Number(m[2]),ofOthers=/total number of red/.test(t);
  const fits:number[]=[];for(let y=1;y<=2000;y++)if(Math.abs(y-f*(ofOthers?known:known+y))<1e-7)fits.push(y);return only(fits);},
 'p6-paired-groups':q=>{const rows=colour(q),p=q.prompt;
  if(/difference between/.test(p))return top(rows,r=>Math.abs(r.a-r.b)).name;
  if(/most files sold/.test(p))return top(rows,r=>r.a+r.b).name;
  if(/Shop A sell more/.test(p))return join(rows.filter(r=>r.a>r.b).map(r=>r.name));
  const m=need(p.match(/how many more (\w+) files than (\w+) files/)),get=(n:string)=>only(rows.filter(r=>r.name.toLowerCase()===n));return get(m[1]).a+get(m[1]).b-get(m[2]).a-get(m[2]).b;},
 'p6-graph-difference':q=>{const days=[...q.prompt.matchAll(/on (\w+day)/g)].map(m=>m[1]);
  if(/If n =/.test(q.prompt)){const n=nums(q.prompt)[0],get=(d:string)=>parseInt(only(tab(q).rows.filter(r=>r[0]===d))[1])*n;return get(days[0])-get(days[1]);}
  const get=(d:string)=>only(dayOf(q).filter(x=>(x.name==='Sun'?'Sunday':x.name)===d)).v;return get(days[0])-get(days[1]);},
 'p6-pie-share':q=>{const p=q.prompt,named=slices(q).filter(s=>new RegExp(`\\b${s.name}\\b`).test(p));
  if(/angle of the/.test(text(q))){const d=nums(need(text(q).match(/is \d+°/))[0])[0];if(Math.abs(named[0].share*360-d)>.01)throw Error('not to scale');return frac(d/360);}
  if(/percentage/.test(p)){const others=(q.picture as unknown as Fig).items.filter(i=>/%$/.test(i.t??'')).map(i=>parseInt(i.t!));return 100-total(others);}
  if(/ratio/.test(p)){const at=(n:string)=>p.indexOf(n),[a,b]=named.sort((x,y)=>at(x.name)-at(y.name)).map(s=>Math.round(s.share*100));return ratio(a,b);}
  return frac(total(named.map(s=>s.share)));},
 'p6-pie-relationships':q=>{const t=text(q),drawn=(n:string)=>find(q,n);
  // Solve from the words by trying a whole shop of 1200 fruits, then confirm the drawing agrees.
  const agree=(v:number,n:string)=>{if(Math.abs(v-drawn(n))>1e-6)throw Error('drawing disagrees for '+n);};
  const f=t.match(/1\/(\d+) of the fruits are apples and 1\/(\d+) are oranges/);
  if(f){const N=Number(f[1])*Number(f[2])*24,a=N/Number(f[1]),o=N/Number(f[2]),k=t.match(/mangoes is (\d) times/),fits:number[]=[];
   for(let pears=0;pears<=N;pears++){const mangoes=k?pears*Number(k[1]):pears;if(a+o+pears+mangoes===N)fits.push(pears);}const pears=only(fits);agree(pears/N,'Pears');return frac(k?pears/N:(pears+o)/N);}
  const r=t.match(/(\d+)% of the fruits are apples and (\d+)% are mangoes.*ratio (\d) : (\d)/);
  if(r){const left=100-Number(r[1])-Number(r[2]),share=left/100*Number(r[3])/(Number(r[3])+Number(r[4]));agree(share,'Pears');return frac(share);}
  const all=Number(need(t.match(/There are (\d+) fruits/))[1]),k=Number(need(t.match(/1\/(\d) of the number of mangoes/))[1]),fits:number[]=[];
  for(let apples=0;apples<=all;apples++)if(apples*2+all/2+all/2/k===all)fits.push(apples);agree(only(fits)/all,'Apples');return fits[0];},
 'p6-data-statements':q=>{const s=need(text(q).match(/Statement: (.*)$/))[1],rows=tab(q).rows,given=rows.find(r=>r[0]==='Total'),months=rows.filter(r=>r[0]!=='Total');
  const holds=(v:Record<string,number>)=>{const all=total(Object.values(v));let m;
   if((m=s.match(/^(\d+) more cars were sold in (\w+) than in (\w+)/)))return v[m[2]]-v[m[3]]===Number(m[1]);
   if((m=s.match(/^Altogether, (\d+) cars/)))return all===Number(m[1]);
   if((m=s.match(/total for (\w+) and (\w+) is the same/)))return 2*(v[m[1]]+v[m[2]])===all;
   if((m=s.match(/^(\d+) cars were sold in (\w+)\./)))return v[m[2]]===Number(m[1]);
   if((m=s.match(/^More cars were sold in (\w+) than in (\w+)/)))return v[m[1]]>v[m[2]];
   m=need(s.match(/^(\w+) had the highest sales/));return Object.entries(v).every(([k,x])=>k===m![1]||v[m![1]]>x);};
  // Try every value the covered number could take.
  const hidden=months.find(r=>r[1]==='?'),base=Object.fromEntries(months.map(r=>[r[0],Number(r[1])])),seen=new Set<boolean>();
  if(!hidden)seen.add(holds(base));else for(let x=0;x<=1000;x+=10){const v={...base,[hidden[0]]:x};if(!given||total(Object.values(v))===Number(given[1]))seen.add(holds(v));}
  return seen.size===2?'Not possible to tell':seen.has(true)?'True':'False';},
 'p6-frequency-weighted':q=>{const t=tab(q),row=t.rows[0].slice(1),gap=row.indexOf('?'),fill=(n:number)=>row.map((c,i)=>i===gap?n:Number(c));
  const fits:number[]=[];
  if(/distance/.test(q.prompt)){const [members,p,r]=nums(text(q)),kids=members*r/(p+r),km=t.head.slice(1).map(h=>nums(h)[0]);for(let n=0;n<=kids;n++)if(total(fill(n))===kids)fits.push(n);return total(fill(only(fits)).map((c,i)=>c*km[i]));}
  const pets=t.head.slice(1).map(Number),value=(n:number)=>total(fill(n).map((c,i)=>c*pets[i])),asks=/altogether\?/.test(q.prompt);
  for(let n=0;n<=200;n++)if(asks?total(fill(n))===nums(text(q))[0]:value(n)===nums(text(q))[0])fits.push(n);
  return asks?value(only(fits)):only(fits);},
 'p6-group-average-statements':q=>{const t=text(q),s=need(t.match(/Statement: (.*)$/))[1],seen=new Set<boolean>();
  if(/boys/.test(t)){const [avg,boys]=[Number(need(t.match(/group of children is (\d+)/))[1]),Number(need(t.match(/of the boys is (\d+)/))[1])];
   // Many possible classes of two boys and two girls with these averages.
   for(let d=-25;d<=25;d++)for(let e=-25;e<=25;e++){const B=[boys+d,boys-d],girls=2*avg-boys,G=[girls+e,girls-e],m=s.match(/(?:girl has a mass of|girls is) (\d+) kg/);
    seen.add(/Every girl/.test(s)?G.every(g=>g===Number(m![1])):/Every boy/.test(s)?Math.min(...B)>Math.max(...G):m?total(G)/2===Number(m[1]):/boys is more/.test(s)?total(B)>total(G):total(G)>total(B));}
  }else{const avg=Number(need(t.match(/together is (\d+)/))[1]),a=Number(need(t.match(/of Class A is (\d+)\./))[1]);
   for(let na=1;na<=40;na++)for(let nb=1;nb<=40;nb++){const b=(avg*(na+nb)-a*na)/nb;if(b<0||b>100)continue;const m=s.match(/(less|more) than (\d+)\./),c=s.match(/(less|more) than that of Class A/);
    seen.add(m?(m[1]==='less'?b<Number(m[2]):b>Number(m[2])):c![1]==='less'?b<a:b>a);}}
  return seen.size===2?'Not possible to tell':seen.has(true)?'True':'False';},
 'p6-average-remaining-part':q=>{const t=text(q),fits:number[]=[];
  if(/girls/.test(t)){const [n,all,boys,a1]=nums(t);for(let g=0;g<=200;g++)if(Math.abs(boys*a1+(n-boys)*g-n*all)<1e-6)fits.push(g);return only(fits);}
  if(/average mass/.test(t)){const avg=Number(need(t.match(/is (\d+(?:\.\d+)?) kg\./))[1]),[,a,b]=need(t.match(/mass is (\d+) kg and \w+’s mass is (\d+) kg/)).map(Number),[,p,r]=need(t.match(/is (\d+) : (\d+)/)).map(Number);return avg*4-a-b-b*r/p;}
  const n=Number(need(t.match(/bought (\d+) things/))[1]),avg=Number(need(t.match(/average price was \$(\d+)/))[1]),bag=Number(need(t.match(/costing \$(\d+)/))[1]),[,k,price]=need(t.match(/other (\d+) things were books with an average price of \$(\d+)/)).map(Number);
  for(let s=0;s<=500;s++)if((bag+s+k*price)/n===avg)fits.push(s);return only(fits);},
 'p6-average-derived-values':q=>{const t=text(q);
  if(/bag/.test(t)){const [price,n]=nums(need(t.match(/bag for \$\d+ and \d+/))[0]),d=Number(need(t.match(/1\/(\d)/))[1]);let all=price;for(let i=0;i<n;i++)all+=price/d;return all;}
  if(/stickers/.test(t)){const [a,b,p]=nums(t);return (a+b+b+b*p/100)/3;}
  const [,x]=need(t.match(/Ali scored (\d+) points/)).map(Number),k=Number(need(t.match(/Ben scored (\d) times/))[1]),j=Number(need(t.match(/Ali scored (\d) times/))[1]);
  let cai=0;while(cai*j<x)cai++;return (x+x*k+cai)/3;},
 'p6-graph-left-over':q=>{const all=nums(text(q))[0],muffin=/muffins/.test(q.prompt),most=muffin?/most muffins left/.test(q.prompt):/most cars/.test(q.prompt);
  const times=['8 a.m.','9 a.m.','10 a.m.','11 a.m.','12 noon'],data=muffin?dayOf(q).map(d=>({name:d.name,v:all-d.v})):chart(q).values.map((v,i)=>({name:times[i],v:all-v}));
  return top(data,d=>most?d.v:-d.v).name;},
 'p6-graph-money-collected':q=>{const t=text(q),rows=tab(q).rows,money=(s:string)=>Number(s.replace(/[$,]/g,''));
  if(/How many/.test(q.prompt)){const got=Number(need(t.match(/\$(\d+\.\d\d)/))[1]),food=need(q.prompt.match(/many (\w+) burgers/))[1],price=money(only(rows.filter(r=>r[0].toLowerCase()===food))[1]);let n=0;while(n*price<got-1e-6)n++;return n;}
  if(/fans/.test(q.prompt)){const price=nums(t)[0],r=only(rows.filter(x=>q.prompt.includes(x[0]))),b=money(r[2])/price,a=Number(r[1]);return b>a?'More':b<a?'Fewer':'The same number';}
  return top(rows,r=>money(r[1])*Number(r[2]))[0];},
 'p6-graph-above-average':q=>{
  if(/25%/.test(q.prompt)){const v=tab(q).rows.map(r=>Number(r[1]));return v.filter(x=>x*4>total(v)).length;}
  const v=chart(q).values;if(/above the average/.test(q.prompt))return v.filter(x=>x*v.length>total(v)).length;
  let a=0;while(a*v.length<total(v))a++;return a;},
 'p6-bus-timetable':q=>{const rows=tab(q).rows,m=need(text(q).match(/(\d+) minutes? after the (\d+:\d+ [ap])/)),now=mins(m[2])+Number(m[1]);
  return rows.filter(r=>mins(r[0])>=now).sort((a,b)=>mins(a[0])-mins(b[0]))[0][1];},
 'p6-queue-spacing':q=>{const [all,gap]=nums(text(q));let last=-Infinity,n=0;for(let i=0;i<all;i++)if(i-last>gap){n++;last=i;}return n;},
};
export default checks;
