import type {Check,Seen} from './check';
import {nums} from './check';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lowest=(n:number,d:number)=>`${n/gcd(n,d)}/${d/gcd(n,d)}`;
type Fig={label:string;items:{k:string;t?:string;at?:[number,number];arrow?:boolean;p?:[number,number][]}[]};
const fig=(q:Seen)=>q.picture as unknown as Fig;
const rowsOf=(q:Seen)=>(q.picture as unknown as {rows:string[][]}).rows;
const fracs=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])] as [number,number]);
const over=(n:number,d:number,L:number)=>{if(L%d)throw Error('denominator');return n*L/d;};

const checks:Record<string,Check>={
 'p3-fraction-midpoint':q=>{
  const f=fracs(q.context!.join(' ')),L=f.reduce((a,[,d])=>a*d/gcd(a,d),1);
  if(/at C/.test(q.prompt)){const [a,b]=f.map(([n,d])=>over(n,d,L));return lowest(2*b-a,L);}
  const [a,b]=f.map(([n,d])=>over(n,d,L));let hit=-1;for(let x=0;x<=L;x++)if(Math.abs(x-a)===Math.abs(b-x))hit=x;
  if(hit<0)throw Error('no midpoint');return lowest(hit,L);
 },
 'p3-number-line-from-label':q=>{
  const {items,label}=fig(q),marks=items.filter(i=>i.k==='text'&&i.at&&i.at[1]<0).map(i=>({x:i.at![0],n:fracs(i.t!)[0]})),d=marks[0].n[1];
  const [a,b]=marks;const gap=b.n[0]-a.n[0],spaces=b.x-a.x;if(gap%spaces)throw Error('uneven');const unit=gap/spaces;
  const arrow=items.find(i=>i.arrow);
  if(!arrow){if(!/each space/.test(q.prompt))throw Error('no arrow');return lowest(unit,d);}
  const at=arrow.p![1][0],n=Number(label.match(/with (\d+) equal/)![1]);if(at<0||at>n)throw Error('arrow');
  return lowest(a.n[0]+(at-a.x)*unit,d);
 },
 'p3-fractions-make-whole':q=>{
  const L=27720,hits=q.choices!.filter(c=>fracs(c).reduce((s,[n,d])=>s+n*L/d,0)===L);
  if(hits.length!==1)throw Error('choices that make one whole: '+hits.length);return hits[0];
 },
 'p3-fraction-shares-table':q=>{
  const rows=rowsOf(q).map(r=>({name:r[0].toLowerCase(),n:fracs(r[1])[0][0],d:fracs(r[1])[0][1]})),d=rows[0].d;
  if(rows.reduce((s,r)=>s+r.n,0)!==d)throw Error('shares do not make one');
  const named=rows.filter(r=>q.prompt.toLowerCase().includes(r.name));
  if(/neither/.test(q.prompt)){const left=rows.filter(r=>!named.includes(r));return lowest(left.reduce((s,r)=>s+r.n,0),d);}
  if(/did not choose/.test(q.prompt))return lowest(rows.filter(r=>!named.includes(r)).reduce((s,r)=>s+r.n,0),d);
  return lowest(named.reduce((s,r)=>s+r.n,0),d);
 },
};
void nums;
export default checks;
