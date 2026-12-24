import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original pattern: derive category counts from a ratio, fraction or graph total, then use prices. */
export const RAG_PATTERN={
 id:'category-revenue-proportional-counts',
 level:5,
 title:'Money from categories found by ratio, fraction or graph',
 objective:'Find how many items are in each category from times-as-many facts, a fraction or a graph total, then use prices to find money or counts.',
 skillIds:['P5.S.FRAC.05','P5.S.RATE.02','P4.S.FRAC.03'],
 canonicalPatternId:'p5-category-revenue-from-proportional-counts',
};

type Step=[string,string];

const finish=(key:string,context:string[],prompt:string,answer:number,unit:string,hint:string,steps:Step[],picture?:Question['picture']):Question=>({
 key,prompt,context,answer:String(answer),unit,hint,
 explanation:steps.map(([text,equation])=>`${text} ${equation}.`).join(' '),
 workedSteps:steps.map(([text,equation])=>({text,equation})),
 ...(picture?{picture}:{}),
});

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-category-revenue:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=(Math.abs(Math.trunc(seed))+Math.abs(Math.trunc(index)))%3;

 if(variant<2){
  // Three sizes linked by 'times as many' facts; money from 1/f of the large size is known.
  const a=r.pick([2,3,4]),m=r.pick([2,3,4]),f=r.pick([2,3,4,5]),t=r.int(2,6);
  const ps=r.pick([3,4,5,6]),pm=r.pick([7,8,9,10,11]),pl=r.pick([8,9,10,12,15]);
  const sold=a*t,small=f*t,large=a*small,medium=m*large,money=pl*sold;
  const context=[
   'A baker made cupcakes in 3 sizes: small, medium and large.',
   `There were ${m} times as many medium cupcakes as large cupcakes.`,
   `There were ${a} times as many large cupcakes as small cupcakes.`,
   `One small cupcake costs $${ps}, one medium cupcake costs $${pm} and one large cupcake costs $${pl}.`,
   ...(variant===1?['The baker sold all the small and medium cupcakes.']:[]),
   `The money from selling 1/${f} of the large cupcakes was $${money}.`,
  ];
  const countSteps:Step[]=[
   ['Find how many large cupcakes were sold.',`${money} ÷ ${pl} = ${sold}`],
   [`Those are 1/${f} of all the large cupcakes, so multiply by ${f}.`,`${sold} × ${f} = ${large}`],
   [`There are ${a} times as many large as small, so divide by ${a}.`,`${large} ÷ ${a} = ${small}`],
   [`There are ${m} times as many medium as large, so multiply by ${m}.`,`${large} × ${m} = ${medium}`],
  ];
  if(variant===0){
   const total=small+medium+large;
   return finish(key,context,'How many cupcakes did the baker make altogether?',total,'cupcakes','First use the money to find all the large cupcakes. Then find the other two sizes.',[...countSteps,['Add the three sizes.',`${small} + ${medium} + ${large} = ${total}`]]);
  }
  const mediumMoney=medium*pm,smallMoney=small*ps,diff=mediumMoney-smallMoney;
  return finish(key,context,'How much more money did the baker collect from the medium cupcakes than from the small cupcakes?',diff,'dollars','Find all the large cupcakes first. Then find how many small and medium cupcakes there were.',[...countSteps,['Find the money from the medium cupcakes.',`${medium} × $${pm} = $${mediumMoney}`],['Find the money from the small cupcakes.',`${small} × $${ps} = $${smallMoney}`],['Subtract.',`$${mediumMoney} − $${smallMoney} = $${diff}`]]);
 }

 // Line graph of six days; a fraction of three consecutive days are child tickets.
 const scale=50;
 const values=Array.from({length:6},()=>r.int(1,8)*scale);
 const start=r.int(1,4),days=values.slice(start-1,start+2),total=days.reduce((x,y)=>x+y,0);
 const d=r.pick([4,5,10].filter(x=>total%x===0));
 const n=r.pick(d===4?[1,3]:d===5?[2,3,4]:[3,7,9]);
 const pc=r.pick([12,15,18,20,24,25]),pa=r.pick([30,35,40,45,50]);
 const child=total/d*n,adult=total-child,answer=child*pc+adult*pa;
 const end=start+2;
 return finish(key,[
  'The line graph shows how many tickets for a science show were sold on each of 6 days.',
  `${n}/${d} of the tickets sold from Day ${start} to Day ${end} were child tickets. The rest were adult tickets.`,
  `A child ticket costs $${pc}. An adult ticket costs $${pa}.`,
 ],`How much money was collected from the tickets sold from Day ${start} to Day ${end}?`,answer,'dollars','Read the three days from the graph and add them. Then split the total using the fraction.',[
  ['Read and add the tickets for the three days.',`${days.join(' + ')} = ${total}`],
  ['Find the number of child tickets.',`${total} ÷ ${d} × ${n} = ${child}`],
  ['The rest are adult tickets.',`${total} − ${child} = ${adult}`],
  ['Find the money from child tickets.',`${child} × $${pc} = $${child*pc}`],
  ['Find the money from adult tickets.',`${adult} × $${pa} = $${adult*pa}`],
  ['Add the two amounts.',`$${child*pc} + $${adult*pa} = $${answer}`],
 ],{type:'bars',labels:['Day 1','Day 2','Day 3','Day 4','Day 5','Day 6'],values,scale,line:true});
}
