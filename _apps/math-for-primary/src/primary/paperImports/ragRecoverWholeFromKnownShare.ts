import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original generator: recover a whole from a known share, then find a requested part or percentage. */
export const RAG_PATTERN={
 id:'p5-rag-recover-whole-from-known-share',
 level:5,
 title:'Recover a whole from a known share',
 objective:'Use a known share of a whole to recover the whole, then find the requested amount',
 skillIds:['P5.S.PCT.02','P5.S.PCT.03','P5.S.FRAC.05'],
 canonicalPatternId:'p5-recover-whole-from-known-share',
};

const THEMES=[
 {noun:'pupils',a:'join the robotics club',b:'join the art club',c:'join the choir',ask:'How many pupils join the choir?'},
 {noun:'visitors',a:'try the maze',b:'try the swing',c:'watch the show',ask:'How many visitors watch the show?'},
];
const ITEMS=['beads','stickers','marbles','buttons'];
const NAMES=['Mei','Raj','Sana','Ben','Alya'];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-recover-whole:${seed}:${index}`));
 const variant=(Math.abs(Math.trunc(seed))+Math.max(0,Math.trunc(index)))%3;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const finish=(context:string[],prompt:string,answer:number,unit:string,hint:string,steps:{text:string;equation?:string}[]):Question=>({
  key,context,prompt,answer:String(answer),unit,hint,workedSteps:steps,explanation:steps.map(s=>s.equation?`${s.text} ${s.equation}.`:s.text).join(' '),
 });

 if(variant===0){
  const theme=r.pick(THEMES);
  const pairs:[number,number][]=[];
  for(const f of [40,45,50,55,60,65,70,75])for(const s of [10,15,20,25])if(f+s<=95)pairs.push([f,s]);
  const [first,second]=r.pick(pairs),third=100-first-second,total=r.int(4,30)*20;
  const secondCount=total*second/100,unit5=total/20,answer=unit5*third/5;
  return finish(
   [`${first}% of the ${theme.noun} ${theme.a}.`,`${secondCount} ${theme.noun} ${theme.b}.`,`The other ${third}% ${theme.c}.`],
   theme.ask,answer,theme.noun,
   'Find the percentage for the group whose number you know. Then find what 5% stands for.',
   [
    {text:`The group with a known number is the rest of the whole.`,equation:`100% − ${first}% − ${third}% = ${second}%`},
    {text:`Split ${second}% into 5% parts to find the size of one part.`,equation:`${secondCount} ÷ ${second/5} = ${unit5}`},
    {text:`The whole is 20 parts of 5%.`,equation:`${unit5} × 20 = ${total}`},
    {text:`The last group is ${third/5} parts of 5%.`,equation:`${unit5} × ${third/5} = ${answer}`},
   ]);
 }

 if(variant===1){
  const [n,d]=r.pick<[number,number]>([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[1,8],[3,8],[1,10],[3,10]]);
  const whole=40*r.int(1,15),known=whole*n/d,pct=r.pick([15,35,40,60,120,125,140,150,160,175]),answer=whole*pct/100,item=r.pick(ITEMS);
  return finish(
   [`A box holds some ${item}.`,`${n}/${d} of the ${item} are red, and there are ${known} red ${item}.`],
   `What is ${pct}% of the number of ${item} in the box?`,answer,item,
   'First find the whole number of items from the fraction. Then find the percentage of it.',
   [
    {text:`Find one equal part of the whole.`,equation:`${known} ÷ ${n} = ${whole/d}`},
    {text:`Find the whole using ${d} equal parts.`,equation:`${whole/d} × ${d} = ${whole}`},
    {text:`Take the percentage of the whole.`,equation:`${whole} × ${pct} ÷ 100 = ${answer}`},
   ]);
 }

 const a=r.pick([10,12,15,20,25]),b=r.pick([15,18,20,25,30]),rem=100-a-b;
 const T=r.pick([200,300,400,500,600].filter(t=>t*rem%500===0)),perDay=T*rem/500,pagesLeft=5*perDay,onePercent=T/100,name=r.pick(NAMES);
 return finish(
  [`${name} wants to finish reading a book in 7 days.`,`On day 1, ${name} reads ${a}% of the book. On day 2, ${name} reads another ${b}% of the book.`,`For the rest of the days, ${name} reads ${perDay} pages each day.`],
  'How many pages are in the whole book?',T,'pages',
  'Find the percentage still unread and the number of days left. Then work out the pages for that percentage.',
  [
   {text:`Find the percentage left after day 2.`,equation:`100% − ${a}% − ${b}% = ${rem}%`},
   {text:`There are 5 days left, so find the pages read in them.`,equation:`5 × ${perDay} = ${pagesLeft}`},
   {text:`${rem}% of the book is ${pagesLeft} pages, so find 1%.`,equation:`${pagesLeft} ÷ ${rem} = ${onePercent}`},
   {text:`The whole book is 100%.`,equation:`${onePercent} × 100 = ${T}`},
  ]);
}
