import type {Check,Seen} from './check';
import {nums} from './check';

const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const LEGS:Record<string,number>={cows:4,goats:4,pigs:4,chickens:2,ducks:2};
const text=(q:Seen)=>(q.context??[]).join(' ');
type Item={k:string;p?:number[][];t?:string;at?:number[]};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const only=<T,>(a:T[],what:string):T=>{if(a.length!==1)throw Error(`${what}: ${a.length} answers`);return a[0];};

const checks:Record<string,Check>={
 'p1-row-size-both-ends':q=>{const t=text(q);let r;
  if((r=/is (\w+) from the left\..* is also (\w+) from the right/.exec(t))){const a=ORD.indexOf(r[1])+1,b=ORD.indexOf(r[2])+1;const ok:number[]=[];for(let n=1;n<=30;n++)if(n-b+1===a)ok.push(n);return only(ok,'row');}
  if((r=/(\d+) children between/.exec(t))){const ok:number[]=[];for(let n=2;n<=40;n++)if(n-2===Number(r[1]))ok.push(n);return only(ok,'ends');}
  if((r=/is (\w+) in a queue.*?(\d+) (?:child is|children are) behind/.exec(t))){const a=ORD.indexOf(r[1])+1,ok:number[]=[];for(let n=a;n<=40;n++)if(n-a===Number(r[2]))ok.push(n);return only(ok,'queue');}
  throw Error('unknown form');},
 'p1-linked-amounts':q=>{const [a,b]=nums(q.context![0]),[g]=nums(q.context![1]);const wantSecond=/chocolates|free pens|eggs/.test(q.prompt);
  const givenIsSecond=wantSecond?false:true;let x=0,y=0,n=0;const have=()=>givenIsSecond?y:x;
  while(have()<g&&n<100){x+=a;y+=b;n++;}if(have()!==g)throw Error('not whole lots');return wantSecond?y:x;},
 'p1-amount-over-days':q=>{const c=q.context!,t=c.join(' ');let days=0;
  if(/for one week/.test(t))days=7;else{const r=/from (\w+) to (\w+)/.exec(t)!,i=DAYS.indexOf(r[1]),j=DAYS.indexOf(r[2]);for(let k=i;k<=j;k++)days++;}
  if(c.length===2)return nums(c[0])[0]+nums(c[1])[0]*days;return nums(c[0])[0]*days;},
 'p1-most-under-limit':q=>{const [L,g,r=0]=nums(q.context![0]),left=/(\d+) left over/.exec(q.context![0]);const rem=left?Number(left[1]):0;void r;
  let best=-1;for(let x=1;x<L;x++)if(x%g===rem)best=x;return best;},
 'p1-number-between-sums':q=>{const r=/greater than (.+?) but smaller than (.+?)\.$/.exec(q.context![0])!;
  const val=(e:string)=>{const p=e.split(' ');let v=Number(p[0]);for(let i=1;i<p.length;i+=2)v+=(p[i]==='+'?1:-1)*Number(p[i+1]);return v;};
  const lo=val(r[1]),hi=val(r[2]),ok:number[]=[];for(let x=0;x<=200;x++)if(x>lo&&x<hi)ok.push(x);return only(ok,'between');},
 'p1-groups-built-first':q=>{const t=text(q),f=/(\d+) friends each/.exec(t);
  if(f){const [,s]=nums(t);let total=0;for(let i=0;i<Number(f[1])+1;i++)total+=s;return total;}
  const [a,b,k]=nums(t);let total=0;for(let i=0;i<k;i++)total+=a+b;return total;},
 'p1-age-at-another-time':q=>{const c=text(q);const at=(s:string)=>{let r;if(/last year/.test(s))return -1;if(/next year/.test(s))return 1;if(/this year/.test(s))return 0;if((r=/(\d+) years ago/.exec(s)))return -Number(r[1]);if((r=/in (\d+) years/.exec(s)))return Number(r[1]);throw Error('time');};
  return nums(c)[0]+at(q.prompt)-at(c);},
 'p1-legs-find-one-kind':q=>{const c=q.context!,known=[...c[0].matchAll(/(\d+) (cows|goats|pigs|chickens|ducks)/g)],T=nums(c[1])[0],unk=/How many (\w+)/.exec(q.prompt)![1];
  const ok:number[]=[];for(let u=0;u<=40;u++){let legs=u*LEGS[unk];for(const [,n,k] of known)legs+=Number(n)*LEGS[k];if(legs===T)ok.push(u);}return only(ok,'legs');},
 'p1-split-count-and-total':q=>{const c=q.context!;
  if(c.length===3){const n=nums(c[0])[0],r=/A (\w+) has (\d+) \w+\. A (\w+) has (\d+)/.exec(c[1])!,T=nums(c[2])[0],kinds=[[r[1],Number(r[2])],[r[3],Number(r[4])]] as [string,number][];
   const asked=kinds.findIndex(([s])=>q.prompt.includes(s)),ok:number[]=[];for(let x=0;x<=n;x++){const w=kinds[asked][1]*x+kinds[1-asked][1]*(n-x);if(w===T)ok.push(x);}return only(ok,'split');}
  const [T,B]=nums(c[0]),[f]=nums(c[1]),ok:number[]=[];for(let two=0;two<=B-1;two++)if(f+two*2+(B-1-two)===T)ok.push(two);return only(ok,'bags');},
 'p1-rest-with-order-clues':q=>{const c=q.context!,[T]=nums(c[0]),a=nums(c[1])[0],K=/Box (\w) has/.exec(c[1])![1],G=/Box (\w) has the greatest/.exec(c[2])![1],S=/Box (\w) has the smallest/.exec(c[2])![1];void K;
  const ask=[...q.prompt.matchAll(/in Box (\w)\?/g)].map(x=>x[1]),sols:number[][]=[];
  for(let b=1;b<T;b++)for(let s=1;s<T;s++)if(a+b+s===T&&b>a&&s<a)sols.push([b,s]);
  const [b,s]=only(sols,'order');const v:Record<string,number>={[G]:b,[S]:s};return JSON.stringify(ask.map(l=>String(v[l])));},
 'p1-undo-gain-and-loss':q=>{const c=q.context!,e=nums(c[c.length-1])[0],ev=c.slice(1,-1).map(l=>/took out/.test(l)?-nums(l)[0]:nums(l)[0]);
  const ok:number[][]=[];for(let s=0;s<=100;s++){const mid=s+ev[0];if(mid+ev[1]===e)ok.push([mid,s]);}return JSON.stringify(only(ok,'start').map(String));},
 'p1-equal-after-gift':q=>{const c=q.context!,a=nums(c[0])[0],t=nums(c[1])[0],ok:number[]=[];for(let b=0;b<=100;b++)if(a+t===b-t)ok.push(b);const b=only(ok,'giver');
  if(/at first\? \(b\)/.test(q.prompt))return JSON.stringify([String(b),String(a+b)]);return JSON.stringify([String(a+t),String(2*(a+t))]);},
 'p1-pair-above-threshold':q=>{const cards=(q.picture as unknown as {items:string[]}).items.map(Number),[T]=nums(q.context![0]),ok:string[]=[];
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++)if(cards[i]+cards[j]>T)ok.push(`${Math.min(cards[i],cards[j])} and ${Math.max(cards[i],cards[j])}`);return only(ok,'pairs');},
 'p1-hidden-behind-box':q=>{const it=items(q),stars=it.filter(i=>i.t==='★').map(i=>i.at![0]),box=it.find(i=>i.k==='poly')!.p!,x0=Math.min(...box.map(p=>p[0])),x1=Math.max(...box.map(p=>p[0]));
  const lab=it.find(i=>/^\d+th$/.test(i.t??''))!,p=parseInt(lab.t!),start=it.find(i=>i.t==='start')!.at![0],fromLeft=start<x0;
  const before=stars.filter(x=>fromLeft?x<x0:x>x1).length;
  if(!stars.includes(lab.at![0]))throw Error('marked star not shown');
  return p-1-before;},
 'p1-groups-of-groups':q=>{const [o,i,e]=nums(q.context![0]);let birds=0,total=0;for(let a=0;a<o;a++)for(let b=0;b<i;b++){birds++;for(let c=0;c<e;c++)total++;}return JSON.stringify([String(birds),String(total)]);},
};
export default checks;
