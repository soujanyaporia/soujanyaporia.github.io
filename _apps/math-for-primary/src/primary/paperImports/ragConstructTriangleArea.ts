import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'construct-triangle-target-area',
 level:5,
 title:'Locate the third corner of a triangle with a given area',
 objective:'Use base, perpendicular height and area = base × height ÷ 2 to locate the missing corner of an isosceles or right-angled triangle on a square grid',
 skillIds:['P5.S.AREA.01','P5.S.AREA.02','P5.S.SHAPE.01'],
 canonicalPatternId:'p5-construct-triangle-target-area',
};

type Step={text:string;equation:string};
const COLUMNS=20,ROWS=14;
const fmt=(n:number)=>String(Number(n.toFixed(4)));
const pair=(x:number,y:number)=>`(${x}, ${y})`;
const GRID=`Grid points are written (across, up). Each small square is 1 cm wide and 1 cm high. The grid is ${COLUMNS} squares across and ${ROWS} squares up.`;
const ASK='Give the across number, then the up number.';

function finish(key:string,context:string[],prompt:string,x:number,y:number,hint:string,steps:Step[]):Question{
 return {
  key,context,
  prompt:`${prompt} ${ASK}`,
  answer:JSON.stringify([String(x),String(y)]),
  structuredResponse:{kind:'number-pair',firstLabel:'Across',secondLabel:'Up'},
  hint,
  explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' '),
  workedSteps:steps,
 };
}

export function makeRagQuestion(seed:number,index=0):Question{
 const variant=(Math.abs(Math.trunc(seed))+Math.max(0,Math.trunc(index)))%3;
 const r=new Rng(hashString(`rag-construct-triangle-area:${seed}:${index}`));
 const key=`rag-construct-triangle-area:${variant}:${seed}:${index}`;

 if(variant===0){
  const b=2*r.int(2,5),h=r.int(2,6),area=b*h/2;
  const px=r.int(1,COLUMNS-b-1),py=r.int(1,ROWS-h-1),qx=px+b,x=px+b/2,y=py+h;
  return finish(key,
   [GRID,`Points P${pair(px,py)} and Q${pair(qx,py)} lie on one horizontal grid line.`,`Triangle PQR is isosceles with PR = QR. Its area is ${area} cm². R is above line PQ.`],
   'Which grid point is R?',x,y,
   'Base × height ÷ 2 is the area, so base × height is double the area. The top corner of an isosceles triangle is above the middle of its base.',
   [
    {text:'Find the length of the base PQ.',equation:`${qx} − ${px} = ${b} cm`},
    {text:'Base × height is double the area, so find the height.',equation:`height = 2 × ${area} ÷ ${b} = ${h} cm`},
    {text:'R is above the middle of PQ, so count half the base across and the height up.',equation:`across = ${px} + ${b} ÷ 2 = ${x}; up = ${py} + ${h} = ${y}`},
   ]);
 }

 if(variant===1){
  const b=r.int(3,9),h=r.int(2,7),bx=r.int(1,COLUMNS-b-1),by=r.int(1,ROWS-h-1),cx=bx+b,ax=r.int(bx+1,cx-1);
  const atB=r.chance(0.5),corner=atB?'B':'C',vx=atB?bx:cx,area=b*h/2;
  return finish(key,
   [GRID,`A is ${pair(ax,by+h)}, B is ${pair(bx,by)} and C is ${pair(cx,by)}.`,`Triangle BCX has a right angle at ${corner}. Its area equals the area of triangle ABC. X is above line BC.`],
   'Which grid point is X?',vx,by+h,
   'Find the area of triangle ABC first. In the new right-angled triangle, one side along BC is the base and the other side at the right angle is the height.',
   [
    {text:'Triangle ABC has base BC. Find the base and the height of A above BC.',equation:`BC = ${cx} − ${bx} = ${b} cm; height = ${by+h} − ${by} = ${h} cm`},
    {text:'Find the area of triangle ABC.',equation:`${b} × ${h} ÷ 2 = ${fmt(area)} cm²`},
    {text:`The right angle is at ${corner}, so ${corner}X stands straight up from BC and is the height. Use the same base BC.`,equation:`height = 2 × ${fmt(area)} ÷ ${b} = ${h} cm`},
    {text:`Count up ${h} squares from ${corner}.`,equation:`X = ${pair(vx,by+h)}`},
   ]);
 }

 const len=2*r.int(2,4),h=r.int(2,4),k=r.int(2,3);
 const bx=r.int(h+1,COLUMNS-1-k*h),bot=r.int(1,ROWS-len-1),top=bot+len,mid=bot+len/2;
 const areaOne=len*h/2,x=bx+k*h;
 return finish(key,
  [GRID,`B is ${pair(bx,top)}, C is ${pair(bx,bot)} and A is ${pair(bx-h,mid)}. Triangle ABC is isosceles with AB = AC.`,`Triangle BCD is isosceles with DB = DC. Its area is ${k} times the area of triangle ABC. D is on the opposite side of line BC from A.`],
  'Which grid point is D?',x,mid,
  'BC is the base of both triangles. Find the area of triangle ABC, multiply it, then find the new height. D is level with the middle of BC.',
  [
   {text:'BC is a vertical line. Find its length and the distance from A to BC.',equation:`BC = ${top} − ${bot} = ${len} cm; distance = ${bx} − ${bx-h} = ${h} cm`},
   {text:'Find the area of triangle ABC.',equation:`${len} × ${h} ÷ 2 = ${fmt(areaOne)} cm²`},
   {text:`Triangle BCD has ${k} times this area and the same base BC, so its height is ${k} times as long.`,equation:`height = ${k} × ${h} = ${k*h} cm`},
   {text:'D is level with the middle of BC and on the right of BC.',equation:`across = ${bx} + ${k*h} = ${x}; up = ${bot} + ${len} ÷ 2 = ${mid}`},
  ]);
}
