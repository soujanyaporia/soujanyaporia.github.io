import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'rag-p6-fraction-add-subtract-conversion',
 level:6,
 title:'Add and subtract fractions, including grams to kilograms',
 objective:'Use common denominators to add and subtract fractions or mixed numbers, including a remainder given in grams, and give the answer in simplest form.',
 skillIds:['P4.S.FRAC.04','P5.S.FRAC.04'],
 canonicalPatternId:'p6-fraction-add-subtract-conversion',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lcm=(a:number,b:number)=>a/gcd(a,b)*b;
const fr=(n:number,d:number)=>`${n}/${d}`;
const properNumerators=(d:number)=>Array.from({length:d-1},(_,i)=>i+1).filter(n=>gcd(n,d)===1);
function simplest(n:number,d:number):string{
 const k=gcd(n,d),a=n/k,b=d/k,whole=Math.floor(a/b),rem=a%b;
 return rem===0?String(whole):whole>0?`${whole} ${rem}/${b}`:`${rem}/${b}`;
}
function search<T>(attempt:()=>T|null,fallback:T):T{
 for(let i=0;i<300;i++){const value=attempt();if(value)return value;}
 return fallback;
}
function finalStep(n:number,d:number,answer:string){
 const done=gcd(n,d)===1&&n<d;
 return {text:done?'This fraction is already in simplest form.':'Simplify, and write any whole-number part separately.',equation:done?answer:`${fr(n,d)} = ${answer}`};
}
type Mixed={w:number;n:number;d:number};
const mixedText=(m:Mixed)=>`${m.w} ${m.n}/${m.d}`;

/** Three variants chosen from seed and index: story add-then-subtract, gram remainder, mixed-number sum minus a number. */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=((((Math.trunc(seed)%3)+3)%3)+index)%3;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const who=r.pick(['Lina','Omar','Priya','Kai']);

 if(variant===0){
  const liquid=r.pick(['juice','milk','soup']);
  const v=search<{d1:number;d2:number;a:number;b:number;c:number}>(()=>{
   const d1=r.pick([4,6,8,10,12]),d2=r.pick([3,5,7,9]),a=r.pick(properNumerators(d1)),b=r.pick(properNumerators(d2)),c=r.pick(properNumerators(d1));
   const L=lcm(d1,d2),N=(a-c)*(L/d1)+b*(L/d2);
   return a!==c&&N>0&&N%L!==0?{d1,d2,a,b,c}:null;
  },{d1:8,d2:5,a:3,b:3,c:5});
  const {d1,d2,a,b,c}=v,L=lcm(d1,d2),x=a*L/d1,y=b*L/d2,z=c*L/d1,N=x+y-z,answer=simplest(N,L);
  const last=finalStep(N,L,answer);
  const workedSteps=[
   {text:`Both denominators go into ${L}, so write every fraction with denominator ${L}.`,equation:`${fr(a,d1)} = ${fr(x,L)}, ${fr(b,d2)} = ${fr(y,L)}, ${fr(c,d1)} = ${fr(z,L)}`},
   {text:'Add the amount poured in, then subtract the amount poured out.',equation:`${fr(x,L)} + ${fr(y,L)} − ${fr(z,L)} = ${fr(N,L)}`},
   last,
  ];
  return {key,context:[`A jug has ${fr(a,d1)} l of ${liquid} at first.`,`${who} pours in ${fr(b,d2)} l more.`,`Then ${fr(c,d1)} l is poured out for the guests.`],prompt:`How much ${liquid} is in the jug now? Give your answer in simplest form.`,answer,unit:'l',requireSimplified:true,hint:'Write all the fractions with the same denominator. Add the amount poured in and subtract the amount poured out.',explanation:`${fr(x,L)} + ${fr(y,L)} − ${fr(z,L)} = ${fr(N,L)} = ${answer} l.`,workedSteps};
 }

 if(variant===1){
  const item=r.pick(['rice','flour','sugar']);
  const v=search<{d1:number;d2:number;n1:number;n2:number;g:number}>(()=>{
   const d1=r.pick([2,4,5,8,10]),d2=r.pick([2,4,5,8,10]);
   if(d1===d2)return null;
   const n1=r.pick(properNumerators(d1)),n2=r.pick(properNumerators(d2)),g=r.int(1,19)*50;
   const k=gcd(g,1000),den3=1000/k,L=lcm(lcm(d1,d2),den3),N=n1*L/d1+n2*L/d2+(g/k)*L/den3;
   return N%L!==0?{d1,d2,n1,n2,g}:null;
  },{d1:4,d2:5,n1:1,n2:1,g:350});
  const {d1,d2,n1,n2,g}=v,k=gcd(g,1000),num3=g/k,den3=1000/k,L=lcm(lcm(d1,d2),den3);
  const x=n1*L/d1,y=n2*L/d2,z=num3*L/den3,N=x+y+z,answer=simplest(N,L);
  const workedSteps=[
   {text:'Change the grams to kilograms. 1000 g make 1 kg.',equation:`${g} g = ${fr(g,1000)} kg = ${fr(num3,den3)} kg`},
   {text:`The amount at first is the two amounts used plus the amount left. Write each with denominator ${L}.`,equation:`${fr(n1,d1)} = ${fr(x,L)}, ${fr(n2,d2)} = ${fr(y,L)}, ${fr(num3,den3)} = ${fr(z,L)}`},
   {text:'Add the three amounts.',equation:`${fr(x,L)} + ${fr(y,L)} + ${fr(z,L)} = ${fr(N,L)}`},
   finalStep(N,L,answer),
  ];
  return {key,context:[`${who} had some ${item} at first.`,`${who} used ${fr(n1,d1)} kg in the morning and ${fr(n2,d2)} kg in the evening.`,`After that, ${g} g was left.`],prompt:`How many kilograms of ${item} did ${who} have at first? Give your answer as a fraction or mixed number in simplest form.`,answer,unit:'kg',requireSimplified:true,hint:'Change the grams to kilograms first. Then add both amounts used and the amount left.',explanation:`${g} g = ${fr(num3,den3)} kg. ${fr(x,L)} + ${fr(y,L)} + ${fr(z,L)} = ${fr(N,L)} = ${answer} kg.`,workedSteps};
 }

 const make=(maxWhole:number):Mixed=>{const d=r.pick([2,3,4,5,6,8,10]);return {w:r.int(1,maxWhole),n:r.pick(properNumerators(d)),d};};
 const v=search<[Mixed,Mixed,Mixed]>(()=>{
  const a=make(5),b=make(4),c=make(4),L=lcm(lcm(a.d,b.d),c.d);
  const u=(m:Mixed)=>(m.w*m.d+m.n)*(L/m.d),N=u(a)+u(b)-u(c);
  return N>0&&N%L!==0&&!(a.d===b.d&&b.d===c.d)?[a,b,c]:null;
 },[{w:3,n:1,d:4},{w:1,n:7,d:8},{w:2,n:1,d:5}]);
 const [A,B,C]=v,L=lcm(lcm(A.d,B.d),C.d),u=(m:Mixed)=>(m.w*m.d+m.n)*(L/m.d);
 const P=u(A),Q=u(B),R=u(C),N=P+Q-R,answer=simplest(N,L);
 const workedSteps=[
  {text:`Write each mixed number as a fraction with denominator ${L}.`,equation:`${mixedText(A)} = ${fr(P,L)}, ${mixedText(B)} = ${fr(Q,L)}, ${mixedText(C)} = ${fr(R,L)}`},
  {text:'Add the two numbers in the sum, then take away the other number.',equation:`${fr(P,L)} + ${fr(Q,L)} − ${fr(R,L)} = ${fr(N,L)}`},
  finalStep(N,L,answer),
 ];
 return {key,prompt:`Subtract ${mixedText(C)} from the sum of ${mixedText(A)} and ${mixedText(B)}. Give your answer in simplest form.`,answer,requireSimplified:true,hint:'Find the sum first. Use a common denominator, then take away the third number.',explanation:`${fr(P,L)} + ${fr(Q,L)} − ${fr(R,L)} = ${fr(N,L)} = ${answer}.`,workedSteps};
}
