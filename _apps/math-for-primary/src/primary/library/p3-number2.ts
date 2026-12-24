import {define,type Maker,type Pattern} from './define';
import {NAMES,two,count,type Slip} from '../core/kit';

/** Primary 3: pair totals, remainders, arrays, parity, number names and statements about digits. */
const WN1='P3.S.WN.01',WN2='P3.S.WN.02',WN3='P3.S.WN.03',AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04',REM='P3.S.MD.02';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const PLACES=['thousands','hundreds','tens','ones'];
const ONES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const below100=(n:number)=>n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
/** 1000 to 9999 in words, as written in Singapore schools. */
const words=(n:number)=>{const th=Math.floor(n/1000),h=Math.floor(n/100)%10,r=n%100;return `${ONES[th]} thousand`+(h?` ${ONES[h]} hundred`:'')+(r?` and ${below100(r)}`:'');};

const PATTERNS:Pattern[]=[
 {id:'p3-share-remainder-multiple',family:'four-operations:F036',from:[97724],title:'Pack a multiple equally and find what is left',objective:'Find a multiple of an amount, then divide it into equal groups and find how many are in each group and how many are left over.',skillIds:[REM,DIV],
  make:m=>{
   const [a,b]=two(m.r),[item,box,boxes]=m.r.pick([['marbles','bag','bags'],['stickers','envelope','envelopes'],['beads','box','boxes'],['sweets','packet','packets']]);
   const [B,K,N]=m.until(()=>[m.r.int(20,90),m.r.pick([2,3,4,5]),m.r.int(3,9)],([x,y,z])=>(x*y)%z!==0&&x*y/z>=4),T=B*K,q=Math.floor(T/N),r=T%N;
   const times=K===2?'twice as many':`${K} times as many`;
   return m.pair({ask:`(a) How many ${item} were in each ${box}? (b) How many ${item} were left over?`,
    context:[`${a} had ${B} ${item}.`,`${b} had ${times} ${item} as ${a}.`,`All of ${b}’s ${item} were packed equally into ${N} ${boxes}. As many as possible went into each ${box}.`],
    clue:'First find how many there are in all. Then divide equally; what cannot be shared is the remainder.',start:`Find ${b}’s ${item} first: ${K} groups of ${B}.`,
    steps:[[`Find how many ${item} ${b} had.`,`${B} × ${K} = ${T}`],[`Divide by the number of ${boxes}.`,`${T} ÷ ${N} = ${q} remainder ${r}`],[`(a) Each ${box} had ${q}. (b) ${r} were left over.`,`${q} and ${r}`]]},
    [q,r],[`(a) ${item} in each ${box}`,`(b) ${item} left over`]);
  }},
 {id:'p3-middle-from-pair-totals',family:'whole-numbers:F026',from:[113904],title:'Find the one counted in both pair totals',objective:'Use the total of three people and two pair totals to find the person who is in both pairs.',skillIds:[AS],
  make:m=>{
   const [n1,n2,n3]=names(m,3),item=m.r.pick(['marbles','stickers','stamps','beads']),v=m.variant(2);
   const A=m.r.int(100,1500),B=m.r.int(100,900),C=m.r.int(100,1500),T=A+B+C,p=A+B,q=B+C;
   const l1=`${n1} and ${n2} had ${p} ${item} altogether.`,l2=`${n2} and ${n3} had ${q} ${item} altogether.`;
   return m.ask({ask:`How many ${item} did ${n2} have?`,answer:B,
    context:[`${n1}, ${n2} and ${n3} had ${T} ${item} altogether.`,...(v?[l2,l1]:[l1,l2])],
    clue:`${n2} is in both pairs. Add the two pair totals and ${n2} is counted twice.`,start:`Add ${p} and ${q}. Then compare with the total of all three, ${T}.`,
    steps:[[`Add the two pair totals. ${n2} is counted twice.`,`${p} + ${q} = ${p+q}`],[`Take away the total of all three. This leaves ${n2} counted once.`,`${p+q} − ${T} = ${B}`]],
    slips:[s(p+q,'the two pair totals were added only',`That counts ${n2} twice. Take away the total of all three.`),s(T-p,`${n3}’s ${item} were found`,`That is ${n3}’s. The question asks about ${n2}.`)]});
  }},
 {id:'p3-array-from-position',family:'four-operations:F039',from:[98867],title:'How many in the whole arrangement, from one marked place?',objective:'Count the rows and the columns from the places before and after one marked seat, then multiply to find the total.',skillIds:[MUL],
  make:m=>{
   const n=m.r.pick(NAMES),[item,place,prep]=m.r.pick([['chair','hall','on'],['seat','theatre','in'],['desk','classroom','at']]);
   const l=m.r.int(2,8),r=m.r.int(1,8),f=m.r.int(1,7),b=m.r.int(1,6),cols=l+r+1,rows=f+b+1;
   return m.ask({ask:`How many ${item}s were there in the ${place}?`,answer:cols*rows,unit:`${item}s`,
    context:[`The ${item}s in a ${place} were arranged in rows. Every row had the same number of ${item}s.`,`${n} sat ${prep} one ${item}. There ${l===1?'was':'were'} ${count(l,item)} to the left of ${n}’s ${item} and ${r} to the right.`,`There ${f===1?'was':'were'} ${count(f,item)} in front of ${n}’s ${item} and ${b} behind it.`],
    clue:'Find how many are in one row. Then find how many rows there are. Do not forget the marked place.',start:`In ${n}’s row: ${l} on one side, ${r} on the other side, and ${n}’s own ${item}.`,
    steps:[[`Count the ${item}s in one row, including ${n}’s.`,`${l} + ${r} + 1 = ${cols}`],[`Count the rows, including ${n}’s row.`,`${f} + ${b} + 1 = ${rows}`],['Multiply the number in a row by the number of rows.',`${cols} × ${rows} = ${cols*rows}`]],
    slips:[s((l+r)*(f+b),`${n}’s own ${item} and row were left out`,`Count ${n}’s ${item} and ${n}’s row as well.`),s(cols+rows,'the two numbers were added','The rows and the columns must be multiplied.')]});
  }},
 {id:'p3-difference-from-pair-totals',family:'four-operations:F026',from:[33595],title:'Compare two friends from their totals with a third',objective:'Subtract two pair totals that share one person to find how much more or less one other person has than another.',skillIds:[AS],
  make:m=>{
   const [a,p1,p2]=names(m,3),item=m.r.pick(['stickers','stamps','marbles','beads']),more=m.variant(2)===0;
   const x=m.r.int(300,900),d=m.r.int(20,180),y=x+d;
   const [hi,lo]=[p2,p1];
   return m.ask({ask:more?`How many more ${item} does ${hi} have than ${lo}?`:`How many fewer ${item} does ${lo} have than ${hi}?`,answer:d,unit:item,
    context:[`${a} and ${p1} have ${x} ${item} altogether.`,`${a} and ${p2} have ${y} ${item} altogether.`],
    clue:`${a} is in both pairs, so ${a}’s part cancels when the totals are subtracted.`,start:`Subtract the smaller pair total from the larger: ${y} and ${x}.`,
    steps:[['Subtract the pair totals. The part belonging to the shared person cancels.',`${y} − ${x} = ${d}`],[`So ${hi} has ${d} more than ${lo}, and ${lo} has ${d} fewer than ${hi}.`,`${d} ${item}`]],
    slips:[s(x+y,'the pair totals were added','Adding does not show the difference. Subtract the two totals.')]});
  }},
 {id:'p3-pair-parity-sum',family:'whole-numbers:F020',from:[22861],title:'Which pair adds to an odd or an even number?',objective:'Use the last digit of each number to decide whether a sum is odd or even.',skillIds:[WN1],
  make:m=>{
   const odd=m.variant(2)===0;
   const num=(par:number)=>m.r.int(100,999)*10+par+2*m.r.int(0,4);
   const mixed=()=>{const o=num(1),e=num(0);return m.r.pick([true,false])?[o,e]:[e,o];};
   const same=()=>{const par=m.r.pick([0,1]);return [num(par),num(par)];};
   const [right,wrongs]=m.until(()=>{const r=odd?mixed():same(),w=[0,1,2].map(()=>odd?same():mixed());return [r,w] as [number[],number[][]];},([r,w])=>new Set([r,...w].map(p=>p.join('+'))).size===4);
   const t=(p:number[])=>`${p[0]} + ${p[1]}`,kind=odd?'odd':'even';
   return m.choose({ask:`Which of these sums has an ${kind} answer?`,answer:t(right),
    clue:'Only the last digit tells you if a number is odd or even.',start:`Look at the last digit of each number. 0, 2, 4, 6 and 8 are even.`,
    steps:[['Odd + even makes an odd number. Odd + odd and even + even both make an even number.'],[`Check the last digits of each pair. Only one pair gives an ${kind} sum.`,`${t(right)}`]]},wrongs.map(t));
  }},
 {id:'p3-groups-from-category-gap',family:'four-operations:F032',from:[62092],title:'Find the number of groups from how much more of one kind',objective:'Find how many more of one kind are in each group, then divide the total difference by it to find the number of groups.',skillIds:[DIV],
  make:m=>{
   const v=m.variant(3),a=m.r.int(5,9),b=m.r.int(2,a-2),t=m.r.int(6,28),D=t*(a-b);
   const [intro,ask,single]=[
    [`Each table at a dinner had ${a} men and ${b} women. Every seat was taken.`,'How many tables were there?','table'],
    [`Each bus carried ${a} adults and ${b} children. There were no empty seats.`,'How many buses were there?','bus'],
    [`Each box held ${a} red pens and ${b} blue pens.`,'How many boxes were there?','box']][v];
   const [x,y]=[['men','women'],['adults','children'],['red pens','blue pens']][v];
   return m.ask({ask,answer:t,context:[intro,`Altogether there were ${D} more ${x} than ${y}.`],
    clue:`Find how many more ${x} than ${y} there are in one ${single}. Then see how many of these fit in the whole difference.`,start:`In one ${single}: ${a} − ${b} more ${x} than ${y}.`,
    steps:[[`Find the difference in one ${single}.`,`${a} − ${b} = ${a-b}`],[`Divide the whole difference by it.`,`${D} ÷ ${a-b} = ${t}`]],
    slips:[s(D/a,`the whole difference was divided by the number of ${x} in one ${single}`,`Divide by how many more ${x} than ${y} there are in one ${single}.`),s(D/(a+b),`the number in a ${single} was used`,`${D} is only the extra ${x}, not everyone. Use the extra in one ${single}.`)].filter(x=>Number.isInteger(x.value))});
  }},
 {id:'p3-combined-two-starts',family:'four-operations:F035',from:[84901],title:'Add what two children had at first',objective:'Work back from what each child had in the end to what each had at first, then add the two starting amounts.',skillIds:[AS],
  make:m=>{
   const [n1,n2]=two(m.r),item=m.r.pick(['marbles','stickers','stamps','beads','cards']);
   const mk=(n:string,gain:boolean)=>{
    if(gain){const st=m.r.int(200,2000),x=m.r.int(100,900);return {start:st,delta:x,end:st+x,gain,line:`${n} had some ${item} at first. ${n} bought ${x} more ${item} and then had ${st+x} ${item}.`};}
    const st=m.r.int(300,2500),x=m.r.int(100,st-100);return {start:st,delta:x,end:st-x,gain,line:`${n} had some ${item} at first. ${n} gave away ${x} ${item} and then had ${st-x} ${item}.`};};
   const g1=m.r.pick([true,false]),g2=m.r.pick([true,false]);
   const c1=mk(n1,g1),c2=mk(n2,g2),total=c1.start+c2.start;
   const back=(c:ReturnType<typeof mk>,n:string):[string,string]=>[`Work back for ${n}. ${c.gain?'Take away what was bought.':'Add back what was given away.'}`,c.gain?`${c.end} − ${c.delta} = ${c.start}`:`${c.end} + ${c.delta} = ${c.start}`];
   return m.ask({ask:`How many ${item} did ${n1} and ${n2} have altogether at first?`,answer:total,unit:item,context:[c1.line,c2.line],
    clue:'Use the opposite operation to find each child’s start. Then add the two starts.',start:`Start with ${n1}: ${c1.gain?`${n1} bought ${c1.delta} more, so take ${c1.delta} away from ${c1.end}`:`${n1} gave away ${c1.delta}, so add ${c1.delta} back to ${c1.end}`}.`,
    steps:[back(c1,n1),back(c2,n2),['Add the two amounts at first.',`${c1.start} + ${c2.start} = ${total}`]],
    slips:[s(c1.end+c2.end,'what they had in the end was added','That is what they had in the end. Work back to the start first.')]});
  }},
 {id:'p3-option-unequal-to-reference',family:'other:F001',from:[32507],title:'Which one does not have the same value?',objective:'Work out the value of each option and find the one that is different from the reference.',skillIds:[AS,MUL],
  make:m=>{
   const v=m.variant(2);
   const g=()=>{
    const f=m.r.int(3,9),k=m.r.int(15,100)*10,V=f*k,a=m.r.int(10,V/10-15)*10,a2=m.r.int(10,V/10-15)*10,d=m.r.int(10,90)*10,d2=m.r.int(10,90)*10,e=m.r.int(10,90)*10,bump=m.r.pick([-100,-10,10,100]);
    const wrong=m.r.pick([`${a2} + ${V-a2+bump}`,`${V+d2+bump} − ${d2}`,`${k+bump} × ${f}`]);
    const same=[`${a} + ${V-a}`,`${V+d} − ${d}`,`${k} × ${f}`];
    return {V,wrong,same,ref:v?`${V+e} − ${e}`:String(V)};
   };
   const {V,wrong,same,ref}=m.until(g,x=>x.V>=1500&&x.V<=9000&&new Set([...x.same,x.wrong,x.ref]).size===5);
   const ev=(t:string)=>{const [a,o,b]=t.split(' ');return o==='+'?+a+ +b:o==='−'?+a-+b:+a*+b;};
   const all=[...same,wrong];
   return m.choose({ask:`Which of these does not have the same value as ${ref}?`,answer:wrong,
    clue:'Work out the value of each choice and compare it with the first value. Three are equal.',start:`First find the value of ${ref}${v?`: it is ${V}`:''}. Then work out each choice.`,
    steps:[['Work out each choice.',all.map(o=>`${o} = ${ev(o)}`).join(', ')],[`Three choices are ${V}. The different one is the answer.`,`${wrong} = ${ev(wrong)}`]]},same);
  }},
 {id:'p3-number-words-figures',family:'new:number-words',from:[74509],title:'Numbers in words and in figures',objective:'Match a four-digit number written in figures with its number name, in either direction.',skillIds:[WN2],
  make:m=>{
   const v=m.variant(2);
   const {d,alt}=m.until(()=>{
    const d=[m.r.int(1,9),m.r.int(0,9),m.r.int(0,9),m.r.int(0,9)],n=Number(d.join('')),out=new Set<number>();
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const e=[...d];[e[i],e[j]]=[e[j],e[i]];if(e[0]!==0&&Number(e.join(''))!==n)out.add(Number(e.join('')));}
    return {d,alt:[...out]};
   },x=>x.d.filter(y=>y===0).length<=2&&x.alt.length>=3),n=Number(d.join(''));
   if(v===0)return m.choose({ask:`Which number name is the same as ${n}?`,answer:words(n),
    clue:'Say the thousands first, then the hundreds, then the tens and ones.',start:`The digit in the thousands place is ${d[0]}, so the number begins “${words(d[0]*1000)}”.`,
    steps:[['Read each digit with its place.',`${d[0]} thousands ${d[1]} hundreds ${d[2]} tens ${d[3]} ones`],['Write the number in words.',words(n)]],
    slips:[]},m.r.shuffle(alt).slice(0,3).map(words));
   return m.ask({ask:`Write “${words(n)}” in figures.`,answer:n,
    clue:'Write each part in its own place. Use 0 for a place that is not said.',start:`The number begins with “${ONES[d[0]]} thousand”, so the thousands digit is ${d[0]}.`,
    steps:[['Write the digit for each place. A place that is not said is 0.',`${d[0]} thousands ${d[1]} hundreds ${d[2]} tens ${d[3]} ones`],['Write the number in figures.',String(n)]],
    slips:[s(m.r.pick(alt),'two digits were swapped','Check each digit again. Write them from the thousands place down to the ones.')]});
  }},
 {id:'p3-block-and-box-mass',family:'new:block-box-mass',from:[12337],title:'Mass of one block and of the box',objective:'Use the drop in mass when some identical items are removed to find the mass of one item, then the mass of the empty container.',skillIds:[MUL,DIV],
  make:m=>{
   const [box,thing]=m.r.pick([['box','blocks'],['bag','oranges'],['basket','apples'],['crate','tins']]);
   const n=m.r.int(6,10),x=m.r.int(2,n-1),g=m.r.int(3,15)*10,w=m.r.int(4,20)*10,A=w+n*g,B=w+(n-x)*g;
   return m.pair({ask:`(a) What is the mass of each ${thing.replace(/s$/,'')}? (b) What is the mass of the empty ${box}?`,
    context:[`A ${box} with ${n} identical ${thing} has a mass of ${A} g.`,`After ${x} ${thing} are taken out, the ${box} with the ${thing} left has a mass of ${B} g.`],
    clue:'The mass goes down only because of the things taken out. Their mass is the difference.',start:`Find how much the mass went down: ${A} − ${B}.`,
    steps:[['Find how much the mass dropped.',`${A} − ${B} = ${A-B} g`],[`This is the mass of ${x} ${thing}. Divide to find one.`,`${A-B} ÷ ${x} = ${g} g`],[`Find the mass of ${n} ${thing}, then take it from the total.`,`${n} × ${g} = ${n*g} g, and ${A} − ${n*g} = ${w} g`]]},
    [g,w],[`(a) One ${thing.replace(/s$/,'')} (g)`,`(b) Empty ${box} (g)`]);
  }},
 {id:'p3-two-numbers-digit-statements',family:'new:digit-statements',from:[35050],title:'Which statement about two numbers is true?',objective:'Compare the digits of two four-digit numbers by their places and find the one true statement.',skillIds:[WN1,WN3],
  make:m=>{
   const two4=()=>{const d=m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4);return d[0]===0?[d[1],d[0],d[2],d[3]]:d;};
   const draw=()=>{
    const X=two4(),Y=m.until(()=>{const y=two4();if(m.r.int(0,1))y[m.r.int(1,3)]=X[m.r.int(1,3)];return y;},y=>new Set(y).size===4&&y[0]!==0),xs=X.join(''),ys=Y.join('');
    const P=(i:number)=>PLACES[i];
    const kinds:[string,boolean][][]=[[],[],[],[]];
    for(let i=0;i<4;i++){kinds[0].push([`Both numbers have the digit ${X[i]} in the ${P(i)} place.`,X[i]===Y[i]]);
     kinds[1].push([`The smallest digit in ${xs} is in the ${P(i)} place.`,X.indexOf(Math.min(...X))===i],[`The smallest digit in ${ys} is in the ${P(i)} place.`,Y.indexOf(Math.min(...Y))===i]);
     kinds[2].push([`The digit in the ${P(i)} place of ${xs} is greater than the digit in the ${P(i)} place of ${ys}.`,X[i]>Y[i]],[`The digit in the ${P(i)} place of ${ys} is greater than the digit in the ${P(i)} place of ${xs}.`,Y[i]>X[i]]);
     kinds[3].push([`The digit ${X[i]} is in ${xs} but not in ${ys}.`,!Y.includes(X[i])],[`The digit ${Y[i]} is in ${ys} but not in ${xs}.`,!X.includes(Y[i])]);}
    const pick=kinds.map(k=>m.r.pick(k));
    return {xs,ys,pick};
   };
   const {xs,ys,pick}=m.until(draw,x=>x.pick.filter(p=>p[1]).length===1);
   const right=pick.find(p=>p[1])![0];
   return m.choose({ask:'Which statement is true?',answer:right,context:[`Look at the two numbers: ${xs} and ${ys}.`],
    clue:'Write each number with its places under it, then test each statement.',start:`${xs} has ${xs.split('').map((c,i)=>`${c} ${PLACES[i]}`).join(', ')}. Write ${ys} the same way.`,
    steps:[['Write both numbers in a place-value chart.',`${xs} and ${ys}`],['Check each statement against the chart. Only one is true.',right]]},pick.filter(p=>!p[1]).map(p=>p[0]));
  }},
];
export default define(3,PATTERNS);
