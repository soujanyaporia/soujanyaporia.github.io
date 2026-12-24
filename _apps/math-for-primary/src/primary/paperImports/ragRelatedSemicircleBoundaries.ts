import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';
import type {Batch11UpperMark,Batch11UpperPicture} from './batch11UpperPicture';

export const RAG_PATTERN={
 id:'p6-related-semicircle-boundaries',
 level:6,
 title:'Perimeter of figures made from related semicircles',
 objective:'Find the diameters or radii of related semicircles from the arrangement, then add the exposed arcs and straight edges.',
 skillIds:['P6.S.CIRCLE.02','P6.S.CIRCLE.03'],
 canonicalPatternId:'p6-related-semicircle-boundary-perimeter',
};

type PiKind='3.14'|'22/7';
const line=(x1:number,y1:number,x2:number,y2:number):Batch11UpperMark=>({kind:'line',x1,y1,x2,y2});
const text=(x:number,y:number,text:string):Batch11UpperMark=>({kind:'text',x,y,text});
const path=(d:string,fill?:string):Batch11UpperMark=>({kind:'path',d,fill});
const fig=(label:string,marks:Batch11UpperMark[])=>({type:'batch11-upper',label,marks} satisfies Batch11UpperPicture) as unknown as Picture;
const fmt=(n:number)=>String(Number(n.toFixed(2)));
/** Value of pi times x; with 22/7 the chosen sizes always give an exact result. */
const times=(pi:PiKind,x:number)=>pi==='3.14'?Number((x*3.14).toFixed(2)):Math.round(x*22/7*1e6)/1e6;
const FILL='#dcefe6';

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=((((Math.trunc(seed)%4)+4)%4)+index)%4;
 const pi:PiKind=r.chance(.5)?'3.14':'22/7';
 const piText=`Take π = ${pi}.`;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const finish=(context:string[],hint:string,steps:string[],answer:number,picture:Picture):Question=>({key,context,prompt:'Find the perimeter of the whole figure.',answer:fmt(answer),unit:'cm',hint,workedSteps:steps.map(t=>({text:t})),explanation:steps.join(' '),picture});

 if(variant===0){
  const R=pi==='3.14'?r.pick([4,6,8,10,12,14,16,18,20]):r.pick([14,28,42]);
  const big=times(pi,R),small=times(pi,R/2),ans=Number((big+small+R).toFixed(2));
  return finish([
   `A figure is made from a large semicircle and a small semicircle. The large semicircle has centre O and diameter AB, and its radius is ${R} cm.`,
   `The small semicircle has diameter OB. It is drawn on the opposite side of AB from the large semicircle. ${piText}`
  ],'The line OB is inside the figure. Only the two curved edges and the straight edge AO are on the outside.',[
   `The large arc is a semicircle of radius ${R} cm: ${pi} × ${R} = ${fmt(big)} cm.`,
   `The small semicircle has diameter ${R} cm, so its radius is ${fmt(R/2)} cm. Its arc is ${pi} × ${fmt(R/2)} = ${fmt(small)} cm.`,
   `The straight edge AO is a radius of the large semicircle: ${R} cm.`,
   `Perimeter = ${fmt(big)} + ${fmt(small)} + ${R} = ${fmt(ans)} cm.`
  ],ans,fig(`A large semicircle with centre O and diameter AB, radius ${R} cm, and a small semicircle on diameter OB drawn on the other side of AB.`,[
   path('M 80 100 A 80 80 0 0 0 240 100 A 40 40 0 0 0 160 100 Z',FILL),line(160,100,240,100),
   text(62,106,'A'),text(152,118,'O'),text(244,106,'B'),text(104,92,`${R} cm`)
  ]));
 }

 if(variant===1){
  const d=pi==='3.14'?r.int(4,20):r.pick([7,14,21,28]);
  const arc=times(pi,d/2),ans=Number((2*arc+2*d).toFixed(2));
  return finish([
   `A heart-shaped figure is made from a square and two semicircles. Each semicircle is drawn outside the square, on one of two sides that meet at a corner.`,
   `Each semicircle has a diameter of ${d} cm, equal to the side of the square. ${piText}`
  ],'Two sides of the square are covered by the semicircles. Count the sides that are still on the outside.',[
   `Each semicircle has radius ${fmt(d/2)} cm, so one arc is ${pi} × ${fmt(d/2)} = ${fmt(arc)} cm.`,
   `Two arcs: 2 × ${fmt(arc)} = ${fmt(2*arc)} cm.`,
   `The other two sides of the square are on the outside: 2 × ${d} = ${2*d} cm.`,
   `Perimeter = ${fmt(2*arc)} + ${2*d} = ${fmt(ans)} cm.`
  ],ans,fig(`A heart-shaped figure: a square with a semicircle on each of two adjacent upper sides. Each semicircle has diameter ${d} cm.`,[
   path('M 100 130 A 42.43 42.43 0 0 1 160 70 A 42.43 42.43 0 0 1 220 130 L 160 190 Z',FILL),line(100,130,160,70),line(160,70,220,130),
   text(40,72,`${d} cm`),text(224,72,`${d} cm`)
  ]));
 }

 if(variant===2){
  const R=pi==='3.14'?r.int(3,20):r.pick([7,14,21,28]);
  const useTotal=r.chance(.5);
  const big=times(pi,R),small=times(pi,R/2),ans=Number((big+2*small).toFixed(2));
  const given=useTotal?`The length AB is ${2*R} cm.`:`The radius of the large semicircle is ${R} cm.`;
  return finish([
   `A figure is made from one large semicircle and two identical smaller semicircles. AB is the diameter of the large semicircle and O is its centre.`,
   `The two smaller semicircles have diameters AO and OB, and they are drawn on the opposite side of AB from the large semicircle. ${given.replace('The length AB is','AB =')} ${piText}`
  ].map(s=>s.replace('AB = '+2*R+' cm.','AB = '+2*R+' cm.')),'Each small diameter is half of AB. The line AB is inside the figure, so no straight edge is on the outside.',[
   ...(useTotal?[`AB = ${2*R} cm, so the large radius is ${2*R} ÷ 2 = ${R} cm.`]:[]),
   `The large arc is ${pi} × ${R} = ${fmt(big)} cm.`,
   `Each small diameter is ${R} cm, so each small radius is ${fmt(R/2)} cm. One small arc is ${pi} × ${fmt(R/2)} = ${fmt(small)} cm.`,
   `Perimeter = ${fmt(big)} + 2 × ${fmt(small)} = ${fmt(ans)} cm.`
  ],ans,fig(`A large semicircle on diameter AB with centre O, and two identical smaller semicircles below on AO and OB. ${useTotal?`AB = ${2*R} cm.`:`The large radius is ${R} cm.`}`,[
   path('M 60 100 A 100 100 0 0 1 260 100 A 50 50 0 0 1 160 100 A 50 50 0 0 1 60 100 Z',FILL),line(60,100,260,100),
   text(42,106,'A'),text(165,92,'O'),text(264,106,'B'),
   useTotal?text(80,92,`AB = ${2*R} cm`):text(195,92,`${R} cm`)
  ]));
 }

 const n=r.int(3,6),d=pi==='3.14'?r.pick([2,3,4,5,6,8,10]):r.pick([7,14]),L=n*d;
 const arc=times(pi,d/2),arcs=Number((n*arc).toFixed(2)),ans=Number((arcs+L).toFixed(2));
 const step=240/n;
 let dpath='M 40 130';
 for(let i=0;i<n;i++)dpath+=` A ${step/2} ${step/2} 0 0 1 ${40+step*(i+1)} 130`;
 dpath+=' Z';
 return finish([
  `${n} identical semicircles are drawn side by side on one side of a straight line AB. Their diameters lie on AB and fill it exactly.`,
  `The line AB is ${L} cm long. The figure is the region between the arcs and AB. ${piText}`
 ],'Share the length of AB equally to find one diameter. The line AB is part of the outside edge of the figure.',[
  `One diameter is ${L} ÷ ${n} = ${d} cm, so one radius is ${fmt(d/2)} cm.`,
  `One arc is ${pi} × ${fmt(d/2)} = ${fmt(arc)} cm. The ${n} arcs total ${n} × ${fmt(arc)} = ${fmt(arcs)} cm.`,
  `The straight edge AB is ${L} cm.`,
  `Perimeter = ${fmt(arcs)} + ${L} = ${fmt(ans)} cm.`
 ],ans,fig(`${n} equal semicircles side by side on a line AB of length ${L} cm.`,[
  path(dpath,FILL),text(24,136,'A'),text(284,136,'B'),text(140,152,`${L} cm`)
 ]));
}
