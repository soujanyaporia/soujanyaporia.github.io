import {define,type Maker,type Pattern} from './define';
import {figure,rect,polar,table,type FigureItem,type Pt} from './figure';
import {NAMES,two,fraction,type Slip} from '../core/kit';

/** Primary 3: fixed rates, gaps and totals that change, ages, repeating times, turns of the minute hand, fractions and right angles. */
const AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04',TIME='P3.S.TIME.02',ANGLE='P3.S.ANGLE.01',FRAC3='P3.S.FRAC.03',FRAC1='P2.S.FRAC.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const simple={requireSimplified:true};
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
const times=(k:number,word='times as many')=>k===2?'twice as many':`${k} ${word}`;
const timesMuch=(k:number)=>k===2?'twice as much':`${k} times as much`;
const ORD=['first','second','third','fourth','fifth','sixth'];
const cap=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1);
const unitText=(k:number,gap:number)=>k===2?`1 unit = ${gap}`:`${k-1} units = ${gap}, so 1 unit = ${gap} ÷ ${k-1} = ${gap/(k-1)}`;
const name=(m:Maker)=>m.r.pick(NAMES);

const PATTERNS:Pattern[]=[
 {id:'p3-matched-rate',family:'read:p3-009',from:[82156,82942],title:'Matched quantities at a fixed rate',objective:'Use the amount that goes with one set to fill in a table, find a total with a bonus for every set, or find a time.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(4);
   if(v===0){
    const [A,B]=m.r.pick([['eggs','cakes'],['cups of flour','muffins'],['stickers','posters'],['beads','bracelets'],['metres of cloth','curtains']]);
    const a=m.r.int(2,6),b=m.r.pick([3,4,5,6,8,9].filter(x=>x!==a)),[j,k]=m.until(()=>[m.r.int(2,6),m.r.int(2,8)],([j,k])=>j!==k);
    return m.pair({ask:`(a) How many ${A} are needed in Batch 1? (b) How many ${B} are made in Batch 2?`,context:[`Every ${b} ${B} need ${a} ${A}.`,'The same rate is used for every batch.'],
     picture:table(`${cap(A)} and ${B} in each batch`,['','Rule','Batch 1','Batch 2'],[[cap(A),a,'(a)',a*j],[cap(B),b,b*k,'(b)']]),
     clue:`Both amounts in a batch are multiplied by the same number as in the rule.`,start:`Batch 1 has ${b*k} ${B}. The rule has ${b} ${B}. How many times as many is that?`,
     steps:[[`(a) Find how many times the rule is repeated in Batch 1.`,`${b*k} ÷ ${b} = ${k}`],[`Each time needs ${a} ${A}.`,`${a} × ${k} = ${a*k}`],[`(b) Find how many times the rule is repeated in Batch 2.`,`${a*j} ÷ ${a} = ${j}`],[`Each time makes ${b} ${B}.`,`${b} × ${j} = ${b*j}`]]},[a*k,b*j],[`(a) ${cap(A)}`,`(b) ${cap(B)}`]);
   }
   if(v===1||v===2){
    const [n,par]=[name(m),m.r.pick(['Mum','Dad','Grandma','Uncle Tan'])],x=m.r.pick([2,3,4,5,10]),y=m.r.pick([1,2,3,4,5,6,8].filter(t=>t!==x)),k=m.r.int(3,10);
    const rule=`For every $${x} that ${n} saves from pocket money, ${par} gives $${y} to add to the savings.`;
    if(v===1)return m.ask({ask:`How much will ${n}'s savings be in all?`,answer:k*(x+y),unit:'dollars',context:[rule,`${n} saves $${k*x} from pocket money.`],
     clue:`Find how many times $${x} fits into the pocket money. Each time, ${par} adds money.`,start:`Divide $${k*x} by $${x}.`,
     steps:[[`Find how many sets of $${x} ${n} saved.`,`${k*x} ÷ ${x} = ${k}`],[`${par} gives $${y} for each set.`,`${k} × ${y} = ${k*y}`],[`Add the pocket money and the gift.`,`${k*x} + ${k*y} = ${k*(x+y)}`]],
     slips:[s(k*y,'only the money from '+par+' was given',`That is only what ${par} gave. Add ${n}'s own savings too.`),s(k*x,'the pocket money was given',`That is only ${n}'s pocket money. ${par} adds money too.`)]});
    return m.ask({ask:`How much pocket money did ${n} save?`,answer:k*x,unit:'dollars',context:[rule,`The savings are $${k*(x+y)} in all.`],
     clue:`Each set of savings is the pocket money plus the gift. Find how many sets there are.`,start:`One set is $${x} + $${y}.`,
     steps:[[`Find the money in one set.`,`${x} + ${y} = ${x+y}`],[`Find how many sets there are.`,`${k*(x+y)} ÷ ${x+y} = ${k}`],[`Each set has $${x} of pocket money.`,`${k} × ${x} = ${k*x}`]],
     slips:[s(k*y,`the money from ${par} was given`,`That is what ${par} gave. Find the pocket money.`),s(k,'the number of sets was given',`That is the number of sets. Each set has $${x} of pocket money.`)]});
   }
   const n=name(m),[verb,items]=m.r.pick([['fold','shirts'],['pack','boxes'],['wrap','presents'],['cover','books'],['label','jars'],['decorate','cupcakes']]);
   const [per,sets,x,total]=m.until(()=>{const per=m.r.pick([2,3,4,5,6]),sets=m.r.int(3,9),x=m.r.pick([5,10,15,20,25]);return [per,sets,x,x*sets];},([,,,t])=>t>60&&t<300&&t%60!==0);
   const jobs=per*sets,h=Math.floor(total/60),mm=total%60;
   return m.pair({ask:`How long will ${n} take to ${verb} ${jobs} ${items}? Give your answer in hours and minutes.`,context:[`${n} takes ${x} minutes to ${verb} ${per} ${items}.`,`${n} works at the same rate all the time.`],
    clue:`Find how many sets of ${per} ${items} there are. Each set takes the same time.`,start:`Divide ${jobs} by ${per}.`,
    steps:[[`Find the number of sets of ${per} ${items}.`,`${jobs} ÷ ${per} = ${sets}`],[`Each set takes ${x} minutes.`,`${sets} × ${x} = ${total} minutes`],[`Change the minutes to hours and minutes.`,`${total} min = ${h} h ${mm} min`]]},[h,mm],['Hours','Minutes']);
  }},

 {id:'p3-gap-change-multiple',family:'read:p3-010',from:[7011,70627],title:'A gap that changes, then times as many',objective:'Start from the gap between two amounts, work out how a change alters the gap, then use the times-as-many statement to find the amounts.',skillIds:[AS,MUL,DIV],
  make:m=>{
   const [A,B]=two(m.r),thing=m.r.pick(['stamps','stickers','marbles','cards','beads']),v=m.variant(4),k=m.r.int(2,6),u=m.r.int(10,50);
   const ask=`(a) How many ${thing} did ${B} have in the end? (b) How many ${thing} did ${A} have in the end?`,labels:[string,string]=[`(a) ${B}`,`(b) ${A}`];
   const finish=(ctx:string[],gap:number,gapStep:[string,string],note:string,showB=u,showA=k*u)=>m.pair({ask,context:ctx,
    clue:`The gap changes when ${thing} are added, taken away or passed on. Draw bars for the end and see how many units the gap is.`,start:note,
    steps:[gapStep,[`In the end, the bigger amount is ${k} units and the smaller is 1 unit, so the gap is ${k-1} ${k-1===1?'unit':'units'}.`,unitText(k,gap)],[`(a) The smaller amount in the end is 1 unit.`,`${showB}`],[`(b) The bigger amount is ${k} units.`,`${k} × ${u} = ${showA}`]]},[showB,showA],labels);
   if(v===0){const g=m.r.int(5,Math.min(40,u-1)),D=(k-1)*u+g;
    return finish([`${A} had ${D} more ${thing} than ${B} at first.`,`${B} bought ${g} more ${thing}.`,`Then ${A} had ${times(k)} ${thing} as ${B}.`],D-g,[`${B} bought ${g} more. The gap gets smaller by ${g}.`,`${D} − ${g} = ${D-g}`],`The gap at first is ${D}. Take away the ${g} that ${B} bought.`);}
   if(v===1){const l=m.r.int(5,40),D=(k-1)*u+l;
    return finish([`${A} had ${D} more ${thing} than ${B} at first.`,`${A} gave ${l} ${thing} to a friend.`,`Then ${A} had ${times(k)} ${thing} as ${B}.`],D-l,[`${A} gave away ${l}. The gap gets smaller by ${l}.`,`${D} − ${l} = ${D-l}`],`The gap at first is ${D}. Take away the ${l} that ${A} gave away.`);}
   if(v===2){const g=m.r.int(3,Math.min(25,u-1)),D=(k-1)*u+2*g;
    return finish([`${A} had ${D} more ${thing} than ${B} at first.`,`${A} gave ${g} ${thing} to ${B}.`,`Then ${A} had ${times(k)} ${thing} as ${B}.`],D-2*g,[`${A} loses ${g} and ${B} gains ${g}, so the gap gets smaller by 2 × ${g}.`,`${D} − ${2*g} = ${D-2*g}`],`The gap at first is ${D}. ${A} loses ${g} and ${B} gains ${g}. How much smaller is the gap?`);}
   const D=m.r.int(10,40),l=D+(k-1)*u;
   return m.pair({ask:`(a) How many ${thing} did ${A} have in the end? (b) How many ${thing} did ${B} have in the end?`,context:[`${A} had ${D} more ${thing} than ${B} at first.`,`${A} gave away ${l} ${thing}.`,`Then ${B} had ${times(k)} ${thing} as ${A}.`],
    clue:`${A} gave away so many that ${B} now has more. Part of what ${A} gave away just made them equal.`,start:`${D} of the ${l} ${thing} that ${A} gave away only make the two equal.`,
    steps:[[`The first ${D} that ${A} gave away make them equal. The rest is the gap in the end.`,`${l} − ${D} = ${l-D}`],[`In the end ${B} has ${k} units and ${A} has 1 unit, so the gap is ${k-1} ${k-1===1?'unit':'units'}.`,unitText(k,l-D)],[`(a) ${A} has 1 unit in the end.`,`${u}`],[`(b) ${B} has ${k} units.`,`${k} × ${u} = ${k*u}`]]},[u,k*u],[`(a) ${A}`,`(b) ${B}`]);
  }},

 {id:'p3-age-gap-multiple',family:'read:p3-023',from:[69194,52200],title:'Age when one person is a multiple of the other',objective:'Use the age gap, which never changes, to find ages when an older person is a number of times as old as a younger one.',skillIds:[AS,MUL,DIV],
  make:m=>{
   const n=name(m),rel=m.r.pick(['father','mother']),v=m.variant(4);
   const k=m.r.int(2,5),u=m.until(()=>m.r.int(7,20),x=>(k-1)*x>=20&&(k-1)*x<=40&&k*x<=60),G=(k-1)*u,mult=k===2?'twice':`${k} times`;
   const gapStep:[string,string]=[`The gap in age never changes. When the ${rel} is ${mult} as old, the gap is ${k-1} ${k-1===1?'unit':'units'}.`,`${k-1} ${k-1===1?'unit':'units'} = ${G}`];
   const oneStep:[string,string]=[`Find 1 unit. It is ${n}'s age at that time.`,k===2?`1 unit = ${G}`:`1 unit = ${G} ÷ ${k-1} = ${u}`];
   if(v===0||v===1){
    const c=m.r.int(3,Math.min(u-2,11)),f=c+G;
    const ctx=[`${n} is ${c} years old. ${n}'s ${rel} is ${f} years old.`,`Some years later, ${n}'s ${rel} will be ${mult} as old as ${n}.`];
    if(v===0)return m.ask({ask:`How old will ${n} be then?`,answer:u,unit:'years',context:ctx,
     clue:`The gap between their ages stays the same. Use it to find ${n}'s age when the ${rel} is ${mult} as old.`,start:`Find the gap: ${f} − ${c}.`,
     steps:[[`Find the gap in their ages.`,`${f} − ${c} = ${G}`],gapStep,oneStep],
     slips:[s(k*u,`the ${rel}'s age then was given`,`That is the ${rel}'s age then. The question asks for ${n}'s age.`),s(G,'the gap was given',`The gap is ${k-1} ${k-1===1?'unit':'units'}. Find 1 unit.`)]});
    return m.ask({ask:`In how many years' time will that be?`,answer:u-c,unit:'years',context:ctx,
     clue:`Find ${n}'s age when the ${rel} is ${mult} as old, then count the years from now.`,start:`Find the gap: ${f} − ${c}.`,
     steps:[[`Find the gap in their ages.`,`${f} − ${c} = ${G}`],gapStep,oneStep,[`Count the years from now to then.`,`${u} − ${c} = ${u-c}`]],
     slips:[s(u,`${n}'s age then was given`,`That is ${n}'s age then. Take away ${n}'s age now.`)]});
   }
   const t=m.r.int(2,Math.min(8,u-2));
   if(v===2)return m.ask({ask:`How old is ${n}'s ${rel} now?`,answer:k*u-t,unit:'years',context:[`${n}'s ${rel} is ${G} years older than ${n}.`,`In ${t} years' time, the ${rel} will be ${mult} as old as ${n}.`],
    clue:`The age gap never changes. Find ${n}'s age in ${t} years, then go back.`,start:`The gap, ${G} years, is ${k-1} ${k-1===1?'unit':'units'} when the ${rel} is ${mult} as old.`,
    steps:[[`In ${t} years, the gap is still ${G}. It is ${k-1} ${k-1===1?'unit':'units'}.`,`${k-1} ${k-1===1?'unit':'units'} = ${G}`],[`Find 1 unit. It is ${n}'s age in ${t} years.`,k===2?`1 unit = ${G}`:`1 unit = ${G} ÷ ${k-1} = ${u}`],[`The ${rel}'s age then.`,`${k} × ${u} = ${k*u}`],[`Go back ${t} years.`,`${k*u} − ${t} = ${k*u-t}`]],
    slips:[s(k*u,`the ${rel}'s age then was given`,`That is the age in ${t} years' time. Take away ${t} years to get the age now.`),s(u-t,`${n}'s age now was given`,`That is ${n}'s age now. The question asks for the ${rel}.`)]});
   return m.ask({ask:`How old is ${n} now?`,answer:u+t,unit:'years',context:[`${n}'s ${rel} is ${G} years older than ${n}.`,`${t} years ago, the ${rel} was ${mult} as old as ${n}.`],
    clue:`The age gap never changes. Find ${n}'s age ${t} years ago, then come forward to now.`,start:`${t} years ago, the gap, ${G} years, was ${k-1} ${k-1===1?'unit':'units'}.`,
    steps:[[`${t} years ago, the gap was still ${G}. It was ${k-1} ${k-1===1?'unit':'units'}.`,`${k-1} ${k-1===1?'unit':'units'} = ${G}`],[`Find 1 unit. It is ${n}'s age ${t} years ago.`,k===2?`1 unit = ${G}`:`1 unit = ${G} ÷ ${k-1} = ${u}`],[`Add ${t} years to reach now.`,`${u} + ${t} = ${u+t}`]],
    slips:[s(u,`${n}'s age in the past was given`,`That was ${t} years ago. Add ${t} years to get the age now.`)]});
  }},

 {id:'p3-multiple-shrinks-fixed',family:'read:p3-071',from:[77092,91637],title:'The multiple becomes smaller while one amount stays the same',objective:'Use the amount that does not change as a unit to see how many units were gained or spent, then find the amounts.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const [A,B]=two(m.r),v=m.variant(4),k=m.r.int(3,7),j=m.r.int(2,k-1);
   if(v<2){
    const b=m.r.int(5,40),sp=(k-j)*b,ask=v===0?`How much money does ${B} have?`:`How much money did ${A} have at first?`;
    return m.ask({ask,answer:v===0?b:k*b,unit:'dollars',context:[`${A} had ${timesMuch(k)} money as ${B}.`,`${A} spent $${sp}.`,`Then ${A} had ${timesMuch(j)} money as ${B}.`],
     clue:`${B}'s money does not change. Take it as 1 unit and see how many units ${A} spent.`,start:`At first ${A} had ${k} units. At the end ${A} had ${j} units.`,
     steps:[[`${A} had ${k} units at first and ${j} units in the end.`,`${k} − ${j} = ${k-j} ${k-j===1?'unit':'units'}`],[`These units are the money ${A} spent.`,`${k-j} ${k-j===1?'unit':'units'} = $${sp}`],[`Find 1 unit. It is ${B}'s money.`,k-j===1?`1 unit = ${sp}`:`1 unit = ${sp} ÷ ${k-j} = ${b}`],...(v===1?[[`${A} had ${k} units at first.`,`${k} × ${b} = ${k*b}`] as [string,string]]:[])],
     slips:v===0?[s(k*b,`${A}'s money at first was given`,`That is ${A}'s money at first. ${B}'s money is 1 unit.`),s(sp,'the money spent was given',`That is the money spent, ${k-j} units. Find 1 unit.`)]:[s(b,`${B}'s money was given`,`That is 1 unit. ${A} had ${k} units at first.`),s(j*b,`${A}'s money in the end was given`,`That is the money ${A} had in the end. The question asks about the start.`)]});
   }
   const thing=m.r.pick(['stickers','marbles','cards']),t=m.r.int(2,8),B0=j*t,Am=k*j*t,B1=k*t,g=B1-B0;
   const ctx=[`${A} had ${times(k)} ${thing} as ${B}.`,`${B} bought ${g} more ${thing}.`,`Then ${A} had ${times(j)} ${thing} as ${B}.`];
   const unit=`Take ${A}'s ${thing} as the fixed amount. Use ${k} units for ${A}, so ${B} is 1 unit at first.`;
   const steps:[string,string][]=[[`Make ${A}'s ${thing} the same in both pictures. Use ${k*j} units.`,`${A}: ${k*j} units`],[`At first ${B} had 1 out of every ${k}. At the end ${B} had 1 out of every ${j}.`,`${B} at first = ${k*j} ÷ ${k} = ${j} units, ${B} in the end = ${k*j} ÷ ${j} = ${k} units`],[`${B} gained the difference in units.`,`${k} − ${j} = ${k-j} ${k-j===1?'unit':'units'} = ${g}`],[`Find 1 unit.`,k-j===1?`1 unit = ${g}`:`1 unit = ${g} ÷ ${k-j} = ${t}`]];
   if(v===2)return m.ask({ask:`How many ${thing} did ${B} have at first?`,answer:B0,context:ctx,clue:`${A}'s ${thing} do not change. Use them to compare ${B}'s ${thing} before and after.`,start:unit,
    steps:[...steps,[`${B} had ${j} units at first.`,`${j} × ${t} = ${B0}`]],slips:[s(B1,`${B}'s ${thing} in the end was given`,`That is what ${B} had in the end. The question asks about the start.`),s(g,`the ${thing} bought were given`,`That is the number ${B} bought. Find 1 unit first.`)]});
   return m.ask({ask:`How many ${thing} did ${A} and ${B} have altogether in the end?`,answer:Am+B1,context:ctx,clue:`${A}'s ${thing} do not change. Use them to compare ${B}'s ${thing} before and after.`,start:unit,
    steps:[...steps,[`${A} had ${k*j} units. ${B} had ${k} units in the end.`,`${k*j} + ${k} = ${k*j+k} units`],[`Multiply by 1 unit.`,`${k*j+k} × ${t} = ${Am+B1}`]],slips:[s(Am,`only ${A}'s ${thing} were counted`,`Add ${B}'s ${thing} in the end too.`),s(Am+B0,`the total at first was given`,`${B} bought more. Use ${B}'s ${thing} in the end.`)]});
  }},

 {id:'p3-total-after-one-changes',family:'read:p3-072',from:[103832,77609],title:'Shares from a total after only one share changes',objective:'Change the total by what one child gains or spends, share the new total using the times-as-much clue, then go back to the start if needed.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const [C,O]=two(m.r),v=m.variant(4),recv=v%2===0,big=m.r.int(0,1)===1,k=m.r.int(2,4),u=m.r.int(10,50),ch=recv?m.r.int(4,Math.min(30,u-1)):m.r.int(4,30);
   const askChanger=v<2,Cend=big?k*u:u,Oend=big?u:k*u,T=Cend+Oend+(recv?-ch:ch),C0=recv?Cend-ch:Cend+ch,ans=askChanger?C0:Oend,units=k+1;
   const compare=big?`Then ${C} had ${timesMuch(k)} money as ${O}.`:`Then ${O} had ${timesMuch(k)} money as ${C}.`;
   const change=recv?`${C} received $${ch} from a relative.`:`${C} spent $${ch} on a book.`;
   const newT=Cend+Oend;
   return m.ask({ask:`How much money did ${askChanger?C:O} have at first?`,answer:ans,unit:'dollars',context:[`${C} and ${O} had $${T} altogether at first.`,change,compare],
    clue:`Only ${C}'s money changes, so the total changes too. Find the new total first and share it in units.`,start:recv?`${C} received $${ch}, so the new total is $${T} + $${ch}.`:`${C} spent $${ch}, so the new total is $${T} − $${ch}.`,
    steps:[[`Find the total after the change.`,`${T} ${recv?'+':'−'} ${ch} = ${newT}`],[`The two have ${units} units in all: ${k} units for the one with more and 1 unit for the other.`,`${units} units = ${newT}`],[`Find 1 unit.`,`1 unit = ${newT} ÷ ${units} = ${u}`],[`${big?C:O} has ${k} units. ${big?O:C} has 1 unit.`,`${k} × ${u} = ${k*u}`],
     ...(askChanger?[[`${C} ${recv?'received':'spent'} $${ch}. Go back to the start.`,`${Cend} ${recv?'−':'+'} ${ch} = ${C0}`] as [string,string]]:[[`${O}'s money did not change.`,`${O} had $${Oend} at first`] as [string,string]])],
    slips:[...(T%units===0?[s(T/units*(askChanger&&!big||!askChanger&&big?1:k),'the total was shared without allowing for the change',`The total changed when ${C} ${recv?'received':'spent'} money. Share the new total.`)]:[]),...(askChanger?[s(Cend,`${C}'s money in the end was given`,`That is ${C}'s money after the change. Go back to the start.`)]:[])]});
  }},

 {id:'p3-repeat-interval-time',family:'read:p3-022',from:[102299,79491],title:'Time of a later event that repeats at a fixed interval',objective:'Add the right number of intervals to the first time, remembering that there is one fewer interval than events.',skillIds:[TIME,MUL],
  make:m=>{
   const n=name(m),v=m.variant(3),minute=m.r.pick([0,5,10,15,20,25,30,35,40,45,50,55]);
   const asChoice=(t0:number,I:number,count:number,ctx:string[],prompt:string,what:string,unitWord:string)=>{
    const ans=t0+(count-1)*I,total=(count-1)*I,iv=unitWord==='hours'?`${I/60} hours`:`${I} minutes`,tot=unitWord==='hours'?`${total/60} hours`:total>=60?`${total} minutes = ${Math.floor(total/60)} h ${total%60} min`:`${total} minutes`,totShort=unitWord==='hours'?`${total/60} hours`:total>=60?`${Math.floor(total/60)} h ${total%60} min`:`${total} minutes`,wrong=[count*I,(count-2)*I,(count-1)*I+(I>=60?60:30)].map(d=>t0+d);
    return m.choose({ask:prompt,answer:clock(ans),context:ctx,clue:`With ${count} ${what}, there are ${count-1} gaps between the first and the last. Count the gaps, not the ${what}.`,start:`The ${ORD[count-1]} one comes ${count-1} gaps after the first.`,
     steps:[[`Count the gaps from the first to the ${ORD[count-1]}.`,`${count} − 1 = ${count-1} gaps`],[`Find the time for all the gaps.`,`${count-1} × ${iv} = ${tot}`],[`Add this to the first time.`,`${clock(t0)} + ${totShort} = ${clock(ans)}`]],
     slips:[s(clock(t0+count*I),'one gap too many was added',`The ${ORD[count-1]} one is ${count-1} gaps after the first, not ${count}.`),s(clock(t0+(count-2)*I),'one gap too few was added',`Count the gaps from the first to the ${ORD[count-1]}.`)]},wrong.map(clock));
   };
   if(v===0){
    const H=m.r.pick([3,4,6,8]),c=m.r.int(3,4),t0=m.r.int(5,10)*60+minute-(c===4&&H===8?60:0);
    return asChoice(t0,H*60,c,[`${n} is told to take some medicine every ${H} hours.`,`${n} takes the first dose at ${clock(t0)}.`],`At what time should ${n} take the ${ORD[c-1]} dose?`,'doses','hours');
   }
   if(v===1){
    const I=m.r.pick([15,20,25,35,40,45]),c=m.r.int(4,6),t0=m.r.int(6,11)*60+minute;
    return asChoice(t0,I,c,[`A bus leaves the bus stop every ${I} minutes.`,`The first bus leaves at ${clock(t0)}.`],`At what time does the ${ORD[c-1]} bus leave?`,'buses','minutes');
   }
   const H=m.r.int(2,4),c=m.r.int(4,5),d=m.r.pick([5,10,15,20,25]),t0=m.r.int(6,9)*60+minute;
   return asChoice(t0,H*60,c,[`A bottle has ${c*d} ml of medicine.`,`${n} takes ${d} ml of it every ${H} hours until it is finished.`,`The first dose is at ${clock(t0)}.`],`At what time does ${n} take the last dose from the bottle?`,'doses','hours');
  }},

 {id:'p3-age-shift-then-link',family:'read:p3-037',from:[25660,110644],title:'Shift an age through time, then use times as old',objective:'Move a known age to the present, then use the times-as-old clue to find a brother or sister, and move on again if asked.',skillIds:[AS,MUL,DIV],
  make:m=>{
   const A=name(m),sib=m.r.pick(['brother','sister']),v=m.variant(4),k=m.r.int(2,3),b=m.r.int(k===2?4:3,k===2?9:6),now=k*b,mult=k===2?'twice':'three times',y=m.r.int(2,Math.min(6,now-3)),past=m.r.int(0,1)===0;
   const a=past?now-y:now+y,first=past?`${y} years ago, ${A} was ${a} years old.`:`In ${y} years' time, ${A} will be ${a} years old.`,second=`Now, ${A} is ${mult} as old as ${A}'s ${sib}.`;
   const shift:[string,string]=past?[`Add ${y} years to find ${A}'s age now.`,`${a} + ${y} = ${now}`]:[`Take away ${y} years to find ${A}'s age now.`,`${a} − ${y} = ${now}`];
   const half:[string,string]=[`${A}'s age now is ${k} times the ${sib}'s age. Divide by ${k}.`,`${now} ÷ ${k} = ${b}`];
   const slips0=[...(a%k===0?[s(a/k,'the age was halved before shifting through time',`First find ${A}'s age now, then divide.`)]:[]),s(now,`${A}'s age now was given`,`That is ${A}'s age. Find the ${sib}'s age.`)];
   if(v===0)return m.ask({ask:`How old is ${A}'s ${sib} now?`,answer:b,unit:'years',context:[first,second],clue:`Find ${A}'s age now first. Then use ${mult} as old.`,start:`${A}'s age is ${a} ${past?`${y} years ago`:`in ${y} years`}. What is it now?`,steps:[shift,half],slips:slips0});
   if(v===1)return m.ask({ask:`What is the total of their ages now?`,answer:now+b,unit:'years',context:[first,second],clue:`Find ${A}'s age now, then the ${sib}'s age. Then add.`,start:`${A}'s age is ${a} ${past?`${y} years ago`:`in ${y} years`}. What is it now?`,steps:[shift,half,[`Add their ages.`,`${now} + ${b} = ${now+b}`]],slips:[s(b,`only the ${sib}'s age was given`,`Add ${A}'s age too.`),s(now,`only ${A}'s age was given`,`Add the ${sib}'s age too.`)]});
   const z=m.r.int(2,6);
   if(v===2)return m.ask({ask:`How old will ${A}'s ${sib} be in ${z} years' time?`,answer:b+z,unit:'years',context:[first,second],clue:`Find ${A}'s age now, then the ${sib}'s age now. Then move forward ${z} years.`,start:`${A}'s age is ${a} ${past?`${y} years ago`:`in ${y} years`}. What is it now?`,steps:[shift,half,[`Add ${z} years.`,`${b} + ${z} = ${b+z}`]],slips:[s(b,`the ${sib}'s age now was given`,`That is the age now. Add ${z} years.`)]});
   const w=m.r.int(2,Math.min(5,b-1));
   return m.ask({ask:`How old was ${A}'s ${sib} ${w} years ago?`,answer:b-w,unit:b-w===1?'year':'years',context:[first,second],clue:`Find ${A}'s age now, then the ${sib}'s age now. Then go back ${w} years.`,start:`${A}'s age is ${a} ${past?`${y} years ago`:`in ${y} years`}. What is it now?`,steps:[shift,half,[`Take away ${w} years.`,`${b} − ${w} = ${b-w}`]],slips:[s(b,`the ${sib}'s age now was given`,`That is the age now. Go back ${w} years.`)]});
  }},

 {id:'p3-whole-tasks-in-time',family:'read:p3-070',from:[63641,71364],title:'How many whole tasks fit in a time span',objective:'Find the time from start to finish in minutes, divide by the time one task needs and keep only the whole number.',skillIds:[TIME,DIV],
  make:m=>{
   const n=name(m),v=m.variant(2),[verb,noun,plural,done]=m.r.pick([['wrap','present','presents','wrapped'],['wash','car','cars','washed'],['sort','box of books','boxes of books','sorted'],['water','row of plants','rows of plants','watered']]);
   const [d,S]=m.until(()=>{const d=m.r.pick([4,5,6,8,10,12,15,20,25,30]),S=m.r.pick([75,80,85,90,95,100,105,110,115,120,125,130,140,150,160,170,180,190,200]);return [d,S];},([d,S])=>S%d!==0&&Math.floor(S/d)>=3&&Math.floor(S/d)<=24);
   const t0=m.r.int(8,15)*60+m.r.pick([0,10,20,30,40,50]),q=Math.floor(S/d),r=S-q*d,hm=`${Math.floor(S/60)} h ${S%60} min`;
   const ctx=v===0?[`${n} took at least ${d} minutes to ${verb} one ${noun}.`,`${n} started at ${clock(t0)} and finished at ${clock(t0+S)}.`]:[`${n} took at least ${d} minutes to ${verb} one ${noun}.`,`${n} worked for ${Math.floor(S/60)} ${Math.floor(S/60)===1?'hour':'hours'}${S%60?` and ${S%60} minutes`:''} without a break.`];
   return m.ask({ask:`What is the greatest possible number of ${plural} ${n} ${done}?`,answer:q,context:ctx,
    clue:`Change the time to minutes. Each one takes at least ${d} minutes, so divide and keep only the whole number.`,start:v===0?`Find how many minutes there are from ${clock(t0)} to ${clock(t0+S)}.`:`Change ${Math.floor(S/60)} h ${S%60} min to minutes.`,
    steps:[...(v===0?[[`Find the time from start to finish.`,`${clock(t0)} to ${clock(t0+S)} = ${hm} = ${S} minutes`] as [string,string]]:[[`Change the time to minutes.`,`${hm} = ${S} minutes`] as [string,string]]),[`Divide by the least time for one. Keep the whole number only.`,`${S} ÷ ${d} = ${q} remainder ${r}`],[`The ${r} minutes left are not enough for another one.`,`${q}`]],
    slips:[s(q+1,'the answer was rounded up',`The ${r} minutes left are not enough for one more ${noun}.`)]});
  }},

 {id:'p3-minute-hand-turns',family:'read:p3-110',from:[107628],title:'Finish time from turns of the minute hand',objective:'Count each right-angle turn of the minute hand as 15 minutes, then add the minutes to the start time or find the turns from two times.',skillIds:[TIME,ANGLE],
  make:m=>{
   const n=name(m),v=m.variant(3),act=m.r.pick(['doing homework','reading a book','drawing a picture','practising the piano']),t0=m.r.int(2,9)*60+m.r.pick([0,5,10,15,20,25,30,35,40,45,50,55])+(m.r.int(0,1)?720:0);
   if(v===2){
    const q=m.r.int(2,7);
    return m.ask({ask:`How many right angles did the minute hand turn?`,answer:q,unit:'right angles',context:[`${n} started ${act} at ${clock(t0)}.`,`${n} finished at ${clock(t0+15*q)}.`],
     clue:`A right-angle turn of the minute hand takes 15 minutes. Find how many minutes passed.`,start:`Find the minutes from ${clock(t0)} to ${clock(t0+15*q)}.`,
     steps:[[`Find the time ${n} took.`,`${clock(t0)} to ${clock(t0+15*q)} = ${15*q} minutes`],[`Each right angle is 15 minutes.`,`${15*q} ÷ 15 = ${q}`]],slips:[s(15*q,'the minutes were given',`Each right-angle turn is 15 minutes. How many turns are there?`),s(q*3,'each turn was counted as 5 minutes',`A right-angle turn is a quarter of an hour, which is 15 minutes.`)]});
   }
   const q=v===0?m.r.int(1,4):m.r.int(5,7),how=v===0?`${q} right ${q===1?'angle':'angles'}`:`one whole turn and then ${q-4} more right ${q===5?'angle':'angles'}`;
   const wrong=[...new Set([q*30,q*5,q*10,(q+1)*15,(q-1)*15].filter(x=>x!==15*q&&x>0))].slice(0,3);
   return m.choose({ask:`What time did ${n} finish?`,answer:clock(t0+15*q),context:[`${n} started ${act} at ${clock(t0)}.`,`The minute hand of the clock turned through ${how}.`],
    clue:`A right-angle turn of the minute hand is 15 minutes. A whole turn is 60 minutes.`,start:`Find the minutes: ${v===0?`${q} × 15`:`60 + ${q-4} × 15`}.`,
    steps:[[`Change the turns to minutes.`,v===0?`${q} × 15 = ${15*q} minutes`:`60 + ${q-4} × 15 = ${15*q} minutes`],[`Add to the start time.`,`${clock(t0)} + ${Math.floor(15*q/60)>0?`${Math.floor(15*q/60)} h `:''}${15*q%60?`${15*q%60} min`:''} = ${clock(t0+15*q)}`.replace(/ +=/,' =')]],
    slips:[s(clock(t0+q*30),'each right angle was taken as 30 minutes',`A right angle is a quarter of the clock face. That is 15 minutes, not 30.`),s(clock(t0+q*5),'each right angle was taken as 5 minutes',`A right angle is a quarter of the clock face. That is 15 minutes.`)]},wrong.map(x=>clock(t0+x)));
  }},

 {id:'p3-fraction-between',family:'read:p3-033',from:[87455,77070],title:'A fraction between two fractions',objective:'Compare unlike fractions using a common denominator to find one that lies between them.',skillIds:[FRAC3],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const D=m.r.pick([8,9,10,12]),[n1]=m.until(()=>[m.r.int(1,D-3)],([x])=>{const mid=x+1,g=(a:number,b:number):number=>b?g(b,a%b):a;return g(mid,D)===1&&x+2<D;}),lo=fraction(n1,D),hi=fraction(n1+2,D),ans=`${n1+1}/${D}`;
    return m.ask({ask:'What fraction am I? Give your answer in simplest form.',answer:ans,extra:simple,context:[`I am a fraction greater than ${lo} but smaller than ${hi}.`,`My denominator is ${D}.`],
     clue:`Write both fractions with ${D} as the denominator. Then look for a numerator that fits between them.`,start:`${lo} = ?/${D} and ${hi} = ?/${D}.`,
     steps:[[`Write both fractions with denominator ${D}.`,`${lo} = ${n1}/${D}, ${hi} = ${n1+2}/${D}`],[`Only one numerator is between ${n1} and ${n1+2}.`,`${n1+1}`],[`The fraction is ${ans}, which is already in simplest form.`,ans]],
     slips:[s(`${n1}/${D}`,'the smaller fraction was given',`I am greater than ${lo}, so I cannot be ${lo}.`),s(`${n1+2}/${D}`,'the larger fraction was given',`I am smaller than ${hi}, so I cannot be ${hi}.`)]});
   }
   const pool=[2,3,4,5,6,8,10,12].flatMap(d=>Array.from({length:d-1},(_,i)=>[i+1,d] as [number,number]).filter(([a])=>fraction(a,d)===`${a}/${d}`));
   const lt=(x:[number,number],y:[number,number])=>x[0]*y[1]<y[0]*x[1];
   const [lo,hi,ans,others]=m.until(()=>{const lo=m.r.pick(pool),hi=m.r.pick(pool);if(lo[1]===hi[1]||!lt(lo,hi))return null;const mid=pool.filter(p=>lt(lo,p)&&lt(p,hi)),out=pool.filter(p=>!mid.includes(p)&&p[1]!==lo[1]&&p[1]!==hi[1]||(!mid.includes(p)&&(p[0]*lo[1]===lo[0]*p[1]||p[0]*hi[1]===hi[0]*p[1])));if(!mid.length||out.length<5)return null;return [lo,hi,m.r.pick(mid),m.r.shuffle(out).slice(0,3)] as [[number,number],[number,number],[number,number],[number,number][]];},x=>x!==null)!;
   const f=(p:[number,number])=>`${p[0]}/${p[1]}`,L=(lo[1]*hi[1])/(function g(a:number,b:number):number{return b?g(b,a%b):a;})(lo[1],hi[1]),x=lo[0]*L/lo[1],y=hi[0]*L/hi[1],w=ans[0]*L/ans[1];
   return m.choose({ask:`Which fraction is greater than ${f(lo)} but smaller than ${f(hi)}?`,answer:f(ans),clue:'Write the fractions with the same denominator so that they are easy to compare.',start:`Use ${L} as the denominator: ${f(lo)} = ${x}/${L} and ${f(hi)} = ${y}/${L}.`,
    steps:[[`Write the two fractions with denominator ${L}.`,`${f(lo)} = ${x}/${L}, ${f(hi)} = ${y}/${L}`],[`Look for a choice that is greater than ${x}/${L} and smaller than ${y}/${L}.`,`${f(ans)} = ${w}/${L}`],[`None of the other choices is greater than ${f(lo)} and smaller than ${f(hi)}.`,f(ans)]],slips:[]},others.map(f));
  }},

 {id:'p3-cut-piece-again',family:'read:p3-096',from:[24701],title:'Cut one equal part into smaller equal pieces',objective:'Use equal parts to see how many small pieces the whole would have, then name the fraction for one or more small pieces.',skillIds:[FRAC1,FRAC3],
  make:m=>{
   const n=name(m),thing=m.r.pick(['pizza','cake','pie','sandwich']),v=m.variant(3);
   const [p,c]=m.until(()=>[m.r.int(2,6),m.r.int(2,3)],([p,c])=>p*c<=12),T=p*c;
   const ctx=[`A ${thing} was cut into ${p} equal pieces.`,`${n} cut one of the pieces into ${c} smaller equal pieces.`];
   if(v===0)return m.ask({ask:`What fraction of the whole ${thing} is one smaller piece?`,answer:`1/${T}`,extra:simple,context:ctx,
    clue:`If every piece were cut the same way, the whole ${thing} would be made of equal small pieces. Count them.`,start:`Each of the ${p} pieces gives ${c} small pieces.`,
    steps:[[`Find how many small pieces the whole ${thing} would make.`,`${p} × ${c} = ${T}`],[`One small piece is one of these equal pieces.`,`1/${T}`]],
    slips:[s(`1/${p}`,'the first cut was used',`That is a bigger piece, from the first cut. Cut it again.`),s(`1/${c}`,'only the second cut was used',`The small piece is a part of the whole ${thing}, so use the first cut too.`)]});
   if(v===1){const j=m.r.int(2,c);
    return m.ask({ask:`${j===c?(c===2?`${n} gave both`:`${n} gave all ${j}`):`${n} gave ${j}`} of the smaller pieces away. What fraction of the whole ${thing} was given away?`,answer:fraction(j,T),extra:simple,context:ctx,
     clue:`Find how many equal small pieces the whole ${thing} would have. Then count the ones given away.`,start:`Each of the ${p} pieces gives ${c} small pieces.`,
     steps:[[`Find how many small pieces the whole ${thing} would make.`,`${p} × ${c} = ${T}`],[`${j} of these were given away.`,`${j}/${T}${fraction(j,T)===`${j}/${T}`?'':` = ${fraction(j,T)}`}`]],
     slips:[s(`${j}/${p}`,'the first cut was used',`The small pieces are parts of ${p*c} equal pieces, not ${p}.`),s(`1/${T}`,'one small piece was given',`${n} gave ${j} small pieces away.`)]});}
   return m.ask({ask:`How many of the smaller pieces would make the whole ${thing}?`,answer:T,context:ctx,
    clue:`If every piece were cut the same way, count all the small pieces.`,start:`Each of the ${p} pieces gives ${c} small pieces.`,
    steps:[[`Every piece would give ${c} small pieces.`,`${p} pieces, ${c} small pieces each`],[`Multiply to count them all.`,`${p} × ${c} = ${T}`]],slips:[s(p,'the first cut was used',`${n} cut the piece again. Each piece would give ${c} small pieces.`)]});
  }},

 {id:'p3-clock-right-angle',family:'read:p3-076',from:[108318],title:'Clock hands that make a right angle',objective:'Judge which clock faces have hands a quarter turn apart.',skillIds:[ANGLE,TIME],
  make:m=>{
   const v=m.variant(2),LET=['A','B','C','D'];
   const make=(hours:number[])=>{
    const items:FigureItem[]=[];
    hours.forEach((h,i)=>{
     const c:Pt=[i*3,0];
     items.push({k:'circle',c,r:1,fill:'none'});
     for(let t=0;t<12;t++)items.push({k:'line',p:[polar(c,.86,90-30*t),polar(c,1,90-30*t)],thin:true});
     for(const [t,lab] of [[0,'12'],[3,'3'],[6,'6'],[9,'9']] as [number,string][])items.push({k:'text',at:polar(c,.68,90-30*t),t:lab});
     items.push({k:'line',p:[c,polar(c,.45,90-30*h)]},{k:'line',p:[c,polar(c,.75,90)]},{k:'text',at:[c[0],-1.7],t:LET[i],big:true});
    });
    const label=`Four clock faces labelled A, B, C and D. ${hours.map((h,i)=>`On clock ${LET[i]}, the short hour hand points to ${h} and the long minute hand points to 12.`).join(' ')}`;
    return figure(label,items);
   };
   const right=[3,9],wrongH=[1,2,4,5,6,7,8,10,11,12];
   if(v===0){
    const r=m.r.pick(right),others=m.r.shuffle(wrongH).slice(0,3),hours=m.r.shuffle([r,...others]),ans=LET[hours.indexOf(r)];
    return m.choose({ask:'Which clock shows the hour hand and the minute hand making a right angle?',answer:ans,picture:make(hours),
     clue:'A right angle is a square corner, a quarter turn. The hands of a clock make one when they are three hour-marks apart.',start:'Count the hour-marks from the minute hand to the hour hand on each clock.',
     steps:[[`The minute hand points to 12. A right angle is 3 hour-marks away, at 3 or at 9.`,`3 or 9`],[`Clock ${ans} has its hour hand at ${r}.`,ans]],slips:[]},LET.filter(x=>x!==ans));
   }
   const cnt=m.r.int(1,2),good=Array.from({length:cnt},()=>m.r.pick(right)),others=m.r.shuffle(wrongH).slice(0,4-cnt),hours=m.r.shuffle([...good,...others]);
   return m.ask({ask:'How many of the four clocks show the hour hand and the minute hand making a right angle?',answer:cnt,picture:make(hours),
    clue:'A right angle is a square corner. The hands make one when they are three hour-marks apart.',start:'Count the hour-marks from the minute hand to the hour hand on each clock.',
    steps:[[`The minute hand points to 12 on every clock. A right angle needs the hour hand at 3 or 9.`,`3 or 9`],[`Count the clocks with the hour hand at 3 or 9.`,`${cnt}`]]});
  }},

 {id:'p3-right-angles-count-lines',family:'read:p3-077',from:[21439],title:'Right angles in a rectangle with lines drawn across',objective:'Count the right angles at the corners and where each line meets two opposite sides.',skillIds:[ANGLE],
  make:m=>{
   const v=m.variant(3),W=m.r.pick([8,9,10]),H=m.r.pick([4,5,6]),k=v===2?m.r.int(1,2):m.r.int(1,3),vertical=m.r.int(0,1)===1;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,vertical?W:H,vertical?H:W),fill:'none'}];
   const w=vertical?W:H,h=vertical?H:W;
   for(let i=1;i<=k;i++)items.push(vertical?{k:'line',p:[[w*i/(k+1),0],[w*i/(k+1),h]]}:{k:'line',p:[[0,h*i/(k+1)],[w,h*i/(k+1)]]});
   const pic=figure(`A rectangle with ${k} straight ${k===1?'line':'lines'} drawn across it. Each line joins two opposite sides and is at right angles to both of them. The lines do not touch each other.`,items);
   if(v<2)return m.ask({ask:'How many right angles are in the figure altogether? Count the angles at the corners and the angles made by the lines.',answer:4+4*k,picture:pic,
    clue:'Each corner of the rectangle is a right angle. Each line makes two right angles where it meets one side, and two where it meets the opposite side.',start:`Count the corners first: a rectangle has 4.`,
    steps:[[`A rectangle has 4 right angles at its corners.`,'4'],[`Each line makes 2 right angles at each of the 2 sides it meets.`,`2 × 2 = 4 right angles for each line`],[`Add the angles for ${k} ${k===1?'line':'lines'}.`,`${k} × 4 = ${4*k}`],[`Add the corners.`,`4 + ${4*k} = ${4+4*k}`]],
    slips:[s(4*k,'the corners were left out',`Count the 4 corners of the rectangle too.`),s(4+2*k,'only two right angles were counted for each line',`A line meets two sides. It makes 2 right angles at each side.`)]});
   const more=m.r.int(1,2),target=4+4*(k+more);
   return m.ask({ask:`How many more lines of the same kind must be drawn across the rectangle to make ${target} right angles in all?`,answer:more,unit:more===1?'line':'lines',picture:pic,
    clue:'Find how many right angles the figure has now. Each line adds the same number.',start:'Count the right angles in the figure now: 4 corners and the angles made by each line.',
    steps:[[`Each line makes 4 right angles.`,`2 sides × 2 = 4`],[`The figure now has this many right angles.`,`4 + ${k} × 4 = ${4+4*k}`],[`Find how many more are needed.`,`${target} − ${4+4*k} = ${target-4-4*k}`],[`Each new line adds 4.`,`${target-4-4*k} ÷ 4 = ${more}`]],
    slips:[s(target-4-4*k,'the angles were not divided by 4',`Each line adds 4 right angles. How many lines is that?`),s((target-4)/4,'the lines already drawn were not taken away',`Take away the ${k} ${k===1?'line':'lines'} already drawn.`)]});
  }},
];

export default define(3,PATTERNS);
