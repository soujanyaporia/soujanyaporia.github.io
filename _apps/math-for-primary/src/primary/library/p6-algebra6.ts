import {define,type Pattern} from './define';
import {figure,rect,table} from './figure';
import {NAMES,gcd,lcm,num,time,two} from '../core/kit';

/** Algebra and number reasoning types found in unread papers: swapped plans, expressions, claims, quizzes, factors and fitting pieces. */
const sl=(value:string|number,slip:string,say:string)=>({value,slip,say});
const wholeSlips=(a:{value:number;slip:string;say:string}[])=>a.filter(x=>Number.isInteger(x.value)&&x.value>0);
const facs=(n:number)=>{const f:number[]=[];for(let i=1;i<=n;i++)if(n%i===0)f.push(i);return f;};
const tau=(n:number)=>facs(n).length;
const TFN=['True','False','Not possible to tell'];
const STATEMENT='Is this statement true, false or not possible to tell from the information given?';
/** Evaluates a whole-number expression. Modes: normal order, left to right with every sign equal, or brackets ignored. */
const ev=(s:string,mode:'normal'|'ltr'|'nobrackets'='normal'):number=>{
 const src=(mode==='nobrackets'?s.replace(/[()]/g,''):s).replace(/\s+/g,'').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/');
 let i=0;
 const atom=():number=>{if(src[i]==='('){i++;const v=expr();i++;return v;}const j=i;while(i<src.length&&/[0-9.]/.test(src[i]))i++;return Number(src.slice(j,i));};
 const apply=(v:number,o:string,r:number)=>o==='*'?v*r:o==='/'?v/r:o==='+'?v+r:v-r;
 const term=():number=>{let v=atom();while(src[i]==='*'||src[i]==='/'){const o=src[i++];v=apply(v,o,atom());}return v;};
 const expr=():number=>{if(mode==='ltr'){let v=atom();while(i<src.length&&src[i]!==')'){const o=src[i++];v=apply(v,o,atom());}return v;}let v=term();while(src[i]==='+'||src[i]==='-'){const o=src[i++];v=apply(v,o,term());}return v;};
 return expr();
};
const term=(a:number,v:string)=>a===1?v:`${a}${v}`;
const lin=(a:number,v:string,b:number)=>b===0?term(a,v):b>0?`${term(a,v)} + ${b}`:`${term(a,v)} − ${-b}`;
const wrap=(a:number,v:string,b:number)=>b===0?term(a,v):`(${lin(a,v,b)})`;
const clock=(mn:number)=>{const h=Math.floor(mn/60),mm=String(mn%60).padStart(2,'0');return `${h%12||12}.${mm} ${h<12?'a.m.':'p.m.'}`;};

const PATTERNS:Pattern[]=[
 {id:'p6-swapped-rate-plans',family:'read:p6-005',from:[37690,90070],title:'Two plans with swapped daily amounts until one runs out',objective:'Compare two plans in which the daily amounts are swapped, and use the days until one person runs out to find what each had at first.',skillIds:['P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),money=m.r.pick([true,false]),[A,B]=two(m.r),item=m.r.pick(['cupcakes','muffins','tarts']);
   const d=m.until(()=>{const [p,q]=m.r.pick([[36,12],[60,30],[40,20],[30,10],[45,15],[24,12],[60,20],[48,16],[30,15]]),d1=m.r.int(3,12),d2=m.r.int(2,d1-1);return {p,q,d1,d2,L1:p*d2-q*d1,L2:p*d1-q*d2};},x=>x.L1>0&&x.L2>0&&x.L1!==x.L2);
   const {p,q,d1,d2,L1,L2}=d,x=p*d1,y=p*d2,S=(L1+L2)/(p-q),T=(L2-L1)/(p+q),$=money?'$':'',tail=money?'':` ${item}`;
   const context=money?[`${A} and ${B} each have some money.`,`If ${A} spends $${p} a day and ${B} spends $${q} a day, ${B} will have $${L1} left when ${A} has no money left.`,`If ${A} spends $${q} a day and ${B} spends $${p} a day, ${A} will have $${L2} left when ${B} has no money left.`]
    :[`${A} and ${B} each have some ${item} to sell.`,`If ${A} sells ${p} a day and ${B} sells ${q} a day, ${B} will have ${L1} left when ${A} has none left.`,`If ${A} sells ${q} a day and ${B} sells ${p} a day, ${A} will have ${L2} left when ${B} has none left.`];
   const what=money?'money':item;
   const steps:[string,string][]=[
    [`In plan 1, ${A} uses up everything in some number of days, D₁. So ${A} had ${p} × D₁ at first, and ${B} had ${q} × D₁ + ${L1}.`,`${A}: ${p} × D₁     ${B}: ${q} × D₁ + ${L1}`],
    [`In plan 2, ${B} uses up everything in D₂ days. So ${B} had ${p} × D₂ at first, and ${A} had ${q} × D₂ + ${L2}.`,`${B}: ${p} × D₂     ${A}: ${q} × D₂ + ${L2}`],
    [`Each person’s start is now written in two ways. Put them equal and add the two equations.`,`(${p} − ${q}) × (D₁ + D₂) = ${L1} + ${L2}`],
    ['Find the total number of days.',`D₁ + D₂ = ${L1+L2} ÷ ${p-q} = ${S}`],
    ['Now take the second equation from the first, which gives the difference in days.',`(${p} + ${q}) × (D₁ − D₂) = ${L2} − ${L1}`],
    ['Find the difference in days.',`D₁ − D₂ = ${L2-L1} ÷ ${p+q} = ${T}`],
    ['The bigger number of days is the one with the difference added.',`D₁ = (${S} + ${T}) ÷ 2 = ${d1}, D₂ = ${S} − ${d1} = ${d2}`]];
   if(v===1)return m.pair({ask:`(a) How ${money?'much money':`many ${item}`} did ${A} have at first? (b) How ${money?'much money':`many ${item}`} did ${B} have at first?`,context,clue:'Write each person’s start as the daily amount times the days it lasts, plus anything left over.',start:`In plan 1 the days until ${A} has none left are D₁. Write ${A}’s start and ${B}’s start using D₁.`,
    steps:[...steps,[`${A} started with ${p} × D₁.`,`${p} × ${d1} = ${$}${x}${tail}`],[`${B} started with ${p} × D₂.`,`${p} × ${d2} = ${$}${y}${tail}`]]},[x,y],[`(a) ${A}${money?' ($)':''}`,`(b) ${B}${money?' ($)':''}`]);
   const ans=v===0?x:x+y;
   return m.ask({ask:v===0?`How much ${money?'money':'stock'} did ${A} have at first?`.replace('How much stock',`How many ${item}`):`How ${money?'much money':`many ${item}`} did ${A} and ${B} have altogether at first?`,context,answer:ans,unit:money?'dollars':item,
    clue:'Write each person’s start as the daily amount times the days it lasts, plus anything left over.',start:`In plan 1 the days until ${A} has no ${what} left are D₁. Write ${A}’s start and ${B}’s start using D₁.`,
    steps:[...steps,v===0?[`${A} started with ${p} × D₁.`,`${p} × ${d1} = ${$}${x}${tail}`]:[`${A} started with ${p} × ${d1} and ${B} with ${p} × ${d2}. Add them.`,`${x} + ${y} = ${$}${x+y}${tail}`]],
    slips:wholeSlips(v===0?[{value:y,slip:`${B}’s amount was given`,say:`That is ${B}’s amount. The question asks for ${A}’s.`},{value:d1,slip:'the number of days was given',say:'That is the number of days in plan 1. Multiply by the daily amount to get the start.'}]:[{value:x,slip:`only ${A}’s amount was given`,say:'Add both people’s amounts.'},{value:S,slip:'the total days were given',say:'That is the total of the two day counts. Work out each start first.'}])});
  }},
 {id:'p6-model-number-sentence',family:'read:p6-012',from:[32991,32545],title:'Pick the expression that fits a story with brackets or cents',objective:'Turn a story into operations in the right order, using brackets and converting cents to dollars, and choose the matching expression.',skillIds:['P5.S.WN.03','P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(4),[A,B,C]=m.r.shuffle(NAMES);
   if(v===0){
    const dd=m.until(()=>{const minus=m.r.pick([true,false]),W=m.r.int(5,20),ra=m.r.int(8,20),ca=m.r.int(10,25),K=m.r.int(2,9)*W;return {minus,W,ra,ca,K,tot:ra*ca+(minus?-K:K)};},x=>x.tot%x.W===0&&x.tot>0&&x.ra!==x.W),{minus,W,ra,ca,K}=dd;
    const op=minus?'−':'+',right=`(${ra} × ${ca} ${op} ${K}) ÷ ${W}`;
    return m.choose({ask:'Which number sentence shows how to find the number of chairs in each row?',context:[`A hall had ${ra} rows of ${ca} chairs.`,minus?`${K} chairs were taken out of the hall.`:`${K} more chairs were brought into the hall.`,`All the chairs in the hall were then put equally into ${W} rows.`],answer:right,
     clue:'Write the steps in the order they happen. A total made first goes in brackets.',start:`First find the chairs in the hall at the start: ${ra} × ${ca}.`,
     steps:[['Chairs at the start.',`${ra} × ${ca}`],[minus?'Take away the chairs removed.':'Add the chairs brought in.',`${ra} × ${ca} ${op} ${K}`],['Share this total equally into the rows. Put the total in brackets so it is worked out before dividing.',right]],
     slips:[sl(`${ra} × ${ca} ${op} ${K} ÷ ${W}`,'brackets were left out','Without brackets, only the last number is divided. The whole total must be divided.'),sl(`${ra} × (${ca} ${op} ${K}) ÷ ${W}`,'the change was put inside the wrong bracket','The chairs added or taken out are not in each row. Put the whole total in brackets.')]},
     [`${ra} × ${ca} ${op} ${K} ÷ ${W}`,`${ra} × (${ca} ${op} ${K}) ÷ ${W}`,`(${ra} × ${ca} ${op} ${K}) × ${W}`]);
   }
   if(v===1){
    const [k,u]=m.until(()=>[m.r.int(2,5),m.r.int(4,25)],z=>2*z[1]!==z[0]*(z[0]+2)),T=(k+2)*u,right=`$${T} ÷ (${k} + 2) × ${k}`;
    return m.choose({ask:`Which number sentence shows the amount ${A} paid?`,context:[`${A}, ${B} and ${C} shared the cost of a present. The present cost $${T}.`,`${A} paid ${k} times as much as ${B}.`,`${C} paid the same amount as ${B}.`],answer:right,
     clue:'Share the cost into equal parts, then take the number of parts that belong to the person.',start:`${A} has ${k} parts, ${B} has 1 part and ${C} has 1 part. Count all the parts.`,
     steps:[['Count the parts.',`${k} + 1 + 1 = ${k} + 2`],['Find one part. The sum of the parts goes in brackets.',`$${T} ÷ (${k} + 2)`],[`${A} paid ${k} parts.`,right]],
     slips:[sl(`$${T} ÷ ${k} + 2 × ${k}`,'brackets were left out','The number of parts must be worked out first, so it needs brackets.'),sl(`$${T} ÷ (${k} + 2)`,'the last step was missing',`That is the cost of one part, which is what ${B} paid.`)]},
     [`$${T} ÷ ${k} + 2 × ${k}`,`$${T} ÷ (${k} + 2)`,`$${T} − (${k} + 2) × ${k}`,`$${T} ÷ (${k} + 1) × ${k}`]);
   }
   if(v===2){
    const c=m.r.pick([45,55,65,75,85,95]),D=m.r.pick([10,20]),dollars=(c/100).toFixed(2),right=`$(${D} − ${dollars} × n)`;
    return m.choose({ask:`Which expression shows ${A}’s change in dollars?`,context:[`One pen costs ${c} cents.`,`${A} buys n pens and pays with a $${D} note.`],answer:right,
     clue:'Change everything to dollars before you write the expression. 100 cents make 1 dollar.',start:`${c} cents is $${dollars}.`,
     steps:[[`Change ${c} cents to dollars.`,`${c} cents = $${dollars}`],['The cost of n pens.',`${dollars} × n`],['Change is what is left of the note.',right]],
     slips:[sl(`$(${D} − ${c} × n)`,'cents were not changed to dollars','The note is in dollars and the price in cents. Change the price to dollars first.'),sl(`$(${D} − ${dollars}) × n`,'the note was multiplied by the number of pens','Only the price is multiplied by n. The note is paid once.')]},
     [`$(${D} − ${c} × n)`,`$(${D} − ${dollars}) × n`,`$(${D} − ${dollars} ÷ n)`]);
   }
   const c=m.r.pick([30,40,60,70,90]),a=m.r.int(3,12),dollars=(c/100).toFixed(2),right=`$(${a} + ${dollars} × n)`;
   return m.choose({ask:`Which expression shows the total cost in dollars?`,context:[`${A} buys a book for $${a}.`,`${A} also buys n pencils. Each pencil costs ${c} cents.`],answer:right,
    clue:'Change cents to dollars first. Then add the cost of the book to the cost of the pencils.',start:`${c} cents is $${dollars}.`,
    steps:[[`Change ${c} cents to dollars.`,`${c} cents = $${dollars}`],['The cost of n pencils.',`${dollars} × n`],['Add the cost of the book.',right]],
    slips:[sl(`$(${a} + ${c} × n)`,'cents were not changed to dollars','The book is in dollars and the pencils in cents. Change cents to dollars first.'),sl(`$(${a} + ${dollars}) × n`,'the book was multiplied by n','Only the pencils are bought n times. The book is bought once.')]},
    [`$(${a} + ${c} × n)`,`$(${a} + ${dollars}) × n`,`$(${a} × n + ${dollars})`]);
  }},
 {id:'p6-factor-count-reasoning',family:'read:p6-025',from:[29176,68750],title:'Reasoning with the number of factors',objective:'Count the factors of numbers to match a stated number of factors, including a repeated-digit code and common factors.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r);
   if(v===0){
    const d=m.until(()=>{const N=m.r.int(12,60),pool=m.r.shuffle(Array.from({length:50},(_,i)=>i+10).filter(n=>n!==N)),same=pool.filter(n=>tau(n)===tau(N)),other=pool.filter(n=>tau(n)!==tau(N));return {N,right:same[0],wrong:other.slice(0,3)};},x=>x.right!==undefined&&x.wrong.length===3&&x.wrong.every(w=>w!==x.N));
    const {N,right,wrong}=d,all=[right,...wrong];
    return m.choose({ask:`Which one of these numbers has the same number of factors as ${N}?`,answer:right,
     clue:'List the factors of each number in pairs, then count them.',start:`List the factors of ${N} first.`,
     steps:[[`Factors of ${N}.`,`${facs(N).join(', ')} (${tau(N)} factors)`],...all.slice().sort((a,b)=>a-b).map(n=>[`Factors of ${n}.`,`${facs(n).join(', ')} (${tau(n)} factors)`] as [string,string]),[`Only ${right} has ${tau(N)} factors, the same as ${N}.`,String(right)]],
     slips:wrong.map(w=>sl(w,`${w} has ${tau(w)} factors, not ${tau(N)}`,`Count the factors of ${w} again. It has ${tau(w)}, but ${N} has ${tau(N)}.`))},wrong);
   }
   if(v===1){
    const d=m.until(()=>{const digits=m.r.pick([2,3,3,4]),A=m.r.int(1,9),rep=Number('1'.repeat(digits)),k=tau(rep*A);return {digits,A,rep,k};},x=>Array.from({length:9},(_,i)=>i+1).filter(a=>tau(x.rep*a)===x.k).length===1);
    const {digits,A:dig,rep,k}=d,code=`${'A'.repeat(digits)}`;
    return m.ask({ask:`What is the value of A?`,answer:dig,context:[`${A}’s lock has a ${digits}-digit code. All the digits are the same, so the code is ${code}.`,`A stands for a digit from 1 to 9. The number ${code} has exactly ${k} factors.`],
     clue:'Try each digit in turn, and count the factors of the number it makes.',start:`The code is ${rep} × A. Try A = 1, then A = 2, and so on.`,
     steps:[[`Write ${code} as ${rep} × A. List the codes that have ${k} factors.`,Array.from({length:9},(_,i)=>`${rep*(i+1)}: ${tau(rep*(i+1))}`).join('; ')],[`Only ${rep*dig} has exactly ${k} factors, so A is ${dig}.`,`${code} = ${rep*dig}, A = ${dig}`]],
     slips:wholeSlips(Array.from({length:9},(_,i)=>i+1).filter(a=>a!==dig).slice(0,2).map(a=>({value:a,slip:`${rep*a} was tried and not counted properly`,say:`${rep*a} has ${tau(rep*a)} factors, not ${k}.`})))});
   }
   const d=m.until(()=>{const M=m.r.pick([24,36,48,60,72,84,90,96]),N=m.r.int(20,99),lo=N-m.r.int(0,9);return {M,N,lo};},x=>{
    if(x.N===x.M)return false;const k=tau(gcd(x.N,x.M)),hit:number[]=[];for(let n=x.lo;n<x.lo+10;n++)if(n!==x.M&&tau(gcd(n,x.M))===k)hit.push(n);return k>=3&&hit.length===1;});
   const {M,N,lo}=d,k=tau(gcd(N,M));
   return m.ask({ask:`Which number from ${lo} to ${lo+9} has exactly ${k} common factors with ${M}?`,answer:N,
    clue:'A common factor of two numbers divides both of them. Find the factors of the number and test the choices.',start:`Find the factors of ${M}. Then find how many of them each number shares.`,
    steps:[[`Factors of ${M}.`,facs(M).join(', ')],['For each number from the list, find the factors it shares with that list, and count them.',Array.from({length:10},(_,i)=>lo+i).filter(n=>n!==M).map(n=>`${n}: ${tau(gcd(n,M))}`).join('; ')],[`Only ${N} has ${k} common factors with ${M}.`,String(N)]],
    slips:wholeSlips(Array.from({length:10},(_,i)=>lo+i).filter(n=>n!==N&&n!==M).slice(0,2).map(n=>({value:n,slip:`${n} has ${tau(gcd(n,M))} common factors`,say:`${n} and ${M} share ${tau(gcd(n,M))} factors, not ${k}.`})))});
  }},
 {id:'p6-claims-repack-coins',family:'read:p6-026',from:[31199,31220],title:'True, false or not possible to tell: repacking and coins',objective:'Work out what the facts fix about packets sold or coins used, and decide whether a statement is true, false or cannot be told.',skillIds:['P6.S.ALG.01'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r),r=m.r;
   if(v===0){
    const item=r.pick(['flour','rice','sugar','oats']),u=r.pick([1,2]),N0=r.int(4,10)*10,M=N0*u,s=r.pick([2,3,4]),low=s*N0,kind=r.int(0,6),mult=r.int(2,3);
    const cost=r.pick([true,false])?Math.round(low*r.int(55,90)/100/5)*5:Math.round(low*r.int(115,150)/100/5)*5,profit=low>=cost;
    const [stmt,ans]=([[`${A} made more than ${N0} packets.`,'True'],[`${A} made fewer than ${N0} packets.`,'False'],[`${A} made more than ${mult*N0} packets.`,'Not possible to tell'],[`${A} earned more than $${low}.`,'True'],[`${A} earned less than $${low}.`,'False'],[`${A} earned more than $${low*mult}.`,'Not possible to tell'],[`${A} made a profit.`,profit?'True':'Not possible to tell']] as [string,string][])[kind];
    const why=ans==='True'?'This must be so.':ans==='False'?'This cannot be so.':'The facts allow both.';
    return m.choose({ask:STATEMENT,show:stmt,context:[`${A} bought a ${M} kg sack of ${item} for $${cost}.`,`${A} repacked all the ${item} into smaller packets. Every packet had the same mass, less than ${u} kg.`,`${A} sold all the packets at $${s} each.`],answer:ans,
     clue:'Find what the facts must give: a smallest number of packets, then the smallest amount of money.',start:`Each packet is less than ${u} kg, so there are more than ${M} ÷ ${u} packets.`,
     steps:[[`Packets of exactly ${u} kg would give this many. Smaller packets mean more packets.`,`${M} ÷ ${u} = ${N0}, so more than ${N0} packets`],['The money from selling is more than this.',`${N0} × $${s} = $${low}, so more than $${low}`],[`Check the statement: ${stmt} ${why}`,ans]],
     extra:{choices:TFN}},TFN.filter(x=>x!==ans));
   }
   const cd=m.until(()=>{const n=r.int(8,16),V=r.int(3,9);return {n,V,amin:Math.floor((100*V-20*n)/30)+1};},x=>x.amin>=2&&x.amin<=x.n-2),{n,V,amin}=cd;
   const [stmt,ans]=([[`${A} used at least ${amin} fifty-cent coins.`,'True'],[`${A} used fewer than ${amin} fifty-cent coins.`,'False'],[`${A} used more than ${amin} fifty-cent coins.`,'Not possible to tell'],[`${A} used exactly ${amin} fifty-cent coins.`,'Not possible to tell']] as [string,string][])[r.int(0,3)];
   return m.choose({ask:STATEMENT,show:stmt,context:[`${A} paid for a toy using only 50-cent coins and 20-cent coins.`,`${A} used ${n} coins altogether.`,`The coins were worth more than $${V} in all.`],answer:ans,
    clue:`Suppose all ${n} coins were 20-cent coins. Each swap to a 50-cent coin adds 30 cents.`,start:`${n} twenty-cent coins are worth ${20*n} cents. Find how many swaps are needed to pass ${100*V} cents.`,
    steps:[['If all the coins were 20-cent coins, they would be worth this much.',`${n} × 20 = ${20*n} cents`],['The coins are worth more than this many cents, so the extra needed is more than this.',`${100*V} − ${20*n} = ${100*V-20*n} cents`],['Each 50-cent coin instead of a 20-cent coin adds 30 cents.',`${100*V-20*n} ÷ 30 = ${((100*V-20*n)/30).toFixed(1)}, so at least ${amin} fifty-cent coins`],[`The number of fifty-cent coins can be ${amin} up to ${n}. Check the statement: ${stmt}`,ans]],
    extra:{choices:TFN}},TFN.filter(x=>x!==ans));
  }},
 {id:'p6-bracket-order-whole',family:'read:p6-032',from:[218,36358],title:'Whole-number expression with brackets',objective:'Work out brackets first, then multiply and divide, then add and subtract from left to right.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const r=m.r,v=m.variant(4);
   let show='',steps:[string,string][]=[];
   if(v===0){const a=r.int(5,40),b=r.int(12,40),c=r.int(2,b-3),d=r.int(1,12),e=r.int(2,9),inner=b-c+d;show=`${a} + (${b} − ${c} + ${d}) × ${e}`;steps=[['Work inside the brackets first, from left to right.',`${b} − ${c} + ${d} = ${inner}`],['Multiply before adding.',`${inner} × ${e} = ${inner*e}`],['Add.',`${a} + ${inner*e} = ${a+inner*e}`]];}
   else if(v===1){const dd=r.int(2,9),q=r.int(2,9),s=dd*q,b=r.int(1,s-1),c=s-b,e=r.int(2,6),a=q*e+r.int(5,40);show=`${a} − (${b} + ${c}) ÷ ${dd} × ${e}`;steps=[['Work inside the brackets first.',`${b} + ${c} = ${s}`],['Divide and multiply from left to right.',`${s} ÷ ${dd} = ${q}, then ${q} × ${e} = ${q*e}`],['Subtract.',`${a} − ${q*e} = ${a-q*e}`]];}
   else if(v===2){const e=r.int(2,9),dv=e*r.int(2,9),a=r.int(5,30),b=r.int(5,30),c=r.int(2,9);show=`(${a} + ${b}) × ${c} − ${dv} ÷ ${e}`;steps=[['Work inside the brackets first.',`${a} + ${b} = ${a+b}`],['Multiply and divide before subtracting.',`${a+b} × ${c} = ${(a+b)*c} and ${dv} ÷ ${e} = ${dv/e}`],['Subtract.',`${(a+b)*c} − ${dv/e} = ${(a+b)*c-dv/e}`]];}
   else{const g=r.int(2,9),c=r.int(2,30),b=c+g,a=g*r.int(2,12),d=r.int(2,9),e=r.int(2,9);show=`${a} ÷ (${b} − ${c}) + ${d} × ${e}`;steps=[['Work inside the brackets first.',`${b} − ${c} = ${g}`],['Divide and multiply before adding.',`${a} ÷ ${g} = ${a/g} and ${d} × ${e} = ${d*e}`],['Add.',`${a/g} + ${d*e} = ${a/g+d*e}`]];}
   const ans=ev(show);
   return m.ask({ask:'What is the value of the expression?',show,answer:ans,
    clue:'Brackets first. Then × and ÷ from left to right. Then + and − from left to right.',start:'Find the brackets in the expression and work them out first.',steps,
    slips:wholeSlips([{value:ev(show,'ltr'),slip:'every sign was worked from left to right',say:'Multiply and divide before you add and subtract.'},{value:ev(show,'nobrackets'),slip:'the brackets were ignored',say:'Work out what is inside the brackets first.'}])});
  }},
 {id:'p6-distributive-law',family:'read:p6-033',from:[12390,102108],title:'Rewrite a product using the distributive law',objective:'Split a product into a round number and a small number, and use it to fill a gap or choose the matching calculation.',skillIds:['P5.S.WN.03','P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(4),r=m.r;
   if(v===0){
    const R=r.pick([20,30,40,50,60,80,90,100]),e=r.int(2,4),b=r.int(12,89);
    return m.ask({ask:'What is the missing number?',show:`${R-e} × ${b} = ☐ × ${b} − ${e} × ${b}`,answer:R,
     clue:`${R-e} is ${e} less than a round number. ${R-e} groups of ${b} is that round number of groups of ${b}, without ${e} groups of ${b}.`,start:`${R-e} + ${e} makes a round number.`,
     steps:[[`${R-e} is ${e} less than which number?`,`${R-e} + ${e} = ${R}`],['So the product is that many groups with 3 groups taken away.'.replace('3',String(e)),`${R-e} × ${b} = ${R} × ${b} − ${e} × ${b}`]],
     slips:[{value:e,slip:'the number being taken away was given',say:'That is the small number already shown. The missing number is the round number.'},{value:R-e,slip:'the number in the product was copied',say:`${R-e} is the number we started with. Use the nearby round number.`}]});
   }
   if(v===1){
    const R=r.pick([20,30,40,50,60,80,90]),e=r.int(2,4),b=r.int(12,89);
    return m.ask({ask:'What is the missing number?',show:`${R+e} × ${b} = ${R} × ${b} + ☐ × ${b}`,answer:e,
     clue:`${R+e} is a round number plus a small number. Split ${R+e} groups of ${b} into two easier parts.`,start:`Find how much more ${R+e} is than ${R}.`,
     steps:[[`${R+e} is ${R} and some more.`,`${R+e} − ${R} = ${e}`],['So the product is the round number of groups plus these extra groups.',`${R+e} × ${b} = ${R} × ${b} + ${e} × ${b}`]],
     slips:[{value:R,slip:'the round number was given',say:'That is already shown. The missing number is the extra amount.'},{value:R+e,slip:'the number in the product was copied',say:`The missing number is how much more ${R+e} is than ${R}.`}]});
   }
   if(v===2){
    const f=r.int(3,9),g=r.pick([19,29,39,49,59,69,98,99,49]),R=g%10===9?g+1:g+2,diff=R-g;
    return m.choose({ask:`Which one is equal to ${f} × ${g}?`,answer:`${f} × ${R} − ${diff} × ${f}`,
     clue:`${g} is close to ${R}. Work out ${f} groups of ${R} and take away the extra groups.`,start:`${g} is ${diff} less than ${R}.`,
     steps:[[`${g} is ${diff} less than ${R}.`,`${g} = ${R} − ${diff}`],[`${f} groups of ${g} is ${f} groups of ${R} take away ${f} groups of ${diff}.`,`${f} × ${g} = ${f} × ${R} − ${diff} × ${f}`]],
     slips:[sl(`${f} × ${R} − ${diff}`,'only one group was taken away',`There are ${f} groups, so take away ${diff} × ${f}.`),sl(`${f} × ${R} + ${diff} × ${f}`,'the extra was added',`${g} is less than ${R}, so take the extra groups away.`)]},
     [`${f} × ${R} − ${diff}`,`${f} × ${R} + ${diff} × ${f}`,`(${f} − ${diff}) × ${R}`]);
   }
   const d=m.until(()=>{const dig=r.pick([3,4,5,6,7,8,9]),e=r.int(1,3),a=r.int(21,89),b=r.int(12,29),plus=r.pick([true,false]),R=plus?a-e:a+e;return {dig,e,a,b,plus,R};},x=>{const s=String(x.dig);return String(x.a).includes(s)&&![x.b,x.R,x.e].some(n=>String(n).includes(s));});
   const {dig,e,a,b,plus,R}=d,[N]=two(r),right=`${R} × ${b} ${plus?'+':'−'} ${e} × ${b}`;
   return m.choose({ask:`Which should ${N} key in to find ${a} × ${b}?`,context:[`The ${dig} key on ${N}’s calculator is broken, so ${N} cannot press it.`],answer:right,
    clue:`Replace ${a} by a nearby number without the ${dig}, then add or take away the extra groups.`,start:`${a} is ${plus?`${e} more than ${R}`:`${e} less than ${R}`}.`,
    steps:[[`${a} contains the broken key. Use ${R} instead.`,`${a} = ${R} ${plus?'+':'−'} ${e}`],[`${a} groups of ${b} is ${R} groups of ${b} ${plus?'plus':'take away'} ${e} groups of ${b}.`,right]],
    slips:[sl(`${R} × ${b} ${plus?'+':'−'} ${e}`,'only one group was changed',`${e} groups of ${b} must be ${plus?'added':'taken away'}, so multiply ${e} by ${b}.`),sl(`${R} × ${b} ${plus?'−':'+'} ${e} × ${b}`,'the wrong sign was used',`${a} is ${plus?'more':'less'} than ${R}, so ${plus?'add':'take away'} the extra groups.`)]},
    [`${R} × ${b} ${plus?'−':'+'} ${e} × ${b}`,`${R} × ${b} ${plus?'+':'−'} ${e}`,`${R} × ${b}`]);
  }},
 {id:'p6-claim-from-factor',family:'read:p6-050',from:[44474,44498],title:'True, false or not possible to tell from a known factor',objective:'Use what a given factor forces on a number, and decide whether a statement is true, false or cannot be told.',skillIds:['P4.S.FACT.01','P4.S.FACT.02'],
  make:m=>{
   const r=m.r,cls=m.variant(3),F=r.pick([12,15,18,20,24,30,36,40,45,35]),divs=facs(F).filter(d=>d>1&&d<F),nonDiv=Array.from({length:28},(_,i)=>i+2).filter(x=>F%x!==0);
   // “A multiple of F” would only repeat the clue, so it is not offered.
   const T:string[]=[...divs.map(d=>`The number is a multiple of ${d}.`),...(F%2===0?['The number is an even number.']:[]),`The number is at least ${F}.`];
   const Fa:string[]=[...(F%2===0?['The number is an odd number.']:[]),`The number is less than ${F}.`,'The number is a prime number.'];
   const N:string[]=[...(F%2?['The number is an odd number.','The number is an even number.']:[]),`The number is greater than ${F}.`,...[r.pick(nonDiv),r.pick(nonDiv)].map(x=>`The number is a multiple of ${x}.`)];
   const stmt=r.pick([T,Fa,N][cls]),ans=TFN[cls],ex=[1,2,3,4].map(k=>F*k).join(', ');
   const why=cls===0?'Every number with this factor must satisfy it.':cls===1?'No number with this factor can satisfy it.':'Some numbers with this factor satisfy it and some do not.';
   return m.choose({ask:STATEMENT,show:stmt,context:[`A whole number greater than 0 has ${F} as a factor.`],answer:ans,
    clue:'A number with this factor is in its times table. List some such numbers and test the statement on each.',start:`Numbers with ${F} as a factor include ${ex}, and so on.`,
    steps:[['Numbers with this factor are the multiples of it.',`${ex}, …`],['Test the statement on these numbers.',stmt],[why,ans]],extra:{choices:TFN}},TFN.filter(x=>x!==ans));
  }},
 {id:'p6-claim-with-letter-savings',family:'read:p6-051',from:[16409,34159],title:'True, false or not possible to tell: amounts with a letter',objective:'Write each amount with the letter and decide whether a claim always holds, never holds, follows from a total, or depends on the letter.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const r=m.r,cls=m.variant(3),[A,B,C]=r.shuffle(NAMES),names=[A,B,C];
   const d=m.until(()=>{const a=r.int(1,4),b=r.int(2,9),c=r.int(2,5),dd=r.int(1,5),total=cls!==2&&r.pick([true,false]),m0=r.int(2,9),form=r.int(0,2),who=r.shuffle([0,1,2]);return {a,b,c,dd,total,m0,form,who};},x=>{
    const f=[(k:number)=>x.a*k,(k:number)=>k+x.b,(k:number)=>x.c*k-x.dd],val=(k:number)=>f.map(g=>g(k)),[p,q,s]=x.who;
    const stmtOK=(k:number)=>{const v=val(k);return x.form===0?v[p]>v[q]:x.form===1?v[p]>v[q]&&v[p]>v[s]:v[p]*3<v[0]+v[1]+v[2];};
    const ks=x.total?[x.m0]:Array.from({length:60},(_,i)=>i+1),res=ks.map(stmtOK),cl=res.every(Boolean)?0:res.some(Boolean)?2:1;
    return cl===cls&&(x.total||cls!==2||true)&&(cls===2?!x.total:true)&&(x.total?cls!==2:true)&&val(1).every(z=>z>0);});
   const {a,b,c,dd,total,m0,form,who}=d,ex=[term(a,'m'),`(m + ${b})`,`(${term(c,'m')} − ${dd})`],val=[a*m0,m0+b,c*m0-dd],K=val[0]+val[1]+val[2];
   const [p,q]=who,stmt=form===0?`${names[p]} saves more than ${names[q]}.`:form===1?`${names[p]} saves the most.`:`${names[p]} saves less than the average of the three children.`;
   const ans=TFN[cls],context=[`Every week, ${A} saves $${ex[0]}, ${B} saves $${ex[1]} and ${C} saves $${ex[2]}.`,'Here m is a whole number of dollars, greater than 0.',...(total?[`In one week, the three children save $${K} altogether.`]:[])];
   return m.choose({ask:STATEMENT,show:stmt,context,answer:ans,
    clue:total?'The total lets you find m. Then work out what each child saves.':'Try small and large values of m, and see whether the statement changes.',start:total?`Add the three amounts and match the sum to ${K}.`:'Try m = 1, then m = 10, and work out what each child saves.',
    steps:total?[['Add the three amounts and write them with m.',`${term(a,'m')} + (m + ${b}) + (${term(c,'m')} − ${dd}) = ${lin(a+1+c,'m',b-dd)}`],['Find m from the total.',`m = ${m0}`],['Each child saves this much.',`${A} $${val[0]}, ${B} $${val[1]}, ${C} $${val[2]}`],[`Check the statement: ${stmt}`,ans]]
     :[['Work out what each child saves when m = 1 and when m = 10.',`m = 1: $${a}, $${1+b}, $${c-dd}.  m = 10: $${10*a}, $${10+b}, $${10*c-dd}`],[`Compare these for the statement: ${stmt}`,cls===2?'The answer changes with m':ans],[cls===2?'It is true for some values of m and false for others, so we cannot tell.':cls===0?'It holds for every m, so it is true.':'It fails for every m, so it is false.',ans]],extra:{choices:TFN}},TFN.filter(x=>x!==ans));
  }},
 {id:'p6-quiz-unanswered',family:'read:p6-052',from:[20596,99994],title:'Quiz score with correct, wrong and unanswered questions',objective:'Use a ratio or a table to find correct, wrong and unanswered questions from marks, and the total number of questions.',skillIds:['P6.S.RATIO.03','P6.S.ALG.05'],
  make:m=>{
   const r=m.r,v=m.variant(2),[A,B]=two(r);
   if(v===0){
    const d=m.until(()=>{const [r1,r2]=r.pick([[5,1],[3,1],[2,1],[3,2],[4,1]]),k=r.int(2,8),c=r.pick([3,4,5]),w=r.int(1,3),u=r.int(1,2),U=r.int(2,12),corr=r1*k,wr=r2*k;return {r1,r2,k,c,w,u,U,corr,wr,S:c*corr-w*wr-u*U};},x=>x.S>0&&(x.r1+x.r2)*x.k>=14&&(x.r1+x.r2)*x.k<=40);
    const {r1,r2,k,c,w,u,U,corr,wr,S}=d,att=corr+wr,X=c*corr-w*wr;
    return m.pair({ask:`(a) How many questions did ${A} answer correctly? (b) How many questions were in the quiz?`,context:[`In a quiz, each correct answer scores ${c} marks, each wrong answer loses ${w} mark${w>1?'s':''}, and each question not attempted loses ${u} mark${u>1?'s':''}.`,`The ratio of the questions ${A} answered correctly to the questions ${A} answered wrongly is ${r1} : ${r2}.`,`${A} attempted ${att} questions and scored ${S} marks.`],
     clue:'Share the attempted questions in the ratio. Then compare the marks with the real score to find the questions not attempted.',start:`Add the parts of the ratio: ${r1} + ${r2}. Divide ${att} by this.`,
     steps:[['Find the value of one part.',`${att} ÷ (${r1} + ${r2}) = ${k}`],['(a) Correct and wrong answers.',`${r1} × ${k} = ${corr} correct, ${r2} × ${k} = ${wr} wrong`],['Marks from the attempted questions.',`${corr} × ${c} − ${wr} × ${w} = ${X}`],['The real score is lower by the marks lost for questions not attempted.',`${X} − ${S} = ${X-S}`],['Find the number not attempted.',`${X-S} ÷ ${u} = ${U}`],['(b) Total questions.',`${att} + ${U} = ${att+U}`]]},[corr,att+U],['(a) Correct answers','(b) Questions in the quiz']);
   }
   const d=m.until(()=>{const c=r.pick([4,5]),w=r.pick([2,3]),a=r.int(10,30),w1=r.int(2,8),n1=r.int(1,6),Q=a+w1+n1,b=r.int(2,8),c2=r.int(8,Q-b-2);return {c,w,a,w1,n1,Q,b,c2,P1:c*a-w*w1,P2:c*c2-w*b,n2:Q-c2-b};},x=>x.P1>0&&x.P2>0&&x.n2>=1&&x.c2!==x.a);
   const {c,w,a,w1,n1,Q,b,c2,P1,P2,n2}=d;
   return m.pair({ask:'(a) How many questions were in the quiz? (b) How many questions did the second pupil not answer?',context:[`In a quiz, each correct answer scores ${c} points and each wrong answer loses ${w} points. A question not answered scores nothing.`,'The table shows two pupils’ results. A ? means the number is covered up.'],
    picture:table('Quiz results (? means covered)',['Pupil','Correct','Wrong','Not answered','Points'],[[A,a,'?',n1,P1],[B,'?',b,'?',P2]]),
    clue:'Use the points to find the covered numbers for one pupil. That gives the total number of questions.',start:`${A} scored ${P1} points from ${a} correct answers. Find how many points the wrong answers lost.`,
    steps:[[`Points from ${A}’s correct answers.`,`${a} × ${c} = ${c*a}`],['Points lost for wrong answers.',`${c*a} − ${P1} = ${c*a-P1}`],['Number of wrong answers.',`${c*a-P1} ÷ ${w} = ${w1}`],['(a) Total questions, from the first pupil’s row.',`${a} + ${w1} + ${n1} = ${Q}`],[`${B} lost ${w} points for each of ${b} wrong answers. Add this to the score to find the points from correct answers.`,`${P2} + ${w} × ${b} = ${P2+w*b}`],['Number of correct answers.',`${P2+w*b} ÷ ${c} = ${c2}`],['(b) The rest were not answered.',`${Q} − ${c2} − ${b} = ${n2}`]]},[Q,n2],['(a) Questions in the quiz','(b) Not answered']);
  }},
 {id:'p6-timed-charge-letter',family:'read:p6-053',from:[42648,42649],title:'Timed car park charges with a letter rate',objective:'Count the charged blocks of time, then write the charge with a letter rate or put a value in for the letter.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const r=m.r,v=m.variant(3),[A]=two(r),f=30,c=r.pick([3,4,5]);
   const pic=table('Car park charges',['Time','Charge'],[['Before 6 p.m.: the first 30 minutes','Free'],['Before 6 p.m.: each further 30 minutes or part of it','$k'],['Entering after 6 p.m.: one charge for the whole stay',`$${c}k`]]);
   if(v===2){
    const k=r.int(2,5),st=r.int(18*60+5,20*60+30),h=r.int(1,3),mm=st%5===0?st:st-st%5;
    return m.ask({ask:`If k = ${k}, how much did ${A} pay?`,context:[`${A} entered the car park at ${clock(mm)} and left ${h===1?'1 hour':`${h} hours`} later.`],picture:pic,answer:c*k,unit:'dollars',
     clue:'After 6 p.m. there is one charge for the whole stay, however long it is.',start:`Read the charge for entering after 6 p.m. Put k = ${k} in it.`,
     steps:[['The charge for the whole stay is the same no matter how long.',`$${c}k`],[`Put k = ${k}.`,`${c} × ${k} = ${c*k}`]],slips:[{value:c*k*h,slip:'the charge was multiplied by the hours',say:'The evening charge is one charge for the whole stay.'},{value:k,slip:'the rate k was given',say:`The evening charge is ${c} times k.`}]});
   }
   const d=m.until(()=>{const t=r.int(70,260),n=Math.ceil((t-f)/30);return {t,n,st:r.int(9*60,13*60)};},x=>(x.t-f)%30!==0&&Math.ceil(x.t/30)!==x.n&&x.n>=2);
   const {t,n,st}=d,from=st-st%5,to=from+t,whole=`${Math.floor(t/60)} hour${Math.floor(t/60)===1?'':'s'} ${t%60} minutes`;
   const context=[`${A} parked at ${clock(from)} and left at ${clock(to)}.`];
   if(v===1){const k=r.int(2,5);return m.ask({ask:`If k = ${k}, how much did ${A} pay?`,context,picture:pic,answer:n*k,unit:'dollars',
    clue:'The first 30 minutes are free. After that, count each 30 minutes or part of it as one block.',start:`Find the time ${A} parked for, then take off the free 30 minutes.`,
    steps:[['Time parked.',whole],['Take off the free 30 minutes.',`${t} − ${f} = ${t-f} minutes`],['Count blocks of 30 minutes. A part of a block counts as a whole block.',`${t-f} ÷ 30 = ${((t-f)/30).toFixed(2)}, so ${n} blocks`],[`Each block costs $k. Put k = ${k}.`,`${n} × ${k} = ${n*k}`]],slips:[{value:Math.ceil(t/30)*k,slip:'the free time was not taken off',say:'The first 30 minutes are free, so take them off first.'},{value:(n-1)*k,slip:'a part block was not counted',say:'A part of 30 minutes still counts as a whole block.'}]});}
   const kk=(x:number)=>x===1?'$k':`$${x}k`,right=kk(n);
   return m.choose({ask:`How much did ${A} pay? Give the answer in terms of k.`,context,picture:pic,answer:right,
    clue:'The first 30 minutes are free. After that, count each 30 minutes or part of it as one block.',start:`Find the time ${A} parked for, then take off the free 30 minutes.`,
    steps:[['Time parked.',whole],['Take off the free 30 minutes.',`${t} − ${f} = ${t-f} minutes`],['Count blocks of 30 minutes. A part of a block counts as a whole block.',`${t-f} ÷ 30 = ${((t-f)/30).toFixed(2)}, so ${n} blocks`],['Each block costs $k.',right]],
    slips:[sl(kk(Math.ceil(t/30)),'the free time was not taken off','The first 30 minutes are free, so take them off first.'),sl(kk(n-1),'a part block was not counted','A part of 30 minutes still counts as a whole block.')]},[kk(Math.ceil(t/30)),kk(n-1),kk(n+1)]);
  }},
 {id:'p6-letter-area-perimeter',family:'read:p6-054',from:[92719,87846],title:'Area and perimeter expressions from a letter dimension',objective:'Use the area of a triangle or rectangle with a letter measurement to write a simplified expression for an area, a length or a perimeter.',skillIds:['P6.S.ALG.02','P6.S.ALG.03'],
  make:m=>{
   const r=m.r,v=m.variant(3);
   if(v===0){
    const b=r.pick([4,6,8,10,12]),e=r.int(2,6),f=r.int(3,15),right=`${wrap(b/2+e,'r',f)} cm²`;
    return m.choose({ask:'Find the area of Triangle B in terms of r.',context:[`Triangle A has a base of ${b} cm and a height of r cm.`,`The area of Triangle B is (${e}r + ${f}) cm² more than the area of Triangle A.`],
     picture:figure(`Triangle A with base ${b} cm and height r cm.`,[{k:'poly',p:[[0,0],[b,0],[b/3,b*0.7]],fill:'a'},{k:'side',a:[0,0],b:[b,0],t:`${b} cm`,flip:true,bar:true},{k:'line',p:[[b/3,0],[b/3,b*0.7]],dash:true},{k:'text',at:[b/3,b*0.35],t:'r cm',dx:16}],'Not drawn to scale'),answer:right,
     clue:'Area of a triangle = half of base times height. Then add the extra area.',start:`Triangle A has area ½ × ${b} × r.`,
     steps:[['Area of Triangle A.',`½ × ${b} × r = ${term(b/2,'r')}`],['Add the extra area to get Triangle B.',`${term(b/2,'r')} + (${e}r + ${f})`],['Collect the terms with r.',right]],
     slips:[sl(`${wrap(b+e,'r',f)} cm²`,'the half was forgotten','The area of a triangle is half of base times height.'),sl(`(${e}r + ${f}) cm²`,'only the extra area was given','Add the area of Triangle A to the extra.'),sl(`${term(b/2+e,'r')} cm²`,'the extra number was left out',`Do not forget the extra ${f} cm².`)]},
     [`${wrap(b+e,'r',f)} cm²`,`(${e}r + ${f}) cm²`,`${term(b/2+e,'r')} cm²`]);
   }
   const w=r.int(2,9),k=r.int(2,6),a=w*k;
   if(v===1)return m.choose({ask:'Find its perimeter in terms of d.',context:[`The area of a rectangle is ${a}d cm².`,`Its breadth is ${w} cm.`],answer:`${wrap(2*k,'d',2*w)} cm`,
    clue:'Divide the area by the breadth to find the length. Then double the length plus breadth.',start:`Length = area ÷ breadth = ${a}d ÷ ${w}.`,
    steps:[['Find the length.',`${a}d ÷ ${w} = ${term(k,'d')}`],['Length plus breadth.',`${term(k,'d')} + ${w}`],['Double it for the perimeter.',`2 × (${term(k,'d')} + ${w}) = ${lin(2*k,'d',2*w)}`]],
    slips:[sl(`${wrap(k,'d',w)} cm`,'the sum was not doubled','There are two lengths and two breadths. Double the sum.'),sl(`${wrap(2*k,'d',w)} cm`,'the breadth was not doubled','Both the length and the breadth are doubled.'),sl(`${term(a,'d')} cm`,'the area was given','Perimeter is the distance around, not the area.')]},
    [`${wrap(k,'d',w)} cm`,`${wrap(2*k,'d',w)} cm`,`${term(a,'d')} cm`]);
   return m.choose({ask:'Find its length in terms of d.',context:[`The area of a rectangle is ${a}d cm².`,`Its breadth is ${w} cm.`],answer:`${term(k,'d')} cm`,
    clue:'Area = length × breadth, so length = area ÷ breadth.',start:`Divide ${a}d by ${w}.`,
    steps:[['Length is area divided by breadth.',`${a}d ÷ ${w} = ${term(k,'d')}`],['Check: length times breadth gives the area.',`${term(k,'d')} × ${w} = ${a}d`]],
    slips:[sl(`${term(a,'d')} cm`,'the area was given','Divide the area by the breadth to find the length.'),sl(`${term(a*w,'d')} cm`,'the area was multiplied by the breadth','Divide, do not multiply.')]},
    [`${term(a,'d')} cm`,`${term(a*w,'d')} cm`,`${wrap(k,'d',w)} cm`]);
  }},
 {id:'p6-wrong-multiplier',family:'read:p6-059',from:[22939,16201],title:'Correct a product after the wrong digit was pressed',objective:'Recover the other factor from the wrong product, then find the correct product, or the smallest factor when the two products are linked by a fraction.',skillIds:['P4.S.MD.02','P6.S.RATIO.04'],
  make:m=>{
   const r=m.r,v=m.variant(2),[A]=two(r);
   if(v===0){
    const digits=r.pick([3,4]),d=m.until(()=>{const c=r.int(2,9),w=r.int(2,9),N=r.int(Math.pow(10,digits-1),Math.pow(10,digits)-1);return {c,w,N};},x=>x.c!==x.w),{c,w,N}=d;
    return m.ask({ask:'What should the correct answer be?',context:[`${A} used a calculator to multiply a ${digits}-digit number by a 1-digit number.`,`For the 1-digit number, ${A} pressed ${w} by mistake instead of ${c}.`,`${A} got the answer ${num(N*w)}.`],answer:N*c,
     clue:'The wrong answer came from the same number as the right one, multiplied by the wrong digit. Undo it, then use the right digit.',start:`Divide ${num(N*w)} by ${w} to find the ${digits}-digit number.`,
     steps:[[`Find the ${digits}-digit number.`,`${num(N*w)} ÷ ${w} = ${num(N)}`],['Multiply by the right digit.',`${num(N)} × ${c} = ${num(N*c)}`]],
     slips:[{value:N,slip:'only the first step was done',say:'That is the number that was multiplied. Now multiply it by the right digit.'},{value:N*w*c,slip:'the wrong answer was multiplied by the right digit',say:'Divide the wrong answer by the wrong digit first.'}]});
   }
   const d=m.until(()=>{const [p,q]=r.pick([[2,3],[1,2],[3,4],[2,5],[1,3],[3,5]]),W=r.int(2,9)*r.int(30,160);return {p,q,W};},x=>{const ok=[1,2,3,4,5,6,7,8,9].filter(t=>x.p*t<=9&&x.q*t<=9&&x.W%(x.p*t)===0&&x.W/(x.p*t)>=100&&x.W/(x.p*t)<=999);return ok.length>=2;});
   const {p,q,W}=d,ok=[1,2,3,4,5,6,7,8,9].filter(t=>p*t<=9&&q*t<=9&&W%(p*t)===0&&W/(p*t)>=100&&W/(p*t)<=999),best=Math.min(...ok.map(t=>W/(p*t)));
   return m.ask({ask:'What is the smallest possible value of the 3-digit number?',context:[`${A} used a calculator to multiply a 3-digit number by a 1-digit number.`,`${A} pressed a wrong digit for the 1-digit number and got ${W}.`,`This is ${p}/${q} of the correct answer.`],answer:best,
    clue:'Both answers use the same 3-digit number, so the digits are in the same ratio as the products. List the digit pairs that fit.',start:`The wrong digit and the right digit are in the ratio ${p} : ${q}. Both are single digits.`,
    steps:[['List the digit pairs in the ratio. The wrong digit and the right digit.',ok.map(t=>`${p*t} and ${q*t}`).join('; ')],['For each wrong digit, divide the wrong product to find the 3-digit number.',ok.map(t=>`${W} ÷ ${p*t} = ${W/(p*t)}`).join('; ')],['Choose the smallest.',String(best)]],
    slips:wholeSlips(ok.map(t=>({value:W/(p*t),slip:'a larger number was chosen',say:'Check every digit pair that fits, and take the smallest number.'})).filter(x=>x.value!==best).slice(0,2))});
  }},
 {id:'p6-lights-and-steps-only',family:'read:p6-084',from:[2172,95223],title:'Count multiples of one number that are not multiples of another',objective:'Count the times of one step size and the common times using the lowest common multiple, and subtract to find those of one only, or of neither.',skillIds:['P4.S.FACT.03','P6.S.ALG.01'],
  make:m=>{
   const r=m.r,v=m.variant(2);
   if(v===0){
    const [a,b]=r.pick([[6,9],[4,6],[8,12],[10,15],[6,8],[9,12],[12,18]]),L=lcm(a,b),T=r.int(2*L,170),first=r.pick([true,false]),[x,y]=first?[a,b]:[b,a],cnt=Math.floor(T/x)-Math.floor(T/L);
    return m.ask({ask:`How many times does Bulb ${first?'A':'B'} light up without Bulb ${first?'B':'A'} lighting up, from 9.00 a.m. up to and including ${time(540+T).replace(':','.')} a.m.?`,
     context:[`Bulb A lights up every ${a} minutes.`,`Bulb B lights up every ${b} minutes.`,'Both bulbs light up together at 9.00 a.m.'],answer:cnt,
     clue:'Count how often the bulb lights up. Take away the times when both bulbs light up together.',start:`Both bulbs light up together at times that are multiples of the lowest common multiple of ${a} and ${b}.`,
     steps:[[`Times Bulb ${first?'A':'B'} lights up, counting 9.00 a.m.`,`${T} ÷ ${x} = ${(T/x).toFixed(1)}, so ${Math.floor(T/x)} + 1 = ${Math.floor(T/x)+1}`],[`Both light up together every ${L} minutes. Count them, including 9.00 a.m.`,`${T} ÷ ${L} = ${(T/L).toFixed(1)}, so ${Math.floor(T/L)} + 1 = ${Math.floor(T/L)+1}`],['Subtract the times when both light up.',`${Math.floor(T/x)+1} − ${Math.floor(T/L)+1} = ${cnt}`]],
     slips:wholeSlips([{value:Math.floor(T/x)+1,slip:'the times both bulbs lit up were not taken away',say:'Some of these are times when the other bulb also lights up. Take them away.'},{value:Math.floor(T/x)-Math.floor(T/y),slip:'the other bulb’s times were taken away',say:'Take away only the times when both bulbs light up together.'}])});
   }
   const [a,b]=r.pick([[2,3],[2,5],[3,4],[3,5],[4,6],[2,7]]),L=lcm(a,b),N=L*r.int(Math.ceil(30/L),Math.floor(90/L)),[A,B]=two(r),neither=N-N/a-N/b+N/L,onlyA=N/a-N/L,mode=r.int(0,1);
   return m.ask({ask:mode===0?`How many steps did neither ${A} nor ${B} land on?`:`How many steps did ${A} land on but ${B} did not?`,
    context:[`A staircase has ${N} steps, numbered 1 to ${N} from the bottom.`,`${A} went up ${a} steps at a time, landing on step ${a}, step ${2*a}, step ${3*a} and so on, up to the top.`,`${B} went up ${b} steps at a time, landing on step ${b}, step ${2*b}, step ${3*b} and so on, up to the top.`],answer:mode===0?neither:onlyA,
    clue:'Count the steps each person lands on. The steps both land on are counted twice, so use the lowest common multiple.',start:`Both land on the same step every ${L} steps.`,
    steps:[[`Steps ${A} lands on.`,`${N} ÷ ${a} = ${N/a}`],[`Steps ${B} lands on.`,`${N} ÷ ${b} = ${N/b}`],[`Steps both land on are multiples of ${L}.`,`${N} ÷ ${L} = ${N/L}`],mode===0?['Steps landed on by at least one person, then the rest.',`${N/a} + ${N/b} − ${N/L} = ${N/a+N/b-N/L}, and ${N} − ${N/a+N/b-N/L} = ${neither}`]:[`Steps only ${A} lands on.`,`${N/a} − ${N/L} = ${onlyA}`]],
    slips:wholeSlips(mode===0?[{value:N-N/a-N/b,slip:'the steps both landed on were taken away twice',say:'Steps both landed on were counted in both lists, so add them back once.'},{value:N/a+N/b-N/L,slip:'the number of steps landed on was given',say:'That is the steps landed on. Take it away from all the steps.'}]:[{value:N/a,slip:'the common steps were not taken away',say:`Some of ${A}’s steps are also ${B}’s steps. Take them away.`},{value:N/b-N/L,slip:`${B}’s steps were counted`,say:`Count the steps only ${A} lands on.`}])});
  }},
 {id:'p6-fewest-pieces-square-cube',family:'read:p6-088',from:[104575,31893],title:'Fewest identical rectangles or cuboids to make a square or cube',objective:'Use the lowest common multiple of the edges as the side of the square or cube, then divide its area or volume by that of one piece.',skillIds:['P4.S.FACT.03','P6.S.VOL.01'],
  make:m=>{
   const r=m.r,v=m.variant(3),[A]=two(r),piece=r.pick(['card','tile','block']);
   if(v===0){
    const d=m.until(()=>({l:r.int(3,15),w:r.int(2,14)}),x=>x.l>x.w&&gcd(x.l,x.w)>1&&lcm(x.l,x.w)**2/(x.l*x.w)<=120&&lcm(x.l,x.w)>x.l),{l,w}=d,L=lcm(l,w),n=L*L/(l*w);
    return m.ask({ask:`What is the least number of ${piece}s ${A} needs to make a square?`,context:[`${A} has many rectangular ${piece}s. Each is ${l} cm long and ${w} cm wide.`,`${A} places them all facing the same way, with no gaps and no overlaps.`],
     picture:figure(`A rectangle ${l} cm long and ${w} cm wide.`,[{k:'poly',p:rect(0,0,l,w),fill:'a'},{k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true},{k:'side',a:[l,0],b:[l,w],t:`${w} cm`,flip:true}]),answer:n,
     clue:'The side of the square must be a multiple of both edges. For the fewest pieces, use the smallest such number.',start:`Find the lowest common multiple of ${l} and ${w}.`,
     steps:[['The side of the smallest square is the lowest common multiple.',`LCM of ${l} and ${w} = ${L}`],['Area of the square.',`${L} × ${L} = ${L*L} cm²`],['Area of one piece.',`${l} × ${w} = ${l*w} cm²`],['Number of pieces.',`${L*L} ÷ ${l*w} = ${n}`]],
     slips:wholeSlips([{value:L,slip:'the side of the square was given',say:'That is the side of the square. Divide the area of the square by the area of one piece.'},{value:(L/l)+(L/w),slip:'the pieces along two sides were added',say:'The square is made of rows of pieces. Multiply the pieces along a side, or divide the areas.'}])});
   }
   const d=m.until(()=>{const l=v===2?r.pick([10,15,20,30]):r.int(2,12),w=r.int(3,12),h=v===2?l*2/5:r.int(2,12);return {l,w,h};},x=>{const L=lcm(lcm(x.l,x.w),x.h),n=L**3/(x.l*x.w*x.h);return n>1&&n<=300&&new Set([x.l,x.w,x.h]).size>=2;}),{l,w,h}=d,L=lcm(lcm(l,w),h),n=L**3/(l*w*h);
   const hText=v===2?'Its height is 2/5 of its length.':`Its height is ${h} cm.`,hh=h;
   return m.ask({ask:`What is the least number of cuboids ${A} needs to make a cube?`,context:[`${A} has many identical cuboids. Each has length ${l} cm and breadth ${w} cm. ${hText}`,`${A} places them all facing the same way, with no gaps and no overlaps.`],answer:n,
    clue:'Each side of the cube must be a multiple of all three edges. For the fewest cuboids, use the smallest such number.',start:v===2?`First find the height: 2/5 × ${l}.`:`Find the lowest common multiple of ${l}, ${w} and ${h}.`,
    steps:[...(v===2?[['Height of the cuboid.',`2/5 × ${l} = ${hh} cm`] as [string,string]]:[]),['The side of the smallest cube is the lowest common multiple of the three edges.',`LCM of ${l}, ${w} and ${hh} = ${L}`],['Volume of the cube.',`${L} × ${L} × ${L} = ${L**3} cm³`],['Volume of one cuboid.',`${l} × ${w} × ${hh} = ${l*w*hh} cm³`],['Number of cuboids.',`${L**3} ÷ ${l*w*hh} = ${L**3/(l*w*hh)}`]],
    slips:wholeSlips([{value:L,slip:'the side of the cube was given',say:'That is the side of the cube. Divide the volume of the cube by the volume of one cuboid.'},{value:L*L/(l*w),slip:'only one layer was counted',say:'The cube has more than one layer. Use volumes.'}])});
  }},
];
export default define(6,PATTERNS);
