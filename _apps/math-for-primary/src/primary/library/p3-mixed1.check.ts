import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const pm=(t:string)=>{const m=t.match(/(\d+)(?:\.(\d\d))? (a\.m\.|p\.m\.)/)!;return (Number(m[1])%12+(m[3]==='p.m.'?12:0))*60+Number(m[2]??0);};
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const checks:Record<string,Check>={
 'p3-order-angles':q=>{
  const it=items(q),ang=it.flatMap(i=>i.k==='line'&&i.p.length===3?[{x:i.p[1][0],a:angleOf(i.p[1],i.p[0],i.p[2])}]:[]),lab=it.flatMap(i=>i.k==='text'?[{x:i.at[0],t:i.t}]:[]);
  const row=ang.map(a=>({a:a.a,t:lab.find(l=>Math.abs(l.x-a.x)<.01)!.t})),up=/smallest to the largest/.test(q.prompt);
  return row.sort((p,r)=>up?p.a-r.a:r.a-p.a).map(r=>r.t).join(', ');},
 'p3-times-as-many-difference':q=>{
  const [k,d]=nums(ctx(q).replace(/(\d+) times/,'$1 times')),want=/altogether/.test(q.prompt)?'both':q.prompt.match(/does (\w+) have/)![1]===ctx(q).match(/^(\w+)/)![1]?'big':'small';
  for(let u=1;u<2000;u++)if(k*u-u===d)return want==='both'?k*u+u:want==='big'?k*u:u;throw Error('none');},
 'p3-equal-perimeter-pair':q=>{
  const it=items(q),rs=it.flatMap(i=>i.k==='poly'?[i.p]:[]),lab=it.flatMap(i=>i.k==='text'?[{at:i.at,t:i.t}]:[]),side=it.flatMap(i=>i.k==='side'?[i]:[]);
  const per=rs.map((p,i)=>{const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),cx=(Math.min(...xs)+Math.max(...xs))/2,t=lab.find(l=>Math.abs(l.at[0]-cx)<.01)!.t;
   const bottom=side.find(s=>Math.abs(s.a[0]-Math.min(...xs))<.01&&s.a[1]===0&&s.b[1]===0)!;if(nums(bottom.t)[0]!==w)throw Error('label');void i;return {t,p:2*(w+h)};});
  const ok:string[]=[];for(let i=0;i<per.length;i++)for(let j=i+1;j<per.length;j++)if(per[i].p===per[j].p)ok.push([per[i].t,per[j].t].sort().join(' and '));
  if(ok.length!==1)throw Error('pairs '+ok);return ok[0];},
 'p3-tiles-cover-wall':q=>{
  const it=items(q),sides=it.flatMap(i=>i.k==='side'?[i]:[]);
  if(/^How many tiles/.test(q.prompt)){const [W,H,t,b]=nums(ctx(q));let k=0;for(let x=0;x+t<=W;x+=t)for(let y=0;y+b<=H;y+=b)k++;return k;}
  const wall=it.find(i=>i.k==='poly'&&i.fill==='none') as {p:Pt[]},H=Math.max(...wall.p.map(p=>p[1])),W=Math.max(...wall.p.map(p=>p[0])),tiles=it.filter(i=>i.k==='poly'&&i.fill==='a').length,top=sides.find(s=>s.a[1]===H&&s.b[1]===H)!,t=nums(top.t)[0];
  let cols=0;for(let x=0;x+t<=W;x+=t)cols++;return JSON.stringify([String(H/tiles),String(cols*tiles)]);},
 'p3-timeline-gaps':q=>{
  const it=items(q),tm=it.flatMap(i=>i.k==='text'&&/[ap]\.m\./.test(i.t)?[{x:i.at[0],v:pm(i.t)}]:[]).sort((a,b)=>a.x-b.x),bx=it.flatMap(i=>i.k==='text'&&/^\?/.test(i.t)?[{x:i.at[0],t:i.t}]:[]).sort((a,b)=>a.x-b.x);
  const ans=bx.map((b,i)=>{const g=tm[i+1].v-tm[i].v;return /h$/.test(b.t)?g/60:g;});
  return bx.length===3?JSON.stringify(ans.map(String)):JSON.stringify(ans.map(String));},
 'p3-finish-weekday-daily':q=>{
  const c=ctx(q),[total,rate]=nums(c.replace(/(\d+) (pages|pictures|paper cranes|cranes)/,'$1 $2')),day=DAYS.findIndex(d=>c.includes(d));
  let left=total,d=day;for(;;){left-=rate;if(left<=0)return DAYS[d%7];d++;}},
 'p3-fewest-containers':q=>{const [c,T]=nums(ctx(q));let k=0;while(k*c<T)k++;return k;},
 'p3-dearer-item-and-change':q=>{
  const c=ctx(q),[p,d]=nums(c),note=nums(q.prompt.match(/\$\d+ note/)![0])[0],dear=Math.round((p+d)*100),ch=note*100-dear;
  if(ch<=0)throw Error('no change');return JSON.stringify([(dear/100).toFixed(2),(ch/100).toFixed(2)]);},
 'p3-total-part-rest-more':q=>{
  const [T,a]=nums(ctx(q)),rest=T-a;
  return /^\(a\)/.test(q.prompt)?JSON.stringify([String(rest),String(rest-a)]):rest-a;},
 'p3-containers-and-more-container':q=>{
  const [k]=nums(q.prompt),[base]=nums(ctx(q).split('.')[0]),[ex]=nums(ctx(q).split('.')[1]);let t=0;for(let i=0;i<k;i++)t+=base;return t+base+ex;},
 'p3-groups-in-product':q=>{
  const [a,b]=nums(q.prompt.replace(/^.*product of /,'')),W=['twos','threes','fours','fives','sixes','sevens','eights','nines'],n=W.findIndex(w=>q.prompt.includes(' '+w+' '))+2;
  let left=a*b,k=0;while(left>=n){left-=n;k++;}if(left)throw Error('not exact');return k;},
 'p3-count-smaller-than-right':q=>{
  const poly=items(q).find(i=>i.k==='poly') as {p:Pt[]},P=poly.p,n=P.length,small=P.filter((p,i)=>angleOf(p,P[(i+n-1)%n],P[(i+1)%n])<90).length;
  return /larger/.test(q.prompt)?n-small:small;},
};
export default checks;
