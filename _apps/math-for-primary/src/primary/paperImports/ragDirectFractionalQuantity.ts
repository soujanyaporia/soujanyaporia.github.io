import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN = {
 id:'p5-rag-direct-fractional-quantity',
 level:5,
 title:'Find the rest using a fraction of a total',
 objective:'Multiply a total (a time converted to minutes, or equal groups) by the complementary fraction to find the rest.',
 skillIds:['P5.S.FRAC.05','P4.S.FRAC.03'],
 canonicalPatternId:'p5-direct-fractional-quantity',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const TIME_SCENES=[
 {who:'Ravi',place:'a sports camp',a:'swimming',b:'ball games'},
 {who:'Mei',place:'the library',a:'reading',b:'writing'},
 {who:'Aisha',place:'a music class',a:'scales',b:'songs'},
 {who:'Ben',place:'an art club',a:'painting',b:'clay work'},
];
const GROUP_SCENES=[
 {who:'Siti',noun:'flowers',cont:'vases',a:'roses',b:'tulips'},
 {who:'Chen',noun:'beads',cont:'bags',a:'red',b:'blue'},
 {who:'Hana',noun:'apples',cont:'baskets',a:'green',b:'red'},
 {who:'Kumar',noun:'cards',cont:'packs',a:'animal cards',b:'plant cards'},
];

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-direct-fractional-quantity:${seed}:${index}`));
 const key=`rag-p5-direct-fractional-quantity:${seed}:${index}`;
 const timeVariant=r.int(0,1)===0;
 const d=r.pick(timeVariant?[3,4,5,6,10]:[3,4,5,6,8]);
 const numerators=Array.from({length:d-1},(_,i)=>i+1).filter(n=>gcd(n,d)===1);
 const n=r.pick(numerators),rest=d-n;
 if(timeVariant){
  const scene=r.pick(TIME_SCENES),hours=r.int(1,3),total=hours*60,part=total/d,answer=part*rest;
  const label=`${hours} hour${hours>1?'s':''}`;
  return {key,
   context:[`${scene.who} spends ${label} at ${scene.place} each morning.`,`${n}/${d} of that time is used for ${scene.a}, and the rest is used for ${scene.b}.`],
   prompt:`How many minutes are used for ${scene.b}?`,answer:String(answer),unit:'min',
   hint:`Change the hours to minutes. The rest is ${rest}/${d} of the time, so find one equal part first.`,
   explanation:`${n}/${d} is used for ${scene.a}, so the rest is ${rest}/${d}. ${total} ÷ ${d} × ${rest} = ${answer} minutes.`,
   workedSteps:[
    {text:'Change the total time to minutes.',equation:`${hours} h = ${total} min`},
    {text:`The rest is ${rest} out of ${d} equal parts. Find one part.`,equation:`${total} ÷ ${d} = ${part}`},
    {text:`Multiply one part by ${rest}.`,equation:`${part} × ${rest} = ${answer}`},
   ]};
 }
 const scene=r.pick(GROUP_SCENES),groups=r.int(3,8);
 let size=r.int(4,10);
 for(let k=0;k<=d;k++){if(groups*(size+k)%d===0){size+=k;break;}}
 const total=groups*size,part=total/d,answer=part*rest;
 return {key,
  context:[`${scene.who} put ${size} ${scene.noun} in each of ${groups} ${scene.cont}.`,`${n}/${d} of all the ${scene.noun} were ${scene.a} and the rest were ${scene.b}.`],
  prompt:`How many ${scene.noun} were ${scene.b}?`,answer:String(answer),unit:scene.noun,
  hint:`Find the total number first. The rest is ${rest}/${d} of the total.`,
  explanation:`${groups} × ${size} = ${total} altogether. The rest is ${rest}/${d}, so ${total} ÷ ${d} × ${rest} = ${answer}.`,
  workedSteps:[
   {text:'Find the total number in all the equal groups.',equation:`${groups} × ${size} = ${total}`},
   {text:`The rest is ${rest} out of ${d} equal parts. Find one part.`,equation:`${total} ÷ ${d} = ${part}`},
   {text:`Multiply one part by ${rest}.`,equation:`${part} × ${rest} = ${answer}`},
  ]};
}
