import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>q.context!.join(' ');
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const cents=(s:string)=>Math.round(Number(s)*100);

const checks:Record<string,Check>={
 'p6-pct7-same-savings':q=>{const t=text(q),[p,x]=nums(t),A=nums(t.split('saved $')[1])[0],up=/increased/.test(t);const S=only(Array.from({length:1000},(_,i)=>(i+1)*100).filter(s=>s*p===A*100));const T=up?S+S*x/100:S-S*x/100;return JSON.stringify([String(T),String(A*100/T)]);},
 'p6-pct7-price-range':q=>{const r=rows(q),lo=r.map(x=>cents(x[1])),hi=r.map(x=>cents(x[2])),m=q.prompt.match(/\$(\d+\.\d\d)/g)!.map(s=>cents(s.slice(1)));
  if(/two different stalls/.test(q.prompt)){const out:string[]=[];r.forEach((a,i)=>r.forEach((b,j)=>{if(i<j&&lo[i]+lo[j]<=m[0])out.push(`Stalls ${a[0]} and ${b[0]}`);}));return only(out);}
  const spent=m[0]-m[1];return only(r.filter((_,i)=>spent>=lo[i]&&spent<=hi[i]).map(x=>`Stall ${x[0]}`));},
 'p6-pct7-hire-free-time':q=>{const [deal,hire]=q.context!,at=[...hire.matchAll(/(12 noon|(\d+)(?:\.(\d\d))? (a|p)\.m\.)/g)].map(x=>x[1]==='12 noon'?720:(Number(x[2])%12+(x[4]==='p'?12:0))*60+Number(x[3]??0)),dur=at[1]-at[0];
  const two=/2 hours paid/.test(deal);let paid=0,got=0;while(got<dur){paid++;got+=60;if(two){if(paid%2===0)got+=60;}else got+=30;}if(got!==dur)throw Error('time does not fit');
  return rows(q).reduce((t,[size,price])=>{const x=hire.match(new RegExp(`(\\d+) ${size.toLowerCase()} bicycle`));return t+(x?Number(x[1])*nums(price)[0]*paid:0);},0);},
 'p6-pct7-boxes':q=>{const [shop,story]=q.context!,[x,p,y,pb]=nums(shop),out:number[]=[];
  if(/spent exactly/.test(story)){const T=Math.round(nums(story)[0]*100);for(let a=1;a<=200;a++)for(let b=1;b<=200;b++)if(a*Math.round(p*100)+b*Math.round(pb*100)===T)out.push(a*x+b*y);return Math.min(...out);}
  const [d,lo,hi]=nums(story);for(let total=lo+1;total<hi;total++){const blue=(total-d)/2,gel=blue+d;if(blue>0&&Number.isInteger(blue)&&blue%x===0&&gel%y===0)out.push(total);}return only(out);},
 'p6-pct7-coin-trade':q=>{const t=q.context![1],[B,C]=[nums(t.split('book that cost')[1])[0],nums(t.split('bag that cost')[1])[0]],r=[...t.matchAll(/1 : (\d+)/g)].map(x=>Number(x[1])),out:number[]=[];
  for(let d=2;d<=600;d+=2)for(let w=2;w<=1200;w+=2){const a50=d/2,a1=w/2-C,b50=d/2-2*B,b1=w/2;if(a1>0&&b50>0&&a50*r[0]===a1&&b50*r[1]===b1)out.push(d*50/100);}return only(out);},
 'p6-pct7-count-ways':q=>{const V=nums(q.context![0])[0],prices=rows(q).map(r=>nums(r[1])[0]);let made=new Array<number>(V+1).fill(0);made[0]=1;for(const p of prices)for(let s=p;s<=V;s++)made[s]+=made[s-p];return made[V];},
 'p6-pct7-daily-pay':q=>{const [a,b]=q.context!,[k,n]=nums(a),[T,G]=nums(b),M=(T-G)/2,out:[number,number][]=[];for(let d=1;d<=200;d++)if(M%d===0&&(M/d+k)*n*d===T-M)out.push([n*d,M/d]);const s=only(out);return /for each day/.test(q.prompt)?s[1]:s[0];},
 'p6-pct7-group-discount':q=>{const [a,b]=q.context!,[P,c]=nums(a),e=nums(b.split('but got')[1])[0],g=nums(b.split('for every')[1])[0],full=P/c*(c+e);const off=only(Array.from({length:5000},(_,i)=>i+1).filter(o=>{let pay=0;for(let n=1;n<=c+e;n++){pay+=P/c;if(n%g===0)pay-=o;}return pay===P;}));return JSON.stringify([String(full),String(off)]);},
 'p6-pct7-swap-one':q=>{const [a,b]=q.context!,n=nums(a)[0],T=nums(a.split('cost $')[1])[0],[x,y]=nums(b.split('was ')[1]),out:[number,number][]=[];
  for(let f=1;f<100;f++){const k=T/n-f;if(k>0&&((n-1)*f+k)*y===(f+(n-1)*k)*x)out.push([f,k]);}const s=only(out);return /file\?/.test(q.prompt)?s[0]:s[1];},
 'p6-pct7-give-to-two':q=>{const [a,b]=q.context!,[x,y,z]=nums(a),[p,r]=nums(b),u=10000,gain=z*u*p/100-y*u*r/100;if(gain<=0)throw Error('no gain');return gain/(x*u)*100;},
 'p6-pct7-profit-cost':q=>{const [a,b]=q.context!,[N,p]=nums(a),den=nums(b.split('1/')[1])[0],M=nums(b.split('at $')[1])[0],d=nums(b.split('at a ')[1])[0],E=nums(b.split('profit of $')[1])[0],out:number[]=[];
  for(let C=1;C<=M;C++){let money=0;const n1=N*p/100,n2=(N-n1)/den;for(let i=0;i<N;i++)money+=i<n1?C:i<n1+n2?M:M*(100-d)/100;if(Math.abs(money-N*C-E)<1e-6)out.push(C);}return only(out);},
};
export default checks;
