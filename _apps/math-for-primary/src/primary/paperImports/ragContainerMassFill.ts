import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original container-mass questions: gross mass = empty mass + fill fraction × full contents mass. */
export const RAG_PATTERN = {
 id:'rag-p5-container-mass-fill',
 level:5,
 title:'Container mass and fill fractions',
 objective:'Use the mass of part of the contents, or two known totals, to find the empty container mass or the total at a new fill fraction.',
 skillIds:['P5.S.FRAC.05','P5.S.DEC.02'],
 canonicalPatternId:'p5-container-mass-fill-fractions',
} as const;

type Variant='empty-from-totals'|'total-at-new-fill'|'container-from-part';
const VARIANTS:Variant[]=['empty-from-totals','total-at-new-fill','container-from-part'];
const CONTAINERS=['jar','tin','box','bucket'];
const CONTENTS=['sand','rice','sugar','flour'];
const kg=(g:number)=>String(Number((g/1000).toFixed(3)));

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-container-mass-fill:${seed}:${index}`));
 const variant=VARIANTS[(((Math.trunc(seed)+index)%3)+3)%3];
 const key=`rag-p5-container-mass-fill:${seed}:${index}`;
 const cont=r.pick(CONTAINERS),stuff=r.pick(CONTENTS);

 if(variant==='container-from-part'){
  const d=r.pick([4,5,8,10]),n=r.int(1,d-1),unit=r.int(5,30)*10,part=n*unit,contents=d*unit,empty=r.int(8,150)*10,full=empty+contents;
  return {
   key,
   context:[`A ${cont} completely filled with ${stuff} has a mass of ${kg(full)} kg.`,`${part} g of ${stuff} could fill ${n}/${d} of the ${cont}.`],
   prompt:`What is the mass of the empty ${cont}? Give your answer in kilograms.`,
   answer:kg(empty),unit:'kg',
   hint:`First find the mass of ${stuff} that fills the whole ${cont}. Then take that away from the full mass.`,
   explanation:`${stuff} for the whole ${cont} is ${contents} g = ${kg(contents)} kg. The empty ${cont} is ${kg(full)} − ${kg(contents)} = ${kg(empty)} kg.`,
   workedSteps:[
    {text:`${n}/${d} of the ${cont} holds ${part} g. Find the mass for one equal part.`,equation:`${part} ÷ ${n} = ${unit} g`},
    {text:`The whole ${cont} has ${d} equal parts. Find the mass of all the ${stuff}, then change grams to kilograms.`,equation:`${unit} × ${d} = ${contents} g = ${kg(contents)} kg`},
    {text:`Subtract the ${stuff} from the full mass.`,equation:`${kg(full)} − ${kg(contents)} = ${kg(empty)} kg`},
   ],
  };
 }

 const d=r.pick([4,5,6,8,10]),n1=r.int(1,d-1),unit=r.int(4,20)*10,contents=d*unit,empty=r.int(5,60)*10,full=empty+contents,partial=empty+n1*unit;
 const context=[`A ${cont} full of ${stuff} has a mass of ${full} g.`,`When the ${cont} is ${n1}/${d} full of ${stuff}, the mass is ${partial} g.`];
 const sharedSteps=[
  {text:`The two masses differ by the mass of the ${stuff} that is missing: ${d-n1}/${d} of the contents.`,equation:`${full} − ${partial} = ${full-partial} g`},
  {text:`${d-n1} equal parts weigh ${full-partial} g. Find the mass of one part.`,equation:`${full-partial} ÷ ${d-n1} = ${unit} g`},
  {text:`The whole ${cont} has ${d} equal parts of ${stuff}.`,equation:`${unit} × ${d} = ${contents} g`},
 ];
 if(variant==='empty-from-totals'){
  return {
   key,context,
   prompt:`What is the mass of the empty ${cont}? Give your answer in grams.`,
   answer:String(empty),unit:'g',
   hint:`The difference between the two masses is the ${stuff} that is missing. Find what fraction of the contents it is.`,
   explanation:`The full contents weigh ${contents} g, so the empty ${cont} is ${full} − ${contents} = ${empty} g.`,
   workedSteps:[...sharedSteps,{text:`Subtract the full contents from the full mass.`,equation:`${full} − ${contents} = ${empty} g`}],
  };
 }
 const n2=r.pick(Array.from({length:d-1},(_,i)=>i+1).filter(k=>k!==n1)),target=empty+n2*unit;
 return {
  key,context,
  prompt:`What is the mass of the ${cont} when it is ${n2}/${d} full of ${stuff}? Give your answer in grams.`,
  answer:String(target),unit:'g',
  hint:`Use the two masses to find the ${stuff} in one equal part and the mass of the empty ${cont}. Then build the new total.`,
  explanation:`The empty ${cont} is ${empty} g. ${n2}/${d} of the ${stuff} is ${n2*unit} g. Total = ${empty} + ${n2*unit} = ${target} g.`,
  workedSteps:[...sharedSteps,
   {text:`Subtract the full contents from the full mass to find the empty ${cont}.`,equation:`${full} − ${contents} = ${empty} g`},
   {text:`Find the ${stuff} for ${n2}/${d} full, then add the empty ${cont}.`,equation:`${empty} + ${n2} × ${unit} = ${target} g`}],
 };
}
