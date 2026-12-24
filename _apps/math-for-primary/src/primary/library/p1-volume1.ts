import {define,type Pattern,type Maker} from './define';
import {figure,type FigureItem,type Pt,rect} from './figure';
import {NAMES,two} from '../core/kit';

/** Primary 1 question types: length strips, height clues, bonds, the clock, sharing, and one- and two-step stories. */
const LETTERS=['A','B','C','D'];
const ONES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const words=(n:number)=>n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?`-${ONES[n%10]}`:'');
const pad=(n:number)=>String(n).padStart(2,'0');
const fmtTime=(min:number)=>{const h=Math.floor(min/60)%12||12,mm=min%60;return mm===0?`${h} o’clock`:mm===30?`half past ${h}`:`${h}:${pad(mm)}`;};
const distinct=(m:Maker,n:number,lo:number,hi:number)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>lo+i)).slice(0,n);

/** A clock face with an hour hand (shorter) and a minute hand (longer). */
function clockFace(min:number):FigureItem[]{
 const c:Pt=[0,0],at=(deg:number,r:number):Pt=>[r*Math.sin(deg*Math.PI/180),r*Math.cos(deg*Math.PI/180)];
 return [{k:'circle',c,r:4,fill:'paper'},...Array.from({length:12},(_,i)=>({k:'text' as const,at:at((i+1)*30,3.2),t:String(i+1)})),
  {k:'line',p:[c,at(min/2,1.9)]},{k:'line',p:[c,at((min%60)*6,2.8)],thin:true},{k:'dot',at:c}];
}

const PATTERNS:Pattern[]=[
 {id:'p1-equal-strips',family:'measurement:F006',from:[28986],title:'Count the units in strips of different lengths',objective:'Count the small squares in strips to find which strips are equally long and how much longer one is than another.',skillIds:['P1.S.LENGTH.01'],
  make:m=>{
   const v=m.variant(3),n=v===0?4:3,names=LETTERS.slice(0,n);
   const lens=v===0?(()=>{const [a,b,c,d]=distinct(m,4,3,12);const same=m.r.int(1,3),arr=[a,b,c,d];arr[same]=a;return arr;})():distinct(m,n,3,12);
   const draw=(l:number[])=>figure(`${n} strips named ${names.join(', ')}, each made of small squares, all starting at the same line. Each square is 1 unit.`,
    names.flatMap((s,i)=>{const y=-i*2;return [...Array.from({length:l[i]},(_,j)=>({k:'poly' as const,p:rect(j,y,1,1),fill:(i%2?'b':'c') as 'b'|'c'})),{k:'text' as const,at:[-1.2,y+.5] as Pt,t:s}];}));
   const ctx=['Each small square is 1 unit long.','All the strips start at the same line.'];
   if(v===0){
    const ans=lens.findIndex((x,i)=>i>0&&x===lens[0]),L=names.slice(1);
    return m.choose({ask:'Which strip is as long as strip A?',answer:names[ans],context:ctx,picture:draw(lens),
     clue:'Count the small squares in each strip. Strips with the same number of squares are equally long.',start:`Strip A has ${lens[0]} squares. Count the squares in each of the other strips.`,
     steps:[[`Count the units in strip A.`,`${lens[0]} units`],[`Count the units in strips ${L.join(', ')}.`,L.map((s,i)=>`${s} has ${lens[i+1]}`).join(', ')],[`Strip ${names[ans]} has ${lens[0]} units too.`]],
     slips:L.filter((_,i)=>i+1!==ans).map(s=>({value:s,slip:'a strip with a different number of squares was chosen',say:'Count the squares again. The strip must have exactly as many squares as strip A.'}))},L);
   }
   const i=m.r.int(0,n-1);
   if(v===1)return m.ask({ask:`How many units long is strip ${names[i]}?`,answer:lens[i],unit:'units',context:ctx,picture:draw(lens),
    clue:'Count the small squares in the strip. Each square is 1 unit.',start:`Point to each square in strip ${names[i]} and count one by one.`,
    steps:[[`Count the squares in strip ${names[i]}.`,`${lens[i]} squares`],[`Each square is 1 unit.`,`${lens[i]} units`]],
    slips:[{value:lens[i]+1,slip:'one square was counted twice',say:'Count again, touching each square only once.'},{value:lens[i]-1,slip:'one square was missed',say:'Count again. Make sure you include every square.'}]});
   const j=(i+1+m.r.int(0,n-2))%n,[hi,lo]=lens[i]>lens[j]?[i,j]:[j,i],diff=lens[hi]-lens[lo];
   return m.ask({ask:`How many more units long is strip ${names[hi]} than strip ${names[lo]}?`,answer:diff,unit:'units',context:ctx,picture:draw(lens),
    clue:'Count the units in each strip. Then find how many more the longer strip has.',start:`Count the squares in strip ${names[hi]} and in strip ${names[lo]}.`,
    steps:[[`Strip ${names[hi]} is ${lens[hi]} units long and strip ${names[lo]} is ${lens[lo]} units long.`],[`Find how many more units the longer strip has.`,`${lens[hi]} − ${lens[lo]} = ${diff}`]],
    slips:[{value:lens[hi],slip:'the length of the longer strip was given',say:'That is the length of the longer strip. Find how many more it has than the shorter strip.'},{value:lens[hi]+lens[lo],slip:'the two lengths were added',say:'To find how many more, take the shorter length away from the longer length.'}]});
  }},
 {id:'p1-height-names',family:'measurement:F004',from:[12964],title:'Who is the tallest? Use the height clues',objective:'Use two height clues to put three children in order and find who stands at which place.',skillIds:['P1.S.LENGTH.01'],
  make:m=>{
   const [s,y,x]=m.r.shuffle([...NAMES]).slice(0,3),order=m.r.shuffle([0,1,2]);
   const hs=[4,6,8],heights=order.map(r=>hs[r]),names=[s,y,x],who=order.map(r=>names[r]);
   const clue=m.variant(2)?`${y} is shorter than ${x}.`:`${x} is taller than ${y}.`;
   const pic=figure(`Three children standing in a row, numbered 1, 2 and 3 from the left. Their heights are ${heights.join(', ')} units.`,
    heights.flatMap((h,i)=>[{k:'poly' as const,p:rect(i*2,0,1.2,h),fill:'a' as const},{k:'text' as const,at:[i*2+.6,-.9] as Pt,t:String(i+1)}]));
   const ctx=[`${s} is the shortest.`,clue];
   const steps:[string,string?][]=[[`${s} is the shortest, so ${s} is the shortest bar.`],[`${y} is shorter than ${x}, so ${y} is the middle one and ${x} is the tallest.`],[`Shortest: ${s}. Middle: ${y}. Tallest: ${x}.`]];
   if(m.variant(2)===0){
    const t=m.r.pick(names),pos=who.indexOf(t)+1;
    return m.choose({ask:`At which number is ${t} standing?`,answer:String(pos),context:ctx,picture:pic,clue:'Put the children in order from the shortest to the tallest. Then match them with the bars.',start:`${s} is the shortest. Find the shortest bar first.`,
     steps:[...steps.slice(0,2),[`${t} is at the bar numbered ${pos}.`]],
     slips:[1,2,3].filter(p=>p!==pos).map(p=>({value:String(p),slip:'the place of another child was given',say:'That is where another child stands. Put all three names in order of height first.'}))},['1','2','3']);
   }
   const pos=m.r.int(1,3),t=who[pos-1];
   return m.choose({ask:`Who is standing at number ${pos}?`,answer:t,context:ctx,picture:pic,clue:'Put the children in order from the shortest to the tallest. Then match them with the bars.',start:`${s} is the shortest. Find the shortest bar first.`,
    steps:[...steps.slice(0,2),[`The bar numbered ${pos} belongs to ${t}.`]],
    slips:names.filter(n=>n!==t).map(n=>({value:n,slip:'the name of another child was chosen',say:'Check the clues again. Which child is shortest, which is in the middle and which is tallest?'}))},names);
  }},
 {id:'p1-two-make-ten',family:'new:bond-pick',from:[49519],title:'Which two numbers make 10?',objective:'Find the two numbers in a list that add up to a number such as 10.',skillIds:['P1.S.AS.03'],
  make:m=>{
   const target=m.r.pick([10,10,10,10,9,8,12,15]),hi=target-1;
   const set=m.until(()=>distinct(m,5,1,hi),l=>{let c=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(l[i]+l[j]===target)c++;return c===1;});
   const pairs:[number,number][]=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([Math.min(set[i],set[j]),Math.max(set[i],set[j])]);
   const fmt=(p:[number,number])=>`${p[0]} and ${p[1]}`,good=pairs.find(p=>p[0]+p[1]===target)!,wrong=m.r.shuffle(pairs.filter(p=>p[0]+p[1]!==target)).slice(0,3);
   return m.choose({ask:`Which two numbers make ${target}?`,answer:fmt(good),context:[`Here are five numbers: ${set.join(', ')}.`],
    clue:`Look for two numbers that add up to ${target}.`,start:`Pick one number, say ${set[0]}. How many more make ${target}? Is that number in the list?`,
    steps:[[`Try a number and find what it needs to make ${target}.`],[`${good[0]} needs ${good[1]} to make ${target}.`,`${good[0]} + ${good[1]} = ${target}`],[`${good[0]} and ${good[1]} are both in the list.`]],
    slips:wrong.map(p=>({value:fmt(p),slip:'two numbers were picked that do not make the total',say:`${p[0]} + ${p[1]} = ${p[0]+p[1]}. Look for a pair that adds up to ${target}.`}))},wrong.map(fmt));
  }},
 {id:'p1-read-clock',family:'new:read-clock',from:[10551],title:'What time does the clock show?',objective:'Read the time on a clock face at o’clock, half past and five-minute times.',skillIds:['P1.S.TIME.01'],
  make:m=>{
   const v=m.variant(3),h=m.r.int(1,12),mm=v===0?0:v===1?30:m.r.pick([5,10,15,20,25,35,40,45,50,55]),min=(h%12)*60+mm,ans=fmtTime(min);
   const at=(x:number)=>x%12||12;
   const wrong=v===0?[fmtTime(at(h+1)*60),fmtTime(at(h-1)*60),fmtTime((at(h)%12)*60+30)]:v===1?[`${h} o’clock`,`half past ${at(h+1)}`,`half past ${at(h-1)}`]:[fmtTime((at(mm/5)%12)*60+h*5%60),fmtTime((at(h+1)%12)*60+mm),fmtTime((at(h-1)%12)*60+mm)];
   const hand=mm===0?`The long hand points to 12 and the short hand points to ${h}.`:mm===30?`The long hand points to 6 and the short hand is between ${h} and ${at(h+1)}.`:`The long hand points to ${mm/5} and the short hand is ${mm<30?`just after ${h}`:mm<50?`between ${h} and ${at(h+1)}`:`nearly at ${at(h+1)}`}.`;
   const pic=figure(`A clock face. ${hand}`,clockFace(min));
   return m.choose({ask:'What time does the clock show?',answer:ans,picture:pic,
    clue:'The short hand shows the hour. The long hand shows the minutes.',start:mm===0?'Look at the long hand. It points to 12.':mm===30?'Look at the long hand. It points to 6, halfway round the clock.':'Look at the long hand and count in fives from 12.',
    steps:[mm===0?['The long hand is at 12, so it is an o’clock time.']:mm===30?['The long hand is at 6, so it is half past.']:[`The long hand is at ${mm/5}. Count in fives to ${mm}.`,`${mm/5} × 5 = ${mm} minutes`],[`The short hand has passed ${h}.`],[`The time is ${ans}.`]],
    slips:wrong.map(w=>({value:w,slip:v===1&&w===`${h} o’clock`?'the long hand was ignored':'the hands were read wrongly',say:'Check both hands. The short hand tells the hour and the long hand tells the minutes.'}))},wrong);
  }},
 {id:'p1-share-equally',family:'new:share-equally',from:[10551],title:'Divide a number of things equally',objective:'Share a number of things equally into groups, or put the same number in each group, and count the result.',skillIds:['P1.S.MD.02'],
  make:m=>{
   const [item,place,one]=m.r.pick([['fish','tanks','tank'],['sweets','bags','bag'],['stickers','pages','page'],['apples','baskets','basket'],['pencils','boxes','box']]);
   const g=m.r.int(2,5),each=m.r.int(2,Math.floor(20/g)),total=g*each;
   if(m.variant(2)===0)
    return m.ask({ask:`How many ${item} are in each ${one}?`,answer:each,unit:item,context:[`There are ${total} ${item}. They are put equally into ${g} ${place}.`],picture:{type:'counters',count:total},
     clue:'Share one at a time into each group until all are used, or find the number that makes the total when it is counted that many times.',start:`Give one ${item.replace(/s$/,'')} to each of the ${g} ${place}. Keep going until there are none left.`,
     steps:[[`Share the ${total} ${item} equally into ${g} ${place}.`],[`Each ${one} gets ${each}.`,`${g} groups of ${each} = ${total}`]],
     slips:[{value:total,slip:'the total was given',say:`${total} is all the ${item}. Find how many go in one ${one}.`},{value:g,slip:'the number of groups was given',say:`${g} is the number of ${place}. Find how many ${item} go in each one.`}]});
   return m.ask({ask:`How many ${place} are needed?`,answer:g,unit:place,context:[`There are ${total} ${item}. ${each} ${item} are put in each ${one}.`],picture:{type:'counters',count:total},
    clue:'Make groups of the same size until all the things are used. Count the groups.',start:`Make a group of ${each}. Then make another group of ${each}. Keep going.`,
    steps:[[`Make groups of ${each} from ${total}.`],[`There are ${g} groups of ${each}.`,`${total} ÷ ${each} = ${g}`]],
    slips:[{value:each,slip:'the number in each group was given',say:`${each} is the number in each ${one}. Count how many groups of ${each} you can make.`},{value:total,slip:'the total was given',say:`${total} is all the ${item}. Count how many groups of ${each} there are.`}]});
  }},
 {id:'p1-two-groups-leave',family:'new:two-groups-leave',from:[26047],title:'Two groups leave: how many left and how many remain?',objective:'Add two numbers that went away, then take their total away from the number at first.',skillIds:['P1.S.AS.02','P1.S.AS.05'],
  make:m=>{
   const sc=m.r.pick([{who:'pupils',place:'the canteen',a:'girls',b:'boys',go:'went to the library'},{who:'children',place:'the hall',a:'girls',b:'boys',go:'went home'},{who:'people',place:'the bus',a:'men',b:'women',go:'got off'},{who:'birds',place:'the tree',a:'sparrows',b:'doves',go:'flew away'}]);
   const [t,p,q]=m.until(()=>[m.r.int(40,99),m.r.int(6,25),m.r.int(6,25)],([t,p,q])=>t-p-q>=10&&p!==q);
   return m.pair({ask:`(a) How many ${sc.who} ${sc.go}? (b) How many ${sc.who} were left?`,context:[`There were ${t} ${sc.who} in ${sc.place} at first.`,`${p} ${sc.a} and ${q} ${sc.b} ${sc.go}.`],
    clue:'First add the two groups that left. Then take that total away from the number at first.',start:`Add ${p} and ${q} to find how many left in all.`,
    steps:[['(a) Add the two groups that left.',`${p} + ${q} = ${p+q}`],['(b) Take them away from the number at first.',`${t} − ${p+q} = ${t-p-q}`]]},[p+q,t-p-q],[`(a) ${sc.who} that left`,`(b) ${sc.who} left behind`]);
  }},
 {id:'p1-tens-ones-name',family:'new:tens-ones-name',from:[55171],title:'Write numbers from tens and ones and from number names',objective:'Write a number from its tens and ones, or match a number to its name in words.',skillIds:['P1.S.WN.02','P1.S.WN.03'],
  make:m=>{
   const v=m.variant(3),t=m.r.int(2,9),o=v===2?m.r.int(1,9):m.r.int(0,9),n=t*10+o;
   if(v===0)return m.ask({ask:`Write ${t} tens ${o} ${o===1?'one':'ones'} as a number.`,answer:n,
    clue:'The tens digit is the number of tens. The ones digit is the number of ones.',start:`Write ${t} for the tens and ${o} for the ones, side by side.`,
    steps:[[`${t} tens is ${t*10}.`],[`${t*10} and ${o} ones make ${n}.`,`${t*10} + ${o} = ${n}`]],
    slips:[{value:o*10+t,slip:'the tens and ones were swapped',say:`That puts the ${o} in the tens place. The tens digit comes first.`}]});
   if(v===1){
    const o2=m.r.int(1,9),t2=m.r.int(2,9),k=t2*10+o2;
    const swap=o2*10+t2,wrong=[swap,k-10,k+10,k-1,k+1].filter((x,i,a)=>x>=20&&x<=99&&x!==k&&a.indexOf(x)===i).slice(0,3);
    return m.choose({ask:`Which is the number name for ${k}?`,answer:words(k),
     clue:'Say the tens word first, then the ones word.',start:`${k} is ${t2} tens and ${o2} ones. The tens word is ${TENS[t2]}.`,
     steps:[[`The tens digit is ${t2}, so the tens word is ${TENS[t2]}.`],[`The ones digit is ${o2}, so the ones word is ${ONES[o2]}.`],[`${k} is written as ${words(k)}.`]],
     slips:wrong.map(w=>({value:words(w),slip:'a different number name was chosen',say:`That is the name for ${w}. Check the tens word and the ones word.`}))},wrong.map(words));
   }
   return m.ask({ask:`Write ${words(n)} as a number.`,answer:n,
    clue:'The tens word tells the tens digit. The ones word tells the ones digit.',start:`The tens word is ${TENS[t]}. What digit shows that many tens?`,
    steps:[[`${TENS[t]} means ${t} tens.`],[`${ONES[o]} means ${o} ones.`],[`${t} tens and ${o} ones make ${n}.`]],
    slips:[{value:o*10+t,slip:'the tens and ones were swapped',say:'Check which digit goes in the tens place. The tens word comes first.'}]});
  }},
 {id:'p1-story-left',family:'new:story-left',from:[57798,12622],title:'How many are left or not?',objective:'Take one part away from a group to find how many are left or how many do not match.',skillIds:['P1.S.AS.02'],
  make:m=>{
   const n=m.r.pick(NAMES),t=m.r.int(8,20),k=m.r.int(2,t-3);
   if(m.variant(2)===0){
    const sc=m.r.pick([{o:'eggs',a:'bought',l:'broke',q:'are not broken'},{o:'cookies',a:'baked',l:'ate',q:'are left'},{o:'balloons',a:'had',l:'popped',q:'are not popped'},{o:'pencils',a:'bought',l:'lost',q:'are left'}]);
    return m.ask({ask:`How many ${sc.o} ${sc.q}?`,answer:t-k,unit:sc.o,context:[`${n} ${sc.a} ${t} ${sc.o}.`,`${n} ${sc.l} ${k} of the ${sc.o}.`],
     clue:'Take away the ones that are gone from the ones at first.',start:`Start with ${t}. Take away ${k}.`,
     steps:[[`${n} starts with ${t}.`],[`Take ${k} away from ${t}.`,`${t} − ${k} = ${t-k}`]],slips:[{value:t+k,slip:'the numbers were added',say:'Some were taken away, so the number gets smaller. Take away, do not add.'},{value:k,slip:'the number taken away was given',say:`${k} is the number that went. Find how many are left.`}]});
   }
   const sc=m.r.pick([{o:'hamsters',c:'brown'},{o:'rabbits',c:'white'},{o:'balloons',c:'red'},{o:'flowers',c:'yellow'}]);
   return m.ask({ask:`How many of the ${sc.o} are not ${sc.c}?`,answer:t-k,unit:sc.o,context:[`${n} has ${t} ${sc.o}.`,`${k} of the ${sc.o} are ${sc.c}.`],
    clue:'The ones that are not the colour are the rest. Take the ones that are the colour away from all of them.',start:`Start with ${t}. Take away the ${k} that are ${sc.c}.`,
    steps:[[`${k} of the ${t} ${sc.o} are ${sc.c}.`],[`Take the ${sc.c} ones away from all the ${sc.o}.`,`${t} − ${k} = ${t-k}`]],slips:[{value:k,slip:`the number that are ${sc.c} was given`,say:`${k} are ${sc.c}. Find how many are not.`},{value:t+k,slip:'the numbers were added',say:'Take the number away from all of them. Do not add.'}]});
  }},
 {id:'p1-find-other-part',family:'new:find-other-part',from:[24608],title:'Find the other part when the total is known',objective:'Take one known part away from the total to find the other part.',skillIds:['P1.S.AS.02','P1.S.AS.03'],
  make:m=>{
   const t=m.r.int(40,99),k=m.until(()=>m.r.int(12,t-12),x=>x!==t-x);
   if(m.variant(2)===0){
    const [a,b]=two(m.r),o=m.r.pick(['stamps','marbles','stickers','beads']);
    return m.ask({ask:`How many ${o} does ${a} have?`,answer:t-k,unit:o,context:[`${a} and ${b} have ${t} ${o} altogether.`,`${b} has ${k} ${o}.`],
     clue:'The two parts make the total. Take the part you know away from the total.',start:`The total is ${t}. One part is ${k}. Take ${k} away from ${t}.`,
     steps:[[`The total is ${t} and ${b}’s part is ${k}.`],[`Take ${b}’s part away from the total.`,`${t} − ${k} = ${t-k}`]],slips:[{value:t+k,slip:'the numbers were added',say:`${t} is already the total of both. Take ${b}’s part away.`},{value:k,slip:'the known part was given',say:`${k} is ${b}’s part. Find ${a}’s part.`}]});
   }
   const sc=m.r.pick([['pupils','boys','girls'],['children','girls','boys'],['people','women','men']]);
   return m.ask({ask:`How many ${sc[2]} are there?`,answer:t-k,unit:sc[2],context:[`There are ${t} ${sc[0]} in a room.`,`${k} of them are ${sc[1]}. The rest are ${sc[2]}.`],
    clue:'The two parts make the total. Take the part you know away from the total.',start:`The total is ${t}. One part is ${k}. Take ${k} away from ${t}.`,
    steps:[[`The total is ${t} and ${k} are ${sc[1]}.`],[`Take the ${sc[1]} away from all of them.`,`${t} − ${k} = ${t-k}`]],slips:[{value:t+k,slip:'the numbers were added',say:'The total is already everyone. Take one part away.'},{value:k,slip:'the known part was given',say:`${k} is the number of ${sc[1]}. Find the number of ${sc[2]}.`}]});
  }},
 {id:'p1-more-than-then-total',family:'new:more-than-total',from:[55784,55794],title:'Use “more than” to find one number, then the total',objective:'Use “more than” to find one child’s number, then add to find how many they have altogether.',skillIds:['P1.S.AS.02','P1.S.AS.05'],
  make:m=>{
   const [a,b]=two(m.r),o=m.r.pick(['stickers','marbles','cards','stamps']),d=m.r.int(2,9),k=m.r.int(12,45),up=m.variant(2)===1;
   const other=up?k+d:k-d,total=k+other;
   return m.pair({ask:`(a) How many ${o} does ${b} have? (b) How many ${o} do they have altogether?`,context:[`${a} has ${k} ${o}.`,up?`${b} has ${d} more ${o} than ${a}.`:`${a} has ${d} more ${o} than ${b}.`],
    clue:up?`${b} has more, so add ${d} to ${a}’s number.`:`${b} has fewer, so take ${d} away from ${a}’s number.`,start:`Find ${b}’s number first. Then add the two numbers.`,
    steps:[[`(a) Find ${b}’s number.`,up?`${k} + ${d} = ${other}`:`${k} − ${d} = ${other}`],[`(b) Add the two numbers.`,`${k} + ${other} = ${total}`]]},[other,total],[`(a) ${b}’s ${o}`,'(b) altogether']);
  }},
 {id:'p1-add-three-story',family:'new:add-three-story',from:[67437],title:'Add three numbers in a story',objective:'Add two groups and then some more, all within 100.',skillIds:['P1.S.AS.05'],
  make:m=>{
   const [a,b,c]=m.until(()=>[m.r.int(10,40),m.r.int(10,40),m.r.int(5,19)],([a,b,c])=>a+b+c<=99);
   if(m.variant(2)===0){
    const n=m.r.pick(NAMES),sc=m.r.pick([['English','Chinese','books'],['red','blue','beads'],['picture','story','books']]);
    return m.ask({ask:`How many ${sc[2]} does ${n} have now?`,answer:a+b+c,unit:sc[2],context:[`${n} has ${a} ${sc[0]} ${sc[2]} and ${b} ${sc[1]} ${sc[2]}.`,`${n} gets ${c} more ${sc[2]}.`],
     clue:'Add the two groups first. Then add the ones that came later.',start:`Add ${a} and ${b} first.`,
     steps:[['Add the first two groups.',`${a} + ${b} = ${a+b}`],['Add the ones that came later.',`${a+b} + ${c} = ${a+b+c}`]],slips:[{value:a+b,slip:'the last group was left out',say:`${n} gets ${c} more, so add them too.`},{value:a+b-c,slip:'the last group was taken away',say:'More are added, so the number gets bigger. Add them.'}]});
   }
   return m.ask({ask:'How many children are in the hall now?',answer:a+b+c,unit:'children',context:[`There are ${a} boys and ${b} girls in a hall.`,`${c} more children come in.`],
    clue:'Add the boys and girls first. Then add the children who came in.',start:`Add ${a} and ${b} first.`,
    steps:[['Add the boys and the girls.',`${a} + ${b} = ${a+b}`],['Add the children who came in.',`${a+b} + ${c} = ${a+b+c}`]],slips:[{value:a+b,slip:'the last group was left out',say:`${c} more children came in, so add them too.`},{value:a+b-c,slip:'the last group was taken away',say:'More came in, so the number gets bigger. Add them.'}]});
  }},
 {id:'p1-groups-sentence',family:'new:groups-sentence',from:[67422],title:'Which sentence matches the groups?',objective:'Read groups of dots and choose the “groups of” or repeated addition sentence that matches.',skillIds:['P1.S.MD.01'],
  make:m=>{
   const [g,s]=m.until(()=>[m.r.int(2,5),m.r.int(2,5)],([g,s])=>g!==s&&g*s<=25);
   const items:FigureItem[]=[];const w=s*.9+.4;
   for(let i=0;i<g;i++){items.push({k:'poly',p:rect(i*(w+.5),0,w,1.4),fill:'paper'});for(let j=0;j<s;j++)items.push({k:'circle',c:[i*(w+.5)+.5+j*.9,.7],r:.32,fill:'d'});}
   const pic=figure(`${g} boxes in a row. Each box has ${s} dots.`,items);
   const rep=(k:number,x:number)=>Array(k).fill(x).join(' + ');
   if(m.variant(2)===0){
    const sentence=(a:number,b:number)=>`${a} groups of ${b}`,ans=sentence(g,s),wrong=[...new Set([sentence(s,g),sentence(g+1,s),sentence(g,s+1),sentence(g,g+1),sentence(g+1,s+1)])].filter(x=>x!==ans).slice(0,3);
    return m.choose({ask:'Which sentence matches the picture?',answer:ans,picture:pic,clue:'Count the boxes. Then count the dots in one box.',start:'Count the boxes. That is the number of groups. Then count the dots in one box.',
     steps:[[`There are ${g} boxes.`],[`Each box has ${s} dots.`],[`The sentence is ${ans}.`]],
     slips:[{value:wrong[0],slip:'the number of groups and the number in each group were swapped',say:'The first number is how many groups there are. The second number is how many are in each group.'}]},wrong);
   }
   const ans=rep(g,s),wrong=[...new Set([rep(s,g),rep(g+1,s),rep(g,s+1),rep(g,g+1)])].filter(x=>x!==ans).slice(0,3);
   return m.choose({ask:'Which addition sentence matches the picture?',answer:ans,picture:pic,clue:'Each box is one group. Write the number in one box for each box.',start:'Count the dots in one box. Write that number once for each box.',
    steps:[[`Each box has ${s} dots.`],[`There are ${g} boxes, so write ${s} ${g} times.`,`${ans} = ${g*s}`]],
    slips:[{value:wrong[0],slip:'the number of groups and the number in each group were swapped',say:'Write the number of dots in one box, once for each box.'}]},wrong);
  }},
];
export default define(1,PATTERNS);
