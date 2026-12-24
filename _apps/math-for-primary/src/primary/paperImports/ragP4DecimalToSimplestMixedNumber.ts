import {Rng,hashString} from '../../engine/random';
import type {Question,Proof} from '../generate';

export const RAG_PATTERN = {
 id:'rag-p4-decimal-to-simplest-mixed-number',
 level:4,
 title:'Write a decimal as a simplest mixed number',
 objective:'Write a decimal greater than 1 as a mixed number whose fraction part is in simplest form.',
 skillIds:['P4.S.DEC.08','P4.S.FRAC.02'],
 canonicalPatternId:'p4-decimal-to-simplest-mixed-number',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const BANNED=new Set(['3.08','1.75']);
type Variant={places:1|2|3;zeroTenths:boolean};
const VARIANTS:Variant[]=[
 {places:1,zeroTenths:false},
 {places:2,zeroTenths:false},
 {places:2,zeroTenths:true},
 {places:3,zeroTenths:false},
];
const placeName=(places:number)=>places===1?'tenths':places===2?'hundredths':'thousandths';

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=VARIANTS[(((seed+index)%4)+4)%4];
 const places=variant.places,den=10**places;
 const candidates:number[]=[];
 for(let n=1;n<den;n++){
  if(places>1&&n%10===0)continue;
  if(places===2&&(variant.zeroTenths?n>=10:n<10))continue;
  if(gcd(n,den)>1)candidates.push(n);
 }
 const num=r.pick(candidates);
 let whole=r.int(1,9);
 const text=(w:number)=>`${w}.${String(num).padStart(places,'0')}`;
 if(BANNED.has(text(whole)))whole=whole===9?2:whole+1;
 const display=text(whole);
 const g=gcd(num,den),sn=num/g,sd=den/g;
 const answer=`${whole} ${sn}/${sd}`;
 const fracDecimal=`0.${String(num).padStart(places,'0')}`;
 const proof:Proof={op:'+',a:whole,b:{op:'/',a:num,b:den}};
 return {
  key:`${RAG_PATTERN.id}:${seed}:${index}`,
  prompt:'Write this decimal as a mixed number. The fraction part must be in simplest form.',
  display,
  answer,
  requireMixed:true,
  requireSimplified:true,
  hint:'Keep the whole number. Write the digits after the decimal point over 10, 100 or 1000. Then simplify the fraction.',
  explanation:`${display} = ${whole} and ${fracDecimal}. ${fracDecimal} = ${num}/${den} = ${sn}/${sd}, so ${display} = ${answer}.`,
  proof,
  workedSteps:[
   {text:`Keep the whole part ${whole}. The decimal part is ${num} ${placeName(places)}.`,equation:`${fracDecimal} = ${num}/${den}`},
   {text:`Divide the top and bottom by their greatest common factor, ${g}.`,equation:`${num}/${den} = ${sn}/${sd}`},
   {text:'Write the whole number and the simplified fraction together.',equation:`${display} = ${answer}`},
  ],
 };
}
