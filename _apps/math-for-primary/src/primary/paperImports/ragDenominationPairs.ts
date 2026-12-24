import {Rng,hashString} from '../../engine/random';
import type {Question,Proof} from '../generate';

/** Count pieces of two money kinds when matched pairs share a total value.
 * Original names and numbers; all givens are plain text so no picture is needed. */
export const RAG_PATTERN={
 id:'p3-denomination-counts-matched-pairs',
 level:3,
 title:'Counting notes and coins from matched pairs',
 objective:'Use the value of one matched pair of money pieces, after removing any extra pieces, to find how many of each kind there are.',
 skillIds:['P3.S.MD.04','P3.S.MD.03','P3.S.AS.01'],
 canonicalPatternId:'p3-denomination-counts-matched-pairs',
};

const PAIRS:[number,number][]=[[1,2],[1,5],[2,5]];
const NAMES=['Mina','Omar','Priya','Jun Wei','Dana','Kai'];
const piece=(value:number)=>value===1?'$1 coins':`$${value} notes`;
const calc=(op:'+'|'-'|'*'|'/',a:Proof,b:Proof):Proof=>({op,a,b});

export function makeRagQuestion(seed:number,index=0):Question{
 const variant=(((Math.floor(seed)+index)%3)+3)%3;
 const key=`rag-p3-denomination-pairs:${seed}:${index}`;
 const r=new Rng(hashString(key));
 const pair=r.pick(PAIRS),small=pair[0],large=pair[1],d=small+large,name=r.pick(NAMES),n=r.int(12,90);
 const make=(prompt:string,answer:number,hint:string,steps:NonNullable<Question['workedSteps']>,extra:Partial<Question>):Question=>({
  key,prompt,answer:String(answer),hint,workedSteps:steps,
  explanation:steps.map(s=>[s.text,s.equation].filter(Boolean).join(' ')).join(' '),...extra,
 });
 if(variant===0){
  const total=n*d,ask=r.pick([small,large]),order=r.chance(.5)?[small,large]:[large,small];
  return make(
   `How many ${piece(ask)} are in the tin?`,n,
   'Put one of each kind together to make a matched pair. How much is one pair worth?',
   [
    {text:'Make a matched pair with one of each kind and find its value.',equation:`$${small} + $${large} = $${d}`},
    {text:'Divide the total value by the value of one pair. This gives the number of pairs.',equation:`${total} ÷ ${d} = ${n}`},
    {text:'Each kind has one piece in every pair, so both kinds have the same count. Check the total.',equation:`${n} × ${small} + ${n} × ${large} = ${total}`},
   ],
   {context:[`${name} keeps the same number of ${piece(order[0])} and ${piece(order[1])} in a tin.`,`The money in the tin is worth $${total} in all.`],unit:ask===1?'coins':'notes',proof:calc('/',total,d)},
  );
 }
 const moreVal=r.chance(.5)?large:small,lessVal=moreVal===large?small:large,k=r.int(2,9),extra=k*moreVal,total=n*d+extra;
 const steps:NonNullable<Question['workedSteps']>=[
  {text:`Find the value of the extra ${piece(moreVal)}.`,equation:`${k} × ${moreVal} = ${extra}`},
  {text:'Take this away from the total. Only matched pairs are left.',equation:`${total} − ${extra} = ${total-extra}`},
  {text:`One matched pair is worth $${moreVal} + $${lessVal}. Divide to find the number of pairs, which is the count of ${piece(lessVal)}.`,equation:`${total-extra} ÷ ${d} = ${n}`},
 ];
 const context=[`${name} has ${k} more ${piece(moreVal)} than ${piece(lessVal)}.`,`The money is worth $${total} in all.`];
 const base=calc('/',calc('-',total,extra),d);
 if(variant===1){
  return make(`How many ${piece(lessVal)} does ${name} have?`,n,'Take away the value of the extra pieces first so the two kinds match.',
   [...steps,{text:'Check the total value.',equation:`${n} × ${lessVal} + ${n+k} × ${moreVal} = ${total}`}],
   {context,unit:lessVal===1?'coins':'notes',proof:base});
 }
 return make(`How many ${piece(moreVal)} does ${name} have?`,n+k,'Find the matched pairs first. The kind with extras has that many plus the extra pieces.',
  [...steps,{text:`The kind with extras has ${k} more than the matched count.`,equation:`${n} + ${k} = ${n+k}`},{text:'Check the total value.',equation:`${n} × ${lessVal} + ${n+k} × ${moreVal} = ${total}`}],
  {context,unit:moreVal===1?'coins':'notes',proof:calc('+',base,k)});
}
