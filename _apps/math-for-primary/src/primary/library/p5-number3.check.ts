import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem} from './figure';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=(found:number[])=>{if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const perms=<T,>(a:T[]):T[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
/** Value of a number sentence such as 12 × 3 + 12. */
const value=(s:string)=>Number(new Function(`return (${s.replace(/×/g,'*').replace(/−/g,'-')});`)());
/** The value of a way of writing a number: decimals, fractions, percentages, place values and measures. */
const BASE:Record<string,number>={m:1,cm:.01,kg:1,g:.001,'ℓ':1,'mℓ':.001};
function val(s:string):number{
 s=s.trim();let r:RegExpMatchArray|null;
 if((r=s.match(/^(.+) \+ (.+)$/)))return val(r[1])+val(r[2]);
 if((r=s.match(/^(\d+) ones and (\d+) tenths$/)))return Number(r[1])+Number(r[2])/10;
 if((r=s.match(/^(\d+) tenths$/)))return Number(r[1])/10;
 if((r=s.match(/^(\d+) hundredths$/)))return Number(r[1])/100;
 if((r=s.match(/^(\d+) (\d+)\/(\d+)$/)))return Number(r[1])+Number(r[2])/Number(r[3]);
 if((r=s.match(/^(\d+)\/(\d+)$/)))return Number(r[1])/Number(r[2]);
 if((r=s.match(/^(\d+)%$/)))return Number(r[1])/100;
 if((r=s.match(/^([\d.]+) (m|kg|ℓ) ([\d.]+) (cm|g|mℓ)$/)))return Number(r[1])*BASE[r[2]]+Number(r[3])*BASE[r[4]];
 if((r=s.match(/^([\d.]+) (m|cm|kg|g|ℓ|mℓ)$/)))return Number(r[1])*BASE[r[2]];
 if(/^[\d.]+$/.test(s))return Number(s);
 throw Error(`cannot read ${s}`);
}
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;

const checks:Record<string,Check>={
 'p5-n3-digit-sum':q=>{
  const d=nums(q.context![0]),big=/greatest/.test(q.prompt),two=/two 3-digit/.test(q.context![1]),len=two?[3,3]:[3,2];
  let best=NaN;
  for(const p of perms(d)){const a=Number(p.slice(0,len[0]).join('')),b=Number(p.slice(len[0]).join('')),s=a+b;if(Number.isNaN(best)||(big?s>best:s<best))best=s;}
  return best;},
 'p5-n3-page-digits':q=>{
  const c=nums(text(q).replace(/1, 2, 3/,''));
  if(/How many pages/.test(q.prompt)){const D=c[0];for(let n=1;n<2000;n++){let t=0;for(let p=1;p<=n;p++)t+=String(p).length;if(t===D)return n;}throw Error('none');}
  let t=0;for(let p=1;p<=c[0];p++)t+=String(p).length;return t;},
 'p5-n3-number-line-unknown':q=>{
  const labs:[number,number][]=[];let at=NaN,ticks=0;
  for(const i of items(q)){if(i.k==='text'&&i.at[1]<0)labs.push([i.at[0],Number(i.t.replace(/,/g,''))]);if(i.k==='line'&&i.arrow)at=i.p[0][0];if(i.k==='line'&&!i.arrow&&i.p[0][0]===i.p[1][0])ticks++;}
  if(ticks<2||labs.length!==2)throw Error('figure');
  const [[x0,v0],[x1,v1]]=labs,step=(v1-v0)/(x1-x0);return Number((v0+(at-x0)*step).toFixed(6));},
 'p5-n3-two-allocations':q=>{
  const [x1,l1,x2,l2]=nums(text(q)),short=/more .* are needed/.test(text(q));
  const found:number[]=[];
  for(let n=1;n<5000;n++){const t1=x1*n+l1,t2=short?x2*n-l2:x2*n+l2;if(t1===t2)found.push(n);}
  const n=only(found);
  return /How many children/.test(q.prompt)?n:x1*n+l1;},
 'p5-n3-free-batches':q=>{
  const c=nums(text(q)),B=c[0],F=c[1],received=(p:number)=>{let t=0;for(let i=1;i<=p;i++){t++;if(i%B===0)t+=F;}return t;};
  const pay=(T:number)=>{const f:number[]=[];let t=0;for(let i=1;i<=3000&&t<=T;i++){t++;if(i%B===0)t+=F;if(t===T)f.push(i);}if(T===0)f.push(0);return only(f);};
  if(/free/.test(q.prompt)){const p=pay(c[2]);return received(p)-p;}
  if(/pay for/.test(q.prompt))return pay(c[2]);
  const p=c[3]/c[2];if(!Number.isInteger(p))throw Error('price');return received(p);},
 'p5-n3-between-with-remainder':q=>{
  const t=text(q),c=nums(t),kept=/kept/.test(t),[fv,k]=kept?[c[1],c[0]]:[c[0],c[1]],lo=c[2],hi=c[3];
  const found:number[]=[];for(let n=lo+1;n<hi;n++)if(n%fv===k)found.push(n);return only(found);},
 'p5-n3-common-factor-box':q=>{
  const [l,r]=q.display!.split('=');const found:number[]=[];
  for(let x=0;x<=300;x++)if(value(l)===value(r.replace('□',`(${x})`)))found.push(x);return only(found);},
 'p5-n3-regroup-rows':q=>{
  const [s,t,s2,e]=nums(text(q)),found:number[]=[];
  for(let r=1;r<3000;r++)if(r*s+t===s2*(r+e))found.push(r);
  const r=only(found);return /now\?/.test(q.prompt)?s2*(r+e):r*s;},
 'p5-n3-number-times-itself':q=>{
  const t=text(q),[a,b]=nums(t),found:number[]=[];
  for(let n=1;n<2000;n++){const p=n*n;const res=/divided by/.test(t)?p/a:/added/.test(t)?p+a:p-a;if(res===b)found.push(n);}
  return only(found);},
 'p5-n3-row-arrangements':q=>{
  const t=text(q),cols=t.split(':')[1].split('.')[0].split(/,| and /).map(s=>s.trim()).filter(Boolean);
  const fixed=t.match(/The (\w+) \w+ must be at the (left|right) end/)!,partner=t.match(/The (\w+) \w+ must (not )?be next to/)!;
  let count=0;
  for(const p of perms(cols)){
   const i=p.indexOf(fixed[1]),j=p.indexOf(partner[1]);
   if(fixed[2]==='left'?i!==0:i!==p.length-1)continue;
   const adj=Math.abs(i-j)===1;if(partner[2]?adj:!adj)continue;count++;}
  return count;},
 'p5-n3-unequal-value':q=>{
  const vs=q.choices!.map(c=>[c,val(c)] as [string,number]),odd=vs.filter(([,x])=>vs.filter(([,y])=>Math.abs(x-y)<1e-9).length===1);
  if(odd.length!==1)throw Error(`${odd.length} different`);return odd[0][0];},
};
export default checks;
