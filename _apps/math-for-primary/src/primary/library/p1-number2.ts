import {define,type Pattern} from './define';
import {figure,type FigureItem,type Pt} from './figure';
import {NAMES,two} from '../core/kit';

/** Primary 1 question types, third set: comparing values, ordinal positions, shared sums and equal sharing. */
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const LETTERS=['A','B','C','D'];
const ONES=['','one','two','three','four','five','six','seven','eight','nine'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const words=(n:number)=>`${TENS[Math.floor(n/10)]}-${ONES[n%10]}`;

const PATTERNS:Pattern[]=[
 {id:'p1-odd-comparison',family:'four-operations:F035',from:[24906],title:'Which “more than” or “less than” gives a different answer?',objective:'Work out several “more than” and “less than” phrases and find the one whose answer is different from the rest.',skillIds:['P1.S.AS.05','P1.S.AS.02','P1.S.WN.04'],
  make:m=>{
   const t=m.r.int(20,70),odd=t+m.r.pick([-3,-2,-1,1,2,3]),bad=m.r.int(0,3);
   const phrase=(v:number)=>{const d=m.r.pick([1,2,3,4,5,10]),more=m.r.pick([true,false]);return {text:`${d} ${more?'more':'less'} than ${more?v-d:v+d}`,d};};
   const lines=m.until(()=>LETTERS.map((_,i)=>phrase(i===bad?odd:t)),ls=>new Set(ls.map(l=>l.text)).size===4&&ls.every(l=>l.d>0)).map(l=>l.text);
   const vals=lines.map((_,i)=>i===bad?odd:t);
   return m.choose({ask:'One box has an answer that is different from the other three. Which box is it?',answer:LETTERS[bad],
    context:lines.map((l,i)=>`Box ${LETTERS[i]}: ${l}`),
    clue:'“More than” means add. “Less than” means take away. Work out the answer in every box.',start:`Start with Box A. Is it adding or taking away? Work out its answer.`,
    steps:[['Work out the answer in each box.'],...lines.map((l,i):[string,string?]=>[`Box ${LETTERS[i]}: ${l} gives ${vals[i]}.`]),[`Three boxes give ${t}. Box ${LETTERS[bad]} gives ${odd}.`]]},LETTERS);
  }},
 {id:'p1-ordinal-sum',family:'whole-numbers:F030',from:[23925],title:'Add the numbers at two places in a row',objective:'Count places from the left or the right end of a row of numbers, read the numbers there and add them.',skillIds:['P1.S.WN.06','P1.S.AS.05'],
  make:m=>{
   const n=m.r.int(6,8),v=m.variant(3);
   const [a,b]=m.until(()=>[m.r.int(1,5),m.r.int(1,5)],([a,b])=>v===0?(a-1)!==(n-b):a!==b);
   const vals=m.r.shuffle(Array.from({length:30},(_,i)=>i+1)).slice(0,n);
   const side=(s:string,k:number)=>`the ${ORD[k-1]} number from the ${s}`;
   const [s1,s2]=v===0?['left','right']:v===1?['left','left']:['right','right'];
   const idx=(s:string,k:number)=>s==='left'?k-1:n-k;
   const x=vals[idx(s1,a)],y=vals[idx(s2,b)];
   return m.ask({ask:`Add ${side(s1,a)} and ${side(s2,b)}.`,answer:x+y,
    context:['Look at the row of numbers. The row goes from left to right.'],picture:{type:'pattern',items:vals.map(String)},
    clue:`Count places from the end the question says. Count each number once, starting from 1 at that end.`,start:`Find ${side(s1,a)}. Start counting at the ${s1} end.`,
    steps:[[`Find ${side(s1,a)}.`,`It is ${x}.`],[`Find ${side(s2,b)}.`,`It is ${y}.`],['Add the two numbers.',`${x} + ${y} = ${x+y}`]],
    slips:[{value:vals[idx(s1,a)===idx('left',a)?idx('right',a):idx('left',a)]+y,slip:`the ${side(s1,a)} was counted from the wrong end`,say:`Check which end the question says. Count from the ${s1} end.`}]});
  }},
 {id:'p1-parts-of-object',family:'four-operations:F036',from:[26147],title:'How many parts does one thing have?',objective:'Use what you know about one familiar object to say how many of a part it has, and then find the parts in a few of them.',skillIds:['P1.S.MD.01','P1.S.AS.07'],
  make:m=>{
   const f=m.r.pick([{o:'cat',p:'legs',n:4},{o:'bicycle',p:'wheels',n:2},{o:'hand',p:'fingers',n:5},{o:'bird',p:'legs',n:2},{o:'tricycle',p:'wheels',n:3},{o:'square',p:'sides',n:4},{o:'triangle',p:'sides',n:3},{o:'car',p:'wheels',n:4}]);
   const plural=f.o==='bicycle'?'bicycles':`${f.o}s`;
   if(m.variant(2)===0)return m.ask({ask:`How many ${f.p} does one ${f.o} have?`,answer:f.n,unit:f.p,
    clue:`Think of one ${f.o}. Count its ${f.p}.`,start:`Picture one ${f.o} and count its ${f.p} one by one.`,
    steps:[[`Count the ${f.p} on one ${f.o}.`],[`One ${f.o} has ${f.n} ${f.p}.`]]});
   const k=m.until(()=>m.r.int(2,8),k=>k*f.n<=30&&k*f.n>=6);
   return m.ask({ask:`How many ${f.p} are there altogether?`,answer:k*f.n,unit:f.p,context:[`There are ${k} ${plural}.`],
    clue:`Each ${f.o} has the same number of ${f.p}. Find how many ${f.p} one has, then count that many ${k} times.`,start:`One ${f.o} has ${f.n} ${f.p}. Count on in ${f.n}s, ${k} times.`,
    steps:[[`Find how many ${f.p} one ${f.o} has.`,`${f.n}`],[`Find ${k} groups of ${f.n}.`,`${Array(k).fill(f.n).join(' + ')} = ${k*f.n}`]],
    slips:[{value:k+f.n,slip:'the numbers were added once',say:`Each ${f.o} has ${f.n} ${f.p}. Add ${f.n} for every ${f.o}, ${k} times.`},{value:f.n,slip:`only one ${f.o} was counted`,say:`That is for one ${f.o}. There are ${k}.`}]});
  }},
 {id:'p1-sum-extremes',family:'whole-numbers:F021',from:[36735],title:'Add the biggest or smallest numbers',objective:'Put numbers in order of size, pick the biggest or the smallest ones and add them.',skillIds:['P1.S.WN.04','P1.S.AS.05'],
  make:m=>{
   const n=m.r.int(5,6),k=m.r.int(2,3),big=m.variant(2)===0;
   const vals=m.r.shuffle(Array.from({length:42},(_,i)=>i+3)).slice(0,n);
   const sorted=[...vals].sort((a,b)=>big?b-a:a-b),picked=sorted.slice(0,k),total=picked.reduce((s,x)=>s+x,0);
   const w=big?'biggest':'smallest';
   return m.ask({ask:`What is the sum of the ${k===2?'two':'three'} ${w} numbers?`,answer:total,
    context:['Look at the numbers in the cloud.'],picture:{type:'pattern',items:vals.map(String)},
    clue:`Find the ${w} numbers first. Then add only those numbers.`,start:`Look for the ${w} number. Then find the next one.`,
    steps:[[`Put the numbers in order, ${big?'biggest':'smallest'} first.`,sorted.join(', ')],[`Take the first ${k}.`,picked.join(', ')],['Add them.',`${picked.join(' + ')} = ${total}`]],
    slips:[{value:[...vals].sort((a,b)=>big?a-b:b-a).slice(0,k).reduce((s,x)=>s+x,0),slip:`the ${big?'smallest':'biggest'} numbers were added`,say:`The question asks for the ${w} numbers.`},{value:vals.reduce((s,x)=>s+x,0),slip:'all the numbers were added',say:`Add only the ${k} ${w} numbers.`}]});
  }},
 {id:'p1-greatest-digits',family:'whole-numbers:F020',from:[41154],title:'The greatest or smallest number with 1 or 2 digits',objective:'Use the idea of place value to name the greatest or smallest number with a given number of digits.',skillIds:['P1.S.WN.02','P1.S.WN.04'],
  make:m=>{
   const v=m.variant(5),D=m.r.pick([1,2,3,4,5,6,7,8,9,10,20,30,40]);
   type S=Parameters<typeof m.ask>[0];
   const one=(ask:string,a:number,clue:string,steps:[string,string?][],slips:S['slips'],start='Think about what each place can hold.'):S=>({ask,answer:a,clue,start,steps,slips});
   const spec:S=[
    m.r.pick([
     one('What is the greatest 2-digit number?',99,'Each digit can be at most 9. Put the biggest digit in both places.',[['Both the tens place and the ones place take the biggest digit, 9.'],['The greatest 2-digit number is 99.']],[{value:90,slip:'only the tens digit was a 9',say:'Make the ones digit as big as it can be too.'},{value:100,slip:'a 3-digit number was given',say:'100 has 3 digits. Stay with 2 digits.'}]),
     one('What is the smallest 2-digit number?',10,'The tens digit cannot be 0, or the number would have only one digit. Use the smallest tens digit that works.',[['The tens digit cannot be 0. The smallest tens digit is 1.'],['The ones digit can be 0.'],['The smallest 2-digit number is 10.']],[{value:11,slip:'the ones digit was 1',say:'The ones digit can be 0.'},{value:1,slip:'a 1-digit number was given',say:'1 has only one digit. A 2-digit number needs a tens digit.'}]),
     one('What is the greatest 1-digit number?',9,'A 1-digit number has only one place. Use the biggest digit.',[['A 1-digit number has one place.'],['The biggest digit is 9.']],[{value:10,slip:'a 2-digit number was given',say:'10 has 2 digits. Use only one digit.'}])]),
    one('What is the difference between the greatest 2-digit number and the smallest 2-digit number?',89,'Find both numbers. Then take the smaller away from the bigger.',[['The greatest 2-digit number is 99. The smallest is 10.'],['Find the difference.','99 − 10 = 89']],[{value:109,slip:'the two numbers were added',say:'The difference means take the smaller number away from the bigger one.'}]),
    one(`What number is ${D} more than the smallest 2-digit number?`,10+D,'Find the smallest 2-digit number first. Then count on.',[['The smallest 2-digit number is 10.'],[`Add ${D}.`,`10 + ${D} = ${10+D}`]],[{value:10,slip:'the smallest 2-digit number was given',say:'That is the smallest 2-digit number. Now add on.'},{value:D,slip:'the smallest 2-digit number was forgotten',say:'Start from the smallest 2-digit number, 10.'}],'Say the smallest 2-digit number, then count on.'),
    one(`What number is ${D} less than the greatest 2-digit number?`,99-D,'Find the greatest 2-digit number first. Then take away.',[['The greatest 2-digit number is 99.'],[`Take away ${D}.`,`99 − ${D} = ${99-D}`]],[{value:99,slip:'the greatest 2-digit number was given',say:'That is the greatest 2-digit number. Now take away.'}],'Say the greatest 2-digit number, then count back.'),
    m.r.pick([
     one('What number is 1 more than the greatest 2-digit number?',100,'Find the greatest 2-digit number first. Then count on 1.',[['The greatest 2-digit number is 99.'],['Count on 1 more.','99 + 1 = 100']],[{value:99,slip:'the greatest 2-digit number was given',say:'That is the greatest 2-digit number. The question asks for 1 more.'}],'Say the greatest 2-digit number, then count on 1.'),
     one('What number is 1 less than the smallest 2-digit number?',9,'Find the smallest 2-digit number first. Then count back 1.',[['The smallest 2-digit number is 10.'],['Count back 1.','10 − 1 = 9']],[{value:10,slip:'the smallest 2-digit number was given',say:'That is the smallest 2-digit number. The question asks for 1 less.'}],'Say the smallest 2-digit number, then count back 1.'),
     one('What is the smallest number that has 2 digits, both the same?',11,'The tens digit cannot be 0. Use the same digit in both places, as small as you can.',[['The tens digit cannot be 0. The smallest it can be is 1.'],['Use 1 in the ones place too.','11']],[{value:10,slip:'the two digits were different',say:'Both digits must be the same.'},{value:22,slip:'the digits were bigger than needed',say:'Try the smallest digit that works.'}])]),
   ][v];
   return m.ask(spec);
  }},
 {id:'p1-cross-circles',family:'four-operations:F040',from:[54975],title:'Make both lines add up to the same total',objective:'Use the total of a line of three circles to find the missing numbers, using the shared middle circle in both lines.',skillIds:['P1.S.AS.06','P1.S.AS.07','P1.S.AS.04'],
  make:m=>{
   const v=m.variant(2),c=m.r.int(2,6),P=m.r.int(8,15),S=c+P;
   const [top,bot,left,right]=m.until(()=>{const t=m.r.int(1,9),l=m.r.int(1,9);return [t,P-t,l,P-l];},([t,b,l,r])=>b>=1&&b<=9&&r>=1&&r<=9&&t!==b&&l!==r&&t!==l);
   // v0: A = centre, B = right.  v1: centre known, A = top, B = left.
   const pos:Record<string,Pt>={top:[0,3.2],bot:[0,-3.2],left:[-3.2,0],right:[3.2,0],mid:[0,0]};
   const val:Record<string,number>={top,bot,left,right,mid:c};
   const unk=v===0?{mid:'A',right:'B'}:{top:'A',left:'B'} as Record<string,string>;
   const shown=(k:string)=>unk[k]??String(val[k]);
   const items:FigureItem[]=[{k:'line',p:[pos.top,pos.bot]},{k:'line',p:[pos.left,pos.right]},
    ...Object.keys(pos).flatMap((k):FigureItem[]=>[{k:'circle',c:pos[k],r:1.2,fill:unk[k]?'b':'paper'},{k:'text',at:pos[k],t:shown(k),big:true}])];
   const names:Record<string,string>={top:'top',bot:'bottom',left:'left',right:'right',mid:'centre'};
   const given=Object.keys(pos).filter(k=>!unk[k]).map(k=>`${names[k]} ${val[k]}`).join(', ');
   const a=v===0?c:top,b=v===0?right:left;
   const steps:[string,string?][]=v===0
    ?[['The up-and-down line has 3 circles. Find circle A.',`${S} − ${top} − ${bot} = ${c}`],['The side line has 3 circles. Find circle B.',`${S} − ${left} − ${c} = ${right}`]]
    :[['The up-and-down line has 3 circles. Find circle A.',`${S} − ${c} − ${bot} = ${top}`],['The side line has 3 circles. Find circle B.',`${S} − ${c} − ${right} = ${left}`]];
   return m.pair({ask:'(a) What number goes in circle A? (b) What number goes in circle B?',context:[`Each straight line of 3 circles must add up to ${S}.`],
    picture:figure(`Two straight lines of three circles cross at the centre circle. Numbers shown: ${given}. The two other circles are marked A and B.`,items),
    clue:'The three circles on one line add up to the total. Take the two known numbers away from the total.',start:v===0?`Use the line that goes up and down. It has ${top} and ${bot} and circle A.`:`Use the line that goes up and down. It has circle A, ${c} and ${bot}.`,
    steps},[a,b],['(a) Circle A','(b) Circle B']);
  }},
 {id:'p1-not-same-number',family:'other:F001',from:[5919],title:'Which one is not the same number?',objective:'Match a number with its tens and ones, its number name and its addition of tens and ones, and spot the one that is different.',skillIds:['P1.S.WN.02','P1.S.WN.03'],
  make:m=>{
   const [a,b]=m.until(()=>[m.r.int(2,9),m.r.int(2,9)],([a,b])=>a!==b),n=a*10+b;
   const right=[`${a*10} + ${b}`,`${a} tens ${b} ones`,words(n)];
   const wrongs=[`${a} + ${b}`,`${b} tens ${a} ones`,words(b*10+a)];
   const w=wrongs[m.variant(3)];
   const opts=m.r.shuffle([w,...right]);
   return m.choose({ask:`Which one is not the same as ${n}?`,answer:w,clue:'Work out the number each choice shows. Then find the one that is different.',start:`${n} has ${a} tens and ${b} ones.`,
    steps:[[`${n} is ${a} tens and ${b} ones.`],['Check each choice.',`${right.join(', ')} all show ${n}.`],[`${w} shows ${/\+/.test(w)?a+b:/tens/.test(w)?b*10+a:b*10+a}, so it is not the same.`]]},opts.filter(o=>o!==w),4);
  }},
 {id:'p1-shape-equations',family:'algebra:F000',from:[29913],title:'Find the number each shape stands for',objective:'Use one sum to find a shape, then use that to find the next shape.',skillIds:['P1.S.AS.04','P1.S.AS.05','P1.S.AS.07'],
  make:m=>{
   const [x,y,z]=m.r.shuffle(['○','△','□','☆']).slice(0,3),v=m.variant(2);
   if(v===0){
    const [a,b,c]=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],([a,b,c])=>new Set([a,b,c]).size===3&&a+b<=18);
    return m.ask({ask:`What number does ${z} stand for?`,answer:c,context:['Each shape stands for one number. The same shape always stands for the same number.',`${x} + ${x} = ${2*a}`,`${x} + ${y} = ${a+b}`,`${y} + ${z} = ${b+c}`],
     clue:'Start with the sum that has only one kind of shape in it.',start:`${x} + ${x} = ${2*a}. What number added to itself makes ${2*a}?`,
     steps:[[`Find ${x}.`,`${a} + ${a} = ${2*a}, so ${x} = ${a}`],[`Find ${y}.`,`${a} + ${y} = ${a+b}, so ${y} = ${b}`],[`Find ${z}.`,`${b} + ${z} = ${b+c}, so ${z} = ${c}`]],
     slips:[{value:b,slip:`the value of ${y} was given`,say:`That is ${y}. Use it in the last sum to find ${z}.`},{value:a,slip:`the value of ${x} was given`,say:`That is ${x}. Keep going to the last sum.`}]});
   }
   const [a,d,c]=m.until(()=>[m.r.int(2,6),m.r.int(1,4),m.r.int(2,9)],([a,d,c])=>new Set([a,a+d,c]).size===3);
   const b=a+d;
   return m.ask({ask:`What number does ${z} stand for?`,answer:c,context:['Each shape stands for one number. The same shape always stands for the same number.',`${x} + ${x} + ${x} = ${3*a}`,`${y} − ${x} = ${d}`,`${y} + ${z} = ${b+c}`],
    clue:'Find the shape you can work out from one sum on its own. Then use it in the next sum.',start:`${x} + ${x} + ${x} = ${3*a}. Which number, added three times, makes ${3*a}?`,
    steps:[[`Find ${x}.`,`${a} + ${a} + ${a} = ${3*a}, so ${x} = ${a}`],[`Find ${y}.`,`${y} − ${a} = ${d}, so ${y} = ${a} + ${d} = ${b}`],[`Find ${z}.`,`${b} + ${z} = ${b+c}, so ${z} = ${c}`]],
    slips:[{value:b,slip:`the value of ${y} was given`,say:`That is ${y}. Use it in the last sum to find ${z}.`},{value:a,slip:`the value of ${x} was given`,say:`That is ${x}. Keep going to the last sum.`}]});
  }},
 {id:'p1-count-pairs',family:'other:F002',from:[52249],title:'How many different pairs?',objective:'List every pair once, taking each person with each later person, and count them.',skillIds:['P1.S.AS.05','P1.S.WN.01'],
  make:m=>{
   const n=m.r.pick([3,4]),names=m.r.shuffle(NAMES).slice(0,n),kind=m.variant(2),total=n*(n-1)/2;
   const list=`${names.slice(0,-1).join(', ')} and ${names[n-1]}`;
   const pairs:string[]=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push(`${names[i]} and ${names[j]}`);
   const ask=kind===0?'How many different pairs can be made?':'How many handshakes are there altogether?';
   const ctx=kind===0?`${list} are going to work in pairs. Each pair has 2 children.`:`${list} meet. Each child shakes hands with every other child once.`;
   return m.ask({ask,answer:total,context:[ctx],unit:kind===0?'pairs':'handshakes',
    clue:'Start with the first name and pair it with each name after it. Then do the next name. Never count the same pair twice.',start:`Pair ${names[0]} with each of the others first.`,
    steps:[['List each pair once.',pairs.join('; ')],[`Count the pairs.`,`${total}`]],
    slips:[{value:n,slip:'the people were counted',say:'That is the number of children. Count the pairs they can make.'},{value:n*(n-1),slip:'each pair was counted twice',say:`${names[0]} and ${names[1]} is the same pair as ${names[1]} and ${names[0]}. Count each pair once.`}]});
  }},
 {id:'p1-share-equally-friends',family:'new:share-equally',from:[41830],title:'Share equally and find how many each gets',objective:'Share a number of things equally among some people and find how many each person gets.',skillIds:['P1.S.MD.02'],
  make:m=>{
   const [who]=two(m.r),thing=m.r.pick(['stickers','sweets','grapes','marbles','cards']);
   const self=m.variant(2)===1,[people,each]=m.until(()=>[m.r.int(2,5),m.r.int(2,6)],([p,e])=>p*e<=20&&p*e>=6),k=self?people-1:people,total=people*each;
   const ctx=self?`${who} has ${total} ${thing}. ${who} and ${k===1?'1 friend':`${k} friends`} share them equally.`:`${who} has ${total} ${thing}. ${who} shares them equally among ${people} friends.`;
   return m.ask({ask:`How many ${thing} does each person get?`,answer:each,unit:thing,context:[ctx],
    clue:'Share them out one at a time to each person, round and round, until none are left.',start:self?`Count how many people share. ${who} is one of them.`:`There are ${people} people to share with.`,
    steps:[[`Find how many people share.`,self?`${who} + ${k} ${k===1?'friend':'friends'} = ${people} people`:`${people} people`],[`Share ${total} equally among ${people}.`,`${total} ÷ ${people} = ${each}`]],
    slips:[{value:total,slip:'the total was given',say:'That is how many there are altogether. Share them out equally.'},...(self?[{value:total/k,slip:`${who} was not counted`,say:`${who} shares too. Count ${who} as one of the people.`}]:[])]});
  }},
 {id:'p1-unit-lengths',family:'new:unit-lengths',from:[30797],title:'Lengths in units: longer than, and the same as',objective:'Find a length that is a few units longer than another, then find a total of two equal lengths.',skillIds:['P1.S.AS.01','P1.S.AS.05'],
  make:m=>{
   const [x,y,z]=m.r.pick([['A','B','C'],['P','Q','R'],['X','Y','Z']]),thing=m.r.pick(['Pencil','Ribbon','Rope','Strip']);
   const [a,d]=m.until(()=>[m.r.int(2,7),m.r.int(1,5)],([a,d])=>a+d<=10),b=a+d;
   return m.pair({ask:`(a) How many units long is ${thing} ${y}? (b) What is the total length of ${thing} ${y} and ${thing} ${z}?`,
    context:[`${thing} ${x} is ${a} units long. ${thing} ${y} is ${d} ${d===1?'unit':'units'} longer than ${thing} ${x}. ${thing} ${z} is as long as ${thing} ${y}.`],
    clue:'“Longer than” means add. Two things that are as long as each other have the same length.',start:`Add ${d} to the length of ${thing} ${x}.`,
    steps:[[`(a) Find the length of ${thing} ${y}.`,`${a} + ${d} = ${b}`],[`${thing} ${z} is also ${b} units long.`],[`(b) Add the two lengths.`,`${b} + ${b} = ${2*b}`]]},[b,2*b],[`(a) ${thing} ${y} (units)`,`(b) Total (units)`]);
  }},
];
export default define(1,PATTERNS);
