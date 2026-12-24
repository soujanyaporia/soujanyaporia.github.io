import {define,type Pattern} from './define';
import {figure,rect,table,type Pt} from './figure';
import {num,plain} from '../core/kit';

/** Circles and shared parts. These also show how a library file is written. */
const PATTERNS:Pattern[]=[
 {id:'p6-quarter-circle-corners',family:'area-perimeter:starter',from:[],title:'Square with quarter circles cut out',objective:'Subtract quarter circles from a square to find the shaded area.',skillIds:['P6.S.CIRCLE.03'],
  make:m=>{
   const r=m.r.int(2,20),side=2*r,v=m.variant(2),n=v?2:4,square=side*side,cut=3.14*r*r*n/4;
   const corners:[Pt,number][]=[[[0,0],0],[[side,side],180],[[side,0],90],[[0,side],270]];
   return m.ask({ask:'Find the area of the shaded part. Take π = 3.14.',answer:square-cut,unit:'cm²',
    context:[`The figure is a square of side ${side} cm. ${v?'Two':'Four'} identical quarter circles, each of radius ${r} cm, are left unshaded.`],
    picture:figure(`A square of side ${side} cm with ${n} unshaded quarter circles of radius ${r} cm at its corners. The rest is shaded.`,[
     {k:'poly',p:rect(0,0,side,side),fill:'shade'},...corners.slice(0,n).map(([c,from])=>({k:'sector' as const,c,r,from,to:from+90,fill:'paper' as const})),
     {k:'side',a:[0,0],b:[side,0],t:`${side} cm`,flip:true,bar:true}]),
    clue:'The shaded part is what is left of the square after the unshaded pieces are taken away.',start:`Join the ${n} quarter circles. Together they make ${v?'half a circle':'one whole circle'} of radius ${r} cm.`,
    steps:[['Find the area of the square.',`${side} × ${side} = ${num(square)} cm²`],[v?'Two quarter circles make half a circle.':'Four quarter circles make one whole circle.',`${v?'1/2 × ':''}3.14 × ${r} × ${r} = ${plain(cut)} cm²`],['Take the unshaded area away from the square.',`${num(square)} − ${plain(cut)} = ${plain(square-cut)} cm²`]],
    slips:[{value:cut,slip:'the unshaded area was given',say:'That is the unshaded area. Take it away from the square.'},{value:square-3.14*r*r/4,slip:'only one quarter circle was taken away',say:`That takes away one quarter circle. There are ${n}.`}]});
  }},
 {id:'p6-ratio-table-missing',family:'ratio:starter',from:[],title:'Complete a ratio table',objective:'Use the multiplier between two rows to find a missing quantity.',skillIds:['P6.S.RATIO.02'],
  make:m=>{
   const [a,b]=m.r.pick([[2,3],[3,5],[4,7],[5,8]]),k=m.r.int(3,9),j=m.r.pick([10,11,12]);
   return m.pair({ask:'(a) How many cups of oats are in Batch A? (b) How many cups of milk are in Batch B?',context:['A baker always mixes oats and milk in the same ratio.'],
    picture:table('Oats and milk used',['','Recipe','Batch A','Batch B'],[['Oats (cups)',a,'(a)',a*j],['Milk (cups)',b,b*k,'(b)']]),
    clue:'Both amounts in a batch are multiplied by the same number.',start:`Compare the milk in the recipe with the milk in Batch A: ${b} and ${b*k}.`,
    steps:[['Find the multiplier for Batch A.',`${b*k} ÷ ${b} = ${k}`],['(a) Multiply the oats by it.',`${a} × ${k} = ${a*k}`],['Find the multiplier for Batch B.',`${a*j} ÷ ${a} = ${j}`],['(b) Multiply the milk by it.',`${b} × ${j} = ${b*j}`]]},[a*k,b*j],['(a) Oats (cups)','(b) Milk (cups)']);
  }},
];
export default define(6,PATTERNS);
