import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original generator: complementary shares, combined shares and count gaps (Primary 6 percentage). */
export const RAG_PATTERN={
 id:'p6-complementary-share-count-gaps',
 level:6,
 title:'Complementary shares and count gaps',
 objective:'Use fractions and percentages of one whole, find the gap between shares, and link a count gap to the total.',
 skillIds:['P5.S.PCT.02','P5.S.PCT.03','P6.S.PCT.01'],
 canonicalPatternId:'p6-complementary-share-count-gaps',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

type TwoScene={owner:string;things:string;a:string;b:string};
const TWO_SCENES:TwoScene[]=[
 {owner:'A library',things:'books',a:'story books',b:'science books'},
 {owner:'A shop',things:'stickers',a:'star stickers',b:'heart stickers'},
 {owner:'A farm',things:'fruit trees',a:'mango trees',b:'papaya trees'},
 {owner:'A toy box',things:'beads',a:'red beads',b:'blue beads'},
 {owner:'A school hall',things:'chairs',a:'plastic chairs',b:'wooden chairs'},
];
type ThreeScene={owner:string;things:string;a:string;b:string;c:string};
const THREE_SCENES:ThreeScene[]=[
 {owner:'A garden',things:'flowers',a:'roses',b:'daisies',c:'tulips'},
 {owner:'A park',things:'trees',a:'palm trees',b:'oak trees',c:'pine trees'},
 {owner:'A pet shop',things:'fish',a:'guppies',b:'goldfish',c:'tetras'},
 {owner:'A canteen',things:'drinks',a:'milk drinks',b:'juice drinks',c:'tea drinks'},
];
type SpendScene={who:string;pron:string;poss:string;what:string;a:string;b:string};
const SPEND_SCENES:SpendScene[]=[
 {who:'Mina',pron:'she',poss:'her',what:'savings',a:'a book',b:'a game'},
 {who:'Arjun',pron:'he',poss:'his',what:'pocket money',a:'a kite',b:'a snack'},
 {who:'Lena',pron:'she',poss:'her',what:'allowance',a:'a puzzle',b:'a notebook'},
];
const DENOMINATORS=[2,4,5,10,20,25];
const PERCENTS=[10,15,20,25,30,35,40,45];

function pickFractionPair(r:Rng):{n1:number;d1:number;n2:number;d2:number}{
 for(let k=0;k<200;k++){
  const d1=r.pick(DENOMINATORS),d2=r.pick(DENOMINATORS),n1=r.int(1,d1-1),n2=r.int(1,d2-1);
  if(gcd(n1,d1)!==1||gcd(n2,d2)!==1)continue;
  const sum=100*n1/d1+100*n2/d2;
  if(sum>=30&&sum<=90&&(n1!==n2||d1!==d2))return {n1,d1,n2,d2};
 }
 return {n1:1,d1:4,n2:1,d2:5};
}

export function makeRagQuestion(seed:number,index=0):Question{
 const s=Math.floor(Number.isFinite(seed)?seed:0),i=Math.max(0,Math.floor(index));
 const variant=((((s%4)+4)%4)+i)%4;
 const key=`${RAG_PATTERN.id}:${s}:${i}`;
 const r=new Rng(hashString(key));

 if(variant===0){
  const scene=r.pick(TWO_SCENES),p=r.pick(PERCENTS),total=20*r.int(10,60),gapPct=100-2*p,answer=total*gapPct/100;
  return {
   key,
   context:[`${scene.owner} has ${total} ${scene.things}.`,`${p}% of them are ${scene.a} and the rest are ${scene.b}.`],
   prompt:`How many more ${scene.b} than ${scene.a} are there?`,
   answer:String(answer),unit:scene.things,
   hint:'The rest is 100% minus the given percentage. Find the gap between the two percentages first.',
   explanation:`${scene.b} are ${100-p}% and ${scene.a} are ${p}%. The gap is ${gapPct}% of ${total}, which is ${answer}.`,
   workedSteps:[
    {text:`Find the percentage that is the rest.`,equation:`100% − ${p}% = ${100-p}%`},
    {text:'Find the gap between the two percentages.',equation:`${100-p}% − ${p}% = ${gapPct}%`},
    {text:'Find that percentage of the total.',equation:`${gapPct}% of ${total} = ${answer}`},
   ],
  };
 }

 if(variant===1){
  const scene=r.pick(SPEND_SCENES),{n1,d1,n2,d2}=pickFractionPair(r),p1=100*n1/d1,p2=100*n2/d2,answer=p1+p2;
  const cap=scene.pron[0].toUpperCase()+scene.pron.slice(1);
  return {
   key,
   context:[`${scene.who} spent ${n1}/${d1} of ${scene.poss} ${scene.what} on ${scene.a}.`,`${cap} spent ${n2}/${d2} of ${scene.poss} ${scene.what} on ${scene.b}.`],
   prompt:`What percentage of ${scene.poss} ${scene.what} did ${scene.pron} spend altogether?`,
   answer:String(answer),unit:'%',
   hint:'Change each fraction into a percentage out of 100, then add the two percentages.',
   explanation:`${n1}/${d1} = ${p1}% and ${n2}/${d2} = ${p2}%. Altogether ${p1}% + ${p2}% = ${answer}%.`,
   workedSteps:[
    {text:'Write the first fraction as a percentage.',equation:`${n1}/${d1} = ${p1}/100 = ${p1}%`},
    {text:'Write the second fraction as a percentage.',equation:`${n2}/${d2} = ${p2}/100 = ${p2}%`},
    {text:'Add the two shares of the same whole.',equation:`${p1}% + ${p2}% = ${answer}%`},
   ],
  };
 }

 if(variant===2){
  const scene=r.pick(THREE_SCENES);
  let a=10,b=15;
  for(let k=0;k<200;k++){
   a=r.pick(PERCENTS);b=r.pick(PERCENTS);
   if(a!==b&&100-a-b-a>=10)break;
   a=10;b=15;
  }
  const rest=100-a-b,gap=rest-a,total=100*r.int(2,12),onePct=total/100,count=onePct*gap;
  return {
   key,
   context:[`${scene.owner} has some ${scene.things}.`,`${a}% of them are ${scene.a}, ${b}% are ${scene.b} and the rest are ${scene.c}.`,`There are ${count} more ${scene.c} than ${scene.a}.`],
   prompt:`How many ${scene.things} are there altogether?`,
   answer:String(total),unit:scene.things,
   hint:'Find the percentage of the rest first. Then find the percentage gap that matches the count gap.',
   explanation:`${scene.c} are ${rest}% and ${scene.a} are ${a}%, a gap of ${gap}%. ${gap}% is ${count}, so 1% is ${onePct} and 100% is ${total}.`,
   workedSteps:[
    {text:'Find the percentage that is the rest.',equation:`100% − ${a}% − ${b}% = ${rest}%`},
    {text:'Find the percentage gap between the two groups.',equation:`${rest}% − ${a}% = ${gap}%`},
    {text:'Use the count gap to find 1%.',equation:`${count} ÷ ${gap} = ${onePct}`},
    {text:'Find the whole, which is 100%.',equation:`${onePct} × 100 = ${total}`},
   ],
  };
 }

 const scene=r.pick(TWO_SCENES),p=r.pick(PERCENTS),gap=100-2*p,total=100*r.int(2,12),onePct=total/100,count=onePct*gap;
 return {
  key,
  context:[`${scene.owner} has some ${scene.things}.`,`${p}% of them are ${scene.a} and the rest are ${scene.b}.`,`There are ${count} more ${scene.b} than ${scene.a}.`],
  prompt:`How many ${scene.things} are there altogether?`,
  answer:String(total),unit:scene.things,
  hint:'The rest is 100% minus the given percentage. The count gap matches the gap between the two percentages.',
  explanation:`${scene.b} are ${100-p}% and ${scene.a} are ${p}%, a gap of ${gap}%. ${gap}% is ${count}, so 1% is ${onePct} and 100% is ${total}.`,
  workedSteps:[
   {text:'Find the percentage that is the rest.',equation:`100% − ${p}% = ${100-p}%`},
   {text:'Find the percentage gap between the two groups.',equation:`${100-p}% − ${p}% = ${gap}%`},
   {text:'Use the count gap to find 1%.',equation:`${count} ÷ ${gap} = ${onePct}`},
   {text:'Find the whole, which is 100%.',equation:`${onePct} × 100 = ${total}`},
  ],
 };
}
