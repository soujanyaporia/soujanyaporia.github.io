import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN = {
 id:'p5-tiered-pricing',
 level:5,
 title:'Tiered pricing: most items for a budget, and group rental charges',
 objective:'Split a quantity or a time across a first rate and a later rate, and use a known budget or group size to find the most items bought or the total paid.',
 skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
 canonicalPatternId:'p5-tiered-pricing',
};

const money=(cents:number)=>'$'+(cents/100).toFixed(2);
const clock=(minutes:number)=>{const h24=Math.floor(minutes/60),m=minutes%60;return `${h24%12||12}:${String(m).padStart(2,'0')} ${h24<12?'am':'pm'}`;};
const FOODS:[string,string][]=[['bun','buns'],['samosa','samosas'],['muffin','muffins'],['rice ball','rice balls'],['dumpling','dumplings']];
const RENTALS=['scooter','bicycle','kayak','skateboard'];
const NAMES=['Mia','Jun','Aisha','Ravi','Chen','Sara'];
const FIRST_PRICES=[100,120,125,150,175,200,250];
const LATER_PRICES=[50,60,70,75,80,90,100,125];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`rag-${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=(Math.abs(Math.trunc(seed))+index)%2;
 if(variant===0){
  const [one,many]=r.pick(FOODS),name=r.pick(NAMES);
  const firstCount=r.int(4,10),p1=r.pick(FIRST_PRICES),p2=r.pick(LATER_PRICES.filter(x=>x<p1));
  const more=r.int(5,20),leftover=5*r.int(1,Math.floor((p2-1)/5));
  const firstCost=firstCount*p1,budget=firstCost+more*p2+leftover,answer=firstCount+more;
  const steps=[
   `First ${firstCount} ${many}: ${firstCount} × ${money(p1)} = ${money(firstCost)}.`,
   `Money left: ${money(budget)} − ${money(firstCost)} = ${money(budget-firstCost)}.`,
   `${money(budget-firstCost)} ÷ ${money(p2)} = ${more} remainder ${money(leftover)}. The leftover is not enough for another ${one}, so round down to ${more} more.`,
   `Greatest number: ${firstCount} + ${more} = ${answer}.`,
  ];
  return {key,context:[`The first ${firstCount} ${many} cost ${money(p1)} each.`,`Every ${one} after the first ${firstCount} costs ${money(p2)}.`,`${name} has ${money(budget)}.`],prompt:`What is the greatest number of ${many} that ${name} can buy?`,answer:String(answer),unit:many,hint:'Pay for the first group at the first price. Then see how many of the cheaper ones the leftover money can buy. Do not count part of one.',workedSteps:steps.map(text=>({text})),explanation:steps.join(' ')};
 }
 const thing=r.pick(RENTALS),group=r.int(3,8);
 const c1=25*r.int(10,18),c2=25*r.int(4,10);
 let duration=5*r.int(13,59);if(duration%60===0)duration+=5;
 const start=8*60+5*r.int(0,42),end=start+duration;
 const extra=duration-60,blocks=Math.ceil(extra/60),each=c1+blocks*c2,total=group*each;
 const steps=[
  `${clock(start)} to ${clock(end)} is ${Math.floor(duration/60)} h ${duration%60} min.`,
  `After the first hour, ${extra} min remain. Every hour or part of an hour is charged, so there are ${blocks} additional hour${blocks===1?'':'s'} to pay for.`,
  `One ${thing}: ${money(c1)} + ${blocks} × ${money(c2)} = ${money(each)}.`,
  `${group} ${thing}s: ${group} × ${money(each)} = ${money(total)}.`,
 ];
 return {key,context:[`A group of ${group} friends each rent one ${thing}.`,`The charge for each ${thing} is ${money(c1)} for the first hour and ${money(c2)} for every additional hour or part of an hour.`,`They rent from ${clock(start)} to ${clock(end)}.`],prompt:'How much do they pay altogether?',answer:(total/100).toFixed(2),unit:'dollars',hint:'Find how long they rent for. The first hour has its own price. Count each extra hour or part of an hour, then multiply by the number of friends.',workedSteps:steps.map(text=>({text})),explanation:steps.join(' ')};
}
