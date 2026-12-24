import type {Check,Seen} from './check';
import {nums} from './check';

const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const show=(n:number,d:number)=>{const k=g(n,d)||1;return d/k===1?String(n/k):`${n/k}/${d/k}`;};
const fr=(t:string)=>(t.match(/\d+\/\d+/g)??[]).map(x=>x.split('/').map(Number) as [number,number]);
const ints=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const whole=(x:number)=>Math.abs(x-Math.round(x))<1e-9;
const only=<T,>(list:T[]):T=>{const u=[...new Set(list)];if(u.length!==1)throw Error(`${u.length} answers`);return u[0];};
const ctx=(q:Seen)=>q.context??[];

const checks:Record<string,Check>={
 'p6-two-days-then-fixed-items':q=>{
  const [[a,b]]=fr(ctx(q)[0]),[more]=ints(ctx(q)[1]),[k,c]=ints(ctx(q)[2]);const out:number[]=[];
  for(let T=1;T<=6000;T++){const first=a*T/b;if(!whole(first))continue;if(first+first+more+k*c===T)out.push(T);}
  return only(out);},
 'p6-half-transfer-box':q=>{
  const t=ctx(q),[S]=ints(t[0]),[[a,b]]=fr(t[1]);
  if(/How many/.test(q.prompt)){const [E]=ints(t[3]);const out:number[]=[];
   for(let W=1;W<=4000;W++){const D=a*W/b;if(!whole(D))continue;const dav=S+D;if(dav%2)continue;if(dav/2===E)out.push(W);}return only(out);}
  const [W]=ints(t[1]),D=a*W/b,david=S+D,give=david/2,davEnd=david-give,tedEnd=S+(W-D)+give;
  return show(davEnd,tedEnd);},
 'p6-three-gifts-two-gaps':q=>{
  const t=ctx(q),r=/twice/.test(t[0])?2:ints(t[0])[0],[[,n]]=fr(t[1]),[x,y]=ints(t[2]);const out:number[]=[];
  for(let C=1;C<=4000;C++){const gain=r*C/n;if(!whole(gain))continue;const end=C+gain,A1=end-x,B1=end-y,A=A1*n/(n-1),B=B1*n/(n-1);
   if(!whole(A)||!whole(B)||A<=0||B<=0||A%n||B%n)continue;if(A+B===r*C)out.push(A+B+C);}
  return only(out);},
 'p6-ratio-two-removals-percent':q=>{
  const t=ctx(q),[[p,qq]]=fr(t[0]),[[a1,b1],[a2,b2]]=fr(t[1]),[x,y,pct]=ints(t[2]);const out:number[]=[];
  for(let R=1;R<=5000;R++){if(R%p)continue;const B=R/p*qq,r1=R-R*a1/b1,b1v=B-B*a2/b2;if(!whole(r1)||!whole(b1v))continue;
   const rl=r1-x,bl=b1v-y;if(rl<=0||bl<=0)continue;if(Math.abs(rl*100-pct*bl)<1e-7)out.push(R);}
  return only(out);},
 'p6-least-days-reverse-reading':q=>{
  const t=ctx(q),[[a1,b1],[a2,b2]]=fr(t[1]),i=ints(t[1]),L=i[i.length-1],p=i.length>1?i[0]:0,[c]=ints(t[2]);const out:number[]=[];
  for(let T=1;T<=3000;T++){const d1=a1*T/b1+p,r1=T-d1,d2=a2*r1/b2;if(!whole(d1)||!whole(d2))continue;if(T-d1-d2===L)out.push(T);}
  const T=only(out);let pages=T,days=0;while(pages>0){pages-=c;days++;}return days;},
 'p6-age-from-fraction':q=>{
  const t=ctx(q),[[p,qq]]=fr(t[1]),[k]=ints(q.prompt),[first]=ints(t[0]);
  if(/mother/.test(q.prompt)){const out:number[]=[];for(let o=1;o<=120;o++)if(o*p/qq===first)out.push(o);return only(out)+k;}
  const out:number[]=[];for(let y=1;y<=120;y++)if(first*p/qq===y)out.push(y);return only(out)-k;},
 'p6-decimal-between-two':q=>{
  const [lo,hi]=nums(q.prompt),ok=(q.choices??[]).filter(c=>Number(c)>lo&&Number(c)<hi);
  if(ok.length!==1)throw Error(`${ok.length} fit`);return ok[0];},
};
export default checks;
