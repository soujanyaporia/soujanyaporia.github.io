import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'tiered-financial-schedules',
 level:5,
 title:'Tiered tax and interest schedules',
 objective:'Choose the band that applies, then use a fixed amount plus a percentage to find tax or interest, or work back from the tax to the income.',
 skillIds:['P5.S.PCT.03','P5.S.PCT.04'],
 canonicalPatternId:'p5-tiered-financial-schedules',
};

type Step={text:string;equation?:string};
const money=(n:number)=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const rate=(h:number)=>h%2===0?String(h/2):(h/2).toFixed(1);

function finish(key:string,context:string[],prompt:string,answer:number,hint:string,steps:Step[]):Question{
 return {key,context,prompt,answer:String(Math.round(answer)),unit:'dollars',hint,workedSteps:steps,explanation:steps.map(s=>s.equation?`${s.text} ${s.equation}.`:s.text).join(' ')};
}

function compareInterest(r:Rng,key:string):Question{
 const deposit=r.pick([70000,80000,90000]);
 const lowThreshold=r.pick([40000,50000,60000]),highThreshold=r.pick([100000,120000,150000]);
 const aLow=r.pick([2,3,4]),aHigh=aLow+r.pick([1,2,3,4]);
 let bLow=r.pick([2,3,4,5]);
 if(bLow===aHigh)bLow+=1;
 const bHigh=bLow+r.pick([1,2,3]);
 const names=r.shuffle(['Maple Bank','Coral Bank']);
 const banks=[
  {name:names[0],threshold:lowThreshold,lo:aLow,hi:aHigh,used:aHigh,above:true},
  {name:names[1],threshold:highThreshold,lo:bLow,hi:bHigh,used:bLow,above:false},
 ];
 const ordered=r.chance(.5)?banks:[banks[1],banks[0]];
 const interest=(b:{used:number})=>deposit*b.used/200;
 const amounts=ordered.map(interest);
 const better=amounts[0]>amounts[1]?0:1;
 const diff=Math.abs(amounts[0]-amounts[1]);
 const lines=ordered.map(b=>`${b.name}: a deposit of up to $${money(b.threshold)} earns ${rate(b.lo)}% a year; a deposit above $${money(b.threshold)} earns ${rate(b.hi)}% a year.`);
 const context=['Two banks pay interest for one year. The rate for the band a deposit falls in is used for the whole deposit.',...lines,`Mr Hassan deposits $${money(deposit)} for one year.`];
 const steps:Step[]=ordered.map((b,i)=>({text:`${b.name}: the deposit is ${b.above?'above':'within'} $${money(b.threshold)}, so the rate is ${rate(b.used)}%.`,equation:`$${money(deposit)} × ${rate(b.used)}% = $${money(amounts[i])}`}));
 steps.push({text:`${ordered[better].name} pays more. Subtract the smaller interest from the larger.`,equation:`$${money(Math.max(...amounts))} − $${money(Math.min(...amounts))} = $${money(diff)}`});
 return finish(key,context,'How much more interest does the better bank pay?',diff,'Find which band the deposit is in for each bank. Work out each interest amount, then subtract.',steps);
}

function taxQuestion(r:Rng,key:string,inverse:boolean):Question{
 const A=r.pick([10000,12000,15000,20000]),F1=r.pick([300,400,500,600,800]),p1=r.pick([3,4,5,6]);
 const B=A+r.pick([10000,15000,20000]);
 const F2=F1+p1*(B-A)/100;
 const p2=p1+r.pick([2,3,4]);
 const band2=r.chance(.5);
 const income=band2?B+100*r.int(10,150):A+100*r.int(10,(B-A)/100-10);
 const start=band2?B:A,fixed=band2?F2:F1,p=band2?p2:p1;
 const extra=income-start,marginal=p*extra/100,tax=fixed+marginal;
 const name=r.pick(['Mr Tan','Mrs Lee','Ms Kumar','Mr Osman']);
 const rule1=`Rule 1 (income above $${money(A)}, up to $${money(B)}): tax is $${money(F1)} on the first $${money(A)}, plus ${p1}% of the income above $${money(A)}.`;
 const rule2=`Rule 2 (income above $${money(B)}): tax is $${money(F2)} on the first $${money(B)}, plus ${p2}% of the income above $${money(B)}.`;
 const intro='A country charges yearly income tax using the two rules below.';
 if(!inverse){
  const steps:Step[]=[
   {text:band2?`The income is above $${money(B)}, so Rule 2 is used.`:`The income is above $${money(A)} and not above $${money(B)}, so Rule 1 is used.`},
   {text:'Find the income above the first amount.',equation:`$${money(income)} − $${money(start)} = $${money(extra)}`},
   {text:'Find the extra tax on that part.',equation:`${p}% of $${money(extra)} = $${money(marginal)}`},
   {text:'Add the fixed tax.',equation:`$${money(fixed)} + $${money(marginal)} = $${money(tax)}`},
  ];
  return finish(key,[intro,rule1,rule2,`${name}'s income last year was $${money(income)}.`],`How much income tax must ${name} pay?`,tax,'Choose the rule that fits the income. Work out the percentage of the income above the first amount, then add the fixed tax.',steps);
 }
 const steps:Step[]=[
  {text:`The tax $${money(tax)} is ${band2?'more':'less'} than $${money(F2)} (the tax on $${money(B)} of income), so Rule ${band2?2:1} is used.`},
  {text:'Take away the fixed tax to find the tax on the extra income.',equation:`$${money(tax)} − $${money(fixed)} = $${money(marginal)}`},
  {text:`That tax is ${p}% of the extra income. Find 1%, then 100%.`,equation:`$${money(marginal)} ÷ ${p} × 100 = $${money(extra)}`},
  {text:'Add the first amount.',equation:`$${money(start)} + $${money(extra)} = $${money(income)}`},
 ];
 return finish(key,[intro,rule1,rule2,`${name} paid $${money(tax)} in income tax last year.`],`How much did ${name} earn last year?`,income,'Compare the tax with the tax at the end of Rule 1 to choose the rule. Remove the fixed tax, then work back from the percentage.',steps);
}

export function makeRagQuestion(seed:number,index=0):Question{
 const key=`rag-tiered-financial-schedules:${seed}:${index}`;
 const r=new Rng(hashString(key));
 const variant=(((Math.trunc(seed)+index)%3)+3)%3;
 if(variant===0)return compareInterest(r,key);
 return taxQuestion(r,key,variant===2);
}
