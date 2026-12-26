import {define,type Pattern} from './define';
import {figure,type FigureItem} from './figure';
import {NAMES,two,count,type Step} from '../core/kit';

/** Primary 1 question types, fourth set: rows counted from both ends, linked amounts, days and groups, ages and legs. */
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const TH=(n:number)=>`${n}th`;

const PATTERNS:Pattern[]=[
 {id:'p1-row-size-both-ends',family:'read:p1-002',from:[35564,62489],title:'How many in the row? Count from both ends',objective:'Use one child\u2019s place counted from each end of a row, or the children around that child, to find how many children are in the row.',skillIds:['P1.S.WN.06','P1.S.AS.05'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r);
   if(v===0){
    const a=m.r.int(2,8),b=m.r.int(2,8),n=a+b-1;
    return m.ask({ask:'How many children are in the row?',answer:n,unit:'children',
     context:[`${A} is standing in a row of children. ${A} is ${ORD[a-1]} from the left. ${A} is also ${ORD[b-1]} from the right.`],
     clue:`The children on the left of ${A}, ${A}, and the children on the right of ${A} make the whole row. Do not count ${A} twice.`,start:`${A} is ${ORD[a-1]} from the left, so ${a-1} children are on the left of ${A}.`,
     steps:[[`Count the children on the left of ${A}.`,`${a} − 1 = ${a-1}`],[`Count the children on the right of ${A}.`,`${b} − 1 = ${b-1}`],[`Add the two sides and ${A}.`,`${a-1} + ${b-1} + 1 = ${n}`]],
     slips:[{value:a+b,slip:`${A} was counted twice`,say:`${A} is counted from the left and from the right. Count ${A} only once, so take away 1.`},{value:Math.max(a,b),slip:'only one end was used',say:`Counting from one end stops at ${A}. There are more children past ${A}.`}]});
   }
   if(v===1){
    const k=m.r.int(3,12),n=k+2;
    return m.ask({ask:'How many children are in the row?',answer:n,unit:'children',
     context:[`${A} is at the left end of a row. ${B} is at the right end of the same row. There are ${k} children between ${A} and ${B}.`],
     clue:`The children between ${A} and ${B} are not the whole row. ${A} and ${B} are in the row too.`,start:`Start with the ${k} children between ${A} and ${B}.`,
     steps:[[`Count the children between.`,`${k}`],[`Add ${A} and ${B}.`,`${k} + 1 + 1 = ${n}`]],
     slips:[{value:k,slip:`only the children between were counted`,say:`${A} and ${B} are in the row too. Add them.`},{value:k+1,slip:'only one end child was added',say:`There is a child at each end. Add both of them.`}]});
   }
   const a=m.r.int(2,9),k=m.r.int(1,9),n=a+k,kids=k===1?'1 child is':`${k} children are`;
   return m.ask({ask:'How many children are in the queue?',answer:n,unit:'children',
    context:[`${A} is ${ORD[a-1]} in a queue, counting from the front. ${kids} behind ${A}.`],
    clue:`The children in front of ${A}, ${A}, and the children behind ${A} make the whole queue.`,start:`${A} is ${ORD[a-1]}, so ${A} and the ${a-1} children in front make ${a} children.`,
    steps:[[`Count ${A} and the children in front of ${A}.`,`${a}`],[`Add the children behind ${A}.`,`${a} + ${k} = ${n}`]],
    slips:[{value:k,slip:'only the children behind were counted',say:`The children in front of ${A} and ${A} are in the queue too.`},{value:n-1,slip:`${A} was left out of the count`,say:`${A} is in the queue. Count ${A} too.`}]});
  }},
 {id:'p1-linked-amounts',family:'read:p1-004',from:[11154,21543],title:'For every some of one thing there are some of another',objective:'Use a fixed pairing such as “for every 3 pens, 1 free pen” to find how many of one thing go with a given amount of the other.',skillIds:['P1.S.MD.01','P1.S.AS.05'],
  make:m=>{
   const N=m.r.pick(NAMES),s=m.variant(3);
   const [a,b]=m.r.pick([[2,1],[3,1],[3,2],[4,1],[4,2],[4,3],[5,2],[5,3],[5,1],[2,3]]);
   const k=m.until(()=>m.r.int(2,7),x=>x*Math.max(a,b)<=40);
   const second=m.variant(2)===1,g=k*(second?b:a),ans=k*(second?a:b);
   let context:string[],ask:string,unit:string;
   if(s===0){
    context=[`${N} puts sweets and chocolates into a bag. For every ${a} sweets, ${N} puts in ${count(b,'chocolate')}.`,second?`${N} puts in ${g} chocolates.`:`${N} puts in ${g} sweets.`];
    ask=second?`How many sweets does ${N} put in?`:`How many chocolates does ${N} put in?`;unit=second?'sweets':'chocolates';
   }else if(s===1){
    context=[`For every ${a} pens ${N} buys, the shop gives ${N} ${count(b,'free pen')}.`,second?`${N} gets ${g} free pens.`:`${N} buys ${g} pens.`];
    ask=second?`How many pens did ${N} buy?`:`How many free pens does ${N} get?`;unit=second?'pens':'free pens';
   }else{
    context=[`A baker uses ${a} cups of flour for every ${count(b,'egg')}.`,second?`The baker uses ${g} eggs.`:`The baker uses ${g} cups of flour.`];
    ask=second?'How many cups of flour does the baker use?':'How many eggs does the baker use?';unit=second?'cups of flour':'eggs';
   }
   const given=second?b:a,want=second?a:b;
   return m.ask({ask,answer:ans,unit,context,
    clue:'The two amounts always go up together by the same steps. Find how many steps there are.',start:`One step is ${a} and ${b}. See how many steps make ${g}.`,
    steps:[[`Each step adds ${given} to the amount you know. Find the number of steps.`,`${g} ÷ ${given} = ${k}`],[`Each step adds ${want} to the other amount.`,`${k} × ${want} = ${ans}`]],
    slips:[{value:g+want-given,slip:'only one more lot was added',say:'The pairing repeats again and again. Keep adding lot after lot until you reach the amount you know.'},{value:k,slip:'the number of steps was given as the answer',say:`${k} is how many steps there are. Each step is ${want}.`}]});
  }},
 {id:'p1-amount-over-days',family:'read:p1-008',from:[45628,49905],title:'The same amount every day over some days',objective:'Turn a span such as a week or Monday to Friday into a number of days, then find the total of a daily amount, with or without a starting amount.',skillIds:['P1.S.MD.01','P1.S.AS.05'],
  make:m=>{
   const N=m.r.pick(NAMES),kind=m.r.int(0,2),withStart=m.variant(2)===1;
   const span=m.r.pick([{t:'for one week',e:'after one week',days:7},{t:'from Monday to Friday',e:'after Friday',days:5},{t:'from Monday to Wednesday',e:'after Wednesday',days:3},{t:'from Tuesday to Saturday',e:'after Saturday',days:5},{t:'from Thursday to Sunday',e:'after Sunday',days:4},{t:'from Friday to Sunday',e:'after Sunday',days:3}]);
   const [d,s]=m.until(()=>[m.r.int(2,5),m.r.int(3,9)],([d,s])=>d*span.days+(withStart?s:0)<=40);
   const total=d*span.days+(withStart?s:0);
   const K=[
    {plain:`${N} reads ${d} pages of a book every day ${span.t}.`,ask:`How many pages does ${N} read altogether?`,start:[`${N} has already read ${s} pages of a book.`,`${N} reads ${d} more pages every day ${span.t}.`],askS:`How many pages has ${N} read in all ${span.e}?`,unit:'pages'},
    {plain:`${N} gets ${d} stickers every day ${span.t}.`,ask:`How many stickers does ${N} get altogether?`,start:[`${N} has ${s} stickers.`,`${N} gets ${d} more stickers every day ${span.t}.`],askS:`How many stickers does ${N} have in all ${span.e}?`,unit:'stickers'},
    {plain:`${N} saves $${d} every day ${span.t}.`,ask:`How much does ${N} save altogether?`,start:[`${N} has $${s} in a money box.`,`${N} puts in $${d} more every day ${span.t}.`],askS:`How much money is in the money box ${span.e}?`,unit:'dollars'}][kind];
   const steps:Step[]=[[`Count the days ${span.t.replace(/^for /,'in ')}.`,`${span.days} days`],[`Multiply the amount each day by the number of days.`,`${d} × ${span.days} = ${d*span.days}`]];
   if(withStart)steps.push(['Add the amount at the start.',`${s} + ${d*span.days} = ${total}`]);
   return m.ask({ask:withStart?K.askS:K.ask,answer:total,unit:K.unit,context:withStart?K.start:[K.plain],
    clue:'First work out how many days there are. Then find the amount for all those days.',start:`${span.t.startsWith('for')?'A week has 7 days.':'Count each day by name.'} Find the number of days first.`,
    steps,slips:[{value:d,slip:'the days were not used',say:'The amount is for each day. Find the number of days and multiply.'},{value:d*(span.days-1)+(withStart?s:0),slip:'one day was missed',say:'Count both the first and the last day.'},...(withStart?[{value:d*span.days,slip:'the starting amount was left out',say:'Add the amount there was at the start.'}]:[])]});
  }},
 {id:'p1-most-under-limit',family:'read:p1-009',from:[60670,44062],title:'The most there can be under a limit, in groups',objective:'List the numbers that fit the groups, with or without some left over, and choose the greatest one that is still under the limit.',skillIds:['P1.S.MD.01','P1.S.WN.04'],
  make:m=>{
   const N=m.r.pick(NAMES),thing=m.r.pick(['marbles','stickers','erasers','beads','stamps','buttons']),withLeft=m.variant(2)===1;
   const g=m.r.int(3,6),r=withLeft?m.r.int(1,g-1):0;
   const L=m.until(()=>m.r.int(16,39),L=>{let top=0;for(let x=L-1;x>0;x--)if(x%g===r){top=x;break;}return top>=10&&top<L-1;});
   let top=0;for(let x=L-1;x>0;x--)if(x%g===r){top=x;break;}
   const list:number[]=[];for(let x=top;x>=r&&list.length<4;x-=g)list.unshift(x);
   return m.ask({ask:`What is the greatest number of ${thing} that ${N} can have?`,answer:top,unit:thing,
    context:[`${N} has fewer than ${L} ${thing}. ${N} puts them in groups of ${g}${withLeft?` and has ${r} left over`:' with none left over'}.`],
    clue:`Make a list of the numbers that fit the groups. Then pick the greatest one that is less than ${L}.`,start:withLeft?`Count in groups of ${g} and add the ${r} left over each time.`:`Count in groups of ${g}, starting from ${g}.`,
    steps:[[withLeft?`List the numbers that are some groups of ${g} and ${r} more.`:`List the numbers you say when counting in ${g}s.`,list.join(', ')],[`The next one is ${top+g}, which is not less than ${L}.`],[`The greatest one less than ${L} is ${top}.`,`${top}`]],
    slips:[{value:top+g,slip:`a number that is not less than ${L} was chosen`,say:`The number must be fewer than ${L}.`},{value:L-1,slip:'the number just below the limit was used',say:'The number must fit the groups exactly. Check it in groups.'}]});
  }},
 {id:'p1-number-between-sums',family:'read:p1-011',from:[24597,32898],title:'The number between two bounds that must be worked out',objective:'Work out each bound from a sum or a take-away, then find the whole number that is between them.',skillIds:['P1.S.WN.04','P1.S.AS.05'],
  make:m=>{
   const lo=m.r.int(18,80),hi=lo+2,v=m.variant(3);
   const expr=(x:number)=>{if(m.r.int(0,1)===0){const a=m.r.int(3,x-3);return {t:`${a} + ${x-a}`,c:true};}const b=m.r.int(3,19);return {t:`${x+b} − ${b}`,c:true};};
   const plain=(x:number)=>({t:`${x}`,c:false});
   const L=v===2?plain(lo):expr(lo),H=v===1?plain(hi):expr(hi);
   const steps:Step[]=[];
   if(L.c)steps.push(['Work out the lower number.',`${L.t} = ${lo}`]);
   if(H.c)steps.push(['Work out the higher number.',`${H.t} = ${hi}`]);
   steps.push([`The number is greater than ${lo} and smaller than ${hi}.`,`${lo}, ${lo+1}, ${hi}`],[`The only number between them is ${lo+1}.`]);
   return m.ask({ask:'What number am I?',answer:lo+1,
    context:[`I am a number greater than ${L.t} but smaller than ${H.t}.`],
    clue:'Work out each sum or take-away first. Then find the number that is between the two answers.',start:`Work out ${L.c?L.t:H.t} first.`,
    steps,slips:[{value:lo,slip:'the lower number was given',say:`I am greater than ${lo}, so I am not ${lo}.`},{value:hi,slip:'the higher number was given',say:`I am smaller than ${hi}, so I am not ${hi}.`}]});
  }},
 {id:'p1-groups-built-first',family:'read:p1-013',from:[49904,56752],title:'Equal groups when the group size or count must be built',objective:'Add to find how many are in each group, or how many groups there are including the buyer, then multiply to find the total.',skillIds:['P1.S.MD.01','P1.S.AS.05'],
  make:m=>{
   const N=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [x,y,all]=m.r.pick([['apples','oranges','fruits'],['red beads','blue beads','beads'],['buns','tarts','cakes'],['red pens','blue pens','pens']]),[c,cs]=m.r.pick([['basket','baskets'],['box','boxes'],['bag','bags'],['tray','trays']]);
    const a=m.r.int(2,6),b=m.r.int(2,6),k=m.until(()=>m.r.int(2,5),k=>(a+b)*k<=40);
    return m.ask({ask:`How many ${all} are there altogether?`,answer:(a+b)*k,unit:all,
     context:[`${N} puts ${a} ${x} and ${b} ${y} into a ${c}. ${N} fills ${k} ${cs} in the same way.`],
     clue:`Each ${c} holds some of one kind and some of the other. Find how many are in one ${c}, then find ${k} of them.`,start:`Add ${a} and ${b} to find how many ${all} are in one ${c}.`,
     steps:[[`Find how many ${all} are in one ${c}.`,`${a} + ${b} = ${a+b}`],[`Multiply by the number of ${cs}.`,`${a+b} × ${k} = ${(a+b)*k}`]],
     slips:[{value:a+b,slip:`only one ${c} was counted`,say:`There are ${k} ${cs}. Find the total for all of them.`},{value:a*k,slip:`one kind was left out`,say:`Each ${c} has both kinds. Add them before you multiply.`}]});
   }
   const f=m.r.int(2,5),[thing,pack]=m.r.pick([['colour pencils','box'],['stickers','pack'],['erasers','bag'],['marbles','bag']]),s=m.until(()=>m.r.int(2,8),s=>(f+1)*s<=40);
   return m.ask({ask:`How many ${thing} do they buy altogether?`,answer:(f+1)*s,unit:thing,
    context:[`${N} and ${f} friends each buy one ${pack} of ${s} ${thing}.`],
    clue:`Count everyone who buys a ${pack}, including ${N}. Then find the total of equal groups.`,start:`${N} and ${f} friends: count how many children that is.`,
    steps:[[`Count the children, including ${N}.`,`${f} + 1 = ${f+1}`],[`Each child has ${s} ${thing}. Multiply.`,`${f+1} × ${s} = ${(f+1)*s}`]],
    slips:[{value:f*s,slip:`${N} was not counted`,say:`${N} buys a ${pack} too. Count ${N} with the friends.`},{value:s,slip:'only one pack was counted',say:'Every child buys one pack. Find the total.'}]});
  }},
 {id:'p1-age-at-another-time',family:'read:p1-014',from:[45623,57146],title:'Age last year, next year or some years ago',objective:'Count the years between two times and add or take away that many from a known age.',skillIds:['P1.S.AS.05','P1.S.AS.02'],
  make:m=>{
   const v=m.variant(4),adult=m.r.pick(['Grandma','Grandpa','Mr Lee','Mdm Koh','Uncle Raj']),kid=m.r.pick(NAMES);
   if(v===0){const A=m.r.int(30,85);return m.ask({ask:`How old will ${adult} be next year?`,answer:A+2,unit:'years old',context:[`${adult} was ${A} years old last year.`],
    clue:'Count the years from last year to next year. Then add them to the age.',start:'Last year, this year, next year: that is 2 years.',
    steps:[['From last year to next year is 2 years.'],['Add 2 years to the age.',`${A} + 2 = ${A+2}`]],slips:[{value:A+1,slip:'only 1 year was added',say:'This year is in between. From last year to next year is 2 years.'},{value:A,slip:'the age was repeated',say:'The age is for last year. Add the years that go by.'}]});}
   if(v===1){const A=m.r.int(8,12),n=m.r.int(2,5);return m.ask({ask:`How old was ${kid} ${n} years ago?`,answer:A-n,unit:'years old',context:[`${kid} is ${A} years old this year.`],
    clue:'Going back in time makes the age smaller. Take away the years.',start:`Take away ${n} from ${A}.`,
    steps:[['Years ago means before now, so the age was smaller.'],[`Take away ${n} years from the age.`,`${A} − ${n} = ${A-n}`]],slips:[{value:A+n,slip:'the years were added',say:'Years ago means before now. The age was smaller, so take away.'}]});}
   if(v===2){const A=m.r.int(6,12),n=m.r.int(2,6);return m.ask({ask:`How old will ${kid} be in ${n} years?`,answer:A+n,unit:'years old',context:[`${kid} is ${A} years old this year.`],
    clue:'Going forward in time makes the age bigger. Add the years.',start:`Add ${n} to ${A}.`,
    steps:[['Years from now means later, so the age will be bigger.'],[`Add ${n} years to the age.`,`${A} + ${n} = ${A+n}`]],slips:[{value:A-n,slip:'the years were taken away',say:'In the future the age is bigger, so add.'}]});}
   const A=m.r.int(32,90),who=m.r.pick([adult,kid]),B=who===kid?m.r.int(5,12):A;
   return m.ask({ask:`How old was ${who} last year?`,answer:B-2,unit:'years old',context:[`${who} will be ${B} years old next year.`],
    clue:'Count the years from next year back to last year. Then take them away.',start:'Next year, this year, last year: that is 2 years back.',
    steps:[['From next year back to last year is 2 years.'],['Take 2 years away from the age.',`${B} − 2 = ${B-2}`]],slips:[{value:B-1,slip:'only 1 year was taken away',say:'This year is in between. From next year to last year is 2 years.'},{value:B+2,slip:'the years were added',say:'Last year is before next year, so the age is smaller.'}]});
  }},
 {id:'p1-legs-find-one-kind',family:'read:p1-015',from:[55785,37780],title:'How many of one animal from the total legs',objective:'Find the legs of the animals that are known, take them from the total, and use the legs of one animal to find how many of the last kind there are.',skillIds:['P1.S.MD.01','P1.S.AS.05'],
  make:m=>{
   const N=m.r.pick(NAMES),LEG:Record<string,number>={cows:4,goats:4,pigs:4,chickens:2,ducks:2};
   const kinds=m.r.shuffle(Object.keys(LEG)),unk=kinds[0],[k1,k2]=m.until(()=>m.r.shuffle(Object.keys(LEG)).slice(0,2),([x,y])=>x!==unk&&y!==unk&&LEG[x]+LEG[y]<=8);
   const [c1,c2,u]=m.until(()=>[m.r.int(2,4),m.r.int(2,4),m.r.int(2,7)],([c1,c2,u])=>c1*LEG[k1]+c2*LEG[k2]+u*LEG[unk]<=40);
   const known=c1*LEG[k1]+c2*LEG[k2],T=known+u*LEG[unk];
   return m.ask({ask:`How many ${unk} does ${N} have?`,answer:u,unit:unk,
    context:[`${N} has ${c1} ${k1} and ${c2} ${k2} on a farm. ${N} also has some ${unk}.`,`All the animals have ${T} legs altogether.`],
    clue:'Find the legs of the animals you know. Take them away from the total. The legs left belong to the last kind.',start:`Start with the legs of the ${k1}.`,
    steps:[[`Find the legs of the ${k1}.`,`${c1} × ${LEG[k1]} = ${c1*LEG[k1]}`],[`Find the legs of the ${k2}.`,`${c2} × ${LEG[k2]} = ${c2*LEG[k2]}`],[`Take the known legs from the total.`,`${T} − ${known} = ${T-known}`],[`Each of the ${unk} has ${LEG[unk]} legs. Divide.`,`${T-known} ÷ ${LEG[unk]} = ${u}`]],
    slips:[{value:T-known,slip:'the legs left were not divided',say:`${T-known} is the number of legs. Each animal has ${LEG[unk]} legs.`},{value:T-c1-c2,slip:'the animals, not their legs, were taken away',say:'Take away the legs of the animals you know, not the number of animals.'}]});
  }},
 {id:'p1-split-count-and-total',family:'read:p1-016',from:[55180,68128],title:'How many of each kind from the number and the total',objective:'Use a fixed number of things and a total to find how many of each kind there are, by trying splits.',skillIds:['P1.S.MD.01','P1.S.AS.05'],
  make:m=>{
   const N=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [k1,k2,part,place]=m.r.pick([[['bicycle','bicycles',2],['tricycle','tricycles',3],'wheels','a shed'],[['stool','stools',3],['chair','chairs',4],'legs','a hall']]) as [[string,string,number],[string,string,number],string,string];
    const [s1,p1,w1]=k1,[s2,p2,w2]=k2,n=m.r.int(4,9),x=m.r.int(1,n-1),askIdx=m.r.int(0,1),asked=askIdx?k2:k1,other=askIdx?k1:k2;
    const T=asked[2]*x+other[2]*(n-x),lo=Math.min(w1,w2),hi=lo+1,hiName=w1>w2?p1:p2,askedHi=asked[2]===hi,extra=T-n*lo;
    const steps:Step[]=[[`Pretend all ${n} have ${lo} ${part}.`,`${n} × ${lo} = ${n*lo}`],[`Find how many ${part} more there really are.`,`${T} − ${n*lo} = ${extra}`],[`Each ${hiName.replace(/s$/,'')} has 1 more, so there are ${extra} ${hiName}.`]];
    if(!askedHi)steps.push([`The rest are ${asked[1]}.`,`${n} − ${extra} = ${x}`]);
    else steps[2]=[`Each ${hiName.replace(/s$/,'')} has 1 more, so there are ${extra} ${hiName}.`,`${extra}`];
    return m.ask({ask:`How many ${asked[1]} are there?`,answer:x,unit:asked[1],
     context:[`${N} counts ${n} ${p1} and ${p2} in ${place}.`,`A ${s1} has ${w1} ${part}. A ${s2} has ${w2} ${part}.`,`There are ${T} ${part} altogether.`],
     clue:`Pretend all of them have the smaller number of ${part}. Each one that really has more adds one more to the total.`,start:`Find how many ${part} there would be if all ${n} had ${lo} ${part}.`,
     steps,slips:[{value:n-x,slip:'the other kind was counted',say:`Check which kind the question asks about: ${asked[1]}.`},{value:T-n*lo===x?-1:T-n*lo,slip:'the extra were taken as the answer',say:`That is the number of ${hiName}. Check which kind is asked.`}]});
   }
   const [thing,bag]=m.r.pick([['apples','bags'],['stickers','envelopes'],['sweets','boxes']]),B=m.r.int(6,9),f=m.r.int(3,4),x=m.r.int(1,B-3),T=f+(B-1)+x;
   return m.ask({ask:`How many ${bag} have 2 ${thing}?`,answer:x,unit:bag,
    context:[`${N} puts ${T} ${thing} into ${B} ${bag}.`,`One of the ${bag} has ${f} ${thing}. Each of the other ${bag} has 1 or 2 ${thing}.`],
    clue:`Set the ${bag} with ${f} aside. Every other one has at least 1. Share out the extra.`,start:`${B} − 1 = ${B-1} ${bag} have 1 or 2 ${thing}.`,
    steps:[[`Take away the ${thing} in the special one.`,`${T} − ${f} = ${T-f}`],[`Give 1 to each of the other ${B-1} ${bag}.`,`${T-f} − ${B-1} = ${T-f-B+1}`],[`Each of those with 2 got one extra. So that many have 2.`,`${x}`]],
    slips:[{value:B-1-x,slip:`the ${bag} with 1 were counted`,say:`Check which ${bag} the question asks about: the ones with 2.`},{value:T-f,slip:'the number was not shared',say:`${T-f} ${thing} are in ${B-1} ${bag}. Find how many have 2.`}]});
  }},
 {id:'p1-rest-with-order-clues',family:'read:p1-017',from:[26791],title:'Split the rest using more and fewer',objective:'Take the known amount from the total and split the rest into one greater and one smaller part, using the clues.',skillIds:['P1.S.AS.05','P1.S.WN.04'],
  make:m=>{
   const thing=m.r.pick(['marbles','stickers','cards','beads']),v=m.variant(2);
   const a=v===0?m.r.int(4,9):2,R=v===0?a+2:m.r.int(8,16),T=a+R,big=R-1,small=1;
   const L=m.r.shuffle(['A','B','C']),K=L[0],G=L[1],S=L[2],ask=[G,S].sort(),vals:Record<string,number>={[G]:big,[S]:small};
   return m.pair({ask:`(a) How many ${thing} are in Box ${ask[0]}? (b) How many ${thing} are in Box ${ask[1]}?`,
    context:[`There are ${T} ${thing} in three boxes altogether. Every box has some.`,`Box ${K} has ${a} ${thing}.`,`Box ${G} has the greatest number. Box ${S} has the smallest number.`],
    clue:`Take the ${thing} in Box ${K} away. Split the rest into two parts, one more than ${a} and one fewer than ${a}.`,start:`${T} − ${a} = ${R} ${thing} are in the other two boxes.`,
    steps:[[`Find the ${thing} in the other two boxes.`,`${T} − ${a} = ${R}`],[`Box ${S} has fewer than ${a}, and at least 1. Box ${G} has more than ${a}. Only one split works.`,`${R} = ${big} + ${small}`],[`Box ${G} has ${big} and Box ${S} has ${small}.`]]},
    [vals[ask[0]],vals[ask[1]]],[`(a) Box ${ask[0]}`,`(b) Box ${ask[1]}`]);
  }},
 {id:'p1-undo-gain-and-loss',family:'read:p1-023',from:[68129],title:'Undo a gain and a loss to find the start',objective:'Work backwards from the end, adding back what was taken out and taking away what was put in, to find the amount before each change.',skillIds:['P1.S.AS.05','P1.S.AS.02'],
  make:m=>{
   const [A,B]=two(m.r),thing=m.r.pick(['balls','books','cars','pencils','stickers']),inFirst=m.variant(2)===0;
   const [p,q,e]=m.until(()=>[m.r.int(3,9),m.r.int(3,9),m.r.int(8,25)],([p,q,e])=>p!==q&&(inFirst?e+q-p:e-p+q)>=2);
   const start=inFirst?e+q-p:e-p+q,mid=inFirst?start+p:start-q;
   const ev=inFirst?[`${A} put in ${p} more ${thing}.`,`${B} took out ${q} ${thing}.`]:[`${B} took out ${q} ${thing}.`,`${A} put in ${p} more ${thing}.`];
   const lastEv=inFirst?`${B} took out ${q} ${thing}`:`${A} put in ${p} more ${thing}`;
   return m.pair({ask:`(a) How many ${thing} were in the box before ${lastEv.replace(' more','')}? (b) How many ${thing} were in the box at first?`,
    context:[`There were some ${thing} in a box at first.`,...ev,`In the end, there were ${e} ${thing} in the box.`],
    clue:'Work backwards from the end. Do the opposite of each change, last change first.',start:inFirst?`${B} took out ${q}, so before that there were ${q} more.`:`${A} put in ${p}, so before that there were ${p} fewer.`,
    steps:inFirst?[[`Undo what ${B} did: add back the ${q} taken out.`,`${e} + ${q} = ${mid}`],[`Undo what ${A} did: take away the ${p} put in.`,`${mid} − ${p} = ${start}`]]:[[`Undo what ${A} did: take away the ${p} put in.`,`${e} − ${p} = ${mid}`],[`Undo what ${B} did: add back the ${q} taken out.`,`${mid} + ${q} = ${start}`]]},
    [mid,start],['(a) Before the last change','(b) At first']);
  }},
 {id:'p1-equal-after-gift',family:'read:p1-024',from:[17771],title:'Equal amounts after a gift of a given size',objective:'Add the gift to the receiver to find the equal amount in the end, then use it to find the total or the giver\u2019s start.',skillIds:['P1.S.AS.05','P1.S.AS.01'],
  make:m=>{
   const [A,B]=two(m.r),thing=m.r.pick(['cars','stickers','marbles','cards']),a=m.r.int(4,25),t=m.r.int(2,9),end=a+t,v=m.variant(2);
   const ctx=[`${A} had ${a} ${thing} at first.`,`${B} gave ${A} ${t} ${thing}.`,`Then ${A} and ${B} had the same number of ${thing}.`];
   if(v===0)return m.pair({ask:`(a) In the end, how many ${thing} did ${A} have? (b) How many ${thing} did ${A} and ${B} have altogether in the end?`,context:ctx,
    clue:`${A} has the new amount after the gift. ${B} has the same number.`,start:`${A} had ${a} and got ${t} more.`,
    steps:[[`Add the gift to ${A}'s ${thing}.`,`${a} + ${t} = ${end}`],[`${B} has the same number, so double it.`,`${end} + ${end} = ${2*end}`]]},[end,2*end],[`(a) ${A}'s ${thing}`,'(b) Altogether']);
   return m.pair({ask:`(a) How many ${thing} did ${B} have at first? (b) How many ${thing} did ${A} and ${B} have altogether?`,context:ctx,
    clue:`${B} ends with the same number as ${A}. Then ${B} had ${t} more at first.`,start:`${A} ends with ${a} + ${t} = ${end} ${thing}.`,
    steps:[[`Find how many ${A} had in the end.`,`${a} + ${t} = ${end}`],[`${B} also has ${end} in the end. Add back the ${t} given away.`,`${end} + ${t} = ${end+t}`],[`The total does not change. Add what each had at first.`,`${a} + ${end+t} = ${a+end+t}`]]},[end+t,a+end+t],[`(a) ${B}'s ${thing} at first`,'(b) Altogether']);
  }},
 {id:'p1-pair-above-threshold',family:'read:p1-025',from:[19554],title:'Choose two numbers that add to more than a target',objective:'Test pairs of number cards to find the one whose total is above a stated amount.',skillIds:['P1.S.AS.05','P1.S.WN.04'],
  make:m=>{
   const N=m.r.pick(NAMES);
   const {cards,T}=m.until(()=>{const c=m.r.shuffle(Array.from({length:36},(_,i)=>i+5)).slice(0,6).sort((x,y)=>y-x),T=Math.ceil((c[0]+c[2])/5)*5;return {cards:c,T};},({cards:c,T})=>T<c[0]+c[1]&&T>=c[0]+c[2]&&T>=c[0]+c[2]);
   const ok=`${Math.min(cards[0],cards[1])} and ${Math.max(cards[0],cards[1])}`;
   const bad=m.r.shuffle([[1,2],[0,3],[2,3],[1,4],[3,4],[0,4],[1,3],[4,5]]).slice(0,3).map(([i,j])=>`${Math.min(cards[i],cards[j])} and ${Math.max(cards[i],cards[j])}`);
   return m.choose({ask:`Which two cards should ${N} pick?`,answer:ok,
    context:[`${N} picks two of these number cards. To win a prize, the two numbers must add up to more than ${T}.`],picture:{type:'pattern',items:m.r.shuffle(cards).map(String)},
    clue:`A big total needs big numbers. Add the pairs and compare each total with ${T}.`,start:`Try the two biggest cards first: ${cards[0]} + ${cards[1]}.`,
    steps:[[`Add the two biggest cards.`,`${cards[0]} + ${cards[1]} = ${cards[0]+cards[1]}`],[`Check the next best pair.`,`${cards[0]} + ${cards[2]} = ${cards[0]+cards[2]}, which is not more than ${T}.`],[`Only ${ok} gives a total more than ${T}.`]],
    slips:[{value:bad[0],slip:'a pair with a total that is too small was chosen',say:`Add the two cards. Is the total more than ${T}?`}]},bad);
  }},
 {id:'p1-hidden-behind-box',family:'read:p1-026',from:[51589],title:'How many are hidden behind the box?',objective:'Use the place of the star next to a box, counted from a marked end, to find how many stars the box hides.',skillIds:['P1.S.WN.06','P1.S.AS.02'],
  make:m=>{
   const fromLeft=m.variant(2)===0,p=m.r.int(5,10),vis=m.r.int(1,3),after=m.r.int(0,2),h=p-1-vis,N=vis+h+1+after;
   const X=(i:number)=>fromLeft?i:N-1-i;
   const items:FigureItem[]=[];
   for(let i=0;i<N;i++)if(i<vis||i>=vis+h)items.push({k:'text',at:[X(i),0],t:'★',big:true});
   const x0=Math.min(X(vis),X(vis+h-1))-.45,x1=Math.max(X(vis),X(vis+h-1))+.45;
   items.push({k:'poly',p:[[x0,-.55],[x1,-.55],[x1,.55],[x0,.55]],fill:'c'},{k:'text',at:[(x0+x1)/2,0],t:'box'});
   items.push({k:'text',at:[X(vis+h),1.05],t:TH(p)});
   const sx=fromLeft?-.7:N-.3;
   items.push({k:'text',at:[sx,-1],t:'start'},{k:'line',p:fromLeft?[[sx-.3,-1.5],[sx+.5,-1.5]]:[[sx+.3,-1.5],[sx-.5,-1.5]],arrow:true});
   const side=fromLeft?'left':'right';
   return m.ask({ask:'How many stars are behind the box?',answer:h,unit:'stars',
    context:[`A box is in front of some stars. Counting from the ${side}, the star next to the box is ${ORD[p-1]}.`],
    picture:figure(`A row of stars with a box hiding some of them. The star next to the box is marked ${TH(p)}, counting from the ${side} end. ${vis} ${vis===1?'star is':'stars are'} seen between the ${side} end and the box.`,items),
    clue:`The ${ORD[p-1]} star has ${p-1} stars before it. Some of those can be seen. The rest are behind the box.`,start:`${p-1} stars come before the ${ORD[p-1]} star. Count the ones you can see before the box.`,
    steps:[[`Find how many stars are before the ${ORD[p-1]} star.`,`${p} − 1 = ${p-1}`],[`Take away the ${vis===1?'star':vis+' stars'} you can see.`,`${p-1} − ${vis} = ${h}`]],
    slips:[{value:p-vis,slip:'the marked star was counted as hidden',say:`The ${ORD[p-1]} star is not behind the box. Only the stars before it are.`},{value:p-1,slip:'the stars that can be seen were counted as hidden',say:'Some of those stars are in the picture. Take them away.'}]});
  }},
 {id:'p1-groups-of-groups',family:'read:p1-028',from:[68841],title:'Groups of groups, step by step',objective:'Find how many are in all the groups, then use that to find a second total.',skillIds:['P1.S.MD.01'],
  make:m=>{
   const [o,i,e]=m.until(()=>[m.r.int(2,4),m.r.int(2,4),m.r.int(2,3)],([o,i,e])=>o*i*e<=40);
   const S=m.r.pick([
    {c:`There are ${o} nests on a tree. Each nest has ${i} baby birds. Each baby bird eats ${e} worms in a day.`,qa:'How many baby birds are there in all?',qb:'How many worms do the baby birds eat in a day altogether?',la:'(a) Baby birds',lb:'(b) Worms',na:'baby birds'},
    {c:`A shop has ${o} shelves. Each shelf has ${i} boxes. Each box has ${e} pencils.`,qa:'How many boxes are there in all?',qb:'How many pencils are there altogether?',la:'(a) Boxes',lb:'(b) Pencils',na:'boxes'},
    {c:`There are ${o} tables in a room. ${i} children sit at each table. Each child eats ${e} biscuits.`,qa:'How many children are there in all?',qb:'How many biscuits do the children eat altogether?',la:'(a) Children',lb:'(b) Biscuits',na:'children'}]);
   return m.pair({ask:`(a) ${S.qa} (b) ${S.qb}`,context:[S.c],
    clue:'Do one step at a time. First find the number of small things. Then use it to find the last total.',start:`${o} groups of ${i} make the first total.`,
    steps:[[`Find ${S.na} in all.`,`${o} × ${i} = ${o*i}`],[`Each one has ${e}. Multiply again.`,`${o*i} × ${e} = ${o*i*e}`]]},[o*i,o*i*e],[S.la,S.lb]);
  }},
];
export default define(1,PATTERNS);
