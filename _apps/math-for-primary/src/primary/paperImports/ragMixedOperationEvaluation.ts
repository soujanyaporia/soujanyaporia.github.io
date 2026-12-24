import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={id:'rag-p5-mixed-operation-evaluation',level:5,title:'Evaluate a mixed-operation expression',objective:'Use the order of operations and brackets to find the value of an expression with addition, subtraction, multiplication and division, working left to right at the same level.',skillIds:['P5.S.WN.03'],canonicalPatternId:'p5-evaluate-mixed-operation-expressions'};

const VARIANTS=4;

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((Math.trunc(seed)+index)%VARIANTS)+VARIANTS)%VARIANTS;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const make=(expression:string,answer:number,hint:string,workedSteps:{text:string;equation?:string}[]):Question=>({
  key,
  prompt:'Find the value of the expression. Follow the order of operations.',
  display:expression,
  answer:String(answer),
  hint,
  workedSteps,
  explanation:workedSteps.map(s=>[s.text,s.equation].filter(Boolean).join(' ')).join(' ')
 });

 if(variant===0){
  // Division and multiplication have the same rank, so the left operation is done first.
  const b=r.int(2,9),m=r.int(4,25),c=r.int(3,9),a=b*m,answer=m*c;
  return make(`${a} ÷ ${b} × ${c}`,answer,'Division and multiplication come at the same level. Work from left to right.',[
   {text:'The division is on the left, so do it first.',equation:`${a} ÷ ${b} = ${m}`},
   {text:'Now multiply the result.',equation:`${m} × ${c} = ${answer}`}
  ]);
 }
 if(variant===1){
  const c=r.int(2,4),d=r.int(2,4),p=c*d,b=r.int(2,9),m=r.int(p+1,p+15),a=b*m,answer=m-p;
  return make(`${a} ÷ ${b} − ${c} × ${d}`,answer,'Do the division and the multiplication before the subtraction.',[
   {text:'Divide first.',equation:`${a} ÷ ${b} = ${m}`},
   {text:'Multiply before subtracting.',equation:`${c} × ${d} = ${p}`},
   {text:'Subtract the two results.',equation:`${m} − ${p} = ${answer}`}
  ]);
 }
 if(variant===2){
  const b=r.int(2,9),c=r.int(2,9),p=b*c,a=p+r.int(5,40),e=r.int(2,9),q=r.int(3,15),d=e*q,s=a-p,answer=s+q;
  return make(`${a} − ${b} × ${c} + ${d} ÷ ${e}`,answer,'Multiply and divide first. Then add and subtract from left to right.',[
   {text:'Multiply first.',equation:`${b} × ${c} = ${p}`},
   {text:'Divide next.',equation:`${d} ÷ ${e} = ${q}`},
   {text:'Now subtract, because it comes before the addition.',equation:`${a} − ${p} = ${s}`},
   {text:'Finally add.',equation:`${s} + ${q} = ${answer}`}
  ]);
 }
 const b=r.int(2,9),c=r.int(2,9),m=r.int(3,15),prod=b*c,a=prod*m,d=r.int(5,40),answer=m+d;
 return make(`${a} ÷ (${b} × ${c}) + ${d}`,answer,'Brackets first. Then divide, and add last.',[
  {text:'Work out the brackets first.',equation:`${b} × ${c} = ${prod}`},
  {text:'Divide by the bracket value.',equation:`${a} ÷ ${prod} = ${m}`},
  {text:'Add last.',equation:`${m} + ${d} = ${answer}`}
 ]);
}
