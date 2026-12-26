import {define,type Pattern} from './define';
import {NAMES,cap,num,two,type Slip} from '../core/kit';

/** Primary 4 number questions: equal changes, ages, fewer groups, rates, undoing steps, factor counts, digit cards and clues. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const ITEMS=['pens','pencils','marbles','stickers','beads'];
const factorCount=(n:number)=>{let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;return c;};
const perms=<T,>(a:T[]):T[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));

const PATTERNS:Pattern[]=[
 {id:'p4-n3-equal-change-multiple',family:'read:p4-002',from:[38314,106015],title:'The same amount added or taken from both, then a multiple',objective:'Use the fact that adding or taking the same amount from two quantities keeps the gap the same to find the amount, when one quantity becomes a multiple of the other.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),k=m.r.int(2,5),it=m.r.pick(ITEMS),[n1,n2]=two(m.r);
   if(v===1){
    const u=m.r.int(20,300),s=m.r.int(10,300),A=u+s,B=A+(k-1)*u,gap=B-A;
    return m.ask({ask:'How much money did each of them spend?',answer:s,unit:'dollars',
     context:[`${n1} had $${num(A)} and ${n2} had $${num(B)}.`,`Each of them spent the same amount of money. Then ${n2} had ${k} times as much money as ${n1}.`],
     clue:'When both spend the same amount, the gap between their money does not change. Use the gap to find one unit.',start:`The gap at first is $${num(B)} − $${num(A)}. After spending, ${n1} has 1 unit and ${n2} has ${k} units.`,
     steps:[['Find the gap. It stays the same.',`${num(B)} − ${num(A)} = ${num(gap)}`],[`${n2} has ${k} units and ${n1} has 1 unit, so the gap is ${k-1} unit${k>2?'s':''}.`,`${k-1} unit${k>2?'s':''} = ${num(gap)}`],[`Find 1 unit. It is what ${n1} had left.`,`${num(gap)} ÷ ${k-1} = ${num(u)}`],[`Take what ${n1} had left from what ${n1} had at first.`,`${num(A)} − ${num(u)} = ${num(s)}`]],
     slips:[slip(u,`the money ${n1} had left was given`,`That is what ${n1} had left. Find how much was spent.`),slip(gap,'the gap was given','The gap is the same before and after. It is not the amount spent.')]});
   }
   const b=m.r.int(15,150),x=m.r.int(10,150),u=b+x,a=b+(k-1)*u,gap=a-b;
   const context=[`Box A had ${num(a)} ${it} and Box B had ${num(b)} ${it}.`,`The same number of ${it} was added into each box. Then Box A had ${k} times as many ${it} as Box B.`];
   const first:[string,string][]=[['Find the gap. It stays the same when the same number is added to each box.',`${num(a)} − ${num(b)} = ${num(gap)}`],[`In the end, Box A has ${k} units and Box B has 1 unit, so the gap is ${k-1} unit${k>2?'s':''}.`,`${k-1} unit${k>2?'s':''} = ${num(gap)}`],['Find 1 unit. It is the number in Box B in the end.',`${num(gap)} ÷ ${k-1} = ${num(u)}`]];
   if(v===0)return m.ask({ask:`How many ${it} were added into each box?`,answer:x,unit:it,context,
    clue:'Adding the same number to both boxes does not change the gap between them. Use the gap to find one unit.',start:`After adding, Box B has 1 unit and Box A has ${k} units. The gap is ${num(a)} − ${num(b)}.`,
    steps:[...first,['Take away what Box B had at first.',`${num(u)} − ${num(b)} = ${num(x)}`]],
    slips:[slip(u,'the number in Box B in the end was given','That is how many Box B has after adding. Take away what it had at first.'),slip(gap,'the gap was given','The gap is the same before and after. It is not the number added.')]});
   return m.ask({ask:`How many ${it} did Box A have after that?`,answer:k*u,unit:it,context,
    clue:'Adding the same number to both boxes does not change the gap between them. Use the gap to find one unit.',start:`After adding, Box B has 1 unit and Box A has ${k} units. The gap is ${num(a)} − ${num(b)}.`,
    steps:[...first,['Box A has that many units.',`${k} × ${num(u)} = ${num(k*u)}`]],
    slips:[slip(u,'the number in Box B was given','That is Box B. Box A has more units.'),slip(a+x,'the number added was not worked out first','Find one unit first. Then Box A has more than one unit.')]});
  }},
 {id:'p4-n3-age-from-multiple',family:'read:p4-008',from:[31049,115749],title:'Find an age at another time from a stated multiple',objective:'Use a stated multiple of one age to find the other age, then move forward or back by a number of years.',skillIds:['P4.S.MD.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),N=m.r.pick(NAMES),k=m.r.int(3,5),rel=m.r.pick(['mother','father']);
   if(v===1){
    const [c0,y,z]=m.until(()=>[m.r.int(3,10),m.r.int(2,6),m.r.int(2,7)],([c,yy,zz])=>(k-1)*c>=20&&k*c+yy+zz<=62),d=c0+y,pThen=k*c0,pNow=pThen+y,ans=pNow+z;
    return m.ask({ask:`How old will ${N}'s ${rel} be in ${z} years' time?`,answer:ans,unit:'years',
     context:[`${N} is ${d} years old.`,`${y} years ago, ${N}'s ${rel} was ${k} times as old as ${N}.`],
     clue:'Go back to the time when the multiple is true. Find both ages then, and move forward to the time asked.',start:`${y} years ago, ${N} was ${d} − ${y} years old.`,
     steps:[[`Find ${N}'s age ${y} years ago.`,`${d} − ${y} = ${c0}`],[`Find the ${rel}'s age then.`,`${k} × ${c0} = ${pThen}`],['Add the years that have passed since then, and the years to come.',`${pThen} + ${y} + ${z} = ${ans}`]],
     slips:[slip(pThen,`the age ${y} years ago was given`,'That was the age in the past. Move forward to the time asked.'),slip(pNow,'the years to come were forgotten',`The question asks about ${z} years from now.`),slip(k*d+y+z,`${N}'s age now was used instead of ${N}'s age ${y} years ago`,`The multiple was true ${y} years ago, not now.`)]});
   }
   const [c,y]=m.until(()=>[m.r.int(6,14),m.r.int(2,6)],([cc])=>k*cc<=62&&(k-1)*cc>=22),d=c-y;
   const context=[`${N}'s ${rel} is ${k} times as old as ${N} now.`,`${y} years ago, ${N} was ${d} years old.`];
   if(v===0)return m.ask({ask:`How old is ${N}'s ${rel} now?`,answer:k*c,unit:'years',context,
    clue:`First find ${N}'s age now. The multiple is true now, so the ${rel}'s age is that many times as big.`,start:`${N} was ${d} years old ${y} years ago. How old is ${N} now?`,
    steps:[[`Find ${N}'s age now.`,`${d} + ${y} = ${c}`],[`Multiply it by ${k} to find the ${rel}'s age now.`,`${k} × ${c} = ${k*c}`]],
    slips:[slip(k*d,`the multiple was applied to ${N}'s age ${y} years ago`,`The multiple is true now. Use ${N}'s age now.`),slip(c,`${N}'s age now was given`,`That is ${N}'s age. The question is about the ${rel}.`)]});
   return m.ask({ask:`What is the total of their ages now?`,answer:c*(k+1),unit:'years',context,
    clue:`First find ${N}'s age now. The multiple is true now, so the ${rel}'s age is that many times as big.`,start:`${N} was ${d} years old ${y} years ago. How old is ${N} now?`,
    steps:[[`Find ${N}'s age now.`,`${d} + ${y} = ${c}`],[`Find the ${rel}'s age now.`,`${k} × ${c} = ${k*c}`],['Add the two ages.',`${c} + ${k*c} = ${c*(k+1)}`]],
    slips:[slip(k*c,`only the ${rel}'s age was given`,'The total needs both ages.'),slip(d*(k+1),`the ages ${y} years ago were used`,'The multiple is true now. Use the ages now.')]});
  }},
 {id:'p4-n3-times-as-old',family:'read:p4-010',from:[57709,115358],title:'Ages when one is a multiple of the other',objective:'Use the age gap, which never changes, to find when one person will be a stated multiple of the other, or how old someone is now.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),N=m.r.pick(NAMES),rel=m.r.pick(['mother','father']);
   if(v===0){
    const [a,k,j,t]=m.until(()=>{const aa=m.r.int(6,14),kk=m.r.int(3,5),jj=m.r.int(2,kk-1),g=(kk-1)*aa;return [aa,kk,jj,g/(jj-1)-aa];},([aa,kk,,tt])=>Number.isInteger(tt)&&tt>0&&tt<=25&&kk*aa+tt<=70&&(kk-1)*aa>=20&&(kk-1)*aa<=45);
    const gap=(k-1)*a,unit=a+t;
    return m.ask({ask:`In how many years' time will ${N}'s ${rel} be ${j} times as old as ${N}?`,answer:t,unit:'years',
     context:[`${N} is ${a} years old now.`,`${N}'s ${rel} is ${k} times as old as ${N}.`],
     clue:'The gap between two ages never changes. At the time asked, the gap is the extra units.',start:`Find the gap now: ${N}'s ${rel} is ${k} times as old as ${N}, so the gap is ${k-1} times ${N}'s age.`,
     steps:[[`Find the gap between their ages. It stays the same.`,`${k*a} − ${a} = ${gap}`],[`Then ${N} is 1 unit and the ${rel} is ${j} units, so the gap is ${j-1} unit${j>2?'s':''}.`,`${j-1} unit${j>2?'s':''} = ${gap}`],[`Find 1 unit. It is ${N}'s age then.`,`${gap} ÷ ${j-1} = ${unit}`],['Find how many years from now.',`${unit} − ${a} = ${t}`]],
     slips:[slip(unit,`${N}'s age then was given`,`That is ${N}'s age then. Take away ${N}'s age now.`),slip(gap,'the gap was given','The gap is the same all the time. It is not the number of years.')]});
   }
   if(v===1){
    const [k,u,a]=m.until(()=>[m.r.int(3,6),m.r.int(9,16),m.r.int(4,12)],([kk,uu,aa])=>aa<uu&&kk*uu<=62&&(kk-1)*uu>=20&&(kk-1)*uu<=45),g=(k-1)*u,ans=k*u;
    return m.ask({ask:`How old will ${N}'s ${rel} be when ${N}'s ${rel} is ${k} times as old as ${N}?`,answer:ans,unit:'years',
     context:[`${N} is ${a} years old now.`,`${N}'s ${rel} is ${g} years older than ${N}.`],
     clue:'The gap between two ages never changes. At the time asked, the gap is the extra units.',start:`When the ${rel} is ${k} times as old, ${N} is 1 unit and the ${rel} is ${k} units.`,
     steps:[[`The gap is ${k-1} unit${k>2?'s':''}.`,`${k-1} unit${k>2?'s':''} = ${g}`],[`Find 1 unit. It is ${N}'s age then.`,`${g} ÷ ${k-1} = ${u}`],[`Find the ${rel}'s age then.`,`${k} × ${u} = ${ans}`]],
     slips:[slip(u,`${N}'s age then was given`,`That is ${N}'s age. The question asks about the ${rel}.`),slip(g+a*k,`${N}'s age now was used as the unit`,'The gap does not change, but the ages do. Use the gap to find the unit.')]});
   }
   const [s,y,k]=m.until(()=>[m.r.int(6,13),m.r.int(2,6),m.r.int(3,5)],([ss,,kk])=>kk*ss<=60&&(kk-1)*ss>=20&&(kk-1)*ss<=45),F=k*s+y;
   return m.ask({ask:`How old is ${N} now?`,answer:s,unit:'years',
    context:[`${N}'s ${rel} is ${k} times as old as ${N} now.`,`In ${y} years' time, ${N}'s ${rel} will be ${F} years old.`],
    clue:`Find the ${rel}'s age now. It is ${k} units, and ${N} is 1 unit.`,start:`The ${rel} will be ${F} in ${y} years. How old is the ${rel} now?`,
    steps:[[`Find the ${rel}'s age now.`,`${F} − ${y} = ${F-y}`],[`The ${rel} is ${k} units and ${N} is 1 unit. Find 1 unit.`,`${F-y} ÷ ${k} = ${s}`]],
    slips:[slip(F-y,`the ${rel}'s age now was given`,`That is the ${rel}'s age. ${N} is ${k} times as young.`),slip(Math.round(F/k*100)/100,'the age in the future was divided','The multiple is true now. Take away the years to come first.')]});
  }},
 {id:'p4-n3-total-age-multiple',family:'read:p4-025',from:[88202,41795],title:'Ages from a total now and a multiple at another time',objective:'Find the total of two ages at the time of a stated multiple, divide it into units, then move each age to now.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),k=m.r.int(2,4),y=m.r.int(2,6);
   const [u]=m.until(()=>[m.r.int(v?7:3,v?12:9)],([uu])=>uu>y&&k*uu+(v?-y:y)<=40&&(v?uu-y>=2:true));
   const askA=m.r.int(0,1)===0,Bnow=v?u-y:u+y,Anow=v?k*u-y:k*u+y,T=Anow+Bnow,sh=2*y,tot=v?T+sh:T-sh;
   const who=askA?A:B,ans=askA?Anow:Bnow,other=askA?Bnow:Anow;
   const sentence=v?`In ${y} years' time, ${A} will be ${k} times as old as ${B}.`:`${y} years ago, ${A} was ${k} times as old as ${B}.`;
   return m.ask({ask:`How old is ${who} now?`,answer:ans,unit:'years',context:[`The total age of ${A} and ${B} is ${T} years now.`,sentence],
    clue:`Both ages change by the same number of years. Find their total at the time of the multiple, then work out one unit.`,start:`Each person ${v?'gets':'was'} ${y} years ${v?'older':'younger'} at that time, so the total ${v?'goes up':'goes down'} by ${y} years for each person.`,
    steps:[[`Find the total at that time. Each of the two people changes by ${y} years.`,`${T} ${v?'+':'−'} ${y} ${v?'+':'−'} ${y} = ${tot}`],[`At that time ${B} has 1 unit and ${A} has ${k} units, so there are ${k+1} units.`,`${tot} ÷ ${k+1} = ${u}`],[`Find ${B}'s age then and ${A}'s age then.`,`${B}: ${u}, ${A}: ${k} × ${u} = ${k*u}`],[`Move the age asked to now.`,`${who}: ${(askA?k*u:u)} ${v?'−':'+'} ${y} = ${ans}`]],
    slips:[slip(askA?k*u:u,`the age at the time of the multiple was given`,`That is the age ${v?'in the future':'in the past'}. Move to now.`),slip(other,`the other person's age was given`,`Check who the question asks about.`),slip(Math.round(T/(k+1)*100)/100,'the total now was divided by the units','The multiple is true at another time. Change the total to that time first.')]});
  }},
 {id:'p4-n3-same-total-fewer-groups',family:'read:p4-011',from:[98483,115734],title:'The same total shared among fewer groups',objective:'Use the shares of the removed groups, which equal the extra given to each remaining group, to find the total.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4);
   if(v===3){
    const [a,b,d]=m.until(()=>{const aa=m.r.pick([4,5,6,8,10]),bb=m.r.pick([6,8,9,10,12,15]),dd=m.r.int(2,9);return [aa,bb,dd];},([aa,bb,dd])=>bb>aa&&(aa*dd)%(bb-aa)===0&&(aa*dd)/(bb-aa)>=4&&(aa*dd)/(bb-aa)*bb<=400);
    const big=a*d/(b-a),small=big+d,T=small*a,N=m.r.pick(NAMES),it=m.r.pick(['sweets','biscuits','buttons','beads']);
    return m.ask({ask:`How many ${it} were there altogether?`,answer:T,unit:it,
     context:[`${N} packed some ${it} into small bags of ${a} each.`,`${N} could have packed the same ${it} into big bags of ${b} each. ${N} would then have used ${d} fewer bags.`],
     clue:'The same total is in both. The extra small bags hold the same number as the big bags are short.',start:`${d} small bags hold ${a} × ${d} ${it}. Each big bag holds ${b} − ${a} more than a small bag.`,
     steps:[[`${d} extra small bags hold this many ${it}.`,`${a} × ${d} = ${a*d}`],[`Each big bag holds this many more than a small bag.`,`${b} − ${a} = ${b-a}`],['Find the number of big bags.',`${a*d} ÷ ${b-a} = ${big}`],['Find the total.',`${big} × ${b} = ${T}`]],
     slips:[slip(big,'the number of big bags was given','That is the number of bags. Find how many items there are.'),slip(small,'the number of small bags was given','That is the number of bags. Find how many items there are.')]});
   }
   const S=[
    {g:'shelves',o:'books',a:(g:number)=>`Some books were placed equally on ${g} shelves in a reading corner.`,b:(r:number)=>`${r} shelves were taken away. Their books were shared equally among the other shelves.`,c:(e:number)=>`Each of the other shelves then had ${e} more books than before.`,per:'shelf'},
    {g:'children',o:'stickers',a:(g:number)=>`A teacher planned to give the same number of stickers to each of ${g} children.`,b:(r:number)=>`${r} children were absent. Their stickers were shared equally among the children who came.`,c:(e:number)=>`Each of these children got ${e} more stickers than planned.`,per:'child'},
    {g:'boxes',o:'pencils',a:(g:number)=>`A shop packed the same number of pencils into each of ${g} boxes.`,b:(r:number)=>`${r} boxes were opened. Their pencils were shared equally among the other boxes.`,c:(e:number)=>`Each of the other boxes then had ${e} more pencils.`,per:'box'}][v%3];
   const [g,r,e]=m.until(()=>[m.r.int(4,12),m.r.int(2,4),m.r.int(2,9)],([gg,rr,ee])=>{const p=(ee*(gg-rr))/rr;return rr<gg-1&&(ee*(gg-rr))%rr===0&&p>=3&&gg*p<=300&&p!==gg-rr&&p!==ee&&p!==rr&&p!==gg;});
   const per=e*(g-r)/r,T=g*per,left=g-r;
   const context=[S.a(g),S.b(r),S.c(e)];
   const common:[string,string][]=[[`The ${r} removed ${S.g} had the same number of ${S.o} as the ${S.o} shared out.`,`${e} × ${left} = ${e*left}`],[`These ${e*left} ${S.o} came from ${r} ${r===1?S.per:S.g}. Find the number for 1 ${S.per}.`,`${e*left} ÷ ${r} = ${per}`]];
   if(v<3&&v!==1)return m.ask({ask:`How many ${S.o} were there altogether?`,answer:T,unit:S.o,context,
    clue:`The ${S.o} of the removed ${S.g} are the extra ones given to the others.`,start:`${left} ${S.g} each got ${e} more. That is how many ${S.o} came from the removed ${S.g}.`,
    steps:[...common,['Multiply by the number of '+S.g+' at first.',`${g} × ${per} = ${T}`]],
    slips:[slip(per,`the number for 1 ${S.per} was given`,`That is for 1 ${S.per}. Find the total.`),slip(left*per,`only the remaining ${S.g} were counted`,`There were ${g} ${S.g} at first.`),slip(e*left,`only the ${S.o} that were shared out were given`,`That is the number of ${S.o} on the removed ${S.g}. Find the total.`)]});
   return m.ask({ask:`How many ${S.o} were on each ${S.per} at first?`,answer:per,unit:S.o,context,
    clue:`The ${S.o} of the removed ${S.g} are the extra ones given to the others.`,start:`${left} ${S.g} each got ${e} more. That is how many ${S.o} came from the removed ${S.g}.`,
    steps:common,
    slips:[slip(e*left,`the number from all removed ${S.g} was given`,`That is for ${r} ${S.g}. Find the number for 1 ${S.per}.`),slip(T,'the total was given',`The question asks for each ${S.per}.`)]});
  }},
 {id:'p4-n3-for-every-rate',family:'read:p4-013',from:[52502,73916],title:'For every so many, so many more',objective:'Count how many sets there are in one amount, then use the other amount in each set to find the total.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),N=m.r.pick(NAMES);
   if(v===2){
    const [a,b,s]=m.until(()=>[m.r.int(2,6),m.r.int(1,5),m.r.int(3,12)],([aa,bb])=>aa!==bb),T=(a+b)*s,keep=m.r.int(0,1)===0,it=m.r.pick(['pencils','stickers','marbles']);
    return m.ask({ask:`How many ${it} did ${N} ${keep?'keep':'give away'}?`,answer:(keep?a:b)*s,unit:it,
     context:[`${N} bought some ${it}.`,`For every ${a} ${it} that ${N} kept, ${N} gave away ${b}.`,`In all, ${N} bought ${T} ${it}.`],
     clue:'Put the kept and given away items together as one set. Then count the sets.',start:`One set is ${a} kept and ${b} given away. How many ${it} are in 1 set?`,
     steps:[['Find the number in 1 set.',`${a} + ${b} = ${a+b}`],['Find the number of sets.',`${T} ÷ ${a+b} = ${s}`],[`Multiply by the number ${keep?'kept':'given away'} in each set.`,`${s} × ${keep?a:b} = ${(keep?a:b)*s}`]],
     slips:[slip(s,'the number of sets was given','That is the number of sets. Find how many were '+(keep?'kept':'given away')+'.'),slip(keep?b*s:a*s,`the other kind was found`,`Check which kind the question asks about.`)]});
   }
   if(v===3){
    const [a,b,yrs]=m.until(()=>[m.r.int(2,9),m.r.pick([2,3,4,6]),m.r.int(1,3)],([aa,bb,yy])=>aa*12*yy/bb!==12&&aa*12*yy/bb!==12*yy&&aa*12*yy/bb!==yy&&aa*12*yy/bb!==bb&&aa*12*yy/bb!==aa),sets=12*yrs/b,
     S=m.r.pick([{o:'A bamboo plant',what:'grows',un:'cm'},{o:`${N}'s savings`,what:'grow by',un:'dollars'}]);
    const dollars=S.un==='dollars';
    return m.ask({ask:dollars?`How much will ${N} save in ${yrs} year${yrs>1?'s':''}?`:`How many centimetres will the plant grow in ${yrs} year${yrs>1?'s':''}?`,answer:a*sets,unit:dollars?'dollars':'cm',
     context:[dollars?`${N} saves $${a} every ${b} months.`:`A bamboo plant grows ${a} cm every ${b} months.`],
     clue:'Change the years into months. Count how many sets of months there are.',start:`1 year is 12 months. How many months are in ${yrs} year${yrs>1?'s':''}?`,
     steps:[['Find the number of months.',`${yrs} × 12 = ${12*yrs}`],[`Find the number of sets of ${b} months.`,`${12*yrs} ÷ ${b} = ${sets}`],[dollars?'Multiply by the amount saved in each set.':'Multiply by the growth in each set.',`${sets} × ${a} = ${a*sets}`]],
     slips:[slip(sets,'the number of sets was given','That is the number of sets. Multiply by the amount in each set.'),slip(a*yrs,'years were used as if they were sets','The amount is for every '+b+' months, not every year.')]});
   }
   const S=m.r.pick([
    {rule:(a:number,b:number)=>`For every ${a} questions that ${N} answers correctly in a quiz, ${N} earns ${b} points.`,need:(T:number)=>`How many questions must ${N} answer correctly to earn ${T} points?`,get:(X:number)=>`${N} answers ${X} questions correctly. How many points does ${N} earn?`,I:'questions',O:'points'},
    {rule:(a:number,b:number)=>`For every ${a} points that ${N} scores in a game, ${N} gets ${b} stickers.`,need:(T:number)=>`How many points must ${N} score to get ${T} stickers?`,get:(X:number)=>`${N} scores ${X} points. How many stickers does ${N} get?`,I:'points',O:'stickers'},
    {rule:(a:number,b:number)=>`For every ${a} games that ${N} wins, ${N} gets ${b} tokens.`,need:(T:number)=>`How many games must ${N} win to get ${T} tokens?`,get:(X:number)=>`${N} wins ${X} games. How many tokens does ${N} get?`,I:'games',O:'tokens'}]);
   const [a,b,s]=m.until(()=>[m.r.int(2,9),m.r.int(2,12),m.r.int(4,14)],([aa,bb])=>aa!==bb);
   if(v===0)return m.ask({ask:S.need(b*s),answer:a*s,unit:S.I,context:[S.rule(a,b)],
    clue:`Find how many sets of ${b} ${S.O} are needed. Each set needs ${a} ${S.I}.`,start:`How many sets of ${b} ${S.O} make ${b*s}?`,
    steps:[['Find the number of sets.',`${b*s} ÷ ${b} = ${s}`],[`Each set needs ${a} ${S.I}.`,`${s} × ${a} = ${a*s}`]],
    slips:[slip(s,'the number of sets was given',`That is the number of sets. Each set needs ${a} ${S.I}.`),slip(b*s*b/a,'the rule was used the wrong way round',`${a} ${S.I} give ${b} ${S.O}, not the other way round.`)]});
   return m.ask({ask:S.get(a*s),answer:b*s,unit:S.O,context:[S.rule(a,b)],
    clue:`Find how many sets of ${a} ${S.I} there are. Each set gives ${b} ${S.O}.`,start:`How many sets of ${a} make ${a*s}?`,
    steps:[['Find the number of sets.',`${a*s} ÷ ${a} = ${s}`],[`Each set gives ${b} ${S.O}.`,`${s} × ${b} = ${b*s}`]],
    slips:[slip(s,'the number of sets was given',`That is the number of sets. Each set gives ${b} ${S.O}.`)]});
  }},
 {id:'p4-n3-two-kinds-count-gap',family:'read:p4-016',from:[80962,26676],title:'Two kinds with a difference in number and a total',objective:'Take out the extra items of one kind, then divide what is left by one of each kind together to find how many of the smaller group there are.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),d=m.r.int(4,20),n=m.r.int(8,40),askBig=m.r.int(0,1)===0;
   if(v===1){
    const [a,b]=m.r.pick([[10,50],[20,50],[5,20],[10,20]]),T=(a+b)*n+b*d,N=m.r.pick(NAMES);
    return m.ask({ask:`How many ${askBig?b:a}-cent coins does ${N} have?`,answer:askBig?n+d:n,unit:'coins',
     context:[`${N} has some ${a}-cent coins and some ${b}-cent coins.`,`There are ${d} more ${b}-cent coins than ${a}-cent coins.`,`The coins are worth $${(T/100).toFixed(2)} in all.`],
     clue:`Take out the extra ${b}-cent coins first. What is left is the same number of each coin.`,start:`The ${d} extra ${b}-cent coins are worth ${d} × ${b} cents.`,
     steps:[[`Find the value of the extra ${b}-cent coins.`,`${d} × ${b} = ${b*d} cents`],['Change the total into cents and take it away.',`${T} − ${b*d} = ${T-b*d} cents`],[`One ${a}-cent coin and one ${b}-cent coin are worth this much.`,`${a} + ${b} = ${a+b} cents`],[`Find the number of ${a}-cent coins.`,`${T-b*d} ÷ ${a+b} = ${n}`],...(askBig?[[`There are ${d} more ${b}-cent coins.`,`${n} + ${d} = ${n+d}`] as [string,string]]:[])],
     slips:[slip(askBig?n:n+d,'the other kind of coin was found','Check which coin the question asks about.'),slip(Math.round(T/(a+b)),'the extra coins were not taken out first',`Take out the ${d} extra ${b}-cent coins before dividing.`)]});
   }
   const it=m.r.pick(['marbles','beads','sweets']);
   if(v===2){
    const [a,b]=m.r.pick([[4,6],[3,5],[5,8],[6,9],[2,5]]),T=(a+b)*n+b*d;
    return m.ask({ask:`How many big bags are there?`,answer:n+d,unit:'bags',
     context:[`A shop packed ${it} into small bags and big bags.`,`Each small bag has ${a} ${it} and each big bag has ${b} ${it}.`,`There are ${d} more big bags than small bags.`,`There are ${num(T)} ${it} in all.`],
     clue:`Take out the ${d} extra big bags first. The rest is the same number of small and big bags.`,start:`The ${d} extra big bags hold ${d} × ${b} ${it}.`,
     steps:[['Find how many are in the extra big bags.',`${d} × ${b} = ${b*d}`],['Take them away from the total.',`${T} − ${b*d} = ${T-b*d}`],['One small bag and one big bag together hold this many.',`${a} + ${b} = ${a+b}`],['Find the number of small bags.',`${T-b*d} ÷ ${a+b} = ${n}`],['Add the extra big bags.',`${n} + ${d} = ${n+d}`]],
     slips:[slip(n,'the number of small bags was given','That is the small bags. There are more big bags.'),slip(Math.round(T/(a+b)),'the extra bags were not taken out first',`Take out the ${d} extra big bags before dividing.`)]});
   }
   const [big,small,pb,ps,place]=m.r.pick([['cows','ducks',4,2,'on a farm'],['goats','hens',4,2,'on a farm'],['tricycles','bicycles',3,2,'at a park'],['cars','motorcycles',4,2,'in a car park'],['dogs','birds',4,2,'in a pet shop']]) as [string,string,number,number,string],T=pb*(n+d)+ps*n;
   const legs=pb===3?'wheels':'legs';
   return m.ask({ask:`How many ${askBig?big:small} are there?`,answer:askBig?n+d:n,unit:askBig?big:small,
    context:[`There are ${d} more ${big} than ${small} ${place}.`,`Each ${big.replace(/s$/,'')} has ${pb} ${legs} and each ${small.replace(/s$/,'')} has ${ps} ${legs}.`,`There are ${num(T)} ${legs} altogether.`],
    clue:`Take out the ${legs} of the extra ${big} first. The rest is the same number of ${big} and ${small}.`,start:`The ${d} extra ${big} have ${d} × ${pb} ${legs}.`,
    steps:[[`Find the ${legs} of the extra ${big}.`,`${d} × ${pb} = ${pb*d}`],['Take them away from the total.',`${T} − ${pb*d} = ${T-pb*d}`],[`One ${big.replace(/s$/,'')} and one ${small.replace(/s$/,'')} together have this many ${legs}.`,`${pb} + ${ps} = ${pb+ps}`],[`Find the number of ${small}.`,`${T-pb*d} ÷ ${pb+ps} = ${n}`],...(askBig?[[`There are ${d} more ${big}.`,`${n} + ${d} = ${n+d}`] as [string,string]]:[])],
    slips:[slip(askBig?n:n+d,'the other kind was found','Check which animal or vehicle the question asks about.'),slip(Math.round(T/(pb+ps)),`the extra ${big} were not taken out first`,`Take out the ${legs} of the ${d} extra ${big} before dividing.`)]});
  }},
 {id:'p4-n3-undo-steps',family:'read:p4-026',from:[74381,38305],title:'Work backwards through steps with a number',objective:'Undo a chain of multiplying, dividing, adding and subtracting, or a mistaken step, by using the opposite operations in reverse order.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),N=m.r.pick(NAMES);
   if(v===2){
    const [c,b,a]=m.until(()=>{const cc=m.r.int(6,60),bb=m.r.pick([2,3,4,5,6,8,9]),ds=[2,3,4,5,6,8,9,10,12].filter(x=>(bb*cc)%x===0&&x!==bb);return [cc,bb,ds.length?m.r.pick(ds):0];},([,,aa])=>aa>0),nn=b*c,q=nn/a;
    return m.ask({ask:'What is the correct answer?',answer:c,context:[`${N} should have divided a number by ${b}. ${N} divided it by ${a} by mistake.`,`The answer ${N} got was ${q}.`],
     clue:'Undo the wrong step to find the number. Then do the right step with it.',start:`The number divided by ${a} gave ${q}. Multiply to get back the number.`,
     steps:[['Undo the wrong step to find the number.',`${q} × ${a} = ${nn}`],['Now divide by the right number.',`${nn} ÷ ${b} = ${c}`]],
     slips:[slip(q,'the wrong answer was repeated','That was the answer with the mistake. Find the number, then divide by the right number.'),slip(q*b,'the wrong answer was multiplied by the right divisor','Multiply by the number that was wrongly used, then divide by the right one.')]});
   }
   if(v===3){
    if(m.r.int(0,1)===0){const k=m.r.int(3,9),q=m.r.int(5,40);
     return m.ask({ask:'What is the correct answer?',answer:k*k*q,context:[`${N} should have multiplied a number by ${k}. ${N} divided it by ${k} by mistake.`,`The answer ${N} got was ${q}.`],
      clue:'Undo the wrong step to find the number. Then do the right step with it.',start:`The number divided by ${k} gave ${q}. Multiply to get back the number.`,
      steps:[['Undo the wrong step to find the number.',`${q} × ${k} = ${k*q}`],['Now do the right step.',`${k*q} × ${k} = ${k*k*q}`]],
      slips:[slip(q,'the wrong answer was repeated','That was the answer with the mistake. Find the number first.'),slip(k*q,'only the wrong step was undone','Now do the step that was meant: multiply by '+k+'.')]});}
    const a=m.r.int(15,90),w=m.r.int(120,400),good=w+2*a;
    return m.ask({ask:'What is the correct answer?',answer:good,context:[`${N} should have added ${a} to a number. ${N} took ${a} away from it by mistake.`,`The answer ${N} got was ${w}.`],
     clue:'Undo the wrong step to find the number. Then do the right step with it.',start:`${a} was taken away to get ${w}. Add ${a} to get back the number.`,
     steps:[['Undo the wrong step to find the number.',`${w} + ${a} = ${w+a}`],['Now add, as was meant.',`${w+a} + ${a} = ${good}`]],
     slips:[slip(w+a,'only the wrong step was undone','Now do the step that was meant: add '+a+'.'),slip(w+a+a-2*a+2*a,'','')].slice(0,1)});
   }
   type Op=['mul'|'div'|'add'|'sub',number];
   const count=v===0?2:3;
   const draw=()=>{let cur=m.r.int(4,40);const start=cur,list:Op[]=[];for(let i=0;i<count;i++){
     const t=m.r.pick(['mul','mul','add','sub','div']) as Op[0];
     if(t==='mul'){const k=m.r.int(2,9);list.push([t,k]);cur*=k;}
     else if(t==='add'){const a=m.r.int(5,60);list.push([t,a]);cur+=a;}
     else if(t==='sub'){if(cur<12)break;const a=m.r.int(3,cur-3);list.push([t,a]);cur-=a;}
     else{const ds=[2,3,4,5,6,8].filter(d=>cur%d===0);if(!ds.length)break;const k=m.r.pick(ds);list.push([t,k]);cur/=k;}}
    return {start,list,cur};};
   const {start:x,list:ops}=m.until(draw,({list,cur})=>list.length===count&&cur<=1500&&cur>0&&list.some(o=>o[0]==='mul'||o[0]==='div')&&list.every((o,i)=>i===0||o[0]!==list[i-1][0])&&!list.some((o,i)=>i>0&&(o[0]==='add'||o[0]==='sub')&&(list[i-1][0]==='add'||list[i-1][0]==='sub')));
   let res=x;ops.forEach(([t,k])=>{res=t==='mul'?res*k:t==='div'?res/k:t==='add'?res+k:res-k;});
   const sentences=ops.map(([t,k],i)=>{const subj=i===0?'the number':'the result';return t==='mul'?`${cap(subj)} was multiplied by ${k}.`:t==='div'?`${cap(subj)} was divided by ${k}.`:t==='add'?`${k} was added to ${subj}.`:`${k} was taken away from ${subj}.`;});
   const back:[string,string][]=[];let cur=res;for(let i=ops.length-1;i>=0;i--){const [t,k]=ops[i],before=t==='mul'?cur/k:t==='div'?cur*k:t==='add'?cur-k:cur+k;
    back.push([`Undo: ${t==='mul'?`divide by ${k}`:t==='div'?`multiply by ${k}`:t==='add'?`take away ${k}`:`add ${k}`}.`,`${num(cur)} ${t==='mul'?'÷':t==='div'?'×':t==='add'?'−':'+'} ${k} = ${num(before)}`]);cur=before;}
   const first=ops[ops.length-1],wrongOp=(()=>{const [t,k]=first;return t==='mul'?res/k:t==='div'?res*k:t==='add'?res-k:res+k;})();
   return m.ask({ask:'What number did '+N+' start with?',answer:x,context:[`${N} thought of a number.`,...sentences,`The final answer was ${num(res)}.`],
    clue:'Work backwards from the final answer. Undo the last step first, using the opposite operation.',start:`The last step was ${first[0]==='mul'?'multiplying':first[0]==='div'?'dividing':first[0]==='add'?'adding':'taking away'} ${first[1]}. Undo it first.`,
    steps:back,slips:[slip(res,'the final answer was given','That is where the steps end. Work backwards to find the start.'),slip(wrongOp,'only one step was undone','Undo every step, from the last one back to the first.')].filter(s=>s.value!==x)});
  }},
 {id:'p4-n3-factor-count-pick',family:'read:p4-033',from:[71844,80581],title:'Choose a number by how many factors it has',objective:'List the factors of numbers and count them to find the number with the fewest or most factors, or one with an exact number of factors.',skillIds:['P4.S.FACT.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===1){
    const k=m.r.pick([3,4,5,6,8,9,10]);let ans=0;for(let n=1;ans===0;n++)if(factorCount(n)===k)ans=n;
    const lst=[...Array(ans)].map((_,i)=>i+1).filter(i=>ans%i===0);
    return m.ask({ask:`What is the smallest number that has exactly ${k} factors?`,answer:ans,
     clue:'Try numbers in order. List the factors of each one in pairs and count them.',start:'Start with the small numbers and count the factors of each. Stop at the first one with the right count.',
     steps:[[`Test numbers in order. The first one with exactly ${k} factors is ${ans}.`,`Factors of ${ans}: ${lst.join(', ')}`],['Count the factors.',`${lst.length} factors`]],
     slips:[slip(2**(k-1),'a number was chosen without counting its factors','Count the factors of the number. Check smaller numbers too.')].filter(s=>s.value!==ans)});
   }
   const cands=m.until(()=>{const s=new Set<number>();while(s.size<4){m.tick();s.add(m.r.int(10,99));}return [...s];},c=>{const f=c.map(factorCount),mn=Math.min(...f),mx=Math.max(...f);return f.filter(x=>x===mn).length===1&&f.filter(x=>x===mx).length===1&&mx-mn>=2;});
   const f=cands.map(factorCount);
   const list=(n:number)=>[...Array(n)].map((_,i)=>i+1).filter(i=>n%i===0);
   if(v===0){
    const least=m.r.int(0,1)===0,t=least?Math.min(...f):Math.max(...f),idx=f.indexOf(t),sorted=[...cands].sort((a,b)=>a-b),extremeNum=least?sorted[0]:sorted[3];
    return m.choose({ask:`Which of these numbers has the ${least?'least':'greatest'} number of factors?`,answer:String(cands[idx]),context:[`The numbers are ${cands.join(', ')}.`],
     clue:'Count the factors of each number by listing them in pairs. Do not choose by the size of the number.',start:`List the factors of ${cands[0]}: ${list(cands[0]).join(', ')}. Then do the others.`,
     steps:[['Count the factors of each number.',cands.map((c,i)=>`${c} has ${f[i]}`).join('; ')],[`Choose the one with the ${least?'least':'greatest'}.`,`${cands[idx]} has ${t} factors`]],
     slips:extremeNum!==cands[idx]?[slip(String(extremeNum),`the ${least?'smallest':'greatest'} number was chosen`,'A smaller or bigger number does not always have fewer or more factors. Count them.')]:[]},cands.filter((_,i)=>i!==idx).map(String));
   }
   const target=m.until(()=>m.r.int(0,3),t=>f.filter(y=>y===f[t]).length===1&&f[t]>2),kk=f[target];
   return m.choose({ask:`Which of these numbers has exactly ${kk} factors?`,answer:String(cands[target]),context:[`The numbers are ${cands.join(', ')}.`],
    clue:'Count the factors of each number by listing them in pairs.',start:`List the factors of ${cands[0]}: ${list(cands[0]).join(', ')}. Then do the others.`,
    steps:[['Count the factors of each number.',cands.map((c,i)=>`${c} has ${f[i]}`).join('; ')],[`Choose the one with ${kk} factors.`,`${cands[target]}`]]},cands.filter((_,i)=>i!==target).map(String));
  }},
 {id:'p4-n3-greatest-smallest-length',family:'read:p4-034',from:[61461,50100],title:'Calculate with the greatest or smallest number of a given length',objective:'Write the greatest or smallest number with a stated number of digits, then add, subtract or multiply them, or read a digit of the answer.',skillIds:['P4.S.WN.01','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),val=(g:boolean,d:number)=>g?10**d-1:10**(d-1);
   const pickType=():[boolean,number,boolean,number]=>[m.r.int(0,1)===0,m.r.int(2,5),m.r.int(0,1)===0,m.r.int(2,5)];
   if(v===1){
    const [g1,d1,g2,d2]=m.until(()=>[m.r.int(0,1)===0,m.r.int(2,3),m.r.int(0,1)===0,m.r.int(2,3)] as [boolean,number,boolean,number],([a,b,c,d])=>!(a===c&&b===d));
    const x=val(g1,d1),y=val(g2,d2);
    return m.ask({ask:`Multiply the ${g1?'greatest':'smallest'} ${d1}-digit number by the ${g2?'greatest':'smallest'} ${d2}-digit number. What is the answer?`,answer:x*y,
     clue:'The greatest number with a given number of digits uses the biggest digit in every place. The smallest has the smallest digit that is not zero at the front and zeros after it.',start:'Write the two numbers first.',
     steps:[[`Write the ${g1?'greatest':'smallest'} ${d1}-digit number.`,num(x)],[`Write the ${g2?'greatest':'smallest'} ${d2}-digit number.`,num(y)],['Multiply.',`${num(x)} × ${num(y)} = ${num(x*y)}`]],
     slips:[slip(x+y,'the numbers were added','The question says to multiply.')]});
   }
   const [g1,d1,g2,d2]=m.until(pickType,([a,b,c,d])=>b!==d||a!==c),x=val(g1,d1),y=val(g2,d2);
   const w1=`${g1?'greatest':'smallest'} ${d1}-digit number`,w2=`${g2?'greatest':'smallest'} ${d2}-digit number`;
   if(v===0){
    const sub=m.r.int(0,1)===0,ans=sub?Math.abs(x-y):x+y;
    return m.ask({ask:sub?`What is the difference between the ${w1} and the ${w2}?`:`Add the ${w1} and the ${w2}. What is the answer?`,answer:ans,
     clue:'The greatest number with a given number of digits uses the biggest digit in every place. The smallest has the smallest digit that is not zero at the front and zeros after it.',start:'Write the two numbers first.',
     steps:[[`Write the ${w1}.`,num(x)],[`Write the ${w2}.`,num(y)],[sub?'Take the smaller from the greater.':'Add.',sub?`${num(Math.max(x,y))} − ${num(Math.min(x,y))} = ${num(ans)}`:`${num(x)} + ${num(y)} = ${num(ans)}`]],
     slips:[slip(sub?x+y:Math.abs(x-y),sub?'the numbers were added':'the numbers were subtracted',sub?'The question asks for the difference.':'The question says to add.')]});
   }
   const total=x+y,places=['ones','tens','hundreds','thousands','ten thousands'],sw=String(total).split('').reverse(),pl=m.r.int(0,Math.min(4,sw.length-1)),dig=Number(sw[pl]);
   return m.ask({ask:`Add the ${w1} and the ${w2}. What is the digit in the ${places[pl]} place of the answer?`,answer:dig,
    clue:'The greatest number with a given number of digits uses the biggest digit in every place. The smallest has the smallest digit that is not zero at the front and zeros after it. Add first, then read the digit.',start:'Write the two numbers first.',
    steps:[[`Write the ${w1}.`,num(x)],[`Write the ${w2}.`,num(y)],['Add.',`${num(x)} + ${num(y)} = ${num(total)}`],[`Read the digit in the ${places[pl]} place.`,`${dig}`]],
    slips:[slip(String(total),'the whole answer was given','The question asks for one digit of the answer.')]});
  }},
 {id:'p4-n3-members-and-group-extra',family:'read:p4-042',from:[115064,99319],title:'An amount for each member and an extra for each group',objective:'Find the number of groups, then add what every member gets to what every group gets.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),N=m.r.pick(NAMES),it=m.r.pick(['stickers','buns','sweets','tokens']);
   if(v===2){
    const [s,w,x,e]=m.until(()=>[m.r.int(3,6),m.r.int(12,40),m.r.int(2,5),m.r.int(2,6)],([ss,ww])=>ww%ss!==0),groups=Math.floor(w/s),T=w*x+groups*e;
    return m.ask({ask:`How many points did ${N} get altogether?`,answer:T,unit:'points',
     context:[`${N} won ${w} games.`,`${N} got ${x} points for each game won.`,`For every ${s} games won, ${N} also got a bonus of ${e} points.`],
     clue:`Count how many complete sets of ${s} games there are. A bonus is given for each complete set only.`,start:`${w} ÷ ${s} gives the number of complete sets. Ignore the games left over.`,
     steps:[['Find the points for the games won.',`${w} × ${x} = ${w*x}`],['Find the number of complete sets.',`${w} ÷ ${s} = ${groups} (with some games left over)`],['Find the bonus points.',`${groups} × ${e} = ${groups*e}`],['Add them.',`${w*x} + ${groups*e} = ${T}`]],
     slips:[slip(w*x,'the bonus was left out','Add the bonus points.'),slip(w*x+Math.ceil(w/s)*e,'the games left over were counted as a complete set','Only complete sets of '+s+' games get a bonus.')]});
   }
   if(v===1){
    const [s,g,x,e]=[m.r.int(3,8),m.r.int(4,9),m.r.int(2,9),m.r.int(2,9)],c=s*g,T=c*x+g*e;
    return m.ask({ask:`How many ${it} were given out altogether?`,answer:T,unit:it,
     context:[`${c} children were put into groups of ${s}.`,`Each child was given ${x} ${it}. Each group was also given ${e} extra ${it}.`],
     clue:'Find the number of groups. Then work out what the children get and what the groups get, and add.',start:`${c} children in groups of ${s}. How many groups are there?`,
     steps:[['Find the number of groups.',`${c} ÷ ${s} = ${g}`],['Find what the children get.',`${c} × ${x} = ${c*x}`],['Find what the groups get.',`${g} × ${e} = ${g*e}`],['Add them.',`${c*x} + ${g*e} = ${T}`]],
     slips:[slip(c*x,'the extra for the groups was left out','Each group also got extra.'),slip(c*(x+e),'the extra was given to every child','The extra is for each group, not for each child.')]});
   }
   const [g,per,x,e]=[m.r.int(4,9),m.r.int(3,8),m.r.int(2,9),m.r.int(2,9)],c=g*per,T=c*x+g*e;
   return m.ask({ask:`How many ${it} did they get altogether?`,answer:T,unit:it,
    context:[`${c} children were divided into ${g} equal groups.`,`Each child got ${x} ${it}. Each group also got ${e} extra ${it}.`],
    clue:'Work out what the children get and what the groups get, and add.',start:`${c} children each get ${x} ${it}. How many ${it} is that?`,
    steps:[['Find what the children get.',`${c} × ${x} = ${c*x}`],['Find what the groups get.',`${g} × ${e} = ${g*e}`],['Add them.',`${c*x} + ${g*e} = ${T}`]],
    slips:[slip(c*x,'the extra for the groups was left out','Each group also got extra.'),slip(c*(x+e),'the extra was given to every child','The extra is for each group, not for each child.')]});
  }},
 {id:'p4-n3-equal-count-gap',family:'read:p4-043',from:[27864,115975],title:'Equal numbers of two kinds from a total difference',objective:'Find the difference made by one of each kind, then divide the total difference by it to find how many of each kind there are.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(8,40),N=m.r.pick(NAMES);
   if(v===0){
    const [a,b]=m.r.pick([[4,1],[3,1],[5,2],[6,1],[5,1],[4,2]]),D=n*(a-b),what=m.r.pick([['pencils','rulers','ruler'],['sweets','biscuits','biscuit'],['stickers','cards','card']]);
    return m.ask({ask:'How many students are there in the class?',answer:n,unit:'students',
     context:[`${N} gave each student in a class ${a} ${what[0]} and ${b} ${b>1?what[1]:what[2]}.`,`${N} gave out ${D} more ${what[0]} than ${what[1]}.`],
     clue:`Each student gets some more ${what[0]} than ${what[1]}. The total difference is that many for every student.`,start:`For 1 student, ${a} − ${b} more ${what[0]} are given.`,
     steps:[[`Find how many more ${what[0]} 1 student gets.`,`${a} − ${b} = ${a-b}`],['Divide the total difference by it.',`${D} ÷ ${a-b} = ${n}`]],
     slips:[slip(D,'the difference was given','Find how many students there are. Each student gets '+(a-b)+' more '+what[0]+'.'),slip(D/a,'only the first kind was used',`Each student also got ${b} ${b>1?what[1]:what[2]}.`)].filter(s=>s.value!==D/a||Number.isInteger(D/a))});
   }
   const c=m.r.int(2,9),D=n*c;
   if(v===1){
    const [pa,pb]=m.r.pick([['plates','bowls'],['chairs','stools'],['jackets','caps']]);
    return m.ask({ask:`How many ${pa} and ${pb} did ${N} buy altogether?`,answer:2*n,
     context:[`${N} bought the same number of ${pa} and ${pb}.`,`One ${pb.replace(/s$/,'')} cost $${c} less than one ${pa.replace(/s$/,'')}.`,`${N} paid $${D} more for the ${pa} than for the ${pb}.`],
     clue:`For each pair of one ${pa.replace(/s$/,'')} and one ${pb.replace(/s$/,'')}, the difference in cost is the price gap. Divide the total gap by it.`,start:`For each pair, the ${pa.replace(/s$/,'')} costs $${c} more.`,
     steps:[[`Find the number of ${pa}. Each one adds $${c} to the gap.`,`${D} ÷ ${c} = ${n}`],[`There are the same number of ${pb}.`,`${n} + ${n} = ${2*n}`]],
     slips:[slip(n,`only the number of ${pa} was given`,`The question asks for ${pa} and ${pb} together.`),slip(D,'the total difference was given','Divide the difference by the price gap.')]});
   }
   const [pa,pb]=m.r.pick([['red','blue'],['long','short'],['thick','thin']]);
   return m.ask({ask:`How many ${pa} ribbons did ${N} cut?`,answer:n,unit:'ribbons',
    context:[`${N} cut the same number of ${pa} ribbons and ${pb} ribbons.`,`Each ${pa} ribbon is ${c} cm longer than each ${pb} ribbon.`,`The ${pa} ribbons are ${D} cm longer than the ${pb} ribbons in all.`],
    clue:`Each pair of ribbons adds ${c} cm to the gap. Divide the total gap by that.`,start:`For each pair of ribbons, the ${pa} one is ${c} cm longer.`,
    steps:[[`Each pair of ribbons makes the gap ${c} cm bigger.`,`${c} cm for 1 pair`],[`Find the number of pairs. This is the number of ${pa} ribbons.`,`${D} ÷ ${c} = ${n}`]],
    slips:[slip(2*n,'both kinds were counted','The question asks for the '+pa+' ribbons only.'),slip(D,'the total gap was given','Divide the total gap by the gap for each ribbon.')]});
  }},
 {id:'p4-n3-digit-cards-condition',family:'read:p4-051',from:[83448,85022],title:'How many numbers can be made with a condition',objective:'Count the numbers that can be made from digit cards when the number must be odd, even or greater than a given number, by filling the restricted place first.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),N=m.r.pick(NAMES),bound=m.r.pick([2,3,4,5]);
   const cards=m.until(()=>m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4).sort((a,b)=>a-b),c=>v===2||c.includes(0));
   const ok=(d:number[])=>d[0]!==0&&(v===0?d[2]%2===1:v===1?d[2]%2===0:d[0]>bound);
   const made=perms(cards).filter(ok).map(p=>p.slice(0,3).join(''));
   const count=new Set(made).size;
   const lastCards=v===2?cards.filter(c=>c>bound):cards.filter(c=>v===0?c%2===1:c%2===0);
   const cond=v===0?'odd':v===1?'even':`greater than ${bound}99`;
   const place=v===2?'hundreds':'ones';
   const working:[string,string][]=[[`The ${place} digit must ${v===2?`be more than ${bound}`:`be ${v===0?'odd':'even'}`}. These cards can go there: ${lastCards.join(', ')}.`,`${lastCards.length} choice${lastCards.length===1?'':'s'}`]];
   working.push(['Make the numbers with the other cards, leaving out any that start with 0.',[...new Set(made)].sort().join(', ')],['Count them.',`${count} numbers`]);
   return m.ask({ask:v===2?`How many different 3-digit numbers greater than ${bound}99 can ${N} make?`:`How many different 3-digit ${cond} numbers can ${N} make?`,answer:count,unit:'numbers',
    context:[`${N} has these number cards: ${cards.join(', ')}.`,'Each card can be used only once in a number. A number cannot start with 0.'],
    clue:'Fill the place with the condition first. Then count the ways to fill the other places, remembering that 0 cannot go first.',start:v===2?`Which cards can go in the hundreds place so that the number is greater than ${bound}99?`:`Which cards can go in the ones place so that the number is ${cond}?`,
    steps:working,
    slips:[slip(24,'all arrangements of 4 cards were counted','The condition limits the cards for one place, and a number has only 3 cards.')].filter(x=>x.value!==count)});
  }},
 {id:'p4-n3-split-cards-difference',family:'read:p4-052',from:[53937,28805],title:'Share digit cards between two numbers',objective:'Decide which cards go into which number so that the difference between a larger and a smaller number is the greatest or the smallest possible.',skillIds:['P4.S.WN.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r);
   const cfg=[{la:4,lb:3,pa:1,pb:0,greatest:true,wa:'4-digit odd',wb:'3-digit even'},{la:5,lb:2,pa:1,pb:0,greatest:false,wa:'5-digit odd',wb:'2-digit even'},{la:4,lb:3,pa:0,pb:1,greatest:false,wa:'4-digit even',wb:'3-digit odd'}][v];
   const solve=(c:number[])=>{let best=-1,ba=0,bb=0;const seen=new Set<string>();for(const p of perms(c)){const key=p.join('');if(seen.has(key))continue;seen.add(key);const a=p.slice(0,cfg.la),b=p.slice(cfg.la);if(a[0]===0||b[0]===0)continue;if(a[a.length-1]%2!==cfg.pa||b[b.length-1]%2!==cfg.pb)continue;const diff=Number(a.join(''))-Number(b.join(''));if(best<0||(cfg.greatest?diff>best:diff<best)){best=diff;ba=Number(a.join(''));bb=Number(b.join(''));}}return {best,ba,bb};};
   const cards=m.until(()=>Array.from({length:7},()=>m.r.int(0,9)),c=>{const cnt=new Map<number,number>();c.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1));return Math.max(...cnt.values())<=2&&c.filter(x=>x%2===1).length>=2&&c.filter(x=>x%2===0).length>=2&&c.filter(x=>x>0).length>=5&&solve(c).best>0;});
   const {best,ba,bb}=solve(cards);
   return m.ask({ask:`What is the ${cfg.greatest?'greatest':'smallest'} possible difference between the two numbers?`,answer:best,
    context:[`${A} and ${B} have 7 number cards: ${[...cards].sort((a,b)=>a-b).join(', ')}.`,`${A} uses ${cfg.la} cards to make a ${cfg.wa} number. ${B} uses the other ${cfg.lb} cards to make a ${cfg.wb} number.`,'Every card is used once. A number cannot start with 0.'],
    clue:cfg.greatest?'Make the first number as big as possible and the second as small as possible. The ones digits must give the right kind of number.':'Make the first number as small as possible and the second as big as possible. The ones digits must give the right kind of number.',
    start:`Choose the ones digits first so that the numbers are ${cfg.pa?'odd':'even'} and ${cfg.pb?'odd':'even'}. Then decide which cards go to which number.`,
    steps:[[`Share the cards so that the first number is as ${cfg.greatest?'big':'small'} as possible and the second is as ${cfg.greatest?'small':'big'} as possible. The ones digits must make the right kinds of number.`,`${A}: ${ba}, ${B}: ${bb}`],['Find the difference.',`${num(ba)} − ${num(bb)} = ${num(best)}`]],
    slips:[]});
  }},
 {id:'p4-n3-clue-true-false',family:'read:p4-053',from:[33886,17649],title:'True, false or not possible to tell about a number',objective:'List the numbers that fit a clue and decide whether a statement is true for all of them, false for all of them, or depends on which one.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const want=['True','False','Not possible to tell'][m.variant(3)];
   const N=m.r.pick(NAMES);
   type Clue={text:string;set:number[];list:string;f?:number};
   const mul=(f:number):Clue=>({f,text:`A number has ${f} as a factor.`,set:[...Array(120)].map((_,i)=>f*(i+1)),list:`${f}, ${2*f}, ${3*f}, ${4*f}, ...`});
   const digits=(text:string,pred:(t:number,o:number)=>boolean):Clue=>{const set=[...Array(90)].map((_,i)=>i+10).filter(n=>pred(Math.floor(n/10),n%10));return {text:`${N} is thinking of a 2-digit number. ${text}`,set,list:set.join(', ')};};
   const clues:Clue[]=[mul(m.r.pick([10,6,8,12,15,20])),mul(m.r.pick([4,5,9,14])),digits('The ones digit is twice the tens digit.',(t,o)=>o===2*t),digits('The tens digit is 3 more than the ones digit.',(t,o)=>t===o+3),digits('The sum of the two digits is 9.',(t,o)=>t+o===9)];
   type St={text:string;test:(n:number)=>boolean};
   const sts:St[]=[...[2,3,4,5,6,8,9,10,12].map(k=>({text:`the number is a multiple of ${k}`,test:(n:number)=>n%k===0})),{text:'the number is an odd number',test:n=>n%2===1},{text:'the number is an even number',test:n=>n%2===0},...[20,30,50].map(g=>({text:`the number is greater than ${g}`,test:(n:number)=>n>g})),...[4,6,8,9,12].map(k=>({text:`${k} is a factor of the number`,test:(n:number)=>n%k===0}))];
   // A statement that only repeats the clue (has 9 as a factor → 9 is a factor) is never asked.
   const verdict=(c:Clue,st:St)=>{if(c.f&&(st.text===`${c.f} is a factor of the number`||st.text===`the number is a multiple of ${c.f}`))return 'same';const t=c.set.filter(st.test).length;return t===c.set.length?'True':t===0?'False':'Not possible to tell';};
   const ok=clues.filter(c=>sts.some(s=>verdict(c,s)===want));
   const clue2=m.r.pick(ok),st=m.r.pick(sts.filter(s=>verdict(clue2,s)===want)),ans=want;
   const fac=/factor/.test(clue2.text),shown=clue2.set.slice(0,6).join(', ');
   const hold=clue2.set.filter(st.test),fail=clue2.set.filter(x=>!st.test(x));
   return m.choose({ask:`Is it true, false or not possible to tell that ${st.text}?`,answer:ans,context:[clue2.text],
    clue:'Think of every number that fits the clue. A statement is true only if it holds for all of them, and false only if it fails for all of them.',start:fac?`Write some numbers that fit the clue: ${shown}, ...`:`List all the numbers that fit the clue: ${clue2.list}.`,
    steps:[[fac?'Write some numbers that fit the clue.':'List all the numbers that fit the clue.',fac?`${shown}, ...`:clue2.list],[ans==='True'?'The statement holds for every one of them.':ans==='False'?'The statement fails for every one of them.':'The statement holds for some of them and fails for others.',ans==='Not possible to tell'?`Holds for ${hold[0]}, fails for ${fail[0]}`:ans]],
    slips:ans==='Not possible to tell'?[slip('True',`one number that fits was tried`,`Try more numbers that fit. The statement must be true for all of them.`),slip('False','one number that fits was tried','Try more numbers that fit. The statement must be false for all of them.')]:[slip('Not possible to tell','the statement was not checked on every number','Check the statement on every number that fits. It may hold for all of them or none of them.')]},['True','False','Not possible to tell'].filter(x=>x!==ans));
  }},
 {id:'p4-n3-three-pair-totals',family:'read:p4-054',from:[14653,115461],title:'Three amounts from the three pair totals',objective:'Add the three pair totals and halve to find the total of all three, then take away a pair total to find the amount left.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),names=m.r.shuffle([...NAMES]).slice(0,3),[A,B,C]=names;
   const money=v!==1,[a,b,c]=m.until(()=>money?[m.r.int(150,900),m.r.int(150,900),m.r.int(150,900)]:[m.r.int(20,120),m.r.int(20,120),m.r.int(20,120)],([x,y,z])=>x!==y&&y!==z&&x!==z),ab=a+b,bc=b+c,ac=a+c,tot=a+b+c,d=m.r.int(20,90);
   const fmt=(n:number)=>money?`$${num(n)}`:`${n} points`;
   const lines=money?[`${A} and ${B} have ${fmt(ab)} in all.`,`${B} and ${C} have ${fmt(bc)} in all.`,`${A} and ${C} have ${fmt(ac)} in all.`]:[`${A} and ${B} scored ${fmt(ab)} together.`,`${B} and ${C} scored ${fmt(bc)} together.`,`${A} and ${C} scored ${fmt(ac)} together.`];
   const steps:[string,string][]=[['Add the three pair totals. Each person is counted twice.',`${num(ab)} + ${num(bc)} + ${num(ac)} = ${num(2*tot)}`],['Halve it to find the total of all three.',`${num(2*tot)} ÷ 2 = ${num(tot)}`],[`Take away the pair that does not have ${C}.`,`${num(tot)} − ${num(ab)} = ${num(c)}`]];
   const slips=[slip(2*tot,'the total was not halved','Each person was counted twice. Halve the sum of the pair totals.'),slip(tot,'the total of all three was given','Take away the pair that does not include '+C+'.')];
   if(v===2)return m.ask({ask:`How much money will ${C} have after earning $${d} more?`,answer:c+d,unit:'dollars',context:lines,
    clue:'Each person is in two of the pairs. Add the pair totals and halve to find all three together.',start:`Add ${num(ab)}, ${num(bc)} and ${num(ac)}. Then halve.`,steps:[...steps,['Add the extra.',`${num(c)} + ${d} = ${num(c+d)}`]],slips:[...slips,slip(c,'the extra was left out',`${C} earns $${d} more.`)]});
   return m.ask({ask:money?`How much money does ${C} have?`:`How many points did ${C} score?`,answer:c,unit:money?'dollars':'points',context:lines,
    clue:'Each person is in two of the pairs. Add the pair totals and halve to find all three together.',start:`Add ${num(ab)}, ${num(bc)} and ${num(ac)}. Then halve.`,steps,slips});
  }},
 {id:'p4-n3-number-and-its-multiple',family:'read:p4-061',from:[108708,10906],title:'A number compared with a multiple of itself',objective:'Treat the unknown as one unit and use the difference between the units, or the net change, to find it.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),N=m.r.pick(NAMES);
   if(v===0){
    const k=m.r.int(2,5),x=m.r.int(20,150),r=m.r.int(5,Math.min(60,x-5)),b=r+(k-1)*x,net=b-r,story=m.r.int(0,1)===0;
    return m.ask({ask:story?'How many passengers were on the train at first?':`How many stickers did ${N} have at first?`,answer:x,unit:story?'passengers':'stickers',
     context:story?['There were some passengers on a train.',`At a station, ${r} passengers got off and ${b} passengers got on.`,`Then there were ${k} times as many passengers as at first.`]:[`${N} had some stickers.`,`${N} gave away ${r} stickers and then bought ${b} more stickers.`,`Now ${N} has ${k} times as many stickers as at first.`],
     clue:'Find the net change first. It is the difference between the units.',start:`Some were taken away and some were added. What is the change in the number?`,
     steps:[['Find the net change.',`${b} − ${r} = ${net}`],[`At first there was 1 unit. Now there are ${k} units, so the change is ${k-1} unit${k>2?'s':''}.`,`${k-1} unit${k>2?'s':''} = ${net}`],['Find 1 unit.',`${net} ÷ ${k-1} = ${x}`]],
     slips:[slip(net,'the net change was given','That is the change. Find the number at first.'),slip(Math.round(b/k),'the number added was divided by the multiple',`Take away the ${r} first, then use the units.`)]});
   }
   if(v===1){
    const k=m.r.int(2,5),x=2*m.r.int(5,30),g=(2*k-1)*x/2;
    return m.ask({ask:'What is the number?',answer:x,context:[`${k} times a number is greater than half of the number by ${g}.`],
     clue:'Call the number 1 unit. Find how many units the difference is.',start:`${k} units is more than half a unit by ${g}.`,
     steps:[[`The difference is ${k} units take away half a unit.`,`${k} − 1/2 = ${k-0.5} units`],[`So ${k-0.5} units = ${g}. Find half a unit.`,`${g} ÷ ${2*k-1} = ${g/(2*k-1)}`],['The number is 1 unit, which is two halves.',`${g/(2*k-1)} × 2 = ${x}`]],
     slips:[slip(g/k,'only the units were divided, ignoring half','Half the number is taken away. The difference is less than '+k+' units.'),slip(g/(2*k-1),'half the number was given','That is half the number. Find the whole number.')]});
   }
   const k=m.r.int(3,8),x=m.r.int(12,120),g=(k-1)*x;
   return m.ask({ask:'What is the number?',answer:x,context:[`${k} times a number is ${g} more than the number.`],
    clue:'Call the number 1 unit. The difference between the units is the number given.',start:`${k} units is ${g} more than 1 unit.`,
    steps:[['Find the difference in units.',`${k} − 1 = ${k-1} units`],[`${k-1} units = ${g}. Find 1 unit.`,`${g} ÷ ${k-1} = ${x}`]],
    slips:[slip(g/k,'the difference was divided by the multiple',`The difference is ${k-1} units, not ${k}.`),slip(g,'the difference was given','That is how much more. Find 1 unit.')]});
  }},
];
export default define(4,PATTERNS);
