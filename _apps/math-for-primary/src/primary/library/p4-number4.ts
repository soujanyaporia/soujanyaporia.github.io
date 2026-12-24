import {define,type Pattern} from './define';
import {table} from './figure';
import {NAMES,gcd,lcm,num,two,type Slip} from '../core/kit';

/** More Primary 4 number types: gaps and multiples, counting choices, digit puzzles and reasoning from totals. */
const slip=(value:number|string,what:string,say:string):Slip=>({value,slip:what,say});
const both=(a:number,b:number,what:string,say:string):Slip=>slip(JSON.stringify([String(a),String(b)]),what,say);
const factorsOf=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);
const andList=(x:(string|number)[])=>x.length>1?`${x.slice(0,-1).join(', ')} and ${x[x.length-1]}`:String(x[0]);

const PATTERNS:Pattern[]=[
 {id:'p4-n4-removed-multiple',family:'read:p4-072',from:[55663,106480],title:'One gives away a multiple of what the other gives',objective:'Compare the gap before and after to find the amounts given away, when one is a number of times the other.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),k=m.r.int(3,5);
   if(v===0){
    const u=m.r.int(8,60),left=m.r.int(15,90),first=left+k*u,other=first-u;
    return m.ask({ask:`How many marbles did ${A} have at first?`,answer:first,unit:'marbles',
     context:[`${A} and ${B} had the same number of marbles at first.`,`Then both gave some marbles away. ${A} gave away ${k} times as many marbles as ${B}.`,`In the end, ${A} had ${left} marbles and ${B} had ${other} marbles.`],
     clue:`They started the same. The gap at the end comes only from what was given away. Draw ${B}'s part as 1 unit and ${A}'s part as ${k} units.`,start:`Find how many more marbles ${B} has than ${A} in the end: ${other} − ${left}.`,
     steps:[['Find the gap in the end.',`${other} − ${left} = ${other-left}`],[`${A} gave ${k} units and ${B} gave 1 unit, so the gap is ${k-1} units.`,`1 unit = ${other-left} ÷ ${k-1} = ${u}`],[`Add back the ${k} units ${A} gave away.`,`${left} + ${k} × ${u} = ${first}`]],
     slips:[slip(u,'only 1 unit was found',`That is what ${B} gave away. Find what ${A} had at first.`),slip(k*u,'only the marbles given away were found',`That is what ${A} gave away. Add what ${A} still had.`)]});
   }
   const item=m.r.pick([['chocolate cakes','banana cakes'],['red balloons','blue balloons'],['chicken pies','tuna pies']]);
   if(v===1){
    const d=m.until(()=>({u:m.r.int(12,45),G:m.r.int(10,60)}),x=>(k-1)*x.u-x.G>=5),F=(k-1)*d.u-d.G,x=k*d.u+m.r.int(12,60);
    return m.ask({ask:`How many ${item[0]} were sold?`,answer:k*d.u,
     context:[`A shop had ${d.G} more ${item[0]} than ${item[1]}.`,`It sold ${k} times as many ${item[0]} as ${item[1]}.`,`Then there were ${F} more ${item[1]} than ${item[0]} left. The shop had ${x} ${item[0]} at first.`],
     clue:'At first one kind is ahead. In the end the other kind is ahead. Add the two gaps to see how many more of the first kind were sold.',start:`The ${item[0]} lost their lead of ${d.G} and then fell ${F} behind.`,
     steps:[[`Find how many more ${item[0]} were sold than ${item[1]}.`,`${d.G} + ${F} = ${d.G+F}`],[`This is ${k} units − 1 unit = ${k-1} units.`,`1 unit = ${d.G+F} ÷ ${k-1} = ${d.u}`],[`The ${item[0]} sold are ${k} units.`,`${k} × ${d.u} = ${k*d.u}`]],
     slips:[slip(d.u,'only 1 unit was found',`1 unit is the number of ${item[1]} sold. The ${item[0]} sold are ${k} units.`),...((d.G-F)%(k-1)===0?[slip(k*(d.G-F)/(k-1),'the two gaps were subtracted','The lead changed sides, so add the two gaps.')]:[])]});
   }
   const u=m.r.int(8,35),drop=(k-1)*u,end=m.r.int(5,30),G=drop+end;
   return m.ask({ask:`How many stickers did ${B} give away?`,answer:u,unit:'stickers',
    context:[`At first, ${A} had ${G} more stickers than ${B}.`,`Then ${A} gave away ${k} times as many stickers as ${B} gave away.`,`In the end, ${A} still had ${end} more stickers than ${B}.`],
    clue:`The gap gets smaller because ${A} gave away more than ${B}.`,start:`The gap went from ${G} down to ${end}.`,
    steps:[['Find how much the gap became smaller.',`${G} − ${end} = ${drop}`],[`${A} gave ${k} units and ${B} gave 1 unit. The difference is ${k-1} units.`,`1 unit = ${drop} ÷ ${k-1} = ${u}`]],
    slips:[slip(k*u,`${A}'s stickers were given`,`That is what ${A} gave away. ${B} gave away 1 unit.`),slip(drop,'the change in the gap was given',`The change in the gap is ${k-1} units. Find 1 unit.`)]});
  }},
 {id:'p4-n4-independent-choices',family:'read:p4-077',from:[32176,53965],title:'Count the different sets and dice results',objective:'Count every possible set by listing in order or by multiplying the number of choices.',skillIds:['P4.S.MD.01','P4.S.FACT.01'],
  make:m=>{
   const v=m.variant(2),N=m.r.pick(NAMES);
   if(v===0){
    const mains=['rice','noodles','pasta','porridge'],sides=['soup','salad','an egg','fruit'],drinks=['tea','milk','juice','water'];
    const d=m.until(()=>[m.r.int(2,4),m.r.int(2,4),m.r.int(2,4)],x=>x[0]*x[1]*x[2]>=12),[a,b,c]=d,total=a*b*c;
    return m.ask({ask:'How many different set meals are possible?',answer:total,
     context:['A set meal has one main dish, one side and one drink.'],
     picture:table('Set meal choices',['Part of the meal','Choices'],[['Main dish',andList(mains.slice(0,a))],['Side',andList(sides.slice(0,b))],['Drink',andList(drinks.slice(0,c))]]),
     clue:'Each main dish can go with every side. Each of those pairs can go with every drink.',start:`Start with ${mains[0]}. It can go with ${b} sides and ${c} drinks.`,
     steps:[['Count the pairs of one main dish and one side.',`${a} × ${b} = ${a*b}`],['Each pair can have any of the drinks.',`${a*b} × ${c} = ${total}`]],
     slips:[slip(a+b+c,'the choices were added','Each main dish goes with every side and every drink, so multiply.'),slip(a*b,'the drinks were left out','Each pair can also have different drinks.')]});
   }
   const T=m.r.pick([4,6,8,10,12,18,20,24,30]),pairs:string[]=[];for(let x=1;x<=6;x++)if(T%x===0&&T/x<=6)pairs.push(`${x} and ${T/x}`);
   return m.ask({ask:`In how many ways can ${N} get a product of ${T}?`,answer:pairs.length,
    context:[`${N} rolls a white die and a black die. Each die has the numbers 1 to 6.`,`${N} multiplies the number on the white die by the number on the black die.`,'The same two numbers the other way round count as another way.'],
    clue:'Find the pairs of factors of the product. Both factors must be on a die, so they cannot be more than 6.',start:'Try the white die from 1 to 6, one number at a time.',
    steps:[['Try each number on the white die and find the number needed on the black die. Keep only 1 to 6.'],[`The ways (white and black) are ${pairs.join('; ')}.`],['Count the ways.',`${pairs.length}`]],
    slips:[slip(Math.ceil(pairs.length/2),'swapped numbers were counted only once','The white die and the black die are different, so count both orders.'),slip(factorsOf(T).length,'all factors were counted',`A die has only 1 to 6. Keep only pairs where both numbers are on a die.`)]});
  }},
 {id:'p4-n4-letter-sum',family:'read:p4-078',from:[54572,114386],title:'Find the digits that letters stand for',objective:'Work column by column, using regrouping, to find the digit each letter stands for.',skillIds:['P4.S.WN.04','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),A=m.r.int(2,9),B=m.until(()=>m.r.int(1,9),x=>x!==A);
   const form=[['AB','AB','B'],['AB','BB','B'],['BA','AA','A']][v],val=(w:string)=>Number(w.replace(/A/g,String(A)).replace(/B/g,String(B)));
   const total=form.reduce((s,w)=>s+val(w),0),L=v===2?'A':'B',O=v===2?'B':'A',l=v===2?A:B,o=v===2?B:A,carry=Math.floor(3*l/10);
   const cells=(w:string)=>{const p=w.padStart(3,' ').split('');return p.map(c=>c.trim());};
   const tens=form.filter(w=>w.length===2).map(w=>w[0]),rest=total-3*l;
   const same=tens[0]===tens[1];
   return m.pair({ask:'(a) Which digit is A? (b) Which digit is B?',
    context:['In this addition, each letter stands for one digit. A and B are different digits. Neither of them is 0.'],
    picture:table('Column addition',['','Hundreds','Tens','Ones'],[...form.map((w,i)=>[i?'+':'',...cells(w)]),['Total',...cells(String(total))]]),
    clue:'Start with the ones column. The same letter appears three times there.',start:`In the ones column, ${L} + ${L} + ${L} ends in ${total%10}. Try the digits from 1 to 9.`,
    steps:[[`Find ${L} from the ones column. Only one digit works.`,`${l} + ${l} + ${l} = ${3*l}`],[carry?`Regroup: write ${total%10} and carry ${carry} to the tens.`:'No regrouping is needed for the ones.'],
     [`Take the ones column away from the total to see what the tens digits make.`,`${total} − ${3*l} = ${rest}`],
     [same?`The two tens digits are both ${O}.`:`The tens digits are ${O} and ${L}, and ${L} is ${l}.`,same?`${rest} ÷ 20 = ${o}`:`${rest} ÷ 10 − ${l} = ${o}`]]},
    [A,B],['(a) A','(b) B']);
  }},
 {id:'p4-n4-shared-member',family:'read:p4-091',from:[62659],title:'True, false or cannot tell: two totals sharing a person',objective:'Compare two totals that share a person to decide what can and cannot be known.',skillIds:['P4.S.WN.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B)),thing=m.r.pick(['badges','stamps','shells','cards']);
   const d=m.r.int(5,30),s1=m.r.int(60,150),s2=s1+d,choices=['True','False','Not possible to tell'];
   let statement:string,answer:string,why:string;
   if(v===2){
    const other=m.r.pick([B,C]);statement=m.r.pick([`${A} has more ${thing} than ${other}.`,`${other} has more ${thing} than ${A}.`]);answer=choices[2];
    why=`${A} could have very few or very many ${thing}. The totals stay true either way, but the answer changes.`;
   }else{
    const e=m.r.int(2,9),right=v===0,kind=m.r.int(0,1);
    statement=kind===0?(right?`${C} has more ${thing} than ${B}.`:`${B} has more ${thing} than ${C}.`):`${C} has ${right?d:d+e} more ${thing} than ${B}.`;
    answer=right?choices[0]:choices[1];why=`${A} is in both totals, so ${C} has exactly ${d} more ${thing} than ${B}.`;
   }
   return m.choose({ask:`Is this statement true, false, or not possible to tell? “${statement}”`,answer,
    context:[`${A} and ${B} have ${s1} ${thing} altogether.`,`${A} and ${C} have ${s2} ${thing} altogether.`],
    clue:`${A} is counted in both totals. Think about what makes the two totals different.`,start:`Find the difference between the totals: ${s2} − ${s1}.`,
    steps:[['Find the difference between the two totals.',`${s2} − ${s1} = ${d}`],[why],['So the statement is decided.',answer]],
    slips:choices.filter(c=>c!==answer).map(c=>slip(c,'the two totals were not compared carefully',c===choices[2]?`${A} is in both totals. Take one total from the other to compare ${B} and ${C}.`:answer===choices[2]?`Try giving ${A} a small number and then a big number. Does your answer stay the same?`:`Find which of ${B} and ${C} has more, and by how many.`))},choices.filter(c=>c!==answer));
  }},
 {id:'p4-n4-three-kinds',family:'read:p4-092',from:[42778],title:'Three colours with a total count and a total mass',objective:'Set aside the extra items, then swap in pairs to match both the total number and the total mass.',skillIds:['P4.S.MD.02','P4.S.MD.03'],
  make:m=>{
   const [a,b,c]=m.r.pick([[2,5,10],[2,5,8],[3,6,10],[2,6,9]]),k=m.r.int(2,6);
   const d=m.until(()=>({g:m.r.int(3,9),r:m.r.int(2,12)}),x=>b*x.g>a*x.r),{g,r}=d,y=g+k,n=r+g+y,W=a*r+b*g+c*y,n2=n-k,W2=W-c*k,step=b+c-2*a,who=m.r.pick(NAMES);
   return m.pair({ask:'(a) How many yellow marbles are there? (b) How much heavier are all the green marbles together than all the red marbles together, in grams?',
    context:[`${who} has ${n} marbles. Each marble is red, green or yellow.`,`There are ${k} more yellow marbles than green marbles. All the marbles have a mass of ${W} g.`],
    picture:table('Mass of one marble',['Colour','Mass of 1 marble'],[['Red',`${a} g`],['Green',`${b} g`],['Yellow',`${c} g`]]),
    clue:`Set aside the ${k} extra yellow marbles. Then green and yellow come in equal numbers.`,start:`The ${k} extra yellow marbles have a mass of ${k} × ${c} g. Take them away from both totals.`,
    steps:[['Set aside the extra yellow marbles.',`${n} − ${k} = ${n2} marbles, ${W} − ${k} × ${c} = ${W2} g`],['Suppose all the marbles left are red.',`${n2} × ${a} = ${n2*a} g`],[`Swap 2 red marbles for 1 green and 1 yellow. The mass goes up by ${step} g.`,`${b} + ${c} − ${2*a} = ${step}`],['Find the number of swaps. This is the number of green marbles.',`(${W2} − ${n2*a}) ÷ ${step} = ${g}`],['(a) Add the extra yellow marbles.',`${g} + ${k} = ${y}`],['(b) Find the number of red marbles and compare the masses.',`${n2} − 2 × ${g} = ${r}, ${g} × ${b} − ${r} × ${a} = ${b*g-a*r}`]]},[y,b*g-a*r],['(a) Yellow marbles','(b) Difference (g)']);
  }},
 {id:'p4-n4-remainder-last-group',family:'read:p4-093',from:[99055],title:'The leftovers go into the last group',objective:'Divide, then add the remainder to one group to find how many it holds.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),b=m.r.int(4,9),q=m.r.int(24,320),rem=m.r.int(2,b-1),N=b*q+rem,who=m.r.pick(NAMES);
   const [thing,box]=m.r.pick([['apples','bag'],['beads','jar'],['cards','box'],['buttons','tin']]),boxes=box==='box'?'boxes':`${box}s`,last=q+rem;
   const first=[`${who} packs ${num(N)} ${thing} equally into ${b} ${boxes}. As many as possible go into each ${box}.`,`Then ${who} puts all the ${thing} left over into the last ${box}.`];
   return m.ask({ask:v?`How many ${thing} are in the first ${box} and the last ${box} altogether?`:`How many ${thing} are in the last ${box}?`,answer:v?q+last:last,context:first,
    clue:'Divide first. The remainder is what is left over, and it all goes into one place.',start:`Divide ${num(N)} by ${b}. Note the remainder.`,
    steps:[['Divide to find the equal share and what is left over.',`${num(N)} ÷ ${b} = ${q} remainder ${rem}`],['Add the leftovers to the last one.',`${q} + ${rem} = ${last}`],...(v?[['Add the first one.',`${q} + ${last} = ${q+last}`] as [string,string]]:[])],
    slips:[slip(v?2*q:q,'the leftovers were forgotten',`The ${rem} left over go into the last ${box}.`),slip(v?q+1+last:q+1,'the answer was rounded up',`No extra ${box} is used. Add the remainder ${rem} to the last one.`)]});
  }},
 {id:'p4-n4-three-equal-after',family:'read:p4-094',from:[111868],title:'Three people end with the same number after giving',objective:'Find the starting amounts from the total and the gaps, then compare them with the equal share at the end.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const [A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B));
   const p=m.r.int(4,20),t=m.r.int(2,12),q=2*p+3*t,c=q+m.r.int(15,70),a=c-p,b=c-q,T=a+b+c,F=T/3;
   return m.pair({ask:`(a) How many beads did ${B} have at first? (b) How many beads did ${C} give to ${B}?`,
    context:[`${A}, ${B} and ${C} had ${T} beads altogether. ${C} had ${p} more beads than ${A} and ${q} more beads than ${B}.`,`${A} gave ${t} beads to ${B}. Then ${C} gave some beads to ${B}.`,'In the end, all three had the same number of beads.'],
    clue:`Make all three the same as ${C} first. Then you have 3 equal parts.`,start:`Add ${p} and ${q} to the total. It then equals 3 times what ${C} had.`,
    steps:[[`Find 3 times what ${C} had.`,`${T} + ${p} + ${q} = ${3*c}`],[`Find what ${C} had at first.`,`${3*c} ÷ 3 = ${c}`],[`(a) Take away the gap to find ${B}'s beads.`,`${c} − ${q} = ${b}`],['Share the total equally to find what each had in the end.',`${T} ÷ 3 = ${F}`],[`(b) Find what ${C} gave away.`,`${c} − ${F} = ${c-F}`]],
    slips:[both(b,F-b,`all of ${B}'s new beads were counted as coming from ${C}`,`${A} also gave ${B} some beads. Look at how many ${C} lost.`)]},[b,c-F],[`(a) ${B}'s beads at first`,`(b) Beads from ${C}`]);
  }},
 {id:'p4-n4-complete-sets',family:'read:p4-104',from:[32656],title:'The most complete sets from what you have',objective:'Divide each stock by what one set needs and use the smallest result.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   if(v===0){
    const need=[m.r.int(2,5),m.r.int(2,6),m.r.int(2,4)],target=m.r.int(12,45),short=m.r.int(0,2);
    const have=need.map((x,i)=>x*(i===short?target:target+m.r.int(2,9))+m.r.int(0,x-1)),names=['pencils','stickers','sweets'],q=have.map((h,i)=>Math.floor(h/need[i]));
    return m.ask({ask:`What is the greatest number of complete party bags ${who} can pack?`,answer:target,
     context:[`Each party bag needs ${andList(need.map((x,i)=>`${x} ${names[i]}`))}.`,`${who} has ${andList(have.map((x,i)=>`${x} ${names[i]}`))}.`],
     clue:'Work out how many bags each item is enough for. The item that runs out first decides.',start:`Find how many bags the ${names[0]} are enough for: ${have[0]} ÷ ${need[0]}.`,
     steps:[...names.map((n,i)=>[`See how many bags the ${n} can fill.`,`${have[i]} ÷ ${need[i]} = ${q[i]}${have[i]%need[i]?` remainder ${have[i]%need[i]}`:''}`] as [string,string]),['Every bag needs all three, so take the smallest.',`${target}`]],
     slips:[slip(Math.max(...q),'the largest result was chosen','One item runs out earlier. Use the smallest number of bags.'),slip(Math.floor(have.reduce((s,x)=>s+x)/need.reduce((s,x)=>s+x)),'all the items were added together','Items cannot replace one another. Check each item on its own.')]});
   }
   const [x,y]=m.r.pick([[4,2],[4,3],[5,2]]),[p,q]=m.r.pick([[3,2],[5,3],[4,3],[2,5],[3,4]]),n=m.r.int(40,160),H=n*(x+y),big=Math.max(p,q),ans=Math.floor(n/big);
   return m.pair({ask:'(a) How many big buttons are there? (b) What is the greatest number of shirts that can be made with these buttons?',
    context:[`${who} has the same number of big buttons and small buttons. Each big button has ${x} holes and each small button has ${y} holes.`,`There are ${H} holes altogether.`,`Each shirt needs ${p} big buttons and ${q} small buttons.`],
    clue:'Pair 1 big button with 1 small button. Then check which kind of button runs out first.',start:`One pair has ${x} + ${y} holes.`,
    steps:[['Count the holes in one pair.',`${x} + ${y} = ${x+y}`],['(a) Find the number of pairs, which is the number of big buttons.',`${H} ÷ ${x+y} = ${n}`],[`(b) The ${p>q?'big':'small'} buttons run out first, as each shirt needs ${big} of them.`,`${n} ÷ ${big} = ${ans}${n%big?` remainder ${n%big}`:''}`]],
    slips:[both(n,Math.floor(n/Math.min(p,q)),'the button that lasts longer was used','A shirt needs both kinds. Use the kind that runs out first.')]},[n,ans],['(a) Big buttons','(b) Shirts']);
  }},
 {id:'p4-n4-smallest-after-fraction',family:'read:p4-114',from:[115455],title:'The fewest at first when the rest packs exactly',objective:'Find a common multiple for the rest that also fits the fraction, to get the smallest starting number.',skillIds:['P4.S.FACT.03','P4.S.FRAC.03'],
  make:m=>{
   const [f,d]=m.r.pick([[1,3],[1,4],[2,5],[1,5],[2,7],[1,6],[3,8]]),k=d-f;
   const [a,b]=m.until(()=>[m.r.int(3,10),m.r.int(3,10)],([a,b])=>a<b&&b%a!==0&&lcm(a,b)<=60),L=lcm(a,b);
   let left=L;for(let i=1;i<=d&&left%k!==0;i++)left+=L;
   const first=left/k*d,who=m.r.pick(['Mr Tan','Mrs Lim','Mr Kumar','Miss Siti']),tried=Array.from({length:left/L},(_,i)=>(i+1)*L);
   return m.ask({ask:`What is the smallest number of toys ${who} could have had at first?`,answer:first,unit:'toys',
    context:[`${who} had some toys. ${f}/${d} of them were broken and thrown away.`,`The rest could be packed into boxes of ${a} with none left over.`,`The rest could also be packed into boxes of ${b} with none left over.`],
    clue:`The toys left are a common multiple of ${a} and ${b}. They are also ${k} of ${d} equal parts, so they must divide by ${k}.`,start:`List the common multiples of ${a} and ${b}, starting with the smallest.`,
    steps:[['The rest is a common multiple of the two box sizes.',`${tried.join(', ')}`],[`The rest is ${k}/${d} of the toys, so take the first one that divides exactly by ${k}.`,`${left} ÷ ${k} = ${left/k}`],[`There are ${d} equal parts at first.`,`${left/k} × ${d} = ${first}`]],
    slips:[slip(left,'the toys left were given',`${left} is only the toys left. Add back the ${f}/${d} that were thrown away.`),slip(L,'the common multiple was given',`${L} fits the boxes. Now use the fraction to find the toys at first.`)]});
  }},
 {id:'p4-n4-number-from-cf-lcm',family:'read:p4-115',from:[48011],title:'Find a number from common factors and a common multiple',objective:'Check each choice against both the common factors and the smallest common multiple.',skillIds:['P4.S.FACT.02','P4.S.FACT.03'],
  make:m=>{
   const d=m.until(()=>({x:m.r.pick([8,9,10,12,15,16,18,20]),y:m.r.int(4,50)}),({x,y})=>x!==y&&gcd(x,y)>1&&gcd(x,y)<Math.min(x,y)&&lcm(x,y)<=100),{x,y}=d,g=gcd(x,y),L=lcm(x,y),cf=factorsOf(g);
   const all=Array.from({length:59},(_,i)=>i+2).filter(n=>n!==x&&n!==y);
   const sameCf=m.r.shuffle(all.filter(n=>gcd(x,n)===g&&lcm(x,n)!==L)),sameL=m.r.shuffle(all.filter(n=>lcm(x,n)===L&&gcd(x,n)!==g));
   const wrong=[...sameCf.slice(0,2),...sameL.slice(0,2)];for(const n of m.r.shuffle(all))if(wrong.length<3&&!wrong.includes(n)&&!(gcd(x,n)===g&&lcm(x,n)===L))wrong.push(n);
   const pick=[wrong[0],...sameL.slice(0,1),...wrong.slice(1)].filter((n,i,s)=>s.indexOf(n)===i).slice(0,3),N=m.r.pick(NAMES);
   return m.choose({ask:`What is ${N}'s other number?`,answer:y,
    context:[`${N} is thinking of two numbers. One of them is ${x}.`,`The only common factors of the two numbers are ${andList(cf)}.`,`The smallest common multiple of the two numbers is ${L}.`],
    clue:'The right number must fit both clues. Test each choice with both.',start:`List the factors of ${x}: ${factorsOf(x).join(', ')}.`,
    steps:[['Keep the choices that share only the given common factors with the first number.'],[`Then check the smallest common multiple. For ${x} and ${y} it is ${L}.`],['Only one choice fits both clues.',`${y}`]],
    slips:pick.map(n=>slip(n,'only one clue was checked',gcd(x,n)===g?`Check the smallest common multiple of ${x} and ${n}. It is not ${L}.`:`List the common factors of ${x} and ${n}. They do not match the clue.`))},pick);
  }},
 {id:'p4-n4-hidden-digit-difference',family:'read:p4-116',from:[60078],title:'Greatest or least difference with hidden digits',objective:'Choose the hidden digits to make one number large and the other small.',skillIds:['P4.S.WN.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),thing=m.r.pick(['television','fridge','camera','bicycle']);
   const hi=m.r.int(6,9),lo=m.r.int(2,hi-2),mask=()=>m.r.pick([[1],[2],[1,2]]),digits=()=>[m.r.int(0,9),m.r.int(0,9)];
   const make=(first:number,hide:number[],d:number[])=>{const s=[first,d[0],d[1]].map(String);return {text:'$'+s.map((c,i)=>hide.includes(i)?'▢':c).join(''),max:Number(s.map((c,i)=>hide.includes(i)?'9':c).join('')),min:Number(s.map((c,i)=>hide.includes(i)?'0':c).join(''))};};
   const P=make(hi,mask(),digits()),Q=make(lo,mask(),digits()),ans=v?P.min-Q.max:P.max-Q.min;
   return m.ask({ask:`What is the ${v?'smallest':'largest'} possible difference between the two prices?`,answer:ans,unit:'dollars',
    context:[`Some paint covers part of two ${thing} prices. Each ▢ hides one digit from 0 to 9.`],
    picture:table(`Prices of two ${thing}s`,['Brand','Price'],[['A',P.text],['B',Q.text]]),
    clue:v?'For the smallest difference, make the dearer price as small as possible and the cheaper price as large as possible.':'For the largest difference, make the dearer price as large as possible and the cheaper price as small as possible.',start:`Brand A costs more. Write digits in its boxes to make it as ${v?'small':'large'} as possible.`,
    steps:[[`Make Brand A as ${v?'small':'large'} as possible.`,`$${v?P.min:P.max}`],[`Make Brand B as ${v?'large':'small'} as possible.`,`$${v?Q.max:Q.min}`],['Subtract.',`${v?P.min:P.max} − ${v?Q.max:Q.min} = ${ans}`]],
    slips:[slip(v?P.max-Q.min:P.min-Q.max,'the digits were chosen the wrong way round',`This gives the ${v?'largest':'smallest'} difference. Read the question again.`),slip(v?P.min-Q.min:P.max-Q.max,'both prices were filled in the same way','Fill one price with large digits and the other with small digits.')]});
  }},
 {id:'p4-n4-equal-part-other-multiple',family:'read:p4-118',from:[105381],title:'Two teams with the same number of boys',objective:'Use the fact that the equal parts cancel to find the other parts from the difference in totals.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),k=m.r.int(2,4),u=m.r.int(25,240),same=m.r.int(60,520),P=same+u,Q=same+k*u;
   const [ga,gb,part,other]=m.r.pick([['Team A','Team B','boys','girls'],['Hall A','Hall B','adults','children'],['School A','School B','girls','boys']]);
   return m.ask({ask:v?`How many ${other} are in ${gb}?`:`How many ${part} are there in ${ga} and ${gb} altogether?`,answer:v?k*u:2*same,unit:other==='children'&&v?'children':(v?other:part),
    context:[`${ga} has ${num(P)} people and ${gb} has ${num(Q)} people. Everyone there is in one of two groups, ${part} or ${other}.`,`${ga} and ${gb} have the same number of ${part}.`,`${gb} has ${k} times as many ${other} as ${ga}.`],
    clue:`The ${part} are equal, so the whole difference between the totals comes from the ${other}. Draw ${ga}'s ${other} as 1 unit.`,start:`Find the difference between the totals: ${num(Q)} − ${num(P)}.`,
    steps:[['Find the difference between the totals.',`${num(Q)} − ${num(P)} = ${num(Q-P)}`],[`${gb} has ${k} units of ${other} and ${ga} has 1 unit. The difference is ${k} − 1 = ${k-1} ${k===2?'unit':'units'}.`,k===2?`1 unit = ${u}`:`1 unit = ${num(Q-P)} ÷ ${k-1} = ${u}`],
     ...(v?[[`Find the ${other} in ${gb}.`,`${k} × ${u} = ${k*u}`] as [string,string]]:[[`Find the ${part} in ${ga}.`,`${num(P)} − ${u} = ${same}`] as [string,string],['Both have the same number, so double it.',`${same} × 2 = ${2*same}`] as [string,string]])],
    slips:v?[slip(u,`the ${other} in ${ga} were given`,`That is ${ga}. ${gb} has ${k} units.`)]:[slip(same,'only one group was counted',`The question asks about both ${ga} and ${gb}.`),slip(u,'1 unit was given',`1 unit is the number of ${other} in ${ga}.`)]});
  }},
];
export default define(4,PATTERNS);
