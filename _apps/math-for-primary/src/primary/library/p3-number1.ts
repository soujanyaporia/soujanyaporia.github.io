import {define,type Maker,type Pattern} from './define';
import {figure,type FigureItem,type Pt} from './figure';
import {NAMES,two,type Slip} from '../core/kit';

/** Primary 3: whole-number places, comparisons, word problems, measures and a bar graph. */
const WN1='P3.S.WN.01',WN3='P3.S.WN.03',AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04',REM='P3.S.MD.02',MEAS='P3.S.MEASURE.03',TIME='P3.S.TIME.02',GRAPH='P3.S.GRAPH.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const PLACES=['thousands','hundreds','tens','ones'];
const PLURAL=['','','twos','threes','fours','fives','sixes','sevens','eights','nines'];
const clock=(min:number)=>`${Math.floor(min/60)}.${String(min%60).padStart(2,'0')} a.m.`;
const kmm=(x:number)=>x>=1000?`${Math.floor(x/1000)} km${x%1000?` ${x%1000} m`:''}`:`${x} m`;
const timesWord=(k:number)=>k===2?'twice':`${k} times`;

const PATTERNS:Pattern[]=[
 {id:'p3-digit-place-name',family:'whole-numbers:F008',from:[18749],title:'Name the place of a digit',objective:'Use a place-value chart to name the place of a digit, find its value or find the digit in a place.',skillIds:[WN1],
  make:m=>{
   const v=m.variant(3);
   const ds=m.until(()=>m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4),x=>x[0]!==0),n=ds.join(''),at=v===2?m.r.int(0,3):m.until(()=>m.r.int(0,3),i=>ds[i]!==0),d=ds[at],place=PLACES[at];
   const chart=`${ds[0]} thousands ${ds[1]} hundreds ${ds[2]} tens ${ds[3]} ones`;
   if(v===0)return m.choose({ask:`In ${n}, the digit ${d} is in the ___ place.`,answer:place,
    clue:'Write the number in a place-value chart. Each digit sits in one place.',start:`Write ${n} as thousands, hundreds, tens and ones.`,
    steps:[['Write the number in a chart.',chart],[`Find the digit ${d}.`,`${d} is in the ${place} place`]]},PLACES.filter(p=>p!==place));
   if(v===1)return m.ask({ask:`What is the value of the digit ${d} in ${n}?`,answer:d*10**(3-at),
    clue:'The value of a digit is the digit times the value of its place.',start:`Find which place the digit ${d} is in ${n}.`,
    steps:[['Write the number in a chart.',chart],[`The digit ${d} is in the ${place} place.`,`${d} ${place} = ${d*10**(3-at)}`]],
    slips:[s(d,'only the digit was given','That is the digit. Its value depends on the place it is in.')]});
   return m.ask({ask:`Which digit is in the ${place} place of ${n}?`,answer:d,
    clue:'Write the number in a place-value chart and look under the right place.',start:`Say each digit of ${n} with its place, starting from the thousands.`,
    steps:[['Write the number in a chart.',chart],[`Look at the ${place} place.`,`${d} ${place}`]]});
  }},
 {id:'p3-total-less-subgroup',family:'four-operations:F029',from:[40853],title:'Find who is left after taking out a group',objective:'Add two groups to find the whole, then take away a group that is part of it.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),a=m.r.int(1000,4900),b=m.r.int(1000,4900),c=m.r.int(400,a+b-400),total=a+b;
   const [intro,line,ask]=[
    [`There are ${a} girls and ${b} boys in a school.`,`${c} pupils do not wear spectacles.`,'How many pupils wear spectacles?'],
    [`${a} adults and ${b} children visited a zoo.`,`${c} of the visitors came by bus.`,'How many visitors did not come by bus?'],
    [`A town has ${a} men and ${b} women who run in a race.`,`${c} of the runners finished in under one hour.`,'How many runners took one hour or more?']][v];
   return m.ask({ask,answer:total-c,context:[intro,line],
    clue:'Find the whole group first. Then take away the part that is not wanted.',start:`Add ${a} and ${b} to find how many there are altogether.`,
    steps:[['Find the whole group.',`${a} + ${b} = ${total}`],['Take away the group that does not count.',`${total} − ${c} = ${total-c}`]],
    slips:[s(total,'only the two groups were added','That is everyone. Take away the group named in the second sentence.'),s(total+c,'the two numbers were added','Take the smaller group away from everyone.')]});
  }},
 {id:'p3-order-clues',family:'whole-numbers:F021',from:[10832],title:'Order four people from clues',objective:'Use clues that compare two or three amounts to find who has the most, the second most or the least.',skillIds:[WN3],
  make:m=>{
   const v=m.variant(3),asc=names(m,4),[verb,thing,noun]=m.r.pick([['collected','toy cars','toy cars'],['saved','coins','coins'],['made','paper cranes','paper cranes']]);
   const [r0,r1,r2,r3]=asc,all=[...asc].sort();
   const known=v===2?`${r3} ${verb} the most number of ${thing}.`:`${r0} ${verb} the least number of ${thing}.`;
   const chain=v===2?`${r1} ${verb} more ${thing} than ${r0} but fewer than ${r2}.`:`${r2} ${verb} more ${thing} than ${r1} but fewer than ${r3}.`;
   const [ask,answer]=v===0?[`Who ${verb} the most number of ${noun}?`,r3]:v===1?[`Who ${verb} the second most number of ${noun}?`,r2]:[`Who ${verb} the least number of ${noun}?`,r0];
   const steps:[string,string][]=v===2?[[`${r3} has the most. ${r1} is between ${r0} and ${r2}.`,`${r0} < ${r1} < ${r2} < ${r3}`],['The smallest of the four is at the start of the line.',answer]]:[[`${r0} has the least. ${r2} is between ${r1} and ${r3}.`,`${r0} < ${r1} < ${r2} < ${r3}`],[v===0?'The biggest is at the end of the line.':'The second biggest is next to the end.',answer]];
   return m.choose({ask,answer,context:[`${all.slice(0,3).join(', ')} and ${all[3]} each ${verb} some ${thing}.`,known,chain],
    clue:'Put the children in order from the least to the most. Use each clue to place one child.',start:'Start with the child whose place you know. Then place the child who is between two others.',steps},asc.filter(x=>x!==answer));
  }},
 {id:'p3-min-boxes-two-days',family:'four-operations:F007',from:[33590],title:'Fewest boxes for two amounts together',objective:'Add two amounts, divide by the capacity of one box and round up for the leftover.',skillIds:[AS,DIV,REM],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),[item,box,one,d1,d2]=[['mangoes','boxes','box','Monday','Tuesday'],['eggs','trays','tray','Friday','Saturday'],['buns','bags','bag','Saturday','Sunday']][v];
   const [a,b,c]=m.until(()=>[m.r.int(150,500),m.r.int(150,500),m.r.int(6,9)],([a,b,c])=>(a+b)%c!==0&&Math.ceil(a/c)+Math.ceil(b/c)!==Math.ceil((a+b)/c)),total=a+b,full=Math.floor(total/c),ans=full+1;
   return m.ask({ask:`What is the smallest number of ${box} ${who} needs?`,answer:ans,unit:box,
    context:[`${who} had ${a} ${item} on ${d1}.`,`${who} got another ${b} ${item} on ${d2}.`,`${who} packs all the ${item} into ${box}. Each ${one} holds at most ${c} ${item}.`],
    clue:'Find the total first. Divide by what one container holds. A leftover still needs one more container.',start:`Add ${a} and ${b}. Then divide by ${c}.`,
    steps:[['Find the total.',`${a} + ${b} = ${total}`],['Divide by the number one container holds.',`${total} ÷ ${c} = ${full} remainder ${total-full*c}`],[`The ${total-full*c} left over need one more ${one}.`,`${full} + 1 = ${ans}`]],
    slips:[s(full,'the remainder was ignored',`The ${total-full*c} left over still need a ${one}.`),s(Math.ceil(a/c)+Math.ceil(b/c),'each day was packed separately','All the items are packed together. Add them first.')]});
  }},
 {id:'p3-same-start-pair',family:'whole-numbers:F015',from:[19659],title:'Same at first, then different changes',objective:'Work back from one amount at the end to the equal start, then compare the two amounts in the end.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),[gain,lose,thing]=v?['found','lost','marbles']:['bought','gave away','books'],g=m.r.int(60,200),b=m.r.int(40,150),e=m.r.int(40,300),S=e+g;
   return m.pair({ask:`(a) How many ${thing} did each child have at first? (b) How many more ${thing} did ${B} have than ${A} in the end?`,
    context:[`${A} and ${B} had the same number of ${thing} at first.`,`${B} ${gain} ${b} more ${thing}.`,`${A} ${lose} ${g} ${thing}.`,`In the end, ${A} had ${e} ${thing}.`],
    clue:'Undo what happened to the child whose end amount you know. At first they had equal amounts.',start:`${A} ended with ${e}. Put back the ${g} that ${A} ${lose}.`,
    steps:[[`(a) Put back what ${A} ${lose}.`,`${e} + ${g} = ${S}`],[`${B} had ${S} at first and ${gain} ${b} more.`,`${S} + ${b} = ${S+b}`],[`(b) Compare ${B} with ${A} in the end.`,`${S+b} − ${e} = ${S+b-e}`]]},[S,S+b-e],['(a) At first','(b) How many more']);
  }},
 {id:'p3-widen-gap',family:'whole-numbers:F016',from:[19662],title:'A gap that grows when one group leaves and one joins',objective:'Add the changes in the two groups to find the new gap, then use it to find one group.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),[x,y,start]=[m.r.int(3,14),m.r.int(3,14),m.r.int(15,300)],[P,Q]=v?['men','women']:['boys','girls'],club=v?'choir':'club',N=2*start-x+y;
   return m.pair({ask:`(a) How many more ${Q} than ${P} were in the ${club} in the end? (b) How many ${P} were in the ${club} in the end?`,
    context:[`A ${club} had the same number of ${P} and ${Q}.`,`${x} ${P} left. ${y} more ${Q} joined.`,`There were ${N} members in the ${club} in the end.`],
    clue:`At first the two groups were equal. One group got smaller and the other got bigger, so the gap is both changes together.`,start:`Add ${x} and ${y}.`,
    steps:[['(a) Add the two changes.',`${x} + ${y} = ${x+y}`],[`There were ${N} members. Take away the extra ${Q}.`,`${N} − ${x+y} = ${N-x-y}`],[`(b) Share what is left equally between ${P} and ${Q}.`,`${N-x-y} ÷ 2 = ${(N-x-y)/2}`]]},[x+y,(N-x-y)/2],['(a) How many more','(b) '+P.replace(/^./,c=>c.toUpperCase())+' in the end']);
  }},
 {id:'p3-removed-from-start',family:'four-operations:F012',from:[60325],title:'How many were removed?',objective:'Subtract the amount left from the starting amount to find how many were taken away.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),start=m.r.int(15,95)*100+m.r.int(0,9)*10,left=m.r.int(2,Math.floor((start-200)/50))*50;
   const [c1,c2,ask,unit]=[
    [`A factory made ${start} toy cars.`,`After some toy cars were sold, ${left} toy cars were left.`,'How many toy cars were sold?','toy cars'],
    [`A school fund had ${start} dollars.`,`After buying some books, the fund had ${left} dollars left.`,'How much money was spent on the books?','dollars'],
    [`A bakery made ${start} buns.`,`At the end of the day, ${left} buns were not sold.`,'How many buns were sold?','buns']][v],context=[c1,c2];
   return m.ask({ask,answer:start-left,unit,context,
    clue:'The amount at the start is split into what was taken away and what is left.',start:`Take ${left} away from ${start}.`,
    steps:[['Take what is left away from the starting amount.',`${start} − ${left} = ${start-left}`],['Check by adding.',`${start-left} + ${left} = ${start}`]],
    slips:[s(start+left,'the two numbers were added','Some were taken away, so the amount left is smaller. Subtract.')]});
  }},
 {id:'p3-boxes-less-given',family:'four-operations:F028',from:[57749],title:'Boxes of items, some given away',objective:'Multiply to find the total in all the boxes, then subtract what is left.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r),n=m.r.int(4,9),per=m.r.int(30,150),total=n*per,left=m.r.int(10,Math.floor(total/4)),
    [item,box,one]=[['pens','boxes','box'],['stickers','packs','pack'],['beads','bags','bag']][v],gaveText=`${who} ${v===2?'used':'gave away'}`;
   return m.ask({ask:`How many ${item} did ${who} ${v===2?'use':'give away'}?`,answer:total-left,unit:item,
    context:[`${who} bought ${n} ${box} of ${item}. There are ${per} ${item} in each ${one}.`,`${gaveText} some of the ${item}. In the end, ${left} ${item} were left.`],
    clue:'Find how many there were in all. Then take away what is left.',start:`Multiply ${n} by ${per}.`,
    steps:[['Find the total.',`${n} × ${per} = ${total}`],['Take away what is left.',`${total} − ${left} = ${total-left}`]],
    slips:[s(total,'only the total was found','That is all the items. Some are still left, so take them away.'),s(total+left,'the amount left was added','What is left was not given away. Take it away.')]});
  }},
 {id:'p3-groups-combined',family:'four-operations:F017',from:[22859],title:'Add groups of the same size',objective:'Join groups of the same size by adding the numbers of groups and multiplying by the size.',skillIds:[MUL],
  make:m=>{
   const v=m.variant(3),[a,b,c]=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],([a,b,c])=>a!==b&&a!==c&&b!==c&&[a*c,a*b,b*c,(a+c)*b,(b+c)*a,(a+b)*c].every((x,i,arr)=>arr.indexOf(x)===i)),w=PLURAL[c];
   if(v===0)return m.choose({ask:`${a} ${w} + ${b} ${w} = ?`,answer:`${a+b} × ${c}`,
    clue:'Each group is the same size. Count how many groups there are in all.',start:`${a} groups and ${b} groups make how many groups?`,
    steps:[['Count all the groups.',`${a} + ${b} = ${a+b}`],[`Each group has ${c}.`,`${a+b} × ${c}`]]},[`${a} × ${b}`,`${a} × ${c}`,`${a+c} × ${b}`,`${b} × ${c}`]);
   if(v===1)return m.ask({ask:`What is the value of ${a} ${w} + ${b} ${w}?`,answer:(a+b)*c,
    clue:'Add the number of groups first. Then multiply by the size of one group.',start:`Add ${a} and ${b}.`,
    steps:[['Count all the groups.',`${a} + ${b} = ${a+b}`],['Multiply by the size of one group.',`${a+b} × ${c} = ${(a+b)*c}`]],slips:[s(a*c,'only the first groups were counted','Count the second groups as well.')]});
   return m.ask({ask:`${a} × ${c} + ${b} × ${c} = ( ___ ) × ${c}. What number goes in the brackets?`,answer:a+b,
    clue:'Both parts use groups of the same size. Add the number of groups.',start:`How many groups of ${c} are there in ${a} × ${c} and in ${b} × ${c} together?`,
    steps:[[`Both parts are groups of ${c}. Add the groups.`,`${a} + ${b} = ${a+b}`],['So there are this many groups of the same size.',`${a+b} × ${c}`]]});
  }},
 {id:'p3-times-then-times-of-total',family:'four-operations:F033',from:[114088],title:'A multiple of two amounts together',objective:'Find the second amount from the first, then multiply the total of both.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(2),[S,D,L]=names(m,3),thing=m.r.pick(['stickers','stamps','marbles','beads']),k1=m.r.pick([2,3,4]),k2=m.r.pick([2,3,4]),base=m.r.int(12,45),d=base*k1,tot=base+d,L2=k2*tot;
   return m.ask({ask:v?`How many ${thing} did the three children have altogether?`:`How many ${thing} did ${L} have?`,answer:v?base+d+L2:L2,unit:thing,
    context:[`${S} had ${base} ${thing}.`,`${D} had ${timesWord(k1)} as many ${thing} as ${S}.`,`${L} had ${timesWord(k2)} the total number of ${thing} that ${D} and ${S} had.`],
    clue:'Find each amount in turn. The last amount is a multiple of the total of the other two.',start:`Find ${D}'s ${thing} first: ${base} × ${k1}.`,
    steps:[[`Find ${D}'s ${thing}.`,`${base} × ${k1} = ${d}`],[`Find the total of ${D} and ${S}.`,`${d} + ${base} = ${tot}`],[`Multiply this total to find ${L}'s ${thing}.`,`${tot} × ${k2} = ${L2}`],...(v?[[`Add all three.`,`${base} + ${d} + ${L2} = ${base+d+L2}`] as [string,string]]:[])],
    slips:[s(k2*d,`only ${D}'s ${thing} were multiplied`,`${L}'s amount is a multiple of ${D} and ${S} together.`),s(tot,'the total of two children was given','That is only the total of two children. Multiply it by '+k2+'.')]});
  }},
 {id:'p3-unequal-start-same-end',family:'four-operations:F015',from:[74956],title:'Unequal amounts that become equal',objective:'Use the equal amount in the end to work back to the missing starting amount.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),[p1,p2]=m.r.pick([['phones','tablets'],['pens','pencils'],['red balloons','blue balloons'],['apples','pears']]),a=m.r.int(60,150)*10,x=m.r.int(8,30)*10,y=m.until(()=>m.r.int(5,25)*10,z=>z!==x),b=v?a+x+y:a-x-y;
   const text=v?`A shop had ${a} ${p1} and some ${p2}. After the shop bought ${x} more ${p1} and sold ${y} ${p2}, it had the same number of ${p1} and ${p2}.`:`A shop had ${a} ${p1} and some ${p2}. After the shop sold ${x} ${p1} and bought ${y} more ${p2}, it had the same number of ${p1} and ${p2}.`;
   const end=v?a+x:a-x;
   return m.ask({ask:`How many ${p2} did the shop have at first?`,answer:b,unit:p2,context:[text],
    clue:'Find how many of the first kind there were in the end. The other kind was the same number in the end.',start:`Find how many ${p1} the shop had in the end.`,
    steps:v?[[`Find the ${p1} in the end.`,`${a} + ${x} = ${end}`],[`The ${p2} are the same number in the end. Before ${y} were sold there were ${y} more.`,`${end} + ${y} = ${b}`]]:[[`Find the ${p1} in the end.`,`${a} − ${x} = ${end}`],[`The ${p2} are the same number in the end. Before ${y} were bought there were ${y} fewer.`,`${end} − ${y} = ${b}`]],
    slips:[s(end,`the ${p1} in the end was given`,`That is how many ${p1} there were in the end. Work back to the start for the ${p2}.`),s(v?end-y:end+y,'the change was done the wrong way round','Undo the change. If some were sold, there were more at first.')]});
  }},
 {id:'p3-sum-from-gap',family:'new:number-gap-sum',from:[68098],title:'Sum of two numbers from their difference',objective:'Use the difference and one of two numbers to find the other, then find their sum.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),d=m.r.int(30,150)*10+m.r.int(1,9),big=m.r.int(30,90)*100+m.r.int(10,99),small=v?m.r.int(20,80)*100+m.r.int(10,99):big-d,given=v?small:big;
   const G=v?small+d:big,sm=v?small:big-d;
   return m.ask({ask:'What is the sum of the two numbers?',answer:G+sm,
    context:[`The difference between two numbers is ${d}.`,v?`The smaller number is ${given}.`:`The greater number is ${given}.`],
    clue:'The greater number is the smaller number plus the difference.',start:v?`Add ${d} to ${given} to find the greater number.`:`Take ${d} away from ${given} to find the smaller number.`,
    steps:v?[['Find the greater number.',`${small} + ${d} = ${G}`],['Add the two numbers.',`${small} + ${G} = ${G+sm}`]]:[['Find the smaller number.',`${big} − ${d} = ${sm}`],['Add the two numbers.',`${big} + ${sm} = ${G+sm}`]],
    slips:[s(d+given,'the difference was added to the number','Find the other number first, then add both numbers.')]});
  }},
 {id:'p3-three-clues-mass',family:'new:three-clues-lightest',from:[60002],title:'Which one is lightest? Clues about three things',objective:'Work out which item is the lightest from two clues, then use the clues to find another amount.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),B=m.r.int(5,30),d1=m.r.int(20,50),d2=m.r.int(3,15),a=B+d1,c=B+d2;
   const [word,more,least,unit,own,how]=v?['Rope','longer','shortest','m','long','How long is Rope C?']:['Bag','heavier','lightest','kg','weighs','What is the mass of Bag C?'];
   return m.ask({ask:how,answer:c,unit,
    context:[`${word} A is ${d1} ${unit} ${more} than the ${least} ${word.toLowerCase()}.`,`${word} C is ${d2} ${unit} ${more} than ${word} B.`,v?`${word} A is ${a} ${unit} long.`:`${word} A ${own} ${a} ${unit}.`],
    clue:`${word} C is more than ${word} B, so ${word} C is not the ${least}. Think which one must be the ${least}.`,start:`${word} A is ${more} than the ${least}. Which of B and C is the ${least}?`,
    steps:[[`${word} C is ${more} than ${word} B, and ${word} A is ${more} than the ${least}. So ${word} B is the ${least}.`,`${word} B`],[`${word} A is ${d1} ${unit} more than ${word} B.`,`${a} − ${d1} = ${B}`],[`${word} C is ${d2} ${unit} more than ${word} B.`,`${B} + ${d2} = ${c}`]],
    slips:[s(a-d1,`${word} B was found, not ${word} C`,`That is ${word} B. ${word} C is ${d2} ${unit} more than ${word} B.`),s(a-d1-d2,`${d2} was taken away instead of added`,`${word} C is ${more} than ${word} B, so add.`)]});
  }},
 {id:'p3-two-groups-hidden-difference',family:'new:choir-groups',from:[12336],title:'Teachers and students: find the difference',objective:'Combine clues about two groups to find how many more of one kind there are in a smaller group.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),[big,small]=v?['adults','children']:['teachers','students'],f=m.r.int(8,25),d=m.r.int(10,25),T=m.until(()=>m.r.int(30,70),t=>t-d-f>=2),tot=T+f,sm=tot-d,male=sm-f;
   return m.ask({ask:`How many more male ${small} than female ${small} were there?`,answer:male-f,
    context:[`A group of ${big} and ${small} joined a choir. There were ${d} more ${big} than ${small}.`,`${T} of the ${big} were male.`,`${f} of the ${small} were female.`,`The number of female ${big} was the same as the number of female ${small}.`],
    clue:`Find the number of ${big}, then the number of ${small}. Then split the ${small} into female and male.`,start:`Find the number of female ${big} first.`,
    steps:[[`Female ${big} are as many as female ${small}.`,`${f}`],[`Find all the ${big}.`,`${T} + ${f} = ${tot}`],[`Find all the ${small}.`,`${tot} − ${d} = ${sm}`],[`Find the male ${small}.`,`${sm} − ${f} = ${male}`],['Compare male and female.',`${male} − ${f} = ${male-f}`]],
    slips:[s(male,`the number of male ${small} was given`,'That is the number of males. Compare it with the number of females.')]});
  }},
 {id:'p3-two-journeys',family:'new:compare-two-journeys',from:[12317],title:'Who takes less time to travel?',objective:'Find two journey times from leaving and arrival times and compare them.',skillIds:[TIME],
  make:m=>{
   const [A,B]=two(m.r),[d1,d2,l1,l2]=m.until(()=>[m.r.int(22,58),m.r.int(22,58),m.r.int(6*60,7*60+10),m.r.int(6*60,7*60+10)],([d1,d2,l1,l2])=>Math.abs(d1-d2)>=3&&Math.abs(d1-d2)!==Math.abs(l1-l2)&&Math.abs((l1+d1)-(l2+d2))!==Math.abs(d1-d2)&&Math.abs((l1+d1)-(l2+d2))>=2&&Math.abs(l1-l2)>=2&&l1!==l2);
   const dest=m.r.pick(['school','the library','the sports hall']),diff=Math.abs(d1-d2),quick=d1<d2?A:B,slow=d1<d2?B:A,arr=Math.abs((l1+d1)-(l2+d2)),lv=Math.abs(l1-l2);
   return m.choose({ask:`Who takes a shorter time to travel to ${dest}, and how much shorter?`,answer:`${quick}, ${diff} minutes shorter`,
    context:[`${A} leaves home at ${clock(l1)} and reaches ${dest} at ${clock(l1+d1)}.`,`${B} leaves home at ${clock(l2)} and reaches ${dest} at ${clock(l2+d2)}.`],
    clue:'Find how long each child takes. Then compare the two times.',start:`Count on from ${clock(l1)} to ${clock(l1+d1)} for ${A}.`,
    steps:[[`${A} takes`,`${d1} minutes`],[`${B} takes`,`${d2} minutes`],['Compare the two times.',`${Math.max(d1,d2)} − ${Math.min(d1,d2)} = ${diff} minutes`],[`${quick} takes less time.`,`${quick}, ${diff} minutes shorter`]],
    slips:[s(`${slow}, ${diff} minutes shorter`,'the wrong child was chosen','The child who takes less time is the one with the shorter journey.')]},[`${slow}, ${diff} minutes shorter`,`${quick}, ${arr} minutes shorter`,`${slow}, ${lv} minutes shorter`]);
  }},
 {id:'p3-measure-both-ways',family:'new:convert-two-way',from:[39822,1070],title:'Write a measure in one unit and in two units',objective:'Change a measure with two units into the small unit, and a measure in the small unit into two units.',skillIds:[MEAS],
  make:m=>{
   const [U,u,UW,uw,f]=m.r.pick([['km','m','kilometres','metres',1000],['kg','g','kilograms','grams',1000],['ℓ','mℓ','litres','millilitres',1000],['m','cm','metres','centimetres',100]] as [string,string,string,string,number][]),
    A=m.r.int(2,9),B=m.until(()=>m.r.int(2,f-1),x=>f===100||x%10!==0||m.r.int(0,2)===0),N=m.until(()=>m.r.int(2,9)*f+m.r.int(3,f-1),x=>x!==A*f+B),W=Math.floor(N/f),R=N%f;
   return m.ask({ask:`(a) Write ${A} ${U} ${B} ${u} in ${uw}. (b) Write ${N} ${u} in ${UW} and ${uw}.`,answer:JSON.stringify([String(A*f+B),String(W),String(R)]),
    clue:`1 ${U} = ${f} ${u}. Change the big unit to the small unit for (a). Divide by ${f} for (b).`,start:`For (a), find ${A} ${U} in ${u}. For (b), see how many ${f}s are in ${N}.`,
    steps:[[`(a) ${A} ${U} is ${A*f} ${u}. Add the ${B} ${u}.`,`${A*f} + ${B} = ${A*f+B}`],[`(b) Divide ${N} by ${f}.`,`${N} ÷ ${f} = ${W} remainder ${R}`],[`(b) The quotient is the ${UW} and the remainder is the ${uw}.`,`${N} ${u} = ${W} ${U} ${R} ${u}`]],
    extra:{structuredResponse:{kind:'number-fields',fields:[{label:`(a) ${u}`},{label:`(b) ${U}`},{label:`(b) ${u}`}]}}});
  }},
 {id:'p3-map-shortest',family:'new:shortest-route-map',from:[101369],title:'Shortest route on a map',objective:'Find the length of each route by adding lengths in metres and kilometres, then choose the shortest.',skillIds:[AS,MEAS],
  make:m=>{
   const [P,Q,R,T]=m.r.pick([['Gate','Pond','Maze','Zoo'],['Home','Shop','Park','School'],['Station','Cafe','Library','Mall']]);
   const [e1,e2,e3,e4,dd]=m.until(()=>{const a=m.r.int(40,95)*10,b=m.r.int(55,140)*10,c=m.r.int(50,95)*10,d=m.r.int(55,140)*10,lo=Math.max(Math.abs(a-b),Math.abs(c-d))+200,hi=Math.min(a+b,c+d)-200;return [a,b,c,d,lo<=hi?m.r.int(Math.ceil(lo/50),Math.floor(hi/50))*50:0]},([a,b,c,d,x])=>x>0&&Math.abs(a+b-c-d)>=300&&a+b>=1000&&c+d>=1000&&[a,b,c,d].some(y=>y>=1000)),r1=e1+e2,r2=e3+e4,best=Math.min(r1,r2),other=Math.max(r1,r2);
   const U=250,tri=(x:number,y:number)=>{const px=(x*x-y*y+dd*dd)/(2*dd);return [px/U,Math.sqrt(Math.max(x*x-px*px,0))/U]},[tx,ty]=tri(e1,e2),[bx,by]=tri(e3,e4);
   const S:Pt=[0,0],Tp:Pt=[tx,ty],Bt:Pt=[bx,-by],E:Pt=[dd/U,0];
   const items:FigureItem[]=[{k:'line',p:[S,Tp,E]},{k:'line',p:[S,Bt,E]},...[S,Tp,Bt,E].map(p=>({k:'dot' as const,at:p})),
    {k:'text',at:S,t:P,dx:-6,dy:-18},{k:'text',at:Tp,t:Q,dy:-18},{k:'text',at:Bt,t:R,dy:20},{k:'text',at:E,t:T,dx:6,dy:-18},
    {k:'side',a:S,b:Tp,t:kmm(e1)},{k:'side',a:Tp,b:E,t:kmm(e2)},{k:'side',a:S,b:Bt,t:kmm(e3),flip:true},{k:'side',a:Bt,b:E,t:kmm(e4),flip:true}];
   const picture=figure(`A map. ${P} to ${Q}: ${kmm(e1)}. ${Q} to ${T}: ${kmm(e2)}. ${P} to ${R}: ${kmm(e3)}. ${R} to ${T}: ${kmm(e4)}.`,items);
   return m.choose({ask:`What is the shortest distance from ${P} to ${T}?`,answer:kmm(best),context:['The map shows the paths between four places. Each path is a straight line.'],picture,
    clue:'There are two ways to go. Find the whole length of each way, then compare them.',start:`Add the two paths from ${P} to ${T} through ${Q}.`,
    steps:[[`Find the way through ${Q}.`,`${kmm(e1)} + ${kmm(e2)} = ${kmm(r1)}`],[`Find the way through ${R}.`,`${kmm(e3)} + ${kmm(e4)} = ${kmm(r2)}`],['Choose the shorter way.',kmm(best)]],
    slips:[s(kmm(other),'the longer way was chosen','The question asks for the shortest way.')]},[kmm(other),kmm(best+200),kmm(best-200)]);
  }},
 {id:'p3-share-times-then-equal',family:'new:share-times-equalise',from:[46787],title:'A share that is times as many, then made equal',objective:'Find two amounts from a total and a multiple, then find how many to pass on so they are equal.',skillIds:[MUL,DIV],
  make:m=>{
   const [A,B]=two(m.r),k=m.r.pick([2,3,4,5]),a=m.until(()=>m.r.int(8,70),x=>(x*(k-1))%2===0),T=a*(k+1),give=a*(k-1)/2,thing=m.r.pick(['toy cars','stickers','marbles','cards']);
   return m.ask({ask:`How many ${thing} must ${B} give ${A} so that both children have the same number of ${thing}?`,answer:give,unit:thing,
    context:[`${A} and ${B} shared ${T} ${thing}.`,`${B} had ${timesWord(k)} as many ${thing} as ${A}.`],
    clue:'Draw a bar model: one unit for the first child and several units for the second. Find one unit from the total.',start:`There are ${k+1} units in all.`,
    steps:[[`Find one unit. ${A} has 1 unit and ${B} has ${k} units.`,`${T} ÷ ${k+1} = ${a}`],[`Find ${B}'s ${thing}.`,`${a} × ${k} = ${a*k}`],[`Find how many more ${B} has.`,`${a*k} − ${a} = ${a*k-a}`],['To be equal, share this difference between the two children. Half of it is passed on.',`${a*k-a} ÷ 2 = ${give}`]],
    slips:[s(a*k-a,'the whole difference was given',`If ${B} gives away the whole difference, then ${A} will have more. Give half of it.`),s(a,`${A}'s ${thing} were given`,'Find the difference first. Then give half of it.')]});
  }},
 {id:'p3-total-with-times',family:'new:total-with-times',from:[61645],title:'Total of an amount and its multiple',objective:'Multiply to find a second amount and add the two amounts for the total.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),a=m.r.int(110,420),k=m.r.int(3,9),big=a*k,[first,second,place]=[['red','blue','box of buttons'],['white','brown','basket of eggs'],['small','large','bag of marbles']][v];
   const unit=['buttons','eggs','marbles'][v];
   return m.ask({ask:`What is the total number of ${first} and ${second} ${unit}?`,answer:a+big,unit,
    context:[`A ${place} has ${a} ${first} ${unit}.`,`There are ${k} times as many ${second} ${unit} as ${first} ${unit}.`],
    clue:'Find the number of the bigger group first. Then add the two groups.',start:`Multiply ${a} by ${k}.`,
    steps:[[`Find the ${second} ${unit}.`,`${a} × ${k} = ${big}`],['Add the two groups.',`${a} + ${big} = ${a+big}`]],
    slips:[s(big,`only the ${second} ones were given`,'That is only one group. Add the other group as well.'),s(a*(k+1)-a,'the first group was left out','Add both groups.')]});
  }},
 {id:'p3-left-unpacked',family:'new:left-unpacked',from:[431,16279],title:'Fill the boxes: what is left, or what is needed?',objective:'Divide to find how many are left over after filling containers, or how many more would fill the last one.',skillIds:[DIV,REM],
  make:m=>{
   const v6=m.variant(6),v=v6%3,[item,box,one]=[['apples','boxes','box'],['sweets','bags','bag'],['eggs','trays','tray']][v],c=m.r.int(6,9),N=m.until(()=>m.r.int(300,1900),x=>x%c>=2&&x%c<=c-2),full=Math.floor(N/c),r=N-full*c,who=m.r.pick(NAMES),flip=v6>=3;
   return m.ask({ask:flip?`How many more ${item} are needed to fill one more ${one}?`:`How many ${item} are left over?`,answer:flip?c-r:r,unit:item,
    context:[`${who} packed ${N} ${item} into ${box}.`,`Each ${one} holds ${c} ${item}. ${who} filled as many ${box} as possible.`],
    clue:'Divide the total by what one container holds. The remainder is what is left over.',start:`Divide ${N} by ${c}.`,
    steps:flip?[['Divide to find the full ones.',`${N} ÷ ${c} = ${full} remainder ${r}`],[`The ${r} left over do not fill one more ${one}. Find how many more are needed.`,`${c} − ${r} = ${c-r}`]]:[['Divide to find the full ones.',`${N} ÷ ${c} = ${full}`],['Find what is left over.',`${N} − ${full*c} = ${r}`]],
    slips:flip?[s(r,'the number left over was given','That is the number already in the last container. Find how many more fill it.')]:[s(full,'the number of full containers was given',`That is the number of ${box} filled. Find how many ${item} are left over.`)]});
  }},
 {id:'p3-bar-graph-true-statement',family:'new:graph-true-statement',from:[10840],title:'Which statement about the graph is true?',objective:'Read a bar graph and check which of four statements is true.',skillIds:[GRAPH,AS],
  make:m=>{
   const kinds=['Birds','Cats','Dogs','Fish','Hamsters'],scale=m.r.pick([2,5,10]),units=m.r.shuffle([1,2,3,4,5,6,7]).slice(0,5),values=units.map(u=>u*scale);
   const val=(k:string)=>values[kinds.indexOf(k)],low=(k:string)=>k.toLowerCase();
   type St={kind:string;text:string;ok:boolean};
   const all:St[]=[],top=kinds[values.indexOf(Math.max(...values))],bottom=kinds[values.indexOf(Math.min(...values))];
   for(const X of kinds){
    all.push({kind:'most',text:`${X} are kept by the most pupils.`,ok:X===top},{kind:'most',text:`${X} are kept by the fewest pupils.`,ok:X===bottom});
    for(const Y of kinds){
     if(X===Y)continue;
     const d=val(X)-val(Y),t=val(X)+val(Y);
     if(d>0)all.push({kind:'more',text:`There are ${d} more ${low(X)} than ${low(Y)}.`,ok:true},{kind:'more',text:`There are ${d+scale} more ${low(X)} than ${low(Y)}.`,ok:false},{kind:'more',text:`There are ${d+2*scale} more ${low(X)} than ${low(Y)}.`,ok:false});
     if(X<Y)all.push({kind:'total',text:`There are ${t} ${low(X)} and ${low(Y)} altogether.`,ok:true},{kind:'total',text:`There are ${t+scale} ${low(X)} and ${low(Y)} altogether.`,ok:false},{kind:'total',text:`There are ${t-scale} ${low(X)} and ${low(Y)} altogether.`,ok:false});
     all.push({kind:'twice',text:`There are twice as many ${low(X)} as ${low(Y)}.`,ok:val(X)===2*val(Y)});
    }
   }
   const trueKinds=['most','more','total'],rightKind=m.r.pick(trueKinds),rightOne=m.r.pick(all.filter(x=>x.kind===rightKind&&x.ok));
   const choices=['most','more','total','twice'].filter(k=>k!==rightKind).map(k=>m.r.pick(all.filter(x=>x.kind===k&&!x.ok)).text);
   return m.choose({ask:'Which statement about the graph is true?',answer:rightOne.text,context:['The bar graph shows the kinds of pets that pupils in Class 3A keep. Each pupil keeps one kind of pet.'],picture:{type:'bars',labels:kinds,values,scale},
    clue:'Read the number for each pet on the graph. Check each statement against the numbers.',start:`Read the bar for each pet. Look at the scale: each step is ${scale}.`,
    steps:[['Read the number of pupils for each pet from the graph.',kinds.map((k,i)=>`${k} ${values[i]}`).join(', ')],['Check each statement. Only one agrees with the graph.',rightOne.text]]},choices);
  }},
];
export default define(3,PATTERNS);
