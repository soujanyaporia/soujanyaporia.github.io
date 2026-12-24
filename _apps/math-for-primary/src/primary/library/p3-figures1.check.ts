import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:[number,number][];fill?:string;t?:string;c?:[number,number];from?:number;to?:number};
const items=(q:Seen)=>(q.picture as {items:Item[]}).items;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const only=(xs:number[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const pair=(...a:number[])=>JSON.stringify(a.map(String));
const box=(ps:[number,number][][])=>{const x=ps.flat().map(p=>p[0]),y=ps.flat().map(p=>p[1]);return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y)};};

const checks:Record<string,Check>={
 'p3-count-tiles-figure':q=>items(q).filter(i=>i.k==='poly'&&i.fill==='a').length,
 'p3-quarter-circles-count':q=>{
  const shapes=items(q).filter(i=>i.k==='sector'||i.k==='circle'),letters=items(q).filter(i=>i.k==='text').map(i=>i.t!);
  const quarter=shapes.map(i=>i.k==='sector'&&Math.abs((i.to!-i.from!)-90)<1e-6);
  if(q.choices)return letters[quarter.indexOf(true)];
  return quarter.filter(Boolean).length;
 },
 'p3-sequence-several-gaps':q=>{
  const t=q.context![0].split(': ')[1].split(', ').map(x=>/^[\d,]+$/.test(x)?Number(x.replace(/,/g,'')):null);
  const [a,b,c]=t as number[],step:(x:number)=>number=b-a===c-b?x=>x+(b-a):(b/a===c/b?x=>x*(b/a):(()=>{throw Error('no rule');})());
  const out:number[]=[];let prev=c;for(let i=3;i<t.length;i++){prev=t[i]===null?step(prev):t[i] as number;if(t[i]===null)out.push(prev);}
  // a known term after a gap must agree with the rule
  let x=c;for(let i=3;i<t.length;i++){x=step(x);if(t[i]!==null&&t[i]!==x)throw Error('inconsistent');}
  return JSON.stringify(out.map(String));
 },
 'p3-coloured-columns-count':q=>{
  const polys=items(q).filter(i=>i.k==='poly'),xs=[...new Set(polys.map(p=>p.p![0][0]))].sort((a,b)=>a-b),last=xs.slice(-3);
  const col=last.map(x=>{const ps=polys.filter(p=>p.p![0][0]===x);return {h:ps.length,shade:ps[0].fill==='shade'};});
  if(col[1].h-col[0].h!==col[2].h-col[1].h)throw Error('heights');
  const N=Number(text(q).match(/Figure (\d+)/)![1]),d=col[2].h-col[1].h;
  let shade=0,plain=0;
  for(let k=1;k<=N;k++){const h=col[2].h+d*(k-3),isShade=(k-3)%2===0?col[2].shade:!col[2].shade;if(isShade)shade+=h;else plain+=h;}
  if(/more squares are shaded/.test(q.prompt))return shade-plain;
  return /plain squares are in/.test(q.prompt)?plain:shade;
 },
 'p3-trees-between-posts':q=>{
  const t=text(q),k=Number(t.match(/There are (\d+) /)![1]),all=nums(t);
  const total=(L:number)=>L+(L-1)*k;
  if(/altogether\?/.test(q.prompt)&&/There are \d+ [a-z ]+\.\s/.test(t)&&!/altogether\./.test(t)){const L=all[all.length-1];return total(L);}
  const T=all[all.length-1];let hits:number[]=[];for(let L=1;L<=500;L++)if(total(L)===T)hits.push(L);
  const L=only(hits);return /How many (?:lamp posts|flags|benches|poles) are there/.test(q.prompt)?L:T-L;
 },
 'p3-joined-cards-perimeter-area':q=>{
  const {w,h}=box(items(q).filter(i=>i.k==='poly').map(i=>i.p!));
  return pair(2*(w+h),w*h);
 },
 'p3-jugs-fill-pail':q=>{
  const t=text(q),[C,x]=nums(t);let need=C*1000-x;
  if(/capacity of one jug/.test(q.prompt)){const n=nums(q.prompt)[0],hits:number[]=[];for(let j=1;j<=need;j++)if(j*n===need)hits.push(j);return only(hits);}
  const j=nums(q.prompt)[0],hits:number[]=[];for(let n=1;n<=100;n++)if(n*j===need)hits.push(n);return only(hits);
 },
};
export default checks;
