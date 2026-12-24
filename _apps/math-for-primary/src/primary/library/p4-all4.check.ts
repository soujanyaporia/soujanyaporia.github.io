import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

const words=(q:Seen)=>[...(q.context??[]),q.prompt,q.display??''].join(' ');
const items=(q:Seen)=>(q.picture as unknown as {items:FigureItem[]}).items;
const graph=(q:Seen)=>q.picture as unknown as {labels:string[];values:number[]};
const only=<T,>(a:T[])=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const upTo=(n:number)=>Array.from({length:n},(_,i)=>i+1);
const divides=(k:number,n:number)=>{let t=0;while(t<n)t+=k;return t===n;};
const reduce=(a:number,b:number)=>{for(let d=1;d<=b;d++){const n=a*d/b;if(Number.isInteger(n))return `${n}/${d}`;}throw Error('no fraction');};
/** Measures an angle on the drawing, using the lettered points. */
const measure=(q:Seen,name:string)=>{const P:Record<string,Pt>={};for(const i of items(q))if(i.k==='text')P[i.t]=i.at;return Math.round(angleOf(P[name[1]],P[name[0]],P[name[2]]));};
const asked=(q:Seen)=>measure(q,q.prompt.match(/∠([A-Z]{3})/)![1]);
const nthMultiple=(n:number,k:number)=>{let c=0,x=0;while(c<k){x++;if(divides(n,x))c++;}return x;};

const checks:Record<string,Check>={
 'p4-common-factor-pair':q=>{const [a,b]=nums(q.prompt),ok=(k:number)=>divides(k,a)&&divides(k,b),not=/not a common/.test(q.prompt);
  return only(q.choices!.filter(c=>not?!ok(Number(c)):nums(c).every(ok)));},
 'p4-rectangle-perimeter-square':q=>{const [a,b]=nums(words(q)),square=/square/.test(words(q)),half=square?2*a:a/2;
  for(let other=1;other<200;other++)if(other+b===half)return /area/.test(q.prompt)?other*b:other;throw Error('none');},
 'p4-number-from-digit-clues':q=>{const t=words(q),all=upTo(9999).filter(n=>{const s=String(n),d=(p:number)=>Math.floor(n/p)%10;
  if(/4-digit/.test(t)){const g=(r:RegExp)=>Number(t.match(r)![1]);return s.length===4&&d(1000)===g(/thousands place is (\d)/)&&d(1)===g(/ones place is (\d)/)&&d(10)===g(/is (\d) times/)*d(100)&&n%g(/multiple of (\d+)/)===0;}
  if(/2-digit/.test(t))return s.length===2&&n%2===0&&d(10)+d(1)===Number(t.match(/digits is (\d+)/)![1])&&n%Number(t.match(/multiple of (\d+)/)![1])===0;
  const f=[...t.matchAll(/factor of (\d+)/g)].map(x=>Number(x[1]));return n>1&&n%2===1&&f.every(x=>divides(n,x));});return only(all);},
 'p4-two-indexed-multiples':q=>{const [i,a,j,b]=nums(q.prompt),x=nthMultiple(a,i),y=nthMultiple(b,j);return /sum/.test(q.prompt)?x+y:/difference/.test(q.prompt)?x-y:x*y;},
 'p4-compare-angle-sizes':q=>{const a=items(q).flatMap(i=>i.k==='angle'?[{n:`Angle ${i.t}`,s:angleOf(i.at,i.a,i.b)}]:[]);
  if(/smallest/.test(q.prompt))return [...a].sort((x,y)=>x.s-y.s)[0].n;
  if(/half/.test(q.prompt))return only(a.filter(x=>Math.abs(x.s-45)<10)).n;
  const ref=a.find(x=>x.n===`Angle ${q.prompt.match(/than angle (\w)/)![1]}`)!;return only(a.filter(x=>x.s<ref.s-1)).n;},
 'p4-which-shape-tessellates':q=>{const list=items(q),shapes=list.filter(i=>i.k==='poly'||i.k==='circle');
  const tiles=(i:FigureItem)=>{if(i.k==='circle')return false;const p=(i as {p:Pt[]}).p,n=p.length,side=p.map((a,k)=>Math.hypot(a[0]-p[(k+1)%n][0],a[1]-p[(k+1)%n][1]));
   const regular=side.every(s=>Math.abs(s-side[0])<.01)&&n>4&&p.every((a,k)=>Math.abs(angleOf(a,p[(k+n-1)%n],p[(k+1)%n])-180*(n-2)/n)<.1);
   return !regular||360%(180*(n-2)/n)===0;};
  const want=!/cannot/.test(q.prompt);return `Shape ${'ABCD'[only(shapes.map((s,k)=>[s,k] as const).filter(([s])=>tiles(s)===want))[1]]}`;},
 'p4-halved-square-corner':asked,
 'p4-turns-and-right-angles':q=>{const t=words(q);
  if(/knob/.test(t)){const [start,a,b]=nums(t);return start+360*a/b;}
  const x=t.match(/(\d+)(?: (\d)\/(\d))? complete turns/)!,deg=360*(Number(x[1])+(x[2]?Number(x[2])/Number(x[3]):0));let n=0;for(let d=0;d<deg;d+=90)n++;return n;},
 'p4-equally-spaced-items':q=>{const t=words(q);
  if(/greatest/.test(t)){const [len,gap]=nums(t);let n=0;for(let at=0;at<=Math.round(len*10);at+=Math.round(gap*10))n++;return n;}
  const [n,s,k]=nums(t);let end=0;for(let i=1;i<n;i++)end+=Math.round(s*10);return end/(n-k-1)/10;},
 'p4-angle-times-as-big':q=>measure(q,q.prompt.includes('FBC')?'FBC':'EOB'),
 'p4-partial-products':q=>{if(q.display){const [a,w,b,p]=nums(q.display);if(q.display.endsWith('?')&&/−/.test(q.display))return a*w-b*p;return only(upTo(200).filter(x=>a*w===b*p+a*x));}
  const [a,,,b,c,d,e]=nums(words(q));void a;return d*e-b*c;},
 'p4-gap-between-multiples':q=>{if(!q.picture){const [j,d,i,k]=nums(words(q));const n=only(upTo(500).filter(n=>nthMultiple(n,j)-nthMultiple(n,i)===d));return nthMultiple(n,k);}
  const list=items(q),text=list.flatMap(i=>i.k==='text'?[i]:[]),a=text.find(x=>x.t==='A')!,[lo,hi]=text.filter(x=>x!==a);
  return Number(lo.t)+(Number(hi.t)-Number(lo.t))*(a.at[0]-lo.at[0])/(hi.at[0]-lo.at[0]);},
 'p4-add-subtract-then-round':q=>{const found=[...q.prompt.matchAll(/(\d+(?:\.\d+)?)( tenths| hundredths| thousandths)?/g)].slice(0,2);
  let [x,y]=found.map(f=>Math.round(Number(f[1])*(f[2]===' tenths'?100:f[2]===' hundredths'?10:f[2]?1:1000)));
  if(/^Subtract/.test(q.prompt))[x,y]=[y,x];
  const t=/sum/.test(q.prompt)?x+y:x-y,p=Number(q.prompt.match(/to (\d) decimal/)![1]),unit=10**(3-p);
  let r=0;while(r+unit/2<=t)r+=unit;return (r/1000).toFixed(p);},
 'p4-graph-reading-as-fraction':q=>{const g=graph(q),value=(l:string)=>g.values[g.labels.indexOf(l)];
  const named=g.labels.filter(l=>q.prompt.includes(l)).sort((a,b)=>q.prompt.indexOf(a)-q.prompt.indexOf(b));
  if(/full tank/.test(q.prompt)){const l=q.prompt.match(/at (\d+ (?:am|pm|noon))/)![1];return reduce(value(l),g.values[0]);}
  if(/of the total is/.test(q.prompt))return reduce(value(named[0]),g.values.reduce((s,x)=>s+x,0));
  return reduce(value(named[0]),value(named[1])+value(named[2]));},
 'p4-straight-and-crossing-lines':asked,
 'p4-count-common-factors':q=>{const [a,b]=nums(q.prompt);return upTo(100).filter(k=>divides(k,a)&&divides(k,b)).length;},
 'p4-two-numbers-product-and-sum':q=>{const [p,s]=nums(words(q));const [a,b]=only(upTo(s).filter(a=>a<s-a&&a*(s-a)===p).map(a=>[a,s-a]));return JSON.stringify([String(a),String(b)]);},
 'p4-repack-and-left-over':q=>{const [n,each,size]=nums(q.context!.join(' '));let total=0;for(let i=0;i<n;i++)total+=each;let left=total;while(left>=size)left-=size;return JSON.stringify([String(total),String(left)]);},
};
export default checks;
