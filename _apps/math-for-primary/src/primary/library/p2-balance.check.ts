import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[];r?:number};
type Tab={rows:string[][];head:string[]};
const tab=(q:Seen)=>q.picture as unknown as Tab;
const marks=(s:string)=>s.split(' ').filter(Boolean).length;
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('not exactly one: '+list.join(' | '));return list[0];};
const words=(q:Seen)=>(q.context??[]).join(' ');
/** Squares or coins in a drawing. */
const polys=(q:Seen,w:number)=>items(q).filter(i=>i.k==='poly'&&Math.abs(i.p![1][0]-i.p![0][0]-w)<1e-9);

const checks:Record<string,Check>={
 'p2-mass-cubes':q=>{const n=polys(q,1.2).length;return /cubes heavier/.test(q.prompt)?n-nums(words(q))[0]:n;},
 'p2-heavier-lighter':q=>{
  if(q.picture!.type==='figure'){const boxes=items(q).filter(i=>i.k==='text').sort((a,b)=>a.at![1]-b.at![1]);if(boxes[0].at![1]===boxes[1].at![1])throw Error('level');return boxes[/heavier/.test(q.prompt)?0:1].t!;}
  const s=Object.fromEntries(tab(q).rows.map(r=>[r[0].toLowerCase(),marks(r[1])]));
  return only(q.choices!.filter(c=>{const l=c.split(', ').map(n=>s[n]);return l.every((n,i)=>!i||n>l[i-1]);}));},
};
export default checks;
