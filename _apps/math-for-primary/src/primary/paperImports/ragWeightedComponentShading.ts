import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p6-weighted-component-shading',
 level:6,
 title:'Shaded fraction of a figure made from parts',
 objective:'Use ratios and fractions of the parts to find what fraction of a whole figure is shaded',
 skillIds:['P6.S.RATIO.05','P5.S.FRAC.06'],
 canonicalPatternId:'p6-weighted-component-shading',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const frac=(n:number,d:number)=>{const g=gcd(n,d);return `${n/g}/${d/g}`;};
const step=(text:string,equation?:string)=>equation?{text,equation}:{text};
const SIMPLE='Give your answer as a fraction in simplest form.';

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=(Math.abs(Math.trunc(seed))+index)%3;

 if(variant===0){
  // A rectangle cut into three rectangles whose areas are linked by "times as much".
  const m=r.int(2,5),k=r.int(2,5),names=['A','B','C'],vals=[1,m,m*k];
  const [i,j]=r.shuffle([0,1,2]).slice(0,2).sort((x,y)=>x-y);
  const total=1+m+m*k,selected=vals[i]+vals[j],answer=frac(selected,total);
  return {
   key,
   context:[
    'A rectangle is cut into three smaller rectangles, A, B and C. There are no gaps and no overlaps.',
    `Rectangle B has ${m} times the area of rectangle A. Rectangle C has ${k} times the area of rectangle B.`,
   ],
   prompt:`What fraction of the whole rectangle is rectangle ${names[i]} and rectangle ${names[j]} together? ${SIMPLE}`,
   answer,requireSimplified:true,
   hint:'Let rectangle A be 1 part. Work out how many parts B and C are, then add all the parts for the whole.',
   explanation:`A = 1 part, B = ${m} parts and C = ${m*k} parts, so the whole is ${total} parts. ${names[i]} and ${names[j]} make ${selected} parts, which is ${answer} of the whole.`,
   workedSteps:[
    step('Let rectangle A be 1 part.'),
    step(`B is ${m} times A, so B is ${m} parts.`,`1 × ${m} = ${m}`),
    step(`C is ${k} times B, so C is ${m*k} parts.`,`${m} × ${k} = ${m*k}`),
    step('Add the parts to find the whole.',`1 + ${m} + ${m*k} = ${total}`),
    step(`Add the parts for ${names[i]} and ${names[j]}, then divide by the whole and simplify.`,`${vals[i]} + ${vals[j]} = ${selected}; ${selected}/${total} = ${answer}`),
   ],
  };
 }

 if(variant===1){
  // Square, triangle and rectangle with an area ratio; fractions of two of them are shaded.
  let a=0,b=0,c=0;
  do{a=r.int(2,9);b=r.int(2,9);c=r.int(2,12);}while(gcd(a,gcd(b,c))!==1);
  const names=['square','triangle','rectangle'],vals=[a,b,c],total=a+b+c;
  const [i,j]=r.shuffle([0,1,2]).slice(0,2).sort((x,y)=>x-y);
  const d1=r.pick([2,3,4,5,6]),n1=r.int(1,d1-1),d2=r.pick([2,3,4,5,6]),n2=r.int(1,d2-1);
  const shadedNum=n1*vals[i]*d2+n2*vals[j]*d1,shadedDen=d1*d2,answer=frac(shadedNum,shadedDen*total);
  return {
   key,
   context:[
    'A flat figure is made from a square, a triangle and a rectangle placed side by side so that they do not overlap.',
    `The areas of the square, the triangle and the rectangle are in the ratio ${a} : ${b} : ${c}.`,
    `${n1}/${d1} of the ${names[i]} and ${n2}/${d2} of the ${names[j]} are shaded.`,
   ],
   prompt:`What fraction of the whole figure is shaded? ${SIMPLE}`,
   answer,requireSimplified:true,
   hint:'Treat the ratio numbers as equal parts of area. Find the shaded parts in each shape, add them, then divide by all the parts.',
   explanation:`The figure has ${total} parts. The shaded parts are ${n1*vals[i]}/${d1} + ${n2*vals[j]}/${d2} = ${shadedNum}/${shadedDen} parts. Divide by ${total} to get ${answer}.`,
   workedSteps:[
    step('Add the ratio numbers to find the total number of parts.',`${a} + ${b} + ${c} = ${total}`),
    step(`Find the shaded part of the ${names[i]}.`,`${n1}/${d1} × ${vals[i]} = ${n1*vals[i]}/${d1}`),
    step(`Find the shaded part of the ${names[j]}.`,`${n2}/${d2} × ${vals[j]} = ${n2*vals[j]}/${d2}`),
    step('Add the shaded parts using a common denominator.',`${n1*vals[i]*d2}/${shadedDen} + ${n2*vals[j]*d1}/${shadedDen} = ${shadedNum}/${shadedDen}`),
    step('Divide the shaded parts by the total parts and simplify.',`${shadedNum}/${shadedDen} ÷ ${total} = ${answer}`),
   ],
  };
 }

 // Two touching shapes where one area is a fraction of the other; part of one shape is shaded.
 const [p,q]=r.pick([[1,2],[1,3],[1,4],[1,5],[2,3],[3,4],[2,5],[3,5],[3,8]]);
 const shadeP=r.chance(0.5),d=r.pick([2,3,4,5]),n=r.int(1,d-1);
 const units=shadeP?p:q,total=p+q,answer=frac(units*n,d*total),shadedName=shadeP?'P':'Q';
 return {
  key,
  context:[
   'Two shapes, P and Q, touch along one edge but do not overlap. Together they make one figure.',
   `The area of shape P is ${p}/${q} of the area of shape Q.`,
   `${n}/${d} of shape ${shadedName} is shaded.`,
  ],
  prompt:`What fraction of the whole figure is shaded? ${SIMPLE}`,
  answer,requireSimplified:true,
  hint:'Let shape Q be the same number of equal parts as the denominator of the fraction linking P and Q. Then P is a whole number of parts too.',
  explanation:`Take Q as ${q} parts. Then P is ${p} parts and the figure is ${total} parts. The shaded part is ${n}/${d} of ${units} parts, which is ${units*n}/${d} parts. Dividing by ${total} gives ${answer}.`,
  workedSteps:[
   step(`Let Q be ${q} equal parts.`),
   step(`P is ${p}/${q} of Q, so P is ${p} parts.`,`${p}/${q} × ${q} = ${p}`),
   step('Add to find the whole figure.',`${p} + ${q} = ${total}`),
   step(`Find the shaded part of shape ${shadedName}.`,`${n}/${d} × ${units} = ${units*n}/${d}`),
   step('Divide the shaded parts by the whole figure and simplify.',`${units*n}/${d} ÷ ${total} = ${answer}`),
  ],
 };
}
