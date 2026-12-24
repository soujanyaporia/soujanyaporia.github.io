import {define,type Maker,type Pattern} from './define';
import {figure,rect,table} from './figure';
import {NAMES,num,plain,two,lcm,count} from '../core/kit';

/** Algebra, and the number-sense types that appear beside it in Primary 6 papers. */
const M='−';
/** A linear expression in one letter, such as 4d − 60 or 80 − 6k. */
function lin(a:number,v:string,b:number):string{
 const t=a===1?v:`${plain(a)}${v}`;
 if(!b)return t;
 if(a<0)return `${plain(b)} ${M} ${a===-1?v:plain(-a)+v}`;
 return `${t} ${b<0?M:'+'} ${plain(Math.abs(b))}`;
}
const cash=(e:string)=>`$(${e})`;
const ONES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const under100=(n:number)=>n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
const under1000=(n:number)=>[n>=100?ONES[Math.floor(n/100)]+' hundred':'',under100(n%100)].filter(Boolean).join(' and ');
function words(n:number):string{
 const mil=Math.floor(n/1e6),th=Math.floor(n/1000)%1000,rest=n%1000;
 const s=[mil?under1000(mil)+' million':'',th?under1000(th)+' thousand':'',rest?(rest<100&&n>=1000?'and ':'')+under1000(rest):''].filter(Boolean).join(', ').replace(', and ',' and ');
 return s.charAt(0).toUpperCase()+s.slice(1);
}
const PLACES=['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions'];
const list=(a:number[])=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const factors=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);
const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const digits=(m:Maker,n:number,from=[0,1,2,3,4,5,6,7,8,9])=>m.r.shuffle([...from]).slice(0,n);
const people=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);

const PATTERNS:Pattern[]=[
 {id:'p6-alg-place-value',family:'whole-numbers:F006',from:[1004,13257,45509],title:'Build a number from its place values',objective:'Use place value to write, combine and split large numbers.',skillIds:['P5.S.WN.01'],
  make:m=>{
   const v=m.variant(4);
   if(v===3){
    const [unit,name]=m.r.pick([[10,'tens'],[100,'hundreds'],[1000,'thousands']] as [number,string][]),k=m.r.int(23,980),n=unit*k;
    return m.ask({ask:`How many ${name} are there in ${num(n)}?`,answer:k,
     clue:`One of these units is worth ${num(unit)}. Count how many of them fit into the number.`,start:`Divide ${num(n)} by ${num(unit)}.`,
     steps:[[`Each of the ${name} is worth ${num(unit)}.`,`${num(n)} ÷ ${num(unit)} = ${num(k)}`],[`So ${num(n)} has this many ${name}.`,`${num(k)}`]],
     slips:[{value:Math.floor(n/unit)%10,slip:'only the digit in that place was given',say:`That is just the ${name} digit. Count all the ${name} in the whole number.`},{value:n*unit,slip:'multiplied instead of divided',say:`Divide by ${num(unit)} to count the groups.`}]});
   }
   if(v===0){
    const th=m.r.int(1,9)*m.r.pick([1,10,100])+m.r.pick([0,0,1,5]),rest=m.r.pick([m.r.int(1,9),m.r.int(11,99),m.r.int(1,9)*100+m.r.int(0,9)]),mil=m.r.int(0,2)?0:m.r.int(1,9),n=mil*1e6+th*1000+rest;
    return m.ask({ask:'Write this number in figures.',context:[`${words(n)}.`],answer:n,
     clue:'Give every place its own digit. Write 0 in a place that is not named.',start:`Split the words at “${mil?'million” and “':''}thousand” and fill one group of places at a time.`,
     steps:[['Write each part of the number.',[mil?num(mil*1e6):'',num(th*1000),num(rest)].filter(Boolean).join(', ')],['Add the parts, keeping a 0 in every empty place.',`${num(n)}`]],
     slips:[{value:Number(`${mil||''}${th}${rest}`),slip:'the zeros for empty places were left out',say:'Check each place. Write 0 where the words name nothing.'},{value:mil*1e6+th*100+rest,slip:'the thousands were put in the wrong places',say:'The thousands group starts four places from the right.'}]});
   }
   const d=digits(m,5,[1,2,3,4,5,6,7,8,9]),places=m.r.shuffle([0,1,2,3,4,5]).slice(0,4).sort((a,b)=>b-a);
   if(places[0]<4)places[0]=4;
   const parts=places.map((p,i)=>d[i]*10**p),n=parts.reduce((a,b)=>a+b,0);
   if(v===1)return m.ask({ask:'What number is this?',show:m.r.shuffle([...parts]).map(num).join(' + '),answer:n,
    clue:'Each part fills its own place. A place with no part gets a 0.',start:`Begin with the largest part, ${num(parts[0])}.`,
    steps:[['Arrange the parts from the largest to the smallest.',parts.map(num).join(' + ')],['Add them.',`${parts.map(num).join(' + ')} = ${num(n)}`]],
    slips:[{value:Number(d.slice(0,4).join('')),slip:'the zeros were left out',say:'Keep a 0 in each place that has no part.'},{value:n-parts[3],slip:'one part was missed',say:'Count the parts again. Add all of them.'}]});
   const hole=m.r.int(1,3),missing=parts[hole];
   return m.ask({ask:'What is the missing number?',show:`${num(n)} = ${parts.map((p,i)=>i===hole?'☐':num(p)).join(' + ')}`,answer:missing,
    clue:'The parts add up to the whole number.',start:'Add the parts you can see. Then compare the sum with the whole number.',
    steps:[['Add the known parts.',`${parts.filter((_,i)=>i!==hole).map(num).join(' + ')} = ${num(n-missing)}`],['Take this away from the whole number.',`${num(n)} ${M} ${num(n-missing)} = ${num(missing)}`]],
    slips:[{value:d[hole],slip:'only the digit was given',say:'Give the value of that digit, with its zeros.'},{value:n-missing,slip:'the known parts were added only',say:'Now take that sum away from the whole number.'}]});
  }},
 {id:'p6-alg-digit-arrange',family:'whole-numbers:F004',from:[723,7256],title:'Make a number from given digits',objective:'Arrange digits to make a number that fits a rule.',skillIds:['P4.S.WN.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(4);
   for(;;m.tick()){
    const d=digits(m,4).sort((a,b)=>a-b),all=perms(d).filter(p=>p[0]).map(p=>Number(p.join(''))).sort((a,b)=>a-b),max=all[all.length-1];
    const context=[`Use each of the digits ${list(d)} once to make a 4-digit number.`];
    if(v===0){
     const k=m.r.pick([2,5,10]),ok=all.filter(n=>n%k===0);if(ok.length<2||ok[0]===all[0])continue;
     const ans=ok[0],end=k===2?'an even digit':k===5?'0 or 5':'0';
     return m.ask({context,ask:`What is the smallest multiple of ${k} you can make?`,answer:ans,
      clue:`A multiple of ${k} ends in ${end}. Then make the front digits as small as possible.`,start:'Choose which digit can go in the ones place. The first digit cannot be 0.',
      steps:[[`A multiple of ${k} must end in ${end}.`],['Put the smallest digits in front, and compare the numbers that fit.',ok.slice(0,2).map(String).join(' < ')],['The smallest is this.',`${ans}`]],
      slips:[{value:all[0],slip:'the rule for the multiple was not used',say:`That is the smallest number, but it is not a multiple of ${k}.`},{value:ok[ok.length-1],slip:'the largest multiple was made',say:'Put the smaller digits in the bigger places.'}]});
    }
    if(v===1){
     const even=all.filter(n=>n%2===0),t=m.r.pick(d.filter(x=>x))*1000,best=[...even].sort((a,b)=>Math.abs(a-t)-Math.abs(b-t));
     if(best.length<2||Math.abs(best[0]-t)===Math.abs(best[1]-t))continue;
     const above=even.find(n=>n>t),below=[...even].reverse().find(n=>n<t);if(!above||!below)continue;
     return m.ask({context,ask:`What is the even number closest to ${num(t)} that you can make?`,answer:best[0],
      clue:'Find the nearest even number above the target and the nearest one below it.',start:`Look for even numbers just above and just below ${num(t)}.`,
      steps:[['The nearest even numbers on each side are these.',`${below} and ${above}`],['Find how far each one is from the target.',`${num(t)} ${M} ${below} = ${t-below} and ${above} ${M} ${num(t)} = ${above-t}`],['Choose the smaller gap.',`${best[0]}`]],
      slips:[{value:best[0]===above?below:above,slip:'the farther number was chosen',say:'Compare the two gaps and pick the smaller one.'}]});
    }
    if(v===2){
     const odd=all.filter(n=>n%2);if(!odd.length||odd[odd.length-1]===max)continue;
     const ans=odd[odd.length-1],last=ans%10;
     return m.ask({context,ask:'What is the greatest odd number you can make?',answer:ans,
      clue:'An odd number ends in an odd digit. Save a small odd digit for the ones place.',start:'Pick the smallest odd digit for the ones place.',
      steps:[[`Put the smallest odd digit, ${last}, in the ones place.`],['Arrange the other digits from the largest to the smallest.',`${ans}`]],
      slips:[{value:max,slip:'the number made was not odd',say:'That is the greatest number, but it is even. The last digit must be odd.'}]});
    }
    const lo=m.r.pick(d.filter(x=>x>1&&x<d[3]))*1000,hi=lo+m.r.pick([1000,2000]),ok=all.filter(n=>n>lo&&n<hi);
    if(!lo||ok.length<2||ok[ok.length-1]===max)continue;
    const ans=ok[ok.length-1];
    return m.ask({context,ask:`What is the greatest number between ${num(lo)} and ${num(hi)} that you can make?`,answer:ans,
     clue:'Fix the thousands digit first so that the number stays in the range.',start:`Choose the largest thousands digit that keeps the number below ${num(hi)}.`,
     steps:[['Choose the largest thousands digit allowed.',`${Math.floor(ans/1000)}`],['Arrange the other digits from the largest to the smallest.',`${ans}`]],
     slips:[{value:max,slip:'the range was ignored',say:`The number must be smaller than ${num(hi)}.`},{value:ok[0],slip:'the smallest number in the range was made',say:'Put the larger digits first after the thousands digit.'}]});
   }
  }},
 {id:'p6-alg-common-factors',family:'whole-numbers:F001',from:[4296,687],title:'Common factors of two numbers',objective:'List and use the factors that two numbers share.',skillIds:['P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(3),g=m.r.pick([4,6,8,9,10,12,14,15,16,18]),[p,q]=m.r.pick([[2,3],[3,4],[2,5],[3,5],[4,5],[5,6]]),a=g*p,b=g*q,common=factors(g),fa=factors(a),fb=factors(b);
   const steps=[[`List the factors of ${a}.`,fa.join(', ')],[`List the factors of ${b}.`,fb.join(', ')],['Keep the numbers that are in both lists.',common.join(', ')]] as [string,string][];
   const start=`List the factors of ${a} in pairs, then do the same for ${b}.`,clue='A common factor divides both numbers exactly.';
   if(v===0)return m.choose({ask:`Which list shows all the common factors of ${a} and ${b}?`,answer:common.join(', '),clue,start,steps,
    slips:[{value:common.slice(1).join(', '),slip:'1 was left out',say:'1 is a factor of every number.'},{value:common.slice(0,-1).join(', '),slip:'the largest common factor was missed',say:`Check the larger factor pairs of ${a} and ${b}.`}]},
    [common.slice(1).join(', '),common.slice(0,-1).join(', '),[...common,lcm(a,b)].join(', ')]);
   if(v===1){
    const right=m.r.pick(common.filter(x=>x>1)),wrong=m.r.shuffle([...new Set([...fa,...fb,a+b,b-a,p*q,7,11])].filter(x=>x>1&&(a%x!==0||b%x!==0))).slice(0,3);
    return m.choose({ask:`Which of these is a common factor of ${a} and ${b}?`,answer:right,clue,start:'Try each choice. Divide both numbers by it.',
     steps:[['Divide both numbers by the choice that works.',`${a} ÷ ${right} = ${a/right} and ${b} ÷ ${right} = ${b/right}`],['Both divisions have no remainder, so this is a common factor.',`${right}`]],
     slips:wrong.map(w=>({value:w,slip:'a factor of only one number, or of neither',say:`Divide both ${a} and ${b} by ${w}. One of them leaves a remainder.`}))},wrong);
   }
   const sum=common.reduce((x,y)=>x+y,0);
   return m.ask({ask:`Find the sum of all the common factors of ${a} and ${b}.`,answer:sum,clue,start,steps:[...steps,['Add the common factors.',`${common.join(' + ')} = ${sum}`]],
    slips:[{value:sum-1,slip:'1 was left out',say:'1 is a common factor too.'},{value:g,slip:'only the largest common factor was given',say:'Add every common factor, not just the largest.'}]});
  }},
 {id:'p6-alg-balance-left',family:'algebra:F017',from:[41914,25492],title:'What is left after spending',objective:'Write and use an expression for the amount left after some is taken away.',skillIds:['P6.S.ALG.02','P6.S.ALG.03'],
  make:m=>{
   const v=m.variant(4),[name]=people(m,1),letter=m.r.pick(['d','k','m','n','x','y']);
   if(v===0){
    const a=m.r.int(2,6),rest=m.r.int(2,8),total=2*a+rest,extra=m.r.int(3,12)*5;
    const ans=cash(lin(rest,letter,-extra));
    return m.choose({context:[`${name} had $${total}${letter}.`,`${name} bought a fan for $${a}${letter}.`,`${name} also bought an oven that cost $${extra} more than the fan.`],ask:`How much money did ${name} have left?`,answer:ans,
     clue:'Write the cost of each item, then take both away from the money at first.',start:`The oven cost $(${a}${letter} + ${extra}).`,
     steps:[['Write the cost of the oven.',cash(`${a}${letter} + ${extra}`)],['Add the two costs.',cash(`${2*a}${letter} + ${extra}`)],['Take the total cost from the money at first.',`${total}${letter} ${M} ${2*a}${letter} ${M} ${extra} = ${lin(rest,letter,-extra)}`],['Money left.',ans]],
     slips:[{value:cash(lin(rest,letter,extra)),slip:'the extra cost was added back',say:`The extra $${extra} was spent too. Take it away.`},{value:cash(lin(total-a,letter,-extra)),slip:'the fan was only counted once',say:`The oven price also includes $${a}${letter}.`}]},[cash(lin(rest,letter,extra)),cash(lin(total-a,letter,-extra)),cash(lin(total-a,letter,0))]);
   }
   if(v===1){
    const n=m.r.int(3,9),total=m.r.int(12,30)*10,ans=`(${lin(-n,letter,total)}) cm`;
    return m.choose({context:[`A ribbon is ${total} cm long.`,`${name} cuts off ${n} pieces. Each piece is ${letter} cm long.`],ask:'What length of ribbon is left?',answer:ans,
     clue:'Find the total length cut off first.',start:`${n} pieces of ${letter} cm make ${n}${letter} cm.`,
     steps:[['Find the length cut off.',`${n} × ${letter} = ${n}${letter}`],['Take it away from the whole ribbon.',`${total} ${M} ${n}${letter}`],['Length left.',ans]],
     slips:[{value:`(${lin(n,letter,-total)}) cm`,slip:'the subtraction was written backwards',say:'Start with the whole ribbon, then take away the pieces.'},{value:`${total-n}${letter} cm`,slip:'unlike terms were joined',say:`${total} and ${n}${letter} are not like terms. Keep them apart.`}]},
     [`(${lin(n,letter,-total)}) cm`,`${total-n}${letter} cm`,`(${total} ${M} ${letter} ${M} ${n}) cm`]);
   }
   if(v===2){
    const x=m.r.int(4,20),k=m.r.int(2,5),left=m.r.int(3,40),total=x*(k+1)+left;
    return m.ask({context:[`${name} had $${total}.`,`${name} bought a book for $${letter} and a bag for $${k}${letter}.`,`${name} had $${left} left.`],ask:`Find the value of ${letter}.`,answer:x,
     clue:'The money spent and the money left make the money at first.',start:`Find how much was spent. It equals ${letter} + ${k}${letter}.`,
     steps:[['Find the money spent.',`${total} ${M} ${left} = ${total-left}`],['The book and the bag together cost this much.',`${k+1}${letter} = ${total-left}`],['Divide to find the letter.',`${letter} = ${total-left} ÷ ${k+1} = ${x}`]],
     slips:[{value:(total-left)/k,slip:'the book was left out',say:`Add ${letter} and ${k}${letter} first. That makes ${k+1}${letter}.`},{value:total-left,slip:'the money spent was given',say:`That is ${k+1}${letter}. Divide to find ${letter}.`}]});
   }
   const [a,b]=two(m.r),p=m.r.int(3,7),extra=m.r.int(4,12)*5,x=m.r.int(6,15),spent=m.r.int(2,p-1),ans=(p-spent)*x+extra;
   return m.ask({context:[`${a} had $${p}${letter} and ${b} had $${extra}.`,`Together, they spent $${spent}${letter} on a present.`],ask:`If ${letter} = ${x}, how much money did they have left altogether?`,answer:ans,unit:'$',
    clue:'Put the two amounts together, then take away what was spent.',start:`At first they had $(${p}${letter} + ${extra}).`,
    steps:[['Write the money left.',`${p}${letter} + ${extra} ${M} ${spent}${letter} = ${lin(p-spent,letter,extra)}`],[`Put ${letter} = ${x} into the expression.`,`${p-spent} × ${x} + ${extra} = ${ans}`]],
    slips:[{value:p*x+extra,slip:'the spending was not taken away',say:'Take away the cost of the present.'},{value:(p-spent)*x,slip:`${b}'s money was left out`,say:`Add ${b}'s $${extra} too.`}]});
  }},
 {id:'p6-alg-common-multiples',family:'whole-numbers:F002',from:[2549,47575],title:'Common multiples with a condition',objective:'Use common multiples to find numbers that fit a condition.',skillIds:['P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3);
   for(;;m.tick()){
    const [a,b]=m.r.pick([[3,4],[4,6],[3,5],[6,8],[4,5],[6,9],[8,12],[2,7],[5,6],[4,7]]),l=lcm(a,b);
    if(v===0){
     const bound=l*m.r.int(2,4)+m.r.int(1,l-1),all=Array.from({length:Math.floor((bound-1)/l)},(_,i)=>(i+1)*l);
     return m.choose({ask:`Which list shows all the common multiples of ${a} and ${b} that are smaller than ${bound}?`,answer:all.join(', '),
      clue:'A common multiple is in the times tables of both numbers.',start:`Find the first number that is a multiple of both ${a} and ${b}.`,
      steps:[[`The smallest common multiple of ${a} and ${b} is ${l}.`],[`Count on in steps of ${l} while below ${bound}.`,all.join(', ')]],
      slips:[{value:all.slice(0,-1).join(', '),slip:'the last one was missed',say:`Keep counting until just before ${bound}.`},{value:[...all,all.length*l+l].join(', '),slip:'one was too large',say:`Every number must be smaller than ${bound}.`}]},
      [all.slice(0,-1).join(', '),[...all,all.length*l+l].join(', '),Array.from({length:all.length},(_,i)=>(i+1)*a).join(', ')]);
    }
    const c=m.r.pick([5,7,9,10,11].filter(c=>l%c!==0)),r=m.r.int(1,c-1),shortBy=c-r;
    let n=0,k=1;for(;k<=c;k++)if(k*l%c===r){n=k*l;break;}
    if(!n||k<2||n>400)continue;
    const thing=m.r.pick(['marbles','stickers','beads','cookies','shells']);
    const last=v===1?`When they are packed into bags of ${c}, there ${r===1?'is 1 left over':`are ${r} left over`}.`:`When they are packed into bags of ${c}, the last bag is short of ${count(shortBy,thing.slice(0,-1))}.`;
    return m.ask({context:[`Some ${thing} can be packed into bags of ${a} or bags of ${b} with none left over.`,last],ask:`What is the smallest possible number of ${thing}?`,answer:n,
     clue:'The number is a common multiple of the first two bag sizes. Test each one with the third size.',start:`List the common multiples of ${a} and ${b}, starting from ${l}.`,
     steps:[[`List the common multiples of ${a} and ${b}.`,Array.from({length:k},(_,i)=>(i+1)*l).join(', ')],[v===1?`Find the first one that leaves ${r} when divided by ${c}.`:`Find the first one that is ${shortBy} short of a multiple of ${c}.`,v===1?`${n} ÷ ${c} = ${Math.floor(n/c)} remainder ${r}`:`${n} + ${shortBy} = ${n+shortBy} and ${n+shortBy} ÷ ${c} = ${(n+shortBy)/c}`],['So the smallest number is this.',`${n}`]],
     slips:[{value:l,slip:'the last condition was not tested',say:`Also check what happens with bags of ${c}.`},{value:v===1?l+r:l*c,slip:'the numbers were combined without testing',say:'Test each common multiple in turn.'}]});
   }
  }},
 {id:'p6-alg-sum-difference',family:'whole-numbers:F005',from:[1382,2539],title:'Two amounts from their sum and difference',objective:'Work out two amounts from what they total and how they differ.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r);
   if(v===0){
    if(m.r.int(0,1)){
     const small=m.r.int(20,80)*5+m.r.int(0,4),sum=999+small,base=m.r.int(150,600),known=base+(3-(sum+base)%3)%3,avg=(sum+known)/3,ans=999-small;
     return m.ask({context:[`The average of three 3-digit numbers is ${avg}.`,`One of the numbers is ${known}.`],ask:'What is the largest possible difference between the other two numbers?',answer:ans,
      clue:'To make the difference large, make one number as large as it can be.',start:'Find the sum of the other two numbers first.',
      steps:[['Find the sum of all three numbers.',`${avg} × 3 = ${avg*3}`],['Find the sum of the other two.',`${avg*3} ${M} ${known} = ${sum}`],['Make one of them the largest 3-digit number.',`${sum} ${M} 999 = ${small}`],['Find the difference.',`999 ${M} ${small} = ${ans}`]],
      slips:[{value:small,slip:'the smaller number was given',say:'That is the smaller number. Now find the difference.'},{value:sum,slip:'the sum of the two numbers was given',say:'Choose the two numbers, then subtract.'}]});
    }
    const s=m.r.int(220,900),ans=s-198;
    return m.ask({context:[`A 3-digit number and a 2-digit number have a sum of ${s}.`],ask:'What is the smallest possible difference between the two numbers?',answer:ans,
     clue:'To bring the numbers close, make the smaller one as large as it can be.',start:'Choose the largest 2-digit number.',
     steps:[['Use the largest 2-digit number.',`99`],['Find the 3-digit number.',`${s} ${M} 99 = ${s-99}`],['Find the difference.',`${s-99} ${M} 99 = ${ans}`]],
     slips:[{value:s-99,slip:'the larger number was given',say:'Take 99 away once more to find the difference.'},{value:s-20,slip:'the smallest 2-digit number was used',say:'Use the largest 2-digit number to make the gap small.'}]});
   }
   if(v===1){
    const alex=m.r.int(12,60)*.5,more=m.r.int(4,18)*.5,t=m.r.int(2,Math.floor(alex))*.5,after=alex+more+t,ans=2*alex+more,fmt=(x:number)=>x.toFixed(2);
    return m.ask({context:[`${a} had $${fmt(more)} more than ${b}.`,`After ${b} gave $${fmt(t)} to ${a}, ${a} had $${fmt(after)}.`],ask:'How much money did they have altogether?',answer:ans,unit:'$',
     clue:'Undo the gift to find what each had at first. A gift does not change the total.',start:`Find how much ${a} had before the gift.`,
     steps:[[`Find ${a}'s money at first.`,`${fmt(after)} ${M} ${fmt(t)} = ${fmt(after-t)}`],[`Find ${b}'s money at first.`,`${fmt(after-t)} ${M} ${fmt(more)} = ${fmt(alex)}`],['Add the two amounts.',`${fmt(after-t)} + ${fmt(alex)} = ${fmt(ans)}`]],
     slips:[{value:2*after-more,slip:'the gift was not undone',say:`Take the $${fmt(t)} back from ${a} first.`},{value:after-t,slip:`only ${a}'s money was given`,say:'Add the money of both children.'}]});
   }
   const thing=m.r.pick(['stamps','cards','stickers','beads']),small=m.r.int(20,90),gap=m.r.int(2,9)*4,big=small+gap;
   if(v===2){
    const t=m.r.int(3,Math.floor(gap/2)-1),total=big+small,finalGap=gap-2*t,less=(total-finalGap)/2,ans=less-t;
    return m.ask({context:[`${a} and ${b} had ${total} ${thing} altogether.`,`After ${a} gave ${t} ${thing} to ${b}, ${a} still had ${finalGap} more than ${b}.`],ask:`How many ${thing} did ${b} have at first?`,answer:ans,
     clue:'The total stays the same after the transfer.',start:`Find ${b}'s number after the transfer, using the total and the gap of ${finalGap}.`,
     steps:[['Take away the gap from the total.',`${total} ${M} ${finalGap} = ${total-finalGap}`],[`Halve it to find ${b}'s number after the transfer.`,`${total-finalGap} ÷ 2 = ${less}`],[`Take back the ${thing} ${b} received.`,`${less} ${M} ${t} = ${ans}`]],
     slips:[{value:less,slip:'the number after the transfer was given',say:`${b} had ${t} fewer at first.`},{value:less+t,slip:'the transfer was added instead',say:`${b} received ${thing}, so take them away to go back.`}]});
   }
   const k=m.r.int(3,15),total=big+small,newGap=gap+k;
   return m.pair({context:[`${a} and ${b} had ${total} ${thing} altogether.`,`Then ${a} got ${k} more ${thing}. After that, ${a} had ${newGap} more ${thing} than ${b}.`],ask:`How many ${thing} did each of them have at first?`,
    clue:'Work with the new total. Then sum and difference give each amount.',start:`The new total is ${total} + ${k}.`,
    steps:[['Find the new total.',`${total} + ${k} = ${total+k}`],[`Find ${b}'s number.`,`(${total+k} ${M} ${newGap}) ÷ 2 = ${small}`],[`Find ${a}'s number at first.`,`${total} ${M} ${small} = ${big}`]],
    slips:[]},[big,small],[`(a) ${a}`,`(b) ${b}`]);
  }},
 {id:'p6-alg-linked-ages',family:'algebra:F018',from:[81060,97845],title:'Ages at different times',objective:'Move ages forward or back in time and use how they are related.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r);
   if(v===0){
    const k=m.r.int(3,7),ago=m.r.int(2,9),fwd=m.r.int(0,1),ans=lin(k,'n',fwd?ago:-ago)+' years old';
    return m.choose({context:[`Mr Tan is ${k}n years old.`],ask:fwd?`How old will he be in ${ago} years’ time?`:`How old was he ${ago} years ago?`,answer:ans,
     clue:'Time changes an age by adding or taking away years.',start:fwd?'In the future he is older.':'In the past he was younger.',
     steps:[[fwd?`Add ${ago} to his age now.`:`Take ${ago} from his age now.`,lin(k,'n',fwd?ago:-ago)],['His age then.',ans]],
     slips:[{value:lin(k,'n',fwd?-ago:ago)+' years old',slip:'went the wrong way in time',say:fwd?'He gets older in the future, so add.':'He was younger in the past, so subtract.'}]},
     [lin(k,'n',fwd?-ago:ago)+' years old',`${fwd?k+ago:k-ago>0?k-ago:k+1}n years old`,(fwd?`${ago*k}n`:`${ago} ${M} ${k}n`)+' years old']);
   }
   if(v===1){
    const k=m.r.int(4,6),son=m.r.int(20-2*k,14),mei=son+2*k,dad=2*mei,c=dad-8*k,wait=18-son,ans=dad+wait;
    return m.ask({context:[`Mr Lim is (${lin(8,'k',c)}) years old now.`,'He is twice as old as his daughter Mei.','Mei’s brother is 2k years younger than Mei.'],ask:`If k = ${k}, how old will Mr Lim be when Mei’s brother is 18 years old?`,answer:ans,unit:'years old',
     clue:'Everyone grows older by the same number of years.',start:`Put k = ${k} into Mr Lim’s age first.`,
     steps:[['Find Mr Lim’s age now.',c?`8 × ${k} ${c<0?M:'+'} ${Math.abs(c)} = ${dad}`:`8 × ${k} = ${dad}`],['Find Mei’s age now.',`${dad} ÷ 2 = ${mei}`],['Find the brother’s age now.',`${mei} ${M} 2 × ${k} = ${son}`],['Find how many years until he is 18.',`18 ${M} ${son} = ${wait}`],['Add these years to Mr Lim’s age.',`${dad} + ${wait} = ${ans}`]],
     slips:[{value:dad+18-(mei-k),slip:'only k was taken away for the brother',say:'He is 2k years younger, which is 2 × k.'},{value:dad+18,slip:'the brother’s age now was not used',say:'Find how many years pass before he is 18.'}]});
   }
   if(v===2){
    const f=m.r.int(2,4),years=m.r.int(3,8),son=m.r.int(6,12),later=f*(son+years),dad=later-years;
    if(dad-son<20||dad>60)return PATTERNS[6].make({...m,variant:()=>0});
    return m.ask({context:[`${a} is ${son} years old now.`,`In ${years} years’ time, ${a}’s father will be ${f} times as old as ${a}.`],ask:`How old is ${a}’s father now?`,answer:dad,unit:'years old',
     clue:'Find both ages in the future first. Then come back to the present.',start:`Find ${a}’s age in ${years} years’ time.`,
     steps:[[`Find ${a}’s age then.`,`${son} + ${years} = ${son+years}`],['Find the father’s age then.',`${f} × ${son+years} = ${later}`],['Go back to now.',`${later} ${M} ${years} = ${dad}`]],
     slips:[{value:later,slip:'the future age was given',say:`Take away ${years} years to get his age now.`},{value:f*son,slip:'used the ages now',say:`The “${f} times” happens in ${years} years’ time.`}]});
   }
   const n=m.r.int(8,12),f=3,extra=m.r.int(2,8),ago=m.r.int(3,6),mum=f*n+extra,ans=mum-ago;
   return m.ask({context:[`${b} is n years old.`,`${b}’s mother is ${extra} years older than ${f} times ${b}’s age.`],ask:`If n = ${n}, how old was the mother ${ago} years ago?`,answer:ans,unit:'years old',
    clue:'Find the age now, then take away the years that have passed.',start:`The mother is now (${f}n + ${extra}) years old.`,
    steps:[['Find the mother’s age now.',`${f} × ${n} + ${extra} = ${mum}`],[`Go back ${ago} years.`,`${mum} ${M} ${ago} = ${ans}`]],
    slips:[{value:mum,slip:'her age now was given',say:`The question asks for ${ago} years ago.`},{value:f*(n-ago)+extra,slip:`used ${b}’s past age in the rule`,say:'The rule links their ages now. Go back after finding her age now.'}]});
  }},
 {id:'p6-alg-mixed-purchase',family:'algebra:F006',from:[4980,26978],title:'Two prices that differ',objective:'Write both prices from one letter and use the total cost.',skillIds:['P6.S.ALG.02','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){
    const n=m.r.int(2,5),total=m.r.int(20,60),ans=`$((${total} ${M} b) ÷ ${n+1})`;
    return m.choose({context:[`A book costs $b more than a pen.`,`One book and ${n} pens cost $${total} altogether.`],ask:'What is the cost of one pen?',answer:ans,
     clue:'Write the book price as a pen price plus the extra.',start:`Think of the book as one pen and $b more.`,
     steps:[[`The total is the price of ${n+1} pens and the extra $b.`],['Take away the extra.',`$(${total} ${M} b)`],[`Share among ${n+1} pens.`,ans]],
     slips:[{value:`$((${total} ${M} b) ÷ ${n})`,slip:'the book’s pen-sized part was not counted',say:`The book also holds one pen price. That makes ${n+1}.`},{value:`$(${total} ${M} ${n}b)`,slip:'b was used as the price of a pen',say:'b is the extra cost of the book, not the price of a pen.'}]},
     [`$((${total} ${M} b) ÷ ${n})`,`$(${total} ${M} ${n}b)`,`$((${total} + b) ÷ ${n+1})`]);
   }
   const adults=m.r.int(2,5),kids=m.r.int(12,40),more=m.r.int(2,5),all=adults+kids,y=m.r.int(3,15),total=all*y+adults*more;
   const context=[`${adults} teachers took ${kids} pupils to a park.`,`A child ticket cost $y. An adult ticket cost $${more} more than a child ticket.`];
   if(v===0){
    const ans=cash(lin(all,'y',adults*more));
    return m.choose({context,ask:'What was the total cost of all the tickets?',answer:ans,clue:'Write the adult price using y, then multiply each price by the number of tickets.',start:`An adult ticket cost $(y + ${more}).`,
     steps:[['Find the cost for the pupils.',`$${kids}y`],['Find the cost for the teachers.',`${adults} × (y + ${more}) = ${adults}y + ${adults*more}`],['Add the two costs.',ans]],
     slips:[{value:cash(lin(all,'y',more)),slip:'the extra was added only once',say:`Each of the ${adults} teachers pays $${more} more.`},{value:cash(lin(all,'y',kids*more)),slip:'the extra was given to the pupils',say:'Only adult tickets cost more.'}]},
     [cash(lin(all,'y',more)),cash(lin(all,'y',kids*more)),cash(lin(all,'y',0))]);
   }
   return m.ask({context:[...context,`All the tickets cost $${total} altogether.`],ask:'What was the cost of one child ticket?',answer:y,unit:'$',
    clue:'Take away the extra paid for adults. Then every ticket has the same price.',start:`The teachers paid $${more} extra each.`,
    steps:[['Find the total extra for adults.',`${adults} × ${more} = ${adults*more}`],['Take it away from the total.',`${total} ${M} ${adults*more} = ${total-adults*more}`],[`Divide by the ${all} tickets.`,`${total-adults*more} ÷ ${all} = ${y}`]],
    slips:[{value:y+more,slip:'the adult price was given',say:'The question asks for the child ticket.'},{value:Math.round(total/all*100)/100,slip:'the extra was not removed first',say:'Take away the extra for the adults before dividing.'}]});
  }},
 {id:'p6-alg-inverse-rounding',family:'whole-numbers:F000',from:[41899],title:'Numbers that round to a value',objective:'Work backwards from a rounded number to the numbers that give it.',skillIds:['P4.S.WN.02'],
  make:m=>{
   const v=m.variant(2),unit=m.r.pick([10,100,1000]),half=unit/2,R=unit*m.r.int(12,unit===1000?98:990),name=num(unit);
   if(v===0){
    const right=R+m.r.int(-half,half-1),wrong=[R-half-m.r.int(1,half),R+half+m.r.int(0,half-1),R+unit+m.r.int(0,half-1),R-unit-m.r.int(1,half)];
    return m.choose({ask:`Which number becomes ${num(R)} when rounded to the nearest ${name}?`,answer:num(right),
     clue:'Look at the digit just after the place you round to. 5 or more rounds up.',start:`Round each choice to the nearest ${name}.`,
     steps:[['Find the range of numbers that round to it.',`${num(R-half)} to ${num(R+half-1)}`],['Only one choice is inside this range.',num(right)]],
     slips:wrong.map(w=>({value:num(w),slip:'rounds to a different value',say:`${num(w)} rounds to ${num(Math.floor((w+half)/unit)*unit)}. Try another.`}))},m.r.shuffle(wrong).slice(0,3).map(num));
   }
   const big=m.r.int(0,1),ans=big?R+half-1:R-half;
   return m.ask({ask:`A whole number is ${num(R)} when rounded to the nearest ${name}. What is the ${big?'greatest':'smallest'} number it can be?`,answer:ans,
    clue:'Numbers within half a unit on either side round to the same value.',start:`Half of ${name} is ${num(half)}.`,
    steps:[[big?'Go up to just before the halfway point.':'Go down to the halfway point, which rounds up.',big?`${num(R)} + ${num(half)} ${M} 1 = ${num(ans)}`:`${num(R)} ${M} ${num(half)} = ${num(ans)}`],['Check that it rounds back.',`${num(ans)} rounds to ${num(R)}`]],
    slips:[{value:big?R+half:R-half+1,slip:'the halfway rule was mixed up',say:'A halfway number rounds up.'},{value:big?R+unit-1:R-unit,slip:'a whole unit was used',say:`Use only half of ${name}.`}]});
  }},
 {id:'p6-alg-repair-expression',family:'four-operations:F003',from:[73001],title:'Brackets and signs to make it true',objective:'Use the order of operations to complete a number statement.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const v=m.variant(2);
   const run=(n:number[],o:string[],from=-1,to=-1):number=>{const t:(number|string)[]=[];for(let i=0;i<n.length;i++){if(i===from)t.push('(');t.push(n[i]);if(i===to)t.push(')');if(i<o.length)t.push(o[i]);}return Function(`return ${t.join(' ').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')}`)() as number;};
   const write=(n:number[],o:string[],from=-1,to=-1)=>n.map((x,i)=>`${i===from?'(':''}${x}${i===to?')':''}${i<o.length?` ${o[i]} `:''}`).join('');
   for(;;m.tick()){
    if(v===0){
     const n=[m.r.int(2,30),m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],o=m.r.shuffle(['+',M,'×','÷']).slice(0,3),spots:[number,number][]=[[0,1],[1,2],[2,3],[0,2],[1,3]],vals=spots.map(([f,t])=>run(n,o,f,t)),plainValue=run(n,o);
     const good=spots.map((_,i)=>i).filter(i=>Number.isInteger(vals[i])&&vals[i]>0&&vals[i]!==plainValue&&vals.filter(x=>x===vals[i]).length===1);
     if(!good.length)continue;
     const i=m.r.pick(good),[f,t]=spots[i],target=vals[i],ans=write(n,o,f,t);
     return m.choose({ask:`Where should one pair of brackets go to make this statement true?`,show:`${write(n,o)} = ${target}`,answer:ans,
      clue:'Work out brackets first, then × and ÷, then + and −.',start:'Work out each choice carefully and compare it with the value on the right.',
      steps:[['Put the brackets here.',ans],['Work out the value using the order of operations.',`${ans} = ${target}`]],slips:[]},m.r.shuffle(spots.filter((_,j)=>j!==i)).slice(0,3).map(([x,y])=>write(n,o,x,y)));
    }
    const n=[m.r.int(12,40),m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],signs=['+',M,'×','÷'],all=signs.flatMap(a=>signs.flatMap(b=>signs.map(c=>[a,b,c]))).filter(o=>new Set(o).size===3),vals=all.map(o=>run(n,o));
    const good=all.map((_,i)=>i).filter(i=>Number.isInteger(vals[i])&&vals[i]>0&&vals.filter(x=>x===vals[i]).length===1&&(all[i].includes('×')||all[i].includes('÷')));
    if(!good.length)continue;
    const i=m.r.pick(good),o=all[i],ans=o.join(', ');
    return m.choose({ask:'Which three signs, in order, make this statement true?',show:`${n.join(' ☐ ')} = ${vals[i]}`,answer:ans,
     clue:'Do × and ÷ before + and −, from left to right.',start:'Put each set of signs into the boxes and work it out.',
     steps:[['Put these signs in the boxes.',ans],['Check the value.',`${write(n,o)} = ${vals[i]}`]],slips:[]},m.r.shuffle(all.filter((_,j)=>vals[j]!==vals[i])).slice(0,3).map(x=>x.join(', ')));
   }
  }},
 {id:'p6-alg-rectangle-perimeter',family:'algebra:F010',from:[28218],title:'Perimeter with letters',objective:'Form and use expressions for the perimeter of a rectangle.',skillIds:['P6.S.ALG.03','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const y=m.r.int(3,9),a=m.r.int(2,5),b=m.r.int(1,9),c=m.r.int(y+4,y+20),L=a*y+b,W=c-y,ans=2*(L+W);
    return m.ask({context:[`The length of a rectangle is (${a}y + ${b}) cm and its breadth is (${c} ${M} y) cm.`],ask:`Find its perimeter when y = ${y}.`,answer:ans,unit:'cm',
     picture:figure(`A rectangle with length (${a}y + ${b}) cm and breadth (${c} ${M} y) cm.`,[{k:'poly',p:rect(0,0,12,7)},{k:'side',a:[0,0],b:[12,0],t:`(${a}y + ${b}) cm`,flip:true},{k:'side',a:[12,0],b:[12,7],t:`(${c} ${M} y) cm`,flip:true}],'Not drawn to scale'),
     clue:'Put the value of the letter into each side first.',start:`Find the length: ${a} × ${y} + ${b}.`,
     steps:[['Find the length.',`${a} × ${y} + ${b} = ${L}`],['Find the breadth.',`${c} ${M} ${y} = ${W}`],['Add them and double.',`2 × (${L} + ${W}) = ${ans}`]],
     slips:[{value:L+W,slip:'only two sides were added',say:'A rectangle has four sides. Double your sum.'},{value:L*W,slip:'the area was found',say:'Perimeter is the distance around. Add the sides.'}]});
   }
   if(v===1){
    const k=m.r.int(3,15),a=m.r.int(1,4),len=a===1?'x':`${a}x`,ans=`(${2*a}x + ${2*k}) cm`;
    return m.choose({context:[`A rectangle is ${len} cm long and ${k} cm wide.`],ask:'What is its perimeter?',answer:ans,
     clue:'Add the length and the breadth, then double.',start:`Length and breadth together are (${len} + ${k}) cm.`,
     steps:[['Add the length and breadth.',`${len} + ${k}`],['Double the sum.',`2 × (${len} + ${k}) = ${2*a}x + ${2*k}`],['Perimeter.',ans]],
     slips:[{value:`(${len} + ${k}) cm`,slip:'only two sides were added',say:'There are two lengths and two breadths.'},{value:`(${2*a}x + ${k}) cm`,slip:'only the length was doubled',say:'Double the breadth too.'}]},[`(${len} + ${k}) cm`,`(${2*a}x + ${k}) cm`,`${a*k}x cm`]);
   }
   const W=m.r.int(4,30),d=m.r.int(2,18),P=2*(2*W+d);
   return m.ask({context:[`The length of a rectangle is ${d} cm more than its breadth.`,`Its perimeter is ${P} cm.`],ask:'What is its breadth?',answer:W,unit:'cm',
    clue:'Half the perimeter is one length and one breadth.',start:`Halve ${P} first.`,
    steps:[['Find one length plus one breadth.',`${P} ÷ 2 = ${P/2}`],['Take away the extra length.',`${P/2} ${M} ${d} = ${2*W}`],['This is two breadths.',`${2*W} ÷ 2 = ${W}`]],
    slips:[{value:W+d,slip:'the length was given',say:'The question asks for the breadth.'},{value:(P-d)/2,slip:'the perimeter was not halved first',say:'Halve the perimeter before taking away the extra.'}]});
  }},
 {id:'p6-alg-combined-ages',family:'algebra:F026',from:[40349],title:'Total of two ages at another time',objective:'Change two ages by the same number of years and add them.',skillIds:['P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r);
   if(v===0){
    const age=m.r.int(10,16),t=m.r.int(2,9),ans=lin(-1,'r',2*age+2*t)+' years';
    return m.choose({context:[`${a} is ${age} years old.`,`${a}’s cousin ${b} is r years younger.`],ask:`What will be the sum of their ages in ${t} years’ time?`,answer:ans,
     clue:'Both people grow older by the same number of years.',start:`${b} is now (${age} ${M} r) years old.`,
     steps:[[`Find ${a}’s age then.`,`${age} + ${t} = ${age+t}`],[`Find ${b}’s age then.`,`${age} ${M} r + ${t} = ${lin(-1,'r',age+t)}`],['Add the two ages.',`${age+t} + ${age+t} ${M} r = ${lin(-1,'r',2*age+2*t)}`],['Total.',ans]],
     slips:[{value:lin(-1,'r',2*age+t)+' years',slip:'the years were added only once',say:`Both of them grow ${t} years older.`},{value:lin(1,'r',2*age+2*t)+' years',slip:`${b} was taken as older`,say:`${b} is younger, so subtract r.`}]},
     [lin(-1,'r',2*age+t)+' years',lin(1,'r',2*age+2*t)+' years',lin(-1,'r',age+t)+' years']);
   }
   const age=m.r.int(7,12),f=m.r.int(3,4),k=m.r.int(2,5),dad=f*age,ans=dad+age-2*k;
   return m.ask({context:[`${a} is ${age} years old.`,`${a}’s father is ${f} times as old as ${a}.`],ask:`What was the sum of their ages ${k} years ago?`,answer:ans,unit:'years',
    clue:'Find both ages now. Each was younger by the same number of years.',start:`Find the father’s age: ${f} × ${age}.`,
    steps:[['Find the father’s age now.',`${f} × ${age} = ${dad}`],['Find the sum of their ages now.',`${dad} + ${age} = ${dad+age}`],[`Each person was ${k} years younger.`,`${dad+age} ${M} 2 × ${k} = ${ans}`]],
    slips:[{value:dad+age-k,slip:'the years were taken away only once',say:'Both ages go back. Take the years away twice.'},{value:dad+age,slip:'the sum now was given',say:`Go back ${k} years for both people.`}]});
  }},
 {id:'p6-alg-two-rates',family:'whole-numbers:F024',from:[54494,82263],title:'Two group sizes and a total',objective:'Suppose all are one kind, then use the difference to find the other kind.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1);
   if(v===1){
    const q=m.r.pick([20,25,30,40]),win=m.r.int(3,5),lose=m.r.int(1,2),wrong=m.r.int(2,Math.floor(q/3)),score=(q-wrong)*win-wrong*lose;
    return m.ask({context:[`A quiz has ${q} questions.`,`A correct answer gets ${count(win,'point')}. A wrong answer loses ${count(lose,'point')}.`,`${name} answered every question and scored ${score} points.`],ask:`How many answers did ${name} get wrong?`,answer:wrong,
     clue:'Suppose every answer is correct. Each wrong one changes the score by both amounts.',start:`Find the score if all ${q} answers were correct.`,
     steps:[['Find the score for all correct.',`${q} × ${win} = ${q*win}`],['Find how many points are missing.',`${q*win} ${M} ${score} = ${q*win-score}`],['Each wrong answer loses this many points in all.',`${win} + ${lose} = ${win+lose}`],['Divide.',`${q*win-score} ÷ ${win+lose} = ${wrong}`]],
     slips:[{value:q-wrong,slip:'the correct answers were counted',say:'The question asks for the wrong answers.'},{value:Math.round((q*win-score)/win*100)/100,slip:'the penalty was forgotten',say:`A wrong answer misses ${win} points and loses ${lose} more.`}]});
   }
   const small=m.r.pick([4,5,6]),big=small+m.r.int(2,4),n=m.r.int(12,45),s=m.r.int(3,n-3),total=s*small+(n-s)*big;
   const box=v===0?['tables','people','sit at',`Some tables seat ${small} people and the rest seat ${big} people.`,`${total} people fill all ${n} tables.`]:['boxes','sweets','hold',`Some boxes hold ${small} sweets and the rest hold ${big} sweets.`,`${total} sweets fill all ${n} boxes.`];
   const ans=v===0?s:s*small;
   return m.ask({context:[box[3],box[4]],ask:v===0?`How many tables seat ${small} people?`:`How many sweets are in the boxes that hold ${small} sweets?`,answer:ans,
    clue:'Suppose every group is the larger size. See how far the total is off.',start:`Find the total if all ${n} ${box[0]} were the larger size.`,
    steps:[['Suppose all are the larger size.',`${n} × ${big} = ${n*big}`],['Find the extra.',`${n*big} ${M} ${total} = ${n*big-total}`],['Each smaller group has this many fewer.',`${big} ${M} ${small} = ${big-small}`],['Find the number of smaller groups.',`${n*big-total} ÷ ${big-small} = ${s}`],...(v===0?[]:[['Find the sweets in these boxes.',`${s} × ${small} = ${ans}`] as [string,string]])],
    slips:[{value:v===0?n-s:(n-s)*big,slip:'the larger size was answered',say:`The question asks about the size ${small}.`},{value:v===0?n*big-total:s,slip:v===0?'the extra was not divided':'the number of boxes was given',say:v===0?'Divide the extra by the difference in size.':`Multiply the number of boxes by ${small}.`}]});
  }},
 {id:'p6-alg-unit-cost',family:'algebra:F023',from:[41932,65476],title:'Cost of many identical items',objective:'Use the price of one item to form and use a cost expression.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1),item=m.r.pick(['notebooks','files','folders','markers']),one=item.slice(0,-1);
   if(v===0){
    const k=m.r.int(2,6),n=m.r.int(3,6),d=m.r.int(2,9),ans=k*d;
    return m.ask({context:[`${n} identical ${item} cost $${n*k}d.`],ask:`If d = ${d}, how much does one ${one} cost?`,answer:ans,unit:'$',
     clue:'Divide the total cost by the number of items.',start:`Find the total cost when d = ${d}.`,
     steps:[['Find the total cost.',`${n*k} × ${d} = ${n*k*d}`],['Share it among the items.',`${n*k*d} ÷ ${n} = ${ans}`]],
     slips:[{value:n*k*d,slip:'the total cost was given',say:`Divide by ${n} to find the cost of one.`},{value:n*k*d*n,slip:'multiplied instead of divided',say:'One item costs less than all of them.'}]});
   }
   if(v===1){
    const k=m.r.int(2,6),n=m.r.int(3,4),g=n+m.r.int(2,5),s=m.r.int(2,9),ans=cash(lin(g*k,'d',-s));
    return m.choose({context:[`${n} identical ${item} cost $${n*k}d.`,`${name} wanted to buy ${g} of these ${item} but was short of $${s}.`],ask:`How much money did ${name} have?`,answer:ans,
     clue:'Find the cost of one, then the cost of all. Being short means having less.',start:`One ${one} costs $${n*k}d ÷ ${n}.`,
     steps:[['Find the cost of one.',`${n*k}d ÷ ${n} = ${k}d`],[`Find the cost of ${g}.`,`${g} × ${k}d = ${g*k}d`],['Take away the amount short.',ans]],
     slips:[{value:cash(lin(g*k,'d',s)),slip:'the shortage was added',say:'The money was less than the cost, so subtract.'},{value:cash(lin(g*n*k,'d',-s)),slip:'the price of the whole set was used for one',say:`Divide $${n*k}d by ${n} first.`}]},[cash(lin(g*k,'d',s)),cash(lin(g*n*k,'d',-s)),cash(lin(g,'d',-s))]);
   }
   const p=m.r.pick([40,60,70,80,90]),r=m.r.pick([20,30,50,60]),n=m.r.int(3,9),ans=cash(`${plain(p/100)}x + ${plain(n*r/100)}`);
   return m.choose({context:[`${name} bought x pens at ${p} cents each and ${n} rulers at ${r} cents each.`],ask:'What was the total cost, in dollars?',answer:ans,
    clue:'Find each cost in cents, then change cents to dollars.',start:`The pens cost ${p}x cents.`,
    steps:[['Find the total in cents.',`${p}x + ${n*r}`],['Divide each part by 100 to change to dollars.',ans]],
    slips:[{value:cash(`${p}x + ${n*r}`),slip:'the answer was left in cents',say:'100 cents make 1 dollar.'},{value:cash(`${plain(p/100)}x + ${n*r}`),slip:'only one part was changed',say:'Change both parts to dollars.'}]},[cash(`${p}x + ${n*r}`),cash(`${plain(p/100)}x + ${n*r}`),cash(`${plain((p+r*n)/100)}x`)]);
  }},
 {id:'p6-alg-weighted-totals',family:'algebra:F025',from:[43277,46596],title:'Compare two kinds with different values',objective:'Find two counts from a total and compare them.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [a,b]=two(m.r),q=m.r.pick([20,25,30]),win=m.r.int(3,5),lose=m.r.int(1,2),right=m.r.int(8,q-6),more=m.r.int(2,q-right-1),gain=more*(win+lose),ans=right+more;
    return m.ask({context:[`In a quiz of ${q} questions, a correct answer gets ${count(win,'point')} and a wrong answer loses ${count(lose,'point')}.`,`${a} and ${b} answered all the questions. ${a} got ${right} correct.`,`${b} scored ${gain} points more than ${a}.`],ask:`How many questions did ${b} get correct?`,answer:ans,
     clue:'Changing one wrong answer to a correct one raises the score by both amounts.',start:`Find how much one more correct answer is worth compared with a wrong one.`,
     steps:[['Find the gain for each extra correct answer.',`${win} + ${lose} = ${win+lose}`],[`Find how many more ${b} got correct.`,`${gain} ÷ ${win+lose} = ${more}`],[`Add this to ${a}’s number.`,`${right} + ${more} = ${ans}`]],
     slips:[{value:more,slip:'only the extra number was given',say:`Add it to ${a}’s ${right} correct answers.`},{value:right+Math.floor(gain/win),slip:'the lost points were forgotten',say:`Also count the ${count(lose,'point')} not lost.`}]});
   }
   const heads=m.r.int(15,60),cows=m.r.int(4,heads-4),ducks=heads-cows,legs=4*cows+2*ducks;
   if(cows===ducks||v===1&&Math.abs(4*cows-2*ducks)<6||v===2&&cows>ducks)return PATTERNS[14].make({...m,variant:()=>0});
   const context=[`A farm has only ducks and cows.`,`There are ${heads} animals with ${legs} legs altogether.`];
   const steps:[string,string][]=[['Suppose all the animals are ducks.',`${heads} × 2 = ${heads*2}`],['Find the number of cows.',`(${legs} ${M} ${heads*2}) ÷ 2 = ${cows}`],['Find the number of ducks.',`${heads} ${M} ${cows} = ${ducks}`]];
   const clue='Suppose every animal is a duck. Each cow adds 2 more legs.',start=`${heads} ducks would have ${heads*2} legs.`;
   if(v===1){const c=4*cows,d=2*ducks,ans=Math.abs(c-d),moreOf=c>d?'cows':'ducks',less=c>d?'ducks':'cows';
    return m.ask({context,ask:`How many more legs do the ${moreOf} have than the ${less}?`,answer:ans,clue,start,steps:[...steps,['Find the legs of each kind.',`${cows} × 4 = ${c} and ${ducks} × 2 = ${d}`],['Find the difference.',`${Math.max(c,d)} ${M} ${Math.min(c,d)} = ${ans}`]],
     slips:[{value:Math.abs(ducks-cows),slip:'the animals were compared, not the legs',say:'Find the number of legs for each kind first.'}]});}
   return m.ask({context,ask:'How many more ducks than cows are there?',answer:ducks-cows,clue,start,steps:[...steps,['Find the difference.',`${ducks} ${M} ${cows} = ${ducks-cows}`]],
    slips:[{value:ducks,slip:'the number of ducks was given',say:'Take away the number of cows.'},{value:cows,slip:'the number of cows was given',say:'Find the ducks too, then compare.'}]});
  }},
 {id:'p6-alg-grouped-quantity',family:'algebra:F013',from:[16791,86408],title:'Equal groups with a letter',objective:'Form an expression for equal groups with some added or removed.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1);
   if(v===0){
    const b=m.r.int(6,15),sold=m.r.int(2,b-2),y=m.r.int(4,12),ans=(b-sold)*y;
    return m.ask({context:[`A baker packed tarts into ${b} boxes. Each box held y tarts.`,`The baker sold ${sold} of the boxes.`],ask:`If y = ${y}, how many tarts were left unsold?`,answer:ans,
     clue:'Find the boxes left, then count the tarts in them.',start:`Find how many boxes were left.`,
     steps:[['Find the boxes left.',`${b} ${M} ${sold} = ${b-sold}`],[`Each box has ${y} tarts.`,`${b-sold} × ${y} = ${ans}`]],
     slips:[{value:b*y,slip:'the sold boxes were not removed',say:`Take away the ${sold} boxes sold.`},{value:b*y-sold,slip:'boxes were taken away as tarts',say:`${sold} is a number of boxes, not tarts.`}]});
   }
   const rows=m.r.int(4,12),k=m.r.int(2,9);
   if(v===1){
    const left=m.r.int(11,29),ans=`${rows*k}y + ${left}`;
    return m.choose({context:[`Cans were packed into ${rows} rows with ${k}y cans in each row.`,`After that, ${left} cans were still not packed.`],ask:'How many cans were there at first?',answer:ans,
     clue:'The cans at first are the packed cans and the cans left.',start:`The rows hold ${rows} × ${k}y cans.`,
     steps:[['Find the packed cans.',`${rows} × ${k}y = ${rows*k}y`],['Add the cans not packed.',ans]],
     slips:[{value:`${rows*k}y ${M} ${left}`,slip:'the cans left were taken away',say:'The cans left were part of the cans at first, so add them.'},{value:`${rows*k+left}y`,slip:'unlike terms were joined',say:`${left} has no y. Keep it apart.`}]},[`${rows*k}y ${M} ${left}`,`${rows*k+left}y`,`${rows+k}y + ${left}`]);
   }
   const c=m.r.int(3,8),rem=m.r.int(1,c-1),ans=`(${rows*k}p ${M} ${rem}) ÷ ${c}`;
   return m.choose({context:[`${name} had ${rows} packets of ${k}p stickers.`,`${name} kept ${count(rem,'sticker')} and shared the rest equally among ${c} friends.`],ask:'How many stickers did each friend get?',answer:ans,
    clue:'Find all the stickers, take away those kept, then share.',start:`${name} had ${rows} × ${k}p stickers.`,
    steps:[['Find the stickers at first.',`${rows} × ${k}p = ${rows*k}p`],['Take away the stickers kept.',`${rows*k}p ${M} ${rem}`],[`Share among ${c} friends.`,ans]],
    slips:[{value:`(${rows*k}p + ${rem}) ÷ ${c}`,slip:'the kept stickers were added',say:'Stickers kept are not shared, so take them away.'},{value:`${rows*k}p ${M} ${rem} ÷ ${c}`,slip:'the brackets were left out',say:'Take away first, then share the whole amount.'}]},[`(${rows*k}p + ${rem}) ÷ ${c}`,`${rows*k}p ${M} ${rem} ÷ ${c}`,`(${rows+k}p ${M} ${rem}) ÷ ${c}`]);
  }},
 {id:'p6-alg-shares-transfer',family:'algebra:F016',from:[25478,45838],title:'Sharing, then passing items on',objective:'Keep track of amounts as items are shared and passed between people.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(3),[a,b,c]=people(m,3);
   if(v===0){
    const x=m.r.int(3,12),s=m.r.int(x+8,60),t=m.r.int(x+8,60),first=m.r.int(8,40),end=first+2*x,thing=m.r.pick(['badges','cards','stamps']);
    return m.ask({context:[`${a} and ${b} each gave ${c} the same number of ${thing}.`],picture:table(`Number of ${thing}`,['Name','At first','In the end'],[[a,s,s-x],[b,t,t-x],[c,'?',end]]),ask:`How many ${thing} did ${c} have at first?`,answer:first,
     clue:'Find how many each giver gave away. Then undo the gifts.',start:`Compare ${a}’s numbers at first and in the end.`,
     steps:[['Find what each giver gave.',`${s} ${M} ${s-x} = ${x}`],[`${c} received two such gifts.`,`2 × ${x} = ${2*x}`],['Take the gifts away from the final number.',`${end} ${M} ${2*x} = ${first}`]],
     slips:[{value:end-x,slip:'only one gift was removed',say:'Two people gave the same number.'},{value:end+2*x,slip:'the gifts were added',say:`${c} had fewer before the gifts.`}]});
   }
   const k=m.r.int(5,12),eats=m.r.int(2,4),gave=m.r.int(2,6),ate=m.r.int(2,4),per=k;
   const context=[`Mrs Tan shared ${3*per}n cookies equally among ${a}, ${b} and ${c}.`,`${a} ate ${eats} cookies and gave the rest to ${c}.`,`${b} gave ${gave} cookies to ${c}.`];
   const share=`${3*per}n ÷ 3 = ${per}n`;
   if(v===1){
    const ans=lin(per,'n',gave-eats);
    if(gave===eats)return PATTERNS[16].make({...m,variant:()=>0});
    return m.choose({context,ask:`How many cookies did ${c} receive from ${a} and ${b}?`,answer:ans,clue:'Find one share, then follow each gift.',start:`Each child first got ${3*per}n ÷ 3 cookies.`,
     steps:[['Find one share.',share],[`Find what ${a} gave.`,`${per}n ${M} ${eats}`],[`Add ${b}’s gift.`,`${per}n ${M} ${eats} + ${gave} = ${ans}`],['Cookies received.',ans]],
     slips:[{value:lin(per,'n',eats+gave),slip:'the eaten cookies were added',say:`${a} ate ${eats} first, so ${a} gave fewer.`},{value:lin(2*per,'n',gave-eats),slip:`all of ${b}’s share was counted`,say:`${b} gave only ${gave} cookies.`}]},[lin(per,'n',eats+gave),lin(2*per,'n',gave-eats),lin(per,'n',-eats)]);
   }
   const n=m.r.int(2,6),have=per*n+(per*n-eats)+gave,ans=have-ate*n;
   return m.ask({context:[...context,`Then ${c} ate ${ate}n cookies.`],ask:`If n = ${n}, how many cookies did ${c} have left?`,answer:ans,
    clue:`Add ${c}’s own share and the gifts, then take away what was eaten.`,start:`Each child first got ${3*per}n ÷ 3 cookies.`,
    steps:[['Find one share.',`${share}, and ${per} × ${n} = ${per*n}`],[`Find what ${c} received.`,`${per*n} ${M} ${eats} + ${gave} = ${per*n-eats+gave}`],[`Add ${c}’s own share.`,`${per*n} + ${per*n-eats+gave} = ${have}`],['Take away the cookies eaten.',`${have} ${M} ${ate} × ${n} = ${ans}`]],
    slips:[{value:have,slip:'the eaten cookies were not removed',say:`Take away the ${ate}n cookies eaten.`},{value:ans-per*n,slip:`${c}’s own share was left out`,say:`${c} had a share too.`}]});
  }},
 {id:'p6-alg-overlapping-totals',family:'algebra:F024',from:[41938],title:'Amounts from pair and group totals',objective:'Find single amounts when only totals of groups are known.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b,c,d]=people(m,4);
   if(v===2){
    const x=[m.r.int(12,40),m.r.int(12,40),m.r.int(12,40),m.r.int(12,40)],S=x[0]+x[1]+x[2]+x[3],names=[a,b,c,d],t=(skip:number)=>S-x[skip],ans=x[0]+x[1];
    const rows=[3,2,1,0].map(skip=>[names.filter((_,i)=>i!==skip).join(', '),t(skip)]);
    return m.ask({picture:table('Total mass of each group of three children',['Children','Total mass (kg)'],rows),context:[`Four children stand on a weighing machine, three at a time.`],ask:`What is the total mass of ${a} and ${b}?`,answer:ans,unit:'kg',
     clue:'In the four totals, every child is counted three times.',start:'Add all four totals first.',
     steps:[['Add the four totals.',`${rows.map(r=>r[1]).join(' + ')} = ${3*S}`],['Each child was counted 3 times.',`${3*S} ÷ 3 = ${S}`],[`Find ${c}’s and ${d}’s masses.`,`${S} ${M} ${t(2)} = ${x[2]} and ${S} ${M} ${t(3)} = ${x[3]}`],['Take them away from the total of all four.',`${S} ${M} ${x[2]} ${M} ${x[3]} = ${ans}`]],
     slips:[{value:x[2]+x[3],slip:'the other two were added',say:`Take that away from the total of all four.`},{value:3*S-t(2)-t(3),slip:'the total was not divided by 3',say:'Each child is counted three times. Divide first.'}]});
   }
   let A=0,B=0,C=0;do{m.tick();A=m.r.int(10,45);B=m.r.int(10,45);C=m.r.int(10,45);}while(C<=A||A===B||B===C);
   const diff=C-A,context=[`${a} and ${b} spent $${A+B} altogether.`,`${a} and ${c} spent $${A+C} altogether.`,`${b} and ${c} spent $${diff} more than ${a} and ${b}.`],bc=B+C,sum=A+B+C;
   const steps:[string,string][]=[[`Find what ${b} and ${c} spent.`,`${A+B} + ${diff} = ${bc}`],['Add the three pair totals. Each person is counted twice.',`${A+B} + ${A+C} + ${bc} = ${2*sum}`],['Halve to find the total of all three.',`${2*sum} ÷ 2 = ${sum}`]];
   const clue='Find the third pair total. The three pair totals count everyone twice.',start=`Add $${diff} to the first total.`;
   if(v===0)return m.ask({context,ask:`How much did ${a} spend?`,answer:A,unit:'$',clue,start,steps:[...steps,[`Take away what ${b} and ${c} spent.`,`${sum} ${M} ${bc} = ${A}`]],
    slips:[{value:2*A,slip:'the result was not halved',say:'Halve it: the person was counted twice.'},{value:sum,slip:'the total of all three was given',say:`Take away the amount ${b} and ${c} spent.`}]});
   const win=[[a,A],[b,B],[c,C]].sort((x,y)=>(y[1] as number)-(x[1] as number));
   if(win[0][1]===win[1][1])return PATTERNS[17].make({...m,variant:()=>0});
   return m.choose({context,ask:'Who spent the most?',answer:win[0][0] as string,clue,start,
    steps:[...steps,['Take each pair total from the total of all three.',`${a}: ${A}, ${b}: ${B}, ${c}: ${C}`],['Compare.',`${win[0][0]} spent the most.`]],slips:[]},[win[1][0],win[2][0],'They spent the same']);
  }},
 {id:'p6-alg-sequence',family:'algebra:F030',from:[62325,72244],title:'Patterns that grow by the same amount',objective:'Follow a pattern that grows by equal steps, using letters.',skillIds:['P6.S.ALG.02','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1);
   if(v===0){
    const f=m.r.int(3,9),third=f+2,n=m.r.pick([4,6]),terms=Array.from({length:n},(_,i)=>f+i),total=terms.reduce((x,y)=>x+y,0),ans=`${total}k`;
    return m.choose({context:[`Each month, ${name} read k more books than in the month before.`,`${name} read ${third}k books in March.`],ask:`How many books did ${name} read from January to ${n===4?'April':'June'} altogether?`,answer:ans,
     clue:'Step back to January and on to the later months, one step of k at a time.',start:`In February, ${name} read ${third}k ${M} k books.`,
     steps:[['Find each month.',terms.map(t=>`${t}k`).join(', ')],['Add them.',`${terms.map(t=>`${t}k`).join(' + ')} = ${ans}`]],
     slips:[{value:`${third*n}k`,slip:'every month was taken as March',say:'The number of books changes each month.'},{value:`${total-f}k`,slip:'January was left out',say:'Start counting from January.'}]},[`${third*n}k`,`${total-f}k`,`${terms[n-1]}k`]);
   }
   const first=m.r.int(8,30);
   if(v===1){
    const k=m.r.int(1,5),day=m.r.int(4,8),ans=lin(day-1,'k',first+(day-1)*k);
    return m.choose({context:[`${name} sold ${first} pears on the first day.`,`Each day after that, ${name} sold (k + ${k}) more pears than the day before.`],ask:`How many pears did ${name} sell on day ${day}?`,answer:ans,
     clue:'Count the number of steps from the first day.',start:`From day 1 to day ${day} there are ${day-1} steps.`,
     steps:[['Find the number of steps.',`${day} ${M} 1 = ${day-1}`],['Add the steps to the first day.',`${first} + ${day-1} × (k + ${k}) = ${ans}`],['Pears sold.',ans]],
     slips:[{value:lin(day,'k',first+day*k),slip:'one step too many was added',say:`There are only ${day-1} steps after day 1.`},{value:lin(day-1,'k',first+k),slip:'only one part of the step was multiplied',say:`Multiply both k and ${k} by ${day-1}.`}]},[lin(day,'k',first+day*k),lin(day-1,'k',first+k),lin(1,'k',first+k)]);
   }
   const step=m.r.int(3,12),day=m.r.int(5,15),target=first+(day-1)*step;
   return m.ask({context:[`${name} saved $${first} in week 1.`,`Each week after that, ${name} saved $${step} more than the week before.`],ask:`In which week did ${name} save $${target}?`,answer:day,
    clue:'Find how many steps lie between the first amount and this one.',start:`Find how much more $${target} is than $${first}.`,
    steps:[['Find the total increase.',`${target} ${M} ${first} = ${target-first}`],['Find the number of steps.',`${target-first} ÷ ${step} = ${day-1}`],['Add the first week.',`${day-1} + 1 = ${day}`]],
    slips:[{value:day-1,slip:'the first week was not counted',say:'The steps start after week 1. Add 1.'},{value:target-first,slip:'the increase was given',say:`Divide by $${step} to count the steps.`}]});
  }},
 {id:'p6-alg-digit-position',family:'whole-numbers:F003',from:[42958,96808],title:'Where a digit sits and what it is worth',objective:'Use the place of a digit to find its value.',skillIds:['P5.S.WN.01'],
  make:m=>{
   const v=m.variant(3),len=m.r.int(6,7);
   const make=()=>{const d=digits(m,len);if(!d[0])[d[0],d[1]]=[d[1],d[0]];return d;};
   const d=make(),n=Number(d.join(''));
   if(v===0){
    let i=m.r.int(0,len-1);if(!d[i])i=(i+1)%len;const place=len-1-i;
    return m.choose({ask:`In which place is the digit ${d[i]} in ${num(n)}?`,answer:PLACES[place],clue:'Count the places from the right, starting with ones.',start:'Name each place from the right until you reach the digit.',
     steps:[['Count from the right.',PLACES.slice(0,place+1).join(', ')],[`The digit ${d[i]} is in this place.`,PLACES[place]]],slips:[]},m.r.shuffle(PLACES.slice(0,len).filter(p=>p!==PLACES[place])).slice(0,3));
   }
   if(v===1){
    const digit=m.r.int(1,9),place=m.r.pick([3,4,5]),pool=[0,1,2,3,4,5,6,7,8,9].filter(x=>x!==digit);
    const build=(p:number)=>{const x=digits(m,6,pool);if(!x[0])[x[0],x[1]]=[x[1],x[0]];x[6-1-p]=digit;if(!x[0])x[0]=pool.find(q=>q&&!x.includes(q))!;return Number(x.join(''));};
    const right=build(place),picks=m.r.shuffle([0,1,2,3,4,5].filter(p=>p!==place)).slice(0,3).map(build);
    return m.choose({ask:`Which number has the digit ${digit} in the ${PLACES[place]} place?`,answer:num(right),clue:'Find the named place in each number.',start:`Count ${place+1} places from the right in each choice.`,
     steps:[[`Check the ${PLACES[place]} place in each number.`],['Only this number has the digit there.',num(right)]],slips:[]},picks.map(num));
   }
   let i=m.r.int(0,len-3);if(!d[i])i++;
   const place=len-1-i,N=Number(d.join('')),ans=10**place;
   return m.ask({context:[`Look at the number ${num(N)}.`],ask:`The value of the digit ${d[i]} is how many times ${d[i]}?`,answer:ans,
    clue:'The value of a digit is the digit times the value of its place.',start:`Find the place of the digit ${d[i]}.`,
    steps:[['Find the value of the digit.',`${num(d[i]*ans)}`],['Divide the value by the digit.',`${num(d[i]*ans)} ÷ ${d[i]} = ${num(ans)}`]],
    slips:[{value:d[i]*ans,slip:'the value of the digit was given',say:`Divide that value by ${d[i]}.`},{value:ans/10,slip:'the place was one off',say:'Count the places again from the ones.'}]});
  }},
 {id:'p6-alg-multiples-division',family:'whole-numbers:F009',from:[13276,36644],title:'Multiples and filling the next group',objective:'Use quotient and remainder to find a multiple or what is missing.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),[name]=people(m,1);
   if(v===0){
    const d=m.r.int(6,15),q=m.r.int(6,30),rem=m.r.int(1,d-1),bound=d*q+rem,ans=d*q;
    return m.ask({ask:`Find the largest multiple of ${d} that is smaller than ${bound}.`,answer:ans,clue:'Divide, then drop the remainder.',start:`Work out ${bound} ÷ ${d}.`,
     steps:[['Divide.',`${bound} ÷ ${d} = ${q} remainder ${rem}`],['Multiply back without the remainder.',`${q} × ${d} = ${ans}`]],
     slips:[{value:ans+d,slip:'the multiple was too large',say:`It must be smaller than ${bound}.`},{value:q,slip:'the quotient was given',say:`Multiply ${q} by ${d} to get the multiple.`}]});
   }
   const size=m.r.pick([100,150,250]),q=m.r.int(8,35),rem=m.r.int(2,size/10-1)*10,total=size*q+rem,ans=size-rem,thing=m.r.pick(['cookies','rice','flour','nuts']);
   return m.ask({context:[`${name} had ${num(total)} g of ${thing}.`,`${name} packed as many packets of ${size} g as possible.`],ask:`How many more grams of ${thing} does ${name} need to fill one more packet?`,answer:ans,unit:'g',
    clue:'Find what is left over after filling the packets.',start:`Divide ${num(total)} by ${size}.`,
    steps:[['Divide to find the leftover.',`${num(total)} ÷ ${size} = ${q} remainder ${rem}`],['Find how much more is needed.',`${size} ${M} ${rem} = ${ans}`]],
    slips:[{value:rem,slip:'the leftover was given',say:`Take the leftover from ${size} g.`},{value:q,slip:'the number of packets was given',say:'The question asks for grams needed.'}]});
  }},
];
export default define(6,PATTERNS);
