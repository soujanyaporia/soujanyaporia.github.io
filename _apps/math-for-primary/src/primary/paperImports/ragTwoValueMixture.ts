import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-two-value-outcome-mixture',
 level:5,
 title:'Two-value outcome mixture',
 objective:'Compare the actual money total with an all-one-type baseline and divide the difference by the value change per replacement.',
 skillIds:['P5.S.RATE.02','P3.S.MONEY.01'],
 canonicalPatternId:'p5-two-value-outcome-mixture',
};

const dollars=(cents:number)=>'$'+(cents/100).toFixed(2);
const names=['Nadia','Marcus','Priya','Wei Jie','Sofia','Hakim'];

/** Variant 1: daily coins of two values plus a periodic fixed deposit. */
function depositMixture(r:Rng,key:string):Question{
 const pairs:number[][]=[[10,50],[20,50],[10,20]];
 const [low,high]=r.pick(pairs);
 const perDay=r.pick([2,3]),period=r.pick([4,5,10]),periods=r.int(8,30),days=period*periods,dep=r.pick([1,2]);
 const name=r.pick(names);
 const daily=perDay*days;
 const highCount=r.int(Math.ceil(daily*0.2),Math.floor(daily*0.8));
 const dailyValue=daily*low+highCount*(high-low);
 const depositValue=periods*dep*100;
 const total=dailyValue+depositValue;
 const allLow=daily*low,gap=dailyValue-allLow,swap=high-low;
 const coinsAll=daily+periods;
 const depLabel=`$${dep}`;
 const steps=[
  {text:`Find how many coins are put in each day for ${days} days.`,equation:`${days} × ${perDay} = ${daily} coins`},
  {text:`Find how many ${depLabel} coins are added.`,equation:`${days} ÷ ${period} = ${periods} coins`},
  {text:`Find the value of the ${depLabel} coins in cents.`,equation:`${periods} × ${dep*100} = ${depositValue} cents`},
  {text:'Take this away from the total to get the value of the daily coins.',equation:`${total} − ${depositValue} = ${dailyValue} cents`},
  {text:`Pretend every daily coin is a ${low}-cent coin.`,equation:`${daily} × ${low} = ${allLow} cents`},
  {text:'Find how much more the real daily coins are worth.',equation:`${dailyValue} − ${allLow} = ${gap} cents`},
  {text:`Changing one ${low}-cent coin into a ${high}-cent coin adds ${swap} cents, so divide.`,equation:`${gap} ÷ ${swap} = ${highCount} coins`},
  {text:`(a) Add the daily coins and the ${depLabel} coins.`,equation:`${daily} + ${periods} = ${coinsAll} coins`},
 ];
 return {
  key,
  context:[
   `${name} puts ${perDay} coins into a money box every day. Each of these coins is either a ${low}-cent coin or a ${high}-cent coin.`,
   `${name}'s uncle also puts in one ${depLabel} coin every ${period} days.`,
   `After ${days} days, all the coins in the money box are worth ${dollars(total)}.`,
  ],
  prompt:`(a) How many coins are in the money box altogether, including the ${depLabel} coins? (b) How many ${high}-cent coins are there?`,
  answer:JSON.stringify([String(coinsAll),String(highCount)]),
  structuredResponse:{kind:'number-fields',fields:[{label:'(a) Coins altogether (coins)'},{label:`(b) ${high}-cent coins (coins)`}]},
  hint:`Take away the ${depLabel} coins first. Then pretend every other coin is a ${low}-cent coin and see how much money is missing.`,
  workedSteps:steps,
  explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' '),
 };
}

/** Variant 2: every item earns a reward or costs a penalty; the net amount is given. */
function penaltyMixture(r:Rng,key:string):Question{
 const n=r.int(40,120),pay=r.int(20,45)*10,fine=r.int(15,45)*10;
 const breakEven=Math.floor(n*pay/(pay+fine));
 const damaged=r.int(2,Math.max(2,Math.floor(breakEven/2)));
 const net=n*(pay)-damaged*(pay+fine);
 const allSafe=n*pay,shortfall=allSafe-net,change=pay+fine;
 const steps=[
  {text:'Pretend every parcel arrives safely.',equation:`${n} × ${pay} = ${allSafe} cents`},
  {text:'Find how much less the rider really ends with.',equation:`${allSafe} − ${net} = ${shortfall} cents`},
  {text:`One damaged parcel loses the ${pay} cents reward and also costs ${fine} cents.`,equation:`${pay} + ${fine} = ${change} cents`},
  {text:'Divide the missing money by the change for one damaged parcel.',equation:`${shortfall} ÷ ${change} = ${damaged} parcels`},
 ];
 return {
  key,
  context:[
   `A delivery rider must deliver ${n} parcels.`,
   `The rider earns ${dollars(pay)} for each parcel that arrives safely. For each damaged parcel, the rider earns nothing and pays ${dollars(fine)} instead.`,
   `The rider delivers all ${n} parcels and ends the day with ${dollars(net)}.`,
  ],
  prompt:'How many parcels were damaged?',
  answer:String(damaged),
  unit:'parcels',
  hint:'Pretend all the parcels were safe. How much money would the rider have? Then see how much is missing.',
  workedSteps:steps,
  explanation:steps.map(s=>`${s.text} ${s.equation}.`).join(' '),
 };
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const variant=(Math.floor(Math.abs(seed))+index)%2;
 return variant===0?depositMixture(r,key):penaltyMixture(r,key);
}
