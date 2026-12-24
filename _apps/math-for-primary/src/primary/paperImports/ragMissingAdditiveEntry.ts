import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original generator: recover a missing number, or one hidden digit, in an addition or subtraction relation. */
export const RAG_PATTERN={
 id:'p3-missing-entry-additive-equation',
 level:3,
 title:'Missing entry in an additive equation',
 objective:'Use inverse addition and subtraction to find a missing number, or one hidden digit, in a four-digit relation.',
 skillIds:['P3.S.AS.01'],
 canonicalPatternId:'p3-missing-entry-additive-equation',
};

const placeNames=['hundreds','tens','ones'];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 if(r.int(0,1)===0){
  // Box in an incomplete relation: a − b = □ + c, or the mirrored order.
  const b=10*r.int(11,99),c=10*r.int(11,99),x=10*r.int(100,800),a=x+b+c,left=a-b;
  const mirrored=r.chance(.5);
  const display=mirrored?`□ + ${c} = ${a} − ${b}`:`${a} − ${b} = □ + ${c}`;
  const steps:{text:string;equation?:string}[]=[
   {text:'Work out the side that has only numbers.',equation:`${a} − ${b} = ${left}`},
   {text:'Both sides are equal, so the box and the added number make that total. Take the added number away.',equation:`${left} − ${c} = ${x}`},
   {text:'Check by putting the answer in the box.',equation:`${x} + ${c} = ${left}`},
  ];
  return {key,prompt:'What number goes in the box?',display,answer:String(x),
   hint:'Work out the side with only numbers first. Then take away the number that is added to the box.',
   workedSteps:steps,explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' ')};
 }
 // Requested digit of an addend: P + (three-digit number with one hidden digit) = S.
 const p=r.int(1000,8900),y=r.int(100,999),s=p+y,pos=r.int(0,2);
 const digits=String(y).split(''),answer=digits[pos];
 const pattern=digits.map((d,i)=>i===pos?'□':d).join('');
 const steps:{text:string;equation?:string}[]=[
  {text:'The two numbers add to the total. Take the first number away from the total to find the whole second number.',equation:`${s} − ${p} = ${y}`},
  {text:`Read the ${placeNames[pos]} digit of ${y}. That is the digit in the box.`},
  {text:'Check by adding the two numbers.',equation:`${p} + ${y} = ${s}`},
 ];
 return {key,prompt:'One digit of the second number is hidden by the box. What digit goes in the box?',
  display:`${p} + ${pattern} = ${s}`,answer,
  hint:'Subtract the first number from the total to find the whole second number. Then look at the place where the box is.',
  workedSteps:steps,explanation:steps.map(t=>t.equation?`${t.text} ${t.equation}.`:t.text).join(' ')};
}
