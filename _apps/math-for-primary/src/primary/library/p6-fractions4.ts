import {define,type Maker,type Pattern} from './define';
import {fraction,gcd,plain,two,NAMES} from '../core/kit';

const FRAC=['P5.S.FRAC.05','P5.S.FRAC.06'];
const slip=(value:string|number,s:string,say:string)=>({value,slip:s,say});
const isInt=(x:number)=>Math.abs(x-Math.round(x))<1e-9;
const three=(m:Maker):[string,string,string]=>{const a=m.r.pick(NAMES),b=m.r.pick(NAMES.filter(n=>n!==a)),c=m.r.pick(NAMES.filter(n=>n!==a&&n!==b));return [a,b,c];};

const PATTERNS:Pattern[]=[
 {id:'p6-two-days-then-fixed-items',family:'fractions:F030',from:[100303],title:'The same fraction twice, an extra amount, then equal parts',objective:'Use the parts spent on two days and the equal parts at the end to find the whole amount.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[who]=two(m.r);
   const d=m.until(()=>{
    const [a,b]=m.r.pick([[1,3],[1,4],[1,5],[1,6],[2,7],[2,9]]),T=b*m.r.int(v?6:10,v?30:60),first=a*T/b,more=m.r.int(v?2:4,v?20:30),rest=T-2*first-more,k=m.r.pick([2,3,4,5,6,8]);
    return {a,b,T,first,more,rest,k,c:rest/k};
   },x=>x.rest>0&&isInt(x.c)&&x.c>=(v?2:5)&&x.c<=(v?30:40)&&x.first>x.more/2);
   const {a,b,T,more,rest,k,c}=d,fr=`${a}/${b}`,left=rest+more,units=b-2*a,one=left/units;
   const ctx=v?[`${who} cut a roll of ribbon. ${who} used ${fr} of the roll for a gift on Saturday.`,`On Sunday ${who} used ${more} m more than on Saturday.`,`On Monday ${who} cut all the ribbon that was left into ${k} equal pieces of ${c} m each.`]
    :[`${who} spent ${fr} of an allowance on Monday.`,`On Tuesday ${who} spent $${more} more than on Monday.`,`On Wednesday ${who} spent all the money that was left on ${k} books costing $${c} each.`];
   return m.ask({ask:v?'How long was the roll of ribbon?':'How much was the allowance?',answer:T,unit:v?'m':'dollars',context:ctx,
    clue:`The first two amounts are the same fraction of the whole, and the second has a fixed extra. Take away both fraction parts and the extra, and what is left is the last amount.`,
    start:`The last day was ${k} × ${c} = ${rest}. Add the extra ${more} to find what the two equal fractions leave out.`,
    steps:[['Find the amount on the last day.',`${k} × ${c} = ${rest}`],[`The extra ${more} is in the second amount only. Add it to the last day.`,`${rest} + ${more} = ${left}`],[`This ${left} is what is left when two parts of ${fr} are taken from the whole: ${b} − ${2*a} = ${units} out of ${b} equal parts.`,`${units} parts = ${left}`],['Find 1 part.',`${left} ÷ ${units} = ${plain(one)}`],['The whole has '+b+' parts.',`${plain(one)} × ${b} = ${T}`]],
    slips:[slip(rest/units*b,'the extra amount was forgotten','The second amount was also '+more+' more. Add it to the last day before dividing.'),slip(left/(b-a)*b,'only one fraction part was taken out','The fraction was used for both amounts. Take it out twice.'),slip(left,'the last two amounts were not turned into the whole',`That is only ${units} parts out of ${b}. Find the whole.`)]});
  }},
 {id:'p6-half-transfer-box',family:'fractions:F045',from:[86426],title:'A box shared, then half passed on',objective:'Work backwards from what is left after one child gives half to another, or work forwards to compare the two children.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[x,y]=two(m.r),thing=m.r.pick(['marbles','stickers','beads','cards']);
   const d=m.until(()=>{
    const b=m.r.pick([3,4,5,6,8]),a=m.r.int(1,b-1),k=m.r.int(2,16),S=m.r.int(5,60),W=b*k,D=a*k;
    return {a,b,k,S,W,D,E:(S+D)/2,ted:S+W-D+(S+D)/2};
   },z=>gcd(z.a,z.b)===1&&isInt(z.E)&&z.E>0&&z.W>=24&&z.W<=300&&(v?gcd(z.E,z.ted)>1&&z.E!==z.ted:true));
   const {a,b,S,W,D,E,ted}=d,fr=`${a}/${b}`;
   const ctx=[`${x} and ${y} each had ${S} ${thing} at first.`,`Their father had a box of ${thing}. He gave ${fr} of the ${thing} in the box to ${x} and the rest to ${y}.`,`Then`];
   ctx[2]=`Then ${x} gave half of the ${thing} that ${x} had to ${y}.`;
   if(!v)return m.ask({ask:`How many ${thing} were in the box?`,answer:W,context:[...ctx,`${x} had ${E} ${thing} in the end.`],
    clue:'Giving away half leaves half. So double the amount at the end to find what the child had before giving.',
    start:`${x} had ${E} ${thing} in the end. Before giving half away, ${x} had 2 × ${E}.`,
    steps:[[`${x} kept half. Double the amount in the end.`,`2 × ${E} = ${2*E}`],[`Take away the ${S} ${thing} that ${x} had at first. The rest came from the box.`,`${2*E} − ${S} = ${D}`],[`This ${D} is ${fr} of the box. Find 1 part.`,`${D} ÷ ${a} = ${D/a}`],[`The whole box has ${b} parts.`,`${D/a} × ${b} = ${W}`]],
    slips:[slip(2*E-S,'the share for one child was given','That is only the part of the box that went to '+x+'. It is '+fr+' of the box.'),slip((E-S)/a*b,'the amount was not doubled first',`${x} gave half away, so ${E} is only half of what ${x} had before.`),slip(2*E/a*b,'the first amount was not taken away',`${x} already had ${S} before the box was shared.`)]});
   const g=gcd(E,ted);
   return m.ask({ask:`What fraction of ${y}’s ${thing} in the end did ${x} have? Give your answer in its simplest form.`,answer:fraction(E,ted),context:[...ctx.slice(0,1),`Their father had a box of ${W} ${thing}. He gave ${fr} of the ${thing} in the box to ${x} and the rest to ${y}.`,ctx[2]],extra:{requireSimplified:true},
    clue:'Find how many each child has in the end. Then write one as a fraction of the other and simplify.',
    start:`The box gave ${x} ${fr} of ${W} ${thing}.`,
    steps:[[`Find the share of the box that went to ${x}.`,`${fr} × ${W} = ${D}`],[`The rest of the box went to ${y}.`,`${W} − ${D} = ${W-D}`],[`${x} then had ${S} + ${D} = ${S+D}. ${x} gave half away and kept half.`,`${S+D} ÷ 2 = ${E}`],[`${y} had ${S} + ${W-D} and then received ${E}.`,`${S} + ${W-D} + ${E} = ${ted}`],[`Write ${x}’s amount as a fraction of ${y}’s and simplify.`,`${E}/${ted} = ${E/g}/${ted/g}`]],
    slips:[slip(fraction(E,S+W-D),`${y} was not given the half from ${x}`,`${y} also received half of ${x}’s ${thing}. Add them.`),slip(fraction(ted,E),'the fraction was upside down',`The fraction is ${x}’s amount out of ${y}’s amount.`),slip(`${E}/${ted}`,'the fraction was not simplified','Divide the top and the bottom by the same number until you cannot.')]});
  }},
 {id:'p6-three-gifts-two-gaps',family:'fractions:F046',from:[96854],title:'Two give equal fractions to a third; find the total',objective:'Use units to follow equal fractional gifts to a third person and find the total from the gaps at the end.',skillIds:['P6.S.RATIO.02','P5.S.FRAC.06'],
  make:m=>{
   const [A,B,C]=three(m);
   const d=m.until(()=>{
    const r=m.r.pick([2,3,4]),n=m.r.int(3,8),w=m.r.int(1,3),u=n*w,a=m.r.int(1,r*n-1),Cm=n*u,Am=a*u,Bm=(r*n-a)*u;
    const Cend=Cm+(Am+Bm)/n,x=Cend-(Am-Am/n),y=Cend-(Bm-Bm/n);
    return {r,n,u,a,Cm,Am,Bm,x,y,total:Am+Bm+Cm,k:2*n+3*r-r*n};
   },z=>z.k>0&&z.x>0&&z.y>0&&z.a*2!==z.r*z.n&&z.total<=700&&z.total>=80);
   const {r,n,x,y,total,k}=d,times=r===2?'twice':`${r} times`;
   return m.ask({ask:'How much money did the three of them have altogether at first?',answer:total,unit:'dollars',
    context:[`The sum of ${A}’s and ${B}’s money was ${times} as much as ${C}’s money.`,`${A} and ${B} each gave 1/${n} of their money to ${C}.`,`${C} then had $${x} more than ${A} and $${y} more than ${B}.`],
    clue:'Let the gifts be units. Show each person’s money at first and in the end with the same unit. The two gaps give the number of units.',
    start:`Let ${C}’s money at first be ${n} units, so that 1/${n} of it is 1 unit.`,
    steps:[[`${C} had ${n} units. ${A} and ${B} together had ${times} that.`,`${r} × ${n} = ${r*n} units`],[`Each gave 1/${n} of their money, so together they gave 1/${n} of ${r*n} units.`,`${r*n} ÷ ${n} = ${r} units`],[`${C} then had ${n} + ${r} = ${n+r} units. ${A} and ${B} together had ${r*n} − ${r} = ${r*n-r} units.`,`${n+r} units and ${r*n-r} units`],[`${C} had $${x} more than ${A} and $${y} more than ${B}. Add the two gaps. This is ${C}’s money twice, less ${A}’s and ${B}’s together.`,`2 × ${n+r} − ${r*n-r} = ${k} units = ${x} + ${y} = ${x+y}`],['Find 1 unit.',`${x+y} ÷ ${k} = ${plain((x+y)/k)}`],[`Altogether they had ${r} + 1 = ${r+1} times ${C}’s money, which is ${(r+1)*n} units.`,`${(r+1)*n} × ${plain((x+y)/k)} = ${total}`]],
    slips:[slip((x+y)/k*(r+1)*n/2,'the two gaps were averaged','Add the gaps instead. Together they show twice '+C+'’s money minus what the other two have.'),slip((x+y)/k,'the value of 1 unit was given','Now multiply by the number of units in all the money.'),slip((x+y)/k*r*n,`${C}’s money was left out`,`The total includes ${C}’s money too.`)]});
  }},
 {id:'p6-ratio-two-removals-percent',family:'fractions:F047',from:[100314],title:'Fraction and fixed removals that leave a percentage',objective:'Use units for a starting ratio, follow the fractional and fixed removals, and use the final percentage to find the starting amount.',skillIds:['P6.S.RATIO.02','P6.S.PCT.01'],
  make:m=>{
   const [c1,c2,thing]=m.r.pick([['red','blue','marbles'],['green','yellow','beads'],['white','black','buttons']]);
   const d=m.until(()=>{
    const [p,q]=m.r.pick([[2,3],[3,4],[3,5],[2,5],[4,5]]),[fr1,fr2]=m.r.pick([[[1,4],[1,3]],[[1,3],[1,2]],[[1,5],[1,4]],[[1,2],[1,5]],[[1,4],[1,2]]]) as [number,number][],pct=m.r.pick([20,25,40,50,75]),U=m.r.int(3,40),
     R=p*U,B=q*U,R1=R-R*fr1[0]/fr1[1],B1=B-B*fr2[0]/fr2[1],y=m.r.int(4,60),x=R1-pct*(B1-y)/100;
    return {p,q,fr1,fr2,pct,U,R,B,R1,B1,x,y,coef:p*(1-fr1[0]/fr1[1])-pct/100*q*(1-fr2[0]/fr2[1])};
   },z=>isInt(z.R1)&&isInt(z.B1)&&isInt(z.x)&&z.x>=5&&z.B1-z.y>=10&&Math.abs(z.coef)>1e-9&&z.R<=400&&z.B<=400&&z.R1-z.x>0);
   const {p,q,fr1,fr2,pct,U,R,x,y,coef}=d,f1=`${fr1[0]}/${fr1[1]}`,f2=`${fr2[0]}/${fr2[1]}`,rhs=x-pct/100*y;
   return m.ask({ask:`How many ${c1} ${thing} were in the box at first?`,answer:R,
    context:[`A box had some ${c1} ${thing} and some ${c2} ${thing}. The number of ${c1} ${thing} was ${p}/${q} of the number of ${c2} ${thing}.`,`On Monday, ${f1} of the ${c1} ${thing} and ${f2} of the ${c2} ${thing} were taken out.`,`On Tuesday, ${x} more ${c1} ${thing} and ${y} more ${c2} ${thing} were taken out. The number of ${c1} ${thing} left was ${pct}% of the number of ${c2} ${thing} left.`],
    clue:'Use units for the first ratio. After each removal write the amounts in units and in numbers. The percentage links the two groups at the end.',
    start:`${c1[0].toUpperCase()+c1.slice(1)} ${thing} at first: ${p} units. ${c2[0].toUpperCase()+c2.slice(1)} ${thing} at first: ${q} units.`,
    steps:[[`After Monday, the ${c1} ${thing} are ${fraction(fr1[1]-fr1[0],fr1[1])} of ${p} units. The ${c2} ${thing} are ${fraction(fr2[1]-fr2[0],fr2[1])} of ${q} units.`,`${plain(p*(1-fr1[0]/fr1[1]))} units and ${plain(q*(1-fr2[0]/fr2[1]))} units`],[`At the end, ${c1} left = ${pct}% of ${c2} left.`,`${plain(p*(1-fr1[0]/fr1[1]))} units − ${x} = ${pct}% × (${plain(q*(1-fr2[0]/fr2[1]))} units − ${y})`],[`${pct}% of the units on the right is ${plain(pct/100*q*(1-fr2[0]/fr2[1]))} units. ${pct}% of ${y} is ${plain(pct/100*y)}. Compare the units.`,`${plain(Math.abs(coef))} units = ${plain(Math.abs(rhs))}`],['Find 1 unit.',`${plain(Math.abs(rhs))} ÷ ${plain(Math.abs(coef))} = ${U}`],[`The ${c1} ${thing} at first were ${p} units.`,`${p} × ${U} = ${R}`]],
    slips:[slip(U,'the value of 1 unit was given',`The question asks for the ${c1} ${thing}, which is ${p} units.`),slip(q*U,`the ${c2} ${thing} were found instead`,`That is the number of ${c2} ${thing}. Find the ${c1} ones.`)]});
  }},
 {id:'p6-least-days-reverse-reading',family:'fractions:F009',from:[59395],title:'Pages in a book from two days of reading, then the least days',objective:'Work backwards from the pages left to the whole book, then divide by the most that can be read in a day and round up.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r);
   const d=m.until(()=>{
    const b1=m.r.pick([3,4,5,6]),a1=m.r.int(1,b1-1),b2=m.r.pick([2,3,4,5]),a2=m.r.int(1,b2-1),T=b1*m.r.int(8,50),p=v?0:m.r.int(4,30),c=m.r.int(12,30);
    const r1=T-a1*T/b1-p,L=r1-a2*r1/b2;
    return {b1,a1,b2,a2,T,p,c,r1,L};
   },z=>gcd(z.a1,z.b1)===1&&gcd(z.a2,z.b2)===1&&isInt(z.r1)&&isInt(z.L)&&z.L>0&&z.L<=90&&z.T>=100&&z.T<=400&&z.T%z.c!==0&&z.T/z.c>=4);
   const {b1,a1,b2,a2,T,p,c,r1,L}=d,days=Math.ceil(T/c),f1=`${a1}/${b1}`,f2=`${a2}/${b2}`;
   const left=`${L} ${L===1?'page':'pages'}`;
   return m.ask({ask:`What is the least number of days ${b} needs to finish the book?`,answer:days,unit:'days',
    context:[`${a} and ${b} each have a book with the same number of pages.`,`On the first day, ${a} read ${f1} of the book${p?` and ${p} more pages`:''}. On the second day, ${a} read ${f2} of the pages that were left and had ${left} still to read.`,`${b} can read at most ${c} pages a day.`],
    clue:`Work backwards from the pages left. Find the pages in the whole book. Divide by the most pages that can be read in a day, and round up, because a part of a day still counts as a day.`,
    start:`After the second day, ${L} pages were left. That is ${fraction(b2-a2,b2)} of the pages left after the first day.`,
    steps:[[`${L} pages are ${b2-a2} out of ${b2} equal parts of the pages left after the first day. Find 1 part.`,`${L} ÷ ${b2-a2} = ${L/(b2-a2)}`],[`The pages left after the first day have ${b2} parts.`,`${L/(b2-a2)} × ${b2} = ${r1}`],...(p?[[`Add back the ${p} extra pages read on the first day. This is the part of the book that was not ${f1}.`,`${r1} + ${p} = ${r1+p}`] as [string,string]]:[]),[`That is ${b1-a1} out of ${b1} equal parts of the book. Find 1 part, then the whole.`,`${r1+p} ÷ ${b1-a1} × ${b1} = ${T}`],[`Divide by the pages ${b} can read each day. ${T} ÷ ${c} is between ${Math.floor(T/c)} and ${Math.ceil(T/c)}, so round up.`,`${T} ÷ ${c} → ${days}`]],
    slips:[slip(Math.floor(T/c),'the answer was rounded down',`${b} would still have some pages left after ${Math.floor(T/c)} days. Round up.`),slip(Math.ceil((r1+p)/c),'the first day’s reading was left out','The pages read on the first day are also part of the book.'),slip(Math.ceil(L/c),'only the pages left on the second day were used','Find the pages in the whole book first.')]});
  }},
 {id:'p6-age-from-fraction',family:'fractions:F048',from:[65473],title:'An age that is a fraction of another age',objective:'Find a current age from a fraction of it and then find the age after some years.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r);
   const d=m.until(()=>{const [p,q]=m.r.pick([[1,3],[1,4],[1,5],[2,5],[2,7],[3,8],[3,7]]),young=m.r.int(5,16),k=m.r.int(3,Math.min(12,young-2));return {p,q,young,k,old:young*q/p};},z=>isInt(z.old)&&z.old>=24&&z.old<=52&&z.old-z.young>=18);
   const {p,q,young,k,old}=d,fr=`${p}/${q}`;
   if(!v)return m.ask({ask:`How old will ${b}’s mother be in ${k} years’ time?`,answer:old+k,unit:'years old',context:[`${b} is ${young} years old.`,`${b}’s age is ${fr} of ${b}’s mother’s age now.`],
    clue:'The child’s age is a fraction of the mother’s age. Use it to find the mother’s age now, then add the years.',start:`${young} years is ${p} out of ${q} equal parts of the mother’s age.`,
    steps:[[`${young} years is ${p} part${p>1?'s':''} out of ${q}. Find 1 part.`,`${young} ÷ ${p} = ${young/p}`],[`The mother’s age now is ${q} parts.`,`${young/p} × ${q} = ${old}`],[`Add the years to find her age then.`,`${old} + ${k} = ${old+k}`]],
    slips:[slip(old,'the years were not added',`That is her age now. Add ${k} years.`),slip(young*p/q+k,'the child’s age was multiplied by the fraction',`The child’s age is the fraction of the mother’s age, not the other way round.`),slip(young+k,'the age of the child in the future was given',`The question asks about the mother.`)]});
   return m.ask({ask:`How old was ${a} ${k} years ago?`,answer:young-k,unit:'years old',context:[`${a}’s father is ${old} years old now.`,`${a}’s age now is ${fr} of ${a}’s father’s age.`].map(s=>s),
    clue:'Find the child’s age now as a fraction of the father’s age. Then go back the years.',start:'The fraction says how many equal parts the father’s age has. Divide his age by that number first.',
    steps:[[`Find 1 part of the father’s age.`,`${old} ÷ ${q} = ${old/q}`],[`${a}’s age now is ${p} part${p>1?'s':''}.`,`${old/q} × ${p} = ${young}`],[`Go back ${k} years.`,`${young} − ${k} = ${young-k}`]],
    slips:[slip(young,'the years were not taken away',`That is ${a}’s age now. Go back ${k} years.`),slip(old-k,'the father’s age ago was given',`The question asks about ${a}.`),slip(young+k,'the years were added','Ago means in the past. Take the years away.')]});
  }},
 {id:'p6-decimal-between-two',family:'decimals:F009',from:[25485],title:'A decimal between two decimals',objective:'Pick the one decimal that lies strictly between two given decimals.',skillIds:['P4.S.DEC.02'],
  make:m=>{
   const v=m.variant(2),dp=v?2:1,scale=v?100:10;
   const lowI=m.until(()=>m.r.int(v?120:12,v?980:98),()=>true);
   const low=lowI/scale,high=(lowI+1)/scale,k=m.r.int(1,9),ans=(lowI*10+k)/(scale*10);
   const fmt=(x:number)=>x.toFixed(dp+1),f2=(x:number)=>x.toFixed(dp);
   const wr=[f2(low),f2(high),fmt(low-k/(scale*10)),fmt(high+k/(scale*10))].filter(x=>{const n=Number(x);return n<=low||n>=high;});
   return m.choose({ask:`Which of these numbers is greater than ${f2(low)} and less than ${f2(high)}?`,answer:fmt(ans),
    clue:`Write both numbers with one more decimal place. Then look for a number that sits in between.`,start:`${f2(low)} is ${fmt(low)} and ${f2(high)} is ${fmt(high)}. Which choice is bigger than the first and smaller than the second?`,
    steps:[['Write both numbers with one more decimal place.',`${f2(low)} = ${fmt(low)} and ${f2(high)} = ${fmt(high)}`],['Compare each choice with them.',`${fmt(low)} < ${fmt(ans)} < ${fmt(high)}`]],
    slips:[slip(f2(low),'the smaller number was chosen','It must be greater than that number, not equal to it.'),slip(f2(high),'the larger number was chosen','It must be less than that number, not equal to it.')]},wr,4);
  }},
];
export default define(6,PATTERNS);
