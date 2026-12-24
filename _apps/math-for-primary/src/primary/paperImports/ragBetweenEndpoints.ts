import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p1-count-between-endpoints',
 level:1,
 title:'Count items strictly between two endpoints',
 objective:'Count the numbers or positions that lie between two given endpoints, without counting either endpoint.',
 skillIds:['P1.S.WN.01','P1.S.WN.06','P1.S.AS.02'],
 canonicalPatternId:'p1-count-between-endpoints',
};

const ordinal=(n:number)=>`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`;
const names=['Mei','Ravi','Hana','Ben','Aisha','Chen'];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=r.int(0,3);
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 if(variant===0||variant===1){
  const gap=r.int(3,9);
  const a=variant===0?r.int(1,20-gap):r.int(20,99-gap),b=a+gap,answer=gap-1;
  return {
   key,
   prompt:`How many whole numbers are between ${a} and ${b}?`,
   context:[`Do not count ${a} or ${b}.`],
   answer:String(answer),
   hint:`Start with the numbers after ${a} and stop before ${b}.`,
   explanation:`${b} − ${a} = ${gap}, and taking away 1 leaves ${answer}. The numbers between are ${Array.from({length:answer},(_,i)=>a+1+i).join(', ')}.`,
   workedSteps:[
    {text:'Find how far apart the two numbers are.',equation:`${b} − ${a} = ${gap}`},
    {text:'Neither end number is counted, so take away 1.',equation:`${gap} − 1 = ${answer}`},
   ],
  };
 }
 if(variant===2){
  const n=r.int(7,10),p=r.int(1,n-2),q=r.int(p+2,n),answer=q-p-1;
  return {
   key,
   prompt:`There are ${n} cupcakes in a row. Counting from the left, how many cupcakes are between the ${ordinal(p)} cupcake and the ${ordinal(q)} cupcake?`,
   context:['Do not count the two named cupcakes.'],
   answer:String(answer),
   unit:'cupcakes',
   picture:{type:'pattern',items:Array.from({length:n},()=>'🧁')},
   hint:`Touch the ${ordinal(p)} cupcake, then count only the cupcakes before the ${ordinal(q)} one.`,
   explanation:`${q} − ${p} = ${q-p}, and taking away 1 leaves ${answer} cupcakes between them.`,
   workedSteps:[
    {text:'Find how many places apart the two cupcakes are.',equation:`${q} − ${p} = ${q-p}`},
    {text:'The two named cupcakes are not counted, so take away 1.',equation:`${q-p} − 1 = ${answer}`},
   ],
  };
 }
 const p=r.int(1,8),q=r.int(p+2,10),answer=q-p-1,first=r.int(0,names.length-1),second=(first+r.int(1,names.length-1))%names.length;
 const A=names[first],B=names[second];
 return {
  key,
  prompt:`Children line up. Counting from the front, ${A} is ${ordinal(p)} and ${B} is ${ordinal(q)}. How many children stand between ${A} and ${B}?`,
  answer:String(answer),
  unit:'children',
  hint:`${A} and ${B} are not counted. Count the places after ${ordinal(p)} and before ${ordinal(q)}.`,
  explanation:`${q} − ${p} = ${q-p}, and taking away 1 leaves ${answer} children between ${A} and ${B}.`,
  workedSteps:[
   {text:'Find how many places apart the two children are.',equation:`${q} − ${p} = ${q-p}`},
   {text:'Neither named child is counted, so take away 1.',equation:`${q-p} − 1 = ${answer}`},
  ],
 };
}
