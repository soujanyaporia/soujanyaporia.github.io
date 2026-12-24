import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original variants on decimal subtraction: place-value quantities, a three-way comparison and two successive decreases. */
export const RAG_PATTERN = {
 id:'p5-decimal-place-value-and-successive-changes',
 level:5,
 title:'Decimal differences and successive changes',
 objective:'Add and subtract decimals, including place-value quantities, a comparison through a middle amount and two successive decreases.',
 skillIds:['P4.S.DEC.05','P4.S.DEC.01'],
 canonicalPatternId:'p5-decimal-addition-subtraction-successive-changes',
};

const NAMES=['Mei','Ravi','Aisha','Ben','Chen','Dina','Farid','Grace'];
/** Amounts are whole numbers of hundredths, so no floating-point error can reach an answer. */
const trim=(h:number)=>{const whole=Math.floor(h/100),frac=h%100;return frac===0?String(whole):`${whole}.${String(frac).padStart(2,'0').replace(/0$/,'')}`;};
const two=(h:number)=>`${Math.floor(h/100)}.${String(h%100).padStart(2,'0')}`;

export function makeRagQuestion(seed:number,index=0):Question{
 const id=`rag-p5-decimal-changes:${seed}:${index}`;
 const r=new Rng(hashString(id));
 const variant=(((seed+index)%3)+3)%3;
 const key=id;

 if(variant===0){
  const bigUnits=[{name:'tens',f:1000,min:12,max:95},{name:'hundreds',f:10000,min:2,max:9}];
  const smallUnits=[{name:'tenths',f:10,max:49},{name:'hundredths',f:1,max:99}];
  const big=r.pick(bigUnits),small=r.pick(smallUnits);
  const k=r.int(big.min,big.max);
  let m=r.int(3,small.max);if(m%10===0)m+=1;
  const bigH=k*big.f,smallH=m*small.f,ans=bigH-smallH;
  return {key,prompt:`How much greater is ${k} ${big.name} than ${m} ${small.name}?`,answer:trim(ans),
   hint:'Change each amount into an ordinary number first. Then subtract with the decimal points lined up.',
   explanation:`${k} ${big.name} = ${trim(bigH)} and ${m} ${small.name} = ${trim(smallH)}. ${trim(bigH)} − ${trim(smallH)} = ${trim(ans)}.`,
   workedSteps:[
    {text:`Write ${k} ${big.name} as a number.`,equation:`${k} ${big.name} = ${trim(bigH)}`},
    {text:`Write ${m} ${small.name} as a decimal.`,equation:`${m} ${small.name} = ${trim(smallH)}`},
    {text:'Subtract the smaller amount from the greater amount.',equation:`${trim(bigH)} − ${trim(smallH)} = ${trim(ans)}`},
   ]};
 }

 if(variant===1){
  const [A,B,C]=r.shuffle([...NAMES]).slice(0,3);
  const a=r.int(250,900);let x=r.int(5,90),y=r.int(5,90);if(x%10===0)x+=1;if(y%10===0)y+=1;
  const aMore=r.chance(.5),cMore=r.chance(.5);
  const bH=aMore?a-x:a+x,cH=cMore?bH+y:bH-y;
  const scenes=[
   {unit:'km',base:(p:string,v:string)=>`${p} walked ${v} km.`,cmp:(p:string,v:string,more:boolean,q:string)=>`${p} walked ${v} km ${more?'further':'less'} than ${q}.`,ask:(c:string)=>`How far did ${c} walk?`},
   {unit:'kg',base:(p:string,v:string)=>`${p} bought ${v} kg of rice.`,cmp:(p:string,v:string,more:boolean,q:string)=>`${p} bought ${v} kg ${more?'more':'less'} rice than ${q}.`,ask:(c:string)=>`How much rice did ${c} buy?`},
   {unit:'m',base:(p:string,v:string)=>`${p}’s ribbon is ${v} m long.`,cmp:(p:string,v:string,more:boolean,q:string)=>`${p}’s ribbon is ${v} m ${more?'longer':'shorter'} than ${q}’s.`,ask:(c:string)=>`How long is ${c}’s ribbon?`},
  ];
  const s=r.pick(scenes);
  return {key,context:[s.base(A,two(a)),s.cmp(A,two(x),aMore,B),s.cmp(C,two(y),cMore,B)],prompt:s.ask(C),answer:trim(cH),unit:s.unit,
   hint:`Both comparisons use ${B}, so find ${B}’s amount first.`,
   explanation:`${B}: ${two(a)} ${aMore?'−':'+'} ${two(x)} = ${two(bH)}. ${C}: ${two(bH)} ${cMore?'+':'−'} ${two(y)} = ${two(cH)}.`,
   workedSteps:[
    {text:`${A} has ${aMore?'more':'less'} than ${B}, so ${aMore?'subtract':'add'} to find ${B}’s amount.`,equation:`${two(a)} ${aMore?'−':'+'} ${two(x)} = ${two(bH)}`},
    {text:`${C} has ${cMore?'more':'less'} than ${B}, so ${cMore?'add':'subtract'} ${C}’s difference.`,equation:`${two(bH)} ${cMore?'+':'−'} ${two(y)} = ${two(cH)}`},
   ]};
 }

 const start=r.int(500,1400),d1=r.int(5,30)*10;let d2=r.int(11,150);if(d2%10===0)d2+=1;
 const mid=start-d1,ans=mid-d2;
 const scenes=[
  {unit:'l',ctx:[`A tank had ${trim(start)} l of water.`,`${trim(d1)} l was used in the morning.`,`${trim(d2)} l was used in the afternoon.`],ask:'How much water is left in the tank?'},
  {unit:'m',ctx:[`A roll of ribbon is ${trim(start)} m long.`,`${trim(d1)} m is cut off for a gift.`,`Then ${trim(d2)} m is cut off for a card.`],ask:'How long is the ribbon that is left?'},
  {unit:'kg',ctx:[`A baker had ${trim(start)} kg of flour.`,`${trim(d1)} kg was used for bread.`,`${trim(d2)} kg was used for cakes.`],ask:'How much flour is left?'},
 ];
 const s=r.pick(scenes);
 return {key,context:s.ctx,prompt:s.ask,answer:trim(ans),unit:s.unit,
  hint:'Line up the decimal points. Subtract the first amount, then subtract the second amount.',
  explanation:`${trim(start)} − ${trim(d1)} = ${trim(mid)}. ${trim(mid)} − ${trim(d2)} = ${trim(ans)}.`,
  workedSteps:[
   {text:'Take away the first amount.',equation:`${trim(start)} − ${trim(d1)} = ${trim(mid)}`},
   {text:'Take away the second amount from what is left.',equation:`${trim(mid)} − ${trim(d2)} = ${trim(ans)}`},
  ]};
}
