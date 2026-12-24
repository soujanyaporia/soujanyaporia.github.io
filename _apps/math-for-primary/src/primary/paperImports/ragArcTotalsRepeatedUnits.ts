import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';

export const RAG_PATTERN={id:'p6-arc-totals-repeated-units',level:6,title:'Arc totals and repeated circular units',objective:'Add semicircle, quarter-circle and full-circle wire lengths, including repeated parts and joining pieces',skillIds:['P6.S.CIRCLE.02','P6.S.CIRCLE.03'],canonicalPatternId:'p6-arc-totals-repeated-circular-units'};

type Mark=
 |{kind:'line';x1:number;y1:number;x2:number;y2:number}
 |{kind:'text';x:number;y:number;text:string}
 |{kind:'path';d:string;fill?:string}
 |{kind:'circle';cx:number;cy:number;r:number;fill?:string};
const fig=(label:string,marks:Mark[])=>({type:'batch11-upper',label,marks}) as unknown as Picture;
const fmt=(n:number)=>Number(n.toFixed(2)).toString();

const build=(key:string,context:string[],prompt:string,answer:number,hint:string,steps:string[],picture?:Picture):Question=>({
 key,context,prompt,answer:fmt(answer),unit:'cm',hint,
 explanation:steps.join(' '),
 workedSteps:steps.map(text=>({text})),
 ...(picture?{picture}:{}),
});

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p6-arc-totals:${seed}:${index}`));
 const key=`rag-p6-arc-totals:${seed}:${index}`;
 const variant=(((Math.floor(seed)+index)%4)+4)%4;

 if(variant===0){
  // Two rows of big circles with small circles inside one big circle; line length given.
  const n=r.pick([3,4]),m=r.pick([2,3]),D=r.pick([14,21,28]),L=n*D;
  const total=22*(D/7)*(2*n+2);
  const marks:Mark[]=[];
  for(const cy of [50,140]){
   for(let i=0;i<n;i++)marks.push({kind:'circle',cx:60+60*i,cy,r:30,fill:'white'});
   for(let j=0;j<m;j++)marks.push({kind:'circle',cx:120-30+(2*j+1)*30/m,cy,r:30/m,fill:'white'});
   marks.push({kind:'line',x1:30,y1:cy,x2:30+60*n,y2:cy});
   marks.push({kind:'text',x:30+30*n-18,y:cy-34,text:`${L} cm`});
  }
  return build(key,[
   `Farah bends wire into two rows of circles. Each row has ${n} identical big circles that touch in a straight line, so the diameters of its big circles lie along one straight line ${L} cm long.`,
   `In each row, ${m} identical small circles sit side by side inside one of the big circles, and together their diameters equal that big circle's diameter. Use π = 22/7.`,
  ],'What is the total length of wire used for all the circles in both rows?',total,
  'Find one big diameter first. Then remember that circumference = π × diameter, so add up every diameter.',
  [`One big diameter is ${L} ÷ ${n} = ${D} cm.`,
   `In each row, the small diameters add up to one big diameter, ${D} cm.`,
   `Total wire = 22/7 × (2 × ${n} × ${D} + 2 × ${D}) = ${total} cm.`],
  fig(`Two rows, each with ${n} big touching circles on a ${L} cm line; ${m} small circles fit inside one big circle in each row.`,marks));
 }

 if(variant===1){
  // Two identical arches joined by a straight piece.
  const R=r.int(9,16),t=r.int(3,5),j=r.int(6,14),W=2*R,rr=R-t;
  const arch=3.14*(R+rr)+2*t,total=2*arch+j;
  const s=5,Rp=R*s,tp=t*s,rp=rr*s,x0=60,y0=130;
  const d=`M ${x0} ${y0} A ${Rp} ${Rp} 0 0 1 ${x0+2*Rp} ${y0} L ${x0+2*Rp-tp} ${y0} A ${rp} ${rp} 0 0 0 ${x0+tp} ${y0} Z`;
  return build(key,[
   `Kai makes two identical arches from wire and joins them with one straight piece of wire ${j} cm long.`,
   `Each arch has an outer semicircle that is ${W} cm wide and an inner semicircle with the same centre. The wire band between them is ${t} cm wide, so the two straight pieces at the feet of each arch are each ${t} cm long. Use π = 3.14.`,
  ],'What is the total length of wire used?',total,
  'Find the outer and inner radii. A semicircle is half a circumference. Do not forget the two straight feet and the joining piece.',
  [`Outer radius = ${W} ÷ 2 = ${R} cm, so inner radius = ${R} − ${t} = ${rr} cm.`,
   `One arch: 3.14 × ${R} + 3.14 × ${rr} + 2 × ${t} = ${fmt(arch)} cm.`,
   `Two arches and the join: 2 × ${fmt(arch)} + ${j} = ${fmt(total)} cm.`],
  fig(`One arch: outer semicircle ${W} cm wide, wire band ${t} cm wide. Two such arches are joined by a ${j} cm straight wire.`,[
   {kind:'path',d,fill:'#dcefe6'},
   {kind:'text',x:x0+Rp-20,y:y0+36,text:`${W} cm`},
   {kind:'text',x:x0+2*Rp-tp-4,y:y0+18,text:`${t} cm`},
   {kind:'text',x:20,y:20,text:'One arch shown'},
  ]));
 }

 if(variant===2){
  // Counts of semicircles and quarter-circles of a common radius.
  const a=r.int(2,4),b=r.int(2,4),pi=r.pick([{text:'3.14',value:3.14},{text:'22/7',value:22/7}]);
  const rad=pi.text==='22/7'?r.pick([7,14,21]):r.int(3,15);
  const semi=pi.value*rad,quarter=pi.value*rad/2,total=a*semi+b*quarter;
  return build(key,[
   `A wire is bent into a curved shape made of ${a} semicircles and ${b} quarter-circles joined end to end. Every arc has radius ${rad} cm.`,
   `No straight pieces are used. Use π = ${pi.text}.`,
  ],'What is the total length of the wire?',total,
  'A semicircle is half of 2 × π × radius. A quarter-circle is a quarter of it.',
  [`One semicircle: ½ × 2 × ${pi.text} × ${rad} = ${fmt(semi)} cm.`,
   `One quarter-circle: ¼ × 2 × ${pi.text} × ${rad} = ${fmt(quarter)} cm.`,
   `Total = ${a} × ${fmt(semi)} + ${b} × ${fmt(quarter)} = ${fmt(total)} cm.`]);
 }

 // Hoop cut into 4 equal arcs and rearranged into a star outline.
 const pi=r.pick([{text:'3.14',value:3.14},{text:'22/7',value:22/7}]);
 const rad=pi.text==='22/7'?r.pick([7,14,21]):r.int(4,20);
 const useDiameter=r.chance(0.5),total=pi.value*2*rad;
 const c=[160,100] as const;
 const star=`M 160 20 A 80 80 0 0 0 240 100 A 80 80 0 0 0 160 180 A 80 80 0 0 0 80 100 A 80 80 0 0 0 160 20 Z`;
 return build(key,[
  `A circular wire hoop has ${useDiameter?`diameter ${2*rad}`:`radius ${rad}`} cm.`,
  `The hoop is cut into 4 equal arcs. All 4 arcs are joined end to end, with no overlap, to make the outline of a four-pointed star. Use π = ${pi.text}.`,
 ],'What is the perimeter of the star?',total,
 'The star outline uses every piece of the hoop exactly once.',
 [`The outline uses all 4 arcs, so its perimeter equals the circumference of the hoop.`,
  `Circumference = ${pi.text} × ${2*rad} = ${fmt(total)} cm.`],
 fig('A four-pointed star whose four sides are curved inwards, made from four equal arcs.',[
  {kind:'path',d:star,fill:'#dcefe6'},
  {kind:'text',x:c[0]-30,y:c[1]+4,text:'star'},
 ]));
}
