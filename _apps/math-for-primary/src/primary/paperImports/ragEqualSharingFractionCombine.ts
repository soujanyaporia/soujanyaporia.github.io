import {Rng,hashString} from '../../engine/random';
import {fraction,type Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-equal-sharing-fraction-combine',
 level:5,
 title:'Combine equal shares and fraction midpoints',
 objective:'Divide quantities into equal shares, then add fractions or find the fraction halfway between two fractions.',
 skillIds:['P5.S.FRAC.02','P4.S.FRAC.04'],
 canonicalPatternId:'p5-equal-sharing-fraction-combine',
};

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lcm=(a:number,b:number)=>a*b/gcd(a,b);
const DENOMINATORS=[2,3,4,5,6,8,10,12];

function midpoint(r:Rng,key:string):Question{
 let d1=4,n1=1,d2=6,n2=1;
 for(let attempt=0;attempt<200;attempt++){
  const a=r.pick(DENOMINATORS),b=r.pick(DENOMINATORS),x=r.int(1,a-1),y=r.int(1,b-1);
  if(a!==b&&x*b!==y*a){d1=a;n1=x;d2=b;n2=y;break;}
 }
 if(n1*d2>n2*d1){[n1,n2]=[n2,n1];[d1,d2]=[d2,d1];}
 const L=lcm(d1,d2),a=n1*L/d1,b=n2*L/d2,sum=a+b,answer=fraction(sum,2*L);
 const steps=[
  {text:`Write both fractions with the same denominator, ${L}.`,equation:`${n1}/${d1} = ${a}/${L} and ${n2}/${d2} = ${b}/${L}`},
  {text:'The number halfway between two numbers is their average: add them, then divide by 2.',equation:`(${a}/${L} + ${b}/${L}) ÷ 2 = ${sum}/${L} ÷ 2 = ${sum}/${2*L}`},
  {text:'Write the fraction in simplest form.',equation:`${sum}/${2*L} = ${answer}`},
 ];
 return {key,context:[`On a number line, mark A is at ${n1}/${d1} and mark B is at ${n2}/${d2}.`],prompt:'What fraction is exactly halfway between mark A and mark B? Give your answer in simplest form.',answer,requireSimplified:true,hint:'Give both fractions the same denominator. Then find the number halfway between them by adding and halving.',workedSteps:steps,explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' ')};
}

function sharedSum(r:Rng,key:string):Question{
 let g=4,a=3,b=3,c=5;
 for(let attempt=0;attempt<300;attempt++){
  const pupils=r.int(2,6),pies1=r.int(2,9),teachers=r.int(2,6),pies2=r.int(2,9);
  if(pies1%pupils===0||pies2%teachers===0)continue;
  if((pies1*teachers+pies2*pupils)%(pupils*teachers)===0)continue;
  g=pupils;a=pies1;b=teachers;c=pies2;break;
 }
 const num=a*b+c*g,den=g*b,answer=fraction(num,den);
 const steps=[
  {text:'Find one pupil’s share by dividing the pizzas by the number of pupils.',equation:`${a} ÷ ${g} = ${a}/${g}`},
  {text:'Find one teacher’s share in the same way.',equation:`${c} ÷ ${b} = ${c}/${b}`},
  {text:`Add the two shares using a common denominator, ${den}.`,equation:`${a}/${g} + ${c}/${b} = ${a*b}/${den} + ${c*g}/${den} = ${num}/${den}`},
  {text:'Write the sum in simplest form.',equation:`${num}/${den} = ${answer}`},
 ];
 return {key,context:[`${g} pupils share ${a} pizzas equally. ${b} teachers share ${c} pizzas equally.`],prompt:'What is the sum of one pupil’s share and one teacher’s share? Give your answer in simplest form.',answer,unit:'pizzas',requireSimplified:true,hint:'Divide each group’s pizzas by its number of people first. Then add the two shares.',workedSteps:steps,explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' ')};
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-equal-sharing-fraction-combine:${seed}:${index}`));
 const key=`rag-p5-equal-sharing-fraction-combine:${seed}:${index}`;
 return (Math.abs(seed)+index)%2===0?midpoint(r,key):sharedSum(r,key);
}
