import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original configurations: changed difference after reductions, then a final multiple. */
export const RAG_PATTERN={
 id:'changed-difference-final-ratio',
 level:5,
 title:'Find amounts after unequal changes',
 objective:'Use the new difference after items are removed, and the final multiple, to find an unknown amount.',
 skillIds:['P3.S.AS.01','P4.S.MD.03'],
 canonicalPatternId:'p5-changed-difference-final-ratio',
} as const;

const NAMES=['Hana','Jun','Mira','Kai','Lina','Omar','Priya','Sam','Tara','Wei'];
const ITEMS=['stamps','shells','buttons','tokens','cards','seeds'];
const VERBS=['gave away','sold','used'];

/** Number sets (order ignored) that match already-reviewed examples are not generated. */
const REVIEWED=new Set(['3,5,35','4,28,76','3,75,117']);
const reviewed=(x:number,y:number,z:number)=>REVIEWED.has([x,y,z].sort((p,q)=>p-q).join(','));

type Step=[string,string];

export function makeRagQuestion(seed:number,index=0):Question{
 const variant=(Math.abs(Math.trunc(seed))+index)%3;
 const r=new Rng(hashString(`rag-changed-difference-final-ratio:${seed}:${index}`));
 const [P,Q]=r.shuffle(NAMES).slice(0,2) as [string,string];
 const items=r.pick(ITEMS),verb=r.pick(VERBS);
 const key=`rag-changed-difference-final-ratio:${seed}:${index}`;
 const build=(context:string[],prompt:string,answer:number,hint:string,steps:Step[]):Question=>({
  key,context,prompt,answer:String(answer),unit:items,hint,
  workedSteps:steps.map(([text,equation])=>({text,equation})),
  explanation:steps.map(([text,equation])=>`${text} ${equation}.`).join(' '),
 });
 if(variant<2){
  let k=0,u=0,a=0,b=0;
  do{k=r.int(2,6);u=r.int(4,30);a=r.int(3,40);b=a+(k-1)*u;}while(reviewed(a,b,k)||b>160);
  const start=u+b;
  const context=[
   `${P} and ${Q} had the same number of ${items} at first.`,
   `${P} ${verb} ${a} ${items}. ${Q} ${verb} ${b} ${items}.`,
   `After that, ${P} had ${k} times as many ${items} as ${Q}.`,
  ];
  const steps:Step[]=[
   [`Find how many more ${items} ${Q} removed than ${P}.`,`${b} − ${a} = ${b-a}`],
   [`Both started equal, so ${P} now has ${b-a} more. That is ${k} units − 1 unit = ${k-1} units, and 1 unit is what ${Q} has left.`,`${b-a} ÷ ${k-1} = ${u}`],
  ];
  if(variant===0){
   steps.push([`Put back the ${items} ${Q} removed to find the starting amount.`,`${u} + ${b} = ${start}`]);
   return build(context,`How many ${items} did ${P} have at first?`,start,'The difference after the changes is the extra units. Find one unit, then undo a removal.',steps);
  }
  steps.push([`Check with ${P}: the ${items} left should be ${k} units.`,`${k} × ${u} = ${k*u}`]);
  return build(context,`How many ${items} did ${Q} have in the end?`,u,'The person who removed more has the smaller amount left. Use the new difference and the number of extra units.',steps);
 }
 let k=0,u=0,d=0,rem=0;
 do{k=r.int(2,6);rem=r.int(3,40);u=r.int(Math.ceil((rem+5)/(k-1)),40);d=(k-1)*u-rem;}while(reviewed(d,rem,k));
 const start=u+rem;
 const context=[
  `${P} had ${d} more ${items} than ${Q}.`,
  `${Q} ${verb} ${rem} ${items}.`,
  `Then ${P} had ${k} times as many ${items} as ${Q}.`,
 ];
 return build(context,`How many ${items} did ${Q} have at first?`,start,'Removing items from the smaller amount makes the difference bigger. Find one unit, then put the removal back.',[
  [`After ${Q} gave up ${rem}, the difference grew.`,`${d} + ${rem} = ${d+rem}`],
  [`That difference is ${k-1} units, and 1 unit is what ${Q} has left.`,`${d+rem} ÷ ${k-1} = ${u}`],
  [`Put back the ${items} ${Q} removed.`,`${u} + ${rem} = ${start}`],
 ]);
}
