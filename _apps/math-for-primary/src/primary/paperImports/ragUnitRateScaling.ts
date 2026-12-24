import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original variants: find the mass of one identical item from a total, then scale to a different count. */
export const RAG_PATTERN = {
 id:'rag-p5-mass-unit-rate-scaling',
 level:5,
 title:'Mass of a different number of identical items',
 objective:'Find the mass of one identical item from a total mass, then scale to a different number of items, converting between kg and g when needed.',
 skillIds:['P5.S.RATE.01','P5.S.RATE.02','P5.S.DEC.02'],
 canonicalPatternId:'p5-unit-rate-scaling',
};

const ITEMS:{one:string;many:string}[]=[
 {one:'bag of rice',many:'bags of rice'},
 {one:'packet of lentils',many:'packets of lentils'},
 {one:'tin of tuna',many:'tins of tuna'},
 {one:'jar of jam',many:'jars of jam'},
 {one:'box of tea',many:'boxes of tea'},
];
const kgText=(grams:number)=>String(Number((grams/1000).toFixed(3)));

/** variant 0: kg to kg, 1: kg to g, 2: g to g, 3: g to kg */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-mass-unit-rate-scaling:${seed}:${index}`));
 const variant=r.int(0,3),item=r.pick(ITEMS);
 const sourceKg=variant<2,answerKg=variant===0||variant===3;
 const n=r.int(4,9);
 const unitGrams=r.int(Math.ceil(1000/n/5),96)*5;
 let m=r.int(2,12);if(m===n)m=n+1;
 const totalGrams=n*unitGrams,answerGrams=m*unitGrams;
 const totalText=sourceKg?`${kgText(totalGrams)} kg`:`${totalGrams} g`;
 const answerText=answerKg?kgText(answerGrams):String(answerGrams);
 const steps:{text:string;equation?:string}[]=[];
 if(sourceKg)steps.push({text:'Change the total mass to grams so the sums stay whole.',equation:`${kgText(totalGrams)} kg = ${totalGrams} g`});
 steps.push({text:`Divide by ${n} to find the mass of one ${item.one}.`,equation:`${totalGrams} ÷ ${n} = ${unitGrams} g`});
 steps.push({text:`Multiply by ${m} to find the mass of ${m} ${item.many}.`,equation:`${unitGrams} × ${m} = ${answerGrams} g`});
 if(answerKg)steps.push({text:'Change grams to kilograms.',equation:`${answerGrams} g = ${answerText} kg`});
 return {
  key:`rag-p5-mass-unit-rate-scaling:${seed}:${index}`,
  context:[`A shopkeeper weighs ${n} identical ${item.many} together.`,`The total mass is ${totalText}.`],
  prompt:`What is the mass of ${m} of these ${item.many}? Give your answer in ${answerKg?'kilograms':'grams'}.`,
  answer:answerText,
  unit:answerKg?'kg':'g',
  hint:`Find the mass of one ${item.one} first, then multiply by ${m}. Remember 1 kg = 1000 g.`,
  explanation:`One ${item.one} has mass ${unitGrams} g. ${m} of them have mass ${answerGrams} g${answerKg?`, which is ${answerText} kg`:''}.`,
  workedSteps:steps,
 };
}
