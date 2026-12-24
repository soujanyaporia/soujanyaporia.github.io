import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,TablePicture} from './figure';

const all=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const only=<T,>(list:T[]):T=>{const u=[...new Set(list)];if(u.length!==1)throw Error('answers: '+u.join(' | '));return u[0];};
const range=(n:number,from=1)=>Array.from({length:n},(_,i)=>i+from);
const find=(n:number,ok:(x:number)=>boolean,from=1)=>only(range(n,from).filter(ok));
const pair=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const fig=(q:Seen)=>q.picture as FigurePicture;
const fracs=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
/** Numbers that are not part of a fraction. */
const wholes=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const clocks=(t:string):number[]=>[...t.matchAll(/(\d{1,2})\.(\d\d) (a|p)\.m\.|\b(\d\d) (\d\d)\b/g)].map(x=>x[1]?(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]):Number(x[4])*60+Number(x[5]));
const lengths=(t:string):number[]=>[...t.matchAll(/(\d+) h\b(?: (\d+) min)?|(\d+) min(?:utes)?\b/g)].map(x=>x[1]?Number(x[1])*60+Number(x[2]??0):Number(x[3]));
const step=(t:number,by:number,n:number)=>{let x=t;for(let i=0;i<n;i++)x=(x+by+1440)%1440;return x;};
const span=(a:number,b:number)=>find(1440,d=>step(a,1,d)===b,0);
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const sides=(q:Seen)=>fig(q).items.flatMap(i=>i.k==='side'?[{n:nums(i.t)[0],a:i.a,b:i.b}]:[]);
const boxes=(q:Seen)=>fig(q).items.flatMap(i=>i.k==='poly'?[{w:i.p[2][0]-i.p[0][0],h:i.p[2][1]-i.p[0][1],x:i.p[0][0],y:i.p[0][1],fill:i.fill}]:[]);
/** Area by counting unit squares whose centres fall in the region. */
const cells=(w:number,h:number,ok:(x:number,y:number)=>boolean)=>{let n=0;for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(ok(x+.5,y+.5))n++;return n;};
const inside=(x:number,y:number,x0:number,y0:number,w:number,h:number)=>x>x0&&x<x0+w&&y>y0&&y<y0+h;

const checks:Record<string,Check>={
 'p4-later-term-growing-jumps':q=>{
  const shown=nums(q.context![0]),d=shown.slice(1).map((x,i)=>x-shown[i]),g=only([d[1]-d[0],d[2]-d[1]].map(Math.abs));
  const seq=[...shown];let j=d[d.length-1];const sign=Math.sign(j);while(seq.length<10){j+=sign*g;seq.push(seq[seq.length-1]+j);}
  const n=Number(q.prompt.match(/(\d+)th/)![1]);return q.structuredResponse?pair(seq[4],seq[n-1]):seq[n-1];
 },
 'p4-one-amount-stays':q=>{
  const t=all(q),n=wholes(t),f=fracs(t);
  if(/more .* than .*\. After giving/.test(t)){const [[,d]]=f,gap=n[0],k=n[1];return find(2000,b=>{const a=b+gap;return a%d===0&&a-a/d===k*b;});}
  if(/times as many .* as .*\. After/.test(t)){const k=n[0],lost=n[1],j=/same number/.test(t)?1:n[2];return find(2000,b=>k*b-lost===j*b);}
  if(q.structuredResponse){const [total,x,y]=n;const p=find(total,a=>a+(a+y)+(a-x)===total);return pair(p,find(p,buy=>2*(p-x+buy)===p,0));}
  const total=n[0],d=f[0][1];return find(total,gap=>{const b=(total-gap)/2,a=b+gap;return Number.isInteger(b)&&a%d===0&&a-a/d===b;});
 },
 'p4-fraction-of-a-fraction-chain':q=>{
  const t=all(q),n=wholes(t),f=fracs(t),of=(x:number,[a,b]:number[])=>find(20000,y=>y*b===x*a,0);
  if(/left\?/.test(q.prompt)){const T=n[0],bag=of(T,f[0]),book=of(bag,f[1]);return range(T,0).filter(left=>left+bag+book===T)[0];}
  if(/altogether/.test(q.prompt)){const red=n[0],blue=of(red,f[0]),green=find(20000,g=>g*f[1][0]===blue*f[1][1]);return red+blue+green;}
  const B=of(n[0],f[0]),C=of(B,f[1]);return /How many more/.test(q.prompt)?B-C:C;
 },
 'p4-border-around':q=>{
  const t=all(q),s=sides(q),b=boxes(q),[outer,inner]=b;
  if(/border\?/.test(q.prompt)){const [L,B,w]=nums(q.context![0]);return cells(L+2*w,B+2*w,(x,y)=>!inside(x,y,w,w,L,B));}
  if(/path\?/.test(q.prompt)){const [A,k]=nums(q.context![0]),w=nums(q.context![1])[0],B=find(100,x=>x*k*x===A);return cells(k*B+2*w,B+2*w,(x,y)=>!inside(x,y,w,w,k*B,B));}
  const n=nums(t),[area,L,w,side]=n,B=find(100,x=>x*L===area);if(outer.h!==B||inner.w!==L-2*w||s.length!==3)throw Error('drawing');
  return cells(L,B,(x,y)=>inside(x,y,w,w,L-2*w,B-2*w)&&!inside(x,y,w+1,w,side,side));
 },
 'p4-shares-with-gaps':q=>{
  const n=nums(all(q));
  if(/same number of/.test(all(q))){const [buy,gave,total]=n;return find(2000,x=>(x+buy)+(x-gave)===total,0);}
  if(/shared/.test(all(q))){const [total,g,h]=n;return find(2000,b=>(b-g)+b+(b+h)===total);}
  const [d,p,r,total]=n;return find(2000,b=>b+d+p+b+r===total);
 },
 'p4-duration-difference':q=>{
  const t=all(q);
  if(q.structuredResponse){const first=lengths(q.context![0])[0],extra=lengths(q.context![1])[0];let total=0;for(const part of [first,first+extra])for(let i=0;i<part;i++)total++;return pair(Math.floor(total/60),total%60);}
  if(q.unit==='s'){const [min,sec]=nums(q.context![0]),extra=nums(q.context![1])[0];return 2*(min*60+sec)+extra;}
  const [a,b,c]=clocks(t),less=lengths(t)[0],end=step(c,1,span(a,b)-less);return only(q.choices!.filter(x=>clocks(x)[0]===end));
 },
 'p4-across-midnight':q=>{
  const t=all(q);
  if(/earlier/.test(q.prompt)){const hour=Math.floor(clocks(t)[0]/60),day=DAYS.findIndex(d=>q.context![0].includes(d)),back=nums(q.prompt)[0];let h=hour,d=day;for(let i=0;i<back;i++){h--;if(h<0){h=23;d=(d+6)%7;}}return only(q.choices!.filter(c=>clocks(c)[0]===h*60&&c.includes(DAYS[d])));}
  const d=lengths(t)[0];
  if(q.picture){const rows=(q.picture as TablePicture).rows,last=clocks(rows.find(r=>r[0]==='Last')![1])[0],end=step(last,1,d);return only(q.choices!.filter(c=>clocks(c)[0]===end));}
  const begin=step(clocks(t)[0],-1,d);return only(q.choices!.filter(c=>clocks(c)[0]===begin));
 },
 'p4-share-outside-two':q=>{
  const t=q.context![0],[[p,s],[r,d]]=fracs(t),left=wholes(t)[0];
  const total=find(2000,n=>n%s===0&&n%d===0&&n-n/s*p-n/d*r===left),A=total/s*p,B=total/d*r;
  if(/altogether/.test(q.prompt))return A+B;if(/How many more/.test(q.prompt))return /more children chose chocolate/.test(q.prompt)?A-B:B-A;return B;
 },
 'p4-name-angle-by-size':q=>{
  const items=fig(q).items,tips=items.flatMap(i=>i.k==='text'&&/^[A-D]$/.test(i.t)?[[i.t,Math.atan2(i.at[1],i.at[0])*180/Math.PI] as [string,number]]:[]);
  const size=(n:string)=>Math.round(Math.abs(tips.find(t=>t[0]===n[1])![1]-tips.find(t=>t[0]===n[3])![1]));
  if(q.choices){const want=nums(q.prompt)[0];return only(q.choices.filter(c=>size(c)===want));}
  return size(q.prompt.match(/∠\w+/)![0]);
 },
 'p4-money-from-packs':q=>{
  const t=all(q),n=wholes(t);
  if(/damaged/.test(t)){const [total,bad,per,price]=n;let left=total-bad,money=0;while(left>=per){left-=per;money+=price;}return money;}
  if(/not sold/.test(t)){const [total,per,price,unsold]=n;let left=total,packs=0;while(left>=per){left-=per;packs++;}return (packs-unsold)*price;}
  const [total,per,price]=n,[[a,b]]=fracs(t);let used=0;for(let i=0;i<total;i++)if(i%b<a)used++;return used/per*price;
 },
 'p4-identical-shapes-lengths':q=>{
  const t=all(q),b=boxes(q);
  if(/BC/.test(q.prompt)){const W=sides(q)[0].n,m=nums(q.context![0]),up=m[1],flat=m[2];
   const short=find(W,x=>up*x===W),long=find(W,x=>flat*x===W);if(b.some(r=>Math.min(r.w,r.h)!==short||Math.max(r.w,r.h)!==long))throw Error('not identical');return short+long;}
  if(/breadth/.test(q.prompt)){const n=nums(q.context![0]),S=n[0],side=n[2];const br=find(S,x=>(S-x)-x===side);if(b.filter(r=>r.fill!=='paper').some(r=>Math.min(r.w,r.h)!==br))throw Error('drawing');return br;}
  const known=nums(t).at(-1)!,ys=[...new Set(b.map(r=>r.y))].sort((x,y)=>x-y),bottom=b.filter(r=>r.y===ys[0]).length,top=b.filter(r=>r.y===ys[1]).length;
  return find(1000,s=>top*s===known)*bottom;
 },
 'p4-cut-or-grid-length':q=>{
  if(/now/.test(q.prompt)){const bar=boxes(q)[0],cut=nums(q.context![0])[0];return range(bar.w).length-cut;}
  const k=nums(q.context![0])[0],line=fig(q).items.find(i=>i.k==='line'&&!i.thin)! as {p:[number,number][]},side=range(line.p[1][0]-line.p[0][0]).reduce(a=>a+k,0);
  return /area/.test(q.prompt)?cells(side,side,()=>true):[side,side,side,side].reduce((a,b)=>a+b);
 },
 'p4-fraction-of-the-remainder':q=>{
  const t=all(q),f=fracs(t);
  if(/tarts/.test(q.prompt)){const [T,people]=wholes(t),[[a,b],[c,e]]=f,left=T-T/b*a,rest=left-left/e*c;return find(T,x=>x*people===rest);}
  const [[a,b],[c,e]]=f;
  if(/altogether/.test(q.prompt)){const yellow=wholes(t)[0];return find(3000,n=>n%b===0&&(n-n/b*a)*c===yellow*e);}
  const N=b*e*60,rem=N-N/b*a,blue=rem-rem/e*c;let x=blue,y=N;while(y){[x,y]=[y,x%y];}return `${blue/x}/${N/x}`;
 },
};
export default checks;
