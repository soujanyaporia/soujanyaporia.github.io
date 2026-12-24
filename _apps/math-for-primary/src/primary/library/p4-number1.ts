import {define,type Pattern} from './define';
import {NAMES,num,plain,two,type Slip} from '../core/kit';

/** Primary 4 number questions: changes to a difference, transfers, counting arrangements, rates, ages and rounding. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const GOODS=['marbles','stickers','cards','stamps','beads','coins'];
const ord=(n:number)=>{const t=n%100,s=t>=11&&t<=13?'th':({1:'st',2:'nd',3:'rd'} as Record<number,string>)[n%10]??'th';return `${n}${s}`;};
const list=(a:(string|number)[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const near=(x:number,u:number)=>Math.floor((x+u/2)/u)*u;

const PATTERNS:Pattern[]=[
 {id:'p4-n1-gap-after-changes',family:'whole-numbers:F012',from:[34418,855],title:'The difference after both amounts change',objective:'Work out how the gap between two amounts changes when each amount goes up or down.',skillIds:['P3.S.AS.01'],
  make:m=>{
   const [a,b]=two(m.r),it=m.r.pick(GOODS),v=m.variant(3),first=`${a} had ${'$D'} more ${it} than ${b}.`;
   const ask=`How many more ${it} does ${a} have now than ${b}?`;
   if(v===0){
    const [d,x,y]=m.until(()=>[m.r.int(800,2900),m.r.int(150,900),m.r.int(150,900)],([,x,y])=>Math.abs(x-y)>=60);
    const ans=d+x-y;
    return m.ask({ask,answer:ans,context:[first.replace('$D',num(d)),`Then ${a} bought ${num(x)} more ${it} and ${b} bought ${num(y)} more ${it}.`],
     clue:'The gap grows when the one who has more gets more, and shrinks when the one who has less gets more.',start:`Begin with the gap of ${num(d)}. Does ${a}'s gain make it bigger or smaller? Does ${b}'s gain?`,
     steps:[[`${a} bought ${num(x)} more, so the gap grows.`,`${num(d)} + ${num(x)} = ${num(d+x)}`],[`${b} bought ${num(y)} more, so the gap shrinks.`,`${num(d+x)} − ${num(y)} = ${num(ans)}`]],
     slips:[slip(d+x+y,'both gains were added to the gap','Only the gain of the one with more makes the gap bigger. The other gain makes it smaller.'),slip(d-x+y,'the gains were used the wrong way round',`${a} had more at first, so ${a}'s gain makes the gap bigger.`)]});
   }
   if(v===1){
    const [d,r]=m.until(()=>[m.r.int(800,2900),m.r.int(100,2500)],([d,r])=>d-r>=100);
    const ans=d-r;
    return m.ask({ask,answer:ans,context:[first.replace('$D',num(d)),`Then ${a} gave away ${num(r)} ${it}.`],
     clue:'When the one who has more gives some away, the gap gets smaller by that amount.',start:`${a} has ${num(r)} fewer ${it}. ${b} still has the same number.`,
     steps:[[`${a} had ${num(d)} more at first.`,`${num(d)}`],[`The gap shrinks by the ${num(r)} that ${a} gave away.`,`${num(d)} − ${num(r)} = ${num(ans)}`]],
     slips:[slip(d+r,'the amount given away was added','Giving away makes the number smaller, so the gap shrinks.'),slip(r,'the amount given away was reported','That is what was given away. Take it from the gap.')]});
   }
   const [d,x,y]=m.until(()=>[m.r.int(1200,2900),m.r.int(150,900),m.r.int(150,900)],([d,x,y])=>Math.abs(x-y)>=60&&d-x>100);
   const ans=d-x+y;
   return m.ask({ask,answer:ans,context:[first.replace('$D',num(d)),`Then ${a} gave away ${num(x)} ${it} and ${b} gave away ${num(y)} ${it}.`],
    clue:'The one who has more loses some, so the gap shrinks. The one who has less loses some, so the gap grows.',start:`Begin with the gap of ${num(d)}. Think about each loss one at a time.`,
    steps:[[`${a} gave away ${num(x)}, so the gap shrinks.`,`${num(d)} − ${num(x)} = ${num(d-x)}`],[`${b} gave away ${num(y)}, so the gap grows.`,`${num(d-x)} + ${num(y)} = ${num(ans)}`]],
    slips:[slip(d-x-y,'both amounts were taken from the gap','Only the larger group losing some makes the gap smaller. The smaller group losing some makes it bigger.'),slip(d+x-y,'the losses were used the wrong way round',`${a} had more at first, so ${a}'s loss makes the gap smaller.`)]});
  }},
 {id:'p4-n1-transfer-multiple',family:'four-operations:F014',from:[105695,51700],title:'Give some so that they are equal',objective:'Find how many to give away so that two amounts are equal, or differ by a stated number, using the fact that giving changes the gap by twice as much.',skillIds:['P3.S.AS.01','P4.S.MD.01'],
  make:m=>{
   const [a,b]=two(m.r),it=m.r.pick(GOODS),v=m.variant(3);
   if(v<2){
    const k=m.r.pick([4,5,6]),B=m.r.int(60,450)*2,A=k*B,diff=A-B,ans=diff/2;
    const context=v===0?[`${a} has ${k} times as many ${it} as ${b}.`,`${b} has ${num(B)} ${it}.`]:[`${a} has ${num(A)} ${it}.`,`${a} has ${k} times as many ${it} as ${b}.`];
    const steps=v===0?[[`Find how many ${a} has.`,`${k} × ${num(B)} = ${num(A)}`]]:[[`Find how many ${b} has.`,`${num(A)} ÷ ${k} = ${num(B)}`]];
    return m.ask({ask:`How many ${it} must ${a} give to ${b} so that they have the same number?`,answer:ans,context,
     clue:'Each one given moves from one person to the other, so the gap closes by two for every one given.',start:v===0?`First find how many ${it} ${a} has.`:`First find how many ${it} ${b} has.`,
     steps:[...steps,['Find the gap between them.',`${num(A)} − ${num(B)} = ${num(diff)}`],['Giving half the gap makes them equal.',`${num(diff)} ÷ 2 = ${num(ans)}`]] as [string,string][],
     slips:[slip(diff,'the whole gap was given away','If all of the gap is given, the other person will have more. Give half of it.'),slip(A,'the answer found was how many the first person has','That is how many one of them has. Find the gap, then halve it.')]});
   }
   const [B,g,x]=[m.r.int(500,1500),m.r.int(40,300),m.r.int(100,700)],A=B+g+2*x;
   return m.ask({ask:`How many ${it} must ${a} give to ${b} so that ${a} has ${g} more ${it} than ${b}?`,answer:x,context:[`${a} has ${num(A)} ${it} and ${b} has ${num(B)} ${it}.`],
    clue:'Giving one moves one from the first person to the second, so the gap shrinks by two each time.',start:`Find how big the gap is now. How big should it be at the end?`,
    steps:[['Find the gap now.',`${num(A)} − ${num(B)} = ${num(A-B)}`],['Find how much the gap must shrink.',`${num(A-B)} − ${g} = ${num(A-B-g)}`],['Each one given shrinks the gap by 2.',`${num(A-B-g)} ÷ 2 = ${num(x)}`]],
    slips:[slip(A-B-g,'the gap was not halved','Each one given makes the gap shrink by 2, so halve the amount the gap must shrink.'),slip((A-B)/2,'they were made equal instead of leaving the stated gap',`${a} must still have ${g} more at the end.`)]});
  }},
 {id:'p4-n1-count-arrangements',family:'whole-numbers:F030',from:[105710],title:'How many numbers can be made?',objective:'Count the numbers that can be made from digit cards by multiplying the choices for each place.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const name=m.r.pick(NAMES),v=m.variant(2),[n,r]=v===0?m.r.pick([[3,3],[4,3],[4,2],[5,2],[4,4]]):m.r.pick([[3,3],[4,4],[4,3],[5,3]]);
   const digits=v===0?m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,n):[0,...m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,n-1)];
   const shown=m.r.shuffle(digits),choices:number[]=[];for(let i=0;i<r;i++)choices.push(v===1&&i===0?n-1:n-i);
   const ans=choices.reduce((x,y)=>x*y,1),plainWays=Array.from({length:r},(_,i)=>n-i).reduce((x,y)=>x*y,1);
   return m.ask({ask:`How many different ${r}-digit numbers can ${name} make ${r===n?'using all the cards':`using ${r} of the cards`}?`,answer:ans,
    context:[`${name} has ${n} digit cards: ${list(shown)}.`,`A card can be used only once in a number.${v===1?' A number cannot start with the digit 0.':''}`],
    clue:'Count the choices for one place at a time. Each card used leaves one fewer choice for the next place.',start:v===1?`For the first place, the card 0 cannot be used. How many cards are left to choose from?`:`For the first place, any of the ${n} cards can be used. How many choices are left for the next place?`,
    steps:[[v===1?`The first place cannot be 0, so there are ${n-1} choices.`:`The first place can use any of the ${n} cards.`,`${choices[0]}`],[`Each place after that has one fewer choice. Multiply the choices for the ${r} places.`,choices.join(' × ')+` = ${ans}`]],
    slips:v===1?[slip(plainWays,'numbers starting with 0 were counted','A number cannot start with 0, so the first place has one fewer choice.')]:[slip(choices.reduce((x,y)=>x+y,0),'the choices were added','The choices for each place go together, so multiply them.')]});
  }},
 {id:'p4-n1-animals-left-fraction',family:'new:animals-sold-fraction',from:[44970],title:'Animals left, with some of one kind sold',objective:'Use the fraction of a group that is left or sold to find how many of one kind were sold.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const [A,B]=m.r.pick([['goats','cows'],['hens','ducks'],['sheep','horses']]),v=m.variant(2);
   if(v===0){
    const k=m.r.pick([3,4,5]),left=m.r.int(20,50),T=k*left,g=m.r.int(10,T-left-12),c=T-left-g;
    return m.ask({ask:`How many ${B} were sold?`,answer:c,context:[`A farm had ${T} ${A} and ${B} altogether.`,`${g} ${A} and some ${B} were sold. After that, 1/${k} of all the animals were left.`],
     clue:'First find how many animals were sold. Then take away the ones whose number you know.',start:`Find 1/${k} of ${T} to see how many animals were left.`,
     steps:[['Find how many animals were left.',`${T} ÷ ${k} = ${left}`],['Find how many animals were sold.',`${T} − ${left} = ${T-left}`],[`Take away the ${A} that were sold.`,`${T-left} − ${g} = ${c}`]],
     slips:[slip(T-left,`the ${A} sold were not taken away`,`That is all the animals sold. ${g} of them were ${A}.`),slip(left,'the number of animals left was given','That is how many animals were left. Find how many were sold.')]});
   }
   const [p,q]=m.r.pick([[2,3],[3,4],[2,5],[3,5]]),unit=m.r.int(12,30),T=q*unit,sold=p*unit,g=m.r.int(8,sold-12),c=sold-g;
   return m.ask({ask:`How many ${B} were sold?`,answer:c,context:[`A farm had ${T} ${A} and ${B} altogether.`,`${g} ${A} and some ${B} were sold. In all, ${p}/${q} of the animals on the farm were sold.`],
    clue:'Find the number of animals sold from the fraction. Then take away the ones whose number you know.',start:`Find ${p}/${q} of ${T}.`,
    steps:[['Find 1 part.',`${T} ÷ ${q} = ${unit}`],['Find the animals sold.',`${p} × ${unit} = ${sold}`],[`Take away the ${A} that were sold.`,`${sold} − ${g} = ${c}`]],
    slips:[slip(sold,`the ${A} sold were not taken away`,`That is all the animals sold. ${g} of them were ${A}.`),slip(T-sold,'the animals left were found','That is how many were left. Find how many were sold.')]});
  }},
 {id:'p4-n1-two-rates-total',family:'four-operations:F008',from:[27588],title:'Two kinds with a total of legs, wheels or money',objective:'Suppose every one is the first kind, then use the extra to find how many are the other kind.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(18,40),hi=m.r.int(6,n-6),askHigh=m.r.chance(.5);
   let low:string,high:string,r1:number,r2:number,context:string[],unitWord:string,total:number,askLabel:string[];
   if(v===0){[low,high]=m.r.pick([['ducks','cows'],['hens','goats'],['chickens','rabbits']]);r1=2;r2=4;total=r1*n+(r2-r1)*hi;unitWord='legs';context=[`There are ${n} animals on a farm. Some are ${low} and the rest are ${high}.`,`The animals have ${total} legs altogether.`];askLabel=[`How many ${low} are there?`,`How many ${high} are there?`];}
   else if(v===1){[r1,r2]=m.r.pick([[2,5],[1,4],[3,5],[2,6]]);low=`$${r1}`;high=`$${r2}`;total=r1*n+(r2-r1)*hi;unitWord='dollars';context=[`${n} children each gave either $${r1} or $${r2} to a charity fund.`,`They gave $${num(total)} altogether.`];askLabel=[`How many children gave $${r1}?`,`How many children gave $${r2}?`];}
   else{[low,high]=['bicycles','tricycles'];r1=2;r2=3;total=r1*n+(r2-r1)*hi;unitWord='wheels';context=[`A shop has ${n} bicycles and tricycles in all.`,`They have ${total} wheels altogether.`];askLabel=[`How many ${low} are there?`,`How many ${high} are there?`];}
   const ans=askHigh?hi:n-hi,extra=total-r1*n,d=r2-r1;
   return m.ask({ask:askHigh?askLabel[1]:askLabel[0],answer:ans,context,
    clue:'Suppose every one is the first kind. Then the extra shows how many are the other kind.',start:v===1?`If all ${n} children gave $${r1}, how much would that be?`:`If every ${v===0?'animal':'vehicle'} were one of the first kind, how many ${unitWord} would there be?`,
    steps:[[`Suppose all ${n} are the first kind, with ${r1} each.`,`${n} × ${r1} = ${r1*n}`],['Find the extra to be explained.',`${num(total)} − ${r1*n} = ${num(extra)}`],[`Each of the other kind adds ${d} more.`,`${num(extra)} ÷ ${d} = ${hi}`],...(askHigh?[]:[['The rest are the first kind.',`${n} − ${hi} = ${n-hi}`] as [string,string]])],
    slips:[slip(extra,'the extra was not divided','Each of the other kind adds only '+d+' more, so divide the extra by '+d+'.'),slip(askHigh?n-hi:hi,'the other kind was found','Check which kind the question asks about.')]});
  }},
 {id:'p4-n1-groups-in-groups',family:'four-operations:F017',from:[63986],title:'Packets in each box',objective:'Divide a total into smaller groups and then share those groups equally among larger groups.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const [it,pk,box,one]=m.r.pick([['marbles','packets','boxes','box'],['sweets','bags','cartons','carton'],['pencils','packs','tins','tin']]),v=m.variant(2),s=m.r.int(4,9),p=m.r.int(10,60),B=m.r.int(2,6),T=s*p*B;
   if(v===0)return m.ask({ask:`How many ${pk} are in each ${one}?`,answer:p,context:[`There are ${num(T)} ${it} in ${B} ${box}. Each ${one} has the same number of ${it}.`,`The ${it} in each ${one} are packed into ${pk} of ${s}.`],
    clue:'Share the total among the large groups first, or find the number of small groups first. Both ways reach the same answer.',start:`Find how many ${it} are in one ${one}.`,
    steps:[[`Find the ${it} in each ${one}.`,`${num(T)} ÷ ${B} = ${num(T/B)}`],[`Find the ${pk} in each ${one}.`,`${num(T/B)} ÷ ${s} = ${p}`]],
    slips:[slip(T/B,`the ${it} in each ${one} were given`,`That is the number of ${it}. The question asks about ${pk}.`),slip(T/s,`all the ${pk} were counted`,`That is for all ${B} ${box}. Share it among them.`)]});
   return m.ask({ask:`How many ${box} are needed to hold all the ${pk}?`,answer:B,context:[`${num(T)} ${it} are packed into ${pk} of ${s}.`,`Each ${one} holds ${p} ${pk}, and every ${one} is full.`],
    clue:'Find the number of small groups first. Then see how many large groups they fill.',start:`Find how many ${pk} there are altogether.`,
    steps:[[`Find the number of ${pk}.`,`${num(T)} ÷ ${s} = ${num(T/s)}`],[`Find the number of ${box}.`,`${num(T/s)} ÷ ${p} = ${B}`]],
    slips:[slip(T/s,`the number of ${pk} was given`,`That is the number of ${pk}. Now see how many ${box} they fill.`),slip(T/p,'the total was divided by the wrong number',`Divide by ${s} first to find the ${pk}.`)]});
  }},
 {id:'p4-n1-order-from-comparisons',family:'whole-numbers:F024',from:[32408,89390],title:'Who has the most? Put them in order',objective:'Join clues of the form "has more" or "has fewer" to put people in order.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const it=m.r.pick(['stamps','cards','stickers','marbles']),v=m.variant(3);
   const world=m.until(()=>{
    const chain=m.r.shuffle(NAMES).slice(0,4),rel=[0];const clues:string[]=[];
    for(let i=0;i<3;i++){const d=m.r.int(2,18)*5,up=m.r.chance(.5),cur=chain[i],next=chain[i+1];rel.push(rel[i]+(up?d:-d));
     clues.push(up?(m.r.chance(.5)?`${next} has ${d} more ${it} than ${cur}.`:`${cur} has ${d} fewer ${it} than ${next}.`):(m.r.chance(.5)?`${next} has ${d} fewer ${it} than ${cur}.`:`${cur} has ${d} more ${it} than ${next}.`));}
    return {chain,rel,clues:m.r.shuffle(clues)};
   },w=>new Set(w.rel).size===4);
   const sorted=world.chain.map((n,i)=>({n,r:world.rel[i]})).sort((x,y)=>x.r-y.r).map(x=>x.n);
   const steps:[string,string][]=[[`Take ${world.chain[0]} as the starting point and move along the clues.`,world.chain.map((n,i)=>`${n} ${world.rel[i]>=0?'+':'−'}${Math.abs(world.rel[i])}`).join(', ')]];
   const start=`Pick one person as 0. Then use each clue to say how many more or fewer another person has.`;
   if(v<2){
    const most=v===0,ans=most?sorted[3]:sorted[0];
    return m.choose({ask:`Who has the ${most?'most':'fewest'} ${it}?`,answer:ans,context:world.clues,clue:'Use the clues to place every person on one line, from fewest to most.',start,steps:[...steps,[`The one at the ${most?'top':'bottom'} is ${ans}.`,ans]]},sorted.filter(x=>x!==ans));
   }
   const ans=sorted.join(', '),sw=(a:string[],i:number)=>{const c=[...a];[c[i],c[i+1]]=[c[i+1],c[i]];return c.join(', ');};
   return m.choose({ask:`Put the children in order, from the one with the fewest ${it} to the one with the most.`,answer:ans,context:world.clues,clue:'Use the clues to place every person on one line, from fewest to most.',start,steps:[...steps,['Write the names from the smallest number to the largest.',ans]]},[[...sorted].reverse().join(', '),sw(sorted,0),sw(sorted,1),sw(sorted,2)]);
  }},
 {id:'p4-n1-array-from-position',family:'whole-numbers:F036',from:[61745],title:'How many in the whole array?',objective:'Use a position counted from both ends to find the number of rows and columns, then multiply.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const name=m.r.pick(NAMES),v=m.variant(2),R=m.r.int(6,20),C=m.r.int(6,20),a=m.r.int(2,R-1),b=R+1-a,c=m.r.int(2,C-1),d=C+1-c;
   const context=v===0?[`${name} sits in a hall. Every row has the same number of seats.`,`Her seat is in the ${ord(a)} row from the front and the ${ord(b)} row from the back. In her row, it is the ${ord(c)} seat from the left and the ${ord(d)} seat from the right.`]
    :[`${name} stands in a school assembly. The pupils stand in rows, and every row has the same number of pupils.`,`${name} is the ${ord(a)} from the front and the ${ord(b)} from the back of a line going front to back. In ${name}'s row, ${name} is the ${ord(c)} from the left and the ${ord(d)} from the right.`];
   return m.ask({ask:v===0?'How many seats are there in the hall?':'How many pupils are there in the assembly?',answer:R*C,context,
    clue:'The person counted from both ends is counted twice, so count once less than the two numbers added.',start:`Find the number of rows first. The row of ${name} is counted from the front and from the back.`,
    steps:[['Find the number of rows. The same row is counted twice.',`${a} + ${b} − 1 = ${R}`],['Find the number in each row.',`${c} + ${d} − 1 = ${C}`],['Multiply rows by the number in each row.',`${R} × ${C} = ${R*C}`]],
    slips:[slip((a+b)*(c+d),'the person was counted twice in each direction','The person is counted from both ends, so take away 1 in each direction.'),slip(R+C,'the rows and columns were added','Rows and columns make an array, so multiply them.')]});
  }},
 {id:'p4-n1-units-then-round',family:'new:units-then-round',from:[110055],title:'Work with hundreds or tens, then round',objective:'Write a number given in hundreds, tens or thousands in full, calculate, and then round the answer.',skillIds:['P4.S.WN.02'],
  make:m=>{
   const v=m.variant(3),[unit,u]=m.r.pick([['hundreds',100],['thousands',1000],['tens',10]] as [string,number][]);
   const make=()=>{const c=m.r.int(u===1000?3:12,u===1000?30:u===100?60:90),big=c*u,x=m.r.int(Math.max(20,Math.round(big/8)),Math.round(big*.8));return {c,big,x};};
   const w=m.until(()=>({...make(),rd:m.r.pick([10,100])}),z=>{const val=v===0?z.big-z.x:v===1?z.big+z.x:z.big+z.x;const a=near(val,z.rd);return z.rd<=z.big/20&&val%z.rd!==z.rd/2&&z.x%10!==0&&a!==u&&a!==z.c&&a!==z.x&&a!==z.big;});
   const {c,big,x,rd}=w,exact=v===0?big-x:big+x,ans=near(exact,rd),word=rd===10?'ten':'hundred';
   const ask=v===0?`Subtract ${num(x)} from ${c} ${unit}. Round off the answer to the nearest ${word}.`:`Add ${num(x)} to ${c} ${unit}. Round off the answer to the nearest ${word}.`;
   const op=v===0?'−':'+';
   return m.ask({ask,answer:ans,clue:'Write the amount in full first. Then do the sum, and round at the end.',start:`Find ${c} ${unit} as a number: ${c} × ${num(u)}.`,
    steps:[[`Write ${c} ${unit} in full.`,`${c} × ${num(u)} = ${num(big)}`],[v===0?'Subtract.':'Add.',`${num(big)} ${op} ${num(x)} = ${num(exact)}`],[`Round to the nearest ${word}. Look at the digit to the right of the ${word}s place.`,`${num(exact)} → ${num(ans)}`]],
    slips:[slip(exact,'the answer was not rounded',`Round the answer to the nearest ${word}.`),slip(Math.abs(c-x),`the ${unit} were not changed into a number`,`${c} ${unit} is ${num(big)}, not ${c}.`)]});
  }},
 {id:'p4-n1-giving-times-as-many',family:'whole-numbers:F013',from:[855,30090],title:'After giving some, one has times as many',objective:'Use the total, or the new difference, with the number of times as many to find an amount before or after a transfer.',skillIds:['P4.S.MD.03','P4.S.DEC.05'],
  make:m=>{
   const [a,b]=two(m.r),v=m.variant(4);
   if(v<3){
    const it=m.r.pick(['stamps','stickers','cards','marbles']),k=m.r.pick([3,4,5]),e=m.r.int(20,90)*2,g=m.r.int(30,120),T=(k+1)*e,aFirst=e+g,bFirst=k*e-g;
    const ask=[`How many ${it} did ${a} have in the end?`,`How many ${it} did ${b} have at first?`,`How many ${it} did ${a} have at first?`][v],ans=[e,bFirst,aFirst][v];
    const steps:[string,string][]=[[`The total stays the same. In the end ${a} has 1 unit and ${b} has ${k} units.`,`1 + ${k} = ${k+1} units`],[`Find 1 unit: ${a}'s ${it} in the end.`,`${num(T)} ÷ ${k+1} = ${num(e)}`]];
    if(v===1)steps.push([`Find ${b}'s ${it} in the end.`,`${k} × ${num(e)} = ${num(k*e)}`],[`${b} received ${g} from ${a}. Take them away.`,`${num(k*e)} − ${g} = ${num(bFirst)}`]);
    if(v===2)steps.push([`${a} gave away ${g}. Add them back.`,`${num(e)} + ${g} = ${num(aFirst)}`]);
    return m.ask({ask,answer:ans,context:[`${a} and ${b} had ${num(T)} ${it} altogether.`,`After ${a} gave ${g} ${it} to ${b}, ${b} had ${k} times as many ${it} as ${a}.`],
     clue:'Giving things away does not change the total. Use the total and the number of units at the end.',start:`At the end, ${a} has 1 unit and ${b} has ${k} units. How many units is that altogether?`,steps,
     slips:[slip(e,'the amount in the end was given','That is the amount in the end. Check the question: is it at first or in the end?'),slip(k*e,`${b}'s amount in the end was given`,`That is ${b}'s amount in the end. Undo the ${g} that were given.`),slip(e-g,'the amount given was taken off the wrong way',`${a} gave away ${g}, so before that ${a} had more.`)]});
   }
   const k=m.r.pick([3,4,5]),bEnd=m.r.int(30,120)/10,t=m.r.int(5,25)/10,d=Math.round(((k-1)*bEnd-2*t)*10)/10,gap=Math.round((d+2*t)*10)/10;
   return m.ask({ask:'What is the mass of rice in Bag B in the end?',answer:bEnd,unit:'kg',context:[`Bag A has ${plain(d)} kg more rice than Bag B.`,`Then ${plain(t)} kg of rice was taken out of Bag B and poured into Bag A. After that, the mass of rice in Bag A was ${k} times the mass of rice in Bag B.`],
    clue:'Moving rice from B to A changes the gap by twice the amount moved.',start:`Moving ${plain(t)} kg makes A heavier by ${plain(t)} kg and B lighter by ${plain(t)} kg.`,
    steps:[['The gap grows by twice the amount moved.',`${plain(d)} + ${plain(t)} + ${plain(t)} = ${plain(gap)}`],[`In the end, A is ${k} times B, so the gap is ${k-1} units.`,`${k} − 1 = ${k-1}`],['Find 1 unit: the mass of Bag B in the end.',`${plain(gap)} ÷ ${k-1} = ${plain(bEnd)}`]],
    slips:[slip(gap,'the gap was not divided into units','The gap is '+(k-1)+' units. Divide it to find 1 unit.'),slip(Math.round((bEnd+t)*10)/10,'the mass at first was found',`That is Bag B before ${plain(t)} kg was taken out. The question asks for the end.`)]});
  }},
 {id:'p4-n1-estimate-rounded',family:'whole-numbers:F035',from:[89387,105729],title:'Estimate by rounding each number first',objective:'Round each number to the stated place, then add, subtract or multiply the rounded numbers.',skillIds:['P4.S.WN.03'],
  make:m=>{
   const v=m.variant(3),ok=(x:number,u:number)=>x%u!==u/2&&x%u!==0;
   if(v===0){
    const [x,y]=m.until(()=>[m.r.int(1200,9800),m.r.int(11,89)],([x,y])=>ok(x,10)&&ok(y,10)&&x%10!==5),rx=near(x,10),ry=near(y,10);
    return m.ask({ask:`Estimate ${num(x)} × ${y} by first rounding each number to the nearest ten.`,answer:rx*ry,clue:'Round each number first. Then multiply the rounded numbers.',start:`Round ${num(x)} to the nearest ten and round ${y} to the nearest ten.`,
     steps:[[`Round ${num(x)} to the nearest ten.`,`${num(x)} → ${num(rx)}`],[`Round ${y} to the nearest ten.`,`${y} → ${ry}`],['Multiply the rounded numbers.',`${num(rx)} × ${ry} = ${num(rx*ry)}`]],
     slips:[slip(x*y,'the exact answer was found','An estimate uses the rounded numbers.'),slip(rx*y,'only one number was rounded','Round both numbers before multiplying.')]});
   }
   if(v===1){
    const [x,y]=m.until(()=>[m.r.int(21,79),m.r.int(21,79)],([x,y])=>x%10!==5&&y%10!==5),[a]=two(m.r),rx=near(x,10),ry=near(y,10),what=m.r.pick(['beads','stickers','cards']);
    return m.ask({ask:`About how many ${what} are there altogether? Round each number to the nearest ten to estimate.`,answer:rx*ry,context:[`${a} has ${x} packets of ${what}. Each packet has ${y} ${what}.`],
     clue:'Round each number to the nearest ten, then multiply.',start:`Round ${x} and ${y} to the nearest ten.`,steps:[[`Round ${x} and ${y} to the nearest ten.`,`${x} → ${rx}, ${y} → ${ry}`],['Multiply the rounded numbers.',`${rx} × ${ry} = ${num(rx*ry)}`]],
     slips:[slip(x*y,'the exact answer was found','An estimate uses the rounded numbers.'),slip(rx+ry,'the rounded numbers were added','Packets of items means multiply.')]});
   }
   const [x,y]=m.until(()=>[m.r.int(3100,9900),m.r.int(1100,2900)],([x,y])=>ok(x,100)&&ok(y,100)&&x%100!==50&&y%100!==50&&x-y>1500),rx=near(x,100),ry=near(y,100);
   return m.ask({ask:`Estimate ${num(x)} − ${num(y)} by first rounding each number to the nearest hundred.`,answer:rx-ry,clue:'Round each number first. Then subtract the rounded numbers.',start:`Round ${num(x)} and ${num(y)} to the nearest hundred.`,
    steps:[[`Round ${num(x)} to the nearest hundred.`,`${num(x)} → ${num(rx)}`],[`Round ${num(y)} to the nearest hundred.`,`${num(y)} → ${num(ry)}`],['Subtract the rounded numbers.',`${num(rx)} − ${num(ry)} = ${num(rx-ry)}`]],
    slips:[slip(x-y,'the exact answer was found','An estimate uses the rounded numbers.'),slip(rx-y,'only one number was rounded','Round both numbers before subtracting.')]});
  }},
 {id:'p4-n1-years-to-age-total',family:'four-operations:F011',from:[30263,54853],title:'When will their ages add up to a number?',objective:'Find the number of years until the total of some ages reaches a target, using the fact that each year adds one to every age.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r);
   if(v===0){
    const x=m.r.int(3,14),y=m.r.int(3,14),yrs=m.r.int(2,12),T=x+y+2*yrs;
    return m.ask({ask:`In how many years will the total of their ages be ${T}?`,answer:yrs,unit:'years',context:[`${a} is ${x} years old. ${b} is ${y} years old.`],clue:'Each year, both ages go up by 1, so the total goes up by the number of people.',start:`Find the total of their ages now: ${x} + ${y}.`,
     steps:[['Find the total now.',`${x} + ${y} = ${x+y}`],['Find how much the total must grow.',`${T} − ${x+y} = ${T-x-y}`],['The total grows by 2 each year.',`${T-x-y} ÷ 2 = ${yrs}`]],
     slips:[slip(T-x-y,'the growth was not divided by 2','Both ages go up each year, so the total grows by 2 each year.')]});
   }
   if(v===1){
    const x=m.r.int(5,12),gap=m.r.int(2,7),y=x+gap,yrs=m.r.int(3,10),T=x+y+2*yrs;
    return m.ask({ask:`In how many years will the sum of their ages be ${T}?`,answer:yrs,unit:'years',context:[`${a} is ${x} years old. ${b} is ${gap} years older than ${a}.`],clue:'Find both ages now. Then see how much the total goes up each year.',start:`Find ${b}'s age first: ${x} + ${gap}.`,
     steps:[[`Find ${b}'s age now.`,`${x} + ${gap} = ${y}`],['Find the total now.',`${x} + ${y} = ${x+y}`],['Find how much the total must grow.',`${T} − ${x+y} = ${T-x-y}`],['The total grows by 2 each year.',`${T-x-y} ÷ 2 = ${yrs}`]],
     slips:[slip(T-x-y,'the growth was not divided by 2','Both ages go up each year, so the total grows by 2 each year.'),slip((T-x)/2,'the age of the older child was left out',`Add ${b}'s age, which is ${gap} more than ${a}'s.`)]});
   }
   const [p,q,r]=m.r.shuffle(NAMES).slice(0,3),x=m.r.int(4,13),y=m.r.int(4,13),z=m.r.int(4,13),yrs=m.r.int(2,8),T=x+y+z+3*yrs;
   return m.ask({ask:`In how many years will the total of their ages be ${T}?`,answer:yrs,unit:'years',context:[`${p} is ${x} years old, ${q} is ${y} years old and ${r} is ${z} years old.`],clue:'Each year, every age goes up by 1, so the total goes up by the number of children.',start:`Find the total of their ages now.`,
    steps:[['Find the total now.',`${x} + ${y} + ${z} = ${x+y+z}`],['Find how much the total must grow.',`${T} − ${x+y+z} = ${T-x-y-z}`],['The total grows by 3 each year.',`${T-x-y-z} ÷ 3 = ${yrs}`]],
    slips:[slip(T-x-y-z,'the growth was not divided by 3','All three ages go up each year, so the total grows by 3 each year.'),slip((T-x-y-z)/2,'the total was thought to grow by 2','There are three children, so the total grows by 3 each year.')]});
  }},
];
export default define(4,PATTERNS);
