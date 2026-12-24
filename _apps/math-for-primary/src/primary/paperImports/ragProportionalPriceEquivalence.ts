import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-proportional-price-equivalence',
 level:5,
 title:'Equal-cost items: find a quantity or an affordable amount',
 objective:'Use equal-cost groups to convert between two kinds of item, or to find how many items a budget buys.',
 skillIds:['P5.S.RATE.01','P5.S.RATE.02'],
 canonicalPatternId:'p5-proportional-price-equivalence',
};

type Noun=readonly [string,string];
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const count=(n:number,noun:Noun)=>`${n} ${n===1?noun[0]:noun[1]}`;

const goods:Noun[]=[['ribbon','ribbons'],['sticker','stickers'],['badge','badges'],['pencil','pencils'],['keyring','keyrings'],['bookmark','bookmarks'],['eraser','erasers'],['marble','marbles']];
const fruits:Noun[]=[['pear','pears'],['apple','apples'],['peach','peaches'],['plum','plums'],['mango','mangoes'],['lime','limes']];
const names:[string,string][]=[['Mei','Raj'],['Aisha','Ben'],['Chen','Dara'],['Lina','Omar'],['Hui','Sam']];

interface SwapCase{m:number;n:number;p:number;q:number}
interface BudgetCase{m:number;n:number;c:number;price:number;dollars:number;count:number}

// Variant 1: m X cost the same as n Y (n > m). The person buying p X pays the same as the person buying q X and y Y.
const swapCases:SwapCase[]=[];
for(let m=2;m<=6;m++)for(let n=m+1;n<=15;n++){
 const g=gcd(m,n),step=m/g;
 for(let t=1;t<=3;t++){
  const diff=step*t;
  for(let q=1;q<=5;q++){
   const p=diff+q;
   if(p>20)continue;
   if(m===3&&n===12&&p===3&&q===1)continue;
   swapCases.push({m,n,p,q});
  }
 }
}

// Variant 2: m X cost the same as n Y; one Y costs c cents; how many X for a whole-dollar budget?
const budgetCases:BudgetCase[]=[];
for(let m=2;m<=9;m++)for(let n=2;n<=9;n++){
 if(m===n)continue;
 const g=gcd(m,n),mp=m/g,np=n/g;
 for(const w of [5,10,15,20,25,30]){
  const c=mp*w,price=np*w;
  if(c>95||price<10)continue;
  for(let dollars=4;dollars<=40;dollars++){
   if((100*dollars)%price)continue;
   const amount=100*dollars/price;
   if(amount<4||amount>60)continue;
   if(m===3&&n===5&&c===30&&dollars===14)continue;
   budgetCases.push({m,n,c,price,dollars,count:amount});
  }
 }
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((Math.abs(hashString(`${RAG_PATTERN.id}:${seed}`))+index)%2)+2)%2;
 const key=`${RAG_PATTERN.id}:${seed}:${index}`;
 const [first,second]=r.pick(names);
 if(variant===0){
  const {m,n,p,q}=r.pick(swapCases);
  const itemA=r.pick(goods),itemB=r.pick(goods.filter(g=>g!==itemA));
  const diff=p-q,answer=diff*n/m;
  const steps=[
   `${first} and ${second} spend the same amount, and both buy ${count(q,itemA)}. So the extra ${count(diff,itemA)} that ${first} buys cost the same as the ${itemB[1]} that ${second} buys.`,
   `${m} ${itemA[1]} cost the same as ${n} ${itemB[1]}, so ${diff} ${diff===1?itemA[0]:itemA[1]} cost the same as ${diff} × ${n} ÷ ${m} = ${answer} ${itemB[1]}.`,
  ];
  return {
   key,
   context:[
    `${m} ${itemA[1]} cost the same as ${n} ${itemB[1]}.`,
    `${first} buys ${count(p,itemA)}. ${second} buys ${count(q,itemA)} and some ${itemB[1]}.`,
    'They both spend the same amount of money.',
   ],
   prompt:`How many ${itemB[1]} does ${second} buy?`,
   answer:String(answer),
   unit:itemB[1],
   hint:`Both buy ${count(q,itemA)}. What do the extra ${itemA[1]} cost the same as?`,
   workedSteps:steps.map((text,i)=>({text,equation:i===0?`${p} − ${q} = ${diff}`:`${diff} × ${n} ÷ ${m} = ${answer}`})),
   explanation:steps.join(' '),
  };
 }
 const {m,n,c,price,dollars,count:amount}=r.pick(budgetCases);
 const itemX=r.pick(fruits),itemY=r.pick(fruits.filter(f=>f!==itemX));
 const steps=[
  `${m} ${itemX[1]} cost the same as ${n} ${itemY[1]}. ${n} ${itemY[1]} cost ${n} × ${c} = ${n*c} cents.`,
  `So ${m} ${itemX[1]} cost ${n*c} cents, and one ${itemX[0]} costs ${n*c} ÷ ${m} = ${price} cents.`,
  `$${dollars} = ${dollars*100} cents. ${dollars*100} ÷ ${price} = ${amount}.`,
 ];
 return {
  key,
  context:[
   `${m} ${itemX[1]} cost the same as ${n} ${itemY[1]}.`,
   `Each ${itemY[0]} costs ${c} cents.`,
  ],
  prompt:`How many ${itemX[1]} can ${first} buy with $${dollars}?`,
  answer:String(amount),
  unit:itemX[1],
  hint:`Find the cost of one ${itemX[0]} in cents first. Then change the dollars to cents.`,
  workedSteps:[
   {text:steps[0],equation:`${n} × ${c} = ${n*c}`},
   {text:steps[1],equation:`${n*c} ÷ ${m} = ${price}`},
   {text:steps[2],equation:`${dollars*100} ÷ ${price} = ${amount}`},
  ],
  explanation:steps.join(' '),
 };
}
