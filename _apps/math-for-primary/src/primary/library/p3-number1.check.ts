import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const find=(ok:(x:number)=>boolean,max=30000)=>{const hits:number[]=[];for(let x=0;x<=max;x++)if(ok(x))hits.push(x);return only(hits);};
const trip=(a:number,b:number,c:number)=>JSON.stringify([String(a),String(b),String(c)]);
const duo=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
function perms<T>(a:T[]):T[][]{return a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));}
const PLACES=['thousands','hundreds','tens','ones'];
const WORDS=['','','twos','threes','fours','fives','sixes','sevens','eights','nines'];
type Bars={labels:string[];values:number[]};
type Fig={items:{k:string;t?:string;a?:[number,number];b?:[number,number];at?:[number,number]}[]};
const times=(t:string)=>/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]);
/** Metres from text like “1 km 20 m” or “540 m”. */
const metres=(t:string)=>{const km=t.match(/(\d+) km/),m=t.match(/(?:km )?(\d+) m(?!\w)/);return (km?Number(km[1])*1000:0)+(m?Number(m[1]):0);};

const checks:Record<string,Check>={
 'p3-digit-place-name':q=>{
  if(/^In /.test(q.prompt)){const [n,d]=nums(q.prompt),i=String(n).indexOf(String(d));if(String(n).lastIndexOf(String(d))!==i)throw Error('repeat');return PLACES[i];}
  if(/value of the digit/.test(q.prompt)){const [d,n]=nums(q.prompt),i=String(n).indexOf(String(d));if(i<0)throw Error('absent');return d*10**(3-i);}
  const n=String(nums(q.prompt).pop()),p=PLACES.find(x=>q.prompt.includes(`the ${x} place`))!;return Number(n[PLACES.indexOf(p)]);
 },
 'p3-total-less-subgroup':q=>{const [a,b,c]=nums(ctx(q));let left=0;for(let i=0;i<a+b;i++)if(i>=c)left++;return left;},
 'p3-order-clues':q=>{
  const c=ctx(q),who=q.choices!,least=c.match(/(\w+) \w+ the least number/),most=c.match(/(\w+) \w+ the most number/),mid=c.match(/(\w+) \w+ more .* than (\w+) but fewer than (\w+)/)!;
  const ok=perms(who).filter(p=>{const r=(n:string)=>p.indexOf(n);return (!least||p[0]===least[1])&&(!most||p[3]===most[1])&&r(mid[2])<r(mid[1])&&r(mid[1])<r(mid[3]);});
  const asked=q.prompt.includes('second most')?2:q.prompt.includes('most')?3:0;
  return only(ok.map(p=>p[asked]));
 },
 'p3-min-boxes-two-days':q=>{const [a,b,c]=nums(ctx(q));let boxes=0;while(boxes*c<a+b)boxes++;return boxes;},
 'p3-same-start-pair':q=>{const [b,g,e]=nums(ctx(q)),S=find(x=>x-g===e);return duo(S,S+b-e);},
 'p3-widen-gap':q=>{const [x,y,N]=nums(ctx(q)),s=find(t=>2*t-x+y===N,2000);return duo(x+y,s-x);},
 'p3-removed-from-start':q=>{const [start,left]=nums(ctx(q));return find(x=>left+x===start,20000);},
 'p3-boxes-less-given':q=>{const [n,per,left]=nums(ctx(q));let all=0;for(let i=0;i<n;i++)all+=per;return find(x=>all-x===left,5000);},
 'p3-groups-combined':q=>{
  const t=q.prompt;
  if(q.choices){const [a,b]=nums(t),c=WORDS.findIndex(w=>w&&t.includes(' '+w+' ')||w&&t.includes(' '+w+' =')),want=a*c+b*c;return only(q.choices.filter(x=>{const [p,r]=nums(x);return p*r===want;}));}
  if(/value of/.test(t)){const [a,b]=nums(t),c=WORDS.findIndex(w=>w&&t.includes(w)),sum=a*c+b*c;if(c<2)throw Error('word');return sum;}
  const [a,c,b]=nums(t);return find(x=>x*c===a*c+b*c,100);
 },
 'p3-times-then-times-of-total':q=>{
  const t=q.context!,s=nums(t[0])[0],d=s*times(t[1]),l=(s+d)*times(t[2]);return /altogether/.test(q.prompt)?s+d+l:l;
 },
 'p3-unequal-start-same-end':q=>{
  const t=ctx(q),a=nums(t)[0],bought=t.match(/bought (\d+) more/),sold=t.match(/sold (\d+)/),firstBought=t.indexOf('bought')<t.indexOf('sold');
  const x=Number(firstBought?bought![1]:sold![1]),y=Number(firstBought?sold![1]:bought![1]);
  // first kind: bought x or sold x; second kind: the other change.
  const first=firstBought?a+x:a-x;
  return find(b=>(firstBought?b-y:b+y)===first,5000);
 },
 'p3-sum-from-gap':q=>{
  const [d,g]=nums(ctx(q)),other=/greater/.test(ctx(q))?g-d:g+d;if(other<0)throw Error('neg');return g+other;
 },
 'p3-three-clues-mass':q=>{
  const [d1,d2,a]=nums(ctx(q));return find(B=>{const C=B+d2;return B<C&&a-B===d1&&B<a&&Math.min(a,B,C)===B;},500)+d2;
 },
 'p3-two-groups-hidden-difference':q=>{
  const [d,T,f]=nums(ctx(q));
  return find(students=>{const teachers=students+d,female=f,maleTeachers=T,femaleTeachers=f;return teachers===maleTeachers+femaleTeachers&&students>=female;},500)-2*f;
 },
 'p3-two-journeys':q=>{
  const text=ctx(q),who=[...text.matchAll(/(\w+) leaves home/g)].map(x=>x[1]),t=[...text.matchAll(/(\d+)\.(\d\d) a\.m\./g)].map(x=>Number(x[1])*60+Number(x[2]));
  const a=t[1]-t[0],b=t[3]-t[2];return `${a<b?who[0]:who[1]}, ${Math.abs(a-b)} minutes shorter`;
 },
 'p3-measure-both-ways':q=>{
  const p=q.prompt,f=/km|kg|ℓ/.test(p)?1000:100,[A,B,N]=nums(p);return trip(A*f+B,Math.floor(N/f),N-Math.floor(N/f)*f);
 },
 'p3-map-shortest':q=>{
  const sides=(q.picture as unknown as Fig).items.filter(i=>i.k==='side'),key=(p:[number,number])=>p.join(','),edges=sides.map(i=>({a:key(i.a!),b:key(i.b!),len:metres(i.t!)}));
  const texts=(q.picture as unknown as Fig).items.filter(i=>i.k==='text'),pm=/from (\S+) to (\S+?)\?/.exec(q.prompt)!;
  const at=(name:string)=>{const hit=texts.filter(i=>i.t===name);if(hit.length!==1)throw new Error('place not found');return key(hit[0].at!);};
  const start=at(pm[1]),end=at(pm[2]);
  const walk=(at:string,seen:string[],dist:number):number[]=>at===end?[dist]:edges.flatMap(e=>{const nx=e.a===at?e.b:e.b===at?e.a:null;return nx&&!seen.includes(nx)?walk(nx,[...seen,nx],dist+e.len):[];});
  const best=Math.min(...walk(start,[start],0)),km=Math.floor(best/1000),m=best%1000;
  return km?`${km} km${m?` ${m} m`:''}`:`${m} m`;
 },
 'p3-share-times-then-equal':q=>{
  const [T]=nums(q.context![0]),k=times(q.context![1]);
  const a=find(x=>x*(k+1)===T,5000);return find(g=>a+g===a*k-g,5000);
 },
 'p3-total-with-times':q=>{const [a]=nums(q.context![0]),[k]=nums(q.context![1]);let blue=0;for(let i=0;i<k;i++)blue+=a;return a+blue;},
 'p3-left-unpacked':q=>{
  const N=nums(q.context![0])[0],c=nums(q.context![1])[0];let left=N;while(left>=c)left-=c;return /How many more/.test(q.prompt)?c-left:left;
 },
 'p3-bar-graph-true-statement':q=>{
  const g=q.picture as unknown as Bars,val=(w:string)=>g.values[g.labels.findIndex(l=>l.toLowerCase()===w.toLowerCase())];
  const max=Math.max(...g.values),min=Math.min(...g.values);
  const holds=(t:string)=>{
   let r;
   if((r=t.match(/^There are (\d+) more (\w+) than (\w+)\.$/)))return val(r[2])-val(r[3])===Number(r[1]);
   if((r=t.match(/^There are (\d+) (\w+) and (\w+) altogether\.$/)))return val(r[2])+val(r[3])===Number(r[1]);
   if((r=t.match(/^There are twice as many (\w+) as (\w+)\.$/)))return val(r[1])===2*val(r[2]);
   if((r=t.match(/^(\w+) are kept by the most pupils\.$/)))return val(r[1])===max;
   if((r=t.match(/^(\w+) are kept by the fewest pupils\.$/)))return val(r[1])===min;
   throw Error('statement '+t);
  };
  return only(q.choices!.filter(holds));
 },
};
export default checks;
