import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';
import type {Batch4EarlyPicture} from './batch4EarlyPicture';

export const RAG_PATTERN = {
 id:'p2-rag-pictograph-pair-total',
 level:2,
 title:'Find two rows that make a pictograph total',
 objective:'Divide a total by the symbol key, then find the two pictograph rows whose symbol counts add to that number.',
 skillIds:['P2.S.GRAPH.01','P2.S.MD.01','P2.S.AS.01'],
 canonicalPatternId:'p2-pictograph-pair-with-target-total',
};

const POOL=['Rabbits','Fish','Hamsters','Birds','Turtles','Cats','Dogs'];
const ROWS=5;

const pairSumCount=(counts:number[],sum:number)=>{let n=0;for(let i=0;i<counts.length;i++)for(let j=i+1;j<counts.length;j++)if(counts[i]+counts[j]===sum)n++;return n;};

/** Original pictograph pair-total question; two response forms use existing app controls. */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p2-pictograph-pair-total:${seed}:${index}`));
 const scale=r.pick([2,3,4,5]);
 const labels=r.shuffle([...POOL]).slice(0,ROWS);
 let counts=[1,2,4,5,9],i0=0,j0=4;
 for(let attempt=0;attempt<300;attempt++){
  const c=[...new Set(Array.from({length:14},()=>r.int(1,9)))].slice(0,ROWS);
  if(c.length<ROWS)continue;
  const a=r.int(0,ROWS-1);let b=r.int(0,ROWS-2);if(b>=a)b++;
  if(pairSumCount(c,c[a]+c[b])===1){counts=c;i0=Math.min(a,b);j0=Math.max(a,b);break;}
 }
 const symbolsNeeded=counts[i0]+counts[j0],total=symbolsNeeded*scale;
 const picture:Batch4EarlyPicture={type:'batch4-early',layout:'pictograph',heading:'Favourite pets in Class 2C',scale,rows:labels.map((label,i)=>({label,wholeSymbols:counts[i],halfSymbol:false}))};
 const first=labels[i0],second=labels[j0];
 const steps=[
  {text:'Use the key to find how many symbols make the total.',equation:`${total} ÷ ${scale} = ${symbolsNeeded}`},
  {text:'Find the two rows whose symbol counts add to that number.',equation:`${counts[i0]} + ${counts[j0]} = ${symbolsNeeded}`},
  {text:`Check with the key. The pair is ${first} and ${second}.`,equation:`${counts[i0]} × ${scale} + ${counts[j0]} × ${scale} = ${total}`},
 ];
 const base={key:`rag-p2-pictograph-pair-total:${seed}:${index}`,picture,workedSteps:steps,
  hint:`Divide ${total} by ${scale} to find how many symbols the two rows have together.`,
  explanation:`${total} ÷ ${scale} = ${symbolsNeeded} symbols. ${counts[i0]} + ${counts[j0]} = ${symbolsNeeded}, so the two pets are ${first} and ${second}.`};
 const keyText=`Each symbol stands for ${scale} pupils.`;
 const choiceForm=(Math.abs(Math.trunc(seed))+index)%2===0;
 if(choiceForm){
  const wrong:string[]=[];
  for(let i=0;i<ROWS;i++)for(let j=i+1;j<ROWS;j++)if(counts[i]+counts[j]!==symbolsNeeded)wrong.push(`${labels[i]} and ${labels[j]}`);
  const answer=`${first} and ${second}`;
  return {...base,prompt:`Which two pets were chosen by ${total} pupils altogether?`,context:[keyText,'Choose the pair from the list.'],answer,choices:r.shuffle([answer,...r.shuffle(wrong).slice(0,3)])};
 }
 return {...base,prompt:`Which two different pets were chosen by ${total} pupils altogether?`,context:[keyText,'Name both pets.'],answer:JSON.stringify([first,second]),structuredResponse:{kind:'named-pair',options:labels}};
}
