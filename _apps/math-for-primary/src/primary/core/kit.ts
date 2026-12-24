import type {Rng} from '../../engine/random';
import type {Activity} from '../catalog';
import type {Picture,Proof,Question} from '../generate';

/**
 * Shared building blocks for the core exercises.
 *
 * Every question carries its own teaching: a clue about the idea, a second clue that starts the
 * working with this question's numbers, full worked steps, and replies for the mistakes children
 * commonly make. A set also changes shape as it goes on (see `formAt`), so eight questions on one
 * skill are not the same sum eight times.
 */
export type Form='core'|'story'|'reverse'|'spot'|'stretch';
const SHAPE:Form[]=['core','core','story','reverse','core','story','spot','stretch'];
export const formAt=(index:number):Form=>SHAPE[index%SHAPE.length];

/** `slip` finishes “What went wrong?”; `say` is the reply to a child who made that slip. */
export interface Slip {value:string|number;slip:string;say:string}
export type Step=[text:string,equation?:string];
export interface Spec {
 ask:string;answer:string|number;context?:string[];show?:string;unit?:string;picture?:Picture;proof?:Proof;
 /** The idea to use. Questions sharing a clue are treated as testing the same strategy. */
 clue:string;
 /** How to begin, using this question's numbers, without giving the answer. */
 start:string;
 steps:Step[];slips?:Slip[];extra?:Partial<Question>;
}
export interface Ctx {r:Rng;g:number;f:boolean;p?:string;form:Form;key:string;activity:Activity;seed:number;index:number}

export const calc=(op:'+'|'-'|'*'|'/',a:Proof,b:Proof):Proof=>({op,a,b});
export const plain=(n:number)=>Number(n.toFixed(6)).toString();
export const num=(n:number)=>Number(n.toFixed(6)).toLocaleString('en-SG',{maximumFractionDigits:6});
export const money=(n:number)=>'$'+n.toFixed(2);
export const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a);
export const lcm=(a:number,b:number)=>a*b/gcd(a,b);
export function fraction(n:number,d:number){const g=gcd(n,d)||1;return d/g===1?String(n/g):`${n/g}/${d/g}`;}
export const mixed=(n:number,d:number)=>{const g=gcd(n,d),a=n/g,b=d/g,w=Math.floor(a/b),rest=a%b;return !rest?String(w):w?`${w} ${rest}/${b}`:`${rest}/${b}`;};
export const count=(n:number,one:string,many=one+'s')=>`${num(n)} ${n===1?one:many}`;
export const time=(m:number,h24=false)=>{const h=Math.floor(m/60)%24,min=String(((m%60)+60)%60).padStart(2,'0');return h24?`${String((h+24)%24).padStart(2,'0')}:${min}`:`${(((h+24)%12)||12)}:${min}`;};
export const NAMES=['Aisha','Ben','Mei','Ravi','Siti','Jun','Hana','Wei','Priya','Daniel'];
/** Two different names, so nobody gives stickers to themself. */
export function two(r:Rng):[string,string]{const a=r.pick(NAMES),b=r.pick(NAMES.filter(n=>n!==a));return [a,b];}
export const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);

const text=(steps:Step[])=>steps.map(([t,e])=>e&&!t.includes(e)?`${t} ${e}${/[.!?]$/.test(e)?'':'.'}`:t).join(' ');
function slipsFor(answer:string,slips:Slip[]=[]){const seen=new Set([answer]);return slips.map(s=>({...s,value:typeof s.value==='number'?plain(s.value):s.value})).filter(s=>{if(seen.has(s.value)||/NaN|Infinity/.test(s.value)||s.value.startsWith('-'))return false;seen.add(s.value);return true;});}
export function build(c:Ctx,s:Spec):Question{
 const answer=typeof s.answer==='number'?plain(s.answer):s.answer,slips=slipsFor(answer,s.slips);
 return {key:c.key,prompt:s.ask,answer,hint:s.clue,hints:[s.clue,s.start],explanation:text(s.steps),
  workedSteps:s.steps.map(([t,equation])=>({text:t,...(equation?{equation}:{})})),
  ...(s.context?.length?{context:s.context}:{}),...(s.show?{display:s.show}:{}),...(s.unit?{unit:s.unit}:{}),...(s.picture?{picture:s.picture}:{}),...(s.proof!==undefined?{proof:s.proof}:{}),
  ...(slips.length?{mistakes:Object.fromEntries(slips.map(m=>[m.value,m.say]))}:{}),...s.extra};
}
/** Multiple choice. Wrong choices may carry a reply of their own through `slips`. */
export function pickOne(c:Ctx,s:Spec,wrong:(string|number)[],limit=4):Question{
 const answer=String(s.answer),choices=c.r.shuffle([...new Set([answer,...wrong.map(String).filter(w=>w!==answer)])].slice(0,limit));
 return build(c,{...s,slips:s.slips?.filter(m=>choices.includes(String(m.value))),extra:{choices,...s.extra}});
}
/**
 * “What went wrong?” Shows somebody's wrong answer to an ordinary question and asks for the slip
 * behind it. Finding the error needs the idea, not just the sum. Falls back to the question itself
 * when it has fewer than two distinct slips to choose between.
 */
export function spot(c:Ctx,s:Spec):Question{
 const answer=typeof s.answer==='number'?plain(s.answer):s.answer,slips=slipsFor(answer,s.slips).filter((m,i,all)=>all.findIndex(o=>o.slip===m.slip)===i);
 if(c.form!=='spot'||slips.length<2)return build(c,s);
 const made=c.r.pick(slips),other=c.r.pick(slips.filter(m=>m!==made)),name=c.r.pick(NAMES),unit=s.unit?(s.unit==='%'?'%':' '+s.unit):'';
 const right=`${cap(made.slip)}.`,wrong=[`${cap(other.slip)}.`,'Nothing. The answer is correct.'];
 const {picture,show,context}=s;
 return pickOne(c,{ask:`${name}’s answer is ${made.value}${unit}. What went wrong?`,answer:right,context:[...(context??[]),`${name} is answering this question: ${s.ask}`],show,picture,
  clue:'Work out the answer yourself first. Then compare the two.',start:s.start,
  steps:[...s.steps,[`The correct answer is ${answer}${unit}, not ${made.value}${unit}.`],[`So this is the slip: ${made.slip}.`]],
  slips:[{value:wrong[0],slip:'',say:`That slip would give ${other.value}${unit}, not ${made.value}${unit}.`},{value:wrong[1],slip:'',say:'Try the question yourself. Do you get the same answer?'}]},wrong,3);
}
/** Column addition, one place at a time. */
const PLACES=['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions'];
const digits=(n:number)=>String(n).split('').reverse().map(Number);
export function addSteps(a:number,b:number):Step[]{
 const x=digits(a),y=digits(b),out:Step[]=[];let carry=0;
 for(let i=0;i<Math.max(x.length,y.length);i++){
  const p=x[i]??0,q=y[i]??0,t=p+q+carry,with_=carry?` + ${carry}`:'';
  const last=i===Math.max(x.length,y.length)-1;
  out.push([`${cap(PLACES[i])}: ${p} + ${q}${with_} = ${t}.${t>9&&!last?` Write ${t%10} and regroup 10 ${PLACES[i]} as 1 ${PLACES[i+1].replace(/s$/,'')}.`:''}`]);carry=t>9?1:0;
 }
 return [...out,['Put the places together.',`${num(a)} + ${num(b)} = ${num(a+b)}`]];
}
export const addNoCarry=(a:number,b:number)=>{const x=digits(a),y=digits(b);return Array.from({length:Math.max(x.length,y.length)},(_,i)=>((x[i]??0)+(y[i]??0))%10*10**i).reduce((s,n)=>s+n,0);};
export function subtractSteps(a:number,b:number):Step[]{
 const x=digits(a),y=digits(b),out:Step[]=[];let borrow=0;
 for(let i=0;i<x.length;i++){
  const q=y[i]??0,top=x[i]-borrow,name=PLACES[i],next=(PLACES[i+1]??'').replace(/s$/,'');
  if(top<0){out.push([`${cap(name)}: there were 0, so we exchange 1 ${next} for 10 ${name}. One was already used, which leaves 9. 9 − ${q} = ${9-q}.`]);borrow=1;}
  else if(top<q){out.push([`${cap(name)}: ${top} is not enough to take away ${q}. Exchange 1 ${next} for 10 ${name}. ${top+10} − ${q} = ${top+10-q}.`]);borrow=1;}
  else{if(top||q||i<x.length-1)out.push([`${cap(name)}: ${top} − ${q} = ${top-q}.${borrow?' (One was exchanged.)':''}`]);borrow=0;}
 }
 return [...out,['Put the places together.',`${num(a)} − ${num(b)} = ${num(a-b)}`],['Check by adding back.',`${num(a-b)} + ${num(b)} = ${num(a)}`]];
}
export const subtractSmallest=(a:number,b:number)=>{const x=digits(a),y=digits(b);return x.reduce((s,n,i)=>s+Math.abs(n-(y[i]??0))*10**i,0);};
/** Split a number into the values of its non-zero digits: 304 → [300, 4]. */
export const expand=(n:number)=>String(n).split('').map((d,i,all)=>Number(d)*10**(all.length-1-i)).filter(Boolean);
export function multiplySteps(a:number,b:number):Step[]{
 if(a<=12&&b<=12){const small=b>5?5:b>2?b-1:0;return small&&b!==small?[[`Split ${b} groups of ${a} into ${small} groups and ${b-small} more.`],[`${small} groups and ${b-small===1?'1 group':`${b-small} groups`}:`,`${small} × ${a} = ${small*a} and ${b-small} × ${a} = ${(b-small)*a}`],['Add the two parts.',`${small*a} + ${(b-small)*a} = ${a*b}`]]:[[`Think of ${count(b,'group')} of ${a}.`],['Add the groups.',`${Array.from({length:b},()=>a).join(' + ')} = ${a*b}`]];}
 if(b<10){const parts=expand(a);return [[`Split ${num(a)} by place value.`,`${num(a)} = ${parts.map(num).join(' + ')}`],...parts.map(p=>[`Multiply the ${num(p)}.`,`${num(p)} × ${b} = ${num(p*b)}`] as Step),['Add the parts.',`${parts.length>1?parts.map(p=>num(p*b)).join(' + ')+' = ':''}${num(a*b)}`]];}
 const tens=Math.floor(b/10)*10,ones=b%10;
 return [[`Split ${b} into ${tens}${ones?` and ${ones}`:''}.`],...(ones?[[`Multiply by the ones.`,`${num(a)} × ${ones} = ${num(a*ones)}`] as Step]:[]),['Multiply by the tens.',`${num(a)} × ${tens} = ${num(a*tens)}`],...(ones?[['Add the two results.',`${num(a*ones)} + ${num(a*tens)} = ${num(a*b)}`] as Step]:[])];
}
export function divideSteps(a:number,b:number):Step[]{
 if(a<=b*10)return [[`Ask: how many ${b}s make ${a}?`],[`Use the ${b} times table.`,`${b} × ${Math.floor(a/b)} = ${b*Math.floor(a/b)}`],...(a%b?[['Find what is left over.',`${a} − ${b*Math.floor(a/b)} = ${a%b}`] as Step]:[[`So ${a} shared into ${b} equal groups gives ${a/b} in each.`,`${a} ÷ ${b} = ${a/b}`] as Step])];
 const out:Step[]=[];let rest=0;
 for(const d of String(a)){const cur=rest*10+Number(d),q=Math.floor(cur/b);if(q||out.length)out.push([`How many ${b}s are in ${cur}? ${q}.${cur-q*b?` ${cur-q*b} left to carry on.`:''}`,`${b} × ${q} = ${b*q}`]);rest=cur%b;}
 return [...out,['Read the answer from left to right.',`${num(a)} ÷ ${b} = ${num(Math.floor(a/b))}${rest?` remainder ${rest}`:''}`],['Check by multiplying.',`${num(Math.floor(a/b))} × ${b}${rest?` + ${rest}`:''} = ${num(a)}`]];
}
