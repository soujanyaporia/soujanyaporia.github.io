import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p6s-rag-linked-ratio-quantities',
 level:6,
 title:'Find quantities from linked ratios',
 objective:'Link ratios through a shared term, value one unit from a known amount and find the requested quantity',
 skillIds:['P6.S.RATIO.01','P6.S.RATIO.03'],
 canonicalPatternId:'p6-linked-ratio-quantities',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const VARIANTS=['chain-multiples','pair-difference','linked-share-total','shared-term-total'] as const;

// [a, b, m, c]: A:B = a:b with a<b, A+B = m times C, and C = c units.
const PAIR_CASES:[number,number,number,number][]=[];
for(let m=2;m<=4;m++)for(let c=2;c<=6;c++){const s=m*c;for(let a=1;a<s;a++){const b=s-a;if(a<b&&gcd(a,b)===1)PAIR_CASES.push([a,b,m,c]);}}

// [a, b, c, d]: A:B = a:b and B:(A+C) = c:d, with C a positive number of units.
const LINK_CASES:[number,number,number,number][]=[];
for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=6;c++)for(let d=1;d<=6;d++){
 if(gcd(a,b)!==1||gcd(c,d)!==1)continue;
 const diff=d*b-a*c;
 if(diff>=1&&diff<=6)LINK_CASES.push([a,b,c,d]);
}

// [a, b, c, d]: red:blue = a:b and blue:green = c:d.
const TERM_CASES:[number,number,number,number][]=[];
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)for(let d=1;d<=6;d++){
 if(gcd(a,b)===1&&gcd(c,d)===1&&!(a===b&&c===d))TERM_CASES.push([a,b,c,d]);
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-linked-ratio-quantities:${seed}:${index}`));
 const variant=VARIANTS[(Math.abs(Math.trunc(seed))+index)%VARIANTS.length];
 const key=`rag-linked-ratio-quantities:${seed}:${index}`;
 const make=(context:string[],prompt:string,answer:number,hint:string,steps:string[],unit:string):Question=>({key,context,prompt,answer:String(answer),unit,hint,workedSteps:steps.map(text=>({text})),explanation:steps.join(' ')});

 if(variant==='chain-multiples'){
  const k1=r.int(2,4),k2=r.int(2,5),u=r.int(2,15),units=1+k2+k1*k2,total=units*u;
  const food=r.pick(['rice','flour','sugar']);
  return make(
   [`${total} kg of ${food} is packed into three bags.`,`Bag 1 is ${k1} times as heavy as Bag 2.`,`Bag 2 is ${k2} times as heavy as Bag 3.`],
   'What is the mass of Bag 2 in kg?',k2*u,
   'Let Bag 3 be 1 unit. Work out how many units Bag 2 and Bag 1 are, then share the total.',
   [`Bag 3 is 1 unit. Bag 2 is ${k2} units. Bag 1 is ${k1} × ${k2} = ${k1*k2} units.`,`Total units: 1 + ${k2} + ${k1*k2} = ${units}.`,`1 unit = ${total} ÷ ${units} = ${u} kg, so Bag 2 = ${k2} × ${u} = ${k2*u} kg.`],'kg');
 }

 if(variant==='pair-difference'){
  const [a,b,m,c]=r.pick(PAIR_CASES),u=r.int(2,30),known=(a+c)*u;
  const [A,B,C]=r.pick([['Ana','Ben','Cara'],['Dev','Eli','Fay'],['Gus','Hana','Ivan']]);
  const thing=r.pick(['stickers','marbles','cards']);
  return make(
   [`${A} and ${B} have some ${thing}. ${A}'s number to ${B}'s number is ${a} : ${b}.`,`Together, ${A} and ${B} have ${m} times as many ${thing} as ${C}.`,`${A} and ${C} have ${known} ${thing} altogether.`],
   `How many more ${thing} does ${B} have than ${A}?`,(b-a)*u,
   `Give ${A} ${a} units and ${B} ${b} units. Then find ${C} in the same units.`,
   [`${A} is ${a} units and ${B} is ${b} units, so together they are ${a+b} units.`,`${C} is ${a+b} ÷ ${m} = ${c} units.`,`${A} and ${C}: ${a} + ${c} = ${a+c} units = ${known}, so 1 unit = ${u}.`,`${B} − ${A} = ${b-a} units = ${b-a} × ${u} = ${(b-a)*u}.`],thing);
 }

 if(variant==='linked-share-total'){
  const [a,b,c,d]=r.pick(LINK_CASES),s=r.int(2,12),diff=d*b-a*c,paul=diff*s,total=(c+d)*b*s;
  const [A,B,C]=r.pick([['Mei','Noor','Paul'],['Lia','Omar','Raj'],['Tina','Uma','Vic']]);
  return make(
   [`${A}, ${B} and ${C} share some money.`,`${A}'s share to ${B}'s share is ${a} : ${b}.`,`${B}'s share to the total of ${A}'s and ${C}'s shares is ${c} : ${d}.`,`${C} receives $${paul}.`],
   'How much money is shared altogether?',total,
   `Make ${B}'s share the same number of units in both ratios.`,
   [`Match ${B}: ${A}:${B} = ${a*c}:${b*c} and ${B}:(${A}+${C}) = ${b*c}:${b*d}.`,`${A} is ${a*c} units, ${B} is ${b*c} units and ${A} + ${C} is ${b*d} units, so ${C} is ${b*d} − ${a*c} = ${diff} units.`,`${diff} units = $${paul}, so 1 unit = $${s}.`,`Total = ${b*c} + ${b*d} = ${(c+d)*b} units = ${(c+d)*b} × ${s} = $${total}.`],'dollars');
 }

 const [a,b,c,d]=r.pick(TERM_CASES),u=r.int(2,9),known=b*d*u,parts=a*c+b*c+b*d,total=parts*u;
 const thing=r.pick(['counters','beads','buttons']);
 return make(
  [`A box holds red, blue and green ${thing}.`,`The ratio of red ${thing} to blue ${thing} is ${a} : ${b}.`,`The ratio of blue ${thing} to green ${thing} is ${c} : ${d}.`,`There are ${known} green ${thing}.`],
  `How many ${thing} are in the box altogether?`,total,
  'Make the blue part the same in both ratios, then join them into one ratio.',
  [`Match blue: red:blue = ${a*c}:${b*c} and blue:green = ${b*c}:${b*d}.`,`Red:blue:green = ${a*c}:${b*c}:${b*d}, which is ${parts} units in all.`,`Green is ${b*d} units = ${known}, so 1 unit = ${u}.`,`Total = ${parts} × ${u} = ${total}.`],thing);
}
