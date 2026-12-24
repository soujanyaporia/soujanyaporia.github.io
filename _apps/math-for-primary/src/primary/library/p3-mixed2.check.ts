import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const mult=(t:string)=>/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]);
const only=<T,>(xs:T[]):T=>{if(xs.length!==1)throw Error('answers '+JSON.stringify(xs));return xs[0];};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const TIME=/(\d+)\.(\d\d) (a\.m\.|p\.m\.)/g;
const stamps=(t:string)=>[...t.matchAll(TIME)].map(x=>(Number(x[1])%12+(x[3]==='p.m.'?12:0))*60+Number(x[2]));
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
const ORD=['first','second','third','fourth','fifth','sixth'];
const checks:Record<string,Check>={
 'p3-matched-rate':q=>{
  if(q.picture&&(q.picture as {type:string}).type==='table'){
   const rows=(q.picture as {rows:string[][]}).rows,a=Number(rows[0][1]),aj=Number(rows[0][3]),b=Number(rows[1][1]),bk=Number(rows[1][2]);
   const X=only(Array.from({length:2000},(_,i)=>i+1).filter(x=>x*b===a*bk)),Y=only(Array.from({length:2000},(_,i)=>i+1).filter(y=>y*a===b*aj));
   return JSON.stringify([String(X),String(Y)]);
  }
  const t=ctx(q);
  if(/saves/.test(t)){
   const [x,y]=nums(q.context![0]);
   if(/pocket money did/.test(q.prompt)){const T=nums(q.context![1])[0];let pocket=0,total=0;while(total<T){pocket+=x;total+=x+y;}if(total!==T)throw Error('T');return pocket;}
   const S=nums(q.context![1])[0];let pocket=0,total=0;while(pocket<S){pocket+=x;total+=x+y;}return total;
  }
  const [x,per]=nums(q.context![0]),jobs=nums(q.prompt)[0];let done=0,total=0;while(done<jobs){done+=per;total+=x;}
  return JSON.stringify([String(Math.floor(total/60)),String(total%60)]);
 },
 'p3-gap-change-multiple':q=>{
  const c=q.context!,m0=c[0].match(/^(\w+) had (\d+) more \w+ than (\w+) at first/)!,A=m0[1],D=Number(m0[2]),B=m0[3];
  const [,X,K,Y]=c[2].match(/^Then (\w+) had (twice|\d+ times) as many \w+ as (\w+)\./)!,k=mult(K),g=nums(c[1])[0];
  const names=q.prompt.match(/\(a\) How many \w+ did (\w+) have in the end\? \(b\) How many \w+ did (\w+)/)!;
  const sols:Record<string,number>[]=[];
  for(let b0=1;b0<3000;b0++){
   const e:Record<string,number>={[A]:b0+D,[B]:b0};
   if(/bought/.test(c[1]))e[B]+=g;else if(/to a friend|gave away/.test(c[1]))e[A]-=g;else{e[A]-=g;e[B]+=g;}
   if(e[A]>=0&&e[X]===k*e[Y])sols.push(e);
  }
  const e=only(sols);return JSON.stringify([String(e[names[1]]),String(e[names[2]])]);
 },
 'p3-age-gap-multiple':q=>{
  const c=q.context!,k=mult(c[1]);
  if(/will .* be then/.test(q.prompt)){const [a,f]=nums(c[0]),hit:number[]=[];for(let y=0;y<100;y++)if(f+y===k*(a+y))hit.push(a+y);return only(hit);}
  if(/In how many years/.test(q.prompt)){const [a,f]=nums(c[0]),hit:number[]=[];for(let y=0;y<100;y++)if(f+y===k*(a+y))hit.push(y);return only(hit);}
  const G=nums(c[0])[0],t=nums(c[1])[0],past=/ago/.test(c[1]),hit:number[]=[];
  for(let a=1;a<100;a++){const f=a+G;if(past?(a-t)*k===f-t:(a+t)*k===f+t)hit.push(/father|mother/.test(q.prompt)?f:a);}
  return only(hit);
 },
 'p3-multiple-shrinks-fixed':q=>{
  const c=q.context!,k=mult(c[0]),j=mult(c[2]),amount=nums(c[1])[0],spent=/spent/.test(c[1]),hit:number[]=[];
  for(let b=1;b<4000;b++){
   if(spent){if(k*b-amount===j*b)hit.push(/at first/.test(q.prompt)?k*b:b);}
   else if((b+amount)*j===k*b)hit.push(/altogether/.test(q.prompt)?k*b+b+amount:b);
  }
  return only(hit);
 },
 'p3-total-after-one-changes':q=>{
  const c=q.context!,[T]=nums(c[0]),[,C,O]=c[0].match(/^(\w+) and (\w+) had/)!,ch=nums(c[1])[0],recv=/received/.test(c[1]),[,X,K,Y]=c[2].match(/^Then (\w+) had (twice|\d+ times) as much money as (\w+)\./)!,k=mult(K);
  const who=q.prompt.match(/did (\w+) have at first/)![1],hit:number[]=[];
  for(let c0=1;c0<T;c0++){const o0=T-c0,e:Record<string,number>={[C]:recv?c0+ch:c0-ch,[O]:o0};if(e[C]>0&&e[X]===k*e[Y])hit.push(who===C?c0:o0);}
  return only(hit);
 },
 'p3-repeat-interval-time':q=>{
  const t=ctx(q),t0=stamps(t)[0];let I:number,n:number;
  if(/bottle/.test(t)){const [total]=nums(q.context![0]),[d,H]=nums(q.context![1]);I=H*60;n=total/d;}
  else{const mt=t.match(/every (\d+) (hours|minutes)/)!;I=Number(mt[1])*(mt[2]==='hours'?60:1);n=ORD.findIndex(w=>q.prompt.includes(w))+1;}
  let at=t0;for(let i=1;i<n;i++)at+=I;
  const ans=clock(at);if(!q.choices!.includes(ans))throw Error('not offered');return ans;
 },
 'p3-age-shift-then-link':q=>{
  const c=q.context!,[y,a]=nums(c[0]),now=/ago/.test(c[0])?a+y:a-y,k=mult(c[1].replace('three times','3 times')),hit:number[]=[];
  for(let b=1;b<100;b++)if(k*b===now){
   if(/^How old is/.test(q.prompt))hit.push(b);else if(/total/.test(q.prompt))hit.push(b+now);else if(/^How old was/.test(q.prompt))hit.push(b-nums(q.prompt)[0]);else hit.push(b+nums(q.prompt)[0]);
  }
  return only(hit);
 },
 'p3-whole-tasks-in-time':q=>{
  const c=q.context!,d=nums(c[0])[0];let S:number;
  if(/started at/.test(c[1])){const [a,b]=stamps(c[1]);S=b-a;}else{const [h,mm=0]=nums(c[1]);S=h*60+mm;}
  let count=0;while((count+1)*d<=S)count++;return count;
 },
 'p3-minute-hand-turns':q=>{
  const c=q.context!,[t0,t1]=[...stamps(c[0]),...stamps(c[1])];
  if(/How many right angles/.test(q.prompt)){let turns=0,at=t0;while(at<t1){at+=15;turns++;}if(at!==t1)throw Error('turns');return turns;}
  const n=nums(c[1])[0],turns=/whole turn/.test(c[1])?4+n:n;let at=t0;for(let i=0;i<turns;i++)at+=15;
  const ans=clock(at);if(!q.choices!.includes(ans))throw Error('not offered');return ans;
 },
 'p3-fraction-between':q=>{
  const t=q.prompt+' '+ctx(q),mt=t.match(/greater than (\d+)\/(\d+) but smaller than (\d+)\/(\d+)/)!,[a,b,c,d]=mt.slice(1).map(Number);
  const inside=(n:number,e:number)=>n*b>a*e&&n*d<c*e;
  if(q.choices)return only(q.choices.filter(x=>{const [n,e]=x.split('/').map(Number);return inside(n,e);}));
  const D=nums(q.context![1])[0],hit:string[]=[];
  for(let n=1;n<D;n++)if(inside(n,D)&&gcd(n,D)===1)hit.push(`${n}/${D}`);
  return only(hit);
 },
 'p3-cut-piece-again':q=>{
  const p=nums(q.context![0])[0],c=nums(q.context![1])[0];
  const pieces:number[]=[];for(let i=0;i<p;i++){if(i===0)for(let j=0;j<c;j++)pieces.push(1/(p*c));else pieces.push(1/p);}
  const small=pieces[0],whole=pieces.reduce((x,y)=>x+y,0);if(Math.abs(whole-1)>1e-9)throw Error('whole');
  const T=Math.round(1/small);
  if(/How many of the smaller/.test(q.prompt))return T;
  const j=/gave both/.test(q.prompt)?2:/gave/.test(q.prompt)?nums(q.prompt)[0]:1,g=gcd(j,T);
  return T/g===1?String(j/g):`${j/g}/${T/g}`;
 },
 'p3-clock-right-angle':q=>{
  const it=items(q),circles=it.flatMap(i=>i.k==='circle'?[i.c]:[]),lines=it.flatMap(i=>i.k==='line'&&i.p.length===2?[i.p]:[]),letters=it.flatMap(i=>i.k==='text'&&/^[A-D]$/.test(i.t)?[{x:i.at[0],t:i.t}]:[]);
  const right=circles.flatMap(c=>{const hands=lines.filter(l=>l[0][0]===c[0]&&l[0][1]===c[1]);if(hands.length!==2)throw Error('hands');return Math.abs(angleOf(c,hands[0][1],hands[1][1])-90)<.01?[letters.find(l=>Math.abs(l.x-c[0])<.01)!.t]:[];});
  return q.choices?only(right):right.length;
 },
 'p3-right-angles-count-lines':q=>{
  const it=items(q),box=it.find(i=>i.k==='poly')as {p:Pt[]},xs=box.p.map(p=>p[0]),ys=box.p.map(p=>p[1]),W=Math.max(...xs),H=Math.max(...ys);
  let now=4,per=0;
  for(const i of it)if(i.k==='line'){
   let add=0;for(const [x,y] of i.p){const onSide=(y===0||y===H)&&x>0&&x<W,onSide2=(x===0||x===W)&&y>0&&y<H;if(onSide||onSide2)add+=2;}
   now+=add;per=add;
  }
  if(/How many more/.test(q.prompt)){const target=nums(q.prompt)[0];return (target-now)/per;}
  return now;
 },
};
export default checks;
