import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p4-rank-readings-identify-labels',
 level:4,
 title:'Rank readings and identify labels',
 objective:'Compare displayed readings, then name the label with the least reading or the second smallest reading.',
 skillIds:['P4.S.GRAPH.01','P3.S.GRAPH.01'],
 canonicalPatternId:'p4-rank-readings-identify-labels',
};

const MONTH_SETS=[['Jan','Feb','Mar','Apr'],['May','Jun','Jul','Aug'],['Sep','Oct','Nov','Dec'],['Mar','Apr','May','Jun']];
const SOLD_ITEMS=['kites','cups of juice','storybooks','toy cars','tickets'];
const NAMES=['Mei','Kai','Priya','Daniel','Aisha','Ben','Farah','Jun Hao','Siti','Marcus'];
const range=(from:number,to:number)=>Array.from({length:to-from+1},(_,i)=>from+i);

function withSteps(q:Omit<Question,'explanation'>&{workedSteps:NonNullable<Question['workedSteps']>}):Question{
 return {...q,explanation:q.workedSteps.map(s=>[s.text,s.equation].filter(Boolean).join(' ')).join(' ')};
}

/** Variant 0: least bar in a bar graph. Variant 1: second fastest race time. Variant 2: second shortest length. */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p4-rank-readings:${seed}:${index}`));
 const variant=((index%3)+(Math.abs(Math.trunc(seed))%3))%3;
 const key=`rag-p4-rank-readings:${seed}:${index}`;
 if(variant===0){
  const labels=r.pick(MONTH_SETS),item=r.pick(SOLD_ITEMS),scale=r.pick([5,10]);
  const values=r.shuffle([1,2,3,4,5,6]).slice(0,4).map(k=>k*scale);
  const least=Math.min(...values),answer=labels[values.indexOf(least)];
  return withSteps({
   key,
   prompt:`In which month was the least number of ${item} sold?`,
   context:[`The bar graph shows the number of ${item} sold in a shop each month. Each grid step is ${scale}.`],
   answer,
   choices:[...labels],
   picture:{type:'bars',labels:[...labels],values,scale},
   hint:'Find the shortest bar, then read the month beside it.',
   workedSteps:[
    {text:'Read each bar using the scale.',equation:labels.map((l,i)=>`${l}: ${values[i]}`).join('; ')},
    {text:'Find the smallest reading and its month.',equation:`${least} is the smallest, so the answer is ${answer}.`},
   ],
  });
 }
 const count=4;
 if(variant===1){
  const names=r.shuffle(NAMES).slice(0,count),times=r.shuffle(range(18,59)).slice(0,count);
  const order=names.map((n,i)=>({n,t:times[i]})).sort((a,b)=>a.t-b.t),answer=order[1].n;
  return withSteps({
   key,
   prompt:'Who came second in the race?',
   context:['Four children ran the same race. Their times are shown. A smaller time means a faster run.'],
   answer,
   choices:[...names],
   picture:{type:'paper',layout:'cards',heading:'Race times',cards:names.map((n,i)=>({label:n,value:`${times[i]} s`}))},
   hint:'Put the times in order from the smallest to the greatest. The smallest time came first.',
   workedSteps:[
    {text:'Order the times from fastest to slowest.',equation:order.map(o=>`${o.t} s`).join(' < ')},
    {text:'The second time in the list belongs to the second finisher.',equation:`${order[1].t} s is ${answer}.`},
   ],
  });
 }
 const letters=['A','B','C','D'],labels=letters.map(l=>`Ribbon ${l}`),lengths=r.shuffle(range(20,69)).slice(0,count);
 const order=labels.map((n,i)=>({n,t:lengths[i]})).sort((a,b)=>a.t-b.t),answer=order[1].n;
 return withSteps({
  key,
  prompt:'Which ribbon is the second shortest?',
  context:['Four ribbons were measured. Their lengths are shown.'],
  answer,
  choices:labels,
  picture:{type:'paper',layout:'cards',heading:'Ribbon lengths',cards:labels.map((n,i)=>({label:n,value:`${lengths[i]} cm`,icon:'ribbon' as const}))},
  hint:'Put the lengths in order from the shortest to the longest.',
  workedSteps:[
   {text:'Order the lengths from shortest to longest.',equation:order.map(o=>`${o.t} cm`).join(' < ')},
   {text:'Pick the second length in the list.',equation:`${order[1].t} cm is ${answer}.`},
  ],
 });
}
