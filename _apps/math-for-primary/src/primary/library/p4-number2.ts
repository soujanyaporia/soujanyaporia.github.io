import {define,type Pattern} from './define';
import {NAMES,num,two,type Slip} from '../core/kit';

/** Primary 4 number questions: products, stock, linked quantities, shares with offsets, pairs, equal pairs and factor counts. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const GOODS=['marbles','stickers','cards','stamps','beads','coins'];
const dollars=(cents:number)=>'$'+(cents/100).toFixed(2);
const factorCount=(n:number)=>{let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;return c;};

const PATTERNS:Pattern[]=[
 {id:'p4-n2-greatest-product',family:'four-operations:F020',from:[12893],title:'Which product is the greatest?',objective:'Work out several products and pick the one with the greatest value.',skillIds:['P4.S.MD.01','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(2),gap=v===0?15:40;
   const ps=m.until(()=>Array.from({length:4},()=>v===0?[m.r.int(31,98),m.r.int(3,9)]:[m.r.int(12,48),m.r.int(12,48)]),p=>{
    const vals=p.map(([a,b])=>a*b).sort((x,y)=>y-x);return new Set(vals).size===4&&vals[0]-vals[1]>=gap;});
   const text=ps.map(([a,b])=>`${a} × ${b}`),vals=ps.map(([a,b])=>a*b),best=vals.indexOf(Math.max(...vals));
   const bigFirst=ps.map(p=>p[0]).indexOf(Math.max(...ps.map(p=>p[0])));
   return m.choose({ask:'Which of these has the greatest value?',answer:text[best],
    clue:'Work out every product. Do not decide by looking only at the biggest number in each one.',start:`Begin with ${text[0]} = ${num(vals[0])}. Then work out the others.`,
    steps:[['Work out each product.',ps.map(([a,b])=>`${a} × ${b} = ${num(a*b)}`).join(', ')],['Pick the greatest value.',`${text[best]} = ${num(vals[best])}`]],
    slips:bigFirst!==best?[slip(text[bigFirst],'the product with the biggest first number was chosen','A bigger number in front does not always make a bigger product. Work out each one.')]:[]},text.filter((_,i)=>i!==best));
  }},
 {id:'p4-n2-stock-cartons-packets',family:'four-operations:F016',from:[110536],title:'Cartons and single packets sold',objective:'Find how many single items are left, or how many cartons were sold, when stock is sold in whole cartons and in single packets.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),P=m.r.pick([6,8,10,12,15,20]),C=m.r.int(14,40),x=m.r.int(3,C-5),y=m.r.int(12,20);
   const left=(C-x)*P-y,first=`A shop had ${C} cartons of drinks.`,per=`Each carton had ${P} packets of drinks.`;
   if(v===0)return m.ask({ask:'How many packets of drinks were left?',answer:left,context:[first,per,`On Monday, the shop sold ${x} cartons. On Tuesday, it sold ${y} packets.`],
    clue:'Find out how many cartons were left, change them into packets, then take away the loose packets sold.',start:`After Monday, ${C-x} cartons were left. How many packets is that?`,
    steps:[['Find the cartons left after Monday.',`${C} − ${x} = ${C-x}`],['Change them into packets.',`${C-x} × ${P} = ${num((C-x)*P)}`],['Take away the packets sold on Tuesday.',`${num((C-x)*P)} − ${y} = ${num(left)}`]],
    slips:[slip((C-x)*P,'the packets sold on Tuesday were not taken away','The shop also sold packets on Tuesday. Take them away too.'),slip(C*P-x-y,'the cartons were taken away as if they were packets',`${x} cartons is ${x} × ${P} packets.`)]});
   if(v===1)return m.ask({ask:'How many packets of drinks did the shop sell on Wednesday?',answer:left,context:[first,per,`On Monday, the shop sold ${x} cartons. On Tuesday, it sold ${y} packets.`,'On Wednesday, it sold all the packets that were left.'],
    clue:'What is sold on Wednesday is everything that is left after Monday and Tuesday.',start:`Find how many packets the shop had at the start.`,
    steps:[['Find the packets at the start.',`${C} × ${P} = ${num(C*P)}`],['Find the packets sold on Monday.',`${x} × ${P} = ${num(x*P)}`],['Take away the packets sold on Monday and Tuesday.',`${num(C*P)} − ${num(x*P)} − ${y} = ${num(left)}`]],
    slips:[slip(C*P-x-y,'the cartons were taken away as if they were packets',`${x} cartons is ${x} × ${P} packets.`),slip(C*P-y,'the packets sold on Monday were forgotten','The shop also sold cartons on Monday.')]});
   const cartons=m.until(()=>m.r.int(3,C-4),c=>((C-c)*P-y)>0);
   const lastLeft=(C-cartons)*P-y;
   return m.ask({ask:'How many cartons were sold on Monday?',answer:cartons,context:[first,per,`On Monday, the shop sold some cartons. On Tuesday, it sold ${y} packets.`,`After that, ${num(lastLeft)} packets were left.`],
    clue:'Work backwards. Find how many packets were sold in all, then see how many cartons that makes.',start:`The shop had ${num(C*P)} packets at the start. How many packets were sold in all?`,
    steps:[['Find the packets at the start.',`${C} × ${P} = ${num(C*P)}`],['Find the packets sold in all.',`${num(C*P)} − ${num(lastLeft)} = ${num(C*P-lastLeft)}`],['Take away the packets sold on Tuesday.',`${num(C*P-lastLeft)} − ${y} = ${num(cartons*P)}`],['Change the packets into cartons.',`${num(cartons*P)} ÷ ${P} = ${cartons}`]],
    slips:[slip(C*P-lastLeft-y,'the answer was left as packets','That is the number of packets sold on Monday. Each carton has more than one packet.')]});
  }},
 {id:'p4-n2-two-gaps-chain',family:'four-operations:F009',from:[105543],title:'Three amounts linked by two differences',objective:'Use two statements about how much more or less to work from the known amount to the others.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const [who]=two(m.r),it=m.r.pick(['marbles','beads','stickers']),Y=m.r.int(320,900),d2=m.r.int(20,150),d1=m.r.int(20,150),B=Y-d2,R=B-d1,v=m.variant(2);
   const context=[`${who} has some blue, red and yellow ${it}.`,`${who} has ${d1} more blue ${it} than red ${it}.`,`${who} has ${d2} fewer blue ${it} than yellow ${it}.`,`${who} has ${num(Y)} yellow ${it}.`];
   if(v===0)return m.ask({ask:`How many red ${it} does ${who} have?`,answer:R,context,
    clue:'Start from the amount you know. Blue is linked to yellow, and red is linked to blue.',start:`Yellow is ${num(Y)}. Blue is ${d2} fewer than yellow.`,
    steps:[['Find the blue ones. There are fewer than yellow.',`${num(Y)} − ${d2} = ${num(B)}`],['Red is fewer than blue.',`${num(B)} − ${d1} = ${num(R)}`]],
    slips:[slip(B,'the blue amount was given','That is the blue amount. There are fewer red than blue.'),slip(B+d1,'red was found by adding to blue','Blue has more than red, so red is less than blue.')]});
   return m.ask({ask:`How many ${it} does ${who} have altogether?`,answer:Y+B+R,context,
    clue:'Find the blue and red amounts first, then add all three colours.',start:`Yellow is ${num(Y)}. Blue is ${d2} fewer than yellow.`,
    steps:[['Find the blue ones.',`${num(Y)} − ${d2} = ${num(B)}`],['Find the red ones.',`${num(B)} − ${d1} = ${num(R)}`],['Add the three colours.',`${num(Y)} + ${num(B)} + ${num(R)} = ${num(Y+B+R)}`]],
    slips:[slip(R,'only the red amount was given','Add the yellow, blue and red amounts.'),slip(Y+B+B+d1,'red was found by adding to blue','Blue has more than red, so red is less than blue.')]});
  }},
 {id:'p4-n2-shares-with-offsets',family:'whole-numbers:F033',from:[93295],title:'Three shares: one a multiple, one a few less or more',objective:'Share a total when one share is a multiple of another and a third differs from it by a fixed amount.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const [A,B,C]=m.r.shuffle(NAMES).slice(0,3),it=m.r.pick(GOODS),k=m.r.pick([2,3]),R=m.r.int(8,60)*5,d=m.r.int(2,Math.floor(R/10))*5,v=m.variant(2);
   const many=k===2?'twice as many':'3 times as many';
   if(v===0){
    const T=(k+2)*R-d;
    return m.ask({ask:`How many ${it} did ${C} have?`,answer:R-d,context:[`${A}, ${B} and ${C} had ${num(T)} ${it} altogether.`,`${A} had ${many} ${it} as ${B}.`,`${C} had ${d} fewer ${it} than ${B}.`],
     clue:`Let ${B}'s share be one unit. Make the other shares match units, then divide.`,start:`If ${C} had ${d} more, ${C} would have as many as ${B}.`,
     steps:[[`Add ${d} to the total so that ${C} has as many as ${B}.`,`${num(T)} + ${d} = ${num(T+d)}`],[`Now ${B} has 1 unit, ${C} has 1 unit and ${A} has ${k} units, so there are ${k+2} units.`,`${num(T+d)} ÷ ${k+2} = ${num(R)}`],[`${C} has ${d} fewer than ${B}.`,`${num(R)} − ${d} = ${num(R-d)}`]],
     slips:[slip(R,`the share of ${B} was given`,`That is how many ${B} has. ${C} has ${d} fewer.`),slip(R+d,`${d} was added instead of taken away`,`${C} has fewer than ${B}, so take ${d} away.`)]});
   }
   const T=(k+2)*R+d;
   return m.ask({ask:`How many ${it} did ${A} have?`,answer:k*R,context:[`${A}, ${B} and ${C} had ${num(T)} ${it} altogether.`,`${A} had ${many} ${it} as ${B}.`,`${C} had ${d} more ${it} than ${B}.`],
    clue:`Let ${B}'s share be one unit. Remove the extra amount so that the shares match units, then divide.`,start:`If ${C} had ${d} fewer, ${C} would have as many as ${B}.`,
    steps:[[`Take ${d} off the total so that ${C} has as many as ${B}.`,`${num(T)} − ${d} = ${num(T-d)}`],[`Now ${B} has 1 unit, ${C} has 1 unit and ${A} has ${k} units, so there are ${k+2} units.`,`${num(T-d)} ÷ ${k+2} = ${num(R)}`],[`${A} has ${k} units.`,`${k} × ${num(R)} = ${num(k*R)}`]],
    slips:[slip(R,`the share of ${B} was given`,`That is how many ${B} has. ${A} has ${many}.`),slip(k*(R+d),`${d} was not taken off before dividing`,`First take off the extra ${d} so that all shares are in units.`)].filter(s=>Number(s.value)!==k*R)});
  }},
 {id:'p4-n2-count-pairs',family:'whole-numbers:F038',from:[114461],title:'Count every pair once',objective:'Count the matches, handshakes or lines between every two members of a group by multiplying and then halving.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const n=m.r.int(5,12),v=m.variant(3),ans=n*(n-1)/2;
   const spec=[
    {c:[`${n} teams took part in a competition.`,'Each team played one match against each of the other teams.'],a:'How many matches were played altogether?',w:'matches'},
    {c:[`${n} children met at a party.`,'Each child shook hands once with every other child.'],a:'How many handshakes were there altogether?',w:'handshakes'},
    {c:[`${n} dots are marked on a page. No three of the dots are in a straight line.`,'A straight line is drawn between every two dots.'],a:'How many lines are drawn?',w:'lines'}][v];
   return m.ask({ask:spec.a,answer:ans,context:spec.c,
    clue:'Count what one member does with all the others. Then remember each pair has been counted twice.',start:`One of the ${n} makes ${n-1} pairs with the others. How many pairs would that make for all ${n}?`,
    steps:[[`Each one is paired with the other ${n-1}.`,`${n} × ${n-1} = ${n*(n-1)}`],['Each pair was counted twice, so halve it.',`${n*(n-1)} ÷ 2 = ${ans}`]],
    slips:[slip(n*(n-1),'each pair was counted twice','Each pair has been counted two times, once from each side. Halve the number.'),slip(n-1,'only one member’s pairs were counted',`That is only for one of the ${n}. Count for everyone, then halve.`)]});
  }},
 {id:'p4-n2-two-table-sizes',family:'whole-numbers:F039',from:[115801],title:'Two kinds of table with a number between limits',objective:'Use the total number of seats and the limits on each count to find how many of two kinds of table there are.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const [t1,t2]=m.r.pick([['rectangular','round'],['long','square'],['big','small']]),place=m.r.pick(['restaurant','canteen','hall']);
   const sol=m.until(()=>{const a=m.r.pick([10,12,8,6]),b=m.r.pick([3,4,5]),lo=m.r.int(6,15),hi=lo+5,x=m.r.int(lo+1,hi-1),y=m.r.int(lo+1,hi-1),total=a*x+b*y;let c=0;for(let i=lo+1;i<hi;i++)for(let j=lo+1;j<hi;j++)if(a*i+b*j===total)c++;return {a,b,lo,hi,x,y,total,c};},s=>s.c===1&&s.a!==2*s.b);
   const {a,b,lo,hi,x,y,total}=sol,range=Array.from({length:hi-lo-1},(_,i)=>lo+1+i);
   return m.pair({ask:`(a) How many ${t1} tables were there? (b) How many ${t2} tables were there?`,
    context:[`In a ${place}, a ${t1} table seats ${a} people and a ${t2} table seats ${b} people.`,`Every seat at every table was taken. There were ${num(total)} people altogether.`,`The number of tables of each kind is more than ${lo} and less than ${hi}.`],
    clue:`Try each possible number of ${t1} tables. Check whether what is left can be made by whole ${t2} tables in the allowed range.`,start:`The number of ${t1} tables can only be ${range.join(', ')}. Try ${range[0]}: ${range[0]} × ${a} = ${range[0]*a} seats.`,
    steps:[[`Try each allowed number of ${t1} tables. Take the seats away from ${num(total)}, then divide by ${b}.`,range.map(r=>{const left=total-r*a;return `${r} tables: ${num(left)} ÷ ${b}${left%b===0?` = ${left/b}`:' (does not divide)'}`;}).join('; ')],[`Only ${x} ${t1} tables leave a whole number of ${t2} tables within the limits.`,`${x} × ${a} + ${y} × ${b} = ${num(total)}`]]},[x,y],[`(a) ${t1[0].toUpperCase()+t1.slice(1)} tables`,`(b) ${t2[0].toUpperCase()+t2.slice(1)} tables`]);
  }},
 {id:'p4-n2-equal-pairs-wheels',family:'four-operations:F018',from:[64016],title:'The same number of two kinds, with a total of wheels or legs',objective:'Use one of each kind together to find how many of each kind there are from a total.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const [p,P,s,S,a,b,w,place]=m.r.pick([['car','cars','motorcycle','motorcycles',4,2,'wheels','in a car park'],['bicycle','bicycles','tricycle','tricycles',2,3,'wheels','in a shed'],['hen','hens','goat','goats',2,4,'legs','on a farm']] as [string,string,string,string,number,number,string,string][]),n=m.r.int(8,40),total=n*(a+b);
   return m.pair({ask:`(a) How many ${S} are there? (b) How many ${w} do the ${S} have altogether?`,context:[`There are as many ${P} as ${S} ${place}.`,`A ${p} has ${a} ${w}. A ${s} has ${b} ${w}.`,`There are ${num(total)} ${w} altogether.`],
    clue:`Put one ${p} with one ${s} in a pair. Find the ${w} in one pair, then see how many pairs make the total.`,start:`One ${p} and one ${s} have ${a} + ${b} ${w}.`,
    steps:[[`Find the ${w} in one pair of a ${p} and a ${s}.`,`${a} + ${b} = ${a+b}`],['Find the number of pairs.',`${num(total)} ÷ ${a+b} = ${n}`],[`(a) The number of ${S} is the number of pairs.`,`${n}`],[`(b) Find the ${w} of the ${S}.`,`${n} × ${b} = ${num(n*b)}`]]},[n,n*b],[`(a) Number of ${S}`,`(b) ${w[0].toUpperCase()+w.slice(1)} of the ${S}`]);
  }},
 {id:'p4-n2-packs-two-distributions',family:'four-operations:F024',from:[112190],title:'How many packets were bought?',objective:'Add up what was given out, double it for the second equal gift, add what is left and divide by the size of a packet.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const name=m.r.pick(['Mrs Lim','Mr Tan','Madam Rao','Mrs Ong']),it=m.r.pick(['sweets','stickers','pencils']),
    sol=m.until(()=>{const g=m.r.int(8,20),h=m.r.int(8,20),a=m.r.int(2,4),b=m.r.int(2,4),r=m.r.int(2,12),s=m.r.pick([4,5,6,8,10,12]),cls=g*a+h*b;return {g,h,a,b,r,s,cls,total:2*cls+r};},z=>z.total%z.s===0&&z.a!==z.b);
   const {g,h,a,b,r,s,cls,total}=sol,pk=total/s;
   return m.pair({ask:`(a) How many ${it} did ${name} give to the class? (b) How many packets of ${it} did ${name} buy?`,
    context:[`${name} bought some packets of ${it}. Each packet had ${s} ${it}.`,`${name} gave ${a} ${it} to each of ${g} girls and ${b} ${it} to each of ${h} boys in a class.`,`${name} then gave a neighbour as many ${it} as the whole class had received.`,`There were ${r} ${it} left.`],
    clue:'The neighbour got the same as the class, so what was given out is the class amount twice. Add what was left, then see how many packets that is.',start:`Find what the girls got and what the boys got.`,
    steps:[['Find what the girls got.',`${g} × ${a} = ${g*a}`],['Find what the boys got.',`${h} × ${b} = ${h*b}`],['(a) Add them to find what the class got.',`${g*a} + ${h*b} = ${cls}`],['The neighbour got the same, so double it and add what was left.',`2 × ${cls} + ${r} = ${total}`],['(b) Divide by the number in each packet.',`${total} ÷ ${s} = ${pk}`]]},[cls,pk],[`(a) ${it[0].toUpperCase()+it.slice(1)} given to the class`,'(b) Packets bought']);
  }},
 {id:'p4-n2-daily-amount-needed',family:'four-operations:F010',from:[28585],title:'How much each day to finish on time?',objective:'Find the equal daily amount needed for the last days after earlier amounts are taken from the total.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const name=m.r.pick(NAMES),v=m.variant(2),d1=m.r.int(6,14),d2=m.r.int(4,9);
   if(v===0){
    const p=m.r.int(8,25),x=m.r.int(40,120),q=m.r.int(10,30),N=p*d1+x+q*d2,done=p*d1+x;
    return m.ask({ask:`How many pages did ${name} read each day in the last ${d2} days?`,answer:q,unit:'pages',context:[`A book has ${N} pages.`,`${name} read ${p} pages each day for ${d1} days.`,`On the next day, ${name} read ${x} pages.`,`${name} read the same number of pages each day for the last ${d2} days and finished the book.`],
     clue:'Find how many pages were read before the last days. Take that from the whole book, then share what is left equally.',start:`In the first ${d1} days, ${name} read ${d1} × ${p} pages.`,
     steps:[['Find the pages read in the first days.',`${d1} × ${p} = ${p*d1}`],['Add the pages read on the next day.',`${p*d1} + ${x} = ${done}`],['Find the pages left to read.',`${N} − ${done} = ${N-done}`],['Share them equally over the last days.',`${N-done} ÷ ${d2} = ${q}`]],
    slips:[slip(N-done,'the pages left were not shared over the days','Those pages are for all of the last days together. Divide by the number of days.')]});
   }
   const p=m.r.int(5,15),x=m.r.int(20,50),q=m.r.int(8,20),N=p*d1+x+q*d2,done=p*d1+x;
   return m.ask({ask:`How much did ${name} save each week in the last ${d2} weeks?`,answer:q,unit:'dollars',context:[`${name} wants to save $${N} for a bicycle.`,`${name} saved $${p} each week for ${d1} weeks.`,`In the next week, ${name} saved $${x}.`,`${name} saved the same amount each week for the last ${d2} weeks and reached $${N} exactly.`],
    clue:'Find how much was saved before the last weeks. Take that from the goal, then share what is left equally.',start:`In the first ${d1} weeks, ${name} saved ${d1} × $${p}.`,
    steps:[['Find the money saved in the first weeks.',`${d1} × $${p} = $${p*d1}`],['Add the money saved in the next week.',`$${p*d1} + $${x} = $${done}`],['Find the money still needed.',`$${N} − $${done} = $${N-done}`],['Share it equally over the last weeks.',`$${N-done} ÷ ${d2} = $${q}`]],
    slips:[slip(N-done,'the money needed was not shared over the weeks','That is the amount for all of the last weeks together. Divide by the number of weeks.')]});
  }},
 {id:'p4-n2-difference-before-transfer',family:'whole-numbers:F027',from:[38055],title:'How many more at first, before some were given?',objective:'Work backwards from the difference after some items were given to find the difference at first.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const [a,b]=two(m.r),it=m.r.pick(['storybooks','stickers','marbles','stamps']),g=m.r.int(8,60),v=m.variant(3);
   const ask=`How many more ${it} did ${a} have than ${b} at first?`;
   if(v===0){
    const d=m.r.int(10,90);
    return m.ask({ask,answer:d+2*g,context:[`${a} and ${b} had some ${it}.`,`After ${a} gave ${g} ${it} to ${b}, ${a} had ${d} more ${it} than ${b}.`],
     clue:'One giving to the other changes the difference by twice the amount given. Undo that change.',start:`${a} gave ${g} away, so ${a} had ${g} fewer. ${b} got ${g} more.`,
     steps:[[`${a} lost ${g} and ${b} gained ${g}, so the difference became ${2*g} less.`,`${g} + ${g} = ${2*g}`],['Put it back to find the difference at first.',`${d} + ${2*g} = ${d+2*g}`]],
     slips:[slip(d+g,'only one amount given was added back',`The difference changed by ${g} + ${g}, since ${a} lost ${g} and ${b} gained ${g}.`),slip(d,'the difference at the end was given','That is the difference after the gift. Find the difference at first.')]});
   }
   if(v===1){
    const d=m.r.int(2,g*2-4);
    return m.ask({ask,answer:2*g-d,context:[`${a} and ${b} had some ${it}.`,`After ${a} gave ${g} ${it} to ${b}, ${b} had ${d} more ${it} than ${a}.`],
     clue:'Giving changes the difference by twice the amount given. At the end the other child is ahead, so be careful with the direction.',start:`At the end, ${b} is ahead by ${d}. The gift moved the difference by ${2*g}.`,
     steps:[[`The gift changed the difference by ${g} + ${g}.`,`${g} + ${g} = ${2*g}`],[`At the end, ${b} is ahead by ${d}. At first, ${a} was ahead by the change less ${d}.`,`${2*g} − ${d} = ${2*g-d}`]],
     slips:[slip(2*g+d,`the ${d} was added`,`At the end ${b} is ahead, which cuts down ${a}'s lead at first. Take ${d} away.`),slip(2*g,'the end difference was ignored',`At the end ${b} was ahead by ${d}, so ${a}'s lead at first was smaller.`)]});
   }
   return m.ask({ask,answer:2*g,context:[`${a} and ${b} had some ${it}.`,`After ${a} gave ${g} ${it} to ${b}, they had the same number of ${it}.`],
    clue:'When both have the same in the end, the difference at first is the change made by the gift.',start:`${a} lost ${g} and ${b} gained ${g}. What is the total change in the difference?`,
    steps:[[`${a} lost ${g} and ${b} gained ${g}, so the difference changed by this much.`,`${g} + ${g} = ${2*g}`],['In the end the difference was 0, so the difference at first was all of that change.',`0 + ${2*g} = ${2*g}`]],
    slips:[slip(g,'only the amount given was counted',`${a} lost ${g} and ${b} gained ${g}, so the difference changed by ${g} + ${g}.`)]});
  }},
 {id:'p4-n2-factor-count-number',family:'whole-numbers:F037',from:[111056],title:'A multiple with a given number of factors',objective:'Find the number that is a multiple of a given number, is below a limit and has exactly the stated number of factors.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const s=m.until(()=>{const k=m.r.pick([3,3,4,5,6]),mult=m.r.pick([2,3,5,7]),B=m.r.int(20,70);let hits:number[]=[];for(let n=mult;n<B;n+=mult)if(factorCount(n)===k)hits.push(n);return {k,mult,B,hits};},z=>z.hits.length===1);
   const {k,mult,B,hits}=s,ans=hits[0],list=Array.from({length:Math.floor((B-1)/mult)},(_,i)=>mult*(i+1)).filter(n=>factorCount(n)>=2).slice(0,6);
   const factors=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(i=>n%i===0);
   return m.ask({ask:'What is the number?',answer:ans,context:[`A number has exactly ${k} factors.`,`The number is a multiple of ${mult}.`,`The number is less than ${B}.`],
    clue:'List the multiples that are less than the limit. Find the factors of each one and count them.',start:`Write the multiples of ${mult} below ${B}, beginning with ${mult}. Then count the factors of each.`,
    steps:[[`List the multiples of ${mult} below ${B} and count their factors.`,Array.from({length:Math.floor((B-1)/mult)},(_,i)=>mult*(i+1)).map(n=>`${n}: ${factorCount(n)}`).join(', ')],[`Only ${ans} has exactly ${k} factors.`,`${factors(ans).join(', ')}`]],
    slips:list.some(n=>n!==ans&&factorCount(n)===k+1)?[slip(list.find(n=>n!==ans&&factorCount(n)===k+1)!,'a number with one more factor was chosen','Count carefully. 1 and the number itself are also factors.')]:[]});
  }},
 {id:'p4-n2-unit-cost-more-items',family:'new:cost-of-more-same-items',from:[33096],title:'The cost of more of the same item',objective:'Find the cost of one item from the cost of a few identical items, then use it for a different number of items.',skillIds:['P4.S.MD.03','P4.S.DEC.06'],
  make:m=>{
   const item=m.r.pick(['egg tarts','buns','erasers','pencils','curry puffs']),n1=m.r.int(2,6),c=m.r.pick([10,15,20,25,30,35,40,45,50,60,70,80]),n2=m.r.int(n1+2,14),v=m.variant(2);
   if(v===0)return m.ask({ask:`What is the cost of ${n2} such ${item}?`,answer:n2*c/100,unit:'dollars',context:[`${n1} identical ${item} cost ${dollars(n1*c)}.`],
    clue:'Find the cost of one first. Then multiply by the number wanted.',start:`Divide ${dollars(n1*c)} by ${n1} to find the cost of one.`,
    steps:[['Find the cost of one.',`${dollars(n1*c)} ÷ ${n1} = ${dollars(c)}`],[`Find the cost of ${n2}.`,`${n2} × ${dollars(c)} = ${dollars(n2*c)}`]],
    slips:[slip(n1*c*n2/100,'the total for the first group was multiplied',`${dollars(n1*c)} is the cost of ${n1}, not of 1. Find the cost of one first.`),slip(c/100,'the cost of one was given',`That is the cost of one. The question asks for ${n2}.`)]});
   return m.ask({ask:`How many such ${item} can be bought with ${dollars(n2*c)}?`,answer:n2,context:[`${n1} identical ${item} cost ${dollars(n1*c)}.`],
    clue:'Find the cost of one first. Then see how many of that price fit in the money.',start:`Divide ${dollars(n1*c)} by ${n1} to find the cost of one.`,
    steps:[['Find the cost of one.',`${dollars(n1*c)} ÷ ${n1} = ${dollars(c)}`],['Find how many can be bought.',`${dollars(n2*c)} ÷ ${dollars(c)} = ${n2}`]],
    slips:[slip(n1,'the first number of items was given',`That is the number that ${dollars(n1*c)} buys. There is more money here.`),slip(c,'the cost of one in cents was given','That is the price of one. Divide the money by it.')].filter(x=>x.value!==n2)});
  }},
];
export default define(4,PATTERNS);
