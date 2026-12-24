import {define,type Pattern} from './define';
import {NAMES,gcd,num,plain,type Slip} from '../core/kit';

/** Dollars from a whole number of cents: $12, $3.50. */
const fm=(x:number)=>{const c=Math.round(x*100);return '$'+(c%100?(c/100).toFixed(2):num(c/100));};
const W:Record<number,string>={5:'five',10:'ten',20:'twenty',50:'fifty'};
const cents=(c:number)=>Number((c/100).toFixed(2));
const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});

const PATTERNS:Pattern[]=[
 {id:'p6-pct3-simple-interest',family:'percentage:F023',from:[33794],title:'Simple interest in a bank',objective:'Use the interest rate per year and the number of years to find interest, a total, the money put in, or the rate.',skillIds:['P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(4),A=m.r.pick(NAMES),P=m.r.pick([200,300,400,500,600,800,1000,1200,1500,2000,2500,3000,4000,5000]),r=m.r.int(v===3?2:1,6),N=m.r.int(2,5),yearly=P*r/100,I=yearly*N;
   const rule='Simple interest means the same interest is paid every year, worked out on the money put in at first.';
   if(v===0)return m.ask({ask:`How much interest does ${A} earn in ${N} years?`,answer:I,unit:'dollars',context:[`${A} puts ${fm(P)} in a bank. The bank pays simple interest at ${r}% per year. ${rule}`],
    clue:'Find the interest for one year first. The same amount is paid each year.',start:`Find ${r}% of ${fm(P)}.`,
    steps:[['Find the interest for one year.',`${r}/100 × ${P} = ${plain(yearly)}`],[`Multiply by the number of years.`,`${plain(yearly)} × ${N} = ${plain(I)}`]],
    slips:[sl(yearly,'only one year of interest was found',`That is the interest for 1 year. ${A} keeps the money for ${N} years.`),sl(P+I,'the money put in was added','That is the total in the bank. The question asks for the interest only.')]});
   if(v===1)return m.ask({ask:`How much money is in the bank after ${N} years? ${A} takes out nothing.`,answer:P+I,unit:'dollars',context:[`${A} puts ${fm(P)} in a bank. The bank pays simple interest at ${r}% per year. ${rule}`],
    clue:'Find all the interest first, then add the money put in at first.',start:`Find ${r}% of ${fm(P)}. That is the interest for 1 year.`,
    steps:[['Find the interest for one year.',`${r}/100 × ${P} = ${plain(yearly)}`],['Find the interest for all the years.',`${plain(yearly)} × ${N} = ${plain(I)}`],['Add the money put in at first.',`${P} + ${plain(I)} = ${plain(P+I)}`]],
    slips:[sl(I,'only the interest was given','That is only the interest. Add the money put in at first.'),sl(P+yearly,'only one year of interest was added',`That adds 1 year of interest. There are ${N} years.`)]});
   if(v===2)return m.ask({ask:`How much money did ${A} put in the bank at first?`,answer:P,unit:'dollars',context:[`${A} puts some money in a bank. The bank pays simple interest at ${r}% per year. ${rule}`,`After ${N} years the interest is ${fm(I)}.`],
    clue:'Find the interest for one year. That is the given percentage of the money put in.',start:`Divide ${fm(I)} by ${N} to find the interest for 1 year.`,
    steps:[['Find the interest for one year.',`${plain(I)} ÷ ${N} = ${plain(yearly)}`],[`${r}% of the money is ${fm(yearly)}. Find 1%.`,`${plain(yearly)} ÷ ${r} = ${plain(yearly/r)}`],['Find 100%.',`${plain(yearly/r)} × 100 = ${plain(P)}`]],
    slips:[sl(I*100/r,'the number of years was ignored',`That works as if the interest was for 1 year. It was paid over ${N} years.`),sl(yearly,'the interest for one year was given','That is the interest for 1 year, which is only r% of the money.'.replace('r%',`${r}%`))]});
   return m.ask({ask:'What is the interest rate per year? Give your answer as a percentage.',answer:r,unit:'%',context:[`${A} puts ${fm(P)} in a bank. The bank pays simple interest every year. ${rule}`,`After ${N} years the interest is ${fm(I)}.`],
    clue:'Find the interest for one year, then write it as a percentage of the money put in.',start:`Divide ${fm(I)} by ${N} to find the interest for 1 year.`,
    steps:[['Find the interest for one year.',`${plain(I)} ÷ ${N} = ${plain(yearly)}`],['Write it as a percentage of the money put in.',`${plain(yearly)} ÷ ${P} × 100 = ${r}%`]],
    slips:[sl(r*N,'the number of years was ignored',`That is the rate for all ${N} years together. The question asks for the rate per year.`)]});
  }},
 {id:'p6-pct3-percent-and-fixed',family:'percentage:F013',from:[54491],title:'A percentage off and a fixed amount off',objective:'Reverse or add up a percentage reduction and a fixed reduction, taken in the order given.',skillIds:['P6.S.PCT.01','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(4),A=m.r.pick(NAMES),d=m.r.pick([10,20,25,30,40,50]),f=m.r.int(1,6),orig=m.r.int(2,6)*20,n=m.r.int(2,6);
   const [item,items]=m.r.pick([['jacket','jackets'],['school bag','school bags'],['pair of shoes','pairs of shoes'],['pair of jeans','pairs of jeans']]);
   const sale=orig*(100-d)/100;
   if(v<2){
    const pctFirst=v===0,each=pctFirst?sale-f:(orig-f)*(100-d)/100,total=each*n;
    return m.ask({ask:`What was the original price of one ${item}?`,answer:orig,unit:'dollars',
     context:[pctFirst?`A shop took ${d}% off the price of each ${item}. It then took a further ${fm(f)} off each ${item}.`:`A shop first took ${fm(f)} off the price of each ${item}. It then took ${d}% off the new price.`,`${A} bought ${n} ${items} and paid ${fm(total)}.`],
     clue:'Work backwards. Undo the last reduction first.',start:`Find what ${A} paid for one ${item}: ${fm(total)} ÷ ${n}.`,
     steps:pctFirst?[['Find the price paid for one.',`${total} ÷ ${n} = ${plain(each)}`],[`Undo the ${fm(f)} taken off. This is the price after the ${d}% discount.`,`${plain(each)} + ${f} = ${plain(sale)}`],[`The price after the discount is ${100-d}% of the original. Find 1%.`,`${plain(sale)} ÷ ${100-d} = ${plain(sale/(100-d))}`],['Find 100%.',`${plain(sale/(100-d))} × 100 = ${orig}`]]
      :[['Find the price paid for one.',`${total} ÷ ${n} = ${plain(each)}`],[`The price paid is ${100-d}% of the price after ${fm(f)} was taken off. Find 1%.`,`${plain(each)} ÷ ${100-d} = ${plain(each/(100-d))}`],['Find 100%.',`${plain(each/(100-d))} × 100 = ${plain(orig-f)}`],[`Add back the ${fm(f)}.`,`${plain(orig-f)} + ${f} = ${orig}`]],
     slips:pctFirst?[sl(each*100/(100-d)+f,'the steps were undone in the wrong order','The last reduction must be undone first. Add back the fixed amount, then work out 100%.'),sl(sale/(100-d)*100-f,'the fixed amount was taken away instead of added back','The fixed amount was taken off the price. To go back, add it.')]
      :[sl(each*100/(100-d),'the fixed amount was not added back',`That is the price before the ${d}% was taken off. Add back the ${fm(f)} as well.`),sl(each+f,'only the fixed amount was added back','The percentage was also taken off. Undo it by finding 100%.')]});
   }
   const pcs=v===3;
   const U=m.until(()=>{const o=m.r.int(2,10)*20,dd=m.r.pick([10,20,25,30,40,50]),ff=m.r.int(2,10),s=o*(100-dd)/100,t=o-s+ff;return {o,dd,ff,s,t};},x=>!pcs||((x.t*100)%x.o===0&&x.t*100/x.o!==100-x.dd&&x.t*100/x.o<100));
   const ctx=[`A ticket was sold at a discount of ${U.dd}%. The sale price was ${fm(U.s)}.`,`${A} could get a further ${fm(U.ff)} off the sale price by showing a student card.`];
   if(!pcs)return m.ask({ask:`What was the total discount in dollars for a ticket bought with the student card?`,answer:U.t,unit:'dollars',context:ctx,
    clue:'Find the original price first. The total discount is the money taken off in both steps.',start:`The sale price is ${100-U.dd}% of the original price.`,
    steps:[['Find 1% of the original price.',`${plain(U.s)} ÷ ${100-U.dd} = ${plain(U.s/(100-U.dd))}`],['Find the original price.',`${plain(U.s/(100-U.dd))} × 100 = ${U.o}`],['Find the first discount.',`${U.o} − ${plain(U.s)} = ${plain(U.o-U.s)}`],['Add the further discount.',`${plain(U.o-U.s)} + ${U.ff} = ${plain(U.t)}`]],
    slips:[sl(U.o-U.s,'the further discount was left out','Add the further discount to the first discount.'),sl(U.ff+U.s*U.dd/100,'the discount was found from the sale price',`${U.dd}% was taken off the original price, not the sale price.`)]});
   return m.ask({ask:'What percentage of the original price was the total discount for a ticket bought with the student card?',answer:U.t*100/U.o,unit:'%',context:ctx,
    clue:'Find the original price and the total discount first. Then write the discount as a percentage of the original price.',start:`The sale price is ${100-U.dd}% of the original price.`,
    steps:[['Find 1% of the original price.',`${plain(U.s)} ÷ ${100-U.dd} = ${plain(U.s/(100-U.dd))}`],['Find the original price.',`${plain(U.s/(100-U.dd))} × 100 = ${U.o}`],['Find the total discount.',`${U.o} − ${plain(U.s)} + ${U.ff} = ${plain(U.t)}`],['Write it as a percentage of the original price.',`${plain(U.t)} ÷ ${U.o} × 100 = ${plain(U.t*100/U.o)}%`]],
    slips:[sl(U.dd+U.ff,'the dollars were added to the percentage','A dollar amount cannot be added to a percentage. Find the total discount in dollars first.'),sl(U.t*100/U.s,'the sale price was used as the whole','Compare the discount with the original price, not the sale price.')]});
  }},
 {id:'p6-pct3-coins-after-spending',family:'money:F012',from:[4318],title:'Coins left after spending, compared with another person',objective:'Find the value left after some coins are spent, then use the difference to count another person’s coins.',skillIds:['P4.S.DEC.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),pair=m.r.pick([[50,10],[50,20],[20,10],[10,5]]),[B,S]=pair,other=m.r.pick(NAMES.filter(n=>n!==A));
   const {nb,ns,T,remaining,Dc}=m.until(()=>{const nb=m.r.int(3,20),ns=m.r.int(5,30),T=m.r.int(10,70),remaining=v===0?ns*S:nb*B,Dc=T*(v===0?B:S)-remaining;return {nb,ns,T,remaining,Dc};},x=>x.Dc>=100&&x.Dc<=3000&&x.Dc%5===0);
   const spent=v===0?B:S,den=spent,D=Dc/100;
   return m.ask({ask:`How many ${W[den]}-cent coins did ${other} have?`,answer:T,unit:'coins',context:[`${A} had ${nb} ${W[B]}-cent coins and ${ns} ${W[S]}-cent coins.`,`${A} spent all the ${W[spent]}-cent coins. After that, ${A} had ${fm(D)} less than ${other}. ${other} had only ${W[den]}-cent coins.`],
    clue:`Find the value of the coins ${A} still has. ${other} has that much and the difference more.`,start:`${A} still has the ${W[v===0?S:B]}-cent coins. Find their value.`,
    steps:[[`Find the value of the ${W[v===0?S:B]}-cent coins ${A} still has, in cents.`,`${v===0?ns:nb} × ${v===0?S:B} = ${remaining}`],[`Change the difference to cents.`,`${fm(D)} = ${Dc} cents`],[`Add the difference to find the value of ${other}'s coins.`,`${remaining} + ${Dc} = ${remaining+Dc}`],[`Divide by the value of one coin.`,`${remaining+Dc} ÷ ${den} = ${T}`]],
    slips:[sl((remaining-Dc)/den,'the difference was taken away instead of added',`${other} has more than ${A}. Add the difference.`),sl(remaining/den,'the difference was left out',`${other}'s coins are worth more than ${A}'s. Add the difference first.`),sl((remaining+D)/den,'dollars and cents were mixed',`Write all amounts in cents before dividing by ${den}.`)]});
  }},
 {id:'p6-pct3-pair-and-unequal',family:'money:F021',from:[13237],title:'One pair costs a known amount; the counts are unequal',objective:'Use the known price of one of each item to price the extra items, then find a price or a new total.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),[i1,i1s,i2,i2s]=m.r.pick([['pen','pens','file','files'],['ruler','rulers','notebook','notebooks'],['cup','cups','plate','plates'],['ribbon','ribbons','card','cards']]);
   const S=m.r.int(4,10)*50,n1=m.r.int(5,12),e=m.r.int(2,6),n2=n1+e;
   const {p,f}=m.until(()=>{const f=m.r.int(2,S/10-2)*10;return {f,p:S-f};},x=>x.f!==x.p&&x.p>=20&&x.f>=20);
   const total=n1*p+n2*f,rest=total-n1*S;
   const ctx=[`${A} paid ${fm(total/100)} for ${n1} ${i1s} and ${n2} ${i2s}.`,`One ${i1} and one ${i2} cost ${fm(S/100)} together.`];
   const baseSteps:[string,string][]=[[`Imagine ${n1} ${i1s} and ${n1} ${i2s} bought as ${n1} pairs. One pair costs ${S} cents. Find the cost of the pairs, in cents.`,`${n1} × ${S} = ${n1*S}`],[`Take it from the total. What is left is the cost of the ${e} extra ${i2s}.`,`${total} − ${n1*S} = ${rest}`],[`Divide by the number of extra ${i2s}.`,`${rest} ÷ ${e} = ${f} cents`]];
   if(v===0)return m.ask({ask:`How much does one ${i2} cost?`,answer:cents(f),unit:'dollars',context:ctx,
    clue:`Match each ${i1} with a ${i2} to make pairs. The ${i2s} left over are the extra ones.`,start:`There are ${n1} pairs of one ${i1} and one ${i2}. Find the cost of the ${n1} pairs.`,
    steps:[...baseSteps,['Change to dollars.',`${f} cents = ${fm(f/100)}`]],slips:[sl(cents(total/n2),'the total was divided by the number of items','The items do not cost the same. Take away the pairs first.'),sl(cents(S-f),`the price of the ${i1} was found`,`That is the price of one ${i1}. The question asks for one ${i2}.`)]});
   const m1=m.r.int(4,15),m2=m1+m.r.int(1,9),extra=m1*p+m2*f;
   return m.ask({ask:`How much would ${m1} ${i1s} and ${m2} ${i2s} cost?`,answer:cents(extra),unit:'dollars',context:ctx,
    clue:`First find the price of one ${i1} and one ${i2}. Then work out the new cost.`,start:`Match ${n1} ${i1s} with ${n1} ${i2s}. They make ${n1} pairs.`,
    steps:[...baseSteps,[`Find the price of one ${i1}.`,`${S} − ${f} = ${p} cents`],[`Find the new cost, in cents.`,`${m1} × ${p} + ${m2} × ${f} = ${extra}`],['Change to dollars.',`${extra} cents = ${fm(extra/100)}`]],
    slips:[sl(cents((m1+m2)*S/2),'the average price was used for every item','The two kinds of item do not cost the same. Find each price.'),sl(cents(m1*p+m2*p),`every item was priced as a ${i1}`,`The ${i2s} cost a different price.`)]});
  }},
 {id:'p6-pct3-value-shares-counts',family:'money:F034',from:[62327,103279],title:'Money split into shares, then counted in notes or seats',objective:'Split an amount of money into shares, then divide each share by the value of one note or seat.',skillIds:['P4.S.DEC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES);
   if(v===0){
    const [d1,d2]=m.r.pick([[10,2],[10,5],[50,10],[5,2]]);
    const x=m.until(()=>{const n1=m.r.int(2,20),n2=m.r.int(3,30),V=n1*d1+n2*d2,g=gcd(n1*d1,V),a=n1*d1/g,b=V/g;return {n1,n2,V,a,b};},y=>y.b>=3&&y.b<=10&&y.n1+y.n2<=40);
    const {n1,n2,V,a,b}=x,part1=V*a/b;
    return m.ask({ask:`How many notes does ${A} have altogether?`,answer:n1+n2,unit:'notes',context:[`${A} has ${fm(V)}. It is made up of $${d1} notes and $${d2} notes only.`,`${a}/${b} of the money is in $${d1} notes.`],
     clue:'Find how much money is in each kind of note. Then find how many notes each amount makes.',start:`Find ${a}/${b} of ${fm(V)}.`,
     steps:[[`Find the money in $${d1} notes.`,`${a}/${b} × ${V} = ${part1}`],[`Find the money in $${d2} notes.`,`${V} − ${part1} = ${V-part1}`],[`Find the number of $${d1} notes.`,`${part1} ÷ ${d1} = ${n1}`],[`Find the number of $${d2} notes.`,`${V-part1} ÷ ${d2} = ${n2}`],['Add the two numbers of notes.',`${n1} + ${n2} = ${n1+n2}`]],
     slips:[sl(a*V/b/d1,`only the $${d1} notes were counted`,`That is the number of $${d1} notes. Count the $${d2} notes too.`),sl(V/b/d1+V*(b-a)/b/d2,`the fraction ${a}/${b} was changed`,`${a}/${b} of the money, not 1/${b}, is in $${d1} notes.`)]});
   }
   const pa=m.r.pick([5,8,10,12]),pb=m.r.pick([4,6,9,15,20].filter(x=>x!==pa)),k=m.r.int(2,4);
   const y=m.until(()=>{const sb=m.r.int(6,40),sa=k*pb*sb/pa,un=m.r.int(5,25);return {sb,sa,un};},z=>Number.isInteger(z.sa)&&z.sa>=10&&z.sa<=150&&z.un!==k&&z.un!==k+1);
   const R=pa*y.sa+pb*y.sb,capA=y.sa+y.un,mA=pa*y.sa;
   return m.ask({ask:`How many $${pa}-seats were not sold?`,answer:y.un,unit:'seats',context:[`A hall has ${capA} $${pa}-seats. It also has some $${pb}-seats.`,`On one night, the money collected from $${pa}-seats was ${k} times the money collected from $${pb}-seats. Altogether ${fm(R)} was collected.`],
    clue:`Split the money collected in the ratio ${k} : 1. Then work out how many seats each share paid for.`,start:`The money from $${pa}-seats is ${k} parts. The money from $${pb}-seats is 1 part. There are ${k+1} parts altogether.`,
    steps:[['Find the value of 1 part.',`${R} ÷ ${k+1} = ${R/(k+1)}`],[`Find the money from $${pa}-seats.`,`${k} × ${R/(k+1)} = ${mA}`],[`Find the number of $${pa}-seats sold.`,`${mA} ÷ ${pa} = ${y.sa}`],['Take it from the number of seats there are.',`${capA} − ${y.sa} = ${y.un}`]],
    slips:[sl(y.sa,'the number of seats sold was given','That is the number sold. The question asks for the seats not sold.'),sl(capA-R/(k+1)/pa,'the money from the wrong seats was used',`Use ${k} parts of the money for the $${pa}-seats.`)]});
  }},
 {id:'p6-pct3-three-coins-fraction',family:'money:F019',from:[12159],title:'Three kinds of coin with a known share',objective:'Take out the coins of one kind, then use the total value to find how many of each of the other two kinds there are.',skillIds:['P4.S.DEC.05','P4.S.MD.03'],
  make:m=>{
   const [d1,d2,d3]=m.r.pick([[10,20,50],[5,10,20],[10,20,50]]),[a,b]=m.r.pick([[1,4],[1,3],[2,5],[1,2],[3,5]]);
   const x=m.until(()=>{const N=b*m.r.int(6,24),n1=N*a/b,rest=N-n1,c2=m.r.int(3,rest-3);return {N,n1,rest,c2,c3:rest-c2};},y=>y.rest>=12&&y.N<=160&&y.c2!==y.c3);
   const {N,n1,rest,c2,c3}=x,V=n1*d1+c2*d2+c3*d3,left=V-n1*d1;
   return m.ask({ask:`How many ${d3}-cent coins are in the box?`,answer:c3,unit:'coins',context:[`A box has ${N} coins. ${a}/${b} of the coins are ${d1}-cent coins. The rest are ${d2}-cent coins and ${d3}-cent coins.`,`The coins are worth ${fm(V/100)} altogether.`],
    clue:'Take out the coins you know about. Then suppose all the rest are the cheaper coins and see how much the value is short.',start:`Find ${a}/${b} of ${N} to count the ${d1}-cent coins.`,
    steps:[[`Find the number of ${d1}-cent coins.`,`${a}/${b} × ${N} = ${n1}`],['Find the number of the other coins.',`${N} − ${n1} = ${rest}`],[`Find the value of the ${d1}-cent coins, in cents.`,`${n1} × ${d1} = ${n1*d1}`],['Find the value of the other coins.',`${V} − ${n1*d1} = ${left}`],[`Suppose all ${rest} of them were ${d2}-cent coins.`,`${rest} × ${d2} = ${rest*d2} cents`],[`Each ${d3}-cent coin instead of a ${d2}-cent coin adds ${d3-d2} cents. Find how many are needed.`,`(${left} − ${rest*d2}) ÷ ${d3-d2} = ${c3}`]],
    slips:[sl(c2,`the number of ${d2}-cent coins was given`,`That is the number of ${d2}-cent coins. The question asks about the ${d3}-cent coins.`),sl((V-rest*d2)/(d3-d2),`the ${d1}-cent coins were not taken out of the value`,`Take the value of the ${d1}-cent coins away first.`),sl(left/d3,`all the other coins were taken to be ${d3}-cent coins`,`Some of them are ${d2}-cent coins.`)]});
  }},
 {id:'p6-pct3-substitute',family:'new:substitute-value',from:[3639,12008],title:'Find the value of an expression for a given number',objective:'Replace each letter in an expression by its number and work out the value.',skillIds:['P6.S.ALG.04','P6.S.ALG.03'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const a=m.r.int(4,9),c=m.r.int(1,a-1),b=m.r.int(2,12),d=m.r.int(2,12),k=m.r.int(3,12),ans=a*k+b-c*k+d;
    return m.ask({ask:`Find the value of ${a}y + ${b} − ${c}y + ${d} when y = ${k}.`,answer:ans,clue:'Put the number in place of the letter. Work from left to right.',start:`Replace y by ${k} everywhere. ${a}y means ${a} × ${k}.`,
     steps:[[`Replace y by ${k}.`,`${a} × ${k} + ${b} − ${c} × ${k} + ${d}`],['Multiply first.',`${a*k} + ${b} − ${c*k} + ${d}`],['Add and subtract from left to right.',`${ans}`]],
     slips:[sl(a*k+b+c*k+d,'the minus sign was ignored',`The sign before ${c}y is minus, so take ${c*k} away.`),sl(a*k+b-c+d,'y was replaced only once',`Replace both y's by ${k}.`)]});}
   if(v===1){const dd=m.r.int(3,8),q=m.r.int(2,12),w=dd*q,b=m.r.int(3,15),ans=b+q;
    return m.ask({ask:`Find the value of ${b} + w ÷ ${dd} when w = ${w}.`,answer:ans,clue:'Put the number in place of the letter. Divide before you add.',start:`Replace w by ${w}.`,
     steps:[[`Replace w by ${w}.`,`${b} + ${w} ÷ ${dd}`],['Divide first.',`${w} ÷ ${dd} = ${q}`],['Then add.',`${b} + ${q} = ${ans}`]],
     slips:[sl((b+w)/dd,'the addition was done first','Divide before you add.')]});}
   if(v===2){const x=m.r.int(4,12),y=m.r.int(2,x-1),a=m.r.int(3,9),c=m.r.int(2,a-1),e=m.r.int(1,9),ans=a*x-c*y+e;
    return m.ask({ask:`Find the value of ${a}x − ${c}y + ${e} when x = ${x} and y = ${y}.`,answer:ans,clue:'Put each number in place of its own letter. Then work from left to right.',start:`Replace x by ${x} and y by ${y}.`,
     steps:[[`Replace x by ${x} and y by ${y}.`,`${a} × ${x} − ${c} × ${y} + ${e}`],['Multiply first.',`${a*x} − ${c*y} + ${e}`],['Work from left to right.',`${ans}`]],
     slips:[sl(a*y-c*x+e,'x and y were swapped',`x is ${x} and y is ${y}.`),sl(a*x-c*y-e,'the last sign was changed',`The last sign is plus.`)]});}
   const p=m.r.pick([0.2,0.5,0.25,0.75,1.5,2.5]),a=m.r.int(2,9),b=m.r.pick([0.5,1.5,2.5,3.5,4.2,6.4]),ans=Number((a*p+b).toFixed(3));
   return m.ask({ask:`Find the value of ${a}p + ${plain(b)} when p = ${plain(p)}.`,answer:ans,clue:'Put the number in place of the letter. Multiply first, then add.',start:`${a}p means ${a} × ${plain(p)}.`,
    steps:[[`Replace p by ${plain(p)}.`,`${a} × ${plain(p)} + ${plain(b)}`],['Multiply first.',`${plain(a*p)} + ${plain(b)}`],['Add.',`${plain(ans)}`]],
    slips:[sl(a+p+b,'the letter was added instead of multiplied',`${a}p means ${a} times p.`),sl(a*(p+b),'the addition was done first','Multiply before you add.')]});
  }},
];
export default define(6,PATTERNS);
