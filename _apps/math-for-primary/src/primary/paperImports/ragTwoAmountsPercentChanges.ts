import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Two amounts with a known difference and separate percentage changes. Original wording and numbers only. */
export const RAG_PATTERN={
 id:'p5-rag-two-amounts-percent-changes',
 level:5,
 title:'Two amounts with separate percentage changes',
 objective:'Use a known difference and separate percentage changes to recover a starting amount.',
 skillIds:['P5.S.PCT.03','P5.S.PCT.02'],
 canonicalPatternId:'p5-two-amounts-separate-percentage-changes',
};

interface Step {text:string;equation?:string}
interface GroupNames {first:string;second:string;place:string}
interface PairNames {one:string;two:string}
interface EventNames {first:string;second:string;event:string}

const GROUPS:GroupNames[]=[
 {first:'boys',second:'girls',place:'the hall'},
 {first:'men',second:'women',place:'the bus'},
 {first:'cats',second:'dogs',place:'the shelter'},
 {first:'red cars',second:'blue cars',place:'the car park'},
];
const PAIRS:PairNames[]=[{one:'Mei',two:'Raj'},{one:'Aina',two:'Ben'},{one:'Chen',two:'Priya'},{one:'Zoe',two:'Hari'}];
const ITEMS:string[]=['beads','stickers','marbles','cards'];
const EVENTS:EventNames[]=[
 {first:'children',second:'adults',event:'A community fair'},
 {first:'students',second:'teachers',event:'A science open house'},
 {first:'juniors',second:'seniors',event:'A music show'},
];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-two-amounts-percent:${seed}:${index}`));
 const key=`rag-two-amounts-percent-changes:${seed}:${index}`;
 const variant=(((Math.trunc(seed)+index)%3)+3)%3;
 const finish=(context:string[],prompt:string,answer:string,hint:string,steps:Step[],extra:Partial<Question>={}):Question=>({
  key,context,prompt,answer,hint,
  workedSteps:steps.map(s=>s.equation?{text:s.text,equation:s.equation}:{text:s.text}),
  explanation:steps.map(s=>s.equation?`${s.text} ${s.equation}.`:s.text).join(' '),
  ...extra,
 });

 if(variant===0){
  // Equal groups; one group loses a percentage; the final difference equals the amount that left.
  const g=r.pick(GROUPS),p=r.pick([10,20,25,40,50]),x=20*r.int(3,25),d=x*p/100,total=2*x-d;
  return finish(
   [`There were the same number of ${g.first} and ${g.second} in ${g.place}.`,`${p}% of the ${g.second} then left.`,`After that, there were ${d} more ${g.first} than ${g.second} in ${g.place}.`],
   `How many ${g.first} and ${g.second} are in ${g.place} now?`,
   String(total),
   `The groups began equal, so the new gap is exactly the number of ${g.second} who left.`,
   [
    {text:`The groups began equal, so the gap of ${d} is the number of ${g.second} who left.`},
    {text:`${d} is ${p}% of the ${g.second} at the start.`,equation:`${d} ÷ ${p} × 100 = ${x}`},
    {text:`Add the ${g.first} and the ${g.second} still there.`,equation:`${x} + (${x} − ${d}) = ${total}`},
   ],
  );
 }

 if(variant===1){
  // Known starting difference, two different percentage reductions, known final difference.
  const names=r.pick(PAIRS),item=r.pick(ITEMS),small=20*r.int(3,30),diff=20*r.int(2,30),a=r.pick([10,20,25,30,40,50]);
  const b=r.pick([30,40,50,60,70,75,80].filter(v=>v>a));
  const keptExtra=diff*(100-a)/100,finalDiff=((small+diff)*(100-a)-small*(100-b))/100,rest=finalDiff-keptExtra,larger=small+diff;
  return finish(
   [`At first, ${names.one} had ${diff} more ${item} than ${names.two}.`,`Then ${names.one} gave away ${a}% of the ${item} ${names.one} had, and ${names.two} gave away ${b}% of the ${item} ${names.two} had.`,`After that, ${names.one} had ${finalDiff} more ${item} than ${names.two}.`],
   `How many ${item} did ${names.one} have at first?`,
   String(larger),
   `Split ${names.one}'s amount into ${names.two}'s amount plus the extra part. Each part changes by its own percentage.`,
   [
    {text:`${names.one} still keeps ${100-a}% of the extra ${diff} ${item}.`,equation:`${diff} × ${100-a}% = ${keptExtra}`},
    {text:`Imagine both start with ${names.two}'s amount. ${names.one} keeps ${100-a}% and ${names.two} keeps ${100-b}%, a gap of ${b-a}%. This gap is the rest of the final difference.`,equation:`${finalDiff} − ${keptExtra} = ${rest}`},
    {text:`${rest} is ${b-a}% of ${names.two}'s starting amount.`,equation:`${rest} ÷ ${b-a} × 100 = ${small}`},
    {text:`${names.one} had the extra ${diff} as well.`,equation:`${small} + ${diff} = ${larger}`},
   ],
   {unit:item},
  );
 }

 // Starting difference, one percentage rise and one percentage fall, final total; two-part answer.
 const e=r.pick(EVENTS),smallDay=20*r.int(5,40),diff=20*r.int(2,20),up=r.pick([10,20,25,40,50]),down=r.pick([5,10,20,25,40]),price=r.pick([2,3,4,5,6,8,10,12,15,20]);
 const bigDay=smallDay+diff,total=(bigDay*(100+up)+smallDay*(100-down))/100;
 const extraDay2=diff*(100+up)/100,rest=total-extraDay2,day1=2*smallDay+diff,money=price*(day1+total);
 const answer=JSON.stringify([String(smallDay),String(money)]);
 return finish(
  [`${e.event} ran for two days, and every visitor paid $${price} to come in.`,`On the first day, ${diff} more ${e.first} came than ${e.second}.`,`On the second day, there were ${up}% more ${e.first} than on the first day, and ${down}% fewer ${e.second} than on the first day.`,`${total} people came on the second day.`],
  `(a) How many ${e.second} came on the first day? (b) How much money was collected from entry fees on both days, in dollars?`,
  answer,
  `The extra ${e.first} change too. Take their second-day amount out of the total before comparing equal parts.`,
  [
   {text:`The extra ${diff} ${e.first} become ${100+up}% of ${diff} on the second day.`,equation:`${diff} × ${100+up}% = ${extraDay2}`},
   {text:`Take that part out of the second-day total. The rest comes from equal amounts of the first-day ${e.second} number: ${100+up}% and ${100-down}%, which is ${200+up-down}%.`,equation:`${total} − ${extraDay2} = ${rest}`},
   {text:`(a) ${rest} is ${200+up-down}% of the first-day number of ${e.second}.`,equation:`${rest} ÷ ${200+up-down} × 100 = ${smallDay}`},
   {text:`Find the visitors on the first day.`,equation:`${smallDay} + (${smallDay} + ${diff}) = ${day1}`},
   {text:`(b) Add both days and multiply by the entry fee.`,equation:`(${day1} + ${total}) × $${price} = $${money}`},
  ],
  {structuredResponse:{kind:'number-fields',fields:[{label:`(a) ${e.second} on the first day`},{label:'(b) Money collected ($)'}]} as NonNullable<Question['structuredResponse']>},
 );
}
