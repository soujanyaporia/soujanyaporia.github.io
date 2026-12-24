import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p3-fraction-changes-missing-amount',
 level:3,
 title:'Missing amount after fraction changes',
 objective:'Use related fractions to find a missing spill, or the starting amount after an addition and a use, and give a fraction in simplest form.',
 skillIds:['P3.S.FRAC.05','P3.S.FRAC.02','P3.S.FRAC.01'],
 canonicalPatternId:'p3-missing-amount-in-fraction-changes',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const frac=(n:number,d:number)=>{const g=gcd(n,d);return `${n/g}/${d/g}`;};
const DENOMINATORS=[6,8,10,12];
const NAMES=['Mina','Farid','Lena','Jun Wei','Priya','Tariq'];
const ITEMS:[string,'litre'|'kg'][]=[['milk','litre'],['orange juice','litre'],['paint','litre'],['rice','kg'],['sugar','kg'],['flour','kg']];

interface LossCase{d:number;den:number;n:number;usedN:number;left:number;spill:number}
interface StartCase{d:number;b:{n:number;den:number;N:number};c:{n:number;den:number;N:number};e:{n:number;den:number;N:number};x:number}

/** Whole amount, one related fraction used, one fraction left; every given is in simplest form. */
const lossCases:LossCase[]=(()=>{
 const out:LossCase[]=[];
 for(const d of DENOMINATORS)for(let den=2;den<d;den++){
  if(d%den)continue;
  for(let n=1;n<den;n++){
   if(gcd(n,den)!==1)continue;
   const usedN=n*d/den;
   for(let left=1;left<d-usedN;left++){
    if(gcd(left,d)!==1)continue;
    out.push({d,den,n,usedN,left,spill:d-usedN-left});
   }
  }
 }
 return out;
})();

/** Start + bought − used = left, all amounts within one whole, at least two denominators. */
const startCases:StartCase[]=(()=>{
 const out:StartCase[]=[];
 for(const d of DENOMINATORS){
  const options:{n:number;den:number;N:number}[]=[];
  for(let den=2;den<=d;den++){
   if(d%den)continue;
   for(let n=1;n<den;n++)if(gcd(n,den)===1)options.push({n,den,N:n*d/den});
  }
  for(const b of options)for(const c of options)for(const e of options){
   const x=e.N+c.N-b.N;
   if(x<1||x+b.N>=d)continue;
   if(new Set([b.den,c.den,e.den]).size<2)continue;
   out.push({d,b,c,e,x});
  }
 }
 return out;
})();

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p3-fraction-changes-missing-amount-v1:${seed}:${index}`));
 const variant=(Math.abs(Math.trunc(seed))+Math.abs(Math.trunc(index)))%2;
 const name=r.pick(NAMES),[item,u]=r.pick(ITEMS);
 const unitLabel=u==='litre'?'litres':'kg';
 const key=`rag-${RAG_PATTERN.id}:${seed}:${index}`;
 if(variant===0){
  const c=r.pick(lossCases),used=frac(c.n,c.den),left=frac(c.left,c.d),answer=frac(c.spill,c.d),removed=c.usedN+c.left;
  const steps:{text:string;equation?:string}[]=[
   {text:'Write the amount used with the same denominator as the amount left.',equation:`${used} = ${c.usedN}/${c.d}`},
   {text:'Add the amount used and the amount left.',equation:`${c.usedN}/${c.d} + ${c.left}/${c.d} = ${removed}/${c.d}`},
   {text:'Subtract this from the whole amount to find what was spilled.',equation:`1 − ${removed}/${c.d} = ${c.d}/${c.d} − ${removed}/${c.d} = ${c.spill}/${c.d}`},
  ];
  if(answer!==`${c.spill}/${c.d}`)steps.push({text:'Write the answer in simplest form.',equation:`${c.spill}/${c.d} = ${answer}`});
  steps.push({text:'Check that used, spilled and left make the whole amount.',equation:`${c.usedN}/${c.d} + ${c.spill}/${c.d} + ${c.left}/${c.d} = ${c.d}/${c.d} = 1`});
  return {
   key,
   context:[`${name} bought 1 ${u} of ${item}.`,`First, ${name} used ${used} ${u}. Then some ${item} was spilled.`,`Afterwards, ${left} ${u} of ${item} was left.`],
   prompt:`How much ${item} was spilled? Give your answer as a fraction in simplest form.`,
   answer,requireSimplified:true,unit:unitLabel,
   hint:'Write all the fractions with the same denominator. Take away what was used and what was left from the whole amount.',
   workedSteps:steps,explanation:steps.map(s=>`${s.text} ${s.equation??''}`.trim()).join(' '),
  };
 }
 const c=r.pick(startCases),b=frac(c.b.n,c.b.den),used=frac(c.c.n,c.c.den),left=frac(c.e.n,c.e.den),answer=frac(c.x,c.d),afterBuying=c.x+c.b.N;
 const steps:{text:string;equation?:string}[]=[
  {text:'Write every amount with the same denominator.',equation:`bought ${b} = ${c.b.N}/${c.d}; used ${used} = ${c.c.N}/${c.d}; left ${left} = ${c.e.N}/${c.d}`},
  {text:'Work backwards. Before the amount was used, there was the amount left plus the amount used.',equation:`${c.e.N}/${c.d} + ${c.c.N}/${c.d} = ${c.e.N+c.c.N}/${c.d}`},
  {text:'Before the new amount was bought, take away the amount bought.',equation:`${c.e.N+c.c.N}/${c.d} − ${c.b.N}/${c.d} = ${c.x}/${c.d}`},
 ];
 if(answer!==`${c.x}/${c.d}`)steps.push({text:'Write the answer in simplest form.',equation:`${c.x}/${c.d} = ${answer}`});
 steps.push({text:'Check by going forward: start, add the amount bought, then take away the amount used.',equation:`${c.x}/${c.d} + ${c.b.N}/${c.d} = ${afterBuying}/${c.d}; ${afterBuying}/${c.d} − ${c.c.N}/${c.d} = ${c.e.N}/${c.d}`});
 return {
  key,
  context:[`${name} had some ${item} at first.`,`${name} bought another ${b} ${u} of ${item}.`,`Then ${name} used ${used} ${u} of the ${item}.`,`Now ${left} ${u} of ${item} is left.`],
  prompt:`How much ${item} did ${name} have at first? Give your answer as a fraction in simplest form.`,
  answer,requireSimplified:true,unit:unitLabel,
  hint:'Work backwards from the amount left. Undo the use first, then undo the amount that was bought.',
  workedSteps:steps,explanation:steps.map(s=>`${s.text} ${s.equation??''}`.trim()).join(' '),
 };
}
