import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original forward-rounding practice: round a sum, or round each quantity first and add. */
export const RAG_PATTERN = {
 id:'p5-forward-rounding-sums',
 level:5,
 title:'Round a sum or add rounded numbers',
 objective:'Round a sum to a stated place, or round each number first and add to estimate a total',
 skillIds:['P4.S.WN.02','P4.S.WN.03','P5.S.WN.01'],
 canonicalPatternId:'p5-forward-rounding',
};

const PLACES=[{value:10,name:'ten'},{value:100,name:'hundred'},{value:1000,name:'thousand'}];
const SCENARIOS=[
 {noun:'houses',group:'towns',item:'Town'},
 {noun:'books',group:'libraries',item:'Library'},
 {noun:'visitors',group:'parks',item:'Park'},
 {noun:'tickets',group:'cinemas',item:'Cinema'},
];
const SUM_RANGE:Record<number,[number,number]>={10:[120,989],100:[300,6999],1000:[3000,79999]};
const TABLE_RANGE:Record<number,[number,number]>={10:[1000,9999],100:[10000,99999],1000:[100000,999999]};

const roundHalfUp=(n:number,p:number)=>{const rem=n%p;return n-rem+(rem*2>=p?p:0);};
const comma=(n:number)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p5-forward-rounding-v1:${seed}:${index}`));
 const key=`rag-p5-forward-rounding:${seed}:${index}`;
 const variant=(((Math.trunc(seed)+index)%2)+2)%2;
 const place=r.pick(PLACES),p=place.value;
 const lowerDigit=(n:number)=>Math.floor(n/(p/10))%10;
 const awkward=(n:number)=>n%p===0||n%p===p/2;

 if(variant===0){
  const [lo,hi]=SUM_RANGE[p];
  let a=r.int(lo,hi),b=r.int(lo,hi);
  for(let tries=0;tries<500&&awkward(a+b);tries++){a=r.int(lo,hi);b=r.int(lo,hi);}
  const sum=a+b,answer=roundHalfUp(sum,p),digit=lowerDigit(sum);
  return {
   key,
   prompt:`Add ${comma(a)} and ${comma(b)}. Then round the sum to the nearest ${place.name}.`,
   answer:String(answer),
   hint:'Add first. Then look at the digit just to the right of the place you are rounding to.',
   explanation:`${comma(a)} + ${comma(b)} = ${comma(sum)}. The digit to the right of the ${place.name}s place is ${digit}, so ${digit>=5?'round up':'keep the digit and round down'}. The answer is ${comma(answer)}.`,
   workedSteps:[
    {text:'Add the two numbers.',equation:`${comma(a)} + ${comma(b)} = ${comma(sum)}`},
    {text:`Look at the digit just right of the ${place.name}s place. ${digit>=5?'It is 5 or more, so round up.':'It is less than 5, so round down.'}`,equation:`${comma(sum)} ≈ ${comma(answer)}`},
   ],
  };
 }

 const sc=r.pick(SCENARIOS),count=r.pick([3,3,4]),[lo,hi]=TABLE_RANGE[p];
 let values:number[]=[];
 for(let tries=0;tries<500;tries++){
  values=Array.from({length:count},()=>r.int(lo,hi));
  const ok=values.every(v=>!awkward(v))&&new Set(values).size===count&&values.some(v=>v%p*2>p)&&values.some(v=>v%p*2<p);
  if(ok)break;
 }
 const rounded=values.map(v=>roundHalfUp(v,p)),total=rounded.reduce((x,y)=>x+y,0);
 const labels=values.map((_,i)=>`${sc.item} ${String.fromCharCode(65+i)}`);
 return {
  key,
  context:[`The table shows the number of ${sc.noun} in ${count===3?'three':'four'} ${sc.group}.`],
  prompt:`Round each number to the nearest ${place.name}. Then add the rounded numbers to estimate the total number of ${sc.noun}.`,
  answer:String(total),
  unit:sc.noun,
  hint:`Round each number on its own first. Look at the digit just to the right of the ${place.name}s place. Then add.`,
  explanation:`${values.map((v,i)=>`${comma(v)} ≈ ${comma(rounded[i])}`).join('; ')}. Adding the rounded numbers gives ${comma(total)}.`,
  picture:{type:'paper',layout:'cards',heading:`Number of ${sc.noun}`,cards:values.map((v,i)=>({label:labels[i],value:comma(v)}))},
  workedSteps:[
   {text:`Round each number to the nearest ${place.name}.`,equation:values.map((v,i)=>`${comma(v)} ≈ ${comma(rounded[i])}`).join('; ')},
   {text:'Add the rounded numbers.',equation:`${rounded.map(comma).join(' + ')} = ${comma(total)}`},
  ],
 };
}
