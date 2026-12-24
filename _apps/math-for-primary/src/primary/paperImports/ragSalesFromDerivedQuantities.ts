import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original sales problems: recover the number sold, then use takings = number sold × price. */
export const RAG_PATTERN={
 id:'sales-from-derived-quantities',
 level:6,
 title:'Find sales from percentages, fractions, averages and totals',
 objective:'Recover the number sold from an unsold percentage, a chain of fractions, an average or the total takings, then use takings = number sold × price.',
 skillIds:['P5.S.PCT.03','P5.S.FRAC.05','P5.S.RATE.02','P6.S.AVG.01'],
 canonicalPatternId:'p6-sales-from-derived-quantities',
};

type Step={text:string;equation?:string};
const dollars=(cents:number)=>(cents/100).toFixed(2);

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-sales-derived-v1:${seed}:${index}`));
 const s=Number.isFinite(seed)?Math.abs(Math.trunc(seed)):0,i=Number.isFinite(index)?Math.max(0,Math.trunc(index)):0;
 const variant=(s+i)%4;
 const key=`rag-sales-derived:${seed}:${index}`;
 const build=(context:string[],prompt:string,answer:string,unit:string,hint:string,steps:Step[]):Question=>({
  key,context,prompt,answer,unit,hint,workedSteps:steps,
  explanation:steps.map(st=>st.equation?`${st.text} ${st.equation}.`:st.text).join(' '),
 });

 if(variant===0){
  // Percentage unsold, then price per item from the takings.
  const [plural,singular]=r.pick([['curry puffs','curry puff'],['egg tarts','egg tart'],['tuna rolls','tuna roll'],['cheese buns','cheese bun']]);
  const unsold=r.pick([10,15,20,25,30,35,40,45]),baked=r.int(8,30)*20,sold=baked*(100-unsold)/100,priceC=r.int(12,90)*5,revC=sold*priceC;
  return build(
   [`A bakery baked ${baked} ${plural} for a school fair.`,`${unsold}% of the ${plural} were not sold.`,`The ${plural} that were sold brought in $${dollars(revC)}.`],
   `How much did one ${singular} cost?`,dollars(priceC),'dollars',
   'First find how many were sold. Then share the money collected equally among them.',
   [
    {text:'Find the percentage that was sold.',equation:`100% − ${unsold}% = ${100-unsold}%`},
    {text:'Find how many were sold.',equation:`${baked} × ${100-unsold} ÷ 100 = ${sold}`},
    {text:'Divide the money collected by the number sold.',equation:`$${dollars(revC)} ÷ ${sold} = $${dollars(priceC)}`},
   ]);
 }

 if(variant===1){
  // Three-day fraction chain solved with units.
  const [a,b]=r.pick([[4,2],[5,3],[6,2],[4,3],[3,4],[5,2]]);
  const c=(a-1)*b-1,k=r.int(4,20),price=r.int(2,9),monday=c*k,total=(c+a)*k;
  return build(
   [`A school sold carnival tickets at $${price} each.`,`On Monday, ${monday} tickets were sold.`,`On Tuesday, 1/${a} of the tickets left after Monday were sold.`,`On Wednesday, all the remaining tickets were sold. This was 1/${b} of the number sold on Monday and Tuesday together.`],
   'How much money was collected from the tickets over the three days?',(total*price).toFixed(2),'dollars',
   `Let the tickets left after Monday be ${a} equal units. Show Tuesday and Wednesday in the same units.`,
   [
    {text:`Let the tickets left after Monday be ${a} units. Tuesday is 1 unit, so Wednesday is ${a-1} units.`},
    {text:`Wednesday is 1/${b} of Monday and Tuesday together, so those two days make ${b} times as many.`,equation:`${b} × ${a-1} = ${b*(a-1)} units`},
    {text:'Monday is the two-day total minus Tuesday. Use it to find one unit.',equation:`${b*(a-1)} − 1 = ${c} units; ${monday} ÷ ${c} = ${k} tickets per unit`},
    {text:'Add Monday, Tuesday and Wednesday, then multiply by the ticket price.',equation:`(${c} + ${a}) × ${k} × $${price} = $${(total*price).toFixed(2)}`},
   ]);
 }

 if(variant===2){
  // Quantity equal to an average, then takings.
  const avg=r.int(10,40),d=r.int(2,avg-2),first=r.chance(.5)?avg-d:avg+d,second=2*avg-first,priceC=r.int(8,19)*5;
  return build(
   [`A bookshop sold ${first} red pens and ${second} green pens last week.`,'The number of blue pens sold was the average of the number of red pens and the number of green pens sold.',`Each blue pen costs ${priceC} cents.`],
   'How much money did the shop collect from the blue pens?',dollars(avg*priceC),'dollars',
   'Find the average first. That is the number of blue pens.',
   [
    {text:'Find the number of blue pens by finding the average.',equation:`(${first} + ${second}) ÷ 2 = ${avg}`},
    {text:'Multiply the number sold by the price in cents.',equation:`${avg} × ${priceC} = ${avg*priceC} cents`},
    {text:'Change cents to dollars.',equation:`${avg*priceC} ÷ 100 = $${dollars(avg*priceC)}`},
   ]);
 }

 // Missing day count from the total takings and unit price.
 const [plural,singular]=r.pick([['lemon tarts','lemon tart'],['rice cakes','rice cake'],['fruit cups','fruit cup'],['spring rolls','spring roll']]);
 const priceC=r.pick([120,150,180,240,250,300,360,450]),fri=r.int(15,50),sat=r.int(15,50),sun=r.int(10,60),totalCount=fri+sat+sun,revC=totalCount*priceC;
 return build(
  [`A stall sells each ${singular} for $${dollars(priceC)}.`,`It sold ${fri} on Friday and ${sat} on Saturday.`,`On Sunday it sold some more. Over the three days it collected $${dollars(revC)} in all.`],
  `How many ${plural} were sold on Sunday?`,String(sun),plural,
  'Use the money collected to find how many were sold in all. Then take away the days you already know.',
  [
   {text:'Find how many were sold in all three days.',equation:`$${dollars(revC)} ÷ $${dollars(priceC)} = ${totalCount}`},
   {text:'Take away Friday and Saturday.',equation:`${totalCount} − ${fri} − ${sat} = ${sun}`},
  ]);
}
