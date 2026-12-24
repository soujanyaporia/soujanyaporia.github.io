import {Rng,hashString} from '../../engine/random';
import {fraction,type Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-rag-part-to-whole-fraction',
 level:5,
 title:'Find a part as a fraction of the whole',
 objective:'Divide a part by its whole, reading values from a graph or adding category counts, and simplify',
 skillIds:['P5.S.FRAC.02','P3.S.FRAC.02','P3.S.GRAPH.01','P4.S.GRAPH.02'],
 canonicalPatternId:'p5-part-to-whole-fraction',
};

const PEOPLE=[
 {name:'Mira',she:'she',her:'her'},
 {name:'Omar',she:'he',her:'his'},
 {name:'Priya',she:'she',her:'her'},
 {name:'Jun Hao',she:'he',her:'his'},
 {name:'Sofia',she:'she',her:'her'},
 {name:'Daniel',she:'he',her:'his'},
];
const COUNT_SETS=[
 ['blue','yellow','beads'],
 ['red','green','buttons'],
 ['white','black','marbles'],
 ['pink','orange','stickers'],
 ['purple','silver','counters'],
];
const FOUR_MONTHS=['Mar','Apr','May','Jun'];
const FIVE_MONTHS=['Jan','Feb','Mar','Apr','May'];
const SIMPLE='Give your answer in simplest form.';

/** Original part-to-whole fraction questions. The variant is chosen from seed and index. */
export function makeRagQuestion(seed:number,index=0):Question{
 const variant=(((seed+index)%4)+4)%4;
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const person=r.pick(PEOPLE),{name,she,her}=person;
 const make=(context:string[],prompt:string,n:number,d:number,hint:string,steps:string[],picture?:Question['picture']):Question=>{
  const answer=fraction(n,d);
  return {key,context,prompt,answer,requireSimplified:true,hint,workedSteps:steps.map(text=>({text})),explanation:`${steps.join(' ')} The fraction in simplest form is ${answer}.`,...(picture?{picture}:{})};
 };
 if(variant===0){
  const salary=r.pick([2500,3000,3500,4000]),values=Array.from({length:4},()=>r.int(1,salary/500-1)*500);
  const spent=values.reduce((a,b)=>a+b,0),earned=4*salary,saved=earned-spent;
  return make(
   [`${name} earns $${salary} each month. The bar graph shows how much ${she} spent in each of four months.`,`${name} saves the money that is not spent.`],
   `What fraction of ${her} total earnings in the four months did ${she} save? ${SIMPLE}`,
   saved,earned,
   'Read each bar. Find the total saved in four months, then divide by the total earned.',
   [`Total spent: ${values.map(v=>`$${v}`).join(' + ')} = $${spent}.`,`Total earned: 4 × $${salary} = $${earned}.`,`Total saved: $${earned} − $${spent} = $${saved}.`,`Fraction saved: ${saved}/${earned}.`],
   {type:'bars',labels:FOUR_MONTHS,values,scale:500}
  );
 }
 if(variant===1){
  const salary=r.pick([2600,2800,3000,3200,3600,4000]),top=Math.floor((salary-1)/500),values=Array.from({length:5},()=>r.int(1,top)*500),k=r.int(0,4);
  return make(
   [`${name} earns $${salary} each month. The line graph shows how much ${she} saved in each month.`],
   `What fraction of ${her} monthly earnings did ${she} save in ${FIVE_MONTHS[k]}? ${SIMPLE}`,
   values[k],salary,
   'Read the savings for that month from the graph. Then divide by the monthly earnings.',
   [`The graph shows $${values[k]} saved in ${FIVE_MONTHS[k]}.`,`Fraction saved: ${values[k]}/${salary}.`],
   {type:'bars',labels:FIVE_MONTHS,values,scale:500,line:true}
  );
 }
 if(variant===2){
  const [c1,c2,noun]=r.pick(COUNT_SETS),a=r.int(4,18),b=r.int(4,18),second=r.chance(.5),target=second?b:a,colour=second?c2:c1,total=a+b;
  return make(
   [`A bag has ${a} ${c1} ${noun} and ${b} ${c2} ${noun}.`],
   `What fraction of the ${noun} are ${colour}? ${SIMPLE}`,
   target,total,
   'The whole is all the items together. Add the two counts first.',
   [`Total ${noun}: ${a} + ${b} = ${total}.`,`${colour} ${noun}: ${target}.`,`Fraction: ${target}/${total}.`]
  );
 }
 const monthly=r.pick([800,900,1200,1500,1800]),months=r.int(3,6),earned=monthly*months,saved=r.int(Math.ceil(earned*.2/50),Math.floor(earned*.8/50))*50;
 return make(
  [`${name} earns $${monthly} each month.`,`In ${months} months, ${she} saves $${saved} altogether.`],
  `What fraction of ${her} earnings over the ${months} months did ${she} save? ${SIMPLE}`,
  saved,earned,
  'Find the total earned in all the months. Then divide the savings by that total.',
  [`Total earned: ${months} × $${monthly} = $${earned}.`,`Fraction saved: ${saved}/${earned}.`]
 );
}
