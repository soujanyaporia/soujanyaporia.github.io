import {define,type Pattern,type Maker} from './define';
import {NAMES,num,two} from '../core/kit';

const AS='P3.S.AS.01',TABLES='P3.S.MD.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04',WN1='P3.S.WN.01',WN3='P3.S.WN.03',M3='P3.S.MEASURE.03';
const names=(m:Maker,n:number)=>m.r.shuffle(NAMES).slice(0,n);
const listed=(a:(string|number)[])=>`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
/** Every number that uses each digit once and does not start with 0, smallest first. */
const made=(d:number[])=>[...new Set(perms(d).filter(p=>p[0]!==0).map(p=>Number(p.join(''))))].sort((a,b)=>a-b);
const COLOURS=['red','blue','green','white','black','grey','yellow','pink'];

const PATTERNS:Pattern[]=[
 {id:'p3-number5-outfits',family:'read:p3-089',from:[105260],title:'Count the different pairs that can be made',objective:'Pair each item of one kind with each item of another kind and count all the pairs.',skillIds:[TABLES],
  make:m=>{
   const [a]=two(m.r),[A,As,B,Bs,whole]=m.r.pick([['shirt','shirts','skirt','skirts','outfits'],['cap','caps','T-shirt','T-shirts','outfits'],['cup','cups','plate','plates','sets'],['bag','bags','bottle','bottles','sets']]);
   const [x,y]=m.until(()=>[m.r.int(2,4),m.r.int(2,4)],([p,q])=>p+q>4);
   const ca=m.r.shuffle(COLOURS).slice(0,x),cb=m.r.shuffle(COLOURS).slice(0,y),n=x*y;
   return m.ask({ask:`How many different ${whole} can ${a} make?`,answer:n,unit:whole,
    context:[`${a} has ${x} ${As}: ${listed(ca)}.`,`${a} also has ${y} ${Bs}: ${listed(cb)}.`,`Each time, ${a} picks one ${A} and one ${B}.`],
    clue:`Start with one ${A} and match it with every ${B}. Then do the same for the next ${A}.`,start:`List the pairs that use the ${ca[0]} ${A}.`,
    steps:[[`The ${ca[0]} ${A} can go with each ${B}.`,cb.map(c=>`${ca[0]} + ${c}`).join(', ')],[`So each ${A} makes ${y} pairs.`],[`There are ${x} ${As}.`,`${x} × ${y} = ${n}`]],
    slips:[{value:x+y,slip:'added the two numbers of items',say:`Each ${A} can go with every ${B}. Count the pairs, not the items.`},{value:Math.min(x,y),slip:'used each item only once',say:'An item can be used again in another pair.'}]});
  }},
 {id:'p3-number5-division-sentence',family:'read:p3-090',from:[60625],title:'Choose the number sentence for a sharing story',objective:'Tell when a story is about sharing or grouping and pick the division sentence.',skillIds:[DIV,TABLES],
  make:m=>{
   const v=m.variant(4),[a]=two(m.r),each=m.r.int(2,6),groups=m.until(()=>m.r.int(3,9),g=>g!==each),T=each*groups;
   const s=[
    {c:[`${a} has ${T} beads.`,`${a} shares them equally among ${groups} friends.`],q:'the number of beads each friend gets',d:groups},
    {c:[`${a} has ${T} eggs.`,`${a} puts ${each} eggs into each box until all the eggs are packed.`],q:'the number of boxes',d:each},
    {c:[`${a} has ${T} ℓ of juice.`,`${a} pours all of it into jugs. Each jug holds ${each} ℓ.`],q:'the number of jugs filled',d:each},
    {c:[`${a} has a ribbon ${T} m long.`,`${a} cuts it into ${groups} equal pieces.`],q:'the length of each piece in metres',d:groups}][v];
   const op=(o:string)=>`${T} ${o} ${s.d}`;
   return m.choose({ask:`Which number sentence gives ${s.q}?`,answer:op('÷'),context:s.c,
    clue:'A whole amount is split into equal parts. Think about which sign splits.',start:`Decide what ${T} stands for and what ${s.d} stands for.`,
    steps:[[`${T} is the whole amount. It is split into equal parts.`],['Splitting into equal parts is division.',op('÷')]],
    slips:[{value:op('×'),slip:'multiplied',say:'Multiplying makes a bigger total. Here the total is being split.'},{value:op('−'),slip:'subtracted once',say:'Taking away once does not make equal parts.'}]},[op('×'),op('+'),op('−')]);
  }},
 {id:'p3-number5-two-shapes-sticks',family:'read:p3-091',from:[32359],title:'Sticks for two shapes: find how many of each',objective:'List the ways to use all the sticks on two kinds of shapes and keep the way that fits a clue.',skillIds:[TABLES,AS],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   const d=m.until(()=>{const [P,Q]=m.r.pick([[['square',4],['triangle',3]],[['pentagon',5],['triangle',3]],[['pentagon',5],['square',4]],[['hexagon',6],['square',4]]] as [[string,number],[string,number]][]),x=m.r.int(1,9),y=m.r.int(1,9),S=P[1]*x+Q[1]*y;
     const all:[number,number][]=[];for(let i=1;i*P[1]<S;i++)if((S-i*P[1])%Q[1]===0)all.push([i,(S-i*P[1])/Q[1]]);return {P,Q,x,y,S,all};},
    t=>t.S<=50&&(v?t.y:t.x)>1&&t.all.length>1&&(v?t.y>t.x:t.x>t.y)&&t.all.filter(([i,j])=>v?j>i:i>j).length===1);
   const {P,Q,x,y,S,all}=d,more=v?Q:P,less=v?P:Q,ans=v?y:x;
   return m.ask({ask:`How many ${more[0]}s did ${a} make?`,answer:ans,unit:`${more[0]}s`,
    context:[`${a} used ${P[1]} sticks for each ${P[0]} and ${Q[1]} sticks for each ${Q[0]}. No shapes shared a stick.`,`${a} used ${S} sticks altogether and made more ${more[0]}s than ${less[0]}s. ${a} made at least one of each.`],
    clue:`Try one shape, then two of it, and so on. See if the sticks left can all make the other shape.`,start:`Try 1 ${P[0]}. It uses ${P[1]} sticks. Can the rest make whole ${Q[0]}s?`,
    steps:[[`List the ways to use exactly ${S} sticks.`,all.map(([i,j])=>`${i} ${P[0]}${i>1?'s':''} and ${j} ${Q[0]}${j>1?'s':''}`).join('; ')],[`Keep the way with more ${more[0]}s than ${less[0]}s.`,`${x} ${P[0]}${x>1?'s':''} and ${y} ${Q[0]}${y>1?'s':''}`],[`So the number of ${more[0]}s is:`,`${ans}`]],
    slips:[{value:v?x:y,slip:`gave the number of ${less[0]}s`,say:`The question asks for the ${more[0]}s.`}]});
  }},
 {id:'p3-number5-wrong-operation',family:'read:p3-095',from:[103700],title:'Put right an answer after using the wrong sign',objective:'Undo the wrong step to find the starting number, then do the step that was meant.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(3),[a]=two(m.r),k=m.r.int(2,6),n=m.r.int(3,15);
   let meant:string,did:string,wrong:number,start:number,right:number,back:string,again:string;
   if(v===0){start=n*k;wrong=n;right=start*k;meant=`multiply a number by ${k}`;did=`divided it by ${k}`;back=`${wrong} × ${k} = ${start}`;again=`${start} × ${k} = ${right}`;}
   else if(v===1){start=n*k;wrong=start*k;right=n;meant=`divide a number by ${k}`;did=`multiplied it by ${k}`;back=`${wrong} ÷ ${k} = ${start}`;again=`${start} ÷ ${k} = ${right}`;}
   else{const d=m.r.int(15,90),s=d+m.r.int(20,200);start=s;wrong=s-d;right=s+d;meant=`add ${d} to a number`;did=`subtracted ${d} from it`;back=`${wrong} + ${d} = ${start}`;again=`${start} + ${d} = ${right}`;}
   return m.ask({ask:'What is the correct answer?',answer:right,context:[`${a} was asked to ${meant}.`,`By mistake, ${a} ${did} and got ${wrong}.`],
    clue:'First undo the mistake to get back the number. Then do what was asked.',start:`Work backwards from ${wrong}. Use the opposite of what ${a} did.`,
    steps:[['Undo the wrong step to find the number.',back],['Now do the right step.',again]],
    slips:[{value:start,slip:'stopped at the starting number',say:`That is the number ${a} began with. Now do the step that was asked.`},{value:wrong,slip:'kept the wrong answer',say:'That answer came from the wrong sign. Undo it first.'}]});
  }},
 {id:'p3-number5-queue-distance',family:'read:p3-107',from:[108375],title:'Work out a line’s order, then a distance',objective:'Use clues to put children in order, then count the gaps between two of them.',skillIds:[MUL,M3],
  make:m=>{
   const [p,q,r,s]=names(m,4),d=m.r.pick([30,40,50,60,70,80]),order=[p,q,r,s];
   const [i,j]=m.r.pick([[0,2],[1,3],[0,3]]),gaps=j-i,[X,Y]=m.r.shuffle([order[i],order[j]]);
   return m.ask({ask:`How far apart are ${X} and ${Y}?`,answer:gaps*d,unit:'cm',
    context:[`Four children, ${listed([...order].sort())}, stand in a line, one behind another.`,...m.r.shuffle([`${s} is last in the line.`,`${r} is directly in front of ${s}.`,`${q} is directly behind ${p}.`]),`Each child is ${d} cm from the next child.`],
    clue:'Place the children in order first. Then count the spaces between the two children, not the children.',start:`Put ${s} at the back. Then place the child directly in front of ${s}.`,
    steps:[['Put the children in order from the front.',order.join(', ')],[`Count the spaces between ${order[i]} and ${order[j]}.`,`${gaps} spaces`],['Multiply by the length of one space.',`${gaps} × ${d} = ${gaps*d} cm`]],
    slips:[{value:(gaps+1)*d,slip:'counted children instead of spaces',say:'Count the spaces between them. There is one space fewer than the children.'},{value:d,slip:'gave one space only',say:'There is more than one space between them.'}]});
  }},
 {id:'p3-number5-full-boxes',family:'read:p3-111',from:[48900],title:'Full boxes when one kind runs out first',objective:'Find how many boxes each kind can fill, use the smaller number, and find what is left.',skillIds:[DIV,MUL,AS],
  make:m=>{
   const [who]=two(m.r),[A,B]=m.r.pick([['green apples','red apples'],['blue beads','red beads'],['lemon tarts','egg tarts'],['pencils','erasers'],['roses','lilies']]);
   const a=m.r.int(2,6),b=m.r.int(2,6),N=m.r.int(6,20),left=m.r.int(2,3*a),first=m.r.int(0,1);
   const X=a*N+left,Y=b*N,stock=[`${X} ${A}`,`${Y} ${B}`];if(first)stock.reverse();
   return m.pair({ask:`(a) How many boxes can be filled? (b) How many ${A} are left?`,
    context:[`${who} has ${stock[0]} and ${stock[1]}.`,`Each full box needs ${a} ${A} and ${b} ${B}. ${who} fills as many boxes as possible.`],
    clue:'Find how many boxes each kind is enough for. A full box needs both kinds.',start:`See how many groups of ${a} are in ${X}, and how many groups of ${b} are in ${Y}.`,
    steps:[[`Find the boxes the ${A} can fill.`,`${X} ÷ ${a} = ${Math.floor(X/a)}${X%a?` remainder ${X%a}`:''}`],[`Find the boxes the ${B} can fill.`,`${Y} ÷ ${b} = ${N}`],['(a) The smaller number is the number of full boxes.',`${N} boxes`],[`(b) Take away the ${A} used.`,`${X} − ${N} × ${a} = ${left}`]]},[N,left],['(a) Boxes',`(b) ${A[0].toUpperCase()+A.slice(1)} left`]);
  }},
 {id:'p3-number5-rank-clue',family:'read:p3-112',from:[59322],title:'Two possible times: use the race result to choose',objective:'Find the two values that fit a difference and use the finishing order to rule one out.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),[a,b,c]=names(m,3);
   const {x,d,y}=m.until(()=>{const x=m.r.int(20,90)*10,d=m.r.int(10,30)*10,y=v?x-m.r.int(1,d/10-1)*10:x+m.r.int(1,d/10-1)*10;return {x,d,y};},t=>t.x-t.d>0&&t.y>0);
   const ans=v?x+d:x-d,out=v?x-d:x+d,end=v?'first':'last';
   return m.ask({ask:`How long did ${b} take?`,answer:ans,unit:'seconds',
    context:[`${a}, ${b} and ${c} ran a race.`,`${a} took ${x} seconds. ${c} took ${y} seconds and came in ${end}.`,`The difference between the times of ${a} and ${b} was ${d} seconds.`],
    clue:`A difference does not say who was faster. Find both possible times, then check who came in ${end}.`,start:`${b} took either ${d} seconds less or ${d} seconds more than ${a}.`,
    steps:[['Find the two possible times.',`${x} − ${d} = ${x-d} or ${x} + ${d} = ${x+d}`],[`${c} came in ${end}, so ${b} was ${v?'slower':'faster'} than ${y} seconds.`,`${out} seconds does not fit`],[`So ${b}’s time is:`,`${ans} seconds`]],
    slips:[{value:out,slip:'chose the time that breaks the race order',say:`Check it: then ${c} would not have come in ${end}.`}]});
  }},
 {id:'p3-number5-odd-product',family:'read:p3-113',from:[110830],title:'Which two numbers multiply to an odd number?',objective:'Know that a product is odd only when both numbers are odd.',skillIds:[WN1,TABLES],
  make:m=>{
   const odd=()=>m.r.int(5,49)*2+1,even=()=>m.r.int(5,49)*2;
   const all=m.until(()=>[odd(),odd(),even(),even(),even()],a=>new Set(a).size===5);
   const [o1,o2,e1,e2,e3]=all,shown=m.r.shuffle(all),pair=(x:number,y:number)=>`${Math.min(x,y)} and ${Math.max(x,y)}`;
   return m.choose({ask:'Two of these numbers are multiplied. The product cannot be divided by 2 exactly. Which two numbers are they?',answer:pair(o1,o2),context:[`The numbers are ${listed(shown)}.`],
    clue:'Think about odd × odd, odd × even and even × even. Which one gives an odd product?',start:'A number that cannot be divided by 2 exactly is odd. Look at the last digit of each number.',
    steps:[['An even number times any number is even. So both numbers must be odd.'],['Pick the two odd numbers.',pair(o1,o2)]],
    slips:[{value:pair(o1,e1),slip:'chose one odd and one even number',say:'Odd × even gives an even product. Both numbers must be odd.'},{value:pair(e2,e3),slip:'chose two even numbers',say:'Even × even gives an even product.'}]},[pair(o1,e1),pair(o2,e2),pair(e2,e3)]);
  }},
 {id:'p3-number5-box-bound',family:'read:p3-114',from:[112394],title:'The greatest or least number that fits in a box',objective:'Find the number that makes both sides equal, then step one down or up to keep the sentence true.',skillIds:[AS,WN3],
  make:m=>{
   const v=m.variant(3),a=m.r.int(105,590),gap=m.r.int(105,400),T=a+gap,less=v<2,ans=less?gap-1:gap+1;
   const line=v===0?`${a} + ☐ < ${T}`:v===1?`${T} > ${a} + ☐`:`${a} + ☐ > ${T}`;
   const words=v===0?`${a} + ☐ is less than ${num(T)}.`:v===1?`${num(T)} is greater than ${a} + ☐.`:`${a} + ☐ is greater than ${num(T)}.`;
   return m.ask({ask:`What is the ${less?'greatest':'least'} whole number that can go in the box?`,answer:ans,context:[words],
    clue:'First find the number that makes both sides equal. Then decide if the box must be smaller or larger.',start:`Find ${num(T)} − ${a}. Then check whether that number itself works.`,
    steps:[['Find the number that makes the two sides equal.',`${num(T)} − ${a} = ${gap}`],[less?`The box must give a total less than ${num(T)}, so take 1 away.`:`The box must give a total greater than ${num(T)}, so add 1.`,`${gap} ${less?'−':'+'} 1 = ${ans}`]],
    slips:[{value:gap,slip:'gave the number that makes the sides equal',say:`With ${gap} the two sides are equal. They must not be equal.`},{value:less?gap+1:gap-1,slip:'stepped the wrong way',say:'Put your number back in the sentence and check that it is true.'}],extra:{display:line}});
  }},
 {id:'p3-number5-closest-target',family:'read:p3-115',from:[34399],title:'Make the number closest to a target from digit cards',objective:'Make the nearest number below and above a target and choose the one with the smaller difference.',skillIds:[WN3,AS],
  make:m=>{
   const d=m.until(()=>{const ds=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,4),T=m.r.int(2,8)*1000,all=made(ds),lo=all.filter(x=>x<T).pop(),hi=all.find(x=>x>T);return {ds,T,lo,hi};},
    t=>t.lo!==undefined&&t.hi!==undefined&&t.T-t.lo<900&&t.hi-t.T<900&&t.T-t.lo!==t.hi-t.T);
   const {ds,T}=d,lo=d.lo!,hi=d.hi!,ans=T-lo<hi-T?lo:hi;
   return m.ask({ask:`What is the number closest to ${num(T)} that you can make?`,answer:ans,context:[`Use each of the digits ${listed(ds)} once to make a 4-digit number.`],
    clue:'Find the nearest number below the target and the nearest number above it. Compare how far each one is.',start:`Below ${num(T)}, make the greatest number you can. Above ${num(T)}, make the smallest number you can.`,
    steps:[[`The nearest number below ${num(T)} is ${num(lo)}.`,`${num(T)} − ${num(lo)} = ${num(T-lo)}`],[`The nearest number above ${num(T)} is ${num(hi)}.`,`${num(hi)} − ${num(T)} = ${num(hi-T)}`],['Choose the number with the smaller difference.',`${ans}`]],
    slips:[{value:ans===lo?hi:lo,slip:'chose the farther number',say:'Find both differences and take the smaller one.'}]});
  }},
 {id:'p3-number5-second-place',family:'read:p3-116',from:[105243],title:'Second greatest or second smallest number from digits',objective:'Make the greatest or smallest number first, then change its last places to get the next one.',skillIds:[WN3,WN1],
  make:m=>{
   const v=m.variant(3),small=v===1;
   const ds=m.until(()=>{const p=m.r.shuffle([1,2,3,4,5,6,7,8,9]);return v===0?p.slice(0,4):v===1?[0,...p.slice(0,3)]:[p[0],p[0],p[1],p[2]];},a=>made(a).length>2);
   const all=made(ds),first=small?all[0]:all[all.length-1],ans=small?all[1]:all[all.length-2],word=small?'smallest':'greatest';
   return m.ask({ask:`What is the second ${word} 4-digit number you can make?`,answer:ans,context:[`Use each of these digits once: ${m.r.shuffle(ds).join(', ')}.`,...(small?['A number cannot start with 0.']:[])],
    clue:`Make the ${word} number first. Then make the smallest change you can at the end.`,start:small?'Put the smallest digit that is not 0 first. Then place the other digits from smallest to greatest.':'Place the digits from greatest to smallest.',
    steps:[[`Make the ${word} number.`,`${first}`],['Change only the last places to get the very next number.',`${first} → ${ans}`]],
    slips:[{value:first,slip:`gave the ${word} number`,say:`That is the ${word}. The question asks for the second ${word}.`}]});
  }},
 {id:'p3-number5-smallest-gap',family:'read:p3-117',from:[69471],title:'Find the smallest difference between two numbers',objective:'Put numbers in order and compare neighbours to find the two that are closest.',skillIds:[WN3,AS],
  make:m=>{
   const v=m.variant(2);
   const d=m.until(()=>{const gap=m.r.int(12,190),p=v?m.r.int(2,8)*1000-m.r.int(1,gap-1):m.r.int(1100,9700),list=[p,p+gap,m.r.int(1000,9999),m.r.int(1000,9999)],s=[...list].sort((x,y)=>x-y);return {gap,list,s};},
    ({gap,s,list})=>list.every(x=>x<=9999)&&new Set(list).size===4&&s.slice(1).every((x,i)=>x-s[i]===gap||x-s[i]>gap+60)&&s.slice(1).filter((x,i)=>x-s[i]===gap).length===1);
   const {gap,list,s}=d,diffs=s.slice(1).map((x,i)=>x-s[i]),far=s[3]-s[0];
   return m.ask({ask:'One of these numbers is subtracted from another. What is the smallest answer you can get?',answer:gap,context:[`The numbers are ${listed(m.r.shuffle(list).map(num))}.`],
    clue:'The smallest answer comes from the two numbers that are closest together.',start:'Write the numbers from smallest to greatest. Then look at the numbers next to each other.',
    steps:[['Put the numbers in order.',s.map(num).join(', ')],['Subtract each pair of neighbours.',s.slice(1).map((x,i)=>`${num(x)} − ${num(s[i])} = ${num(diffs[i])}`).join(', ')],['Choose the smallest difference.',`${gap}`]],
    slips:[{value:far,slip:'used the greatest and the smallest numbers',say:'Those two are farthest apart. Find the two that are closest.'}]});
  }},
];
export default define(3,PATTERNS);
