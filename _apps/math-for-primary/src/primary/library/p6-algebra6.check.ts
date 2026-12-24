import type {Check,Seen} from './check';
import {nums} from './check';

const only=<T,>(found:T[]):T=>{if(found.length!==1)throw Error(`${found.length} answers: ${JSON.stringify(found.slice(0,4))}`);return found[0];};
const verdict=(held:boolean[])=>held.every(Boolean)?'True':held.some(Boolean)?'Not possible to tell':'False';
const tau=(n:number)=>{let k=0;for(let i=1;i<=n;i++)if(n%i===0)k++;return k;};
const commonFactors=(a:number,b:number)=>{let k=0;for(let i=1;i<=Math.min(a,b);i++)if(a%i===0&&b%i===0)k++;return k;};
const calc=(s:string,vars:Record<string,number>={})=>{let t=s.replace(/\$/g,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/(\d)\s*([a-z])/g,'$1*$2');return Function(...Object.keys(vars),`return ${t}`)(...Object.values(vars)) as number;};
const minutesOf=(t:string)=>[...t.matchAll(/(\d+)\.(\d+) (a|p)\.m\./g)].map(x=>((Number(x[1])%12)+(x[3]==='p'?12:0))*60+Number(x[2]));
const ctx=(q:Seen)=>q.context??[];

const checks:Record<string,Check>={
 'p6-swapped-rate-plans':q=>{
  const c=ctx(q),[p,r,L1]=nums(c[1]),[,,L2]=nums(c[2]),A=c[1].match(/If (\w+)/)![1],found:[number,number][]=[];
  for(let x=p;x<5000;x+=p){const y=L1+r*(x/p);if(y%p===0&&x-r*(y/p)===L2)found.push([x,y]);}
  const [x,y]=only(found);
  if(q.prompt.includes('(a)'))return JSON.stringify([String(x),String(y)]);
  if(/altogether/.test(q.prompt))return x+y;
  return q.prompt.includes(A)?x:y;},
 'p6-model-number-sentence':q=>{
  const c=ctx(q),t=c.join(' ');let story:(n:number)=>number;
  if(/chairs/.test(t)){const [R,C]=nums(c[0]),[K]=nums(c[1]),[W]=nums(c[2]),v=(R*C+(/more/.test(c[1])?K:-K))/W;story=()=>v;}
  else if(/shared the cost/.test(t)){const [T]=nums(c[0]),[k]=nums(c[1]);story=()=>T/(k+2)*k;}
  else if(/pays with/.test(t)){const [cents]=nums(c[0]),[D]=nums(c[1]);story=n=>D-cents/100*n;}
  else{const [a]=nums(c[0]),[cents]=nums(c[1]);story=n=>a+cents/100*n;}
  return only(q.choices!.filter(o=>[3,7].every(n=>Math.abs(calc(o,{n})-story(n))<1e-9)));},
 'p6-factor-count-reasoning':q=>{
  if(/same number of factors/.test(q.prompt)){const [N]=nums(q.prompt);return only(q.choices!.filter(o=>tau(Number(o))===tau(N)));}
  if(/value of A/.test(q.prompt)){const [digits]=nums(ctx(q)[0]),k=nums(ctx(q)[1])[2],found:number[]=[];for(let a=1;a<=9;a++)if(tau(Number(String(a).repeat(digits)))===k)found.push(a);return only(found);}
  const [lo,hi,k,M]=nums(q.prompt),found:number[]=[];for(let n=lo;n<=hi;n++)if(commonFactors(n,M)===k)found.push(n);return only(found);},
 'p6-claims-repack-coins':q=>{
  const c=ctx(q),s=q.display!;
  if(/sack/.test(c[0])){
   const [M,cost]=nums(c[0]),[u]=nums(c[1]),[price]=nums(c[2]),held:boolean[]=[];
   for(let P=Math.floor(M/u)+1;P<=40*M;P++){const X=nums(s)[0];
    held.push(/more than \d+ packets/.test(s)?P>X:/fewer than \d+ packets/.test(s)?P<X:/earned more than/.test(s)?P*price>X:/earned less than/.test(s)?P*price<X:P*price>cost);}
   return verdict(held);}
  const [n]=nums(c[1]),[V]=nums(c[2]),X=nums(s)[0],held:boolean[]=[];
  for(let a=0;a<=n;a++)if(20*(n-a)+50*a>100*V)held.push(/at least/.test(s)?a>=X:/fewer than/.test(s)?a<X:/more than/.test(s)?a>X:a===X);
  return verdict(held);},
 'p6-bracket-order-whole':q=>{const v=calc(q.display!);if(!Number.isInteger(v))throw Error('not whole');return v;},
 'p6-distributive-law':q=>{
  if(q.choices){const [f,g]=nums(q.prompt);return only(q.choices.filter(o=>calc(o)===f*g));}
  const t=q.display!,n=nums(t);
  if(/=\s*☐/.test(t)){const [a,b,,e]=n,found:number[]=[];for(let x=1;x<400;x++)if(x*b-e*b===a*b)found.push(x);return only(found);}
  const [a,b,R]=n,found:number[]=[];for(let x=0;x<100;x++)if(R*b+x*b===a*b)found.push(x);return only(found);},
 'p6-claim-from-factor':q=>{
  const F=nums(ctx(q)[0])[1],s=q.display!,X=nums(s)[0],held:boolean[]=[];
  const prime=(n:number)=>n>1&&Array.from({length:n-2},(_,i)=>i+2).every(d=>n%d!==0);
  for(let k=1;k<=60;k++){const n=F*k;held.push(/multiple of/.test(s)?n%X===0:/even/.test(s)?n%2===0:/odd/.test(s)?n%2===1:/less than/.test(s)?n<X:/at least/.test(s)?n>=X:/greater than/.test(s)?n>X:prime(n));}
  return verdict(held);},
 'p6-claim-with-letter-savings':q=>{
  const c=ctx(q),exprs=[...c[0].matchAll(/\$(\([^)]*\)|\d*m)/g)].map(x=>x[1]),names=[...c[0].matchAll(/(\w+) saves/g)].map(x=>x[1]);
  const val=(m:number)=>exprs.map(e=>calc(e,{m})),s=q.display!,mentioned=names.filter(n=>s.includes(n)).sort((a,b)=>s.indexOf(a)-s.indexOf(b)).map(n=>names.indexOf(n));
  const ms=c[2]?(()=>{const K=nums(c[2])[0];return Array.from({length:200},(_,i)=>i+1).filter(m=>val(m).reduce((a,b)=>a+b,0)===K);})():Array.from({length:60},(_,i)=>i+1);
  if(c[2]&&ms.length!==1)throw Error('m not fixed');
  return verdict(ms.map(m=>{const v=val(m),[p,r]=mentioned;return /the most/.test(s)?v[p]>Math.max(...v.filter((_,i)=>i!==p)):/less than the average/.test(s)?v[p]*3<v[0]+v[1]+v[2]:v[p]>v[r];}));},
 'p6-quiz-unanswered':q=>{
  const c=ctx(q);
  if(!q.picture){
   const [pt,w,u]=nums(c[0]),[r1,r2]=nums(c[1]),[att,S]=nums(c[2]),found:[number,number][]=[];
   for(let corr=0;corr<=att;corr++){const wr=att-corr;if(corr*r2!==wr*r1)continue;for(let U=0;U<=300;U++)if(pt*corr-w*wr-u*U===S)found.push([corr,att+U]);}
   const [a,b]=only(found);return JSON.stringify([String(a),String(b)]);}
  const [pt,w]=nums(c[0]),rows=(q.picture as {rows:string[][]}).rows,[a,,n1,P1]=rows[0].slice(1).map(Number),[,b,,P2]=rows[1].slice(1).map(Number);
  const qs:number[]=[];for(let Q=1;Q<300;Q++){const w1=Q-a-n1;if(w1>0&&pt*a-w*w1===P1)qs.push(Q);}
  const Q=only(qs),n2:number[]=[];for(let c2=0;c2<=Q;c2++)if(pt*c2-w*b===P2&&Q-c2-b>=0)n2.push(Q-c2-b);
  return JSON.stringify([String(Q),String(only(n2))]);},
 'p6-timed-charge-letter':q=>{
  const rows=(q.picture as {rows:string[][]}).rows,last=(t:string)=>nums(t).slice(-1)[0],free=last(rows[0][0]),block=last(rows[1][0]),flat=nums(rows[2][1])[0],t=ctx(q)[0],times=minutesOf(t);
  let k:number|undefined=/k = (\d+)/.test(q.prompt)?nums(q.prompt)[0]:undefined;
  const evening=times[0]>=18*60,stay=evening?0:times[1]-times[0];
  let blocks=0;for(let x=free;x<stay;x+=block)blocks++;
  if(q.choices)return only(q.choices.filter(o=>[2,5].every(kk=>calc(o,{k:kk})===blocks*kk)));
  return evening?flat*k!:blocks*k!;},
 'p6-letter-area-perimeter':q=>{
  const c=ctx(q);let truth:(x:number)=>number;
  if(/Triangle/.test(c[0])){const [b]=nums(c[0]),[e,f]=nums(c[1]);truth=x=>b*x/2+e*x+f;}
  else{const [a]=nums(c[0]),[w]=nums(c[1]);truth=/perimeter/.test(q.prompt)?x=>2*(a/w*x+w):x=>a/w*x;}
  return only(q.choices!.filter(o=>[3,7].every(x=>Math.abs(calc(o.replace(/\s*cm²?/,'').replace(/(\d)([rd])/g,'$1*$2').replace(/[rd]/g,`(${x})`))-truth(x))<1e-9)));},
 'p6-wrong-multiplier':q=>{
  const c=ctx(q);
  if(/mistake/.test(c[1])){const [digits]=nums(c[0]),[w,cc]=nums(c[1]).slice(1),[W]=nums(c[2]),found:number[]=[];for(let N=10**(digits-1);N<10**digits;N++)if(N*w===W)found.push(N*cc);return only(found);}
  const W=nums(c[1])[1],[p,r]=nums(c[2]),found:number[]=[];
  for(let w=1;w<=9;w++)for(let cc=1;cc<=9;cc++)if(w*r===cc*p&&W%w===0&&W/w>=100&&W/w<=999)found.push(W/w);
  return Math.min(...found);},
 'p6-lights-and-steps-only':q=>{
  const c=ctx(q);
  if(/Bulb/.test(c[0])){
   const [a]=nums(c[0]),[b]=nums(c[1]),[h,mn]=(q.prompt.match(/including (\d+)\.(\d+)/)!.slice(1).map(Number)),T=(h-9)*60+mn,target=/Bulb A light up without/.test(q.prompt)?'A':'B';let n=0;
   for(let t=0;t<=T;t++){const la=t%a===0,lb=t%b===0;if(target==='A'?la&&!lb:lb&&!la)n++;}return n;}
  const [N]=nums(c[0]),a=nums(c[1])[0],b=nums(c[2])[0];let n=0;
  for(let s=1;s<=N;s++){const sa=s%a===0,sb=s%b===0;if(/neither/.test(q.prompt)?!sa&&!sb:sa&&!sb)n++;}return n;},
 'p6-fewest-pieces-square-cube':q=>{
  const c=ctx(q),n=nums(c[0]);
  if(q.picture){const [l,w]=n;let s=1;while(s%l||s%w)s++;return s*s/(l*w);}
  const l=n[0],w=n[1],h=/of its length/.test(c[0])?l*n[2]/n[3]:n[2];let s=1;while(s%l||s%w||s%h)s++;return s**3/(l*w*h);},
};
export default checks;
