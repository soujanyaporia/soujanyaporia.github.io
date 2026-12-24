import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-weighted-category-fractions',
 level:5,
 title:'Weighted category fractions',
 objective:'Combine fractions of subgroups using group sizes, or work back to an original total.',
 skillIds:['P5.S.FRAC.06','P5.S.FRAC.05','P4.S.FRAC.03'],
 canonicalPatternId:'p5-weighted-category-fractions',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const frac=(n:number,d:number)=>{const g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const properFraction=(r:Rng,denominators:number[])=>{
 const d=r.pick(denominators);
 const options=Array.from({length:d-1},(_,i)=>i+1).filter(n=>gcd(n,d)===1);
 return {n:r.pick(options),d};
};

const boxThemes=[
 {item:'balls',group:'tray',colour:'blue'},
 {item:'marbles',group:'bag',colour:'green'},
 {item:'beads',group:'jar',colour:'red'},
];
const nestedThemes=[
 {place:'At a party',thing:'balloons',shapeA:'heart-shaped',shapeB:'round',c1:'pink',c2:'red'},
 {place:'At a fair',thing:'stickers',shapeA:'star-shaped',shapeB:'round',c1:'gold',c2:'silver'},
 {place:'In a shop',thing:'candles',shapeA:'tall',shapeB:'short',c1:'white',c2:'yellow'},
];
const removalThemes=[
 {who:'A shop',thing:'ribbons',c1:'red',c2:'blue'},
 {who:'A florist',thing:'flowers',c1:'pink',c2:'white'},
 {who:'A stall',thing:'caps',c1:'green',c2:'black'},
];

/** Original configurations: every given is visible in the context and prompt. */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((Math.trunc(seed)+index)%3)+3)%3;
 const make=(context:string[],prompt:string,answer:string,hint:string,steps:string[],extra:Partial<Question>={}):Question=>({
  key:`${RAG_PATTERN.id}:${seed}:${index}`,context,prompt,answer,hint,
  workedSteps:steps.map(text=>({text})),explanation:steps.join(' '),...extra,
 });

 if(variant===0){
  const t=r.pick(boxThemes),m=r.pick([2,3,4]),dens=[3,4,5,6,8];
  const fa=properFraction(r,dens);
  let fb=properFraction(r,dens);
  for(let i=0;i<20&&fa.n*fb.d===fb.n*fa.d;i++)fb=properFraction(r,dens);
  const G=cap(t.group);
  const sum=m*fa.n*fb.d+fb.n*fa.d,sumDen=fa.d*fb.d,answer=frac(sum,sumDen*(m+1));
  return make(
   [`${G} A holds ${m} times as many ${t.item} as ${G} B.`,`In ${G} A, ${fa.n}/${fa.d} of the ${t.item} are ${t.colour}.`,`In ${G} B, ${fb.n}/${fb.d} of the ${t.item} are ${t.colour}.`],
   `What fraction of all the ${t.item} in both ${t.group}s are ${t.colour}? Give your answer in simplest form.`,
   answer,
   `Let ${G} B be 1 unit, then ${G} A is ${m} units. Find the ${t.colour} part of each, add, and divide by the total units.`,
   [
    `Let ${G} B be 1 unit. Then ${G} A is ${m} units, and both ${t.group}s hold ${m+1} units.`,
    `${t.colour} ${t.item} in units: ${m} × ${fa.n}/${fa.d} + ${fb.n}/${fb.d} = ${frac(sum,sumDen)}.`,
    `Share of all ${t.item}: ${frac(sum,sumDen)} ÷ ${m+1} = ${answer}.`,
   ],
   {requireSimplified:true},
  );
 }

 if(variant===1){
  const t=r.pick(nestedThemes);
  const b=r.pick([5,6,8,9,10]),aOptions=Array.from({length:b-1},(_,i)=>i+1).filter(n=>gcd(n,b)===1),a=r.pick(aOptions);
  const pf=properFraction(r,[3,4,5]),k=r.int(2,5);
  const total=b*pf.d*k,shapeA=a*pf.d*k,pinkA=a*pf.n*k;
  const pinkB=r.int(1,(b-a)*pf.d-1)*k,pink=pinkA+pinkB,answer=frac(pink,total);
  return make(
   [`${t.place}, there are ${total} ${t.thing}.`,`${a}/${b} of the ${t.thing} are ${t.shapeA} and the rest are ${t.shapeB}.`,`Of the ${t.shapeA} ${t.thing}, ${pf.n}/${pf.d} are ${t.c1} and the rest are ${t.c2}.`,`Of the ${t.shapeB} ${t.thing}, ${pinkB} are ${t.c1} and the rest are ${t.c2}.`],
   `What fraction of all the ${t.thing} are ${t.c1}? Give your answer in simplest form.`,
   answer,
   `Find how many ${t.shapeA} ${t.thing} there are, then how many of them are ${t.c1}. Add the ${t.c1} ${t.shapeB} ones.`,
   [
    `${t.shapeA} ${t.thing}: ${a}/${b} × ${total} = ${shapeA}.`,
    `${t.c1} ${t.shapeA} ${t.thing}: ${pf.n}/${pf.d} × ${shapeA} = ${pinkA}.`,
    `All ${t.c1} ${t.thing}: ${pinkA} + ${pinkB} = ${pink}.`,
    `Fraction: ${pink}/${total} = ${answer}.`,
   ],
   {requireSimplified:true},
  );
 }

 const t=r.pick(removalThemes);
 const part=properFraction(r,[5,6,7,8,9,10]),s1=properFraction(r,[3,4,5]),s2=properFraction(r,[3,4,5]),k=r.int(1,4);
 const total=part.d*s1.d*s2.d*k;
 const first=part.n*s1.d*s2.d*k,second=(part.d-part.n)*s1.d*s2.d*k;
 const left=first-first*s1.n/s1.d+second-second*s2.n/s2.d;
 const restN=part.d-part.n;
 const keptNum=part.n*(s1.d-s1.n)*s2.d+restN*(s2.d-s2.n)*s1.d,keptDen=part.d*s1.d*s2.d;
 return make(
  [`${t.who} had some ${t.thing}. ${part.n}/${part.d} of them were ${t.c1} and the rest were ${t.c2}.`,`It sold ${s1.n}/${s1.d} of the ${t.c1} ${t.thing} and ${s2.n}/${s2.d} of the ${t.c2} ${t.thing}.`,`${left} ${t.thing} were left.`],
  `How many ${t.thing} were there at first?`,
  String(total),
  `Find what fraction of the original ${t.thing} stays unsold in each colour, add them, then use the number left.`,
  [
   `The ${t.c1} ${t.thing} were ${part.n}/${part.d} of the total, so the ${t.c2} ones were ${frac(restN,part.d)} of the total.`,
   `${t.c1} left: ${part.n}/${part.d} × ${frac(s1.d-s1.n,s1.d)} = ${frac(part.n*(s1.d-s1.n),part.d*s1.d)} of the total.`,
   `${t.c2} left: ${frac(restN,part.d)} × ${frac(s2.d-s2.n,s2.d)} = ${frac(restN*(s2.d-s2.n),part.d*s2.d)} of the total.`,
   `Together, ${frac(keptNum,keptDen)} of the total is left, and that is ${left} ${t.thing}.`,
   `${left} ÷ ${frac(keptNum,keptDen)} = ${total}.`,
  ],
  {unit:t.thing},
 );
}
