import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {NAMES} from '../core/kit';

const names=(m:Maker,n:number)=>m.r.shuffle(NAMES).slice(0,n);
const ORD=['','first','second','third','fourth','fifth','sixth'];

/** A bar model: one long bar above, its parts below. A part or the whole may be a question mark. */
function bars(label:string,whole:string,parts:{t:string;v:number}[]){
 const W=60,total=parts.reduce((s,p)=>s+p.v,0);let x=0;
 const items:FigureItem[]=[{k:'poly',p:rect(0,8,W,6),fill:'a'},{k:'text',at:[W/2,11],t:whole}];
 for(const p of parts){const w=W*p.v/total;items.push({k:'poly',p:rect(x,0,w,6),fill:p.t==='?'?'paper':'c'},{k:'text',at:[x+w/2,3],t:p.t});x+=w;}
 return figure(label,items);
}
const SYMBOLS=['★','●','▲','■','♥','◆'];

const PATTERNS:Pattern[]=[
 {id:'p2-arrow-chain',family:'four-operations:F033',from:[13948],title:'Missing numbers on arrows that add',objective:'Follow arrows that add on, forwards or backwards, to find a missing number.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const u=m.variant(4),[v0,inc]=m.until(()=>[m.r.int(100,399),[0,0,0].map(()=>m.r.pick([10,20,30,40,50,60,70,80,90,100,150,200]))] as [number,number[]],([v,i])=>v+i[0]+i[1]+i[2]<=999&&![v,v+i[0],v+i[0]+i[1],v+i[0]+i[1]+i[2]].some(x=>i.includes(x)));
   const vals=[v0,v0+inc[0],v0+inc[0]+inc[1],v0+inc[0]+inc[1]+inc[2]];
   const items:FigureItem[]=[];
   vals.forEach((v,i)=>{items.push({k:'poly',p:rect(i*52,0,16,8),fill:i===u?'paper':'a'},{k:'text',at:[i*52+8,4],t:i===u?'?':String(v)});if(i<3)items.push({k:'line',p:[[i*52+16,4],[i*52+52,4]],arrow:true},{k:'text',at:[i*52+34,4],dy:9,t:`+${inc[i]}`});});
   const fwd=u>0,from=fwd?u-1:1,step=fwd?[`Go forwards along the arrow from the box with ${vals[u-1]}. Add ${inc[u-1]}.`,`${vals[u-1]} + ${inc[u-1]} = ${vals[u]}`]:[`Go backwards along the arrow from the box with ${vals[1]}. Take away ${inc[0]}.`,`${vals[1]} − ${inc[0]} = ${vals[0]}`];
   return m.ask({ask:'What number goes in the box with the question mark?',answer:vals[u],context:['Each arrow shows the number that is added to go from one box to the next box.'],
    picture:figure(`Four boxes in a row joined by three arrows pointing right. The boxes show ${vals.map((v,i)=>i===u?'?':v).join(', ')}. The numbers on the arrows are ${inc.map(i=>'+'+i).join(', ')}.`,items),
    clue:fwd?'An arrow that points to the box means add the number on it to the box before.':'To go backwards along an arrow, take away the number on it.',start:fwd?`Start at the box with ${vals[from]}. The arrow after it says +${inc[from]}.`:`Start at the box with ${vals[1]}. The arrow before it says +${inc[0]}.`,
    steps:[[`The box with the question mark has ${fwd?'an arrow coming in from the left, so go forwards from its neighbour':'an arrow going out to the right, so go backwards from its neighbour'}.`],step as [string,string]],slips:[{value:fwd?vals[u-1]-inc[u-1]:vals[1]+inc[0],slip:fwd?'subtracted going forwards':'added going backwards',say:fwd?'The arrow points forwards, so the number gets bigger. Add.':'You are going against the arrow. Take away.'}]});
  }},
 {id:'p2-bar-model-add',family:'four-operations:F038',from:[76082],title:'Missing number in an addition bar model',objective:'Use a bar model with a whole and two parts to find the missing number.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),total=m.r.int(300,950),p1=m.until(()=>m.r.int(60,total-60),x=>x/total>=.2&&x/total<=.8),p2=total-p1,first=m.r.int(0,1)===0;
   const parts=v===0?[{t:String(p1),v:p1},{t:String(p2),v:p2}]:first?[{t:'?',v:p1},{t:String(p2),v:p2}]:[{t:String(p1),v:p1},{t:'?',v:p2}];
   const known=v===0?0:first?p2:p1,ans=v===0?total:v===1?(first?p1:p2):(first?p1:p2);
   const pic=bars(v===0?'A long bar with a question mark above two shorter bars joined end to end. The shorter bars are '+p1+' and '+p2+'.':`A long bar of ${total} above two shorter bars joined end to end. One shorter bar is ${known} and the other is a question mark.`,v===0?'?':String(total),parts);
   return m.ask({ask:'What number goes in the box with the question mark?',answer:ans,context:['The long bar is the whole. The two short bars together make the whole.'],picture:pic,
    clue:v===0?'The two parts together make the whole, so add them.':'The two parts together make the whole. Take the part you know away from the whole.',start:v===0?`Add the two parts: ${p1} and ${p2}.`:`Take ${known} away from ${total}.`,
    steps:v===0?[['The question mark is the whole, so add the two parts.'],['Add.',`${p1} + ${p2} = ${total}`]]:[['The question mark is one part, so take the known part away from the whole.'],['Subtract.',`${total} − ${known} = ${ans}`]],
    slips:v===0?[{value:Math.abs(p1-p2),slip:'subtracted the parts',say:'The whole is bigger than each part. Add the two parts.'}]:[{value:total+known,slip:'added the numbers',say:'The question mark is a part, so it is smaller than the whole. Take away.'}]});
  }},
 {id:'p2-pair-totals',family:'four-operations:F032',from:[39503],title:'Three boxes, two pair totals',objective:'Use two pair totals and one known amount to find an unknown amount.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const v=m.variant(2),[kind,what]=m.r.pick([['Box','beads'],['Bag','marbles'],['Box','stickers']]),A=m.r.int(120,400),B=m.r.int(100,300),C=m.until(()=>m.r.int(100,300),c=>c!==B);
   const ab=A+B,ac=A+C,given=v?B:C,gl=v?'B':'C',tl=v?'C':'B',ans=v?C:B;
   return m.ask({ask:`How many ${what} are in ${kind} ${tl}?`,answer:ans,context:[`${kind} A and ${kind} B have ${ab} ${what} altogether.`,`${kind} A and ${kind} C have ${ac} ${what} altogether.`,`${kind} ${gl} has ${given} ${what}.`],
    clue:'Find the number in the box that is in both pairs. Then use it for the other pair.',start:`Use ${kind} ${gl}. It is in one pair, and it is not the box in both pairs.`,
    steps:[[`Find ${kind} A. Take ${kind} ${gl} away from its pair.`,v?`${ab} − ${given} = ${A}`:`${ac} − ${given} = ${A}`],[`Take ${kind} A away from the other pair.`,v?`${ac} − ${A} = ${ans}`:`${ab} − ${A} = ${ans}`]],
    slips:[{value:v?ac-given:ab-given,slip:'took the known amount from the wrong pair',say:`${kind} ${gl} is not in that pair. Use the pair that has ${kind} ${gl}.`},{value:A,slip:'stopped after finding Box A',say:`That is ${kind} A. You still need ${kind} ${tl}.`}]});
  }},
 {id:'p2-shape-position',family:'whole-numbers:F025',from:[48057],title:'Which shape is in this place?',objective:'Count from the left or the right to name the shape in an ordinal place.',skillIds:['P2.S.WN.01'],
  make:m=>{
   const KINDS=['circle','square','triangle','rectangle'],n=m.r.int(5,7),fromRight=m.variant(2)===1;
   const [row,place]=m.until(()=>[Array.from({length:n},()=>m.r.pick(KINDS)),m.r.int(2,5)] as [string[],number],([row,place])=>{const idx=fromRight?n-place:place-1;return row[n-1-idx]!==row[idx]&&new Set(row).size>=3;});
   const idx=fromRight?n-place:place-1;
   const items:FigureItem[]=[{k:'text',at:[-9,0],t:'Left'},{k:'text',at:[n*12+3,0],t:'Right'}];
   row.forEach((k,i)=>{const x=i*12+2;items.push(k==='circle'?{k:'circle',c:[x,0],r:4.5,fill:'b'}:k==='square'?{k:'poly',p:rect(x-4,-4,8,8),fill:'c'}:k==='triangle'?{k:'poly',p:[[x-5,-4],[x+5,-4],[x,5]],fill:'d'}:{k:'poly',p:rect(x-5.5,-3,11,6),fill:'a'});});
   const side=fromRight?'right':'left',answer=row[idx];
   return m.choose({ask:`Which shape is ${ORD[place]} from the ${side}?`,answer,picture:figure(`A row of ${n} shapes from left to right: ${row.join(', ')}.`,items),
    clue:'Start counting at the end that the question names. The shape at that end is first.',start:`Start at the ${side} end. Count ${ORD[place]} places.`,
    steps:[[`Start at the ${side} end. That shape is the first.`],[`Count on to the ${ORD[place]} shape.`],[`It is the ${answer}.`]],
    slips:[{value:row[n-1-idx],slip:'counted from the other end',say:`Check which end you start from. The question says ${side}.`}]},KINDS.filter(k=>k!==answer));
  }},
 {id:'p2-digits-best-answer',family:'whole-numbers:F026',from:[48090],title:'Place the digits to get the best answer',objective:'Place four digits in boxes, each once, to make the smallest or greatest answer.',skillIds:['P2.S.WN.04','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),d=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,4).sort((a,b)=>a-b),[a,b,c,e]=d;
   const answer=v===0?10*(a+b)+(c+e):v===1?10*(c+e)+(a+b):10*e+c-(10*a+b);
   const show=v===2?'☐☐ − ☐☐':'☐☐ + ☐☐',word=v===0?'smallest':'greatest';
   return m.ask({ask:`Use each of the digits ${a}, ${b}, ${c} and ${e} once to fill the boxes. What is the ${word} answer you can make?`,answer,show,
    clue:v===0?'To make a sum as small as possible, put the smallest digits in the tens places.':v===1?'To make a sum as great as possible, put the greatest digits in the tens places.':'To make a difference as great as possible, take the smallest number away from the greatest number.',
    start:v===2?`Make the greatest two-digit number with ${e} and ${c}. Make the smallest with ${a} and ${b}.`:`Which two digits go in the tens places? Think about ${v===0?'the smallest':'the greatest'}.`,
    steps:v===0?[['The smallest digits go in the tens places.',`${a} and ${b}`],['The other two digits go in the ones places.',`${c} and ${e}`],['Add the numbers they make.',`${a}0 + ${b}0 + ${c} + ${e} = ${answer}`]]:
     v===1?[['The greatest digits go in the tens places.',`${c} and ${e}`],['The other two digits go in the ones places.',`${a} and ${b}`],['Add the numbers they make.',`${c}0 + ${e}0 + ${a} + ${b} = ${answer}`]]:
     [['The first number should be the greatest it can be.',`${e}${c}`],['The second number should be the smallest it can be.',`${a}${b}`],['Subtract.',`${e}${c} − ${a}${b} = ${answer}`]],
    slips:[{value:v===0?10*(c+e)+(a+b):v===1?10*(a+b)+(c+e):10*e+c-(10*b+a)||0,slip:'put the digits in the wrong places',say:'Think about which places matter most. The tens places count for more.'}]});
  }},
 {id:'p2-product-and-difference',family:'four-operations:F037',from:[79304],title:'Two numbers from their product and difference',objective:'Use factor pairs to find two numbers from their product and how far apart they are.',skillIds:['P2.S.MD.01','P2.S.MD.04'],
  make:m=>{
   const [a,d]=m.until(()=>[m.r.int(2,9),m.r.int(1,8)] as [number,number],([a,d])=>[a,a+d].some(x=>[2,3,4,5,10].includes(x))&&a+d<=10&&a*(a+d)<=60),b=a+d,p=a*b;
   const pairs:string[]=[];for(let i=1;i*i<=p;i++)if(p%i===0)pairs.push(`${i} × ${p/i}`);
   return m.pair({ask:'What are the two numbers?',context:m.variant(2)===0?[`The product of two numbers is ${p}.`,`The bigger number is ${d} more than the smaller number.`]:[`I multiply two numbers and get ${p}.`,`I take the smaller number away from the bigger number and get ${d}.`],
    clue:'Write the pairs of numbers that multiply to the product. Then find the pair that is the right distance apart.',start:`List the pairs: ${pairs.slice(0,2).join(', ')} and so on.`,
    steps:[['List every pair that makes the product.',pairs.join(', ')],[`Find the pair that differs by ${d}.`,`${b} − ${a} = ${d}`],[`The numbers are ${a} and ${b}.`]]},[a,b],['(a) Smaller number','(b) Bigger number']);
  }},
 {id:'p2-odd-pair-sum',family:'whole-numbers:F024',from:[47834],title:'Which two odd numbers make the total?',objective:'Pick the two odd number cards that add to a given total.',skillIds:['P2.S.WN.06','P2.S.AS.01'],
  make:m=>{
   const [odd,even]=m.until(()=>{const o=m.r.shuffle(Array.from({length:50},(_,i)=>101+2*i)).slice(0,3),e=m.r.shuffle(Array.from({length:50},(_,i)=>100+2*i)).slice(0,2);return [o,e] as [number[],number[]];},([o,e])=>{
    const all=[...o,...e],T=o[0]+o[1];let hits=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(all[i]+all[j]===T)hits++;return hits===1&&Math.abs(o[0]-o[1])>=10&&Math.abs(o[0]-o[2])>=10&&Math.abs(o[1]-o[2])>=10;});
   const T=odd[0]+odd[1],cards=[...odd,...even].sort((a,b)=>a-b),[x,y]=[odd[0],odd[1]].sort((a,b)=>a-b),answer=`${x} and ${y}`;
   const wrong=[[...odd].sort((a,b)=>a-b).slice(1),[odd[0],odd[2]].sort((a,b)=>a-b),[odd[1],odd[2]].sort((a,b)=>a-b),[...even].sort((a,b)=>a-b)].map(p=>`${p[0]} and ${p[1]}`).filter(s=>s!==answer);
   return m.choose({ask:`Two of the cards are odd numbers that add up to ${T}. Which two cards are they?`,answer,context:[`The number cards are ${cards.join(', ')}.`],
    clue:'An odd number has an odd digit in the ones place. Only the odd cards can be used.',start:`Find the odd cards first. Then try adding them in pairs.`,
    steps:[['Find the odd cards.',odd.slice().sort((a,b)=>a-b).join(', ')],['Add pairs of the odd cards to find the total.',`${x} + ${y} = ${T}`],[`The two cards are ${answer}.`]]},wrong);
  }},
 {id:'p2-true-false-sharing',family:'four-operations:F016',from:[36],title:'Which statement about counting and sharing is true?',objective:'Count a collection and test whether it can be shared equally.',skillIds:['P2.S.MD.02','P2.S.MD.04'],
  make:m=>{
   const n=m.r.int(12,48),thing=m.r.pick(['balloons','apples','marbles','stickers']),[who]=names(m,1);
   const truth=(s:{t:string;ok:boolean})=>s.ok;
   const pool:{t:string;ok:boolean}[]=[];
   for(const x of [n-10,n-2,n-1,n,n+1,n+2,n+10])pool.push({t:`There are ${x} ${thing} altogether.`,ok:x===n});
   for(let k=2;k<=9;k++)pool.push({t:`The ${thing} can be shared equally among ${k} children.`,ok:n%k===0});
   for(let k=1;k<=8;k++)pool.push({t:`${who} can share the ${thing} equally with ${k} ${k===1?'friend':'friends'}.`,ok:n%(k+1)===0});
   const trues=m.r.shuffle(pool.filter(truth)),falses=m.r.shuffle(pool.filter(s=>!s.ok)),answer=trues[0].t,wrong=falses.slice(0,3).map(s=>s.t);
   const items:FigureItem[]=Array.from({length:n},(_,i)=>({k:'circle' as const,c:[(i%10)*5,-Math.floor(i/10)*5] as Pt,r:1.9,fill:'b' as const}));
   return m.choose({ask:'Which statement is true?',answer,context:[`Each circle stands for one of the ${thing}.`],picture:figure(`Circles standing for ${thing}, in rows of ten. The last row may have fewer.`,items),
    clue:'Count all the circles first. Then test each statement. To share equally among a number of people, the total must divide with nothing left over.',start:`Count the circles. Then check each statement with that number.`,
    steps:[['Count the circles.',`${n} ${thing}`],['Check each statement against the number you counted. Sharing with friends includes the person who shares.'],[`The true statement is: ${answer}`]]},wrong);
  }},
 {id:'p2-rate-from-sample',family:'four-operations:F027',from:[19811],title:'How many can be made with a larger supply?',objective:'Find how much one item needs from a small sample, then see how many items a larger supply makes.',skillIds:['P2.S.MD.02','P2.S.MD.03'],
  make:m=>{
   const [mat,made,one,per]=m.r.pick([['toothpicks','triangles','triangle',3],['sticks','squares','square',4],['beads','bracelets','bracelet',m.r.pick([4,5,6])],['stickers','cards','card',m.r.pick([3,4,5])]]) as [string,string,string,number];
   const u=m.r.int(2,4),k=m.until(()=>m.r.int(u+2,9),x=>x!==u),[who]=names(m,1),sample=per*u,total=per*k;
   return m.ask({ask:`How many ${made} can ${who} make with ${total} ${mat}?`,answer:k,context:[`${who} uses ${sample} ${mat} to make ${u} ${made}.`,`Each ${one} uses the same number of ${mat}.`],
    clue:'First find how many are used for one. Then see how many of those fit into the whole supply.',start:`Share ${sample} ${mat} equally among ${u} ${made}.`,
    steps:[[`Find the number of ${mat} for one ${one}.`,`${sample} ÷ ${u} = ${per}`],[`Find how many groups of ${per} are in ${total}.`,`${total} ÷ ${per} = ${k}`]],
    slips:[{value:per,slip:'found how many for one',say:`That is the number of ${mat} for one ${one}. Now divide ${total} by ${per}.`},{value:total-sample+u,slip:'subtracted instead of dividing',say:'Each one uses the same number of items, so use division.'}]});
  }},
 {id:'p2-make-up-to',family:'whole-numbers:F019',from:[22809],title:'How many more to make a dollar, 100 or 1000?',objective:'Use a bar model to find how much more is needed to reach a target.',skillIds:['P2.S.AS.01','P2.S.MONEY.04'],
  make:m=>{
   const v=m.variant(3),[who]=names(m,1),whole=v===0?100:v===1?100:1000,have=v===0?5*m.r.int(3,18):v===1?m.r.int(21,89):10*m.r.int(21,89),need=whole-have;
   const lab=v===0?'$1':String(whole),part=v===0?`${have}¢`:String(have);
   return m.ask({ask:v===0?`${who} has ${have} cents. How many more cents does ${who} need to make $1?`:`What number must be added to ${have} to make ${whole}?`,answer:need,unit:v===0?'cents':undefined,context:v===0?['$1 is the same as 100 cents.']:undefined,
    picture:bars(v===0?`A bar of $1 above two short bars. One is ${have} cents and the other is a question mark.`:`A bar of ${whole} above two short bars. One is ${have} and the other is a question mark.`,lab,[{t:part,v:have},{t:'?',v:need}]),
    clue:'The two short bars make the long bar. Take the part you know away from the whole.',start:`Take ${have} away from ${whole}.`,
    steps:[[v===0?'$1 is 100 cents. The question mark is the part still needed, so take away the cents already there.':'The question mark is the part still needed, so take away the part you know.'],['Subtract.',`${whole} − ${have} = ${need}`]],
    slips:[{value:whole+have,slip:'added instead of taking away',say:'The whole is the long bar. The missing part is smaller, so take away.'}]});
  }},
 {id:'p2-number-from-clues',family:'whole-numbers:F023',from:[32723],title:'Find the number from place-value clues',objective:'Build a number from clues about its digits and their values.',skillIds:['P2.S.WN.02','P2.S.WN.06'],
  make:m=>{
   if(m.variant(2)===0){
    const h=m.r.int(1,9),t=m.r.int(1,9),[words,o]=m.r.pick([['the smallest odd digit',1],['the greatest odd digit',9],['the greatest even digit',8],['the smallest even digit that is not 0',2]]) as [string,number],n=h*100+t*10+o;
    return m.ask({ask:'What is the number?',answer:n,context:['I am thinking of a 3-digit number.',`The digit in the hundreds place stands for ${h*100}.`,`The digit in the tens place has a value of ${t*10}.`,`The digit in the ones place is ${words}.`],
     clue:'Find each digit one at a time. A digit in the hundreds place stands for hundreds, and so on.',start:`${h*100} is ${h} hundreds. ${t*10} is ${t} tens.`,
     steps:[['Hundreds digit.',String(h)],['Tens digit.',String(t)],[`Ones digit: ${words}.`,String(o)],['Write the digits together.',String(n)]],
     slips:[{value:h*100+t*10,slip:'left out the ones digit',say:'There are three digits. Use the clue about the ones place too.'}]});
   }
   const k=m.r.int(2,8),d=m.r.int(1,9),S=k+d,n=10*k+d;
   return m.ask({ask:'What is the number?',answer:n,context:['I am thinking of a 2-digit number.',`It is more than ${10*k} and less than ${10*k+10}.`,`The sum of its digits is ${S}.`],
    clue:'The number is between two tens, so the tens digit is already known.',start:`The tens digit is ${k}. What must the ones digit add to ${k} to make ${S}?`,
    steps:[['The tens digit is the tens digit of every number in the range.',String(k)],['Find the ones digit.',`${S} − ${k} = ${d}`],['Write the digits together.',String(n)]],
    slips:[{value:`${d}${k}`,slip:'wrote the digits the wrong way round',say:`The number must be between ${10*k} and ${10*k+10}.`}]});
  }},
 {id:'p2-floors-compare',family:'whole-numbers:F027',from:[72804],title:'Who lives on the highest or lowest floor?',objective:'Use floors above and below to compare where four children live.',skillIds:['P2.S.WN.04','P2.S.AS.01'],
  make:m=>{
   const [A,B,C,D]=names(m,4),highest=m.variant(2)===0;
   const [fa,k,j,fd]=m.until(()=>[m.r.int(3,9),m.r.int(2,6),m.r.int(2,6),m.r.int(2,14)] as [number,number,number,number],([fa,k,j,fd])=>{const f=[fa,fa+k,fa+k-j,fd],best=highest?Math.max(...f):Math.min(...f);return f[2]>=1&&new Set(f).size===4&&f.filter(x=>x===best).length===1;});
   const fb=fa+k,fc=fb-j,floors=[fa,fb,fc,fd];
   const who=[A,B,C,D],best=highest?Math.max(...floors):Math.min(...floors),answer=who[floors.indexOf(best)];
   return m.choose({ask:`Who lives on the ${highest?'highest':'lowest'} floor?`,answer,context:[`${A} lives on floor ${fa}.`,`${B} lives ${k} floors above ${A}.`,`${C} lives ${j} floors below ${B}.`,`${D} lives on floor ${fd}.`],
    clue:'Find the floor number for each child. Then compare.',start:`${A} is on floor ${fa}. ${B} is ${k} floors above ${A}.`,
    steps:[[`${B} is above ${A}, so add.`,`${fa} + ${k} = ${fb}`],[`${C} is below ${B}, so take away.`,`${fb} − ${j} = ${fc}`],['The four floors are:',`${A} ${fa}, ${B} ${fb}, ${C} ${fc}, ${D} ${fd}`],[`The ${highest?'highest':'lowest'} floor is ${best}. ${answer} lives there.`]]},who.filter(x=>x!==answer));
  }},
 {id:'p2-square-symbol',family:'algebra:F001',from:[48091],title:'A symbol times itself, then added',objective:'Find a symbol by multiplying it by itself and then using a sum.',skillIds:['P2.S.MD.01','P2.S.MD.04'],
  make:m=>{
   const [s,t]=m.r.shuffle(SYMBOLS).slice(0,2),r=m.r.pick([2,3,4,5]),sq=r*r,other=m.r.int(2,15),sum=r+other;
   return m.ask({ask:`What is the value of ${t}?`,answer:other,context:[`${s} × ${s} = ${sq}`,`${s} + ${t} = ${sum}`],
    clue:'The same symbol stands for the same number. Find the symbol that times itself makes the product.',start:`Which number times itself makes ${sq}?`,
    steps:[[`Find the number that multiplies by itself to make ${sq}.`,`${r} × ${r} = ${sq}, so ${s} = ${r}`],[`Take ${r} away from ${sum}.`,`${sum} − ${r} = ${other}`]],
    slips:[{value:r,slip:'gave the value of the first symbol',say:`${r} is the value of ${s}. The question asks for ${t}.`},{value:sq/2,slip:'halved the product',say:`${s} × ${s} means ${s} times itself, not ${s} + ${s}.`}]});
  }},
 {id:'p2-symbol-clues',family:'algebra:F002',from:[83398],title:'Find a symbol from linked clues',objective:'Use clues that link three symbols to find the value of one.',skillIds:['P2.S.AS.01','P2.S.MD.01'],
  make:m=>{
   const [a,b,c]=m.r.shuffle(SYMBOLS).slice(0,3),v=m.variant(2),x=m.r.int(2,9),y=m.r.int(2,9),z=m.r.int(2,12);
   if(v===0){
    const k=m.r.pick([2,3]);
    return m.ask({ask:`What is the value of ${c}?`,answer:z,context:[`${Array(k).fill(a).join(' + ')} = ${k*x}`,`${a} + ${b} = ${x+y}`,`${b} + ${c} = ${y+z}`],
     clue:'Use the clues in order. The first clue gives the value of one symbol.',start:`The first clue has the same symbol more than once. Divide ${k*x} by the number of times it appears.`,
     steps:[[`Find ${a}.`,`${k*x} ÷ ${k} = ${x}`],[`Find ${b}.`,`${x+y} − ${x} = ${y}`],[`Find ${c}.`,`${y+z} − ${y} = ${z}`]],
     slips:[{value:y,slip:`found ${b} but not ${c}`,say:`That is ${b}. One more step finds ${c}.`}]});
   }
   const d=m.r.int(2,6);
   return m.ask({ask:`What is the value of ${c}?`,answer:z,context:[`${a} + ${a} = ${2*x}`,`${b} = ${a} + ${d}`,`${b} + ${c} = ${x+d+z}`],
    clue:'Use the clues in order. The first clue gives the value of one symbol.',start:`The first clue has the same symbol twice. Split ${2*x} equally between them.`,
    steps:[[`Find ${a}.`,`${2*x} ÷ 2 = ${x}`],[`Find ${b}.`,`${x} + ${d} = ${x+d}`],[`Find ${c}.`,`${x+d+z} − ${x+d} = ${z}`]],
    slips:[{value:x+d,slip:`found ${b} but not ${c}`,say:`That is ${b}. One more step finds ${c}.`}]});
  }},
 {id:'p2-line-between',family:'other:F002',from:[35091],title:'Who is first or last in the line?',objective:'Use clues with “between” and “in front of” to place children in a line.',skillIds:['P2.S.WN.04'],
  make:m=>{
   const [A,B,C,D]=names(m,4),v=m.variant(2);
   const ctx=v===0?[`${A} is at the front of the line.`,`${B} is between ${A} and ${C}.`,`${C} is in front of ${D}.`]:[`${D} is at the back of the line.`,`${C} is between ${B} and ${D}.`,`${B} is behind ${A}.`];
   const ord=v===0?[A,B,C,D]:[A,B,C,D],answer=v===0?D:A,[first,...rest]=ctx;
   return m.choose({ask:v===0?'Who is at the back of the line?':'Who is at the front of the line?',answer,context:[`${[A,B,C,D].sort().slice(0,3).join(', ')} and ${[A,B,C,D].sort()[3]} stand in a line.`,first,...m.r.shuffle(rest)],
    clue:'Put the child you know in place first. Then add the others one clue at a time.',start:`${v===0?A:D} is ${v===0?'at the front':'at the back'}. Where does the next clue put the others?`,
    steps:[['Use the clues to put the children in order, from front to back.',ord.join(', ')],[`${answer} is ${v===0?'at the back':'at the front'}.`]]},ord.filter(x=>x!==answer));
  }},
 {id:'p2-ten-hundred-more-less',family:'new:more-less-place-value',from:[13643],title:'Ten or one hundred more or less',objective:'Find a number that is 1, 10 or 100 more or less than another number.',skillIds:['P2.S.WN.02','P2.S.WN.04'],
  make:m=>{
   const OPS=[{w:'10 more than',d:10},{w:'10 less than',d:-10},{w:'100 more than',d:100},{w:'100 less than',d:-100},{w:'1 more than',d:1},{w:'1 less than',d:-1}],hard=m.variant(2)===1;
   const pickNum=(d:number)=>m.until(()=>m.r.int(101,899),x=>{const r=x+d;if(r<100||r>999)return false;if(!hard)return true;return Math.abs(d)===10?Math.floor(r/100)!==Math.floor(x/100):Math.abs(d)===1?Math.floor(r/10)!==Math.floor(x/10):true;});
   const [o1,o2]=m.r.shuffle(OPS).slice(0,2),x=pickNum(o1.d),y=pickNum(o2.d);
   return m.pair({ask:`(a) What is ${o1.w} ${x}? (b) What is ${o2.w} ${y}?`,clue:'More means add. Less means take away. Only the place that changes needs thinking about.',start:`For (a), change the ${Math.abs(o1.d)===100?'hundreds':Math.abs(o1.d)===10?'tens':'ones'} digit of ${x}.`,
    steps:[[`(a) ${o1.w} ${x}`,`${x} ${o1.d>0?'+':'−'} ${Math.abs(o1.d)} = ${x+o1.d}`],[`(b) ${o2.w} ${y}`,`${y} ${o2.d>0?'+':'−'} ${Math.abs(o2.d)} = ${y+o2.d}`]]},[x+o1.d,y+o2.d],['(a)','(b)']);
  }},
 {id:'p2-tens-and-ones',family:'new:tens-and-ones',from:[39750],title:'Tens and ones that make a number',objective:'Change between a number and an amount written as tens and ones, even when there are more than nine ones.',skillIds:['P2.S.WN.02'],
  make:m=>{
   if(m.variant(2)===0){
    const t=m.r.int(20,85),o=m.r.int(10,60),n=t*10+o;
    return m.ask({ask:`What number is ${t} tens and ${o} ones?`,answer:n,clue:'Each ten is worth 10. Find the tens first, then add the ones.',start:`${t} tens is ${t*10}.`,
     steps:[[`${t} tens is ${t} × 10.`,`${t} × 10 = ${t*10}`],['Add the ones.',`${t*10} + ${o} = ${n}`]],slips:[{value:t+o,slip:'added the numbers as they are',say:'Each ten is worth 10, not 1.'}]});
   }
   const o=m.r.int(11,39),t=m.r.int(20,85),n=t*10+o;
   return m.ask({ask:`${n} = ☐ tens + ${o} ones. What number goes in the box?`,answer:t,clue:'Take the ones away first. What is left must be made of tens.',start:`${n} − ${o} = ${t*10}. How many tens are in ${t*10}?`,
    steps:[['Take away the ones.',`${n} − ${o} = ${t*10}`],['Find how many tens.',`${t*10} ÷ 10 = ${t}`]],slips:[{value:Math.floor(n/10),slip:'forgot the ones were already counted',say:`${o} of the ones are not in the tens. Take ${o} away first.`}]});
  }},
 {id:'p2-two-days-total',family:'new:total-from-more-than',from:[16560],title:'Total on two days from a difference',objective:'Use “more than” to find the number on the other day, then find the total.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const [what,doing]=m.r.pick([['visitors','came to the zoo'],['books','were borrowed from the library'],['pupils','went to the fair']]),days=m.r.shuffle(['Monday','Tuesday','Wednesday','Thursday','Friday']).slice(0,2),[d1,d2]=days,given=m.variant(2)===0;
   const [small,diff]=m.until(()=>[m.r.int(120,420),m.r.int(40,300)] as [number,number],([s,d])=>2*s+d<=999),big=small+diff;
   const other=given?small:big,shown=given?big:small,total=small+big;
   return m.ask({ask:`How many ${what} ${doing} on the two days altogether?`,answer:total,context:[`On ${given?d1:d2}, ${shown} ${what} ${doing}.`,`There were ${diff} more ${what} on ${d1} than on ${d2}.`],
    clue:'First find the number on the other day. Then add the two days.',start:given?`${d1} has more. Take ${diff} away from ${shown} to find ${d2}.`:`${d1} has more. Add ${diff} to ${shown} to find ${d1}.`,
    steps:[[given?`${d2} had ${diff} fewer, so take away.`:`${d1} had ${diff} more, so add.`,given?`${shown} − ${diff} = ${other}`:`${shown} + ${diff} = ${other}`],['Add the two days.',`${shown} + ${other} = ${total}`]],
    slips:[{value:other,slip:'found the other day only',say:'You have found one day. The question asks for both days together.'},{value:shown+diff,slip:'added the difference to the number shown',say:given?`${d1} has more than ${d2}. Check which day you are told about.`:'Add the difference to the day with fewer, then add the two days.'}]});
  }},
 {id:'p2-equal-spacing',family:'new:equal-spacing',from:[31536],title:'Distance between things that are equally spaced',objective:'Count the gaps between objects that are equally far apart and find the distance.',skillIds:['P2.S.MD.01','P2.S.MEASURE.01'],
  make:m=>{
   const thing=m.r.pick(['Lantern','Tree','Flag']),n=m.r.int(5,7),s=m.r.int(2,9),i=m.r.int(1,2),j=m.until(()=>m.r.int(i+2,n),x=>x>i+1),gaps=j-i;
   const items:FigureItem[]=[{k:'line',p:[[0,0],[(n-1)*s,0]]},...Array.from({length:n},(_,k):FigureItem[]=>[{k:'dot',at:[k*s,0]},{k:'text',at:[k*s,0],dy:-8,t:String(k+1)}]).flat(),{k:'side',a:[0,0],b:[s,0],t:`${s} m`,bar:true}];
   return m.ask({ask:`What is the distance between ${thing.toLowerCase()} ${i} and ${thing.toLowerCase()} ${j}?`,answer:gaps*s,unit:'m',context:[`${n} ${thing.toLowerCase()}s are placed in a straight line. They are the same distance apart.`],picture:figure(`${n} dots in a line, numbered 1 to ${n} from the left. The distance from number 1 to number 2 is ${s} m. All the gaps are equal.`,items),
    clue:'Count the gaps between the two objects, not the objects.',start:`Count the gaps from ${thing.toLowerCase()} ${i} to ${thing.toLowerCase()} ${j}.`,
    steps:[[`Count the gaps from ${i} to ${j}.`,`${j} − ${i} = ${gaps} gaps`],['Each gap is the same length.',`${gaps} × ${s} = ${gaps*s}`]],
    slips:[{value:(gaps+1)*s,slip:'counted objects instead of gaps',say:'Count the gaps between the objects, not the objects.'}]});
  }},
 {id:'p2-count-odd-even',family:'new:count-odd-even',from:[17136],title:'How many odd or even numbers in a list?',objective:'Count the odd or even numbers in a range of whole numbers.',skillIds:['P2.S.WN.06'],
  make:m=>{
   const odd=m.variant(2)===0,a=m.r.int(20,95),len=m.r.int(8,16),b=a+len-1,kind=odd?'odd':'even';
   let count=0;for(let x=a;x<=b;x++)if(x%2===(odd?1:0))count++;
   return m.ask({ask:`How many ${kind} numbers are there from ${a} to ${b}? Count ${a} and ${b} too.`,answer:count,clue:`${odd?'An odd':'An even'} number comes every second number. Write down the numbers you are counting.`,start:`Is ${a} ${kind}? Find the first ${kind} number in the list, then count on in twos.`,
    steps:[[`Find the first and last ${kind} numbers in the list.`],[`List all the ${kind} numbers and count them.`,String(count)]],slips:[{value:b-a+1,slip:'counted every number',say:`Only the ${kind} numbers count.`}]});
  }},
];
export default define(2,PATTERNS);
