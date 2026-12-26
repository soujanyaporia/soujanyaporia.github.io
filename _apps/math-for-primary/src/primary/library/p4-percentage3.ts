import {define,type Pattern} from './define';
import {table} from './figure';
import {two} from '../core/kit';

/** Cents to a price with two decimals: $3.60. */
const F=(c:number)=>`$${(c/100).toFixed(2)}`;
/** Cents to a price that drops .00: $5 or $5.50. */
const P=(c:number)=>c%100===0?`$${c/100}`:F(c);
/** Cents to the text of an answer. */
const S=(c:number)=>(c/100).toFixed(2);
const MD=['P4.S.MD.01','P3.S.MONEY.01'];
const DEC=['P4.S.DEC.06','P3.S.MONEY.01'];
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lcm=(a:number,b:number)=>a/gcd(a,b)*b;
const makeable=(r:number,b:number,c:number)=>{for(let i=0;i*b<=r;i++)if((r-i*b)%c===0)return true;return false;};
const fewest=(T:number,A:number,B:number,C:number)=>{let best=Infinity,combo:number[]=[0,0,0];for(let i=0;i*A<=T;i++)for(let j=0;i*A+j*B<=T;j++){const r=T-i*A-j*B;if(r%C===0){const n=i+j+r/C;if(n<best||(n===best&&i>combo[0])){best=n;combo=[i,j,r/C];}}}return {best,combo};};

const PATTERNS:Pattern[]=[
 {id:'p4-known-gap-total-value',family:'read:p4-019',from:[74386,52980],title:'Two kinds of notes or tickets: more of one, with a total value',objective:'Set aside the extra items of one kind, then share the rest of the value to find how many of each kind there are.',skillIds:MD,
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),[x,y]=m.r.shuffle(m.r.pick([[2,5],[5,10],[2,10],[5,20],[10,50],[3,8],[4,9],[2,3]]));
   const {vm,vo,c,d,T,more}=m.until(()=>{const [vm,vo]=m.r.shuffle([x,y]),c=m.r.int(6,24),d=m.r.int(3,9);return {vm,vo,c,d,T:(c+d)*vm+c*vo,more:m.r.int(0,1)===1};},z=>z.T<=600&&(z.more?z.c+z.d:z.c)!==z.d*z.vm);
   const kind=v?'tickets':'notes',k=more?vm:vo,s=vm+vo,left=T-d*vm,ans=more?c+d:c;
   const context=v?[`A hall sold some $${x} tickets and $${y} tickets for a show.`,`The tickets were sold for $${T} altogether.`,`${d} more $${vm} tickets than $${vo} tickets were sold.`]:[`${a} has some $${x} notes and $${y} notes.`,`The total value of the notes is $${T}.`,`There are ${d} more $${vm} notes than $${vo} notes.`];
   return m.ask({ask:`How many $${k} ${kind} ${v?'were sold':`does ${a} have`}?`,answer:ans,unit:kind,context,
    clue:'Take away the extra ones first. Then there are the same number of each kind.',start:`The ${d} extra $${vm} ${kind} are worth ${d} × $${vm} = $${d*vm}.`,
    steps:[[`Find the value of the ${d} extra $${vm} ${kind}.`,`${d} × $${vm} = $${d*vm}`],['Take it away from the total value.',`$${T} − $${d*vm} = $${left}`],[`Now there are equal numbers of each kind. One $${vm} and one $${vo} together are worth:`,`$${vm} + $${vo} = $${s}`],[`Divide to find how many $${vo} ${kind} there are.`,`${left} ÷ ${s} = ${c}`],...(more?[[`There are ${d} more $${vm} ${kind}.`,`${c} + ${d} = ${c+d}`] as [string,string]]:[])],
    slips:[...(T%s===0?[{value:T/s,slip:'the extra ones were not set aside first',say:`Set aside the ${d} extra $${vm} ${kind} first. Then share the rest of the value.`}]:[]),more?{value:c,slip:'the extra ones were not added back',say:`That is the number of $${vo} ${kind}. There are ${d} more $${vm} ${kind}.`}:{value:c+d,slip:'the extra ones were added to the wrong kind',say:`That is the number of $${vm} ${kind}. There are fewer $${vo} ${kind}.`}]});
  }},
 {id:'p4-bonus-per-complete-block',family:'read:p4-029',from:[60092,97222],title:'Pay for each item with a bonus for every complete set',objective:'Add the pay for every item to a bonus for each complete set, or work backwards from the total earned.',skillIds:DEC,
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),[it,pl]=m.r.pick([['newspaper','newspapers'],['bag','bags'],['flower','flowers'],['bookmark','bookmarks'],['card','cards']]);
   const r=m.r.pick([20,25,30,40,50,60]),B=m.r.pick([100,150,200,250,300]),g=m.r.pick([5,8,10]),k=m.r.int(2,8),e=m.r.int(1,g-1),n=g*k+e;
   const context=[`${a} earns ${F(r)} for every ${it} sold.`,`${a} earns an extra ${F(B)} for every ${g} ${pl} sold. The extra pay is given only for each complete set of ${g}.`];
   const total=n*r+k*B,one=g*r+B;
   if(!v)return m.ask({ask:`How much does ${a} earn for selling ${n} ${pl}?`,answer:total/100,unit:'dollars',context,
    clue:'Pay for every item, then add the extra pay once for each complete set.',start:`Find how many complete sets of ${g} there are in ${n}.`,
    steps:[[`Find the pay for all ${n} ${pl}.`,`${n} × ${F(r)} = ${F(n*r)}`],[`Find the complete sets of ${g}.`,`${n} ÷ ${g} = ${k} remainder ${e}, so ${k} sets`],['Find the extra pay for the complete sets.',`${k} × ${F(B)} = ${F(k*B)}`],['Add.',`${F(n*r)} + ${F(k*B)} = ${F(total)}`]],
    slips:[{value:(n*r+Math.ceil(n/g)*B)/100,slip:'the incomplete set was given the extra pay',say:`The extra pay is only for a complete set of ${g}. Count only complete sets.`},{value:n*r/100,slip:'the extra pay was left out',say:'Add the extra pay for every complete set.'}]});
   return m.pair({ask:`(a) How much does ${a} earn for selling exactly ${g} ${pl}? (b) One day ${a} earned ${F(total)}. How many ${pl} did ${a} sell that day?`,context,
    clue:'Find the pay for one complete set first. Then see how many complete sets fit into the pay.',start:`One complete set is ${g} ${pl} and one extra payment.`,
    steps:[[`(a) Pay for ${g} ${pl}, plus one extra payment.`,`${g} × ${F(r)} + ${F(B)} = ${F(one)}`],[`Find how many complete sets were paid for.`,`${F(total)} ÷ ${F(one)} = ${k} remainder ${F(total-k*one)}`],['Share the pay left over among single items.',`${F(total-k*one)} ÷ ${F(r)} = ${e}`],['(b) Add the items in the sets and the single items.',`${k} × ${g} + ${e} = ${n}`]]},
    [S(one),n],['(a) Earnings ($)',`(b) Number of ${pl}`],true);
  }},
 {id:'p4-coins-that-can-be-made',family:'read:p4-030',from:[115720,113517],title:'Which amount can or cannot be made with a number of coins',objective:'Start with all coins of the smaller value, then add the same difference for each coin swapped, to see which totals are possible.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),[s,b]=m.r.pick([[5,20],[10,50],[20,50]]),n=m.r.int(5,9),d=b-s,base=s*n,top=b*n;
   // At least one coin of each kind, so neither all-small nor all-big totals are possible.
   const poss=[],imp=[];for(let c=base+5;c<top;c+=5){if((c-base)%d===0)poss.push(c);else imp.push(c);}
   const ps=m.r.shuffle(poss),is=m.r.shuffle(imp),ans=v?ps[0]:is[0],wrong=(v?is:ps).slice(0,3),listed=[...Array(n-1).keys()].map(k=>base+d*(k+1));
   const ex=v?(ans-base)/d:0;
   return m.choose({ask:v?'Which of these amounts can be the total value of the coins?':'Which of these amounts cannot be the total value of the coins?',answer:F(ans),context:[`${a} has ${n} coins in a purse.`,`Each coin is a ${s}-cent coin or a ${b}-cent coin. There is at least one coin of each kind.`],
    clue:'Start with all the smaller coins. Each swap for a bigger coin adds the same amount.',start:`All ${n} coins of ${s} cents make ${n} × ${s} = ${base} cents. Swapping one coin adds ${b} − ${s} = ${d} cents.`,
    steps:[[`If all ${n} coins were ${s}-cent coins, the total would be:`,`${n} × ${s} = ${base} cents`],[`Each ${s}-cent coin swapped for a ${b}-cent coin adds:`,`${b} − ${s} = ${d} cents`],['There is at least one coin of each kind, so make at least 1 swap and at most '+(n-1)+'. The totals, in cents, are:',listed.join(', ')],v?[`${F(ans)} is ${ans} cents. It can be made with ${ex} swaps.`,`${base} + ${d} × ${ex} = ${ans}`]:[`${F(ans)} is ${ans} cents. It is not in the list, so it cannot be made.`,`${ans} is not in the list`]],
    slips:[{value:F(wrong[0]),slip:v?'a total that cannot be made was chosen':'a total that can be made was chosen',say:v?`Check ${wrong[0]} cents: start from ${base} cents and add ${d} cents at a time. Do you reach it?`:`${wrong[0]} cents is in the list ${base+d}, ${base+2*d}, ${base+3*d}, and so on. Look for one that is not.`}]},wrong.map(F));
  }},
 {id:'p4-fewest-boxes-or-notes',family:'read:p4-046',from:[19049,111711],title:'The fewest boxes or notes for an exact amount',objective:'Use as many of the biggest size as still lets the rest be made exactly, then count how many pieces are used.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(3),[a]=two(m.r);
   const money=v===1,sizes=money?m.r.pick([[10,5,2],[20,5,2]]):m.r.pick([[6,3,2],[7,5,2],[8,5,2],[9,4,2],[6,4,3],[8,6,5],[9,6,4]]);
   const [A,B,C]=sizes;
   const {T,best,combo,f}=m.until(()=>{const T=m.r.int(money?13:15,money?49:48),{best,combo}=fewest(T,A,B,C),f=Math.floor(T/A);let top=0;for(let i=0;i*A<=T;i++)if(makeable(T-i*A,B,C))top=i;return {T,best,combo,f,top,ok:Number.isFinite(best)&&combo[0]===top&&combo[0]>=1&&(v!==0||(f-combo[0]===1&&!makeable(T-f*A,B,C)))};},z=>z.ok&&z.best>=3);
   const [na,nb,nc]=combo,thing=m.r.pick(['doughnuts','cookies','muffins','tarts']),unit=money?'notes':'boxes';
   const context=money?[`${a} has plenty of $${A}, $${B} and $${C} notes.`,`${a} wants to pay exactly $${T}.`]:[`${thing[0].toUpperCase()+thing.slice(1)} are sold in boxes of ${A}, ${B} and ${C}.`,`${a} bought exactly ${T} ${thing}.`];
   const w=money?'$':'',left=T-na*A,piece=money?'notes':'boxes';
   const first:[string,string]=v===0?[`Try the most ${A}-${money?'dollar notes':'boxes'} first: ${f} of them. This leaves ${T-f*A}, which cannot be made from ${B}s and ${C}s. Use one fewer.`,`${f-1} × ${w}${A} = ${w}${na*A}`]:[`Use as many ${w}${A} ${piece} as you can while the rest can still be made exactly.`,`${na} × ${w}${A} = ${w}${na*A}`];
   return m.ask({ask:money?`What is the least number of notes ${a} can use?`:`What is the least number of boxes ${a} could have bought?`,answer:best,unit,context,
    clue:'Use the biggest size as often as you can. If what is left cannot be made, use one fewer of the biggest size.',start:`Start with the ${w}${A} ${piece}. How many can you use so that the rest can still be made exactly?`,
    steps:[first,[`${w}${left} is left. Make it with ${w}${B} and ${w}${C} ${piece}, using as few as possible.`,`${nb} × ${w}${B} + ${nc} × ${w}${C} = ${w}${nb*B+nc*C}`],['Count all the pieces used.',`${na} + ${nb} + ${nc} = ${best}`]],
    slips:[{value:Math.ceil(T/A),slip:'only the biggest size was counted',say:`The biggest size alone does not make exactly ${w}${T}. Use the smaller sizes too.`}]});
  }},
 {id:'p4-fare-allowance-extra-rate',family:'read:p4-047',from:[42743,108640],title:'A fixed charge, then a rate for each extra unit or part unit',objective:'Charge the fixed amount for the allowance, then count the extra units, with a part unit counted as a whole one, and add.',skillIds:DEC,
  make:m=>{
   const v=m.variant(3),[a]=two(m.r);
   if(v===2){
    const fee=m.r.int(6,18)*100,inc=m.r.pick([100,150,200,250,300]),e=m.r.pick([10,20,25]),extra=m.r.int(20,150),M=inc+extra;
    return m.ask({ask:`How much must ${a} pay for that month?`,answer:(fee+extra*e)/100,unit:'dollars',context:[`${a} sent ${M} local SMS in one month.`],picture:table('A mobile plan',['Plan','Monthly fee','Local SMS included','Each extra SMS'],[['Basic',F(fee),String(inc),F(e)]]),
     clue:'Pay the monthly fee. Then pay for the SMS beyond the ones included.',start:`Find how many SMS were more than ${inc}.`,
     steps:[['Find the extra SMS.',`${M} − ${inc} = ${extra}`],['Find the cost of the extra SMS.',`${extra} × ${F(e)} = ${F(extra*e)}`],['Add the monthly fee.',`${F(fee)} + ${F(extra*e)} = ${F(fee+extra*e)}`]],
     slips:[{value:(M*e)/100,slip:'every SMS was charged as an extra',say:`The first ${inc} SMS are included in the fee.`},{value:extra*e/100,slip:'the monthly fee was left out',say:'Add the monthly fee as well.'}]});
   }
   const L=m.r.pick([1,2]),first=m.r.int(30,45)*10,r=m.r.pick([30,40,50,60]),k=m.r.int(3,9),f=m.r.int(1,9),D10=L*10+k*10+f,units=k+1,wait=v===1,wr=m.r.pick([20,30,40]),W=m.r.int(3,9),blocks=Math.ceil(W/2),Dtxt=(D10/10).toFixed(1);
   const rows=[[`First ${L} km`,F(first)],['Every additional 1 km or less',F(r)],...(wait?[['Waiting time: every 2 minutes or less',F(wr)]]:[])],total=first+units*r+(wait?blocks*wr:0);
   return m.ask({ask:'How much was the taxi fare?',answer:total/100,unit:'dollars',context:[`${a} took a taxi for a journey of ${Dtxt} km.`,...(wait?[`The taxi also waited for ${W} minutes on the way.`]:[])],picture:table('Taxi charges',['Charge','Amount'],rows),
    clue:'A part of a kilometre is charged as a whole kilometre.',start:`The journey is ${Dtxt} km. The first ${L} km ${L===1?'is':'are'} in the first charge. Find how far is left.`,
    steps:[[`Find the distance beyond the first ${L} km.`,`${Dtxt} − ${L} = ${((D10-L*10)/10).toFixed(1)} km`],[`Part of a kilometre counts as a whole one, so count ${units} extra kilometres.`,`${units} × ${F(r)} = ${F(units*r)}`],...(wait?[[`Waiting: ${W} minutes has ${blocks} blocks of 2 minutes or less.`,`${blocks} × ${F(wr)} = ${F(blocks*wr)}`] as [string,string]]:[]),['Add all the charges.',`${F(first)} + ${F(units*r)}${wait?` + ${F(blocks*wr)}`:''} = ${F(total)}`]],
    slips:[{value:(first+k*r+(wait?blocks*wr:0))/100,slip:'the part of a kilometre was left out',say:'A part of a kilometre is charged as a whole kilometre. Count one more.'},{value:(first+units*r+(wait?Math.floor(W/2)*wr:0))/100,slip:'the part of a waiting block was left out',say:'A part of a 2-minute block is charged as a whole block.'},{value:(units*r)/100,slip:'the first charge was left out',say:'Add the charge for the first part as well.'}].filter(x=>wait||x.slip!=='the part of a waiting block was left out')});
  }},
 {id:'p4-scale-whole-purchase',family:'read:p4-048',from:[39187,42768],title:'The cost of a bigger or smaller purchase of the same mix',objective:'See that every number in the new purchase is the same multiple or fraction of the old one, and scale the total cost.',skillIds:MD,
  make:m=>{
   const v=m.variant(2),[i1,i2]=m.r.pick([['file','marker'],['plate','bowl'],['pen','ruler'],['mug','spoon'],['cup','notebook']]);
   const pl=(s:string)=>s+'s';
   if(!v){const k=m.r.int(2,6),a1=m.r.int(2,9),b1=m.r.int(2,9),T=m.r.int(10,90);
    return m.ask({ask:`What is the cost of ${a1*k} ${pl(i1)} and ${b1*k} ${pl(i2)}?`,answer:T*k,unit:'dollars',context:[`The cost of ${a1} identical ${pl(i1)} and ${b1} identical ${pl(i2)} is $${T}.`],
     clue:'You do not need the price of one. Compare the new numbers with the old numbers.',start:`${a1} ${pl(i1)} become ${a1*k}. ${b1} ${pl(i2)} become ${b1*k}. How many times as many is that?`,
     steps:[[`Find how many times as many ${pl(i1)} there are.`,`${a1*k} ÷ ${a1} = ${k}`],[`Check the ${pl(i2)}.`,`${b1*k} ÷ ${b1} = ${k}`],['Both are the same multiple, so the cost is multiplied by it.',`$${T} × ${k} = $${T*k}`]],
     slips:[{value:T+k,slip:'the number of times was added',say:`The new purchase is ${k} times as much. Multiply the cost.`}]});}
   const q=m.r.pick([2,3,4,5]),a2=m.r.int(2,6),b2=m.r.int(2,6),T=q*m.r.int(6,30);
   return m.ask({ask:`What is the cost of ${a2} ${pl(i1)} and ${b2} ${pl(i2)}?`,answer:T/q,unit:'dollars',context:[`The cost of ${a2*q} identical ${pl(i1)} and ${b2*q} identical ${pl(i2)} is $${T}.`],
    clue:'You do not need the price of one. Compare the new numbers with the old numbers.',start:`${a2*q} ${pl(i1)} become ${a2}. ${b2*q} ${pl(i2)} become ${b2}. What fraction is that?`,
    steps:[[`Find how many times fewer ${pl(i1)} there are.`,`${a2*q} ÷ ${a2} = ${q}`],[`Check the ${pl(i2)}.`,`${b2*q} ÷ ${b2} = ${q}`],['Both are the same part of the old purchase, so divide the cost by it.',`$${T} ÷ ${q} = $${T/q}`]],
    slips:[{value:T-q,slip:'the number of times was taken away',say:`The new purchase is 1/${q} of the old one. Divide the cost.`}]});
  }},
 {id:'p4-find-equal-change-from-times',family:'read:p4-049',from:[42141,46361],title:'Find the same amount added to or taken from both',objective:'Use the difference that stays the same, and the units in the end, to find the amount each one gained or lost.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),k=m.r.int(2,5),kt=k===2?'twice':`${k} times`;
   if(v===1){
    const b=m.r.int(60,400),x=m.r.int(10,Math.floor(b/2)),u=b-x,a=k*u+x;
    return m.ask({ask:`How much money did each of them give away?`,answer:x,unit:'dollars',context:[`At first, ${A} had $${a} and ${B} had $${b}.`,`Each of them gave away the same amount of money. Then ${A} had ${kt} as much money as ${B}.`],
     clue:'Both lose the same amount, so the difference between them does not change.',start:`The difference at first is $${a} − $${b} = $${a-b}. In the end, ${B} has 1 unit and ${A} has ${k} units.`,
     steps:[['Find the difference. It stays the same.',`$${a} − $${b} = $${a-b}`],[`In the end the difference is ${k-1} unit${k>2?'s':''}.`,`${k} units − 1 unit = ${k-1} unit${k>2?'s':''}`],[`Find 1 unit. This is what ${B} has in the end.`,`$${a-b} ÷ ${k-1} = $${u}`],[`${B} had $${b} at first. Find what was given away.`,`$${b} − $${u} = $${x}`]],
     slips:[{value:u,slip:'the amount left was given',say:`$${u} is what ${B} has left. Find how much ${B} gave away.`},{value:a-b,slip:'the difference was given',say:'The difference stays the same. It is not the amount given away.'}]});
   }
   const b=m.r.int(v?5:8,v?30:80),x=m.r.int(v?6:10,v?40:120),u=b+x,a=(k-1)*u+b,money=v!==2,[it]=m.r.pick([['stickers'],['marbles'],['cards']]);
   return m.ask({ask:money?'How much allowance did each of them receive?':`How many ${it} did each of them buy?`,answer:x,unit:money?'dollars':it,context:money?[`At first, ${A} had $${a} and ${B} had $${b}.`,`Each of them was given the same amount of allowance. Then ${A} had ${kt} as much money as ${B}.`]:[`At first, ${A} had ${a} ${it} and ${B} had ${b} ${it}.`,`Each of them bought the same number of ${it}. Then ${A} had ${kt} as many ${it} as ${B}.`],
    clue:'Both gain the same amount, so the difference between them does not change.',start:`The difference at first is ${money?'$':''}${a} − ${money?'$':''}${b} = ${money?'$':''}${a-b}. In the end, ${B} has 1 unit and ${A} has ${k} units.`,
    steps:[['Find the difference. It stays the same.',`${a} − ${b} = ${a-b}`],[`In the end the difference is ${k-1} unit${k>2?'s':''}.`,`${k} units − 1 unit = ${k-1} unit${k>2?'s':''}`],[`Find 1 unit. This is what ${B} has in the end.`,`${a-b} ÷ ${k-1} = ${u}`],[`Find what was added to ${B}'s amount of ${b}.`,`${u} − ${b} = ${x}`]],
    slips:[{value:u,slip:'the final amount was given',say:`${u} is what ${B} has in the end. Take away what ${B} had at first.`},{value:a-b,slip:'the difference was given',say:'The difference stays the same. It is not the amount added.'}]});
  }},
 {id:'p4-family-package-extra-members',family:'read:p4-068',from:[48666,34720],title:'A package for a set group, then rates for extra people',objective:'Use the package price for the group it covers, then price each extra person at the extra rate, checking which day the package is sold.',skillIds:DEC,
  make:m=>{
   const v=m.variant(3),[a]=two(m.r),aw=m.r.int(200,290)*10,ae=aw+m.r.int(20,40)*10,cw=Math.round(aw/20)*10,ce=cw+m.r.int(10,20)*10,pk=2*ae+2*ce-m.r.int(40,100)*10,ea=ae-m.r.int(10,30)*10,ec=ce-m.r.int(5,10)*10;
   const pic=table('Entrance fees to a water park',['Ticket','Weekdays','Weekends'],[['Adult',F(aw),F(ae)],['Child',F(cw),F(ce)],['Family package (2 adults and 2 children)','Not sold',F(pk)],['Each additional adult','Not sold',F(ea)],['Each additional child','Not sold',F(ec)]]);
   if(v===1){
    const j=m.r.int(1,5),ch=2+j,paid=pk+j*ec,day=m.r.pick(['Saturday','Sunday']);
    return m.ask({ask:'How many children were in the group?',answer:ch,unit:'children',context:[`A group of 2 adults and some children visited the water park on a ${day}.`,`They used the Family package and paid ${F(paid)} in all.`],picture:pic,
     clue:'The package covers 2 children. Every other child is charged at the additional child price.',start:`Take the package price away from ${F(paid)} to find what was paid for the additional children.`,
     steps:[['Find the money paid for additional children.',`${F(paid)} − ${F(pk)} = ${F(j*ec)}`],['Find how many additional children there were.',`${F(j*ec)} ÷ ${F(ec)} = ${j}`],['Add the 2 children in the package.',`${j} + 2 = ${ch}`]],
     slips:[{value:j,slip:'the 2 children in the package were not counted',say:'The package already has 2 children in it. Add them.'}]});
   }
   if(v===2){
    const ad=m.r.int(2,4),ch=m.r.int(1,4),day=m.r.pick(['Monday','Wednesday','Thursday','Friday']),tot=ad*aw+ch*cw;
    return m.ask({ask:`How much did ${a} pay in all?`,answer:tot/100,unit:'dollars',context:[`${a} bought tickets for ${ad} adults and ${ch} ${ch===1?'child':'children'} at the water park on a ${day}.`],picture:pic,
     clue:'Look at which day it is. The package is sold only on weekends.',start:`${day} is a weekday. Use the Weekdays column.`,
     steps:[['Find the cost of the adults.',`${ad} × ${F(aw)} = ${F(ad*aw)}`],['Find the cost of the children.',`${ch} × ${F(cw)} = ${F(ch*cw)}`],['Add.',`${F(ad*aw)} + ${F(ch*cw)} = ${F(tot)}`]],
     slips:[{value:(ad*ae+ch*ce)/100,slip:'the Weekends column was used',say:`${day} is a weekday. Use the Weekdays column.`}]});
   }
   const ad=m.r.int(2,4),ch=m.r.int(2,4),[A1,ch2]=ad===2&&ch===2?[3,2]:[ad,ch],day=m.r.pick(['Saturday','Sunday']),tot=pk+(A1-2)*ea+(ch2-2)*ec;
   return m.ask({ask:`How much did ${a} pay in all?`,answer:tot/100,unit:'dollars',context:[`${a} bought tickets for ${A1} adults and ${ch2} children at the water park on a ${day}.`,'The group used the Family package and paid the additional prices for the others.'],picture:pic,
    clue:'The package covers 2 adults and 2 children. Charge the extra people at the additional prices.',start:`Find how many adults and how many children are more than the package covers.`,
    steps:[['Start with the package price.',F(pk)],...(A1>2?[[`Additional adults: ${A1} − 2 = ${A1-2}.`,`${A1-2} × ${F(ea)} = ${F((A1-2)*ea)}`] as [string,string]]:[]),...(ch2>2?[[`Additional children: ${ch2} − 2 = ${ch2-2}.`,`${ch2-2} × ${F(ec)} = ${F((ch2-2)*ec)}`] as [string,string]]:[]),['Add them all.',`Total = ${F(tot)}`]],
    slips:[{value:(A1*ae+ch2*ce)/100,slip:'the package was not used',say:'The group used the Family package. It covers 2 adults and 2 children.'},{value:(pk+A1*ea+ch2*ec)/100,slip:'the people in the package were charged again',say:'The package covers 2 adults and 2 children. Only charge the others.'}]});
  }},
 {id:'p4-number-thrown-away',family:'read:p4-069',from:[54582,106372],title:'How many were thrown away, from cost and money collected',objective:'Divide to find how many were bought and how many were sold, then take away to find how many were thrown away.',skillIds:MD,
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),pl=m.r.pick(['T-shirts','mugs','caps','notebooks','water bottles']),unit=pl[0]==='T'?'T-shirts':pl,bad=m.r.int(4,20),n=m.r.int(40,150);
   const c=v?m.r.int(4,9)*10:m.r.int(3,9),s=v?c+m.r.int(1,3)*10:c+m.r.int(1,4),C=n*c,R=(n-bad)*s,Q=(x:number)=>v?F(x):`$${x}`;
   return m.ask({ask:`How many ${pl} were thrown away?`,answer:bad,unit,context:[`${a} bought some ${pl} at ${Q(c)} each. They cost ${Q(C)} in all.`,`Some of the ${pl} were damaged and thrown away. ${a} sold the rest at ${Q(s)} each and collected ${Q(R)}.`],
    clue:'Find how many were bought and how many were sold. The difference is the number thrown away.',start:`Divide ${Q(C)} by ${Q(c)} to find how many were bought.`,
    steps:[['Find how many were bought.',`${Q(C)} ÷ ${Q(c)} = ${n}`],['Find how many were sold.',`${Q(R)} ÷ ${Q(s)} = ${n-bad}`],['Take away to find how many were thrown away.',`${n} − ${n-bad} = ${bad}`]],
    slips:[{value:n-bad,slip:'the number sold was given',say:`That is how many were sold. Take it away from the number bought, ${n}.`},{value:n,slip:'the number bought was given',say:'That is how many were bought. Take away how many were sold.'}]});
  }},
 {id:'p4-most-with-set-offer',family:'read:p4-070',from:[113851],title:'The most items for a budget with a set offer',objective:'Buy as many cheaper sets as the money allows, then use the money left on single items to find the most items.',skillIds:MD,
  make:m=>{
   const [a]=two(m.r),pl=m.r.pick(['pencils','erasers','stickers','ribbons','badges']);
   const {p,g,q,B}=m.until(()=>{const p=m.r.int(4,9)*10,g=m.r.pick([3,4,5,6]),q=m.r.int((g-1)*p/10+1,g*p/10-1)*10,sets=m.r.int(2,6),B=sets*q+m.r.int(1,9)*p+m.r.int(0,p/10-1)*10;return {p,g,q,B};},z=>z.q<z.g*z.p&&z.q>(z.g-1)*z.p&&z.B%10===0&&z.B<=6000);
   const sets=Math.floor(B/q),left=B-sets*q,singles=Math.floor(left/p),ans=sets*g+singles;
   return m.ask({ask:`What is the greatest number of ${pl} that ${a} can buy with ${P(B)}?`,answer:ans,unit:pl,context:[`A shop sells ${pl} at ${F(p)} each, or ${g} ${pl} for ${F(q)}.`],
    clue:'A set costs less for each item. Buy as many sets as you can, then use the money left on single items.',start:`Divide ${P(B)} by the price of one set, ${F(q)}, to find how many sets can be bought.`,
    steps:[['Find how many sets can be bought, and the money left.',`${F(B)} ÷ ${F(q)} = ${sets} sets, with ${F(left)} left`],[`Find the items in the sets.`,`${sets} × ${g} = ${sets*g}`],[`Buy single ${pl} with the money left.`,`${F(left)} ÷ ${F(p)} = ${singles}`],['Add.',`${sets*g} + ${singles} = ${ans}`]],
    slips:[{value:sets*g,slip:'the money left was not used',say:`There is ${F(left)} left. Buy single ${pl} with it.`},{value:Math.floor(B/p),slip:'only single items were bought',say:'A set costs less for each item. Buy sets first.'}]});
  }},
 {id:'p4-choose-items-exact-amount',family:'read:p4-071',from:[41022,114978],title:'Choose items from a price list that make an exact amount',objective:'Try combinations of the items, or find the items to put back, so that the total is exactly the amount of money.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),names=m.r.shuffle(['Jellybeans','Ice cream','Plain nuts','Popcorn','Chocolate bar','Cheese puffs','Raisins','Crackers','Fruit gums','Juice box']).slice(0,6);
   const size=v?2:3,combos:number[][]=[];
   const gen=(start:number,cur:number[])=>{if(cur.length===size){combos.push(cur);return;}for(let i=start;i<6;i++)gen(i+1,[...cur,i]);};gen(0,[]);
   const {prices,sums,uniq}=m.until(()=>{const prices=names.map(()=>m.r.int(16,130)*5),sums=combos.map(c=>c.reduce((t,i)=>t+prices[i],0)),uniq=combos.filter((_,i)=>sums.filter(s=>s===sums[i]).length===1);return {prices,sums,uniq};},z=>new Set(z.prices).size===6&&z.uniq.length>=1);
   const pick=m.r.pick(uniq),T=pick.reduce((t,i)=>t+prices[i],0),others=m.r.shuffle(combos.filter(c=>c.join()!==pick.join())).slice(0,3);
   const text=(c:number[])=>c.length===3?`${names[c[0]]}, ${names[c[1]]} and ${names[c[2]]}`:`${names[c[0]]} and ${names[c[1]]}`;
   const pic=table('Price list',['Item','Price'],names.map((n,i)=>[n,F(prices[i])]));
   void sums;
   if(!v)return m.choose({ask:`Which 3 items did ${a} buy?`,answer:text(pick),context:[`${a} spent exactly ${F(T)} on 3 different items from the price list.`],picture:pic,
    clue:'Add the prices of three items at a time. Look for the total that is exactly the amount spent.',start:`Try the three cheapest items first, then change one item at a time.`,
    steps:[['Try the sets of three items in the answer choices. Add the prices.',`${pick.map(i=>F(prices[i])).join(' + ')} = ${F(T)}`],['This is exactly the amount spent, so these are the items.',text(pick)]],
    slips:[{value:text(others[0]),slip:'the total of these items was not checked',say:`Add the prices of ${text(others[0])}. Is the total ${F(T)}?`}]},others.map(text));
   const total=prices.reduce((t,x)=>t+x,0),money=total-T;
   return m.choose({ask:`Which 2 items did ${a} put back?`,answer:text(pick),context:[`${a} took one of each item from the price list. ${a} had ${F(money)}, which was not enough.`,`${a} put 2 items back and then had exactly the right amount of money.`],picture:pic,
    clue:'Find the total of all the items. The two items put back must make up the extra money needed.',start:`Add all the prices, then take away ${F(money)} to find the extra amount.`,
    steps:[['Find the total price of all the items.',`${names.map((_,i)=>F(prices[i])).join(' + ')} = ${F(total)}`],['Find the extra money needed.',`${F(total)} − ${F(money)} = ${F(T)}`],['Find the two prices that add up to it.',`${pick.map(i=>F(prices[i])).join(' + ')} = ${F(T)}`]],
    slips:[{value:text(others[0]),slip:'the total of these items was not checked',say:`Add the prices of ${text(others[0])}. Do they make ${F(T)}?`}]},others.map(text));
  }},
 {id:'p4-free-child-for-adults',family:'read:p4-100',from:[57716],title:'One child free for every group of paying adults',objective:'Count the complete groups of adults to find the free children, then charge the rest.',skillIds:DEC,
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),adult=m.r.int(60,90)*50,child=m.r.int(24,40)*50,g=m.r.pick([2,3]);
   const {A,C}=m.until(()=>({A:m.r.int(5,12),C:m.r.int(2,7)}),z=>{const f=Math.floor(z.A/g);return v?f>=z.C:f>=1&&f<z.C;});
   const free=Math.min(Math.floor(A/g),C),pay=C-free,total=A*adult+pay*child;
   return m.ask({ask:`How much does ${a} have to pay in all?`,answer:total/100,unit:'dollars',context:[`A restaurant sells a buffet dinner. An adult pays ${F(adult)}. A child pays ${F(child)}.`,`For every ${g} adults, 1 child eats for free.`,`${a} pays for the dinner of ${A} adults and ${C} children.`],
    clue:'Find how many children eat for free. Then charge the other children and all the adults.',start:`Find how many complete groups of ${g} there are in ${A} adults.`,
    steps:[['Find the free children.',v?`${A} ÷ ${g} = ${Math.floor(A/g)} complete groups, but there are only ${C} children, so ${C} are free`:`${A} ÷ ${g} = ${free} complete groups, so ${free} children are free`],...(pay>0?[[`Find how many children pay.`,`${C} − ${free} = ${pay}`] as [string,string],[`Find the cost of the children who pay.`,`${pay} × ${F(child)} = ${F(pay*child)}`] as [string,string]]:[]),['Find the cost of the adults.',`${A} × ${F(adult)} = ${F(A*adult)}`],['Add.',`Total = ${F(total)}`]],
    slips:[{value:(A*adult+C*child)/100,slip:'no child was free',say:`For every ${g} adults, 1 child eats free. Count the groups.`},{value:(A*adult+Math.max(0,C-Math.ceil(A/g))*child)/100,slip:'an incomplete group of adults was counted',say:`Only a complete group of ${g} adults gets a free child.`}]});
  }},
 {id:'p4-days-until-savings-equal',family:'read:p4-101',from:[3764],title:'When two savings will be the same',objective:'Divide the gap between the two amounts by how much more the person behind saves each time.',skillIds:MD,
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),per=v?'week':'day',days=m.r.int(4,16),dif=m.r.int(2,9),q=m.r.int(8,25),p=q+dif,gap=days*dif,x=m.r.int(60,150)*10,y=x+gap;
   const swap=m.r.int(0,1)===1,[n1,n2]=swap?[B,A]:[A,B],[x1,x2,p1,p2]=swap?[y,x,q,p]:[x,y,p,q];
   return m.ask({ask:`After how many ${per}s will ${n1} and ${n2} have the same amount of money?`,answer:days,unit:`${per}s`,context:[`${n1} has $${x1} and ${n2} has $${x2} in savings.`,`Each ${per}, ${n1} saves $${p1} and ${n2} saves $${p2}.`],
    clue:`The one with less money saves more each ${per}, so the gap closes by the same amount each ${per}.`,start:`Find the gap now, and how much it closes each ${per}.`,
    steps:[['Find the gap at first.',`$${y} − $${x} = $${gap}`],[`Find how much the gap closes each ${per}.`,`$${p} − $${q} = $${dif}`],[`Divide to find the number of ${per}s.`,`${gap} ÷ ${dif} = ${days}`]],
    slips:[{value:gap,slip:'the gap was given',say:`$${gap} is the gap. Find how many ${per}s it takes to close.`},{value:dif,slip:'the difference in saving was given',say:`$${dif} is how much the gap closes in one ${per}.`}]});
  }},
 {id:'p4-days-savings-equal-and-ahead',family:'read:p4-108',from:[115863],title:'When savings are equal, and when one is ahead by an amount',objective:'Use the gap and how much it changes each day to find when the savings are equal and when one is ahead by a given amount.',skillIds:MD,
  make:m=>{
   const [A,B]=two(m.r),d1=m.r.int(3,12),d2=d1+m.r.int(2,10),dif=m.r.int(2,6),q=m.r.int(3,9),p=q+dif,gap=d1*dif,x=m.r.int(20,90),y=x+gap,lead=(d2-d1)*dif,swap=m.r.int(0,1)===1;
   const [n1,n2,x1,x2,p1,p2]=swap?[B,A,y,x,q,p]:[A,B,x,y,p,q];
   void p1;
   return m.pair({ask:`(a) After how many days will ${n1} and ${n2} have the same amount? (b) After how many days will ${swap?n2:n1} have $${lead} more than ${swap?n1:n2}?`,context:[`${n1} has $${x1} and ${n2} has $${x2} in a bank account.`,`Every day, ${n1} deposits $${p1} and ${n2} deposits $${p2}.`],
    clue:'The one who deposits more each day catches up by the same amount every day.',start:`The gap at first is $${gap}. Each day it closes by $${p} − $${q} = $${dif}.`,
    steps:[['Find the gap at first.',`$${y} − $${x} = $${gap}`],['Find how much the gap closes each day.',`$${p} − $${q} = $${dif}`],['(a) Divide the gap by this amount.',`${gap} ÷ ${dif} = ${d1}`],[`(b) To get $${lead} ahead, the gap must close and then grow by $${lead}.`,`$${gap} + $${lead} = $${gap+lead}`],['Divide by the amount gained each day.',`${gap+lead} ÷ ${dif} = ${d2}`]]},[d1,d2],['(a) Number of days','(b) Number of days']);
  }},
 {id:'p4-fixed-coin-count-value',family:'read:p4-102',from:[113541],title:'The least or greatest value of a number of coins',objective:'Take one coin of each kind, then fill the rest with the smallest or the largest coin to find the least or greatest value.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),kinds=m.r.pick([[5,10,20],[10,20,50],[5,10,20,50],[5,20,50]]),n=kinds.length+m.r.int(2,5),rest=n-kinds.length,base=kinds.reduce((t,x)=>t+x,0),pick=v?kinds[kinds.length-1]:kinds[0],ans=base+rest*pick;
   const list=kinds.map(x=>`${x}-cent`),txt=list.length===3?`${list[0]}, ${list[1]} and ${list[2]}`:`${list[0]}, ${list[1]}, ${list[2]} and ${list[3]}`;
   return m.ask({ask:v?'What is the greatest possible total value of the coins?':'What is the least possible total value of the coins?',answer:ans/100,unit:'dollars',context:[`${a} has many ${txt} coins in a purse.`,`${a} took out ${n} coins. There was at least one coin of each kind.`],
    clue:`Take one of each kind first. Then fill the rest with the ${v?'largest':'smallest'} coin.`,start:`One of each kind is worth ${kinds.join(' + ')} = ${base} cents. How many coins are still to choose?`,
    steps:[['Find the value of one coin of each kind.',`${kinds.join(' + ')} = ${base} cents`],['Find how many more coins are to be chosen.',`${n} − ${kinds.length} = ${rest}`],[`Make them all ${pick}-cent coins.`,`${rest} × ${pick} = ${rest*pick} cents`],['Add.',`${base} + ${rest*pick} = ${ans} cents = ${F(ans)}`]],
    slips:[{value:n*pick/100,slip:'one of each kind was not taken first',say:'There must be at least one coin of each kind. Take one of each first.'},{value:base/100,slip:'the extra coins were left out',say:`That is only one of each kind. Add the other ${rest} coins.`}]});
  }},
 {id:'p4-which-two-items-paid',family:'read:p4-103',from:[52505],title:'Which two items match the money paid',objective:'Work out the amount spent from the notes, coins and change, then find the two prices that add up to it.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const [a]=two(m.r),names=m.r.shuffle(['Crayons','Pencil case','Textbook','T-shirt','Water bottle','Calculator','Lunch box']).slice(0,5);
   const pairs:number[][]=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
   const {prices,pick,k,j,S2}=m.until(()=>{const prices=names.map(()=>m.r.int(120,260)*5),sums=pairs.map(p=>prices[p[0]]+prices[p[1]]),uniq=pairs.filter((_,i)=>sums.filter(s=>s===sums[i]).length===1),pick=m.r.pick(uniq),S2=prices[pick[0]]+prices[pick[1]];let hit:number[]|null=null;for(let k=1;k<=6&&!hit;k++)for(let j=1;j<=5&&!hit;j++){const paid=500*k+50*j;if(paid-S2>=5&&paid-S2<=95)hit=[k,j];}return {prices,pick,k:hit?hit[0]:0,j:hit?hit[1]:0,S2};},z=>z.k>0&&new Set(z.prices).size===5);
   const paid=500*k+50*j,change=paid-S2,text=(p:number[])=>`${names[p[0]]} and ${names[p[1]]}`,others=m.r.shuffle(pairs.filter(p=>p.join()!==pick.join())).slice(0,3);
   return m.choose({ask:`Which two items did ${a} buy?`,answer:text(pick),context:[`${a} bought two different items from a shop.`,`${a} paid with ${k} five-dollar ${k===1?'note':'notes'} and ${j} fifty-cent ${j===1?'coin':'coins'}. The change was ${F(change)}.`],picture:table('Prices',['Item','Price'],names.map((n,i)=>[n,F(prices[i])])),
    clue:'Find how much was spent. Then find two prices that add up to it.',start:`Find the money paid in all. Then take away the change.`,
    steps:[['Find the money paid.',`${k} × $5 + ${j} × $0.50 = ${F(paid)}`],['Take away the change to find the amount spent.',`${F(paid)} − ${F(change)} = ${F(S2)}`],['Find the two prices that add up to it.',`${F(prices[pick[0]])} + ${F(prices[pick[1]])} = ${F(S2)}`]],
    slips:[{value:text(others[0]),slip:'the total of these two items was not checked',say:`Add the prices of ${text(others[0])}. Is the total ${F(S2)}?`}]},others.map(text));
  }},
 {id:'p4-bundles-equal-numbers',family:'read:p4-105',from:[59136],title:'Equal numbers of two items sold in bundles of different sizes',objective:'Find the smallest equal number that fits both bundle sizes, price that block, and scale to the money paid.',skillIds:MD,
  make:m=>{
   const [a,b]=two(m.r),[n1,n2]=m.r.pick([['Pencil','Eraser'],['Notebook','Folder'],['Sticker','Badge']]),[c1,c2]=m.r.pick([[2,3],[3,4],[2,5],[3,5]]),L=lcm(c1,c2),pa=m.r.int(4,12)*50,pb=m.r.int(4,12)*55,block=L/c1*pa+L/c2*pb,k1=m.r.int(1,2),mm=L*k1,j=m.r.int(2,6),T=j*block,cost=mm/c1*pa+mm/c2*pb,tot=2*j*L,pl=(s:string)=>s.toLowerCase()+'s';
   return m.pair({ask:`(a) ${a} bought ${mm} ${pl(n1)} and ${mm} ${pl(n2)}. How much did ${a} pay in all? (b) ${b} bought the same number of ${pl(n1)} and ${pl(n2)} and paid ${F(T)} in all. How many ${pl(n1)} and ${pl(n2)} did ${b} buy altogether?`,picture:table('Special offers',['Item','Offer'],[[n1,`${c1} for ${F(pa)}`],[n2,`${c2} for ${F(pb)}`]]),
    clue:'Buy whole bundles only. Find the smallest equal number that both bundle sizes fit into.',start:`${c1} and ${c2} both go into ${L}. Find the cost of ${L} of each.`,
    steps:[[`(a) Find the cost of ${mm} ${pl(n1)}.`,`${mm/c1} × ${F(pa)} = ${F(mm/c1*pa)}`],[`Find the cost of ${mm} ${pl(n2)}.`,`${mm/c2} × ${F(pb)} = ${F(mm/c2*pb)}`],['Add.',`${F(mm/c1*pa)} + ${F(mm/c2*pb)} = ${F(cost)}`],[`(b) The smallest equal number is ${L}. Find the cost of ${L} of each.`,`${F(L/c1*pa)} + ${F(L/c2*pb)} = ${F(block)}`],['Find how many such blocks were bought.',`${F(T)} ÷ ${F(block)} = ${j}`],['Find the number of items bought altogether.',`${j} × ${L} × 2 = ${tot}`]]},
    [S(cost),tot],['(a) Amount paid ($)','(b) Number of items'],true);
  }},
 {id:'p4-pack-price-bound-compare',family:'read:p4-106',from:[48952],title:'Compare a pack price with other items from a limit on the total',objective:'Price the known packs, subtract from the limit on spending, and use the bound to compare prices.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),[i1,i2]=m.r.pick([['muffins','donuts'],['buns','tarts'],['cookies','cupcakes'],['pears','plums']]),n=m.r.int(3,7),P1=m.r.int(60,90)*5;
   const lo=n*P1,U=m.until(()=>m.r.int(Math.ceil(lo/100)+1,Math.ceil((lo+3*P1)/100)),u=>{const left=u*100-lo;return v?(left>0&&left<P1):(left>=P1&&left<2*P1);});
   const left=U*100-lo;
   return m.choose({ask:`Was a pack of 2 ${i1} cheaper or more expensive than the total cost of the 2 ${i2}?`,answer:v?'more expensive':'cheaper',context:[`${a} bought ${2*n} ${i1} and 2 ${i2} from a shop.`,`The ${i1} were sold in packs of 2 for ${F(P1)}.`,`${a} paid ${v?'less':'more'} than $${U} in all.`],
    clue:'Find the cost of all the packs. Then see what is left of the total for the other items.',start:`There are ${n} packs of 2 in ${2*n} ${i1}. Find their cost.`,
    steps:[[`Find the number of packs.`,`${2*n} ÷ 2 = ${n}`],[`Find the cost of the packs.`,`${n} × ${F(P1)} = ${F(lo)}`],[`${v?'The 2 '+i2+' cost less than':'The 2 '+i2+' cost more than'} the rest of the money.`,`$${U} − ${F(lo)} = ${F(left)}`],[`Compare ${F(left)} with the price of a pack, ${F(P1)}.`,v?`${F(left)} is less than ${F(P1)}, so the pack costs more`:`${F(left)} is more than ${F(P1)}, so the pack costs less`]],
    slips:[{value:v?'cheaper':'more expensive',slip:'the bound was compared the wrong way',say:v?`The 2 ${i2} cost less than ${F(left)}, which is less than a pack.`:`The 2 ${i2} cost more than ${F(left)}, which is more than a pack.`}]},[v?'cheaper':'more expensive']);
  }},
 {id:'p4-same-spend-two-prices',family:'read:p4-107',from:[22848],title:'The same money spent at two prices, with more items bought',objective:'Use the ratio of the prices to find how many were bought when the same amount is spent at two shops.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),[p,q]=m.r.pick([[3,4],[2,3],[3,5],[4,5],[5,6],[2,5]]),g=m.r.int(2,9),pa=g*p,pb=g*q,kk=m.r.int(2,6),d=kk*(q-p),n=kk*p,[it,pl]=m.r.pick([['watch','watches'],['bag','bags'],['kite','kites'],['cap','caps']]);
   return m.ask({ask:v?`How much money did ${B} spend?`:`How many ${pl} did ${B} buy?`,answer:v?n*pb:n,unit:v?'dollars':pl,context:[`${B} bought some ${pl} from Shop B. ${A} spent the same amount of money at Shop A.`,`${A} bought ${d} more ${pl} than ${B}.`],picture:table(`Price of one ${it}`,['Shop','Price'],[['Shop A',`$${pa}`],['Shop B',`$${pb}`]]),
    clue:'The same money buys more at the cheaper shop. The cheaper shop sells more, in the opposite proportion to the prices.',start:`The prices are $${pa} and $${pb}. Find a whole number of dollars that goes into both exactly.`,
    steps:[[`Both prices are multiples of $${g}.`,`$${pa} = ${p} × $${g}, $${pb} = ${q} × $${g}`],[`The same money buys ${q} ${pl} at Shop A for every ${p} at Shop B.`,`Shop A : Shop B = ${q} units : ${p} units`],[`The difference is ${q-p} unit${q-p>1?'s':''}, which is ${d} ${pl}.`,`1 unit = ${d} ÷ ${q-p} = ${kk}`],[`${B} bought ${p} units at Shop B.`,`${p} × ${kk} = ${n}`],...(v?[[`Find the money spent at Shop B.`,`${n} × $${pb} = $${n*pb}`] as [string,string]]:[])],
    slips:[{value:n+d,slip:`the number ${A} bought was given`,say:`That is how many ${A} bought. Find how many ${B} bought.`},{value:d,slip:'the difference was given',say:`${d} is how many more ${A} bought. Find the number ${B} bought.`}]});
  }},
];
export default define(4,PATTERNS);
