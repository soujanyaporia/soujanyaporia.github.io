import {define,type Maker,type Pattern} from './define';
import {NAMES,two,num,plain,type Slip} from '../core/kit';

/** Primary 3: fixed mixes, digit cards, legs and wheels, rates, plans with a surplus or shortage, overlaps, linked clues and ages. */
const MUL='P3.S.MD.03',DIV='P3.S.MD.04',AS='P3.S.AS.01',TABLES='P3.S.MD.01',WN='P3.S.WN.03',MEAS='P3.S.MEASURE.03',MONEY='P3.S.MONEY.01',WN1='P3.S.WN.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const name=(m:Maker)=>m.r.pick(NAMES);
const perms=(d:number[]):number[][]=>d.length<=1?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));

const PACK=[['muffins','tarts'],['red beads','blue beads'],['pencils','erasers'],['apples','oranges'],['stickers','cards'],['pens','rulers']];
const LEGS=[{s:'hen',p:'hens',l:2},{s:'duck',p:'ducks',l:2},{s:'sheep',p:'sheep',l:4},{s:'cow',p:'cows',l:4},{s:'goat',p:'goats',l:4},{s:'cat',p:'cats',l:4}];
const WHEELS=[{s:'bicycle',p:'bicycles',l:2},{s:'tricycle',p:'tricycles',l:3},{s:'motorcycle',p:'motorcycles',l:2},{s:'car',p:'cars',l:4},{s:'van',p:'vans',l:4},{s:'lorry',p:'lorries',l:6}];
const TWICE:Record<number,string>={2:'twice',3:'three times',4:'four times'};

const PATTERNS:Pattern[]=[
 {id:'p3-fixed-mix-boxes',family:'read:p3-001',from:[6092,46407],title:'Fixed mix in each box: from one total to another',objective:'Find how many boxes there are from one known total, then use the mix in each box to find another total.',skillIds:[MUL,DIV],
  make:m=>{
   const [A,B]=m.r.pick(PACK),n=name(m),box=m.r.pick(['box','bag']),pl=box==='box'?'boxes':'bags',v=m.variant(4);
   const a=m.r.int(2,6),b=a+m.r.int(1,4),k=m.r.int(4,12),per=[a,b],kind=[A,B];
   const had=`Each ${box} had ${a} ${A} and ${b} ${B}.`;
   if(v===3){
    return m.pair({ask:`(a) How many ${pl} were there? (b) How many ${B} did ${n} have?`,context:[`${n} had ${k*a} ${A} and some ${B}.`,`All of them were packed equally into ${pl}. ${had}`],
     clue:`Every ${box} holds the same mix, so the number of ${pl} comes from one kind.`,start:`${A} only: ${k*a} ${A}, with ${a} ${A} in each ${box}.`,
     steps:[[`(a) Divide the ${A} by the number in one ${box}.`,`${k*a} ÷ ${a} = ${k}`],[`(b) Each ${box} has ${b} ${B}.`,`${k} × ${b} = ${k*b}`]]},[k,k*b],[`(a) ${pl[0].toUpperCase()+pl.slice(1)}`,`(b) ${B[0].toUpperCase()+B.slice(1)}`]);
   }
   const g=m.r.int(0,1),q=1-g;
   if(v===0){
    return m.ask({ask:`How many ${kind[q]} were there in all the ${pl}?`,answer:k*per[q],context:[`${n} packed some ${A} and some ${B} equally into ${pl}.`,had,`There were ${k*per[g]} ${kind[g]} in all the ${pl}.`],
     clue:`Find the number of ${pl} first. Then use what one ${box} holds.`,start:`${k*per[g]} ${kind[g]} were packed, ${per[g]} in each ${box}.`,
     steps:[[`Divide ${kind[g]} by the number in one ${box}.`,`${k*per[g]} ÷ ${per[g]} = ${k}`],[`Each ${box} has ${per[q]} ${kind[q]}.`,`${k} × ${per[q]} = ${k*per[q]}`]],
     slips:[s(k,`the number of ${pl} was given`,`That is the number of ${pl}. Now find the ${kind[q]}.`),s(k*per[g]/per[q],`${kind[g]} were divided by the wrong number`,`Divide by the number of ${kind[g]} in one ${box}.`)].filter(x=>Number.isInteger(x.value))});
   }
   if(v===1){
    return m.ask({ask:`How many more ${B} than ${A} were there in all the ${pl}?`,answer:k*(b-a),context:[`${n} packed some ${A} and some ${B} equally into ${pl}.`,had,`There were ${k*per[g]} ${kind[g]} in all the ${pl}.`],
     clue:`Find the number of ${pl}. Each ${box} has the same difference.`,start:`${k*per[g]} ${kind[g]} were packed, ${per[g]} in each ${box}.`,
     steps:[[`Divide ${kind[g]} by the number in one ${box}.`,`${k*per[g]} ÷ ${per[g]} = ${k}`],[`In one ${box}, ${B} are more than ${A} by:`,`${b} − ${a} = ${b-a}`],[`Multiply by the number of ${pl}.`,`${k} × ${b-a} = ${k*(b-a)}`]],
     slips:[s(b-a,`only one ${box} was looked at`,`That is the difference in one ${box}. There are ${k} ${pl}.`)]});
   }
   return m.ask({ask:`How many ${kind[q]} were there in all the ${pl}?`,answer:k*per[q],context:[`${n} packed some ${A} and some ${B} equally into ${pl}.`,had,`There were ${k*(a+b)} items in all the ${pl}.`],
    clue:`Find how many items are in one ${box}. Then find the number of ${pl}.`,start:`One ${box} holds ${a} + ${b} items.`,
    steps:[[`Find the items in one ${box}.`,`${a} + ${b} = ${a+b}`],[`Divide the total by it to find the number of ${pl}.`,`${k*(a+b)} ÷ ${a+b} = ${k}`],[`Each ${box} has ${per[q]} ${kind[q]}.`,`${k} × ${per[q]} = ${k*per[q]}`]],
    slips:[s(k,`the number of ${pl} was given`,`That is the number of ${pl}. Now find the ${kind[q]}.`)]});
  }},

 {id:'p3-digit-cards-count',family:'read:p3-003',from:[46781,82017],title:'Count the numbers that can be made from digit cards',objective:'List, in order, the numbers that can be made from digit cards and count them, remembering that a number cannot start with 0.',skillIds:[WN1,WN],
  make:m=>{
   const v=m.variant(4),n=name(m);
   const ok=(p:number[])=>p[0]!==0;
   const draw=()=>{
    if(v===0)return [0,...m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,2)];
    if(v===1)return m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,3);
    if(v===2)return m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4);
    return m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3);
   };
   const mid=(d:number[])=>[...d].sort((x,y)=>x-y)[1];
   const bound=v===3?m.r.int(1,9)*10:0;
   const keep=(d:number[],cond:(x:number)=>boolean)=>{const out=[...new Set(perms(d).filter(ok).map(p=>Number(p.join(''))))].filter(cond).sort((x,y)=>x-y);return out;};
   const [cards,found,cond]=m.until(()=>{
    const d=draw(),b=mid(d)*100+bound;
    const c=v===0?()=>true:v===1?(x:number)=>x%2===1:v===2?(x:number)=>x%2===0:(x:number)=>x>b;
    return [d,keep(d,c),b] as [number[],number[],number];
   },([d,f])=>f.length>=(v===0?4:2)&&f.length<=(v===2?14:6)&&(v!==1||d.some(x=>x%2===1)));
   const words=cards.length===4?'four':'three',digits=v===2?'four':'three';
   const what=['','odd ','even ',''][v],extra=v===3?` greater than ${cond}`:'';
   const all=perms(cards).filter(ok).length;
   const sorted=[...cards].sort((x,y)=>x-y);
   return m.ask({ask:`How many different ${digits}-digit ${what}numbers${extra} can be made?`.replace(`${digits}-digit`,`${digits}-digit`),answer:found.length,
    context:[`${n} has ${words} number cards. ${n} uses each card once to make a number.${cards.includes(0)?' A number cannot start with 0.':''}`,`Cards: ${cards.join(', ')}.`],
    clue:`Write down every number that fits the rule, in order, so that none is missed or counted twice.`,
    start:`Start with the smallest card that is allowed in the first place: ${sorted.find(x=>x!==0)}.`,
    steps:[[`List every number that can be made${v===1?' and is odd':v===2?' and is even':v===3?` and is greater than ${cond}`:''}, in order.`,found.join(', ')],[`Count them.`,`${found.length} numbers`]],
    slips:[s(all,'numbers that do not fit the rule were also counted',`Some of the numbers you counted do not fit the rule${cards.includes(0)?', or start with 0':''}. Check each number you listed.`),s(found.length+1,'one number was counted twice or an extra one was added','Check your list again: each number should appear once.')]});
  }},

 {id:'p3-bundle-totals',family:'read:p3-004',from:[111767,90128],title:'Legs, wheels or length: one kind has times as many',objective:'Put one of the first kind with the stated multiple of the second kind into a bundle, then divide the total by the bundle to count them.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(3),k=m.r.pick([2,2,3,4]),n=m.until(()=>m.r.int(3,12),z=>z!==k);
   let x:{s:string;p:string;l:number},y:{s:string;p:string;l:number},unit='legs',l1:number,l2:number,line:string,place:string,what:string;
   if(v<2){
    const set=v===0?LEGS:WHEELS;unit=v===0?'legs':'wheels';
    [x,y]=m.until(()=>m.r.shuffle(set).slice(0,2),([p,q])=>p.l!==q.l);
    l1=x.l;l2=y.l;line=`A ${x.s} has ${l1} ${unit} and a ${y.s} has ${l2} ${unit}.`;
    place=v===0?'on a farm':'in a car park';what=v===0?'animals':'vehicles';
   }else{
    unit='cm';l1=m.r.int(3,9);l2=m.r.int(2,8);while(l2===l1)l2++;
    x={s:'red ribbon',p:'red ribbons',l:l1};y={s:'blue ribbon',p:'blue ribbons',l:l2};
    line=`Each red ribbon is ${l1} cm long. Each blue ribbon is ${l2} cm long.`;place='in a box';what='ribbons';
   }
   const manyFirst=m.r.pick([true,false]),big=manyFirst?x:y,small=manyFirst?y:x,lb=manyFirst?l1:l2,ls=manyFirst?l2:l1;
   const total=n*(ls+k*lb),bundle=ls+k*lb;
   const ask=m.r.pick(['small','big','all']);
   const answer=ask==='small'?n:ask==='big'?k*n:(k+1)*n;
   const quantity=v<2?`The ${v===0?'animals':'vehicles'} have ${total} ${unit} altogether.`:`When laid end to end, the ribbons are ${total} cm long.`;
   return m.ask({ask:ask==='all'?`How many ${what} are there altogether?`:`How many ${ask==='small'?small.p:big.p} are there?`,answer,
    context:[v<2?`Some ${x.p} and some ${y.p} are ${place}.`:`Some red ribbons and some blue ribbons are ${place}.`,line,`There are ${TWICE[k]} as many ${big.p} as ${small.p}.`,quantity],
    clue:`Make a bundle of one ${small.s} with ${k===2?'2':k===3?'3':'4'} ${big.p}. Every bundle has the same ${v<2?unit:'length'}.`,start:`One bundle is 1 ${small.s} and ${k} ${big.p}: ${ls} + ${k} × ${lb}.`,
    steps:[[`Find the ${v<2?unit:'length'} in one bundle.`,`${ls} + ${k} × ${lb} = ${ls} + ${k*lb} = ${bundle}`],[`Divide the total by one bundle to find the number of bundles. This is the number of ${small.p}.`,`${total} ÷ ${bundle} = ${n}`],
     ...(ask==='small'?[]:ask==='big'?[[`There are ${TWICE[k]} as many ${big.p}.`,`${k} × ${n} = ${k*n}`] as [string,string]]:[[`Each bundle has 1 + ${k} = ${k+1} ${what}.`,`${n} × ${k+1} = ${(k+1)*n}`] as [string,string]])],
    slips:[s(n,`only the number of bundles was found`,`That is the number of ${small.p}. Check what the question asks.`),s(total/(ls+lb),'every kind was treated as equal in number',`There are ${TWICE[k]} as many ${big.p} as ${small.p}, so one bundle has ${k} ${big.p}.`)].filter(t=>t.value!==answer&&Number.isInteger(t.value))});
  }},

 {id:'p3-equal-counts-extra',family:'read:p3-018',from:[111494,46408],title:'Equal numbers of two kinds, plus some extra',objective:'Remove the legs or wheels of the extra items, then divide what is left by the legs or wheels in one matched pair.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(3),n=m.r.int(4,15),e=v===0?0:m.r.int(2,5);
   const pool=m.r.pick(v===0?[LEGS,WHEELS]:[LEGS,WHEELS,[{s:'stool',p:'stools',l:3},{s:'table',p:'tables',l:4},{s:'chair',p:'chairs',l:4}]]);
   const [x,y]=m.until(()=>m.r.shuffle(pool).slice(0,2),([p,q])=>p.l!==q.l);
   const wheel=pool===WHEELS,unit=wheel?'wheels':'legs',who=name(m);
   const total=n*(x.l+y.l)+e*y.l;
   const ctx=[`A ${x.s} has ${x.l} ${unit} and a ${y.s} has ${y.l} ${unit}.`];
   if(v===0){
    const things=wheel?'vehicles':'animals';
    return m.ask({ask:`How many ${things} are there altogether?`,answer:2*n,context:[...ctx,`There are equal numbers of ${x.p} and ${y.p}.`,`They have ${total} ${unit} altogether.`],
     clue:`Put one ${x.s} with one ${y.s}. Each pair has the same number of ${unit}.`,start:`One pair has ${x.l} + ${y.l} ${unit}.`,
     steps:[[`Find the ${unit} in one pair.`,`${x.l} + ${y.l} = ${x.l+y.l}`],[`Divide the total to find the number of pairs.`,`${total} ÷ ${x.l+y.l} = ${n}`],[`Each pair has 2 ${things}.`,`${n} × 2 = ${2*n}`]],
     slips:[s(n,'the number of pairs was given',`That is the number of ${x.p}, and there are as many ${y.p}. Count all the ${things}.`)]});
   }
   const ask=v===1?y:x,answer=v===1?n+e:n;
   return m.ask({ask:`How many ${ask.p} did ${who} buy?`,answer,context:[...ctx,`${who} bought ${e} more ${y.p} than ${x.p}.`,`The ${x.p} and ${y.p} have ${total} ${unit} altogether.`],
    clue:`Take away the ${unit} of the extra ${y.p} first. What is left comes in matched pairs.`,start:`The ${e} extra ${y.p} have ${e} × ${y.l} ${unit}.`,
    steps:[[`Find the ${unit} of the extra ${y.p}.`,`${e} × ${y.l} = ${e*y.l}`],[`Take them away from the total.`,`${total} − ${e*y.l} = ${total-e*y.l}`],[`One ${x.s} and one ${y.s} have ${x.l} + ${y.l} = ${x.l+y.l} ${unit}. Divide to find the number of ${x.p}.`,`${total-e*y.l} ÷ ${x.l+y.l} = ${n}`],
     ...(v===1?[[`There are ${e} more ${y.p}.`,`${n} + ${e} = ${n+e}`] as [string,string]]:[])],
    slips:[s(v===1?n:n+e,v===1?`the number of ${x.p} was given`:`the extra ${y.p} were added`,v===1?`That is the number of ${x.p}. There are ${e} more ${y.p}.`:`There are fewer ${x.p} than ${y.p}.`),s(total/(x.l+y.l),`the extra ${y.p} were not taken away first`,`Take away the ${unit} of the extra ${y.p} first.`)].filter(t=>Number.isInteger(t.value))});
  }},

 {id:'p3-unit-rate-not-money',family:'read:p3-011',from:[110834,100517],title:'Find the amount for one, then for a new number',objective:'Find the length, time, pages or capacity for one item from a given pair, then use it for a different number of items.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(4),n=name(m);
   if(v===0){
    const [per,items]=m.until(()=>[m.r.int(2,6),m.r.int(4,8)] as [number,number],([a,b])=>a*b>7&&(a*b)%7!==0),total=per*items;
    const w2=Math.floor(total/7),d2=total%7;
    const more=items+m.r.int(2,6)*m.r.int(1,2),toy=m.r.pick(['toy cars','dolls','paper kites','clay models']);
    const time=w2?`${w2} ${w2===1?'week':'weeks'}${d2?` and ${d2} ${d2===1?'day':'days'}`:''}`:`${d2} days`;
    return m.ask({ask:`How many days does ${n} need to make ${more} ${toy}?`,answer:per*more,unit:'days',context:[`${n} needs ${time} to make ${items} ${toy}.`,`${n} works at the same rate all the time.`],
     clue:`Change the time to days first. Then find the time for one.`,start:`${time} in days: ${w2} × 7 + ${d2} = ${total}.`,
     steps:[[`Change the time to days.`,`${w2} × 7 + ${d2} = ${total} days`],[`Find the days for one.`,`${total} ÷ ${items} = ${per}`],[`Multiply for ${more}.`,`${per} × ${more} = ${per*more}`]],
     slips:[s(total*more,'the days for all the first items were multiplied by the new number',`${total} days make ${items}, not 1. Find the time for 1 first.`),s(per*more+w2+d2,'weeks and days were not changed to days first',`1 week is 7 days. Change the time to days first.`)].filter(t=>t.value!==per*more)});
   }
   if(v===1){
    const each=m.r.int(4,15),a=m.r.int(3,9),b=a+m.r.int(1,4)*m.r.pick([1,2]),thing=m.r.pick(['buses','trains','boats','lorries']);
    return m.ask({ask:`What is the length of ${b} ${thing}?`,answer:each*b,unit:'m',context:[`${a} identical ${thing} are ${each*a} m long in all.`,'They are lined up end to end.'],
     clue:`Find the length of one. Then multiply.`,start:`The length of one: ${each*a} ÷ ${a}.`,
     steps:[[`Find the length of one.`,`${each*a} ÷ ${a} = ${each}`],[`Multiply by ${b}.`,`${each} × ${b} = ${each*b}`]],slips:[s(each,`only the length of one was found`,`That is for 1. The question asks about ${b}.`),s(each*a+each*b,'lengths were added',`Find the length of 1 first.`)]});
   }
   if(v===2){
    const each=m.r.int(6,14),days=m.r.int(3,8),more=days+m.r.int(2,5),book=m.r.pick(['a story book','a comic','a science book']);
    return m.ask({ask:`How many pages does ${n} read in ${more} days?`,answer:each*more,unit:'pages',context:[`${n} reads ${each*days} pages of ${book} in ${days} days.`,`${n} reads the same number of pages every day.`],
     clue:`Find the pages for one day. Then multiply.`,start:`Pages in 1 day: ${each*days} ÷ ${days}.`,
     steps:[[`Find the pages in 1 day.`,`${each*days} ÷ ${days} = ${each}`],[`Multiply by ${more}.`,`${each} × ${more} = ${each*more}`]],slips:[s(each,'the pages for 1 day were given',`The question asks about ${more} days.`),s(each*days+each*more,'two totals were added',`Find the pages in 1 day first.`)]});
   }
   const each=m.r.pick([100,150,200,250,300]),a=m.r.int(3,9),b=a+m.r.int(1,4);
   return m.ask({ask:`How many millilitres of water do ${b} such cups hold?`,answer:each*b,unit:'ml',context:[`${a} identical cups hold ${num(each*a)} ml of water altogether.`],
    clue:`Find how much one cup holds. Then multiply.`,start:`One cup: ${num(each*a)} ÷ ${a}.`,
    steps:[[`Find the capacity of one cup.`,`${num(each*a)} ÷ ${a} = ${each}`],[`Multiply by ${b}.`,`${each} × ${b} = ${num(each*b)}`]],slips:[s(each,'the capacity of one cup was given',`The question asks about ${b} cups.`)]});
  }},

 {id:'p3-surplus-shortage',family:'read:p3-019',from:[98267,111021],title:'Surplus in one plan, shortage in the other',objective:'Add the surplus of one plan to the shortage of the other and divide by the difference between the plans.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(4),n=name(m);
   if(v<2){
    const [item,one]=m.r.pick([['packets of rice','packet of rice'],['notebooks','notebook'],['pens','pen'],['rulers','ruler'],['toy cars','toy car']]),[d,p]=m.until(()=>[m.r.int(1,3),m.r.int(2,9)] as [number,number],([a,b])=>a!==b&&(v===0||b!==a)),Y=m.r.int(3,8),X=Y+d,gap=p*d,sh=m.r.int(1,gap-1),lf=gap-sh;
    const money=p*X-sh;
    const first=`${n} wants to buy ${X} ${item} but is short of $${sh}.`,second=`If ${n} buys ${Y} ${item}, there will be $${lf} left.`;
    const swap=m.r.pick([true,false]);
    return m.ask({ask:v===0?`How much money does ${n} have?`:`What is the price of one ${one}?`,answer:v===0?money:p,unit:'dollars',context:swap?[second,first]:[first,second],
     clue:`Buying ${d===1?'1 fewer':d+' fewer'} makes the difference between being short and having some left over.`,start:`Add what is short and what is left: $${sh} + $${lf}.`,
     steps:[[`Add the shortage and the surplus. This is the cost of the ${d===1?'1 item':d+' items'} that are not bought.`,`${sh} + ${lf} = ${gap}`],[`Find the price of one.`,`${gap} ÷ ${d} = ${p}`],...(v===0?[[`${X} cost ${X} × $${p}. ${n} is $${sh} short.`,`${X} × ${p} − ${sh} = ${money}`] as [string,string]]:[])],
     slips:[s(v===0?p:money,v===0?'the price of one was given':'the money was given',v===0?`That is the price of one. How much money does ${n} have?`:`That is the money ${n} has. The question asks for the price of one.`),s(gap,'the shortage and the surplus were added only',`That is the cost of the ${d===1?'1 item':d+' items'} not bought. Find the price of one.`)].filter(t=>Number(t.value)!==(v===0?money:p))});
   }
   const c=m.r.int(4,12),a=m.r.int(2,5),b=a+m.r.int(1,3),gap=(b-a)*c,lf=m.r.int(2,Math.min(gap-2,12)),sh=gap-lf,total=a*c+lf;
   const what=m.r.pick(['stickers','sweets','beads','pencils']),who=m.r.pick(['pupil','child']);
   const first=`If ${n} gives each ${who} ${a} ${what}, ${n} has ${lf} ${what} left.`,second=`If ${n} gives each ${who} ${b} ${what}, ${n} is short of ${sh} ${what}.`;
   const swap=m.r.pick([true,false]);
   return m.ask({ask:v===2?`How many ${who==='pupil'?'pupils':'children'} are there?`:`How many ${what} does ${n} have?`,answer:v===2?c:total,context:[`${n} has some ${what} to give to a group of ${who==='pupil'?'pupils':'children'}.`,...(swap?[second,first]:[first,second])],
    clue:`Giving more to each one uses up the ${what} that were left and then needs some more.`,start:`Add the ${lf} left and the ${sh} short: ${lf} + ${sh}.`,
    steps:[[`Add the ${what} left and the ${what} short.`,`${lf} + ${sh} = ${gap}`],[`Each one gets ${b-a} more in the second plan. Divide to find the number of ${who==='pupil'?'pupils':'children'}.`,`${gap} ÷ ${b-a} = ${c}`],...(v===3?[[`${c} ${who==='pupil'?'pupils':'children'} get ${a} each, with ${lf} left.`,`${c} × ${a} + ${lf} = ${total}`] as [string,string]]:[])],
    slips:[s(v===2?total:c,v===2?`the number of ${what} was given`:`the number of ${who==='pupil'?'pupils':'children'} was given`,v===2?`That is the number of ${what}. The question asks for the number of ${who==='pupil'?'pupils':'children'}.`:`That is the number of ${who==='pupil'?'pupils':'children'}. How many ${what} does ${n} have?`),s(gap,'the left and short were added only',`That is the total difference between the plans. Divide it by the extra each one gets.`)].filter(t=>Number(t.value)!==(v===2?c:total))});
  }},

 {id:'p3-linked-shapes',family:'read:p3-014',from:[82411,34391],title:'Shapes that stand for numbers, in linked equations',objective:'Find the shape that has its own equation, put its value into the next equation, and carry on until the one asked for is found.',skillIds:[AS,MUL],
  make:m=>{
   const v=m.variant(2);
   const [S1,S2,S3]=m.r.shuffle(['●','▲','■','★','◆']).slice(0,3);
   const [a,b,c]=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],([x,y,z])=>new Set([x,y,z]).size===3);
   let lines:string[],steps:[string,string][];
   if(v===0){
    const k=m.r.int(2,4),j=m.r.int(2,3);
    lines=[`${Array(k).fill(S1).join(' + ')} = ${k*a}`,`${S1} + ${Array(j).fill(S2).join(' + ')} = ${a+j*b}`,`${S3} + ${S3} + ${S2} = ${2*c+b}`];
    steps=[[`${S1} is the only shape in the first line.`,`${k} × ${S1} = ${k*a}, so ${S1} = ${a}`],[`Put ${a} in the second line.`,`${j} × ${S2} = ${a+j*b} − ${a} = ${j*b}, so ${S2} = ${b}`],[`Put ${b} in the third line.`,`2 × ${S3} = ${2*c+b} − ${b} = ${2*c}, so ${S3} = ${c}`]];
   }else{
    lines=[`${S1} × ${S1} = ${a*a}`,`${S1} × ${S2} = ${a*b}`,`${S2} + ${S3} = ${b+c}`];
    steps=[[`${S1} is the only shape in the first line. What times itself makes ${a*a}?`,`${a} × ${a} = ${a*a}, so ${S1} = ${a}`],[`Put ${a} in the second line.`,`${a*b} ÷ ${a} = ${b}, so ${S2} = ${b}`],[`Put ${b} in the third line.`,`${b+c} − ${b} = ${c}, so ${S3} = ${c}`]];
   }
   const asked=m.r.pick([0,1,2]);
   const total=a+b+c;
   return m.ask({ask:asked===0?`What is the value of ${S3} + ${S2} + ${S1}?`:asked===1?`What is the value of ${S3}?`:`What is the value of ${S2} × ${S3}?`,answer:asked===0?total:asked===1?c:b*c,
    context:['Each shape stands for a whole number. The same shape always stands for the same number.',...m.r.shuffle(lines)],
    clue:'Start with the line that has only one kind of shape. Use its value in the next line.',start:`Look for the line with only one kind of shape: ${lines[0]}.`,
    steps:[...steps,...(asked===0?[[`Add the three values.`,`${c} + ${b} + ${a} = ${total}`] as [string,string]]:asked===1?[]:[[`Multiply the values.`,`${b} × ${c} = ${b*c}`] as [string,string]])],
    slips:[s(asked===0?a+b:asked===1?b:b+c,asked===0?'one value was left out':asked===1?`the value of ${S2} was given`:'the values were added instead',`Read the question again and use all the values you found.`)].filter(t=>Number(t.value)!==(asked===0?total:asked===1?c:b*c))});
  }},

 {id:'p3-overlap-groups',family:'read:p3-024',from:[102963,110640],title:'Two overlapping groups where everyone is in at least one',objective:'Add the two groups and take away the total to find the overlap, or add them and take away the overlap to find the total.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),T=m.r.int(20,45);
   const [A,B]=m.r.pick([['the chess club','the art club'],['the choir','the band'],['the swimming team','the running team'],['the reading club','the drama club']]);
   const both=m.r.int(3,Math.floor(T/3));
   const [aa,bb]=m.until(()=>{const x=m.r.int(Math.ceil(T/2.5),T-3),y=T+both-x;return [x,y];},([x,y])=>y>both+1&&y<=T-2&&x>both+1);
   const intro=`Every pupil in a class joined at least one of two clubs: ${A} or ${B}.`;
   const lineA=`${aa} pupils joined ${A}.`,lineB=`${bb} pupils joined ${B}.`;
   if(v===0)return m.ask({ask:'How many pupils joined both clubs?',answer:both,context:[intro,`There are ${T} pupils in the class.`,lineA,lineB],
    clue:'If you add the two clubs, those who joined both are counted twice.',start:`Add the two clubs: ${aa} + ${bb}.`,
    steps:[['Add the two clubs. Pupils in both clubs are counted twice.',`${aa} + ${bb} = ${aa+bb}`],['Take away the number of pupils in the class to find the pupils counted twice.',`${aa+bb} − ${T} = ${both}`]],
    slips:[s(T-aa,'the pupils not in the first club were found',`Add the two clubs, then take away the class total.`),s(aa+bb,'the two clubs were added only',`Pupils in both clubs were counted twice. Take away the number of pupils in the class.`)]});
   if(v===1)return m.ask({ask:'How many pupils are in the class?',answer:T,context:[intro,lineA,lineB,`${both} pupils joined both clubs.`],
    clue:'Adding the two clubs counts the pupils in both clubs twice.',start:`Add the two clubs: ${aa} + ${bb}.`,
    steps:[['Add the two clubs.',`${aa} + ${bb} = ${aa+bb}`],['Pupils in both clubs were counted twice. Take them away once.',`${aa+bb} − ${both} = ${T}`]],
    slips:[s(aa+bb,'the pupils in both clubs were counted twice',`Take away the ${both} pupils who were counted twice.`),s(aa+bb+both,'the overlap was added',`The pupils in both clubs were already counted twice. Take them away once.`)]});
   return m.ask({ask:'How many pupils joined only one of the two clubs?',answer:T-both,context:[intro,`There are ${T} pupils in the class.`,lineA,lineB],
    clue:'First find how many pupils joined both clubs.',start:`Add the two clubs and take away the class total: ${aa} + ${bb} − ${T}.`,
    steps:[['Find the pupils in both clubs.',`${aa} + ${bb} − ${T} = ${both}`],['Take them away from the class.',`${T} − ${both} = ${T-both}`]],
    slips:[s(both,'the pupils in both clubs were given',`That is how many joined both. Take them away from the class.`)]});
  }},

 {id:'p3-true-false-tell',family:'read:p3-025',from:[50796,41882],title:'True, false or not possible to tell from clues',objective:'Use clues about order or limits to decide whether a statement must be true, must be false, or cannot be decided.',skillIds:[WN],
  make:m=>{
   const v=m.variant(6),kind=v%2,target=['True','False','Not possible to tell'][Math.floor(v/2)];
   const wrongs=['True','False','Not possible to tell'].filter(x=>x!==target);
   if(kind===0){
    const SET=m.r.pick([{noun:'Rope',lo:'shorter',hi:'longer',top:'longest',bot:'shortest'},{noun:'Box',lo:'lighter',hi:'heavier',top:'heaviest',bot:'lightest'},{noun:'Pole',lo:'shorter',hi:'taller',top:'tallest',bot:'shortest'}]);
    const L=['A','B','C','D'],all=perms([0,1,2,3]);
    const {edges,text}=m.until(()=>{
     const rank=m.r.shuffle([0,1,2,3]),edges:[number,number][]=[];
     for(let i=1;i<4;i++){const j=m.r.int(0,i-1);edges.push(rank[i]<rank[j]?[i,j]:[j,i]);}
     const ok=all.filter(p=>edges.every(([lo,hi])=>p[lo]<p[hi]));
     const x=m.r.int(0,3),y=(x+m.r.int(1,3))%4,t=m.r.int(0,3);
     const f=[(p:number[])=>p[x]<p[y],(p:number[])=>p[x]>p[y],(p:number[])=>p[x]===3,(p:number[])=>p[x]===0][t];
     const text=[`${SET.noun} ${L[x]} is ${SET.lo} than ${SET.noun} ${L[y]}.`,`${SET.noun} ${L[x]} is ${SET.hi} than ${SET.noun} ${L[y]}.`,`${SET.noun} ${L[x]} is the ${SET.top}.`,`${SET.noun} ${L[x]} is the ${SET.bot}.`][t];
     const yes=ok.filter(f).length,label=yes===ok.length?'True':yes===0?'False':'Not possible to tell';
     const direct=t<2&&edges.some(([a,b])=>(a===x&&b===y)||(a===y&&b===x));
     return {edges,text,label,direct};
    },r=>r.label===target&&!r.direct);
    const clues=edges.map(([lo,hi])=>m.r.pick([true,false])?`${SET.noun} ${L[lo]} is ${SET.lo} than ${SET.noun} ${L[hi]}.`:`${SET.noun} ${L[hi]} is ${SET.hi} than ${SET.noun} ${L[lo]}.`);
    const why=target==='True'?'In every order that fits the clues, the statement is true.':target==='False'?'In every order that fits the clues, the statement is wrong.':'One order that fits the clues makes it true and another makes it false, so we cannot tell.';
    return m.choose({ask:`Is this statement true, false or not possible to tell? “${text}”`,answer:target,context:['Read the clues.',...clues],
     clue:`Join the clues into a line from the ${SET.lo} end to the ${SET.hi} end. Be careful with things the clues do not link.`,start:`Write each clue with a short sign. Use < for “${SET.lo} than”.`,
     steps:[[`Write each clue with <, with the ${SET.lo} one on the left.`,edges.map(([lo,hi])=>`${L[lo]} < ${L[hi]}`).join(',  ')],[`Test the statement against every order that fits the clues. ${why}`,target]],
     slips:[s(wrongs[0],'the clues were not followed through every link',`Follow the chain of clues carefully, then test the statement against every possible order.`),s(wrongs[1],'the statement was judged without testing every order',`Check whether another order could fit the clues but make the statement different.`)]},wrongs);
   }
   const [n1,n2]=two(m.r),thing=m.r.pick(['stickers','stamps','marbles','coins']);
   const L=m.r.int(10,30),U=L+m.r.int(4,8),d=m.r.int(3,9),lo=L+1+d,hi=U-1+d;
   const [more,T]=m.until(()=>[m.r.pick([true,false]),m.r.int(lo-3,hi+3)] as [boolean,number],([mo,t])=>{
    const lab=mo?(lo>t?'True':hi<=t?'False':'Not possible to tell'):(hi<t?'True':lo>=t?'False':'Not possible to tell');return lab===target;});
   return m.choose({ask:`Is this statement true, false or not possible to tell? “${n2} has ${more?'more':'fewer'} than ${T} ${thing}.”`,answer:target,context:[`${n1} has more than ${L} ${thing} but fewer than ${U} ${thing}.`,`${n2} has ${d} more ${thing} than ${n1}.`],
    clue:`Find the least and the greatest number that ${n2} could have. Then test the statement.`,start:`${n1} has at least ${L+1} and at most ${U-1}. Add ${d} for ${n2}.`,
    steps:[[`Find the least and greatest that ${n1} can have, then add ${d}.`,`${L+1} + ${d} = ${lo}  and  ${U-1} + ${d} = ${hi}`],[`${n2} has from ${lo} to ${hi} ${thing}. Compare this with ${T}.`,target]],
    slips:[s(wrongs[0],'the limits were not worked out for both children',`Work out the least and greatest that ${n2} can have first.`),s(wrongs[1],'only one end of the limits was used',`Check both the least and the greatest number ${n2} can have.`)]},wrongs);
  }},

 {id:'p3-product-clue',family:'read:p3-030',from:[105257,99907],title:'Two numbers from their product and one more clue',objective:'List the pairs of numbers that multiply to the product and keep the pair that fits the extra clue.',skillIds:[TABLES,MUL],
  make:m=>{
   const v=m.variant(3);
   const pairs=(P:number)=>{const out:string[]=[];for(let i=1;i*i<=P;i++)if(P%i===0)out.push(`${i} × ${P/i}`);return out.join(',  ');};
   if(v===0){
    const a=m.r.int(5,12),P=a*(a+1);
    return m.pair({ask:'What are the two numbers?',context:[`The product of two consecutive whole numbers is ${P}.`,'Consecutive numbers come one after the other when counting.'],
     clue:'List the pairs of numbers that multiply to make the product. Keep the pair that is next to each other.',start:`Try pairs with a product of ${P}, starting from 1 × ${P}.`,
     steps:[[`List the pairs that multiply to ${P}.`,pairs(P)],[`Only one pair is next to each other.`,`${a} × ${a+1} = ${P}`]]},[a,a+1],['The smaller number','The greater number']);
   }
   const k=m.r.pick([2,2,3]),x=m.r.int(3,8),P=k*x*x,big=v===1;
   return m.ask({ask:`What is the ${big?'greater':'smaller'} number?`,answer:big?k*x:x,context:[`The product of two numbers is ${P}.`,`The greater number is ${TWICE[k]} the smaller number.`],
    clue:'List the pairs of numbers that multiply to make the product. Keep the pair where one is the right number of times the other.',start:`Try pairs with a product of ${P}, starting from 1 × ${P}.`,
    steps:[[`List the pairs that multiply to ${P}.`,pairs(P)],[`Only one pair has the greater number ${TWICE[k]} the smaller.`,`${x} × ${k*x} = ${P}`],[`The ${big?'greater':'smaller'} number is:`,`${big?k*x:x}`]],
    slips:[s(big?x:k*x,big?'the smaller number was given':'the greater number was given',`Read the question again: which number is asked for?`),s(Math.sqrt(P)%1===0?Math.sqrt(P):0,'the two numbers were taken as equal',`The two numbers are different here.`)].filter(t=>Number(t.value)>0&&Number(t.value)!==(big?k*x:x))});
  }},

 {id:'p3-product-sum-difference',family:'read:p3-039',from:[92137,110829],title:'Two numbers from their product and their sum or difference',objective:'List the pairs that multiply to the product and test each against the sum or the difference.',skillIds:[TABLES,MUL],
  make:m=>{
   const v=m.variant(3);
   const [x,y]=m.until(()=>{const a=m.r.int(2,9),b=m.r.int(a+1,12);return [a,b] as [number,number];},([a,b])=>a*b<=108&&a*b>=12);
   const P=x*y,S=x+y,D=y-x;
   const fp:[number,number][]=[];for(let i=1;i*i<=P;i++)if(P%i===0)fp.push([i,P/i]);
   const diff=v===1;
   const list=fp.map(([i,j])=>diff?`${j} − ${i} = ${j-i}`:`${i} + ${j} = ${i+j}`).join(',  ');
   const steps:[string,string][]=[[`List the pairs that multiply to ${P}. Find the ${diff?'difference':'sum'} of each pair.`,list],[`Only one pair has a ${diff?'difference':'sum'} of ${diff?D:S}.`,`${x} and ${y}`]];
   const spec={context:[`The product of two numbers is ${P}.`,`The ${diff?'difference':'sum'} of the same two numbers is ${diff?D:S}.`],clue:`List the pairs of numbers that multiply to make ${P}. Then test the ${diff?'difference':'sum'} of each pair.`,start:`Start with 1 × ${P}. Its ${diff?'difference':'sum'} is ${diff?P-1:P+1}.`,steps};
   if(v<2)return m.pair({...spec,ask:'What are the two numbers?'},[x,y],['The smaller number','The greater number']);
   const ps=(a:number,b:number)=>`${a} and ${b}`;
   const wrong:string[]=[];
   const other=fp.find(([i])=>i!==x);if(other)wrong.push(ps(other[0],other[1]));
   for(let d=1;d<=5&&wrong.length<3;d++)for(const [a,b] of [[x-d,y+d],[x+d,y-d]])if(wrong.length<3&&a>=1&&b>=1&&a!==b&&a*b!==P&&!wrong.includes(ps(a,b)))wrong.push(ps(a,b));
   return m.choose({...spec,ask:'What are the two numbers?',answer:ps(x,y),slips:[s(wrong[0],'only one of the two clues was checked',`Test the pair against both clues: the product and the sum.`)]},wrong);
  }},

 {id:'p3-shortfall-receivers',family:'read:p3-031',from:[114552,111466],title:'How many receivers, from a shortfall',objective:'Add the shortfall to the amount held to get what is needed for full shares, then divide by the share each receiver gets.',skillIds:[DIV],
  make:m=>{
   const v=m.variant(2),N=m.r.int(12,40),k=m.r.int(3,9),sh=m.r.int(5,20),H=k*N-sh,n=name(m);
   const [item,person]=m.r.pick([['sweets','pupil'],['stickers','classmate'],['beads','friend'],['stamps','cousin']]),pl=person+'s';
   const tail=v===0?`${n} is short of ${sh} ${item}.`:`${n} would need ${sh} more ${item}.`;
   return m.ask({ask:`How many ${pl} are there?`,answer:N,context:[`${n} has ${num(H)} ${item}.`,`${n} wants to give ${k} ${item} to each ${person}.`,tail],
    clue:`Find how many ${item} are needed for everyone. Then divide by what each one gets.`,start:`${n} needs ${num(H)} + ${sh} ${item} in all.`,
    steps:[[`Add the shortfall to find the ${item} needed.`,`${num(H)} + ${sh} = ${num(H+sh)}`],[`Divide by the ${item} each ${person} gets.`,`${num(H+sh)} ÷ ${k} = ${N}`]],
    slips:[s(Math.floor(H/k),`the ${item} held were divided`,`${n} does not have enough. First add the ${sh} that are short.`),s(Math.floor((H-sh)/k),'the shortfall was taken away',`${n} needs ${sh} more, so add them to what ${n} has.`)].filter(t=>t.value!==N)});
  }},

 {id:'p3-score-with-deduction',family:'read:p3-032',from:[33078,33189],title:'Marks gained and marks taken away',objective:'Suppose every answer is right, then use the loss for each wrong answer to find how many answers were wrong or right.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(2),n=name(m),[Q,c,d,w]=m.until(()=>[m.r.int(10,20),m.r.int(3,8),m.r.int(1,4),m.r.int(2,8)] as [number,number,number,number],([q,a,b,x])=>x<=q-4&&a*(q-x)-b*x>=10),S=c*(Q-w)-d*w;
   const game=m.r.pick(['a quiz','a spelling game','a maths game']);
   return m.ask({ask:v===0?`How many questions did ${n} answer correctly?`:`How many questions did ${n} answer wrongly?`,answer:v===0?Q-w:w,context:[`${n} played ${game} with ${Q} questions.`,`${n} gets ${c} points for each correct answer. ${d} ${d===1?'point is':'points are'} taken away for each wrong answer.`,`${n} answered every question and scored ${S} points.`],
    clue:'Suppose every answer was right. Then see how much each wrong answer lowers that score.',start:`If all ${Q} were right, ${n} would score ${Q} × ${c}.`,
    steps:[[`Find the score if all answers were right.`,`${Q} × ${c} = ${Q*c}`],[`Find how many points were lost.`,`${Q*c} − ${S} = ${Q*c-S}`],[`A wrong answer gives up the ${c} points of a right answer and also loses ${d}. Each wrong answer lowers the score by:`,`${c} + ${d} = ${c+d}`],[`Divide to find the number of wrong answers.`,`${Q*c-S} ÷ ${c+d} = ${w}`],...(v===0?[[`The rest are correct.`,`${Q} − ${w} = ${Q-w}`] as [string,string]]:[])],
    slips:[s(v===0?w:Q-w,v===0?'the number of wrong answers was given':'the number of correct answers was given',v===0?`That is the number wrong. The question asks for the number right.`:`That is the number right. The question asks for the number wrong.`),s((Q*c-S)/c,'only the points not scored were used',`A wrong answer also loses ${d} points. It is ${c} + ${d} points below a right answer.`)].filter(t=>Number.isInteger(t.value)&&t.value!==(v===0?Q-w:w))});
  }},

 {id:'p3-pair-with-difference',family:'read:p3-038',from:[18966,45752],title:'Pick two listed numbers with a given difference',objective:'Add or subtract the stated difference from each number and look for the result in the list.',skillIds:[AS,WN],
  make:m=>{
   const v=m.variant(2),D=v===0?m.r.pick([1000,2000,3000,4000,500,300,100]):m.r.pick([110,210,310,120,1100,2100,1200,90]);
   const E=[10,100,1000];
   const cards=m.until(()=>{
    const x=m.r.int(1100,7900),e1=m.r.pick(E)*m.r.pick([1,-1]),e2=m.r.pick(E)*m.r.pick([1,-1]),c=[x,x+D,x+D+e1,x+e2];
    return c;
   },c=>new Set(c).size===4&&c.every(z=>z>=1000&&z<=9999)&&c.flatMap((p,i)=>c.slice(i+1).map(q=>Math.abs(p-q))).filter(z=>z===D).length===1);
   const shuffled=m.r.shuffle(cards),letters=['A','B','C','D'];
   const big=cards[1],small=cards[0];
   if(v===1){
    return m.pair({ask:`Use two of the numbers to complete: (a) ___ is ${D} more than (b) ___.`,context:[`Numbers: ${shuffled.join(', ')}.`],
     clue:`Take ${D} away from each number. Is the result in the list?`,start:`Try ${shuffled[0]} − ${D} = ${shuffled[0]-D}. Is that in the list?`,
     steps:[[`Take ${D} from each number and look for the result in the list.`,`${big} − ${D} = ${small}`],[`${big} is ${D} more than ${small}.`,`(a) ${big}   (b) ${small}`]]},[big,small],['(a) The bigger number','(b) The smaller number']);
   }
   const idx=(x:number)=>letters[shuffled.indexOf(x)],pair=[idx(small),idx(big)].sort().join(' and ');
   const all:string[]=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)all.push(`${letters[i]} and ${letters[j]}`);
   return m.choose({ask:`Which two cards have a difference of ${D}?`,answer:pair,context:['Four cards are shown.',`${letters.map((l,i)=>`Card ${l}: ${shuffled[i]}`).join('   ')}`],
    clue:`Add ${D} to a number, or take ${D} away. Does the result match another card?`,start:`Try Card A: ${shuffled[0]} + ${D} = ${shuffled[0]+D}.`,
    steps:[[`Check each card. Add ${D} and see if the result is on another card.`,`${small} + ${D} = ${big}`],[`The cards are ${idx(small)} and ${idx(big)}.`,pair]],
    slips:[]},all.filter(x=>x!==pair).slice(0,3));
  }},

 {id:'p3-age-multiple',family:'read:p3-041',from:[110186,49857],title:'Age from a multiple, then at another time',objective:'Use the multiple to find the older age at the stated time, then move that age forward or back.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),n=name(m),rel=m.r.pick(['father','mother']);
   // A parent is 20 to 45 years older than the child.
   if(v===1){
    const [k,y,c]=m.until(()=>[m.r.int(3,6),m.r.int(2,8),m.r.int(4,10)],([k,y,c])=>(k-1)*c>=20&&(k-1)*c<=45&&c+y<=14),then=k*c;
    return m.ask({ask:`How old is ${n}'s ${rel} now?`,answer:then+y,unit:'years',context:[`${y} years ago, ${n} was ${c} years old.`,`At that time, ${n}'s ${rel} was ${k} times as old as ${n}.`],
     clue:`Find the older age ${y} years ago first. Then move it on to now.`,start:`${y} years ago, the ${rel} was ${k} × ${c}.`,
     steps:[[`Find the ${rel}'s age ${y} years ago.`,`${k} × ${c} = ${then}`],[`Add ${y} years to move to now.`,`${then} + ${y} = ${then+y}`]],
     slips:[s(then,`the age ${y} years ago was given`,`That was ${y} years ago. How old is the ${rel} now?`),s(k*(c+y),`the multiple was used for the ages now`,`The ${rel} was ${k} times as old ${y} years ago, not now. Find that age first.`)]});
   }
   const [k,c]=m.until(()=>[m.r.int(3,6),m.r.int(5,12)],([k,c])=>(k-1)*c>=20&&(k-1)*c<=45),y=m.r.int(3,12),now=k*c;
   if(v===0)return m.ask({ask:`How old will ${n}'s ${rel} be in ${y} years' time?`,answer:now+y,unit:'years',context:[`${n} is ${c} years old now.`,`${n}'s ${rel} is ${k} times as old as ${n}.`],
    clue:`Find the older age now first. Then add the years.`,start:`The ${rel}'s age now is ${k} × ${c}.`,
    steps:[[`Find the ${rel}'s age now.`,`${k} × ${c} = ${now}`],[`Add ${y} years.`,`${now} + ${y} = ${now+y}`]],
    slips:[s(now,'the age now was given',`That is the age now. The question asks about ${y} years' time.`),s(k*(c+y),`the multiple was used for the ages in ${y} years`,`The ${rel} is ${k} times as old as ${n} now, not later. Find the age now first.`)]});
   return m.ask({ask:`What will be the total of their ages in ${y} years' time?`,answer:now+c+2*y,unit:'years',context:[`${n} is ${c} years old now.`,`${n}'s ${rel} is ${k} times as old as ${n}.`],
    clue:`Find both ages now. Each is ${y} years older later.`,start:`The ${rel}'s age now is ${k} × ${c}.`,
    steps:[[`Find the ${rel}'s age now.`,`${k} × ${c} = ${now}`],[`Find the total of their ages now.`,`${now} + ${c} = ${now+c}`],[`Each of them is ${y} years older. That is 2 × ${y} years more.`,`${now+c} + ${2*y} = ${now+c+2*y}`]],
    slips:[s(now+c+y,'the years were added only once',`Both of them get ${y} years older. Add the years for both.`),s(now+c,'the total now was given',`That is the total now. The question asks about ${y} years' time.`)]});
  }},

 {id:'p3-compare-products',family:'read:p3-042',from:[3398,21235],title:'Compare products that share a factor',objective:'Decide whether one product is more or less than another, and by how much, using the groups that differ instead of working out both.',skillIds:[TABLES,MUL],
  make:m=>{
   const v=m.variant(3),k=m.r.int(3,9),j=m.r.int(1,3),a=m.r.int(3,9),b=a+j,first=m.r.pick([true,false]);
   const ex=(p:number)=>first?`${p} × ${k}`:`${k} × ${p}`;
   const lowFirst=m.r.pick([true,false]),E1=lowFirst?a:b,E2=lowFirst?b:a,word=lowFirst?'less':'more';
   if(v===0){
    const right=`${ex(E1)} is ${j*k} ${word} than ${ex(E2)}`,opp=word==='less'?'more':'less';
    return m.choose({ask:'Which statement is true?',answer:right,context:[`Compare ${ex(E1)} with ${ex(E2)}.`],
     clue:'The two products share one number. Think how many extra groups one of them has.',start:`${E1} groups of ${k} and ${E2} groups of ${k} differ by ${j} ${j===1?'group':'groups'} of ${k}.`,
     steps:[[`The numbers ${a} and ${b} differ by ${j}.`,`${b} − ${a} = ${j}`],[`So the products differ by ${j} ${j===1?'group':'groups'} of ${k}.`,`${j} × ${k} = ${j*k}`],[`${ex(E1)} is ${word} than ${ex(E2)}.`,right]],
     slips:[s(`${ex(E1)} is ${j} ${word} than ${ex(E2)}`,`the number of extra groups was used, not the amount`,`There are ${j} extra ${j===1?'group':'groups'}, each of ${k}.`)]},[`${ex(E1)} is ${j*k} ${opp} than ${ex(E2)}`,`${ex(E1)} is ${j} ${word} than ${ex(E2)}`,`${ex(E1)} is ${j*k+k} ${word} than ${ex(E2)}`]);
   }
   if(v===1)return m.ask({ask:`How much ${word} is ${ex(E1)} than ${ex(E2)}?`,answer:j*k,context:['Do not work out both products.'],
    clue:'The two products share one number, so they differ by whole groups.',start:`${E1} and ${E2} differ by ${j}. That is ${j} ${j===1?'group':'groups'} of ${k}.`,
    steps:[[`Find how many more groups one has.`,`${b} − ${a} = ${j}`],[`Each group is ${k}.`,`${j} × ${k} = ${j*k}`]],slips:[s(j,'the number of groups was given',`That is the number of extra groups. How much is each group worth?`)]});
   return m.ask({ask:'What number goes in the box?',answer:a,context:[`${first?`${b} × ${k}`:`${k} × ${b}`} is ${j*k} more than ${first?`□ × ${k}`:`${k} × □`}.`],
    clue:'The two products share one number. The difference is some groups of it.',start:`${j*k} is how many groups of ${k}?`,
    steps:[[`Find how many groups of ${k} are in the difference.`,`${j*k} ÷ ${k} = ${j}`],[`The box is ${j} less than ${b}.`,`${b} − ${j} = ${a}`]],slips:[s(j,'the number of extra groups was given',`That is how many groups more. Take it from ${b}.`),s(b+j,'the groups were added',`${first?`${b} × ${k}`:`${k} × ${b}`} is more, so the box number is smaller.`)]});
  }},

 {id:'p3-equal-top-up',family:'read:p3-043',from:[22037,114273],title:'Equal top-up for every group that stays',objective:'The amount moved equals the number of receivers times the increase for each, so use it to find the amount in each group removed or the total.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(2),sN=m.r.int(2,4),k=m.r.int(2,6),t=m.r.int(3,6),R=sN*t,q=t*k;
   if(v===0){
    const what=m.r.pick([['books','shelves','shelf','library'],['bottles','crates','crate','shop'],['plants','rows','row','garden']]);
    return m.ask({ask:`How many ${what[0]} were on each ${what[2]} at first?`,answer:q,context:[`${sN} ${what[1]} were taken away from a ${what[3]}. Every ${what[2]} had the same number of ${what[0]} at first.`,`All the ${what[0]} on the ${sN} ${what[1]} were put equally on the ${R} ${what[1]} that stayed.`,`Each ${what[2]} that stayed then had ${k} more ${what[0]} than before.`],
     clue:`The ${what[0]} that were moved equal the number of ${what[1]} that stayed times the increase for each.`,start:`${R} ${what[1]} each got ${k} more: ${R} × ${k}.`,
     steps:[[`Find the ${what[0]} that were moved.`,`${R} × ${k} = ${R*k}`],[`They came from ${sN} ${what[1]}. Divide to find the number on one.`,`${R*k} ÷ ${sN} = ${q}`]],
     slips:[s(R*k,`the ${what[0]} that were moved were given`,`That is on all ${sN} ${what[1]} taken away. Find how many on one.`),s(k,'the increase was given',`${k} is only the extra for each ${what[2]} that stayed.`)]});
   }
   return m.ask({ask:'How many beads were in the packet at first?',answer:(sN+R)*q,context:[`A packet of beads was shared equally among some girls.`,`${sN} of the girls gave all their beads to the other ${R} girls, who shared them equally.`,`Each of the ${R} girls then had ${k} more beads than before.`],
    clue:'The beads given away equal the number of girls who got them times the extra each received.',start:`${R} girls each got ${k} more beads: ${R} × ${k}.`,
    steps:[[`Find the beads that were given away.`,`${R} × ${k} = ${R*k}`],[`They came from ${sN} girls. Find the beads each girl had at first.`,`${R*k} ÷ ${sN} = ${q}`],[`Find the number of girls at first.`,`${sN} + ${R} = ${sN+R}`],[`Multiply to find the beads in the packet.`,`${sN+R} × ${q} = ${(sN+R)*q}`]],
    slips:[s(R*k,'only the beads given away were found',`That is the beads the ${sN} girls gave up. Find how many each girl had, then all the girls.`),s(R*q,'only the girls who got more were counted',`All ${sN+R} girls were there at first.`)]});
  }},
];
export default define(3,PATTERNS);
void TABLES;void MEAS;void plain;void two;
