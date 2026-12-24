import {Rng,hashString} from '../../engine/random';
import type {Proof,Question} from '../generate';

/**
 * Original Primary 4 pattern: a combined total, one category whose cost can be found,
 * and a missing category (a count, an amount per period or a unit price).
 * No source text, scans or images are included.
 */
export const RAG_PATTERN={
 id:'rag-p4-missing-category-total',
 level:4,
 title:'Find the missing part of a combined total',
 objective:'Work out the known part of a total, subtract it, then divide to find a missing count, amount per month or unit price.',
 skillIds:['P4.S.MD.03','P4.S.DEC.05','P4.S.DEC.06'],
 canonicalPatternId:'p4-missing-category-in-combined-total',
};

const calc=(op:'+'|'-'|'*'|'/',a:Proof,b:Proof):Proof=>({op,a,b});
const dollars=(cents:number)=>'$'+(cents/100).toFixed(2);
type Noun=[string,string];
const partyItems:Noun[]=[['sandwich','sandwiches'],['juice box','juice boxes'],['muffin','muffins'],['fruit cup','fruit cups'],['bun','buns'],['pie','pies']];
const drinks:Noun[]=[['can of lemonade','cans of lemonade'],['bottle of milk','bottles of milk'],['carton of soya milk','cartons of soya milk'],['bottle of barley drink','bottles of barley drink']];
const snacks:Noun[]=[['cupcake','cupcakes'],['sandwich','sandwiches'],['egg tart','egg tarts'],['kaya toast','kaya toasts']];
const names=['Mei','Arjun','Hana','Daniel','Zara','Wei Jie','Priya','Kai'];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((seed+index)%3)+3)%3;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 if(variant===0){
  const [first,second]=r.shuffle(partyItems).slice(0,2);
  const b=r.int(2,4);let a=r.int(3,9);if(a===b)a=9;
  const known=r.int(4,14),count=r.int(5,25),total=known*a+count*b,knownCost=known*a,rest=total-knownCost;
  const steps=[
   {text:`Find the cost of the ${first[1]}.`,equation:`${known} × $${a} = $${knownCost}`},
   {text:`Take that cost away from the total. The money left paid for the ${second[1]}.`,equation:`$${total} − $${knownCost} = $${rest}`},
   {text:`Divide the money left by the price of one ${second[0]}.`,equation:`$${rest} ÷ $${b} = ${count}`},
  ];
  return {key,prompt:`How many ${second[1]} did the club buy?`,context:[`A school club bought ${known} ${first[1]} and some ${second[1]} for a party.`,`Each ${first[0]} cost $${a} and each ${second[0]} cost $${b}.`,`The club paid $${total} altogether.`],answer:String(count),unit:second[1],hint:`First find how much the ${first[1]} cost. What is left over paid for the others.`,explanation:steps.map(s=>`${s.text} ${s.equation}`).join(' '),workedSteps:steps,proof:calc('/',calc('-',total,calc('*',known,a)),b)};
 }
 if(variant===1){
  const name=r.pick(names),p=r.int(3,8),q=r.int(3,8),rate=r.int(90,290);let m=r.int(120,480);if(m===rate)m++;
  const total=p*rate+q*m,earlier=p*rate,rest=total-earlier;
  const steps=[
   {text:`Find how much ${name} saved in the first ${p} months.`,equation:`${p} × $${rate} = $${earlier}`},
   {text:`Take that away from the total. This is what was saved in the last ${q} months.`,equation:`$${total} − $${earlier} = $${rest}`},
   {text:`Share it equally among the ${q} months.`,equation:`$${rest} ÷ ${q} = $${m}`},
  ];
  return {key,prompt:`How much did ${name} save each month in the last ${q} months?`,context:[`${name} saved $${total} in ${p+q} months.`,`${name} saved $${rate} each month in the first ${p} months.`,`${name} saved the same amount each month in the last ${q} months.`],answer:String(m),unit:'dollars',hint:'Find the savings for the first months, then take them away from the total.',explanation:steps.map(s=>`${s.text} ${s.equation}`).join(' '),workedSteps:steps,proof:calc('/',calc('-',total,calc('*',p,rate)),q)};
 }
 const name=r.pick(names),drink=r.pick(drinks),snack=r.pick(snacks);
 const u=r.int(2,4),v=r.int(2,4),c=5*r.int(21,99);let x=5*r.int(12,50);if(x===c)x+=5;
 const total=u*c+v*x,knownCost=u*c,rest=total-knownCost;
 const steps=[
  {text:`Find the cost of the ${snack[1]}.`,equation:`${u} × ${dollars(c)} = ${dollars(knownCost)}`},
  {text:`Take it away from the total. The money left paid for the ${drink[1]}.`,equation:`${dollars(total)} − ${dollars(knownCost)} = ${dollars(rest)}`},
  {text:`Divide by the number of ${drink[1]}.`,equation:`${dollars(rest)} ÷ ${v} = ${dollars(x)}`},
 ];
 return {key,prompt:`How much does 1 ${drink[0]} cost?`,context:[`${name} paid ${dollars(total)} for ${v} ${drink[1]} and ${u} ${snack[1]}.`,`All ${drink[1]} cost the same, and all ${snack[1]} cost the same.`,`Each ${snack[0]} costs ${dollars(c)}.`],answer:(x/100).toFixed(2),unit:'dollars',hint:`Find the cost of the ${snack[1]} first. The money left paid for the ${drink[1]}.`,explanation:steps.map(s=>`${s.text} ${s.equation}`).join(' '),workedSteps:steps,proof:calc('/',calc('/',calc('-',total,calc('*',u,c)),v),100)};
}
