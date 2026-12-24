import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const labels=(q:Seen)=>new Map(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at] as [string,Pt]]:[]));
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const checks:Record<string,Check>={
 'p4-draw-angle-pick-dot':q=>{
  const L=labels(q),B=L.get('B')!,A=L.get('A')!,want=nums(q.prompt)[0];
  return only(['P','Q','R','S'].filter(n=>Math.abs(angleOf(B,A,L.get(n)!)-want)<1e-6));
 },
 'p4-observer-turn-grid':q=>{
  const L=labels(q),t=q.context!.join(' '),[,f,deg,way,c]=t.match(/facing ([A-F])\. After turning (\d+)° (\w+), \w+ is facing ([A-F])/)!;
  const bearing=(a:Pt,b:Pt)=>(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+720)%360,sign=way==='clockwise'?-1:1;
  return only([...L.keys()].filter(x=>{if(x===f||x===c)return false;const a=bearing(L.get(x)!,L.get(f)!),b=bearing(L.get(x)!,L.get(c)!);const gap=((b-a-sign*Number(deg))%360+720)%360;return gap<1e-6||gap>360-1e-6;}));
 },
 'p4-angles-total-difference':q=>{
  const text=q.context!.join(' '),d=nums(text.replace(/∠[A-Z]+/g,''))[0],asked=q.prompt.match(/∠([A-Z]{3})/)![1];
  const total=/straight line/.test(text)?180:/right angle/.test(text)?90:NaN;
  if(!total)throw Error('no total');
  const [x]=[...text.matchAll(/∠([A-Z]{3})/g)].map(m=>m[1]),more=/more than/.test(text);
  // x is the one the sentence is about; try every whole-degree size for it
  const fits:number[]=[];
  for(let a=1;a<total;a++){const b=total-a;if((more?a-b:b-a)===d)fits.push(a);}
  const xv=only(fits),yv=total-xv;
  return asked===x?xv:yv;
 },
};
export default checks;
