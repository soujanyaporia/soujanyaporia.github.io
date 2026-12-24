import type {Check} from './check';
import {nums} from './check';
type T={rows:string[][];head:string[]};
const parse=(c:string):[number,number]=>{const x=/^(\d*)([a-z]) \+ (\d+)$/.exec(c);if(!x)throw Error('cell '+c);return [x[1]===''?1:Number(x[1]),Number(x[3])];};
const fmt=(c:number,k:number,L:string)=>`${c===1?'':c}${L} + ${k}`;
const checks:Record<string,Check>={
 'p6-fig5-expression-sequence':q=>{
  const t=q.picture as unknown as T,cells=t.rows[0],L=/([a-z]) \+/.exec(cells.find(c=>c!=='?')!)![1];
  const known=cells.map((c,i)=>[i+1,c] as const).filter(([,c])=>c!=='?').map(([i,c])=>[i,...parse(c)] as const);
  const [i1,c1,k1]=known[0],[i2,c2,k2]=known[1],dc=(c2-c1)/(i2-i1),dk=(k2-k1)/(i2-i1);
  const at=(n:number)=>[c1+dc*(n-i1),k1+dk*(n-i1)] as const;
  for(const [i,c,k] of known){const [a,b]=at(i);if(a!==c||b!==k)throw Error('not linear');}
  if(/value of/.test(q.prompt)){const [T,W]=nums(q.prompt),[c,k]=at(T);let hit:number[]=[];for(let v=1;v<=200;v++)if(c*v+k===W)hit.push(v);if(hit.length!==1)throw Error('answers');return hit[0];}
  if(/missing/.test(q.prompt)){const j=cells.indexOf('?')+1,[c,k]=at(j);return fmt(c,k,L);}
  const T=nums(q.prompt)[0],[c,k]=at(T);return fmt(c,k,L);
 },
 'p6-fig5-quotient-remainder-figures':q=>{
  const t=q.picture as unknown as T,sq=t.rows[0].slice(1).map(Number),ci=t.rows[1].slice(1).map(Number),r=Number(/R (\d+)/.exec(t.rows[2][1])![1]);
  const dc=ci[1]-ci[0],circles=(n:number)=>ci[0]+dc*(n-1);
  for(let n=1;n<=4;n++)if(Math.floor(sq[n-1]/ci[n-1])!==n||sq[n-1]%ci[n-1]!==r)throw Error('table');
  const sqOf=(n:number)=>n*circles(n)+r;
  if(/quotient of/.test(q.prompt)){const Q=nums(q.prompt)[0];return sqOf(Q);}
  const S=nums(q.prompt)[0];let hit:number[]=[];for(let n=1;n<=400;n++)if(sqOf(n)===S)hit.push(n);if(hit.length!==1)throw Error('figure');
  return /quotient\?/.test(q.prompt)?hit[0]:S+circles(hit[0]);
 },
 'p6-fig5-square-in-circle':q=>{
  const c=q.context![0],n=nums(c).at(-1)!;
  if(/diameter of/.test(c)){const d=n,side2=d*d/2;return Math.round(side2*1e6)/1e6;}
  const s=Math.sqrt(n),diag=Math.hypot(s,s),r=diag/2;
  return /area of the round/.test(q.prompt)?Math.round(3.14*r*r*1e6)/1e6:Math.round(r*1e6)/1e6;
 },
 'p6-fig5-common-repeats':q=>{
  const t=q.picture as unknown as T,[a,b]=[t.rows[0][1],t.rows[0][2]].map(x=>Math.round(nums(x)[0]*10)),[p,qq]=[t.rows[1][1],t.rows[1][2]].map(x=>nums(x)[0]);
  const diff=(L:number)=>(L/a)*p-(L/b)*qq;
  if(/How many more/.test(q.prompt)){const L=Math.round(nums(q.context![1])[0]*10);if(L%a||L%b)throw Error('not whole');return diff(L);}
  const D=nums(q.prompt)[0],hit:number[]=[];for(let L=1;L<=1500;L++)if(L%a===0&&L%b===0&&diff(L)===D)hit.push(L);if(hit.length!==1)throw Error('answers');return hit[0]/10;
 },
 'p6-fig5-divisor-toggle':q=>{
  const N=nums(q.context![0])[0],open=Array<number>(N+1).fill(0),changes=Array<number>(N+1).fill(0);
  for(let k=1;k<=N;k++)for(let i=k;i<=N;i+=k){open[i]^=1;changes[i]++;}
  if(/How many times/.test(q.prompt))return changes[nums(q.prompt)[0]];
  if(q.choices){const hit=q.choices.filter(c=>open[Number(c)]);if(hit.length!==1)throw Error('choices');return hit[0];}
  return open.reduce((a,b)=>a+b,0);
 },
 'p6-fig5-term-in-bounds':q=>{
  const money=/saved/.test(q.context![0]),sc=money?100:1000,a=Math.round(nums(q.context![0]).at(-1)!*sc),st=nums(q.context![1])[0],T=(n:number)=>a+st*(n-1);
  const lims=nums(q.prompt.replace(/Week \d+/g,'')).filter(x=>x>=1);const L=lims[0]*sc,first=/first/.test(q.prompt);
  const hit:number[]=[];for(let n=1;n<=300;n++)if(first?T(n)>L:T(n)>L&&T(n)<lims[1]*sc)hit.push(n);
  return first?hit[0]:(hit.length===1?hit[0]:(()=>{throw Error('weeks');})());
 },
 'p6-fig5-growing-rounds':q=>{
  const nl=q.context![1].split(' ').length-2,ls='ABCDE'.slice(0,nl).split(''),N=nums(q.prompt)[0],seq:string[]=[],roundOf:number[]=[];
  for(let k=1;seq.length<N;k++)for(const x of ls)for(let i=0;i<k;i++){seq.push(x);roundOf.push(k);}
  return /In which round/.test(q.prompt)?roundOf[N-1]:seq[N-1];
 },
 'p6-fig5-snake-grid':q=>{
  const t=q.picture as unknown as T,cols=t.head.length-1,rows=t.rows.map(r=>r.slice(1).map(Number)),t0=nums(q.prompt)[0];
  const flat=rows.flat().slice().sort((x,y)=>x-y),a=flat[0],d=flat[1]-flat[0];
  for(let i=1;i<flat.length;i++)if(flat[i]-flat[i-1]!==d)throw Error('not arithmetic');
  const pos=(t0-a)/d+1;if(!Number.isInteger(pos))throw Error('not in list');
  const firstLeft=rows[0][0]<rows[0][cols-1];
  for(let r=0;r<rows.length;r++){const ltr=rows[r][0]<rows[r][cols-1];if(ltr!==(firstLeft===(r%2===0)))throw Error('not zigzag');}
  // walk the rows one at a time, as a pupil would
  let n=0;for(let r=1;;r++){const left=firstLeft===(r%2===1);for(let c=0;c<cols;c++){n++;if(n===pos)return JSON.stringify([String(r),String(left?c+1:cols-c)]);}}
 },
 'p6-fig5-minimum-gap':q=>{
  const c=q.context!,g=Number(/at least (\d+)/.exec(c[c.length-1])![1]);
  if(/smallest/.test(q.prompt)){const k=Number(/There are (\d+)/.exec(c[1])![1]);return k+(k-1)*g;}
  const N=nums(c[0])[0];let best=0;for(let k=1;k<=N;k++)if(k+(k-1)*g<=N)best=k;return best;
 },
 'p6-fig5-footpath-circle-tiles':q=>{
  const c=q.context!,[Lm,w]=nums(c[0]),[l]=nums(c[1]),total=Math.round(Lm*100);
  let pos=0,rect=0,circ=0;for(let i=0;pos<total;i++){if(i%2===0){pos+=l;rect++;}else{pos+=w;circ++;}}
  if(pos!==total)throw Error('does not fit');
  if(/How many circular/.test(q.prompt))return circ;
  if(/altogether/.test(q.prompt))return rect+circ;
  return total*w-rect*l*w-circ*(22/7)*(w/2)*(w/2);
 },
};
export default checks;
