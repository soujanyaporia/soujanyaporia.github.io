import type {Check} from './check';
import {nums} from './check';

type Tab={head:string[];rows:string[][]};
const cash=(t:string)=>Number(t.replace(/[$,]/g,''));
/** The first dollar amount in a sentence, without the full stop after it. */
const money=(t:string)=>cash(t.match(/\$\d[\d,]*(?:\.\d+)?/)![0]);
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const checks:Record<string,Check>={
 'p6-pct6-coin-swap':q=>{
  const c=q.context!;
  if(/ratio/.test(c[0])){
   const [x,y,,,a,b]=nums(c[0]),[n,,,,,c1,d1]=nums(c[1]),found:number[]=[];
   for(let X=1;X<=2000;X++){if((X*b)%a)continue;const Y=X*b/a,k=n*x/y;if(!Number.isInteger(k)||X<=n)continue;if((X-n)*d1===(Y+k)*c1)found.push((X*x+Y*y)/100);}
   if(found.length!==1)throw Error('not one answer '+found);return found[0];
  }
  const [x,y,,mx,,my]=nums(c[0]),D=nums(c[1])[2],found:number[]=[];
  for(let k=1;k<=3000;k++){if((k*x)%y)continue;const drop=k*mx-(k*x/y)*my;if(drop===D)found.push(k*x/100);}
  if(found.length!==1)throw Error('not one answer '+found);return found[0];
 },
 'p6-pct6-scale-factors':q=>{
  const c=q.context!,t=c.join(' ');
  if(/cuboid/.test(t)){
   const [L,W,H]=nums(c[0]),[p,qq]=nums(c[1]),dims:Record<string,number>={length:L,width:W,height:H},pc=[p,qq];
   const order=[...c[1].matchAll(/(length|width|height)/g)].map(z=>z[1]),m2={...dims};order.forEach((d,i)=>{m2[d]=dims[d]*(100+pc[i])/100;});
   return Math.round(((m2.length*m2.width*m2.height)/(L*W*H)-1)*10000)/100;
  }
  if(/circle/.test(t)){const [r,p]=nums(c[0]).concat(nums(c[1])).filter((_,i)=>i!==2).slice(0,2),up=/increased/.test(c[1]),nr=r*(100+(up?p:-p))/100;return Math.abs(Math.round((nr*nr/(r*r)-1)*10000)/100);}
  if(/Its area is increased/.test(t)){const [L,B]=nums(c[0]),[p,a]=nums(c[1]);return Math.round(L*B*(100+a)/100/(L*(100+p)/100)*1000)/1000;}
  const [p,a]=[nums(c[0])[0],nums(c[1])[0]];let hit:number[]=[];for(let r=0;r<=1000;r++)if(Math.abs((100+p)*(100+r)-(100+a)*100)<1e-6)hit.push(r);if(hit.length!==1)throw Error('many');return hit[0];
 },
 'p6-pct6-currency':q=>{
  const t=q.context!.join(' ')+' '+q.prompt;
  if(/in between/.test(t)){const [r1,r2]=nums(q.context![1]).filter((_,i)=>i===1||i===3),S=nums(q.prompt)[0];return Math.round(S*r1*r2*1000)/1000;}
  if(/Singapore dollars are needed/.test(q.prompt)){const [,r]=nums(q.context![0]),X=nums(q.prompt)[0];let s=0;while(Math.abs(s*r-X)>1e-6&&s<100000)s+=1;if(s>=100000)throw Error('none');return s;}
  if(/10 SGD =/.test(t)){const v=nums(q.context![0])[1],S=nums(q.prompt)[0];return Math.round(S/10*v*100)/100;}
  const r=nums(q.context![0])[1],S=nums(q.prompt)[0];return Math.round(S*r*100)/100;
 },
 'p6-pct6-weekly-exception':q=>{
  const c=q.context!,tab=q.picture as unknown as Tab,price=tab.rows.map(r=>Math.round(cash(r[1])*100)),[r,b,k]=price;
  const days=[...c[0].matchAll(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/g)].map(z=>z[1]),D7=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],s=D7.indexOf(days[0]),e=D7.indexOf(days[1]);
  const q1=nums(c[0].replace(/Starting on \w+, \w+ bought/,''))[0],[,D]=nums(c[1].replace(/one/,'1')),T=Math.round(money(c[1])*100);
  let ne=0,regular=0;for(let i=0;i<D;i++){if((s+i)%7===e)ne++;else regular+=q1;}
  const sols:number[]=[];for(let B=0;B<=regular;B++)if((regular-B)*r+B*b+ne*k===T)sols.push(B);
  if(sols.length!==1)throw Error('not one '+sols);const B=sols[0];
  return JSON.stringify([String((T-ne*k)/100),String(B)]);
 },
 'p6-pct6-settle-up':q=>{
  const c=q.context!;
  if(/forgotten to bring any money/.test(c[0])){
   const [p,qq]=nums(c[1]),X=nums(c[2])[0];
   const ans:number[]=[];for(let T=3;T<=30000;T+=3){const sh=T/3;if((T*p)%(p+qq))continue;const pb=T*p/(p+qq),pc=T*qq/(p+qq);if(Math.abs(pc-sh-X)<1e-9&&pb>sh)ans.push(pb-sh);}
   if(ans.length!==1)throw Error('not one '+ans);return ans[0];
  }
  const [p,qq]=nums(c[1]).slice(-2),X=nums(c[2])[0],ans:number[]=[];
  for(let T=4;T<=30000;T+=4){const share=T/4,gap=share/2;if((gap*qq)%(p+qq))continue;if(Math.abs(gap*qq/(p+qq)-X)<1e-9)ans.push(T);}
  if(ans.length!==1)throw Error('not one '+ans);return ans[0];
 },
 'p6-pct6-restaurant-bill':q=>{
  const t=q.context!.join(' ');
  if(/Restaurant A/.test(t)){
   const [a]=nums(q.context![0]),b=money(q.context![1]),n=nums(q.prompt)[0];
   const A=a*1.1*1.09;return Math.round(Math.abs(A-b)*n*100)/100;
  }
  const tab=q.picture as unknown as Tab;
  if(/total bill, with/.test(t)){
   const T=money(q.context![1]),known=tab.rows.slice(0,3).reduce((s,r)=>s+Number(r[1])*cash(r[2]),0),S=T/1.199,qty=Number(tab.rows[3][1]);
   return Math.round((S-known)/qty*100)/100;
  }
  let S=0;for(const r of tab.rows)S+=Number(r[1])*cash(r[2]);
  const T=Math.round(S*1.1*1.09*100)/100,n=nums(q.prompt.replace(/\(\w\)/g,''))[0];
  if(!/What is the total bill\? \(b\)/.test(q.prompt))return T;
  const each=/least amount/.test(q.prompt)?Math.ceil(T/n-1e-9):Math.round(T/n*100)/100;
  return JSON.stringify([String(T),String(each)]);
 },
 'p6-pct6-equal-by-giving':q=>{
  const r=nums(q.context![0]);let best=-1,g=0;
  if(r.length===2){const [a,b]=r;for(let x=0;x<=a*1000;x++){const give=x/1000;if(Math.abs(a-give-(b+give))<1e-9){best=give;break;}}return Math.round(best/a*100000)/1000;}
  const [a,b,c]=r;for(let x=0;x<=a*1000;x++){g=x/1000;const left=a-g,needB=left-b,needC=left-c;if(needB>=-1e-9&&needC>=-1e-9&&Math.abs(needB+needC-g)<1e-9){best=g;break;}}
  return Math.round(best/a*100000)/1000;
 },
 'p6-pct6-shortfall-leftover':q=>{
  const c=q.context!;
  if(/roll of wire/.test(c[0])){
   const [U,n1,n2]=nums(c[0]),x=Number(c[1].match(/needed (\d+) cm/)![1]),y=Number(c[1].match(/had (\d+) cm/)![1]),found:string[]=[];
   for(let s=1;s<U;s++){const d=x+y;if(n1*s+n2*(s+d)===U)found.push(JSON.stringify([String(d),String(U+s+y)]));}
   if(found.length!==1)throw Error('not one');return found[0];
  }
  const [T0,n1,n2]=[money(c[0]),...nums(c[0].replace(/\$[\d.]+/,'')).slice(0,2)],T=Math.round(T0*100),x=Math.round(money(c[1])*100),y=Math.round(money(c[2])*100),found:number[]=[];
  for(let p=1;p<=3000;p++){const q2=p-x-y;if(q2<=0)continue;if(n1*p+n2*q2===T)found.push(p/100);}
  if(found.length!==1)throw Error('not one '+found);return found[0];
 },
 'p6-pct6-damaged-batches':q=>{
  const c=q.context!;
  if(/club collected/.test(c[2])){
   const [k]=nums(c[0]),[M,d]=nums(c[1]),[cc]=nums(c[2]),total=money(c[2])*100;
   for(let n=1;n<5000;n++){const sold=n*(k*M-d);if(sold*cc===Math.round(total)){let used=0;for(let b=0;b<n;b++)used+=M;return JSON.stringify([String(sold),String(used)]);}}
   throw Error('none');
  }
  const [k,used]=nums(c[0]),[M,d]=nums(c[1]),cc=nums(c[2])[0];let made=0,dam=0;for(let u=1;u<=used;u++){made+=k;if(u%M===0)dam+=d;}
  return JSON.stringify([String(dam),String(Math.round((made-dam)*cc)/100)]);
 },
 'p6-pct6-cheapest-promotion':q=>{
  const tab=q.picture as unknown as Tab,Q=nums(q.prompt)[0],cost:number[]=[];
  for(const r of tab.rows){
   const price=Math.round(money(r[1])*100),off=r[2];
   if(/% off everything/.test(off)){cost.push(Q*price*(100-nums(off)[0])/100);}
   else if(/pack/.test(r[1])){const n=nums(r[1].replace(/\$[\d.]+/,''))[0],y=nums(off.replace('Buy 1 pack, get the next pack at',''))[0];let t=0;for(let pk=0;pk<Q/n;pk++)t+=pk%2?price*(100-y)/100:price;cost.push(t);}
   else{const [mm,f]=nums(off);let paid=0,run=0;for(let i=0;i<Q;i++){if(run<mm)paid++;run=(run+1)%(mm+f);}cost.push(paid*price);}
  }
  const least=Math.min(...cost);if(cost.filter(c=>c===least).length!==1)throw Error('tie');
  return /Which shop/.test(q.prompt)?'Shop '+'ABC'[cost.indexOf(least)]:least/100;
 },
 'p6-pct6-pay-whole-bill':q=>{
  const c=q.context!,t=c[2],fr=[...t.matchAll(/(\d+)\/(\d+) of/g)].map(z=>[Number(z[1]),Number(z[2])]),[f,g]=fr,d=Math.round(money(c[3]));
  const sols:{s:number;R:number;Y:number}[]=[];
  for(let s=1;s<=300;s++){const P=3*s;for(let R=P+1;R<=1500;R++){const Y=R+d;if((R-P)*f[1]===f[0]*Y&&(Y-P)*g[1]===g[0]*R)sols.push({s,R,Y});}}
  if(sols.length!==1)throw Error('not one '+sols.length);
  const {s,R,Y}=sols[0];
  if(/share/.test(q.prompt))return s;
  const tot=3*s+R+Y,k=gcd(3*s,tot);return `${3*s/k}/${tot/k}`;
 },
 'p6-pct6-ordered-discounts-back':q=>{
  const t=q.context!.join(' '),[r1,r2]=[...q.context![0].matchAll(/at (\d+)% discount/g)].map(z=>Number(z[1]));
  if(!q.picture){
   const D=money(q.context![1]);let hit:number[]=[];
   for(let P=1;P<=3000;P++)if(Math.abs(P*r1/100+P*r2/100-D)<1e-9)hit.push(P);
   if(hit.length!==1)throw Error('not one');return hit[0];
  }
  const tab=q.picture as unknown as Tab,ps=tab.rows.map(r=>cash(r[1])),D=Math.round(money(q.context![1])*100),sols:number[]=[];
  for(let i=0;i<ps.length;i++)for(let j=0;j<ps.length;j++){if(i===j||ps[i]<ps[j])continue;if(i>j&&ps[i]===ps[j])continue;const disc=Math.round((ps[i]*r1+ps[j]*r2));if(disc===D)sols.push(Math.round((ps[i]+ps[j])*100-D)/100);}
  void t;if(sols.length!==1)throw Error('not one '+sols);return sols[0];
 },
};
export default checks;
