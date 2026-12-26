import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen,i:number)=>q.context![i];
const duo=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const perms=(d:number[]):number[][]=>d.length<=1?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const MULT:Record<string,number>={twice:2,'three times':3,'four times':4,'five times':5,'six times':6};
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const checks:Record<string,Check>={
 'p3-steady-rate-workers':q=>{
  if(/It works at the same rate/.test(ctx(q,1))){
   const [t,x]=nums(ctx(q,0)),T=nums(q.prompt)[0];let total=0;for(let at=t;at<=T;at+=t)total+=x;return total;
  }
  if(/start at the same time/.test(ctx(q,1))){
   const N=nums(ctx(q,0))[0],[w,t,x]=nums(ctx(q,1));let done=0,time=0;while(done<N){time+=t;done+=w*x;}if(done!==N)throw Error('not exact');return time;
  }
  const N=nums(ctx(q,0))[0],[a,b]=nums(ctx(q,1));let done=0,h=0;while(done<N){h++;done+=a+b;}if(done!==N)throw Error('not exact');return h;
 },
 'p3-undo-multiply-divide':q=>{
  const ops=[...ctx(q,0).matchAll(/(multiply it by|divide it by|add|take) (\d+)/g)].map(x=>({k:x[1],x:Number(x[2])})),r=Number(ctx(q,0).match(/answer is (\d+)/)![1]),hits:number[]=[];
  for(let n=1;n<=1000;n++){let v=n,ok=true;for(const o of ops){if(o.k==='multiply it by')v*=o.x;else if(o.k==='add')v+=o.x;else if(o.k==='take')v-=o.x;else{if(v%o.x){ok=false;break;}v/=o.x;}}if(ok&&v===r)hits.push(n);}
  return only(hits);
 },
 'p3-stocks-meet-or-run-out':q=>{
  if(/June/.test(q.prompt)){
   const S=nums(ctx(q,0))[1],u=nums(ctx(q,1))[1],g=nums(ctx(q,2))[0];let stock=S;
   for(let day=2;day<40;day++){if(stock<u)throw Error('short');stock-=u;if(stock===0)return day;stock+=g;}
   throw Error('never');
  }
  const [A,B]=nums(ctx(q,0)),[x,y]=nums(ctx(q,1));let a=A,b=B;
  for(let d=1;d<60;d++){a-=x;b-=y;if(a<0||b<0)throw Error('negative');if(a===b)return /On which day/.test(q.prompt)?DAYS[d%7]:d;}
  throw Error('never equal');
 },
 'p3-pair-totals-linked':q=>{
  if(/\(a\)/.test(q.prompt)){
   const T1=nums(ctx(q,0))[0],T2=nums(ctx(q,1))[0],k=MULT[Object.keys(MULT).find(w=>ctx(q,2).includes(` ${w} as many`))!],out:string[]=[];
   for(let C=1;C<=T2;C++){const A=T2-C,B=k*C;if(A>0&&A+B===T1)out.push(duo(B-C,A));}
   return only(out);
  }
  const T=nums(ctx(q,0))[0],pair=nums(ctx(q,1))[0],out:number[]=[];
  for(let p1=1;p1<pair;p1++){const p2=pair-p1,p4=T-p1-2*p2;if(p4>p1)out.push(p4-p1);}
  return only(out);
 },
 'p3-cards-greatest-score':q=>{
  const cards=nums(ctx(q,0)).slice(1),mulAdd=/multiplies two/.test(ctx(q,1)),vals=perms(cards).map(p=>mulAdd?p[0]*p[1]+p[2]:(p[0]+p[1])*p[2]);
  return /least/.test(q.prompt)?Math.min(...vals):Math.max(...vals);
 },
 'p3-parts-two-kinds-totals':q=>{
  const [p,q2]=nums(ctx(q,0)),[na,nb]=nums(ctx(q,1));let A=0,B=0;for(let i=0;i<p;i++)A+=na;for(let i=0;i<q2;i++)B+=nb;
  return /How many more/.test(q.prompt)?Math.abs(A-B):A+B;
 },
 'p3-two-step-conversion':q=>{
  if(/sheets/.test(q.prompt)){
   const a=nums(ctx(q,0))[1],c=nums(ctx(q,1))[0],S=nums(ctx(q,2))[0];let coupons=0;for(let d=1;d<=S;d++)if(d%a===0)coupons++;let sheets=0;for(let k=c;k<=coupons;k+=c)sheets++;return sheets;
  }
  if(/did the baker make/.test(q.prompt)){
   const a=nums(ctx(q,0))[0],per=nums(ctx(q,1))[0],W=nums(ctx(q,2))[0];let apples=0;for(let i=0;i<W;i++)apples+=a;let cakes=0;for(let k=per;k<=apples;k+=per)cakes++;return cakes;
  }
  const R=nums(ctx(q,0))[0],c=nums(ctx(q,1))[0],pp=nums(ctx(q,2))[0];let pieces=0;for(let len=c;len<=R*100;len+=c)pieces++;let gifts=0;for(let k=pp;k<=pieces;k+=pp)gifts++;return gifts;
 },
 'p3-halved-group-total':q=>{
  const bus=/bus/.test(ctx(q,0)),b=nums(ctx(q,bus?2:2))[0],T=nums(ctx(q,3))[0],hits:number[]=[];
  for(let x=2;x<=400;x+=2){if(x+x/2+b===T)hits.push(/altogether/.test(q.prompt)?2*x:x);}
  return only(hits);
 },
 'p3-card-sums-extreme':q=>{
  const digits=nums(ctx(q,0)).slice(1),len=Number(ctx(q,1).match(/(\d)-digit/)![1]),great=/greatest/.test(q.prompt),sums:number[]=[];
  for(const p of perms(digits)){if(p[0]===0||p[len]===0)continue;sums.push(Number(p.slice(0,len).join(''))+Number(p.slice(len).join('')));}
  return great?Math.max(...sums):Math.min(...sums);
 },
 'p3-sum-limits-extreme':q=>{
  if(/difference/.test(q.prompt)){
   const S=nums(ctx(q,0))[0],L=nums(ctx(q,1))[1];let best=-1;
   for(let a=100;a<=999;a++){const b=S-a;if(b>=100&&b<=999&&a>L&&b>L)best=Math.max(best,Math.abs(a-b));}
   return best;
  }
  const S=nums(ctx(q,0))[0],big=/greatest/.test(q.prompt),vals:number[]=[];
  for(let p=10;p<=99;p++){const r=S-p;if(r>=100&&r<=999)vals.push(r);}
  return big?Math.max(...vals):Math.min(...vals);
 },
 'p3-number-on-both-sides':q=>{
  const t=ctx(q,1),hits:number[]=[];
  for(let n=1;n<=9;n++){
   if(/add/.test(t)){const [c,k]=nums(t);if(n+c===k*n)hits.push(n);}
   else if(/take away/.test(t)){const [k,c]=nums(t);if(k*n-c===n)hits.push(n);}
   else{const [k,c]=nums(t);if(k*n===n+c)hits.push(n);}
  }
  return only(hits);
 },
 'p3-rate-chain-target':q=>{
  if(/trays/.test(q.prompt)){
   const c=nums(q.prompt)[0],e=nums(ctx(q,0))[0];let tr=0;while(tr*12<c*e)tr++;if(tr*12!==c*e)throw Error('not exact');return tr;
  }
  const t=nums(q.prompt)[0],need=nums(ctx(q,0))[0];
  if(/packets/.test(q.prompt)){const per=nums(ctx(q,1))[0];let p=0;while(p*per<t*need)p++;if(p*per!==t*need)throw Error('not exact');return p;}
  const [per,cost]=nums(ctx(q,1));let g=0;while(g*per<t*need)g++;if(g*per!==t*need)throw Error('not exact');return g*cost;
 },
 'p3-daily-amount-two-remainders':q=>{
  const [e,left]=nums(ctx(q,2)),[,left2]=nums(ctx(q,3)),daily=left-left2;let start=left;for(let i=0;i<e;i++)start+=daily;
  if(/\(a\)/.test(q.prompt))return duo(daily,start);
  return duo(Math.floor(start/1000),start%1000);
 },
 'p3-equal-spending-combined-left':q=>{
  const sp=nums(ctx(q,0))[0],T=nums(ctx(q,1))[0],a=nums(ctx(q,2))[0],hits:number[]=[];
  for(let b=1;b<2000;b++)if(a+b-sp-sp===T)hits.push(/How much more/.test(q.prompt)?a-b:b);
  return only(hits);
 },
 'p3-equal-value-sets':q=>{
  const m=ctx(q,0).match(/^(\d+) (.+?) cost as much as (\d+) (.+?)\.$/)!,dn=Number(m[1]),cn=Number(m[3]),norm=(w:string)=>w.split(' ')[0].replace(/s$/,'');
  const k=ctx(q,1).match(/^1 (.+?) costs \$(\d+)\.$/)!,price=Number(k[2]),knownFirst=norm(k[1])===norm(m[2]);
  let other=0;const knownCount=knownFirst?dn:cn,otherCount=knownFirst?cn:dn;
  for(let p=1;p<1000;p++)if(p*otherCount===price*knownCount){other=p;break;}
  if(!other)throw Error('no whole price');
  return /more/.test(q.prompt)?Math.abs(other-price):other;
 },
 'p3-packet-shared-once':q=>{
  const [packets]=nums(ctx(q,0)),[K,sh]=nums(ctx(q,2)),hits:number[]=[];
  for(let p=1;p<500;p++){if(p%K===0&&p/K===sh){hits.push(/in each packet/.test(q.prompt)?p:/each pupil get/.test(q.prompt)?p+sh:packets*p);}}
  return only(hits);
 },
};
export default checks;
