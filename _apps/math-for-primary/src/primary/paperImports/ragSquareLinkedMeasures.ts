import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original wording and numbers. Three ways to recover a square's side, then find a perimeter or an area.
 * Every given is stated in words, so no picture is needed. */
export const RAG_PATTERN={
 id:'p5-square-measures-linked-shapes',
 level:5,
 title:'Square measurements from linked shapes',
 objective:'Recover the side of a square from its area, an equal-perimeter rectangle or an adjacent rectangle, then find a perimeter or an area.',
 skillIds:['P3.S.AREA.03','P3.S.AREA.02','P4.S.AREA.01','P5.S.AREA.03'],
 canonicalPatternId:'p5-square-measures-from-linked-shapes',
} as const;

const steps=(s:{text:string;equation?:string}[])=>s;

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-square-linked-measures:${seed}:${index}`));
 const variant=(Math.abs(Math.floor(seed))+index)%3;
 const key=`rag-p5-square-linked-measures:${seed}:${index}`;
 const finish=(q:Omit<Question,'key'|'explanation'>&{workedSteps:{text:string;equation?:string}[]}):Question=>({key,...q,explanation:q.workedSteps.map(s=>[s.text,s.equation].filter(Boolean).join(' ')).join(' ')});
 if(variant===0){
  const side=r.pick([3,4,5,6,7,8,10,11,12,13,14,15]),area=side*side,perimeter=4*side,thing=r.pick(['tile','card','sticker','mat']);
  return finish({
   prompt:'What is the perimeter of the square?',
   context:[`A square ${thing} has an area of ${area} cm².`],
   answer:String(perimeter),unit:'cm',
   hint:'Find the side length first. Which number multiplied by itself gives the area?',
   workedSteps:steps([
    {text:'The area of a square is side × side. Find the side.',equation:`${side} × ${side} = ${area}, so the side is ${side} cm`},
    {text:'A square has four equal sides.',equation:`4 × ${side} = ${perimeter} cm`},
   ]),
  });
 }
 if(variant===1){
  const width=r.int(6,18);let k=r.int(1,8);if(width===16&&k===2)k=3;
  const length=width+2*k,side=width+k,perimeter=2*(length+width);
  return finish({
   prompt:'What is the area of Square A?',
   context:['Square A and Rectangle B have the same perimeter.',`Rectangle B is ${length} cm long and ${width} cm wide.`],
   answer:String(side*side),unit:'cm²',
   hint:'Find the perimeter of the rectangle. A square has four equal sides, so share that perimeter into four equal parts.',
   workedSteps:steps([
    {text:'Find the perimeter of Rectangle B.',equation:`2 × (${length} + ${width}) = ${perimeter} cm`},
    {text:'Square A has the same perimeter and four equal sides.',equation:`${perimeter} ÷ 4 = ${side} cm`},
    {text:'Find the area of the square.',equation:`${side} × ${side} = ${side*side} cm²`},
   ]),
  });
 }
 const side=r.int(3,14);let other=r.int(3,15);while(other===side)other=r.int(3,15);
 if(side===7&&other===10)other=11;
 const area=side*other;
 return finish({
  prompt:'What is the area of the square?',
  context:['A square and a rectangle are joined side by side to make a longer rectangle. They share one whole side.',`The rectangle has an area of ${area} cm². Its side that is not shared with the square is ${other} cm long.`],
  answer:String(side*side),unit:'cm²',
  hint:'The shared side is a side of the square and also a side of the rectangle. Use the rectangle first.',
  workedSteps:steps([
   {text:'The rectangle has area = shared side × the other side. Find the shared side.',equation:`${area} ÷ ${other} = ${side} cm`},
   {text:'The shared side is also the side of the square.',equation:`${side} × ${side} = ${side*side} cm²`},
  ]),
 });
}
