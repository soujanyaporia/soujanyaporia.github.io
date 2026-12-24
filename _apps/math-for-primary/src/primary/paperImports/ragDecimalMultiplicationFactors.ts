import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-decimal-multiplication-factor-count-round',
 level:5,
 title:'Decimal multiplication with factors and rounding',
 objective:'Multiply a decimal by a comparison factor and a count, or multiply a decimal by 10 or 100 and round the product.',
 skillIds:['P5.S.DEC.01','P4.S.DEC.04','P4.S.DEC.06'],
 canonicalPatternId:'p5-decimal-multiplication-factor-count-round',
};

interface Scenario{item:string;unit:string;small:string;large:string;largePlural:string}
const SCENARIOS:Scenario[]=[
 {item:'sugar',unit:'kg',small:'butter cake',large:'chocolate cake',largePlural:'chocolate cakes'},
 {item:'ribbon',unit:'m',small:'small gift box',large:'large gift box',largePlural:'large gift boxes'},
 {item:'paint',unit:'litres',small:'small poster',large:'large poster',largePlural:'large posters'},
 {item:'flour',unit:'kg',small:'plain loaf',large:'fruit loaf',largePlural:'fruit loaves'},
];

/** Turn an integer count of 10^-dp units into a plain decimal string without trailing zeros. */
const scaled=(value:number,dp:number)=>Number((value/10**dp).toFixed(6)).toString();

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=r.pick(['times-count','round-whole','round-tenth'] as const);

 if(variant==='times-count'){
  const s=r.pick(SCENARIOS);
  let base=r.int(11,99);
  while(base%10===0)base=r.int(11,99);
  const factor=r.int(2,6),count=r.int(3,9);
  const one=base*factor,total=base*factor*count;
  const baseText=(base/100).toFixed(2);
  return {
   key,
   prompt:`How much ${s.item} is needed for ${count} ${s.largePlural}?`,
   context:[
    `A ${s.small} needs ${baseText} ${s.unit} of ${s.item}.`,
    `A ${s.large} needs ${factor} times as much ${s.item} as a ${s.small}.`,
   ],
   answer:scaled(total,2),
   unit:s.unit,
   hint:`First find the amount for one ${s.large}. Then multiply by the number of ${s.largePlural}.`,
   explanation:`One ${s.large} needs ${baseText} × ${factor} = ${scaled(one,2)} ${s.unit}. For ${count}: ${scaled(one,2)} × ${count} = ${scaled(total,2)} ${s.unit}.`,
   workedSteps:[
    {text:`Find the amount for one ${s.large}.`,equation:`${baseText} × ${factor} = ${scaled(one,2)}`},
    {text:`Multiply by the number of ${s.largePlural}.`,equation:`${scaled(one,2)} × ${count} = ${scaled(total,2)}`},
    {text:'Write the answer with its unit.',equation:`${scaled(total,2)} ${s.unit}`},
   ],
  };
 }

 // Rounding variants: n is a number of thousandths whose last digit is neither 0 nor 5, so no exact-half case arises.
 let n=r.int(10001,999999);
 while(n%10===0||n%10===5)n=r.int(10001,999999);
 const whole=variant==='round-whole';
 const multiplier=whole?r.pick([10,100]):10;
 const product=n*multiplier; // in thousandths
 const rounded=whole?Math.floor((product+500)/1000):Math.floor((product+50)/100);
 const answer=whole?String(rounded):scaled(rounded,1);
 const aText=(n/1000).toFixed(3),exact=scaled(product,3);
 const precision=whole?'the nearest whole number':'1 decimal place';
 return {
  key,
  prompt:`Find the product of ${aText} and ${multiplier}. Round your answer to ${precision}.`,
  display:`${aText} × ${multiplier}`,
  answer,
  hint:`Multiply first. Then look at the digit just after the place you are rounding to.`,
  explanation:`${aText} × ${multiplier} = ${exact}. Rounded to ${precision}, this is ${answer}.`,
  workedSteps:[
   {text:`Multiply by ${multiplier}. The digits move ${multiplier===10?'one place':'two places'} to the left.`,equation:`${aText} × ${multiplier} = ${exact}`},
   {text:`Round to ${precision}. Look at the next digit: 5 or more rounds up, less than 5 stays.`,equation:`${exact} ≈ ${answer}`},
  ],
 };
}
