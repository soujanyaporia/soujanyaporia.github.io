import type {Check} from './check';
import {nums} from './check';
type Bars={values:number[];labels:string[];scale:number};
type Fig={items:{k:string;p?:number[][];t?:string}[]};
const checks:Record<string,Check>={
 'p3-data1-infer-scale':q=>{
  const f=q.picture as unknown as Fig,polys=f.items.filter(i=>i.k==='poly'),texts=f.items.filter(i=>i.k==='text').map(t=>t.t!);
  const h=polys.map(p=>Math.max(...p.p!.map(c=>c[1]))),at=(n:string)=>{const i=texts.indexOf(n);if(i<0)throw Error('label '+n);return h[i];};
  const ask=q.prompt,fact=q.context![1];const target=texts.find(t=>ask.includes(`the ${t} bar`))!;
  const named=texts.filter(t=>fact.includes(`The ${t} bar`)||fact.includes(`the ${t} bar`));
  let unit:number;
  const bare=texts.reduce((x,tx)=>x.split(tx).join(''),fact);
  if(/more/.test(fact)){const [A,B]=named.sort((a,b)=>fact.indexOf(a)-fact.indexOf(b));unit=nums(bare)[0]/(at(A)-at(B));}
  else unit=nums(bare)[0]/at(named[0]);
  return unit*at(target);
 },
 'p3-data1-sum-times':q=>{
  const b=q.picture as unknown as Bars,s=q.prompt,names=b.labels.filter(l=>s.includes(l)).sort((x,y)=>s.indexOf(x)-s.indexOf(y));
  const ref=b.values[b.labels.indexOf(names[names.length-1])],sum=names.slice(0,-1).reduce((a,n)=>a+b.values[b.labels.indexOf(n)],0);
  for(let k=1;k<20;k++)if(k*ref===sum)return k;throw Error('not whole');
 },
 'p3-data1-revenue':q=>{
  const t=q.picture as unknown as {rows:string[][]},m=q.context![0].match(/A (.+?) costs (\d+) times as much as a (.+?)\./)!,k=Number(m[2]);
  const cnt=(n:string)=>Number(t.rows.find(r=>r[0].toLowerCase()===n)![1]),dear=cnt(m[1]),cheap=cnt(m[3]);
  const priceCheap=q.context![1]?Number(nums(q.context![1])[0]):1,dm=dear*k*priceCheap,cm=cheap*priceCheap;
  if(/Which/.test(q.prompt))return dm===cm?'They brought in the same amount':dm>cm?`The ${m[1]}`:`The ${m[3]}`;
  return Math.abs(dm-cm);
 },
 'p3-data1-frequency-total':q=>{
  const b=q.picture as unknown as Bars,pupils=b.values.reduce((a,x)=>a+x,0);let total=0;b.labels.forEach((l,i)=>{for(let j=0;j<Number(l);j++)total+=b.values[i];});
  return JSON.stringify([String(pupils),String(total)]);
 },
 'p3-data1-pictograph-row':q=>{
  const b=q.picture as unknown as Bars,fact=q.context![1],n=nums(fact.replace(/Week \d/g,'')),sym=(i:number)=>b.values[i]/b.scale;
  if(/twice/.test(fact))return sym(0)*2;if(/3 times/.test(fact))return sym(0)*3;
  if(/more than/.test(fact))return sym(0)+n[0]/b.scale;return n[0]/b.scale;
 },
 'p3-data1-equalise-two':q=>{
  const [x,y]=nums(q.context![0]);let g=0;while(x-g>y+g){g++;}if(x-g!==y+g)throw Error('no equal');
  return /does .* give/.test(q.prompt)?g:y+g;
 },
 'p3-data1-bundle-prices':q=>{
  const c=q.context!,[n1,c1]=nums(c[0]),[n2,c2]=nums(c[1]),[q1,q2]=nums(c[2]);let cost=0;
  for(let i=0;i<q1;i+=n1)cost+=c1;for(let i=0;i<q2;i+=n2)cost+=c2;return cost;
 },
};
export default checks;
