import {define,type Maker,type Pattern} from './define';
import {gcd,lcm,num,two,NAMES,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const ord=(n:number)=>`${n}${n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th'}`;
const list=(d:number[])=>d.length<3?d.join(' and '):`${d.slice(0,-1).join(', ')} and ${d[d.length-1]}`;
/** Every ordering of the digits. */
const perms=(d:number[]):number[][]=>d.length<2?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const numbers=(d:number[])=>[...new Set(perms(d).filter(p=>p[0]!==0||d.length===1).map(p=>Number(p.join(''))))].sort((a,b)=>a-b);
const digitsOf=(m:Maker,n:number,zero=false)=>{const pool=zero?[0,1,2,3,4,5,6,7,8,9]:[1,2,3,4,5,6,7,8,9];return m.r.shuffle(pool).slice(0,n);};

const PATTERNS:Pattern[]=[
 {id:'p5-seat-grid',family:'four-operations:F016',from:[43051],title:'Count the seats from one seat’s position',objective:'Add the rows and seats on each side of one seat, then multiply to find how many seats there are in all.',skillIds:['P4.S.MD.02','P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),[n]=two(m.r),f=m.r.int(3,14),b=m.r.int(2,12),l=m.r.int(2,16),r=m.r.int(3,18);
   const [place,thing]=m.r.pick([['cinema','seats'],['hall','chairs'],['theatre','seats']]);
   const rows=f+b+1,cols=l+r+1;
   const context=[`${n} sat in a ${place}. There were ${f} rows of ${thing} in front of ${n} and ${b} rows behind. In ${n}’s row, there were ${l} ${thing} to the left of ${n} and ${r} to the right.`];
   if(v<2)return m.ask({context,ask:`How many ${thing} were there in the ${place} altogether?`,answer:rows*cols,unit:thing,
    clue:`Count the rows first, then the ${thing} in one row. Do not forget ${n}’s own row and ${n}’s own seat.`,start:`The number of rows is ${f} in front + ${b} behind + 1 for ${n}’s row.`,
    steps:[['Find the number of rows.',`${f} + ${b} + 1 = ${rows}`],[`Find the number of ${thing} in one row.`,`${l} + ${r} + 1 = ${cols}`],['Multiply the rows by the number in a row.',`${rows} × ${cols} = ${rows*cols}`]],
    slips:[say((f+b)*(l+r),'the row and the seat of the child were left out',`${n}’s own row and own seat also count. Add 1 to the rows and add 1 to the ${thing} in a row.`),say(rows+cols,'the rows and the seats in a row were added','Rows of seats make a rectangle, so multiply the number of rows by the number in a row.')]});
   return m.ask({context,ask:`How many ${thing} were not in ${n}’s row?`,answer:(rows-1)*cols,unit:thing,
    clue:`Find how many other rows there are. Each of them has the same number of ${thing} as ${n}’s row.`,start:`Every other row has ${l} + ${r} + 1 ${thing}.`,
    steps:[['Find the number of other rows.',`${f} + ${b} = ${f+b}`],[`Find the number of ${thing} in one row.`,`${l} + ${r} + 1 = ${cols}`],['Multiply.',`${f+b} × ${cols} = ${(rows-1)*cols}`]],
    slips:[say(rows*cols,'the whole room was counted','That is every seat. Take away the row that ${n} is in, or count only the other rows.'.replace('${n}',n)),say((f+b)*(l+r),'the child’s seat was left out of each row',`Every row has ${n}’s seat position too, so add 1 to the ${thing} on each side.`)]});
  }},
 {id:'p5-thousands-and-hundreds',family:'whole-numbers:F035',from:[92285,95803],title:'Add or take away in thousands and hundreds',objective:'Change a count of thousands or hundreds into a number to find what must be added or taken away.',skillIds:['P5.S.WN.01','P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const target=m.r.pick([100000,1000000]),k=m.until(()=>target===100000?m.r.int(12,88):m.r.int(105,950),x=>x*2000!==target);
    return m.ask({ask:`What number must be added to ${k} thousand to make ${num(target)}?`,answer:target-k*1000,
     clue:'Write the thousands as a number first. Then find the difference from the target.',start:`${k} thousand is ${num(k*1000)}.`,
     steps:[[`Write ${k} thousand as a number.`,`${k} × 1 000 = ${num(k*1000)}`],['Take it away from the target.',`${num(target)} − ${num(k*1000)} = ${num(target-k*1000)}`]],
     slips:[say(target-k,'the thousands were not changed into a number','${k} thousand is ${k} × 1 000, not just ${k}.'.replace(/\$\{k\}/g,String(k))),say((target-k*1000)/1000,'the answer was left in thousands','Write the answer as a number, not as a count of thousands.')]});
   }
   if(v===1){
    const a=m.r.int(100,500),b=a+m.r.int(20,400);
    return m.ask({ask:`How many hundreds must be added to ${num(a*100)} to make ${num(b*100)}?`,answer:b-a,
     clue:'Find how much must be added, then see how many hundreds that is.',start:`First find ${num(b*100)} − ${num(a*100)}.`,
     steps:[['Find how much must be added.',`${num(b*100)} − ${num(a*100)} = ${num((b-a)*100)}`],['Count the hundreds in it.',`${num((b-a)*100)} ÷ 100 = ${b-a}`]],
     slips:[say((b-a)*100,'the difference was not divided by 100','That is how much is added. The question asks for how many hundreds.')]});
   }
   const small=m.r.int(1000,9000)*1000,big=small+m.r.int(200,900)*1000;
   const k=(big-small)/1000;
   return m.ask({ask:`How many thousands must be taken away from ${num(big)} to leave ${num(small)}?`,answer:k,
    clue:'Find how much is taken away, then count it in thousands.',start:`First find ${num(big)} − ${num(small)}.`,
    steps:[['Find how much is taken away.',`${num(big)} − ${num(small)} = ${num(big-small)}`],['Count the thousands in it.',`${num(big-small)} ÷ 1 000 = ${num(k)}`]],
    slips:[say(big-small,'the difference was not divided by 1 000','That is how much is taken away. The question asks for how many thousands.')]});
  }},
 {id:'p5-digits-multiple',family:'whole-numbers:F031',from:[20552],title:'Smallest or largest multiple made from all the digits',objective:'Use a divisibility rule to pick which arrangements of the digits are multiples, then compare them.',skillIds:['P4.S.WN.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(2),small=v===0;
   const pick=m.until(()=>{const count=m.r.pick([3,3,4]),k=m.r.pick([4,6,12,4,6]),d=digitsOf(m,count,true).sort((a,b)=>a-b);return {count,k,d};},({count,k,d})=>{
    if(k===12&&count===3)return false;const all=numbers(d),ok=all.filter(x=>x%k===0);if(ok.length<2||ok.length===all.length)return false;
    const first=small?ok[0]:ok[ok.length-1],plain=small?all[0]:all[all.length-1];return first!==plain;});
   const {count,k,d}=pick,all=numbers(d),ok=all.filter(x=>x%k===0),ans=small?ok[0]:ok[ok.length-1],plain=small?all[0]:all[all.length-1];
   const rule=k===4?'A multiple of 4 has its last two digits making a multiple of 4.':k===6?'A multiple of 6 is even, and its digits add up to a multiple of 3.':'A multiple of 12 is a multiple of 3 and a multiple of 4.';
   const context=[`Use each of the digits ${list(d)} exactly once to make a ${count}-digit number.${d.includes(0)?' A number cannot start with 0.':''}`];
   return m.ask({context,ask:`What is the ${small?'smallest':'largest'} multiple of ${k} that can be made?`,answer:ans,
    clue:`${rule} Test the ${small?'smallest':'largest'} numbers first.`,start:`List the ${small?'smallest':'largest'} numbers that can be made, then test each one for a multiple of ${k}.`,
    steps:[[rule],[`Test the numbers in order, starting with the ${small?'smallest':'largest'}.`,(small?all:[...all].reverse()).slice(0,all.indexOf(ans)>=0?Math.abs(all.indexOf(ans)-(small?0:all.length-1))+1:3).map(x=>`${num(x)}${x%k===0?' ✓':' ✗'}`).join('   ')],[`The first one that works is the ${small?'smallest':'largest'}.`,`${num(ans)}`]],
    slips:[say(plain,'the rule for the multiple was not used',`That is the ${small?'smallest':'largest'} number made from the digits, but it is not a multiple of ${k}.`),say(small?ok[ok.length-1]:ok[0],small?'the largest multiple was found':'the smallest multiple was found',`Read the question again. It asks for the ${small?'smallest':'largest'}.`)]});
  }},
 {id:'p5-digits-nearest-target',family:'whole-numbers:F032',from:[21757],title:'Make the largest odd number or the number nearest a target',objective:'Arrange all the digits to meet a rule, then compare how far each number is from a target.',skillIds:['P4.S.WN.01','P4.S.WN.02'],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>digitsOf(m,4).sort((a,b)=>a-b),dd=>dd.filter(x=>x%2).length>=1&&dd.filter(x=>x%2===0).length>=1&&new Set(dd).size===4);
   const all=numbers(d),near=(t:number)=>{const s=[...all].sort((a,b)=>Math.abs(a-t)-Math.abs(b-t)||a-b);return s;};
   const targets=m.r.shuffle([...new Set(d.map(x=>x*1000))]).filter(t=>{const s=near(t);return Math.abs(s[0]-t)!==Math.abs(s[1]-t)&&s[0]!==t&&Math.abs(s[0]-t)<900;});
   const odd=all.filter(x=>x%2),even=all.filter(x=>x%2===0);
   const context=[`Use all of the digits ${list(d)}, once each, to make a 4-digit number.`];
   const lo=(t:number)=>{const s=near(t);return s[0];};
   if(v===2||!targets.length)return m.ask({context,ask:'What is the smallest even number that can be made?',answer:even[0],
    clue:'An even number ends in an even digit. Choose the smallest one for the ones place that still lets the front digits be small.',start:'List the even digits you could put in the ones place.',
    steps:[['Try each even digit in the ones place and put the other digits in order, smallest first.',even.slice(0,3).map(x=>num(x)).join(', ')+' …'],['The smallest of these is the answer.',`${num(even[0])}`]],
    slips:[say(all[0],'the number was not even','That is the smallest number, but it must also be even. The last digit has to be even.')]});
   const t=targets[0];
   if(v===0)return m.ask({context,ask:`Which number made this way is closest to ${num(t)}?`,answer:lo(t),
    clue:'Find the numbers just below and just above the target. Then see which one is nearer.',start:`Try the same first digit as in ${num(t)}. Then try the digits next to it.`,
    steps:[['List the numbers made from these digits that are close to the target.',near(t).slice(0,3).map(x=>num(x)).join(', ')],['Find how far each one is from the target.',near(t).slice(0,3).map(x=>`${num(Math.abs(x-t))}`).join(', ')],['Choose the nearest.',`${num(lo(t))}`]],
    slips:[say(near(t)[1],'the second nearest number was chosen','That one is close, but another number is nearer to the target.')]});
   return m.pair({context,ask:`(a) What is the largest odd number that can be made? (b) Which number made this way is closest to ${num(t)}?`,
    clue:'For (a), choose the odd digit that lets the front digits be as big as possible. For (b), compare the distances to the target.',start:'For (a), the ones digit must be odd. For (b), try numbers near the target.',
    steps:[['(a) Put the smallest odd digit that works at the end and the other digits in order, biggest first.',`${num(odd[odd.length-1])}`],['(b) List the numbers near the target and find how far each one is from it.',near(t).slice(0,3).map(x=>num(x)).join(', ')],['(b) The nearest one is the answer.',`${num(lo(t))}`]]},[odd[odd.length-1],lo(t)],['(a) Largest odd','(b) Closest to target']);
  }},
 {id:'p5-least-packs',family:'whole-numbers:F018',from:[12088,56157],title:'The least number of packs to buy',objective:'Find how much is needed in all, divide by the size of a pack, and round up because only whole packs can be bought.',skillIds:['P4.S.MD.03','P3.S.MD.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [n,x,s]=m.until(()=>[m.r.int(21,95),m.r.int(2,6),m.r.pick([6,8,12,10])],([n,x,s])=>(n*x)%s!==0),total=n*x;
    const packs=Math.ceil(total/s),item=m.r.pick(['pencils','stickers','badges']);
    return m.ask({context:[`A teacher wants to give ${x} ${item} to each of ${n} pupils. The ${item} are sold in packs of ${s}. Only whole packs can be bought.`],ask:'What is the least number of packs the teacher must buy?',answer:packs,unit:'packs',
     clue:'Find how many are needed in all. Divide by the size of a pack. If there is a remainder, one more pack is needed.',start:`Multiply ${n} by ${x} first.`,
     steps:[[`Find how many ${item} are needed.`,`${n} × ${x} = ${total}`],['Divide by the size of a pack.',`${total} ÷ ${s} = ${Math.floor(total/s)} remainder ${total%s}`],['The remainder needs one more pack.',`${Math.floor(total/s)} + 1 = ${packs}`]],
     slips:[say(Math.floor(total/s),'the remainder was ignored','There is a remainder, so the packs bought would not be enough. One more pack is needed.')]});
   }
   if(v===1){
    const [a,b,n]=m.until(()=>[m.r.int(4,8),m.r.int(5,12),m.r.int(120,480)],([a,b,n])=>n%(a*b)!==0),per=a*b;
    const cartons=Math.ceil(n/per),left=cartons*per-n;
    return m.pair({context:[`A carton holds ${a} strips of biscuits. Each strip has ${b} packets. A home has ${n} residents and gives one packet to each resident. Only whole cartons can be bought.`],ask:'(a) What is the least number of cartons needed? (b) How many packets will be left?',
     clue:'Find how many packets are in one carton. Divide, and round up for (a). For (b), see how many packets are not used.',start:`One carton has ${a} × ${b} packets.`,
     steps:[['Find the packets in one carton.',`${a} × ${b} = ${per}`],['(a) Divide the packets needed by this, then round up.',`${n} ÷ ${per} = ${Math.floor(n/per)} remainder ${n%per}, so ${cartons} cartons`],['Find the packets in all the cartons.',`${cartons} × ${per} = ${cartons*per}`],['(b) Take away the packets given out.',`${cartons*per} − ${n} = ${left}`]]},[cartons,left],['(a) Cartons','(b) Packets left']);
   }
   const [s,n]=m.until(()=>[m.r.pick([12,15,18,20,25]),m.r.int(40,200)],([s,n])=>n%s!==0),c=m.r.pick([30,40,45,60,80]);
   const buses=Math.ceil(n/s);
   return m.ask({context:[`A school hires minibuses for a trip. Each minibus carries at most ${s} people and costs $${c} to hire. ${n} people are going on the trip.`],ask:'What is the least amount of money needed to hire the minibuses?',answer:buses*c,unit:'$',
    clue:'First find the least number of minibuses. Round up because a part of a minibus cannot be hired. Then multiply by the cost.',start:`Divide ${n} by ${s}.`,
    steps:[['Divide the people by the number one minibus carries.',`${n} ÷ ${s} = ${Math.floor(n/s)} remainder ${n%s}`],['Round up to whole minibuses.',`${Math.floor(n/s)} + 1 = ${buses}`],['Multiply by the cost of one.',`${buses} × ${c} = ${buses*c}`]],
    slips:[say(Math.floor(n/s)*c,'the remainder was ignored','The people left over still need a minibus, so round up the number of minibuses.')]});
  }},
 {id:'p5-same-in-each-bag',family:'whole-numbers:F010',from:[347,70328],title:'Equal bags from two totals',objective:'Use common factors of two totals to find how many items go in each bag, or how many bags there are.',skillIds:['P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(3),[p,q]=two(m.r);
   if(v<2){
    const [g,a,b]=m.until(()=>[m.r.int(2,12),m.r.int(2,9),m.r.int(2,9)],([g,a,b])=>a!==b&&gcd(a,b)===1&&g*Math.max(a,b)<=120);
    const A=g*a,B=g*b,[x,y]=m.r.pick([['pencils','erasers'],['red beads','blue beads'],['apples','oranges']]);
    return m.ask({context:[`${p} wants to pack ${A} ${x} and ${B} ${y} into as many bags as possible. Every bag must have the same number of ${x} and the same number of ${y}, and nothing is left over.`],
     ask:v===0?`How many ${x} are in each bag?`:`How many bags are there?`,answer:v===0?a:g,
     clue:'The number of bags must divide both totals exactly. The most bags means the highest common factor.',start:`List the factors of ${A} and of ${B}, and find the greatest one in both lists.`,
     steps:[[`Find the highest common factor of ${A} and ${B}. This is the greatest number of bags.`,`HCF = ${g}`],v===0?[`Share the ${x} equally among the bags.`,`${A} ÷ ${g} = ${a}`]:['There is one bag for each part of the HCF.',`${g} bags`]],
     slips:[say(v===0?g:a,v===0?'the number of bags was given':'the number in a bag was given',v===0?'The highest common factor is the number of bags. Divide the total by it to find what is in each bag.':'The highest common factor is the number of bags, not the number in each bag.'),say(v===0?b:A+B,'a total was given','Read what the question asks for again and divide the right total.')].filter(s=>s.value!==(v===0?a:g))});
   }
   const pr=m.r.pick([3,5,7]),a=m.r.int(2,6),b=m.r.int(2,6),[a2,b2]=gcd(a,b)===1&&a!==b?[a,b]:[2,3];
   const A=pr*a2,B=pr*b2,[x,y]=m.r.pick([['red pens','green pens'],['sweets','biscuits'],['stamps','stickers']]);
   return m.ask({context:[`${p} had ${A} ${x} and ${q} had ${B} ${y}. Each child packed all of their own items equally into small bags. The number of items in each bag was the same for both children, and there was more than 1 item in each bag.`],
    ask:`How many bags did ${p} have?`,answer:a2*1,unit:'bags',
    clue:'The number in a bag divides both totals exactly. It cannot be 1, so find the common factors that are bigger than 1.',start:`List the factors of ${A} and ${B} that are more than 1.`,
    steps:[[`Find the common factors of ${A} and ${B} that are more than 1.`,`${pr}`],[`Share ${p}’s ${x} into bags of ${pr}.`,`${A} ÷ ${pr} = ${a2}`]],
    slips:[say(b2,`the other child’s bags were counted`,`That is the number of bags ${q} had. The question asks about ${p}.`)]});
  }},
 {id:'p5-repack-regroup',family:'whole-numbers:F019',from:[95834,39995],title:'The same total in new groups',objective:'Find the fixed total, divide it by the new group size, and compare with the old number of groups.',skillIds:['P4.S.MD.03','P3.S.MD.04'],
  make:m=>{
   const v=m.variant(3);
   const [a,p,q]=m.until(()=>[m.r.int(12,60),m.r.int(3,8),m.r.int(4,12)] as number[],([a,p,q])=>q>p&&(a*p)%q===0&&a*p/q<a&&gcd(p,q)<q);
   const total=a*p,groups=total/q;
   if(v===0)return m.ask({context:[`A photo album has ${a} pages with exactly ${p} photos on each page. All the photos are moved so that each page has ${q} photos.`],ask:'How many pages of the album would be empty?',answer:a-groups,unit:'pages',
    clue:'The number of photos stays the same. Find how many pages are now needed, then compare with the pages in the album.',start:`Find the total number of photos: ${a} × ${p}.`,
    steps:[['Find the total number of photos.',`${a} × ${p} = ${total}`],['Find the number of pages needed with the new number on a page.',`${total} ÷ ${q} = ${groups}`],['Take this away from the pages in the album.',`${a} − ${groups} = ${a-groups}`]],
    slips:[say(groups,'the pages needed were given','That is the number of pages used. The question asks for the pages that are empty.'),say(total,'only the total was found','Now share this total into pages of the new size.')]});
   if(v===1){
    const thing=m.r.pick(['oranges','eggs','buns']);
    return m.ask({context:[`A shop packed ${total} ${thing} into ${a} bags with the same number in each. The ${thing} are then packed again into boxes of ${q}.`],ask:`How many boxes are needed?`,answer:groups,unit:'boxes',
     clue:'The number of items does not change. Divide the total by the size of the new group.',start:`The total is ${total}.`,
     steps:[[`The total stays the same.`,`${total} ${thing}`],['Divide the total by the size of a box.',`${total} ÷ ${q} = ${groups}`]],
     slips:[say(a,'the number of bags was given','The ${thing} are now in boxes of different size. Divide the total by the size of a box.'.replace('${thing}',thing))]});
   }
   return m.ask({context:[`A hall has ${a} rows of chairs with ${p} chairs in each row. The chairs are set out again in rows of ${q}.`],ask:'How many fewer rows are needed?',answer:a-groups,unit:'rows',
    clue:'The number of chairs stays the same. Find how many rows there are in the new set-out, then compare.',start:`Find the total number of chairs: ${a} × ${p}.`,
    steps:[['Find the total number of chairs.',`${a} × ${p} = ${total}`],['Find the number of rows with the new number in a row.',`${total} ÷ ${q} = ${groups}`],['Find the difference.',`${a} − ${groups} = ${a-groups}`]],
    slips:[say(groups,'the new number of rows was given','That is the number of rows now. Find how many fewer there are than before.')]});
  }},
 {id:'p5-sum-then-multiple',family:'four-operations:F007',from:[107943],title:'Total when one person has a multiple of another’s amount',objective:'Add the quantities first, then use the multiplier to find the other person’s share and the total.',skillIds:['P5.S.WN.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),[x,y]=two(m.r),a=m.r.int(3,9),b=m.r.int(3,9),k=m.r.int(2,5),d=m.r.int(2,9);
   if(v===0)return m.ask({context:[`${x} bought ${a} apples and ${b} pears. ${y} bought ${k} times as many fruit as ${x}.`],ask:`How many pieces of fruit did they buy altogether?`,answer:(a+b)*(k+1),
    clue:`First find how many ${x} bought. ${y}’s number is a multiple of it. Then add.`,start:`${x} bought ${a} + ${b} pieces of fruit.`,
    steps:[[`Find how many ${x} bought.`,`${a} + ${b} = ${a+b}`],[`Find how many ${y} bought.`,`${a+b} × ${k} = ${(a+b)*k}`],['Add the two numbers.',`${a+b} + ${(a+b)*k} = ${(a+b)*(k+1)}`]],
    slips:[say((a+b)*k,'only the second child’s fruit were counted',`That is only what ${y} bought. Add ${x}’s fruit as well.`),say(a+b*(k+1),'the order of operations was wrong','Add the apples and pears first, before multiplying.')]});
   if(v===1){
    const right=`(${a} + ${b}) × ${k+1}`;
    return m.choose({context:[`${x} bought ${a} apples and ${b} pears. ${y} bought ${k} times as many fruit as ${x}.`],ask:'Which expression gives the total number of fruit they bought?',answer:right,
     clue:`The total is ${x}’s fruit and ${y}’s fruit together. ${y} bought ${k} times as many as ${x}.`,start:`Together they bought 1 + ${k} times the number ${x} bought.`,
     steps:[[`Write ${x}’s fruit.`,`${a} + ${b}`],[`Together there are 1 + ${k} = ${k+1} times as many.`,right]],
     slips:[say(`${a} + ${b} × ${k+1}`,'brackets were left out','Without brackets, only the pears would be multiplied.'),say(`(${a} + ${b}) × ${k}`,'only the second child’s fruit were counted',`That is just ${y}’s fruit. Include ${x} as well.`)]},[`${a} + ${b} × ${k+1}`,`(${a} + ${b}) × ${k}`,`${a} + ${b} × ${k}`]);
   }
   const base=m.r.int(4,15),z=m.r.pick(NAMES.filter(n=>n!==x&&n!==y));
   return m.ask({context:[`${x} has ${base} marbles. ${y} has ${k} times as many marbles as ${x}. A third child, ${z}, has ${d} more marbles than ${y}.`],ask:'How many marbles do the three children have altogether?',answer:base+base*k+base*k+d,unit:'marbles',
    clue:`Find ${y}’s marbles first, then ${z}’s, then add all three.`,start:`${y} has ${base} × ${k} marbles.`,
    steps:[[`Find ${y}’s marbles.`,`${base} × ${k} = ${base*k}`],[`Find ${z}’s marbles.`,`${base*k} + ${d} = ${base*k+d}`],['Add the three amounts.',`${base} + ${base*k} + ${base*k+d} = ${base+base*k+base*k+d}`]],
    slips:[say(base*k+base*k+d,`${x}’s marbles were left out`,`Add ${x}’s marbles to the other two as well.`)]});
  }},
 {id:'p5-every-nth',family:'whole-numbers:F038',from:[107956],title:'Count every nth person or number',objective:'Divide the total by the gap between winners and keep the whole number to count every nth place.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const k=m.r.int(3,9),N=m.r.int(300,3000),item=m.r.pick(['a free gift','a free drink','a free ticket']),ans=Math.floor(N/k);
    return m.ask({context:[`${N.toLocaleString('en-SG')} people visited a fair. Every ${ord(k)} visitor received ${item}.`],ask:`How many visitors received ${item}?`,answer:ans,
     clue:`Every ${ord(k)} visitor wins, so each full group of ${k} visitors has exactly one winner. Divide to see how many full groups there are.`,start:`Divide ${num(N)} by ${k}.`,
     steps:[[`Each full group of ${k} visitors has one winner.`],['Divide the visitors by the group size and keep the whole number.',`${num(N)} ÷ ${k} = ${ans} remainder ${N%k}`]],
     slips:N%k?[say(ans+1,'the remainder was counted as a winner',`The last ${N%k} visitors are not a full group of ${k}, so none of them is a winner.`)]:[]});
   }
   if(v===1){
    const k=m.r.int(4,12),N=m.r.int(80,900),ans=Math.floor(N/k);
    return m.ask({context:[`Tickets are numbered from 1 to ${N}. A ticket wins a prize if its number is a multiple of ${k}.`],ask:'How many tickets win a prize?',answer:ans,
     clue:`The winning numbers are the multiples of ${k}. Count how many multiples of ${k} there are up to ${N}.`,start:`Divide ${N} by ${k}.`,
     steps:[[`The winning numbers are the multiples of ${k}, starting at ${k}.`],[`Divide ${N} by ${k} and keep the whole number.`,`${N} ÷ ${k} = ${ans} remainder ${N%k}`]],
     slips:[say(ans+1,'0 was counted as a multiple','The tickets start at 1, so 0 is not a ticket.'),say(N-ans,'the tickets that do not win were found','That is the number that do not win. Count the winners.')].filter(s=>s.value!==ans)});
   }
   const [a,b]=m.until(()=>[m.r.int(2,6),m.r.int(3,9)],([a,b])=>a!==b&&lcm(a,b)<a*b&&lcm(a,b)>Math.max(a,b)&&lcm(a,b)<=24),N=m.r.int(120,600),L=lcm(a,b);
   return m.ask({context:[`${N} children stood in a line. Every ${ord(a)} child was given a card. Every ${ord(b)} child was given a ribbon.`],ask:'How many children were given both a card and a ribbon?',answer:Math.floor(N/L),unit:'children',
    clue:'A child who gets both has a position that is a multiple of both numbers. Use the lowest common multiple.',start:`List the first few multiples of ${a} and ${b}.`,
    steps:[[`Find the lowest common multiple of ${a} and ${b}.`,`LCM = ${L}`],['Divide the number of children by it.',`${N} ÷ ${L} = ${Math.floor(N/L)} remainder ${N%L}`]],
    slips:[say(Math.floor(N/(a*b)),'the numbers were multiplied instead of using the lowest common multiple',`${a*b} is a common multiple, but not the lowest one. Use the lowest.`),say(Math.floor(N/a)+Math.floor(N/b),'the children getting each were added','Children at some positions got both, so they were counted twice.')]});
  }},
 {id:'p5-petals-total',family:'four-operations:F010',from:[70663],title:'Two kinds of item from a total and a difference',objective:'Use a total and a difference to find each amount, then divide by the amount in one group and add the counts.',skillIds:['P4.S.MD.03','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(2),[n]=two(m.r);
   const pick=m.until(()=>{const pa=m.r.int(4,12),pb=m.r.int(5,15),na=m.r.int(5,40),nb=m.r.int(5,40);return {pa,pb,na,nb};},({pa,pb,na,nb})=>pa!==pb&&nb*pb>na*pa&&(nb*pb-na*pa)%10===0&&nb*pb-na*pa>=20&&na!==nb);
   const {pa,pb,na,nb}=pick,A=na*pa,B=nb*pb,S=A+B,D=B-A;
   const [text,ask,unit]=v===0?[`${n} picked ${num(S)} petals from roses and sunflowers. Each rose has ${pa} petals and each sunflower has ${pb} petals. There were ${D} fewer petals from roses than from sunflowers.`,`How many flowers did ${n} pick?`,'flowers']
    :[`A shop sold ${num(S)} pens and pencils in packs. Each pack of pens has ${pa} pens and each pack of pencils has ${pb} pencils. The shop sold ${D} fewer pens than pencils.`,'How many packs did the shop sell altogether?','packs'];
   const kind1=v===0?'petals from roses':'pens',kind2=v===0?'petals from sunflowers':'pencils',g1=v===0?'roses':'packs of pens',g2=v===0?'sunflowers':'packs of pencils';
   return m.ask({context:[text],ask,answer:na+nb,unit,
    clue:'Take the difference away from the total and halve it to find the smaller amount. Then divide each amount by the number in one group.',start:`Find ${num(S)} − ${D} first.`,
    steps:[[`Take away the difference. Two equal amounts of the smaller kind are left.`,`${num(S)} − ${D} = ${num(S-D)}`],[`Find the ${kind1}.`,`${num(S-D)} ÷ 2 = ${num(A)}`],[`Find the ${kind2}.`,`${num(A)} + ${D} = ${num(B)}`],[`Find the number of ${g1}.`,`${num(A)} ÷ ${pa} = ${na}`],[`Find the number of ${g2}.`,`${num(B)} ÷ ${pb} = ${nb}`],['Add.',`${na} + ${nb} = ${na+nb}`]],
    slips:[say(na,`only the ${g1} were counted`,'There are two kinds. Find the number of both and add them.'),say(num(S/(pa+pb)).replace(/,/g,''),'the total was divided by the two group sizes added','The two kinds are not in equal numbers. First find the amount of each kind using the difference.')].filter(s=>Number.isInteger(Number(s.value)))});
  }},
 {id:'p5-total-with-leftover',family:'four-operations:F012',from:[70645,73535],title:'Total from equal shares and a leftover',objective:'Count everyone who shared, multiply by the equal share, and add the amount left over.',skillIds:['P4.S.MD.03','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3),[n]=two(m.r),[k,s,r]=m.until(()=>[m.r.int(3,9),m.r.int(6,25),m.r.int(2,5)],([k,s,r])=>r*(k-1)!==s);
   const thing=m.r.pick(['stickers','marbles','sweets']);
   if(v===0){
    const right=`${s} × ${k+1} + ${r}`;
    return m.choose({context:[`${n} and ${k} friends shared a packet of ${thing} equally. Each of them received ${s} ${thing}. There were ${r} ${thing} left.`],ask:`Which expression gives the number of ${thing} in the packet at first?`,answer:right,
     clue:`Count everyone who shared, including ${n}. Multiply by the equal share, then add what was left.`,start:`${n} and ${k} friends make ${k} + 1 children.`,
     steps:[['Count the children who shared.',`${k} + 1 = ${k+1}`],['Multiply by the number each received, then add the leftover.',right]],
     slips:[say(`${s} × ${k} + ${r}`,`${n} was left out`,`${n} also received ${s}. Count ${n} as well as the friends.`),say(`(${s} + ${r}) × ${k+1}`,'the leftover was shared as well','The leftover was not given out. Add it once, after multiplying.')]},[`${s} × ${k} + ${r}`,`(${s} + ${r}) × ${k+1}`,`(${s} + ${r}) × ${k}`]);
   }
   if(v===1)return m.ask({context:[`${n} shared a box of ${thing} equally with ${k} friends. Each person received ${s} ${thing}. There were ${r} ${thing} left.`],ask:`How many ${thing} were in the box at first?`,answer:s*(k+1)+r,unit:thing,
    clue:`Count everyone who shared. Multiply by the equal share, then add what was left.`,start:`${n} and ${k} friends make ${k} + 1 people.`,
    steps:[['Count the people who shared.',`${k} + 1 = ${k+1}`],['Find the number given out.',`${k+1} × ${s} = ${(k+1)*s}`],['Add the leftover.',`${(k+1)*s} + ${r} = ${(k+1)*s+r}`]],
    slips:[say(s*k+r,`${n} was left out`,`${n} also received ${s}. Count ${n} as well.`),say(s*(k+1),'the leftover was not added','Add the ones that were left over.')]});
   return m.ask({context:[`A shop packs eggs in boxes of ${s}. ${k} boxes are full. There is also a box with ${r} eggs in it.`],ask:'How many eggs are there altogether?',answer:k*s+r,unit:'eggs',
    clue:'Multiply the full boxes by the number in a box. Then add the eggs in the last box.',start:`Find ${k} × ${s}.`,
    steps:[['Find the eggs in the full boxes.',`${k} × ${s} = ${k*s}`],['Add the eggs in the last box.',`${k*s} + ${r} = ${k*s+r}`]],
    slips:[say(k*(s+r),'the extra eggs were added to every box','Only one box has the extra eggs. Multiply first, then add them once.')]});
  }},
];
export default define(5,PATTERNS);
