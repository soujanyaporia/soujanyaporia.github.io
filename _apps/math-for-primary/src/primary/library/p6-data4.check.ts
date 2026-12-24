import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;t?:string;p?:number[][];thin?:boolean;at?:number[]};
const fig=(q:Seen)=>q.picture as unknown as {label:string;items:Item[]};
const tab=(q:Seen)=>q.picture as unknown as {head:string[];rows:string[][]};
const chart=(q:Seen)=>q.picture as unknown as {labels:string[];values:number[]};
const ctx=(q:Seen)=>q.context??[];
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};

/** The graph’s own points, read off the numbered grid. */
function graphPoints(q:Seen){
 const it=fig(q).items,texts=it.filter(i=>i.k==='text'&&/^\d+$/.test(i.t!)),ys=texts.filter(i=>i.at![0]<0),xs=texts.filter(i=>i.at![1]<0&&i.at![0]>=0);
 const scale=(a:Item[],d:number)=>(Number(a[1].t)-Number(a[0].t))/(a[1].at![d]-a[0].at![d]);
 const sx=scale(xs,0),sy=scale(ys,1),line=only(it.filter(i=>i.k==='line'&&i.p!.length===3));
 return line.p!.map(([x,y])=>[Math.round(x*sx*1000)/1000,Math.round(y*sy*1000)/1000]);
}

const checks:Record<string,Check>={
 'p6-covered-digits-average':q=>{
  const [n,M]=nums(ctx(q)[0]),words=need(ctx(q)[1].match(/The numbers are (.*)\.$/))[1].split(/, | and /),found:number[][]=[];
  for(let A=0;A<10;A++)for(let B=0;B<10;B++){const list=words.map(w=>w.replace('A',String(A)).replace('B',String(B)));if(list.some(w=>w.length!==2||w[0]==='0'))continue;if(list.length!==n)throw Error('count');if(total(list.map(Number))===n*M)found.push([A,B,Number(list[n-2]),Number(list[n-1])]);}
  if(/A \+ B/.test(q.prompt))return only([...new Set(found.map(f=>f[0]+f[1]))]);
  if(/greatest/.test(q.prompt))return Math.max(...found.map(f=>f[2]));
  const f=only(found);return JSON.stringify([String(f[2]),String(f[3])]);},
 'p6-charge-graph-with-bend':q=>{
  const [p0,p1,p2]=graphPoints(q),a=p1[0];
  const charge=(x:number)=>{const [u,v]=x<=a?[p0,p1]:[p1,p2];return u[1]+(v[1]-u[1])*(x-u[0])/(v[0]-u[0]);};
  if(/for each/.test(q.prompt))return charge(a+1)-charge(a);
  if(/charged \$|It cost \$/.test(q.prompt)){const c=nums(q.prompt)[0],found:number[]=[];for(let x=a+1;x<=2000;x++)if(charge(x)===c)found.push(x);return only(found);}
  return charge(nums(q.prompt.replace('m³','m'))[0]);},
 'p6-two-way-table-relation':q=>{
  const t=tab(q),TA=Number(t.rows[0][3]),first=Number(t.rows[2][1]),T=Number(t.rows[2][3]),link=need(ctx(q)[1].match(/is (\d+%|\d+\/\d+) of/))[1];
  const [n,d]=link.endsWith('%')?[parseInt(link),100]:link.split('/').map(Number),found:number[]=[];
  for(let g=0;g<=TA;g++){const h=T-first-g;if(h>=0&&h*d===g*n)found.push(g);}
  const g1=only(found),b1=TA-g1,b2=first-b1,want=need(q.prompt.match(/number of (.*) in (.*)\?/)),row=t.rows.findIndex(r=>r[0]===want[2]),second=want[1]===t.head[2].toLowerCase();
  return second?(row===0?g1:T-first-g1):(row===0?b1:b2);},
 'p6-graph-fits-clues':q=>{
  const graphs=[...fig(q).label.matchAll(/Graph (\d): ([^.]*)\./g)].map(x=>({name:`Graph ${x[1]}`,h:[...x[2].matchAll(/is (\d+) spaces?/g)].map(y=>Number(y[1]))}));
  if(graphs.length!==4)throw Error('graphs');
  const c=ctx(q);let fits:(h:number[])=>boolean;
  if(/two lines/.test(c[0])){const each=nums(c[0].split('two lines')[1])[0],fall=nums(c[1])[0],rise=nums(c[2])[0];fits=h=>(h[0]-h[1])*each===fall&&(h[2]-h[1])*each===rise;}
  else{const k=nums(c[3])[0];fits=h=>h[0]*2===h[1]&&h[2]===k*h[0]&&h.slice(0,3).every(x=>x>h[3]);}
  return only(graphs.filter(g=>fits(g.h))).name;},
 'p6-choose-numbers-same-average':q=>{
  const card=nums(ctx(q)[0]),fixed=nums(ctx(q)[1]),size=nums(ctx(q)[2])[0],rest=card.filter(x=>!fixed.includes(x)),found:string[]=[];
  if(card.length!==9||rest.length!==9-fixed.length)throw Error('card');
  for(let i=0;i<rest.length;i++)for(let j=i+1;j<rest.length;j++){const group=[...fixed,rest[i],rest[j]];if(group.length===size&&total(group)*9===total(card)*size)found.push(`${Math.min(rest[i],rest[j])} and ${Math.max(rest[i],rest[j])}`);}
  return only(found);},
 'p6-points-band-average':q=>{
  const bands=tab(q).rows.map(r=>({p:Number(r[0]),from:nums(r[1])[0],to:/more/.test(r[1])?10000:nums(r[1])[1]}));
  const points=(x:number)=>only(bands.filter(b=>x>=b.from&&x<=b.to)).p,[r1,r2]=nums(ctx(q)[0]),T=nums(ctx(q)[1])[0];
  for(let x=bands[bands.length-1].from;x<1000;x++)if(points(r1)+points(r2)+points(x)===3*T)return x;
  throw Error('none');},
 'p6-member-against-own-average':q=>{
  const c=ctx(q),known=c.slice(0,-1).map(l=>nums(l)[0]),last=c[c.length-1],k=nums(last)[0],n=known.length+1,sign=/fewer/.test(last)?-1:1,found:number[]=[];
  for(let x=0;x<=500;x++)if((total(known)+x)+-n*(x-sign*k)===0)found.push(x);
  const own=only(found),all=total(known)+own;return /altogether/.test(q.prompt)?all:/average/.test(q.prompt)?all/n:own;},
 'p6-average-change-from-graph':q=>{
  const v=chart(q).values,changes=v.slice(1).map((x,i)=>x-v[i]),avg=total(changes)/changes.length;
  return /percentage/.test(q.prompt)?JSON.stringify([String(Math.round((v[2]/v[0]-1)*100000)/1000),String(avg)]):avg;},
 'p6-bar-recorded-too-high':q=>{
  const {labels,values}=chart(q),p=nums(ctx(q)[1])[0],found:{label:string;true:number}[]=[];
  values.forEach((v,i)=>{for(let t=1;t<=v;t++)if(t*(100+p)===v*100&&total(values)-v+t===7*24)found.push({label:labels[i],true:t});});
  const f=only(found);return q.choices?f.label:f.true;},
 'p6-most-under-ranking':q=>{
  const N=nums(ctx(q)[0])[0],rows=tab(q).rows,top=need(ctx(q)[1].match(/More children chose (\w+)/))[1],bottom=need(ctx(q)[1].match(/Fewer children chose (\w+)/))[1],target=need(q.prompt.match(/chosen (\w+)\?/))[1];
  const known=rows.filter(r=>r[1]!=='?').map(r=>Number(r[1]));let best=0;
  for(let a=1;a<=N;a++)for(let b=1;b<=N;b++){const c=N-a-b-total(known);if(c<1)continue;const by:Record<string,number>={[top]:a,[bottom]:b,[target]:c},all=rows.map(r=>r[1]==='?'?by[r[0]]:Number(r[1]));
   if(rows.every((r,i)=>(r[0]===top||all[i]<a)&&(r[0]===bottom||all[i]>b)))best=Math.max(best,c);}
  return best;},
};
export default checks;
