import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN = {
 id:'p4-stated-difference-quantity',
 level:4,
 title:'Add a stated difference',
 objective:'Find a number or count that is a stated amount more than a known or derived reference quantity.',
 skillIds:['P4.S.WN.01','P3.S.AS.01'],
 canonicalPatternId:'p4-quantity-from-stated-difference',
};

const SCENES=[
 {subject:'A shop',verb:'sold',noun:'bottles of water'},
 {subject:'A bakery',verb:'baked',noun:'buns'},
 {subject:'A farm',verb:'packed',noun:'eggs'},
 {subject:'A museum',verb:'sold',noun:'tickets'},
];

export function makeRagQuestion(seed:number,index=0):Question{
 const safeSeed=Number.isFinite(seed)?Math.abs(Math.trunc(seed)):0;
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=(safeSeed+index)%3;

 if(variant===0){
  const place=r.pick([1000,10000]);
  const start=r.int(2,9)*place-r.int(1,9);
  const amount=r.pick([10,100,1000]);
  const answer=start+amount;
  return {
   key,
   prompt:`Find the number that is ${amount} more than ${start}.`,
   answer:String(answer),
   hint:'More than means add. Line up the place values and regroup when a place makes 10.',
   explanation:`${start} + ${amount} = ${answer}.`,
   proof:{op:'+',a:start,b:amount},
   workedSteps:[
    {text:'Add the stated amount to the starting number. Regroup if a place makes 10.',equation:`${start} + ${amount} = ${answer}`},
    {text:'Check by taking the amount away again.',equation:`${answer} − ${amount} = ${start}`},
   ],
  };
 }

 const scene=r.pick(SCENES);
 if(variant===1){
  const first=r.int(1200,9800),amount=r.int(2,40)*25,answer=first+amount;
  return {
   key,
   context:[
    `${scene.subject} ${scene.verb} ${first} ${scene.noun} on Saturday.`,
    `On Sunday, it ${scene.verb} ${amount} more ${scene.noun} than on Saturday.`,
   ],
   prompt:`How many ${scene.noun} were ${scene.verb} on Sunday?`,
   answer:String(answer),
   unit:scene.noun,
   hint:'Sunday is more than Saturday, so start with Saturday and add the extra amount.',
   explanation:`${first} + ${amount} = ${answer}.`,
   proof:{op:'+',a:first,b:amount},
   workedSteps:[
    {text:'Saturday is the reference amount. Sunday is the reference plus the extra amount.',equation:`${first} + ${amount} = ${answer}`},
    {text:'Check by taking the extra amount away from Sunday.',equation:`${answer} − ${amount} = ${first}`},
   ],
  };
 }

 const first=r.int(1500,8500),second=r.int(4,40)*25,third=r.int(4,40)*25;
 const middle=first+second,answer=middle+third;
 return {
  key,
  context:[
   `${scene.subject} ${scene.verb} ${first} ${scene.noun} on Monday.`,
   `On Tuesday, it ${scene.verb} ${second} more ${scene.noun} than on Monday.`,
   `On Wednesday, it ${scene.verb} ${third} more ${scene.noun} than on Tuesday.`,
  ],
  prompt:`How many ${scene.noun} were ${scene.verb} on Wednesday?`,
  answer:String(answer),
  unit:scene.noun,
  hint:'Wednesday is compared with Tuesday. Find Tuesday first, then add the next extra amount.',
  explanation:`Tuesday: ${first} + ${second} = ${middle}. Wednesday: ${middle} + ${third} = ${answer}.`,
  proof:{op:'+',a:{op:'+',a:first,b:second},b:third},
  workedSteps:[
   {text:'Find the Tuesday amount, because Wednesday is compared with Tuesday.',equation:`${first} + ${second} = ${middle}`},
   {text:'Add the Wednesday excess to the Tuesday amount.',equation:`${middle} + ${third} = ${answer}`},
  ],
 };
}
