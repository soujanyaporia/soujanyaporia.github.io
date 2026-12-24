import {define,type Pattern} from './define';
import {gcd,num,two,NAMES,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const POS=['thousands','hundreds','tens','ones'];
const digitsOf=(n:number)=>String(n).split('').map(Number);
const evalExpr=(s:string)=>Number(new Function(`return (${s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')});`)());
const sumDigits=(n:number)=>digitsOf(n).reduce((a,b)=>a+b,0);

/** Clues about the digits of a four-digit number. */
type Rel={t:string;f:(d:number[])=>boolean};
const RELS:Rel[]=[];
for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
 RELS.push({t:`The ${POS[i]} digit is twice the ${POS[j]} digit.`,f:d=>d[i]===2*d[j]});
 for(const c of [1,2,3])RELS.push({t:`The ${POS[i]} digit is ${c} more than the ${POS[j]} digit.`,f:d=>d[i]===d[j]+c});
 for(let k=j+1;k<4;k++)if(k!==i)RELS.push({t:`The ${POS[i]} digit is the sum of the ${POS[j]} digit and the ${POS[k]} digit.`,f:d=>d[i]===d[j]+d[k]});
}

const PATTERNS:Pattern[]=[
 {id:'p5-digit-clues-sum',family:'whole-numbers:F034',from:[73546],title:'A four-digit number from clues about its digits and their sum',objective:'Use clues about how the digits relate, their sum and a size limit to find the one number that fits.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const found=m.until(()=>{
    const n=m.r.int(1000,7999),d=digitsOf(n);
    if(new Set(d).size<4)return null;
    const pool=m.r.shuffle(RELS.filter(r=>r.f(d))),pick=pool.slice(0,m.r.int(2,3));
    if(pick.length<2)return null;
    const bound=(d[0]+1+m.r.int(0,1))*1000,S=sumDigits(n);
    let hits=0;
    for(let x=1000;x<bound&&hits<2;x++){if((x%10)+(Math.floor(x/10)%10)+(Math.floor(x/100)%10)+Math.floor(x/1000)!==S)continue;const e=digitsOf(x);if(new Set(e).size===4&&pick.every(r=>r.f(e)))hits++;}
    return hits===1&&bound<=9000?{n,pick,bound,S}:null;
   },x=>x!==null);
   const {n,pick,bound,S}=found!;
   return m.ask({context:[`Mei is thinking of a four-digit number smaller than ${num(bound)}.`,...pick.map(r=>r.t),`No digit is used twice. The sum of the four digits is ${S}.`],ask:'What number is Mei thinking of?',answer:n,
    clue:'Each clue cuts down the choices. Use the clue about the digit sum together with the clues about how the digits relate.',
    start:`The thousands digit must make the number smaller than ${num(bound)}. Try each possible thousands digit and see what the other clues leave.`,
    steps:[[`The number is smaller than ${num(bound)}, so the thousands digit is limited.`],['Use the relating clues to link the digits to each other.'],[`List the digit choices whose sum is ${S} and check that no digit repeats.`,`${digitsOf(n).join(' + ')} = ${S}`],['Write the digits in order.',`${n}`]],
    slips:[say(Number(digitsOf(n).reverse().join('')),'the digits were written in the wrong places','Check each digit clue again. Which place does each digit belong to?')]});
  }},
 {id:'p5-digit-count-numbers',family:'whole-numbers:F034',from:[73546],title:'How many four-digit numbers fit the digit clues?',objective:'Fix two digits, use the digit sum and the different-digits rule, and count the numbers that fit.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const f=m.until(()=>{
    const a=m.r.int(1,9),b=m.r.int(0,9),S=m.r.int(a+b+3,a+b+15);
    if(a===b)return null;
    const pairs:number[][]=[];
    for(let c=0;c<=9;c++)for(let e=0;e<=9;e++)if(c!==e&&c+e===S-a-b&&![a,b].includes(c)&&![a,b].includes(e))pairs.push([c,e]);
    return pairs.length>=2&&pairs.length<=6?{a,b,S,pairs}:null;
   },x=>x!==null);
   const {a,b,S,pairs}=f!;
   const rest=S-a-b;
   return m.ask({context:[`A four-digit number has ${a} in the thousands place and ${b} in the ones place. All four digits are different. The sum of the four digits is ${S}.`],ask:'How many such four-digit numbers are there?',answer:pairs.length,
    clue:'Only the hundreds digit and the tens digit are not known. Find which pairs of digits can fill them.',
    start:`The hundreds digit and the tens digit must add up to ${S} − ${a} − ${b}. Neither may be the same as another digit in the number.`,
    steps:[['Find what the hundreds and tens digits add up to.',`${S} − ${a} − ${b} = ${rest}`],['List the pairs of different digits with that sum. Leave out pairs that use a digit already in the number.',pairs.map(p=>`${p[0]}${p[1]}`).join(', ')],['Count the pairs. Each pair makes one number.',`${pairs.length}`]],
    slips:[say(pairs.length/2,'two pairs with the same digits were counted as one','The hundreds digit and the tens digit can swap places, and swapping makes a different number. Count both.')]});
  }},
 {id:'p5-hall-people-equal',family:'whole-numbers:F026',from:[39996],title:'How many must join so that two places have the same number',objective:'Take away the people who left one place, then compare it with the other place to find how many must join.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const [x,y]=m.r.pick([['Hall A','Hall B'],['the library','the canteen'],['Room 1','Room 2'],['the school field','the school hall']]);
   const b=m.r.int(60,400),l=m.r.int(15,80),gain=m.r.int(10,90),a=b+l+gain;
   return m.ask({context:[`There were ${a} people in ${x} and ${b} people in ${y}. Then ${l} people left ${x}. Some more people then went into ${y}. In the end, there were as many people in ${y} as in ${x}.`],ask:`How many people went into ${y}?`,answer:gain,unit:'people',
    clue:`First find how many people were in ${x} after some left. ${y} must end with the same number.`,start:`Take ${l} away from ${a} to see how many were in ${x} in the end.`,
    steps:[[`Find the number in ${x} in the end.`,`${a} − ${l} = ${a-l}`],[`${y} must also have ${a-l}. Find how many more it needs.`,`${a-l} − ${b} = ${gain}`]],
    slips:[say(a-b,'the people who left were ignored',`${x} had fewer people after ${l} left. Take that into account first.`),say(a-b+l,'the people who left were added','The people who left reduce the number in the first place. Subtract them.')]});
  }},
 {id:'p5-train-start-passengers',family:'whole-numbers:F026',from:[95837],title:'Passengers at the start from the stops that follow',objective:'Work backwards through the passengers who got on and off at each stop to find how many there were at the start.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const k=m.variant(2)+2,stops=['B','C','D','E'].slice(0,k);
   const data=m.until(()=>{
    const start=m.r.int(40,160);let cur=start;const lines:[number,number][]=[];
    for(let i=0;i<k;i++){const off=m.r.int(5,Math.min(40,cur-10)),on=m.r.int(5,40);if(off<=0)return null;cur=cur-off+on;lines.push([off,on]);}
    return cur>=10?{start,lines,last:cur}:null;
   },x=>x!==null);
   const {start,lines,last}=data!;
   const last_=String.fromCharCode(66+k);
   const text=lines.map((l,i)=>`At Station ${stops[i]}, ${l[0]} passengers got off and ${l[1]} passengers got on.`);
   const net=lines.reduce((s,l)=>s+l[0]-l[1],0);
   return m.ask({context:[`A train left Station A with some passengers.`,...text,`At Station ${last_}, all ${last} passengers left the train.`],ask:'How many passengers were on the train when it left Station A?',answer:start,unit:'passengers',
    clue:'Start from the end and undo each stop. Passengers who got off must be added back. Passengers who got on must be taken away.',
    start:`Before Station ${last_}, there were ${last} passengers. Undo the stops one at a time, starting with Station ${stops[k-1]}.`,
    steps:[['Find how many more passengers got off than got on in all the stops.',lines.map(l=>`${l[0]} − ${l[1]}`).join(' + ')+` = ${net}`],['Add this to the number at the end.',`${last} + ${net} = ${start}`]],
    slips:[say(last-net,'the changes were applied the wrong way round','Going backwards, passengers who got off must be added back and those who got on must be taken away.')]});
  }},
 {id:'p5-brackets-place',family:'four-operations:F019',from:[108811,110452],title:'Where do the brackets go to make it true?',objective:'Test where one pair of brackets changes the order of working so that a number sentence is correct.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const k=m.variant(2)+3;
   const d=m.until(()=>{
    const nums=Array.from({length:k+1},()=>m.r.int(2,12)),ops=Array.from({length:k},()=>m.r.pick(['+','−','×','+','−','×','÷']));
    const build=(i:number,j:number)=>nums.map((v,x)=>`${x===i&&j>=0?'(':''}${v}${x===j?')':''}${x<k?` ${ops[x]} `:''}`).join('');
    const plain=build(-1,-1),base=evalExpr(plain);
    const opts:{s:string;v:number}[]=[];
    for(let i=0;i<=k;i++)for(let j=i+1;j<=k;j++){if(i===0&&j===k)continue;const s=build(i,j),v=evalExpr(s);if(Number.isInteger(v)&&v>=0&&v!==base)opts.push({s,v});}
    const values=new Map<number,number>();opts.forEach(o=>values.set(o.v,(values.get(o.v)??0)+1));
    const good=opts.filter(o=>values.get(o.v)===1&&Number.isInteger(base));
    if(!Number.isInteger(base)||base<0||base>300||good.length===0||opts.length<3)return null;
    const small=good.filter(o=>o.v<=150);if(!small.length||base>150)return null;const right=m.r.pick(small);
    return {plain,right,wrong:m.r.shuffle(opts.filter(o=>o.v!==right.v)),base};
   },x=>x!==null);
   const {plain,right,wrong,base}=d!;
   const wrongs=wrong.filter((w,i,a)=>a.findIndex(z=>z.s===w.s)===i).slice(0,3);
   return m.choose({ask:'Which number sentence is correct when one pair of brackets is put in?',show:`${plain} = ${right.v}`,answer:`${right.s} = ${right.v}`,
    clue:'Work out the part in brackets first. Then do × and ÷ from left to right, and then + and − from left to right.',start:`Without brackets, the left side works out to ${base}, which is not ${right.v}. Try the choices one at a time.`,
    steps:[['Work out each choice using the order of operations.'],['Only one choice gives the right value.',`${right.s} = ${right.v}`]],
    slips:[]},wrongs.map(w=>`${w.s} = ${right.v}`));
  }},
 {id:'p5-equal-after-loss-gain',family:'whole-numbers:F025',from:[57486,107697],title:'Equal amounts after one has less and the other more',objective:'Adjust the total for what one child lost and the other gained, share it equally, and undo a change if the starting amount is asked.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[p,q]=two(m.r),item=m.r.pick(['beads','stickers','marbles','stamps']);
   const d=m.until(()=>{const s=m.r.int(60,300),x=m.r.int(8,60),y=m.r.int(8,60),j=s+x+y;return {s,x,y,j};},()=>true);
   const {s,x,y,j}=d,f=j-x,T=j+s;
   const ask=v===0?`How many ${item} did ${p} have in the end?`:v===1?`How many ${item} did ${p} have at first?`:`How many ${item} did ${q} have at first?`;
   const ans=v===0?f:v===1?j:s;
   return m.ask({context:[`${p} and ${q} had ${num(T)} ${item} altogether at first. ${p} lost ${x} ${item}. ${q} bought ${y} more ${item}. In the end, they had the same number of ${item}.`],ask:ask,answer:ans,unit:item,
    clue:'Lost items leave the total and bought items join it. Then the total is shared equally between the two.',start:`The total at the end is ${num(T)} − ${x} + ${y}.`,
    steps:[['Find the total in the end.',`${num(T)} − ${x} + ${y} = ${num(T-x+y)}`],['Share it equally. Each has this many in the end.',`${num(T-x+y)} ÷ 2 = ${num(f)}`],...(v===0?[]:v===1?[[`${p} lost ${x}, so add ${x} back to find the number at first.`,`${num(f)} + ${x} = ${num(j)}`]as [string,string]]:[[`${q} bought ${y}, so take ${y} away to find the number at first.`,`${num(f)} − ${y} = ${num(s)}`]as [string,string]])],
    slips:[say(f,'the equal share was given','That is the number each had in the end. Undo the change for the person asked about.'),say(T/2,'the total at first was halved','The total changed before they were equal. Take the loss away and add the gain first.')]});
  }},
 {id:'p5-even-factor-multiple',family:'whole-numbers:F012',from:[57480,100599],title:'A number between two limits that is a factor and a multiple',objective:'List the numbers in a range that are factors of one number and multiples of another, then apply any extra condition.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>{
    const F=m.r.pick([48,60,72,84,90,96,100,120,144,180]),M=m.r.pick([2,3,4,5,6,8,9,10,12]);
    if(F%M!==0)return null;
    const lo=m.r.int(1,30),hi=lo+m.r.int(10,50),even=v!==1&&m.r.int(0,1)===0;
    const c=[];for(let x=lo+1;x<hi;x++)if(F%x===0&&x%M===0&&(!even||x%2===0))c.push(x);
    return c.length===1?{F,M,lo,hi,even,n:c[0]}:null;
   },x=>x!==null);
   const {F,M,lo,hi,even,n}=d!,[who]=two(m.r),ask=v===2?'What is the sum of the digits of the number?':'What is the number?';
   const ans=v===2?sumDigits(n):n;
   return m.ask({context:[`${who} thinks of ${even?'an even':'a'} number between ${lo} and ${hi}. It is a factor of ${F} and a multiple of ${M}.`],ask,answer:ans,
    clue:`A number that is a multiple of ${M} must be in the ${M} times table. A factor of ${F} must divide ${F} exactly.`,start:`List the multiples of ${M} that are between ${lo} and ${hi}. Then test which of them divide ${F} exactly.`,
    steps:[[`List the multiples of ${M} between ${lo} and ${hi}.`],[`Keep the ones that are factors of ${F}${even?' and are even':''}.`,`${n}`],...(v===2?[[`Add the digits of ${n}.`,`${digitsOf(n).join(' + ')} = ${sumDigits(n)}`]as [string,string]]:[])],
    slips:v===2?[say(n,'the number was given','You found the number. The question asks for the sum of its digits.')]:[]});
  }},
 {id:'p5-reverse-three-transfers',family:'four-operations:F011',from:[52012],title:'Three people, a gift, half given on, a purchase, then equal',objective:'Find the equal amounts at the end, then undo the purchase and each transfer to find what a person had at first.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),ns=m.r.shuffle(NAMES).slice(0,3),[a,b,c]=ns;
   const d=m.until(()=>({f:m.r.int(10,60)*10,s:m.r.int(4,25)*10,e:m.r.int(5,40)*10}),x=>x.s*2<x.f&&2*x.f-x.s>0);
   const {f,s,e}=d,A=f+s,B=2*f-s,T=3*f+e;
   const ask=v===0?`How much money did ${b} have at first?`:`How much more money did ${b} have than ${a} at first?`;
   return m.ask({context:[`${a}, ${b} and ${c} had $${num(T)} altogether. ${a} gave $${s} to ${b}. ${b} then gave half of ${b}’s money to ${c}. ${c} then spent $${e}. In the end, each of them had the same amount of money.`],ask,answer:v===0?B:B-A,unit:'dollars',
    clue:`Take away what ${c} spent to find the total in the end. Then share it equally and undo each step, starting from the last.`,start:`The total in the end is $${num(T)} − $${e}. Divide it by 3 to find what each had.`,
    steps:[['Find the total in the end.',`${num(T)} − ${e} = ${num(T-e)}`],['Each person had an equal share in the end.',`${num(T-e)} ÷ 3 = ${num(f)}`],[`${b} gave half away and kept half, so ${b} had this much just before.`,`${num(f)} × 2 = ${num(2*f)}`],[`Before ${a}’s gift, ${b} had this much less.`,`${num(2*f)} − ${s} = ${num(B)}`],...(v===0?[]:[[`${a} had ${num(f)} left after giving ${s}, so ${a} had this much at first.`,`${num(f)} + ${s} = ${num(A)}`]as [string,string],[`Find the difference.`,`${num(B)} − ${num(A)} = ${num(B-A)}`]as [string,string]])],
    slips:[say(f,'the equal amount in the end was given','That is what each had in the end. Undo the gift and the sharing for the person asked about.'),say(B+s,'the gift was added instead of taken away',`${b} received the $${s}, so it must be taken away when going backwards.`)]});
  }},
 {id:'p5-surplus-shortage-pupils',family:'four-operations:F014',from:[73554,88087],title:'Left over one way and short the other way',objective:'Divide the leftover plus the shortage by the difference in the amounts given to find how many people there are.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r),item=m.r.pick(['stickers','sweets','pencils','erasers']);
   const d=m.until(()=>{const p=m.r.int(2,8),q=p+m.r.int(1,5),n=m.r.int(8,45),s=m.r.int(2,20),t=q*n-p*n-s;return {p,q,n,s,t};},x=>x.t>=2&&x.t<=30);
   const {p,q,n,s,t}=d,total=p*n+s;
   if(v===2){
    const it2=item==='sweets'?'chocolates':'cards';
    return m.ask({context:[`${who} bought the same number of ${item} and ${it2}. ${who} gave ${p} ${item} to each pupil and had ${s} ${item} left. ${who} then tried to give ${q} ${it2} to each pupil but was short of ${t} ${it2}.`],ask:`How many ${item} and ${it2} did ${who} have altogether?`,answer:2*total,unit:'items',
     clue:'The number of items of each kind is the same. Compare the two ways of giving to find how many pupils there are.',start:`The first way leaves ${s} over. The second way is short of ${t}. Find the total of ${s} and ${t}.`,
     steps:[['Find how many more are given to each pupil.',`${q} − ${p} = ${q-p}`],['Find how many pupils there are.',`(${s} + ${t}) ÷ ${q-p} = ${n}`],[`Find the number of ${item}.`,`${p} × ${n} + ${s} = ${total}`],['Find the number of both kinds together.',`${total} × 2 = ${2*total}`]],
     slips:[say(total,`only one kind was counted`,`The question asks about ${item} and ${it2} together.`)]});
   }
   return m.ask({context:[`${who} gave ${p} ${item} to each pupil and had ${s} ${item} left. ${who} then tried to give ${q} ${item} to each pupil but needed ${t} more ${item}.`],ask:v===0?'How many pupils are there?':`How many ${item} did ${who} have at first?`,answer:v===0?n:total,unit:v===0?'pupils':item,
    clue:'Giving each pupil a few more uses up the leftover and needs more besides. That total is shared by the extra given to each pupil.',start:`Add the leftover ${s} and the shortage ${t}. Then divide by how many more each pupil gets.`,
    steps:[['Find how many more each pupil gets in the second way.',`${q} − ${p} = ${q-p}`],['Find how many pupils there are.',`(${s} + ${t}) ÷ ${q-p} = ${n}`],...(v===0?[]:[[`Find the number of ${item} at first.`,`${p} × ${n} + ${s} = ${total}`]as [string,string]])],
    slips:[say(Math.floor((t-s)/(q-p)),'the shortage and the leftover were subtracted','The leftover and the shortage both count towards the gap. Add them.'),...(v===1?[say(n,'the number of pupils was given','That is the number of pupils. Use it to find the number of items.')]:[])]});
  }},
 {id:'p5-product-scaling',family:'four-operations:F003',from:[50487],title:'How a product changes when its factors change',objective:'Find the multiplier for each factor and combine them to get the new product or the missing number.',skillIds:['P5.S.WN.02','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),fmt=(x:number)=>String(Number(x.toFixed(6)));
   if(v===0){
    const a=m.r.int(12,48),b=m.r.int(11,59),k1=m.r.pick([10,100,0.1,0.01]),k2=m.r.pick([10,100,0.1,2,3,4,5]);
    const P=a*b,ans=P*k1*k2;
    return m.ask({context:[`${a} × ${b} = ${num(P)}`],ask:`Use this fact to find ${fmt(a*k1)} × ${fmt(b*k2)}.`,answer:Number(ans.toFixed(3)),
     clue:'Compare each new number with the one in the fact. Each change in a factor makes the same change in the product.',start:`${fmt(a*k1)} is ${fmt(k1)} times ${a}. ${fmt(b*k2)} is ${fmt(k2)} times ${b}.`,
     steps:[['Find how the first factor changed.',`${fmt(a*k1)} ÷ ${a} = ${fmt(k1)}`],['Find how the second factor changed.',`${fmt(b*k2)} ÷ ${b} = ${fmt(k2)}`],['Multiply the product by both changes.',`${num(P)} × ${fmt(k1)} × ${fmt(k2)} = ${fmt(Number(ans.toFixed(3)))}`]],
     slips:[say(Number((P*Math.max(k1,k2)).toFixed(3)),'only one factor was allowed for','Both factors changed. Make both changes to the product.')]});
   }
   if(v===1){
    const P=m.r.int(12,95)*m.r.pick([10,20,25,50]),k1=m.r.pick([2,3,4,5,10]),k2=m.r.pick([10,100,2,4,5]);
    const down=m.r.pick([true,false]);
    const q=down?`One number is multiplied by ${k1} and the other number is divided by ${k2}.`:`One number is multiplied by ${k1} and the other number is multiplied by ${k2}.`;
    const ans=down?P*k1/k2:P*k1*k2;
    if(!Number.isInteger(ans*1000))throw Error('decimals');
    return m.ask({context:[`The product of two numbers is ${num(P)}. ${q}`],ask:'What is the new product?',answer:Number(ans.toFixed(3)),
     clue:'When a factor is multiplied or divided, the product changes in the same way.',start:`Start with ${num(P)}. Make one change for each number.`,
     steps:[[`Multiply by ${k1} for the first number.`,`${num(P)} × ${k1} = ${num(P*k1)}`],[`${down?'Divide':'Multiply'} by ${k2} for the second number.`,`${num(P*k1)} ${down?'÷':'×'} ${k2} = ${fmtN(ans)}`]],
     slips:[say(Number((P*k1).toFixed(3)),'only one change was made','The second number changed too. Make that change as well.')]});
   }
   const a=m.r.int(12,48),b=m.r.int(11,59),k=m.r.pick([10,100,0.1,0.01,2,5]);
   const ans=b/k;
   return m.ask({context:[`${a} × ${b} = ${fmt(a*k)} × ☐`],ask:'What number goes in the box?',answer:Number(ans.toFixed(3)),
    clue:'The two sides are equal. The two factors change in opposite ways: when one is multiplied by a number, the other is divided by that number.',start:`Find how ${a} became ${fmt(a*k)}. Then do the opposite to ${b}.`,
    steps:[['Find how the first factor changed.',`${fmt(a*k)} ÷ ${a} = ${fmt(k)}`],['The other factor must change the opposite way.',`${b} ÷ ${fmt(k)} = ${fmtN(ans)}`]],
    slips:[say(Number((b*k).toFixed(3)),'the second factor was changed the same way','The other factor must change the opposite way: if one is multiplied, the other is divided, and if one is divided, the other is multiplied.')]});
  }},
 {id:'p5-ratio-transfer-then-buy',family:'whole-numbers:F024',from:[65657],title:'Many times as many, a transfer, then one buys some more',objective:'Use the final comparison to work backwards, undo a transfer and find how many more one child bought.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const [p,q]=two(m.r),k1=m.r.pick([2,3,4]),k2=m.r.pick([2,3]),word=(k:number)=>k===2?'twice':`${k} times`;
   const d=m.until(()=>{const s=m.r.int(20,90),g=m.r.int(8,50),b=m.r.int(5,40),after=k1*s-g+b,F=k2*after,x=F-s-g;return {s,g,b,after,F,x};},z=>z.after>0&&z.x>=5&&z.x<=200);
   const {s,g,b,after,F,x}=d;
   return m.ask({context:[`${p} had ${word(k1)} as many stickers as ${q} at first. ${p} gave ${g} stickers to ${q} and bought ${b} more stickers. ${q} then bought some stickers. After that, ${q} had ${word(k2)} as many stickers as ${p}. ${q} had ${num(F)} stickers in the end.`],ask:`How many stickers did ${q} buy?`,answer:x,unit:'stickers',
    clue:`Use ${q}’s total in the end to find ${p}’s total in the end. Then go back to the start to find how many ${q} had at first.`,start:`${p} had ${num(F)} ÷ ${k2} stickers in the end.`,
    steps:[[`Find ${p}’s stickers in the end.`,`${num(F)} ÷ ${k2} = ${num(after)}`],[`Undo the buying and the gift to find ${p}’s stickers at first.`,`${num(after)} − ${b} + ${g} = ${num(after-b+g)}`],[`${p} had ${k1} times as many as ${q}, so find ${q}’s stickers at first.`,`${num(after-b+g)} ÷ ${k1} = ${s}`],[`${q} had ${s} + ${g} after the gift. Find how many ${q} then bought.`,`${num(F)} − ${s} − ${g} = ${x}`]],
    slips:[say(F-s,'the gift was not allowed for',`${q} also received ${g} stickers from ${p}, so ${q} did not buy all of that.`)]});
  }},
 {id:'p5-count-a-digit',family:'whole-numbers:F037',from:[83093],title:'How many times does a digit appear?',objective:'Count how often one digit is written in a list of consecutive numbers by looking at each place.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const v=m.variant(2),dg=m.r.int(1,9);
   if(v===0){
    const a=m.r.int(10,90),b=a+m.r.int(25,130);let c=0;for(let x=a;x<=b;x++)c+=String(x).split(String(dg)).length-1;
    return m.ask({context:[`All the whole numbers from ${a} to ${b} are written down, including ${a} and ${b}.`],ask:`How many times is the digit ${dg} written?`,answer:c,
     clue:'Count the digit in the ones place, then in the tens place, and then in the hundreds place. Add the counts.',start:`Look at the ones digits first: ${dg} is in the ones place once in every ten numbers.`,
     steps:[['Count the numbers that have the digit in the ones place.'],['Count the numbers that have the digit in the tens place, then the hundreds place.'],['Add the counts.',`${c}`]],slips:[]});
   }
   const N=m.r.int(60,300);let c=0;for(let x=1;x<=N;x++)c+=String(x).split(String(dg)).length-1;
   return m.ask({context:[`The pages of a book are numbered 1, 2, 3, and so on up to ${N}.`],ask:`How many times is the digit ${dg} used to number the pages?`,answer:c,
    clue:'Look at each place separately: ones, tens and hundreds. Count how often the digit appears in each place.',start:'Take the numbers in groups: the one-digit numbers, then the two-digit numbers, then the rest.',
    steps:[['Count the digit in the ones place.'],['Count the digit in the tens place and the hundreds place.'],['Add the counts.',`${c}`]],slips:[]});
  }},
 {id:'p5-closest-pair-fixed-sum',family:'whole-numbers:F021',from:[11081],title:'Two numbers with a fixed sum: the least or greatest difference',objective:'Choose numbers with the right number of digits so that two numbers with a given sum are as close together or as far apart as possible.',skillIds:['P4.S.WN.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){const S=m.r.int(2100,3500),ans=S-1998;
    return m.ask({context:[`Two numbers add up to ${num(S)}. One of them is a 3-digit number and the other is a 4-digit number.`],ask:'What is the smallest possible difference between the two numbers?',answer:ans,
     clue:'The two numbers are closest when they are as near to each other as the digit rules allow. The 3-digit number cannot be more than 999.',start:`Use the largest 3-digit number, 999. The other number is ${num(S)} − 999.`,
     steps:[['Take the largest 3-digit number.','999'],['Find the 4-digit number.',`${num(S)} − 999 = ${num(S-999)}`],['Find the difference.',`${num(S-999)} − 999 = ${num(S-1998)}`]],slips:[]});}
   const S=m.r.int(250,950),big=v===0;
   const ans=big?S-20:S-198;
   return m.ask({context:[`Two numbers add up to ${S}. One of them is a 2-digit number and the other is a 3-digit number.`],ask:`What is the ${big?'greatest':'smallest'} possible difference between the two numbers?`,answer:ans,
    clue:big?'The numbers are furthest apart when the 2-digit number is as small as possible.':'The numbers are closest when the 2-digit number is as large as possible.',start:big?'Use the smallest 2-digit number, 10. Find the other number.':'Use the largest 2-digit number, 99. Find the other number.',
    steps:big?[['Take the smallest 2-digit number.','10'],['Find the 3-digit number.',`${S} − 10 = ${S-10}`],['Find the difference.',`${S-10} − 10 = ${S-20}`]]:[['Take the largest 2-digit number.','99'],['Find the 3-digit number.',`${S} − 99 = ${S-99}`],['Find the difference.',`${S-99} − 99 = ${S-198}`]],
    slips:[say(S-99,'the 3-digit number was given','That is the larger number. The question asks for the difference between the two numbers.')]});
  }},
 {id:'p5-packets-given-away',family:'whole-numbers:F016',from:[69396],title:'The most packets given away before sharing the rest',objective:'Find the fewest packets that could be kept so the pieces share out with the stated remainder, then subtract from the most there could have been.',skillIds:['P4.S.MD.03','P4.S.FACT.03'],
  make:m=>{
   const [who]=two(m.r),item=m.r.pick(['chocolates','biscuits','sweets']);
   const d=m.until(()=>{const per=m.r.int(11,25),n=m.r.int(20,45),r=m.r.int(2,9),B=m.r.int(12,20);let k=0;for(let x=1;x<B;x++)if((per*x)%n===r&&per*x>=n+r){k=x;break;}return {per,n,r,B,k};},x=>x.k>=3&&x.B-1-x.k>=2);
   const {per,n,r,B,k}=d,most=B-1;
   return m.ask({context:[`${who} had fewer than ${B} packets of ${item}. Each packet had ${per} ${item}. ${who} gave away some packets and then shared the ${item} that were left equally among ${n} pupils. Each pupil got at least 1. ${who} had ${r} ${item} left.`],ask:`What was the greatest number of packets that ${who} could have given away?`,answer:most-k,unit:'packets',
    clue:'To give away the most packets, start with the most packets there could have been and keep the fewest packets that still work.',start:`The most packets there could have been is ${B} − 1. Now find the fewest packets that leave ${r} after sharing among ${n}.`,
    steps:[['Find the most packets there could have been.',`${B} − 1 = ${most}`],[`Try the number of packets kept: 1, 2, 3, and so on. The ${item} kept must leave ${r} when divided by ${n}, with at least 1 for each pupil.`,`${per} × ${k} = ${per*k}, and ${per*k} ÷ ${n} leaves ${r}`],['Subtract the packets kept from the most there could have been.',`${most} − ${k} = ${most-k}`]],
    slips:[say(k,'the packets kept were given','That is the number kept. Find how many were given away.'),say(most,'no packets were kept','Some packets must be kept to share among the pupils.')]});
  }},
 {id:'p5-bags-two-sizes',family:'four-operations:F006',from:[25917],title:'Boxes of two sizes: how many of the bigger size',objective:'Assume every box is the smaller size, then use the extra items to find how many boxes are the larger size.',skillIds:['P4.S.MD.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),[who]=two(m.r),item=m.r.pick(['marbles','buttons','beads','stickers']),cont=m.r.pick(['bags','boxes','packets']);
   const g=m.r.pick([20,25,40,50]);
   const d=m.until(()=>{const s=m.r.int(3,7),l=s+m.r.int(2,4),N=m.r.int(20,60),x=m.r.int(4,N-4),M=s*N+(l-s)*x;return {s,l,N,x,M};},z=>v===0||Number.isInteger(z.M*100/(100-g)));
   const {s,l,N,x,M}=d;
   if(v===0)return m.ask({context:[`${who} packed ${num(M)} ${item} into ${N} ${cont}. Each of the ${cont} had either ${s} or ${l} ${item}.`],ask:`How many ${cont} had ${l} ${item}?`,answer:x,unit:cont,
    clue:`Imagine every one of the ${cont} has only ${s} ${item}. Compare that total with the real total.`,start:`If all ${N} ${cont} had ${s} ${item}, there would be ${N} × ${s} ${item}.`,
    steps:[[`Find the total if every one had ${s}.`,`${N} × ${s} = ${s*N}`],[`Find how many ${item} are extra.`,`${num(M)} − ${s*N} = ${num(M-s*N)}`],[`Each bigger one has ${l-s} more. Find how many are bigger.`,`${num(M-s*N)} ÷ ${l-s} = ${x}`]],
    slips:[say(N-x,`the number with ${s} was given`,`That is the number of smaller ones. The question asks about ${l} ${item}.`)]});
   const M0=M*100/(100-g);
   return m.pair({context:[`${who} had ${num(M0)} ${item}. ${who} gave away ${g}% of them and packed the rest into ${N} ${cont}. Each of the ${cont} had either ${s} or ${l} ${item}.`],ask:`(a) How many ${item} were packed? (b) How many ${cont} had ${l} ${item}?`,
    clue:`First find what is left after giving away ${g}%. Then imagine every ${cont.slice(0,-1)} has the smaller number.`,start:`${g}% were given away, so ${100-g}% were left.`,
    steps:[[`Find the ${item} that were packed.`,`${num(M0)} × ${100-g}% = ${num(M)}`],[`If all ${N} ${cont} had ${s}, there would be this many.`,`${N} × ${s} = ${s*N}`],[`Find the extra ${item} and divide by the difference.`,`(${num(M)} − ${s*N}) ÷ ${l-s} = ${x}`]]},[M,x],[`(a) ${item} packed`,`(b) ${cont} with ${l}`]);
  }},
 {id:'p5-common-factors-sum',family:'whole-numbers:F012',from:[104844],title:'The sum of the common factors of two numbers',objective:'List the factors of two numbers, find those they share, and add them.',skillIds:['P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(2);
   const d=m.until(()=>{const g=m.r.pick([12,18,20,24,28,30,36,40,42,45]),a=g*m.r.int(1,4),b=g*m.r.int(1,5);return a!==b&&gcd(a/g,b/g)===1?{a,b,g}:null;},x=>x!==null);
   const {a,b,g}=d!,all:number[]=[];
   for(let x=1;x<=g;x++)if(g%x===0)all.push(x);
   const use=v===0?all:all.filter(x=>x%2===1);
   if(use.length<2)return m.ask({context:[`Look at the numbers ${a} and ${b}.`],ask:`What is the sum of the common factors of ${a} and ${b}?`,answer:all.reduce((p,c)=>p+c,0),
    clue:'A common factor divides both numbers exactly.',start:`List the factors of ${Math.min(a,b)}. Then keep those that also divide ${Math.max(a,b)}.`,steps:[['List the common factors.',all.join(', ')],['Add them.',`${all.join(' + ')} = ${all.reduce((p,c)=>p+c,0)}`]],slips:[]});
   return m.ask({context:[`Look at the numbers ${a} and ${b}.`],ask:v===0?`What is the sum of the common factors of ${a} and ${b}?`:`What is the sum of the odd common factors of ${a} and ${b}?`,answer:use.reduce((p,c)=>p+c,0),
    clue:'A common factor divides both numbers exactly. Find all of them before you add.',start:`List the factors of ${Math.min(a,b)}. Then keep those that also divide ${Math.max(a,b)}.`,
    steps:[['List the common factors.',all.join(', ')],...(v===1?[['Keep the odd ones.',use.join(', ')]as [string,string]]:[]),['Add them.',`${use.join(' + ')} = ${use.reduce((p,c)=>p+c,0)}`]],
    slips:[say(g,'only the greatest common factor was given','Add all the common factors, not only the greatest one.'),...(v===1?[say(all.reduce((p,c)=>p+c,0),'the even factors were included','Only odd common factors are asked for.')]:[])]});
  }},
];
function fmtN(x:number){return String(Number(x.toFixed(6)));}
export default define(5,PATTERNS);
