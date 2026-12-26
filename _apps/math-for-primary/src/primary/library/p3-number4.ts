import {define,type Maker,type Pattern} from './define';
import {NAMES,num,type Slip} from '../core/kit';

/** Primary 3: steady rates, undoing two steps, stocks that meet or run out, pair totals with a link, digit cards, unit chains and equal values. */
const MUL='P3.S.MD.03',DIV='P3.S.MD.04',AS='P3.S.AS.01',TABLES='P3.S.MD.01',WN='P3.S.WN.03',MONEY='P3.S.MONEY.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value:typeof value==='number'&&!Number.isInteger(value)?NaN:value,slip,say});
const name=(m:Maker)=>m.r.pick(NAMES);
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ord=(n:number)=>{const t=n%100;return n+(t>=11&&t<=13?'th':({1:'st',2:'nd',3:'rd'} as Record<number,string>)[n%10]||'th');};
const perms=(d:number[]):number[][]=>d.length<=1?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const TWICE:Record<number,string>={2:'twice',3:'three times',4:'four times',5:'five times',6:'six times'};

type Op={k:'mul'|'div'|'add'|'sub';x:number};
const apply=(o:Op,v:number):number|null=>o.k==='mul'?v*o.x:o.k==='add'?v+o.x:o.k==='sub'?(v>o.x?v-o.x:null):(v%o.x===0?v/o.x:null);
const undo=(o:Op,v:number):number|null=>o.k==='mul'?(v%o.x===0?v/o.x:null):o.k==='div'?v*o.x:o.k==='add'?(v>o.x?v-o.x:null):v+o.x;
const say=(o:Op)=>o.k==='mul'?`multiply it by ${o.x}`:o.k==='div'?`divide it by ${o.x}`:o.k==='add'?`add ${o.x} to it`:`take ${o.x} away from it`;
const back:Record<Op['k'],string>={mul:'divide by',div:'multiply by',add:'take away',sub:'add'};
const sayNum=(o:Op)=>o.k==='mul'?`multiply the number by ${o.x}`:o.k==='div'?`divide the number by ${o.x}`:o.k==='add'?`add ${o.x} to the number`:`take ${o.x} away from the number`;
const inverseSym:Record<Op['k'],string>={mul:'÷',div:'×',add:'−',sub:'+'};

const PATTERNS:Pattern[]=[
 {id:'p3-steady-rate-workers',family:'read:p3-044',from:[91613,112057],title:'Steady rate: a longer time, or several workers together',objective:'Find how much is done in one period, or by all the workers in one period, then scale up to the new time or to the whole job.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const {mach,act,th}=m.r.pick([{mach:'printer',act:'print',th:'pages'},{mach:'machine',act:'fill',th:'bottles'},{mach:'sewing machine',act:'sew',th:'buttons'},{mach:'oven',act:'bake',th:'buns'}]);
    const t=m.r.int(2,6),x=m.r.pick([20,30,40,50,60,80]),k=m.r.int(3,9),T=t*k;
    return m.ask({ask:`At this rate, how many ${th} can it ${act} in ${T} minutes?`,answer:x*k,context:[`A ${mach} takes ${t} minutes to ${act} ${x} ${th}.`,'It works at the same rate all the time.'],
     clue:'The machine does the same amount in every equal stretch of time. Count how many stretches fit into the new time.',start:`How many groups of ${t} minutes make ${T} minutes?`,
     steps:[[`Find how many groups of ${t} minutes there are in ${T} minutes.`,`${T} ÷ ${t} = ${k}`],[`Each group of ${t} minutes gives ${x} ${th}.`,`${k} × ${x} = ${x*k}`]],
     slips:[s(k,'only the number of groups of minutes was found',`That is how many groups of ${t} minutes there are. Each group gives ${x} ${th}.`),s(x*T,`the ${th} were multiplied by the minutes`,`${x} ${th} are for ${t} minutes, not for 1 minute. Count groups of ${t} minutes first.`)]});
   }
   if(v===1){
    const {s:sg,p,act,th,u}=m.r.pick([{s:'worm',p:'worms',act:'eat',th:'cherries',u:'days'},{s:'painter',p:'painters',act:'paint',th:'fence panels',u:'hours'},{s:'baker',p:'bakers',act:'ice',th:'cupcakes',u:'hours'},{s:'ant',p:'ants',act:'carry',th:'crumbs',u:'minutes'}]);
    const w=m.r.int(2,5),t=m.r.int(2,4),x=m.r.pick([20,30,40,50]),k=m.r.int(2,6),N=w*x*k;
    return m.ask({ask:`How many ${u} do the ${p} need to ${act} all of them?`,answer:t*k,unit:u,context:[`There are ${N} ${th} to ${act}.`,`${w} ${p} start at the same time. Each ${sg} takes ${t} ${u} to ${act} ${x} ${th}.`],
     clue:`First find how much all the ${p} do together in one stretch of ${t} ${u}.`,start:`In ${t} ${u}, one ${sg} does ${x} ${th}. How many do ${w} ${p} do in ${t} ${u}?`,
     steps:[[`Find how much ${w} ${p} do together in ${t} ${u}.`,`${w} × ${x} = ${w*x}`],[`Find how many groups of ${t} ${u} are needed.`,`${N} ÷ ${w*x} = ${k}`],[`Each group takes ${t} ${u}.`,`${k} × ${t} = ${t*k}`]],
     slips:[s(k,'the number of groups was not multiplied by the time',`That is the number of groups of ${t} ${u}. Multiply it by ${t}.`),s(w*k*t,`only one ${sg} was counted`,`All ${w} ${p} work at the same time, so they do ${w} times as much in the same time.`)]});
   }
   const [a,b]=m.until(()=>[m.r.pick([10,15,20,25,30,35,40]),m.r.pick([10,15,20,25,30,35,40])],([a,b])=>a!==b),k=m.r.int(3,8),N=(a+b)*k,[p,q]=names(m,2),{act,th}=m.r.pick([{act:'packs',th:'boxes'},{act:'sorts',th:'letters'},{act:'folds',th:'towels'}]);
   return m.ask({ask:`How many hours do they need to ${act==='packs'?'pack':act==='sorts'?'sort':'fold'} all the ${th}?`,answer:k,unit:'hours',context:[`${p} and ${q} work together on ${N} ${th}.`,`Each hour, ${p} ${act} ${a} ${th} and ${q} ${act} ${b} ${th}.`],
    clue:'Add what both do in one hour. Then see how many hours of that fill the whole job.',start:`Together in 1 hour they do ${a} + ${b} ${th}.`,
    steps:[['Find how much they do together in 1 hour.',`${a} + ${b} = ${a+b}`],['Find how many hours the whole job needs.',`${N} ÷ ${a+b} = ${k}`]],
    slips:[s(N/a,`only ${p}'s work was counted`,`${q} helps too. Add what both do in one hour first.`),s(N/b,`only ${q}'s work was counted`,`${p} helps too. Add what both do in one hour first.`)]});
  }},
 {id:'p3-undo-multiply-divide',family:'read:p3-050',from:[108331,110632],title:'Think of a number: undo a multiplication or a division',objective:'Work backwards from the answer, using the opposite operation for each step in the opposite order, to find the number.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const combos:[Op['k'],Op['k']][]=[['mul','add'],['mul','sub'],['div','add'],['div','sub'],['add','mul'],['sub','div'],['add','div'],['sub','mul']];
   const d=m.until(()=>{
    const [k1,k2]=m.r.pick(combos),n=m.r.int(3,40),mk=(k:Op['k']):Op=>({k,x:k==='mul'||k==='div'?m.r.int(2,9):m.r.int(3,30)});
    const o1=mk(k1),o2=mk(k2),a=apply(o1,n);if(a===null)return null;const r=apply(o2,a);if(r===null||r>400)return null;
    const slipVal=undo(o1,r)===null?null:(()=>{const y=undo(o1,r);return y===null?null:undo(o2,y);})();
    return {o1,o2,n,a,r,slipVal};
   },x=>x!==null)!;
   const {o1,o2,n,a,r,slipVal}=d;
   return m.ask({ask:'What number am I thinking of?',context:[`I think of a number. I ${say(o1)}. Then I ${say(o2)}. My answer is ${r}.`],answer:n,
    clue:'Start from the answer and work backwards. Undo the last step first, using the opposite operation.',start:`The last step was to ${sayNum(o2)}. To undo it, ${back[o2.k]} ${o2.x}.`,
    steps:[[`Undo the last step: ${back[o2.k]} ${o2.x}.`,`${r} ${inverseSym[o2.k]} ${o2.x} = ${a}`],[`Undo the first step: ${back[o1.k]} ${o1.x}.`,`${a} ${inverseSym[o1.k]} ${o1.x} = ${n}`]],
    slips:[s(a,'only the last step was undone',`That is the number after the first step. Undo the first step too.`),...(slipVal!==null?[s(slipVal,'the steps were undone in the same order as they were done',`Undo the last step first, then the step before it.`)]:[])]});
  }},
 {id:'p3-stocks-meet-or-run-out',family:'read:p3-055',from:[58092,94548],title:'Days until two amounts are equal, or until a stock runs out',objective:'Find how much the gap or the stock changes each day, then divide to count the days and name the day or date.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [A,B]=m.r.pick([['buns','eggs'],['apples','pears'],['tarts','cookies']]),n=name(m);
    const d=m.r.int(2,6),y=m.r.int(2,4),x=y+m.r.int(1,3),Bn=y*d+m.r.int(2,8),An=Bn+(x-y)*d;
    const day=DAYS[d];
    return m.choose({ask:`On which day will ${n} have the same number of ${A} and ${B} left?`,answer:day,context:[`On Sunday, ${n} bought ${An} ${A} and ${Bn} ${B}.`,`Every day from Monday, ${n} eats ${x} ${A} and ${y} ${B}.`],
     clue:'Each day the gap between the two amounts gets smaller by the same number. Find how many days it takes to close the gap.',start:`At first the gap is ${An} − ${Bn}. Each day it shrinks by ${x} − ${y}.`,
     steps:[['Find the gap at first.',`${An} − ${Bn} = ${An-Bn}`],['Find how much the gap shrinks each day.',`${x} − ${y} = ${x-y}`],['Find the number of days.',`${An-Bn} ÷ ${x-y} = ${d}`],[`Monday is day 1, so day ${d} is ${day}.`,`${day}`]],
     slips:[s(DAYS[d-1],'the days were counted from Sunday',`${n} starts eating on Monday, so Monday is day 1.`),s(DAYS[(d+1)%7],'one day too many was counted',`Monday is day 1. Count ${d} days.`)]},
     [DAYS[d-1],DAYS[(d+1)%7],DAYS[(d+2)%7]].filter(z=>z!==day));
   }
   if(v===1){
    const [A,B]=m.r.pick([['rice','flour'],['sugar','salt'],['oil','vinegar']]);
    const d=m.r.int(3,9),y=m.r.int(1,4),x=y+m.r.int(2,5),Bn=y*d+m.r.int(3,12),An=Bn+(x-y)*d;
    return m.ask({ask:`After how many days will the shop have the same mass of ${A} and ${B}?`,answer:d,unit:'days',context:[`A shop has ${An} kg of ${A} and ${Bn} kg of ${B}.`,`Each day, it sells ${x} kg of ${A} and ${y} kg of ${B}.`,'No more is added.'],
     clue:'Each day the gap between the two masses gets smaller by the same amount. Divide the gap by that amount.',start:`The gap at first is ${An} − ${Bn} kg. Each day it shrinks by ${x} − ${y} kg.`,
     steps:[['Find the gap at first.',`${An} − ${Bn} = ${An-Bn}`],['Find how much the gap shrinks each day.',`${x} − ${y} = ${x-y}`],['Find the number of days.',`${An-Bn} ÷ ${x-y} = ${d}`]],
     slips:[s((An-Bn)/x,`the gap was divided by what is sold of ${A}`,'The gap shrinks by the difference between what is sold each day, not by one of them.'),s(An-Bn,'the gap was used as the days','That is the gap in kg. How many days does it take to close it?')]});
   }
   const n=name(m),u=m.r.int(4,8),g=m.r.int(1,u-2),j=m.r.int(2,6),S=u+j*(u-g);
   return m.ask({ask:`On which day of June does ${n} use up all the eggs? Give the day of the month as a number.`,answer:2+j,context:[`On the evening of 1 June, ${n} has ${S} eggs.`,`Every morning from 2 June, ${n} cooks ${u} eggs.`,`Every evening, ${n}'s hens lay ${g} ${g===1?'egg':'eggs'}.`],
    clue:'After each whole day, the eggs go down by the same amount: the eggs cooked in the morning less the eggs laid in the evening.',start:`Each whole day the eggs go down by ${u} − ${g}. Stop when the eggs left are just enough for one morning (${u}).`,
    steps:[['Find how much the eggs go down in one whole day.',`${u} − ${g} = ${u-g}`],[`On 2 June, before cooking, there are ${S} eggs. Find how many eggs must go before there are only ${u} left for one morning.`,`${S} − ${u} = ${S-u}`],['Find the number of whole days that takes.',`${S-u} ÷ ${u-g} = ${j}`],[`${j} whole days after 2 June is 2 + ${j}, and the last ${u} eggs are cooked that morning.`,`2 + ${j} = ${2+j}`]],
    slips:[s(1+j,'one day too few was counted',`The eggs are cooked in the morning of the day after ${j} whole days from 2 June.`),s(3+j,'one day too many was counted','The eggs are used up on the morning when there are just enough left.')]});
  }},
 {id:'p3-pair-totals-linked',family:'read:p3-056',from:[108371,52196],title:'Pair totals with a link: equal amounts or times as many',objective:'Compare pair totals to find a difference, then use the extra link to find the amount asked for.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [P1,P2,P3,P4]=names(m,4),a1=m.r.int(10,60),a2=m.r.int(10,60),a4=a1+m.r.int(10,80),pair=a1+a2,T=a1+2*a2+a4;
    return m.ask({ask:`How much more money does ${P4} have than ${P1}?`,answer:a4-a1,unit:'dollars',context:[`${P1}, ${P2}, ${P3} and ${P4} have $${T} altogether.`,`${P1} and ${P2} have $${pair} altogether.`,`${P3} has the same amount of money as ${P2}.`],
     clue:'Take the pair total from the grand total. What is left has one amount that is the same as the one in the pair.',start:`Take $${pair} from $${T}. Who is left, and how does ${P3} compare with ${P2}?`,
     steps:[[`Take the total of ${P1} and ${P2} away. ${P3} and ${P4} are left.`,`${T} − ${pair} = ${T-pair}`],[`${P3} has the same as ${P2}, so ${P2} and ${P4} also have $${T-pair} together.`],[`Compare "${P2} and ${P4}" with "${P1} and ${P2}". ${P2} is in both, so the difference is how much more ${P4} has than ${P1}.`,`${T-pair} − ${pair} = ${a4-a1}`]],
     slips:[s(T-pair,`only the first subtraction was done`,`That is what ${P3} and ${P4} have together. Compare it with what ${P1} and ${P2} have.`),s((T-pair)/2,`what was left was shared equally between ${P3} and ${P4}`,`${P3} has the same as ${P2}, not the same as ${P4}. Compare the total of ${P2} and ${P4} with the total of ${P1} and ${P2}.`)]});
   }
   const [A,B,C]=names(m,3),item=m.r.pick(['erasers','stickers','marbles','beads']),k=m.r.int(3,6),c=m.r.int(4,15),a=m.r.int(5,40),b=k*c,T1=a+b,T2=a+c;
   return m.pair({ask:`(a) How many more ${item} did ${B} have than ${C}? (b) How many ${item} did ${A} have?`,context:[`${A} and ${B} had ${T1} ${item} altogether.`,`${A} and ${C} had ${T2} ${item} altogether.`,`${B} had ${TWICE[k]} as many ${item} as ${C}.`],
    clue:`${A} is in both pair totals. Taking one total from the other shows how much more ${B} has than ${C}.`,start:`Take ${T2} from ${T1}.`,
    steps:[[`(a) ${A} is in both pairs, so the difference of the totals is how many more ${B} had than ${C}.`,`${T1} − ${T2} = ${T1-T2}`],[`${B} had ${TWICE[k]} as many as ${C}. That is ${k-1} more units than ${C}, so ${k-1} units = ${T1-T2}. Find 1 unit, which is ${C}'s number.`,`${T1-T2} ÷ ${k-1} = ${c}`],[`(b) ${A} and ${C} had ${T2} together.`,`${T2} − ${c} = ${a}`]]},[T1-T2,a],[`(a) ${item[0].toUpperCase()+item.slice(1)} more`,`(b) ${A}'s ${item}`]);
  }},
 {id:'p3-cards-greatest-score',family:'read:p3-057',from:[59339,110641],title:'Place the cards to make the greatest or least score',objective:'Try each way of using three cards in a rule that multiplies and adds, then choose the greatest or least result.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),n=name(m);
   const [a,b,c]=m.until(()=>[m.r.int(2,12),m.r.int(2,12),m.r.int(2,12)],([a,b,c])=>a!==b&&b!==c&&a!==c);
   const cards=[a,b,c],mulAdd=v!==1;
   const f=(i:number)=>{const o=cards.filter((_,j)=>j!==i);return mulAdd?o[0]*o[1]+cards[i]:(o[0]+o[1])*cards[i];};
   const vals=[0,1,2].map(f),best=v===2?Math.min(...vals):Math.max(...vals);
   const rule=mulAdd?`${n} multiplies two of the cards. Then ${n} adds the third card.`:`${n} adds two of the cards. Then ${n} multiplies the answer by the third card.`;
   return m.ask({ask:`What is the ${v===2?'least':'greatest'} score ${n} can make?`,answer:best,context:[`${n} has 3 number cards: ${a}, ${b} and ${c}.`,`${rule} ${n} uses each card once. The result is the score.`],
    clue:`There are only three ways to choose which card is ${mulAdd?'added':'multiplied by the sum'}. Work out all three scores and compare.`,start:`Try ${c} as the ${mulAdd?'added':'last'} card: ${mulAdd?`${a} × ${b} + ${c}`:`(${a} + ${b}) × ${c}`}.`,
    steps:[0,1,2].map(i=>{const o=cards.filter((_,j)=>j!==i);return [`Use ${cards[i]} as the ${mulAdd?'added':'last'} card.`,mulAdd?`${o[0]} × ${o[1]} + ${cards[i]} = ${vals[i]}`:`(${o[0]} + ${o[1]}) × ${cards[i]} = ${vals[i]}`] as [string,string];}).concat([[`The ${v===2?'least':'greatest'} score is the ${v===2?'smallest':'biggest'} of ${vals.join(', ')}.`,`${best}`]]),
    slips:[...(v===2?[]:[s(Math.min(...vals),'the least score was chosen','The question asks for the greatest score.')]),...(v===2?[s(Math.max(...vals),'the greatest score was chosen','The question asks for the least score.')]:[]),s(vals[0],'only one way was tried','There are three ways to choose the card that is used differently. Try all of them.')]});
  }},
 {id:'p3-parts-two-kinds-totals',family:'read:p3-058',from:[96027,66585],title:'Total parts on two kinds of things',objective:'Multiply each count by the number of parts on one item, then add the two products or compare them.',skillIds:[TABLES,MUL],
  make:m=>{
   const v=m.variant(2),n=name(m);
   const T=m.r.pick([{a:'spiders',as:'spider',na:8,b:'ants',bs:'ant',nb:6,part:'legs'},{a:'hexagons',as:'hexagon',na:6,b:'octagons',bs:'octagon',nb:8,part:'sides'},{a:'lorries',as:'lorry',na:6,b:'cars',bs:'car',nb:4,part:'wheels'},{a:'crabs',as:'crab',na:10,b:'beetles',bs:'beetle',nb:6,part:'legs'},{a:'bees',as:'bee',na:6,b:'spiders',bs:'spider',nb:8,part:'legs'}]);
   const [p,q]=m.until(()=>[m.r.int(3,9),m.r.int(3,9)],([p,q])=>p!==q&&p*T.na!==q*T.nb);
   const pa=p*T.na,qb=q*T.nb;
   const verb=T.part==='sides'?`${n} drew ${p} ${T.a} and ${q} ${T.b}.`:`${n} saw ${p} ${T.a} and ${q} ${T.b}.`;
   const facts=`Each ${T.as} has ${T.na} ${T.part}. Each ${T.bs} has ${T.nb} ${T.part}.`;
   const more=pa>qb;
   if(v===0){
    return m.ask({ask:`How many ${T.part} are there altogether?`,answer:pa+qb,unit:T.part,context:[verb,facts],
     clue:`Find the ${T.part} of one kind first, then the other kind. Then add.`,start:`${p} ${T.a} with ${T.na} ${T.part} each: ${p} × ${T.na}.`,
     steps:[[`Find the ${T.part} on the ${T.a}.`,`${p} × ${T.na} = ${pa}`],[`Find the ${T.part} on the ${T.b}.`,`${q} × ${T.nb} = ${qb}`],['Add the two amounts.',`${pa} + ${qb} = ${pa+qb}`]],
     slips:[s((p+q)*T.na,`all the things were given ${T.na} ${T.part}`,`The two kinds do not have the same number of ${T.part}.`),s(p+q+T.na+T.nb,'the numbers were just added','Multiply the number of things by the number of parts on one of them first.')]});
   }
   return m.ask({ask:`How many more ${T.part} are there on the ${more?T.a:T.b} than on the ${more?T.b:T.a}?`,answer:Math.abs(pa-qb),unit:T.part,context:[verb,facts],
    clue:`Find the ${T.part} of each kind separately. Then take the smaller from the greater.`,start:`${p} ${T.a} with ${T.na} ${T.part} each: ${p} × ${T.na}.`,
    steps:[[`Find the ${T.part} on the ${T.a}.`,`${p} × ${T.na} = ${pa}`],[`Find the ${T.part} on the ${T.b}.`,`${q} × ${T.nb} = ${qb}`],[`Take the smaller amount from the greater.`,`${Math.max(pa,qb)} − ${Math.min(pa,qb)} = ${Math.abs(pa-qb)}`]],
    slips:[s(pa+qb,'the two amounts were added','The question asks how many more. Take one amount from the other.'),s(Math.abs(p-q)*T.na,`the difference in counts was used with ${T.na} ${T.part} each`,'Find the parts on each kind separately first.')]});
  }},
 {id:'p3-two-step-conversion',family:'read:p3-060',from:[69483,59340],title:'Convert through a middle unit: spend, coupons and prizes',objective:'Use the first rate to turn the starting amount into a middle unit, then the second rate to turn that into the final unit, keeping complete units only.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const n=name(m),a=m.r.pick([2,3,4,5]),c=m.r.int(3,6),k=m.r.int(2,9),extra=m.r.int(0,1)?m.r.int(1,a*c-1):0,S=a*c*k+extra,coup=Math.floor(S/a);
    return m.ask({ask:`How many sheets of stickers can ${n} get?`,answer:k,context:[`${n} gets 1 coupon for every $${a} spent.`,`${c} coupons can be exchanged for 1 sheet of stickers.`,`${n} spends $${S} in all.`],
     clue:'First change the money spent into coupons. Then change the coupons into sheets. Only complete groups count.',start:`How many groups of $${a} are in $${S}?`,
     steps:[[`Find the coupons. Count the complete groups of $${a} in $${S}.`,`${S} ÷ ${a} = ${coup}${S%a?` remainder ${S%a}`:''}`],[`Find the sheets. Count the complete groups of ${c} coupons in ${coup}.`,`${coup} ÷ ${c} = ${k}${coup%c?` remainder ${coup%c}`:''}`]],
     slips:[s(coup,'the number of coupons was given',`That is the coupons. ${c} coupons make 1 sheet.`),s(Math.floor(S/c),`the money was divided by the coupons for a sheet`,`$${a} gets 1 coupon. Find the coupons first.`)]});
   }
   if(v===1){
    const [W,a,q]=m.until(()=>[m.r.int(2,9),m.r.pick([6,8,9]),m.r.pick([2,3,4])],([W,a,q])=>(a*W)%q===0&&a*W/q>=3),food=m.r.pick(['cake','pie']);
    return m.ask({ask:`How many ${food}s did the baker make?`,answer:a*W/q,context:[`${a} apples have a mass of 1 kg.`,`The baker uses ${q} apples for each ${food}.`,`The baker used ${W} kg of apples.`],
     clue:'Change the kilograms into a number of apples. Then see how many groups of apples one cake needs.',start:`1 kg is ${a} apples. How many apples are in ${W} kg?`,
     steps:[['Find the number of apples.',`${W} × ${a} = ${W*a}`],[`Find how many groups of ${q} apples there are.`,`${W*a} ÷ ${q} = ${a*W/q}`]],
     slips:[s(W*a,`the number of apples was given`,`That is the apples. Each ${food} needs ${q} apples.`),s(W/q,'the kilograms were divided by the apples','Change the mass into apples first.')]});
   }
   const [R,c,pp]=m.until(()=>[m.r.int(2,6),m.r.pick([10,20,25]),m.r.pick([2,4,5])],([R,c,pp])=>((R*100)/c)%pp===0&&(R*100)/c/pp>=3),n=name(m),pieces=R*100/c;
   return m.ask({ask:`How many gifts can ${n} tie?`,answer:pieces/pp,context:[`${n} has ${R} m of ribbon. 1 m is 100 cm.`,`${n} cuts the ribbon into pieces of ${c} cm.`,`Each gift needs ${pp} pieces.`],
    clue:'Change the metres into centimetres. Count the pieces. Then count how many gifts the pieces make.',start:`${R} m is ${R} × 100 cm.`,
    steps:[['Change the ribbon to centimetres.',`${R} × 100 = ${R*100} cm`],[`Find how many pieces of ${c} cm there are.`,`${R*100} ÷ ${c} = ${pieces}`],[`Find how many groups of ${pp} pieces there are.`,`${pieces} ÷ ${pp} = ${pieces/pp}`]],
    slips:[s(pieces,'the number of pieces was given',`Each gift needs ${pp} pieces.`),s(R*100/pp,'the ribbon length was divided by the pieces for a gift',`Find how many pieces of ${c} cm the ribbon makes first.`)]});
  }},
 {id:'p3-halved-group-total',family:'read:p3-061',from:[62987,33068],title:'Equal groups, one halved and one increased: find the start',objective:'Treat each starting group as two equal units, halve one, take off the increase from the final total and share the rest to rebuild the start.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(4),story=v%2,askTotal=v<2,u=m.r.int(3,12),b=m.r.int(3,15),Tn=3*u+b;
   if(story===0){
    return m.ask({ask:askTotal?'How many adults and children were on the bus when it left the first stop, altogether?':'How many adults were on the bus when it left the first stop?',answer:askTotal?4*u:2*u,context:['A bus left the first stop with the same number of adults and children.','At the second stop, half of the adults got off.',`At the third stop, ${b} adults got on.`,`In the end, there were ${Tn} people on the bus.`],
     clue:'Draw one bar for the adults and one for the children at first. Each is 2 units. Halving the adults leaves 1 unit.',start:`In the end: children 2 units, adults 1 unit and ${b} more adults make ${Tn}.`,
     steps:[[`Take away the ${b} adults who got on.`,`${Tn} − ${b} = ${Tn-b}`],['Children are 2 units. Adults left are 1 unit. Together that is 3 units.',`${Tn-b} ÷ 3 = ${u}`],[`1 unit is ${u}. At first, the adults were 2 units and so were the children.`,`2 × ${u} = ${2*u}`],...(askTotal?[['Adults and children together at first.',`${2*u} + ${2*u} = ${4*u}`] as [string,string]]:[])],
     slips:[s(Tn-b,'the people who got on were taken off only',`That is 3 units. Divide it by 3 to find 1 unit.`),s(askTotal?2*u:4*u,askTotal?'only one group was found':'both groups were added',askTotal?'Count the adults and the children.':'The question asks only for the adults.'),s((Tn-b)/2,'the total was split into 2 units','There are 3 units in the end: children 2, adults 1.')]});
   }
   const [A,B]=names(m,2),item=m.r.pick(['stickers','cards','marbles']);
   return m.ask({ask:askTotal?`How many ${item} did they have at first, altogether?`:`How many ${item} did ${A} have at first?`,answer:askTotal?4*u:2*u,context:[`${A} and ${B} had the same number of ${item}.`,`Half of ${A}'s ${item} were given to a friend.`,`${B} then bought ${b} more ${item}.`,`In the end, they had ${Tn} ${item} altogether.`],
    clue:`Each child had 2 units at first. After giving half away, ${A} has 1 unit.`,start:`In the end: ${A} has 1 unit and ${B} has 2 units and ${b} more.`,
    steps:[[`Take away the ${b} ${item} that ${B} bought.`,`${Tn} − ${b} = ${Tn-b}`],[`${A} has 1 unit and ${B} has 2 units. That is 3 units.`,`${Tn-b} ÷ 3 = ${u}`],[`1 unit is ${u}. At first, ${askTotal?'each child':A} had 2 units.`,`2 × ${u} = ${2*u}`],...(askTotal?[['Both children together at first.',`${2*u} + ${2*u} = ${4*u}`] as [string,string]]:[])],
    slips:[s(Tn-b,`the ${item} bought were taken off only`,`That is 3 units. Divide it by 3 to find 1 unit.`),s(askTotal?2*u:4*u,askTotal?'only one child was counted':'both children were added',askTotal?'Count both children.':`The question asks only for ${A}.`)]});
  }},
 {id:'p3-card-sums-extreme',family:'read:p3-073',from:[108034,101519],title:'Greatest or least sum of two numbers made from digit cards',objective:'Put the greatest (or the smallest) cards in the highest places of both numbers, using every card once, then add.',skillIds:[WN,AS],
  make:m=>{
   const v=m.variant(4),great=v%2===0,six=v>=2,count=six?6:4,len=six?3:2,n=name(m);
   const digits=m.until(()=>m.r.shuffle(great?[1,2,3,4,5,6,7,8,9]:[0,1,2,3,4,5,6,7,8,9]).slice(0,count),d=>great||six||d.includes(0));
   const asc=[...digits].sort((a,b)=>a-b);
   const lead=asc.filter(x=>x!==0).slice(0,2),arr=great?[...asc].reverse():[...lead,...asc.filter(x=>!lead.includes(x))];
   const build=(off:number)=>Number(Array.from({length:len},(_,i)=>arr[2*i+off]).join(''));
   const sum=build(0)+build(1);
   const best=perms(digits).reduce((acc,p)=>{
    const lead=p[0]!==0&&p[len]!==0,t=Number(p.slice(0,len).join(''))+Number(p.slice(len).join(''));
    return lead?(great?Math.max(acc,t):Math.min(acc,t)):acc;},great?0:1e9);
   if(best!==sum)m.tick();
   const wrong=arr[len]===0?best+9:Number(arr.slice(0,len).join(''))+Number(arr.slice(len).join(''));
   const places=len===2?['tens','ones']:['hundreds','tens','ones'];
   return m.ask({ask:`What is the ${great?'greatest':'smallest'} sum ${n} can make?`,answer:best,context:[`${n} has ${count} number cards: ${[...digits].sort((a,b)=>b-a).join(', ')}.`,`${n} uses all the cards to make two ${len}-digit numbers. Each card is used once. A number cannot start with 0.`],
    clue:`The cards in the highest places count the most. Put the ${great?'greatest':'smallest'} cards there, then the next ones in the next places.`,start:`${places[0][0].toUpperCase()+places[0].slice(1)} places: the ${great?'greatest':'smallest'} ${great||!digits.includes(0)?'':'cards that are not 0 '}two cards.`,
    steps:[...places.map((pl,i)=>[`${pl[0].toUpperCase()+pl.slice(1)} places: use ${arr[2*i]} and ${arr[2*i+1]}.`] as [string]),['Make the two numbers and add.',`${build(0)} + ${build(1)} = ${best}`]],
    slips:[s(wrong,`one number was made ${great?'as great':'as small'} as possible first`,`The cards in the highest places of both numbers count the most. Share the ${great?'greatest':'smallest'} cards between the two numbers.`)]});
  }},
 {id:'p3-sum-limits-extreme',family:'read:p3-074',from:[30350,24706],title:'Two numbers with a fixed sum: greatest or least possible value',objective:'Push one number to its limit so the other is as great or as small as possible, then give the number or the difference.',skillIds:[WN,AS],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const L=m.r.pick([100,150,200,250,300]),S=m.until(()=>m.r.int(6,12)*100,S=>S-(L+1)<=999&&S-2*(L+1)>=100),hi=S-(L+1);
    return m.ask({ask:'What is the greatest possible difference between A and B?',answer:hi-(L+1),context:[`Two numbers, A and B, add up to ${S}.`,`Both are 3-digit numbers greater than ${L}.`],
     clue:'The difference is greatest when one number is as small as it can be. Then the other number is as great as it can be.',start:`The smallest 3-digit number greater than ${L} is ${L+1}.`,
     steps:[[`Make one number as small as possible.`,`${L+1}`],['Find the other number.',`${S} − ${L+1} = ${hi}`],['Check: the other number is a 3-digit number greater than '+L+'.'],['Find the difference.',`${hi} − ${L+1} = ${hi-(L+1)}`]],
     slips:[s(hi,'the greater number was given',`The question asks for the difference between A and B.`),s(S-2*L,`${L} was used as the smallest number`,`The numbers must be greater than ${L}, so ${L} is not allowed.`)]});
   }
   const small=v===1,S=small?m.r.int(2,8)*100:m.r.int(3,9)*100+m.r.pick([0,50]),[X,Y]=m.r.pick([['P','Q'],['M','N']]);
   const ans=small?S-99:S-10;
   return m.ask({ask:`What is the ${small?'smallest':'greatest'} possible value of ${Y}?`,answer:ans,context:[`Two numbers, ${X} and ${Y}, add up to ${S}.`,`${X} is a 2-digit number. ${Y} is a 3-digit number.`],
    clue:small?`${Y} is smallest when ${X} is as great as it can be.`:`${Y} is greatest when ${X} is as small as it can be.`,start:small?'The greatest 2-digit number is 99.':'The smallest 2-digit number is 10.',
    steps:[[small?'Make the 2-digit number as great as possible.':'Make the 2-digit number as small as possible.',small?'99':'10'],[`Find the other number.`,`${S} − ${small?99:10} = ${ans}`],[`Check that ${Y} is a 3-digit number.`,`${ans} has 3 digits`]],
    slips:[s(small?S-10:S-99,small?'the smallest 2-digit number was used':'the greatest 2-digit number was used',small?`To make ${Y} smallest, ${X} must be as great as it can be.`:`To make ${Y} greatest, ${X} must be as small as it can be.`),s(small?99:10,`the value of ${X} was given`,`That is ${X}. The question asks for ${Y}.`)]});
  }},
 {id:'p3-number-on-both-sides',family:'read:p3-075',from:[24043],title:'A number plus something equals times the number',objective:'Compare a number plus an amount with a multiple of the same number to find the number.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(3),k=m.r.int(3,9),n0=m.r.int(2,9),c=(k-1)*n0;
   const text=v===0?`When I add ${c} to my number, the answer is the same as when I multiply my number by ${k}.`:v===1?`When I multiply my number by ${k}, the answer is ${c} more than my number.`:`When I multiply my number by ${k} and then take away ${c}, I get my number back.`;
   return m.ask({ask:'What is my number?',context:['I am thinking of a 1-digit number.',text],answer:n0,
    clue:'A multiple of the number is the number itself plus some extra copies of it. The extra copies make up the amount in the riddle.',start:`Draw 1 bar for the number and ${k} bars for ${k} times the number. Compare how much longer the ${k} bars are.`,
    steps:[[`${k} times the number is 1 number plus ${k-1} more numbers.`],[`The extra ${k-1} numbers make up ${c}.`,`${c} ÷ ${k-1} = ${n0}`]],
    slips:[s(c/k,'the amount was divided by the multiple',`${k} times the number is the number plus some extra copies. Count the extra copies and divide by that.`),s(c,'the amount was given as the number','Share the amount equally into the extra copies of the number.')]});
  }},
 {id:'p3-rate-chain-target',family:'read:p3-083',from:[81634],title:'How many purchases are needed to reach a target through an item',objective:'Find how many of the middle item the target needs, then how many purchases give that many.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(3),t=m.r.int(2,6);
   if(v===0){
    const per=m.r.int(2,4),need=per*m.r.int(2,4),n=name(m);
    return m.ask({ask:`How many packets of milk must ${n} buy to get ${t} toys?`,answer:t*need/per,context:[`${need} stamps are needed to get 1 toy.`,`Each packet of milk gives ${per} stamps.`],
     clue:'Find how many stamps the target needs. Then find how many packets give that many stamps.',start:`${t} toys need ${t} × ${need} stamps.`,
     steps:[[`Find the stamps needed for ${t} toys.`,`${t} × ${need} = ${t*need}`],[`Find how many packets give ${per} stamps each.`,`${t*need} ÷ ${per} = ${t*need/per}`]],
     slips:[s(t*need,'the number of stamps was given',`Each packet gives ${per} stamps.`),s(need/per,'only one toy was counted',`The target is ${t} toys.`)]});
   }
   if(v===1){
    const per=m.r.pick([2,4,5]),j=m.r.int(1,3),cost=m.r.pick([3,4,5,6,8]),need=per*j,n=name(m);
    return m.ask({ask:`How much money does ${n} need to win ${t} prizes?`,answer:t*j*cost,unit:'dollars',context:[`${n} needs ${need} tickets to win 1 prize.`,`${per} tickets cost $${cost}.`],
     clue:'Find the tickets needed for all the prizes. Then find how many groups of tickets that is and what they cost.',start:`${t} prizes need ${t} × ${need} tickets.`,
     steps:[[`Find the tickets needed for ${t} prizes.`,`${t} × ${need} = ${t*need}`],[`Find how many groups of ${per} tickets there are.`,`${t*need} ÷ ${per} = ${t*j}`],[`Each group costs $${cost}.`,`${t*j} × ${cost} = ${t*j*cost}`]],
     slips:[s(t*need,'the number of tickets was given','The question asks for the money.'),s(t*j,'the number of groups was given',`Each group of ${per} tickets costs $${cost}.`)]});
   }
   const e=m.r.pick([2,3,4,6]),tr=m.r.int(2,5),c=tr*12/e;
   return m.ask({ask:`How many trays of eggs must the baker buy for ${c} cakes?`,answer:tr,context:[`Each cake needs ${e} eggs.`,'Eggs are sold in trays of 12.'],
    clue:'Find how many eggs all the cakes need. Then count how many trays of 12 that makes.',start:`${c} cakes need ${c} × ${e} eggs.`,
    steps:[[`Find the eggs needed for ${c} cakes.`,`${c} × ${e} = ${c*e}`],['Find how many trays of 12 that is.',`${c*e} ÷ 12 = ${tr}`]],
    slips:[s(c*e,'the number of eggs was given','The eggs come in trays of 12. Count the trays.'),s(c/12,'the cakes were divided by 12',`Each cake needs ${e} eggs.`)]});
  }},
 {id:'p3-daily-amount-two-remainders',family:'read:p3-084',from:[78273],title:'Equal amount used each day, from two days left',objective:'Take the amounts left on two days in a row to find the daily amount, then work back to the amount at the start.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(2),n=name(m),e=m.r.int(3,7),d=m.r.pick([100,150,200,250,300,350,400]),left=m.r.pick([600,700,800,900,1000,1100,1200,1500]),start=left+e*d,{th,verb,pl}=m.r.pick([{th:'milk',verb:'drank',pl:'a carton of'},{th:'juice',verb:'drank',pl:'a jug of'},{th:'paint',verb:'used',pl:'a tin of'}]);
   const ctx=[`${n} had some ${th}.`,`Each day, ${n} ${verb} the same amount of ${th}.`,`At the end of the ${ord(e)} day, ${n} had ${num(left)} ml left.`,`At the end of the ${ord(e+1)} day, ${n} had ${num(left-d)} ml left.`];
   void pl;
   if(v===0){
    return m.pair({ask:`(a) How much ${th} did ${n} ${verb==='drank'?'drink':'use'} each day? (b) How much ${th} did ${n} have at first? Give your answers in ml.`,context:ctx,
     clue:'The amount left goes down by the same amount each day. The drop between two days in a row is the amount used in one day.',start:`The amount left dropped from ${num(left)} ml to ${num(left-d)} ml in one day.`,
     steps:[['(a) Find the drop in one day.',`${num(left)} − ${num(left-d)} = ${d}`],[`(b) In ${e} days, ${n} used this much.`,`${e} × ${d} = ${num(e*d)}`],[`Add what was left at the end of day ${e}.`,`${num(e*d)} + ${num(left)} = ${num(start)}`]]},[d,start],['(a) ml each day','(b) ml at first']);
   }
   // Primary 3 has no decimals yet: give the start in litres and millilitres.
   const L=Math.floor(start/1000),M=start%1000;
   return m.pair({ask:`How much ${th} did ${n} have at first? Give your answer in litres and millilitres.`,context:ctx,
    clue:'The drop between two days in a row is the amount used in one day. Multiply it by the days gone, then add what was left.',start:`The amount left dropped from ${num(left)} ml to ${num(left-d)} ml in one day.`,
    steps:[['Find the amount used in one day.',`${num(left)} − ${num(left-d)} = ${d}`],[`Find the amount used in ${e} days.`,`${e} × ${d} = ${num(e*d)}`],['Add what was left at the end of that day.',`${num(e*d)} + ${num(left)} = ${num(start)} ml`],['1000 ml is 1 ℓ. Change the millilitres to litres and millilitres.',`${num(start)} ml = ${L} ℓ ${M} ml`]]},[L,M],['Litres (ℓ)','Millilitres (ml)']);
  }},
 {id:'p3-equal-spending-combined-left',family:'read:p3-085',from:[104462],title:'Both spend the same amount: compare what they had at first',objective:'Add back what both spent to the money left together, then use what one child had to find and compare what they had at first.',skillIds:[MONEY,AS],
  make:m=>{
   const v=m.variant(2),[A,B]=names(m,2),b=m.r.int(30,90),d=m.r.int(5,40),a=b+d,sp=m.r.int(10,40),T=a+b-2*sp;
   return m.ask({ask:v===0?`How much more money did ${A} have than ${B} at first?`:`How much money did ${B} have at first?`,answer:v===0?d:b,unit:'dollars',context:[`${A} and ${B} each spent $${sp}.`,`After that, they had $${T} altogether.`,`${A} had $${a} at first.`],
    clue:'Both children spent money. To find what they had together at first, add back the money spent by both of them.',start:`The money spent by both children is 2 × $${sp}.`,
    steps:[['Find the money both children spent.',`${sp} + ${sp} = ${2*sp}`],['Add it back to find what they had together at first.',`${T} + ${2*sp} = ${a+b}`],[`Take away what ${A} had to find ${B}'s money at first.`,`${a+b} − ${a} = ${b}`],...(v===0?[[`Find how much more ${A} had.`,`${a} − ${b} = ${d}`] as [string,string]]:[])],
    slips:[s(v===0?a-(T+sp-a):T+sp-a,'only one amount spent was added back',`Both of them spent $${sp}, so add back $${2*sp}.`),s(T-a,'the money left was used with the starting money',`Add back the money spent first.`)]});
  }},
 {id:'p3-equal-value-sets',family:'read:p3-086',from:[109044],title:'Equal value of two sets: find the other price',objective:'Use the known price to find what its set costs, then divide by the other count to find its price and compare.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(3),pair=m.r.pick([{d:'pairs of shorts',ds:'pair of shorts',c:'T-shirts',cs:'T-shirt'},{d:'school bags',ds:'school bag',c:'pencil cases',cs:'pencil case'},{d:'storybooks',ds:'storybook',c:'comic books',cs:'comic book'},{d:'mugs',ds:'mug',c:'plates',cs:'plate'}]);
   const g=(a:number,b:number):number=>b?g(b,a%b):a;
   const [dn,cn,t]=m.until(()=>[m.r.int(2,6),m.r.int(3,9),m.r.int(1,3)],([x,y,k])=>x<y&&g(x,y)===1&&x*y*k<=120),V=dn*cn*t,pd=V/dn,pc=V/cn;
   const base={context:[`${dn} ${pair.d} cost as much as ${cn} ${pair.c}.`],clue:'The two sets cost the same. Find the cost of one set from the price you know, then divide by the number in the other set.'};
   if(v===0){
    return m.ask({ask:`How much more does 1 ${pair.ds} cost than 1 ${pair.cs}?`,answer:pd-pc,unit:'dollars',context:[...base.context,`1 ${pair.cs} costs $${pc}.`],clue:base.clue,start:`${cn} ${pair.c} cost ${cn} × $${pc}.`,
     steps:[[`Find the cost of ${cn} ${pair.c}.`,`${cn} × ${pc} = ${V}`],[`${dn} ${pair.d} cost the same. Find the cost of 1 ${pair.ds}.`,`${V} ÷ ${dn} = ${pd}`],['Find the difference.',`${pd} − ${pc} = ${pd-pc}`]],
     slips:[s(pd,`the price of 1 ${pair.ds} was given`,'The question asks how much more it costs than 1 '+pair.cs+'.'),s(V,`the cost of the whole set was given`,`That is the cost of ${cn} ${pair.c}. Find the price of 1 of each.`)]});
   }
   if(v===1){
    return m.ask({ask:`How much more does 1 ${pair.ds} cost than 1 ${pair.cs}?`,answer:pd-pc,unit:'dollars',context:[...base.context,`1 ${pair.ds} costs $${pd}.`],clue:base.clue,start:`${dn} ${pair.d} cost ${dn} × $${pd}.`,
     steps:[[`Find the cost of ${dn} ${pair.d}.`,`${dn} × ${pd} = ${V}`],[`${cn} ${pair.c} cost the same. Find the cost of 1 ${pair.cs}.`,`${V} ÷ ${cn} = ${pc}`],['Find the difference.',`${pd} − ${pc} = ${pd-pc}`]],
     slips:[s(pc,`the price of 1 ${pair.cs} was given`,'The question asks how much more.'),s(V,'the cost of a whole set was given','Find the price of one of each, then compare.')]});
   }
   return m.ask({ask:`How much does 1 ${pair.ds} cost?`,answer:pd,unit:'dollars',context:[...base.context,`1 ${pair.cs} costs $${pc}.`],clue:base.clue,start:`${cn} ${pair.c} cost ${cn} × $${pc}.`,
    steps:[[`Find the cost of ${cn} ${pair.c}.`,`${cn} × ${pc} = ${V}`],[`${dn} ${pair.d} cost the same. Divide to find 1 ${pair.ds}.`,`${V} ÷ ${dn} = ${pd}`]],
    slips:[s(V,'the cost of the whole set was given',`Divide by ${dn} to find the cost of 1.`),s(pc*dn/cn*1,`the price was scaled the wrong way`,`The ${pair.ds} costs more than the ${pair.cs}, because fewer cost the same.`)]});
  }},
 {id:'p3-packet-shared-once',family:'read:p3-087',from:[15773],title:'Packet size when the last packet is shared among the pupils',objective:'Use the number of pupils and the share each gets from one packet to find the packet size and what each pupil gets in the end.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),K=m.r.int(4,9),sh=m.r.int(2,6),pk=K*sh,n=name(m),item=m.r.pick(['sweets','stickers','beads']);
   const ask=v===0?`How many ${item} were in each packet?`:v===1?`How many ${item} did each pupil get in the end?`:`How many ${item} did ${n} have at first?`;
   const ans=v===0?pk:v===1?pk+sh:(K+1)*pk;
   return m.ask({ask,answer:ans,unit:item,context:[`${n} had ${K+1} packets of ${item}. Each packet had the same number of ${item}.`,`${n} gave ${K} pupils 1 packet each.`,`${n} then shared the last packet equally among the same ${K} pupils. Each pupil got ${sh} ${item} and there were none left.`],
    clue:`The last packet was shared among ${K} pupils, ${sh} each. That tells you how many ${item} are in one packet.`,start:`${K} pupils got ${sh} ${item} each from one packet: ${K} × ${sh}.`,
    steps:[[`The last packet was shared among ${K} pupils, ${sh} each. So one whole packet has ${K} shares.`,`${K} × ${sh} = ${pk}`],...(v===0?[[`All the packets are the same size, so every packet has this many ${item}.`,`${pk}`] as [string,string]]:[]),...(v===1?[[`Each pupil got 1 whole packet and ${sh} more.`,`${pk} + ${sh} = ${pk+sh}`] as [string,string]]:[]),...(v===2?[[`Find the ${item} in ${K+1} packets.`,`${K+1} × ${pk} = ${(K+1)*pk}`] as [string,string]]:[])],
    slips:[...(v===0?[s(K+sh,'the pupils and the share were added',`Multiply the pupils by the share each gets from the last packet.`)]:[s(pk,'only the packet size was given',v===1?`Each pupil got a whole packet and a share of the last one.`:`There were ${K+1} packets.`)]),s(sh,'the share was given as the answer','The share is only from the last packet.')]});
  }},
];
export default define(3,PATTERNS);
