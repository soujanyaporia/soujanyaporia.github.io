import {define,type Pattern} from './define';
import {NAMES,gcd,num,plain,two,lcm,type Slip} from '../core/kit';

/** Dollars from a whole number of cents: $12, $3.50. */
const fc=(c:number)=>'$'+(c%100?(c/100).toFixed(2):num(c/100));
const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const dl=(c:number)=>c/100;
/** A wrong answer a child would type, to at most 3 decimals. */
const r3=(x:number)=>Math.round(x*1000)/1000;
/** A coin or note amount in cents: 50¢, $1.20. */
const coin=(c:number)=>c<100?`${c}¢`:fc(c);

const PATTERNS:Pattern[]=[
 {id:'p6-pct4-money-from-two-discounts',family:'money:F002',from:[751,46118],title:'Money at first from two different discounts',objective:'Use the money short and the money left under two sale offers to find the usual price and the money at first.',skillIds:['P5.S.PCT.04','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),I=m.r.pick(['Bag','Watch','Jacket','Backpack','Lamp']);
   const labels:[string,string]=['(a) Usual price ($)','(b) Money at first ($)'],ask=`(a) What was the usual price of each item? (b) How much money did ${A} have at first?`;
   if(v===0){
    const {P,a,b,L,S}=m.until(()=>{const P=m.r.pick([100,120,150,160,200,240,250,300,400]),a=m.r.pick([10,15,20,25]),b=a+m.r.pick([5,10,15]),G=P*(b-a),L=m.r.int(2,Math.max(3,Math.floor(G/50)-2))*50;return {P,a,b,L,S:G-L};},x=>x.S>=100&&x.L>=100&&x.S%50===0);
    const G=S+L,priceB=P*(100-b),M=priceB+L;
    return m.pair({ask,context:[`${I} A and ${I} B had the same usual price. They were on sale. ${I} A had a ${a}% discount. ${I} B had a ${b}% discount.`,`${A} wanted to buy ${I} A but was short of ${fc(S)}. So ${A} bought ${I} B and had ${fc(L)} left.`],
     clue:'The two sale prices differ by the extra discount. The money short plus the money left shows how big that difference is.',start:`${I} A costs ${fc(S)} more than ${A} has. ${I} B costs ${fc(L)} less than ${A} has.`,
     steps:[[`Find how much more ${I} A costs than ${I} B.`,`${fc(S)} + ${fc(L)} = ${fc(G)}`],[`${I} B has a bigger discount. Find the difference in the discounts.`,`${b}% − ${a}% = ${b-a}%`],[`${b-a}% of the usual price is ${fc(G)}. Find 1%.`,`${fc(G)} ÷ ${b-a} = ${fc(G/(b-a))}`],['(a) Find 100%, the usual price.',`${fc(G/(b-a))} × 100 = ${fc(P*100)}`],[`${I} B costs ${100-b}% of the usual price.`,`${100-b}/100 × ${fc(P*100)} = ${fc(priceB)}`],[`(b) ${A} had ${fc(L)} left after buying ${I} B. Add it.`,`${fc(priceB)} + ${fc(L)} = ${fc(M)}`]]},
     [P,dl(M)],labels,true);
   }
   const {P,a,D,L,S}=m.until(()=>{const P=m.r.pick([100,120,150,160,200,240,250,300,400]),a=m.r.pick([20,25,30,35,40]),off=P*a/100,D=m.r.int(Math.ceil(off/4),Math.floor(off*3/4)),G=Math.round((off-D)*100),L=m.r.int(2,Math.max(3,Math.floor(G/50)-2))*50;return {P,a,D,L,S:G-L};},x=>Number.isInteger(x.P*x.a/100)&&x.S>=100&&x.L>=100&&x.S%50===0);
   const G=S+L,priceA=P*(100-a),M=priceA+L;
   return m.pair({ask,context:[`${I} A and ${I} B had the same usual price. They were on sale. ${I} A had a ${a}% discount. ${I} B had a $${D} discount.`,`${A} wanted to buy ${I} B but was short of ${fc(S)}. So ${A} bought ${I} A and had ${fc(L)} left.`],
    clue:'The two sale prices differ by the difference in what is taken off. The money short plus the money left shows how big that difference is.',start:`${I} B costs ${fc(S)} more than ${A} has. ${I} A costs ${fc(L)} less than ${A} has.`,
    steps:[[`Find how much more ${I} B costs than ${I} A.`,`${fc(S)} + ${fc(L)} = ${fc(G)}`],[`The difference in price is ${a}% of the usual price take away $${D}. So ${a}% of the usual price is the difference plus $${D}.`,`${fc(D*100)} + ${fc(G)} = ${fc(D*100+G)}`],[`${a}% of the usual price is ${fc(D*100+G)}. Find 1%.`,`${fc(D*100+G)} ÷ ${a} = ${fc((D*100+G)/a)}`],['(a) Find 100%, the usual price.',`${fc((D*100+G)/a)} × 100 = ${fc(P*100)}`],[`${I} A costs ${100-a}% of the usual price.`,`${100-a}/100 × ${fc(P*100)} = ${fc(priceA)}`],[`(b) ${A} had ${fc(L)} left after buying ${I} A. Add it.`,`${fc(priceA)} + ${fc(L)} = ${fc(M)}`]]},
    [P,dl(M)],labels,true);
  }},

 {id:'p6-pct4-equal-number-different-prices',family:'money:F010',from:[4316],title:'Equal numbers bought at different prices',objective:'Use how much more was spent on one kind to find the number bought of each kind.',skillIds:['P4.S.DEC.05','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),[X,Y]=m.r.pick([['chocolate muffins','vanilla muffins'],['red pens','blue pens'],['apples','pears'],['egg tarts','curry puffs'],['hairclips','hairbands']]);
   const nA=m.r.pick([2,3,4,5]),nB=m.r.pick([2,3,4,5]);
   const {pA,pB,k}=m.until(()=>{const pB=m.r.int(5,40)*5,pA=pB+m.r.int(1,10)*5,t=m.r.int(1,6),k=lcm(nA,nB)*t;return {pA,pB,k};},x=>x.k>=6&&x.k<=60&&x.k*(x.pA-x.pB)<=6000&&x.k*(x.pA-x.pB)>=500);
   const diff=k*(pA-pB),cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
   if(v===0)return m.ask({ask:`How many items did ${A} buy altogether?`,answer:2*k,unit:'items',
    context:[`${cap(X)} are sold in bundles: ${nA} for ${fc(nA*pA)}. ${cap(Y)} are sold in bundles: ${nB} for ${fc(nB*pB)}.`,`${A} bought the same number of ${X} and ${Y}. ${A} spent ${fc(diff)} more on the ${X} than on the ${Y}.`],
    clue:'Find the price of 1 item of each kind. For every pair of one of each kind, the first kind costs a little more.',start:`Divide each bundle price by the number in the bundle to find the price of 1 item.`,
    steps:[[`Find the price of 1 of the ${X}.`,`${fc(nA*pA)} ÷ ${nA} = ${fc(pA)}`],[`Find the price of 1 of the ${Y}.`,`${fc(nB*pB)} ÷ ${nB} = ${fc(pB)}`],['Find how much more 1 of the first kind costs.',`${fc(pA)} − ${fc(pB)} = ${fc(pA-pB)}`],['Each one of each kind adds this much to the difference. Divide to find how many of each were bought.',`${fc(diff)} ÷ ${fc(pA-pB)} = ${k}`],['Find the number bought altogether.',`${k} × 2 = ${2*k}`]],
    slips:[sl(k,'only the number of one kind was given',`That is the number of ${X}. ${A} bought the same number of ${Y} as well.`)]});
   return m.ask({ask:`How many ${X} did ${A} buy?`,answer:k,unit:'items',
    context:[`Each of the ${X} costs ${fc(pA)}. Each of the ${Y} costs ${fc(pB)}.`,`${A} bought the same number of each kind. ${A} spent ${fc(diff)} more on the ${X} than on the ${Y}.`],
    clue:'For each pair of one of each kind, the first kind costs a little more. Find how much more, then see how many pairs make the total difference.',start:`Find how much more 1 of the ${X} costs than 1 of the ${Y}.`,
    steps:[['Find how much more 1 of the first kind costs.',`${fc(pA)} − ${fc(pB)} = ${fc(pA-pB)}`],['Divide the total difference by it.',`${fc(diff)} ÷ ${fc(pA-pB)} = ${k}`]],
    slips:[sl(2*k,'the number bought altogether was given',`That is the number of both kinds together. The question asks for the ${X} only.`)]});
  }},

 {id:'p6-pct4-prices-with-fixed-premium',family:'money:F014',from:[5207,42977],title:'Two prices that differ by a fixed amount',objective:'Take away the extra cost of the dearer items, then share the rest equally to find the price of one item.',skillIds:['P4.S.DEC.05','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),[cs,cp,ds,dp]=m.r.pick([['notebook','notebooks','pen','pens'],['highlighter','highlighters','file','files'],['spoon','spoons','fork','forks'],['sticker sheet','sticker sheets','card','cards']]);
   const p=m.r.int(4,50)*5,pm=m.r.int(2,12)*5;
   if(v===0){
    const b=m.r.int(3,12),diff=m.r.pick([2,4,6]);
    const a=b+diff,T=a+b,C=a*p+b*(p+pm);
    return m.ask({ask:`What is the cost of one ${ds}?`,answer:dl(p+pm),unit:'dollars',
     context:[`${A} bought ${T} ${cp} and ${dp} altogether. ${A} bought ${diff} more ${cp} than ${dp}.`,`Each ${ds} costs ${fc(pm)} more than each ${cs}. ${A} paid ${fc(C)} in all.`],
     clue:'If every item cost the same as a cheaper one, the total would be less. The extra comes only from the dearer items.',start:`Find how many ${dp} ${A} bought. Take ${diff} away from ${T} and halve it.`,
     steps:[[`Find the number of ${dp}.`,`(${T} − ${diff}) ÷ 2 = ${b}`],[`The ${dp} cost ${fc(pm)} extra each. Find the extra money.`,`${b} × ${fc(pm)} = ${fc(b*pm)}`],[`Take it away. The rest is the cost if all ${T} items were ${cp}.`,`${fc(C)} − ${fc(b*pm)} = ${fc(C-b*pm)}`],[`Find the cost of one ${cs}.`,`${fc(C-b*pm)} ÷ ${T} = ${fc(p)}`],[`Add the extra to find the cost of one ${ds}.`,`${fc(p)} + ${fc(pm)} = ${fc(p+pm)}`]],
     slips:[sl(dl(p),`the cost of a ${cs} was given`,`That is the cost of one ${cs}. A ${ds} costs ${fc(pm)} more.`),sl(r3(dl(C/T)),'the total was shared equally without removing the extra',`That would be right if all the items cost the same. The ${dp} cost ${fc(pm)} more each.`)]});
   }
   const a=m.r.int(2,6),b=m.r.int(2,6),C=a*p+b*(p+pm);
   return m.ask({ask:`What is the cost of one ${cs}?`,answer:dl(p),unit:'dollars',
    context:[`${a} ${cp} and ${b} ${dp} cost ${fc(C)}.`,`Each ${ds} costs ${fc(pm)} more than each ${cs}.`],
    clue:'Take away the extra money paid for the dearer items. Then all the items cost the same, so share the rest equally.',start:`${b} ${dp} each cost ${fc(pm)} extra. Find how much extra that is altogether.`,
    steps:[[`Find the extra money for the ${dp}.`,`${b} × ${fc(pm)} = ${fc(b*pm)}`],[`Take it away. Now all ${a+b} items cost the same as a ${cs}.`,`${fc(C)} − ${fc(b*pm)} = ${fc(C-b*pm)}`],[`Find the cost of one ${cs}.`,`${fc(C-b*pm)} ÷ ${a+b} = ${fc(p)}`]],
    slips:[sl(dl(p+pm),`the cost of a ${ds} was given`,`That is the cost of a ${ds}. The question asks for a ${cs}.`),sl(r3(dl(C/(a+b))),'the total was shared equally without removing the extra',`That would be right if all the items cost the same. The ${dp} cost ${fc(pm)} more each.`)]});
  }},

 {id:'p6-pct4-savings-in-remainder',family:'percentage:F022',from:[28756],title:'Savings compared with the money left after spending',objective:'Use the percentage saved of the whole salary and of the money left to find what was spent and given away.',skillIds:['P6.S.PCT.01','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),A=m.r.pick(NAMES);
   const {R,y,S}=m.until(()=>({R:m.r.pick([60,65,70,75,80,85,90]),y:m.r.pick([20,25,40,50]),S:m.r.pick([1000,1200,1500,2000,2400,2500,3000,4000,5000])}),x=>(x.R*(100-x.y))%100===0&&(x.S*(100-x.R))%100===0&&(x.S*x.R*x.y)%10000===0);
   const s=R*(100-y)/100,F=S*(100-R)/100,given=S*R*y/10000,left=S-F;
   const context=[`${A} spent ${fc(F*100)} of the monthly salary on food. Then ${A} gave ${y}% of the money left to the parents. ${A} saved the rest. The savings were ${s}% of the monthly salary.`];
   const steps:[string,string][]=[[`${A} saved ${100-y}% of the money left after food. That is ${s}% of the salary. Find 1% of the money left.`,`${s}% ÷ ${100-y} = ${plain(s/(100-y))}% of the salary`],[`Find the money left as a percentage of the salary.`,`${plain(s/(100-y))}% × 100 = ${R}%`]];
   const pct=R*y/100,toParents:[string,string]=[`${y}% of ${R}% of the salary was given to the parents.`,`${y}/100 × ${R}% = ${plain(pct)}%`];
   const fromFood:[string,string][]=[['Find the percentage of the salary spent on food.',`100% − ${R}% = ${100-R}%`],[`${100-R}% of the salary is ${fc(F*100)}. Find 1%.`,`${fc(F*100)} ÷ ${100-R} = ${fc(F*100/(100-R))}`],['Find 100%, the salary.',`${fc(F*100/(100-R))} × 100 = ${fc(S*100)}`]];
   if(v===0)return m.pair({ask:`(a) What percentage of the salary did ${A} give to the parents? (b) What was ${A}'s monthly salary?`,context,
    clue:'The savings are a share of the money left after food, and also a share of the salary. Use both to find the money left as a percentage of the salary.',start:`${A} saved ${100-y}% of the money left. That is ${s}% of the salary.`,
    steps:[...steps,toParents,...fromFood.map(([t,e],i)=>(i===0?['(b) '+t,e]:[t,e]) as [string,string])]},[plain(pct),S],['(a) Percentage given to parents (%)','(b) Monthly salary ($)'],!Number.isInteger(pct));
   if(v===1)return m.ask({ask:`What was ${A}'s monthly salary?`,answer:S,unit:'dollars',context,
    clue:'The savings are a share of the money left after food, and also a share of the salary. Use both to find how much of the salary was spent on food.',start:`${A} saved ${100-y}% of the money left. That is ${s}% of the salary.`,
    steps:[...steps,...fromFood],slips:[sl(F*100/(100-s),'the food was compared with the wrong percentage',`The food is not ${100-s}% of the salary. Find what was left after food first.`),sl(F*100/R*100/100,'the percentage left was used for the food',`${R}% is the money left after food, not the food.`)]});
   return m.ask({ask:`How much money did ${A} give to the parents?`,answer:given,unit:'dollars',context,
    clue:'Find the money left after food as a percentage of the salary, then find the salary. Then find the share given to the parents.',start:`${A} saved ${100-y}% of the money left. That is ${s}% of the salary.`,
    steps:[...steps,...fromFood,[`Find the money left after food.`,`${fc(S*100)} − ${fc(F*100)} = ${fc(left*100)}`],[`Find ${y}% of the money left.`,`${y}/100 × ${fc(left*100)} = ${fc(given*100)}`]],
    slips:[sl(S-F-given,'the savings were given','That is what was saved. The question asks about the money given to the parents.'),sl(left,'the money left after food was given',`That is the money left before ${A} gave some to the parents.`)]});
  }},

 {id:'p6-pct4-pair-sums-with-ratio',family:'money:F041',from:[85090],title:'Two prices from overlapping pair totals',objective:'Subtract two pair totals to find a price difference, then use a ratio to find the prices and the change.',skillIds:['P6.S.RATIO.03','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3),A=m.r.pick(NAMES),[X,Y,Z]=m.r.pick([['dictionary','atlas','storybook'],['calculator','geometry set','ruler'],['school bag','water bottle','lunch box'],['football','pair of boots','towel']]);
   const [r1,r2]=m.r.pick([[3,1],[4,1],[5,1],[3,2],[5,2],[7,2],[5,3]]);
   const u=m.r.int(2,9),Yc=m.r.int(6,40);
   const Zp=r2*u,Xp=r1*u,x=Xp+Yc,y=Yc+Zp,total=x+Zp,note=[20,50,100].find(n=>n>total)??200;
   const ratio=r2===1?`The ${X} costs ${r1} times as much as the ${Z}.`:`The cost of the ${X} and the cost of the ${Z} are in the ratio ${r1} : ${r2}.`;
   const context=[`${A} bought one ${X}, one ${Y} and one ${Z}.`,`The ${X} and the ${Y} cost $${x} altogether. The ${Y} and the ${Z} cost $${y} altogether.`,ratio];
   const steps:[string,string][]=[[`Both totals contain the ${Y}. Subtract them to find how much more the ${X} costs than the ${Z}.`,`$${x} − $${y} = $${x-y}`],[`The ratio parts differ by ${r1-r2}. Find the value of 1 part.`,`$${x-y} ÷ ${r1-r2} = $${u}`],[`The ${Z} is ${r2} part${r2>1?'s':''}.`,`${r2} × $${u} = $${Zp}`]];
   if(v===0)return m.pair({ask:`(a) What is the cost of the ${Z}? (b) ${A} paid with a $${note} note. How much change did ${A} get?`,context:[...context],
    clue:`Subtract the two pair totals. The ${Y} is in both, so what is left is the difference between the other two prices.`,start:`Subtract $${y} from $${x}.`,
    steps:[...steps.map(([t,e],i)=>(i===2?['(a) '+t,e]:[t,e]) as [string,string]),[`Find the total cost of the three things. The ${X} and ${Y} cost $${x}, so add the ${Z}.`,`$${x} + $${Zp} = $${total}`],[`(b) Take the total away from the note.`,`$${note} − $${total} = $${note-total}`]]},[Zp,note-total],[`(a) Cost of the ${Z} ($)`,'(b) Change ($)'],true);
   if(v===1)return m.ask({ask:`What is the cost of the ${Y}?`,answer:Yc,unit:'dollars',context:[...context],
    clue:`Subtract the two pair totals to find the difference between the other two prices. Use the ratio to find each of those prices.`,start:`Subtract $${y} from $${x}.`,
    steps:[...steps,[`The ${Y} and the ${Z} cost $${y}. Take away the ${Z}.`,`$${y} − $${Zp} = $${Yc}`]],
    slips:[sl(Zp,`the cost of the ${Z} was given`,`That is the cost of the ${Z}. The question asks for the ${Y}.`)]});
   return m.ask({ask:`What is the total cost of the ${X}, the ${Y} and the ${Z}?`,answer:total,unit:'dollars',context:[...context],
    clue:`Subtract the two pair totals to find the difference between two prices. Use the ratio to find the price of the ${Z}, then add it to the first pair total.`,start:`Subtract $${y} from $${x}.`,
    steps:[...steps,[`The ${X} and ${Y} cost $${x}. Add the ${Z}.`,`$${x} + $${Zp} = $${total}`]],
    slips:[sl(x+y,'both pair totals were added','The ' +Y+' is counted twice that way. Count each item once.'),sl(Zp,`only the ${Z} was given`,'That is one item. The question asks for all three.')]});
  }},

 {id:'p6-pct4-discount-sum-and-difference',family:'percentage:F037',from:[1047],title:'Percentage discount from the total discount',objective:'Find the discount on the first item, take it from the total discount, and use it to find the usual price or the discount rate of the second item.',skillIds:['P5.S.PCT.04','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),[X,Y]=m.r.pick([['washing machine','vacuum cleaner'],['television','fan'],['sofa','lamp'],['bicycle','helmet'],['fridge','toaster']]);
   const {o1,d1,o2,d2}=m.until(()=>({o1:m.r.int(15,45)*20,d1:m.r.pick([10,15,20,25]),o2:m.r.int(5,20)*20,d2:m.r.pick([10,15,20,25,30,40])}),x=>x.d1!==x.d2);
   const p1=o1*(100-d1)/100,dis1=o1-p1,dis2=o2*d2/100,p2=o2-dis2,T=dis1+dis2;
   const context=[`${A} bought a ${X} for $${p1} after a ${d1}% discount.`,`${A} also bought a ${Y} for $${p2} after a different discount. The total discount for the two things was $${T}.`];
   const steps:[string,string][]=[[`The ${X} cost ${100-d1}% of its usual price. Find 1%.`,`$${p1} ÷ ${100-d1} = ${fc(o1)}`],[`Find its usual price, 100%.`,`${fc(o1)} × 100 = $${o1}`],[`Find the discount on the ${X}.`,`$${o1} − $${p1} = $${dis1}`],[`Find the discount on the ${Y}.`,`$${T} − $${dis1} = $${dis2}`],[`Find the usual price of the ${Y}. Add its discount to the price paid.`,`$${p2} + $${dis2} = $${o2}`]];
   if(v===0)return m.ask({ask:`What was the percentage discount on the ${Y}?`,answer:d2,unit:'%',context,
    clue:`Find the usual price and the discount of the first thing. Then use the total discount to find the discount of the second thing.`,start:`The ${X} cost ${100-d1}% of its usual price, which is $${p1}.`,
    steps:[...steps,['Write the discount as a percentage of the usual price.',`$${dis2} ÷ $${o2} × 100 = ${d2}%`]],
    slips:[sl(plain(dis2/p2*100),'the discount was compared with the price paid',`The discount is a percentage of the usual price, not of the price ${A} paid.`)]});
   return m.ask({ask:`What was the usual price of the ${Y}?`,answer:o2,unit:'dollars',context,
    clue:`Find the usual price and the discount of the first thing. Then use the total discount to find the discount of the second thing, and add it to what ${A} paid.`,start:`The ${X} cost ${100-d1}% of its usual price, which is $${p1}.`,
    steps:steps,slips:[sl(p2,'the price paid was given','That is what was paid after the discount. Add the discount to find the usual price.'),sl(T-dis1+0,'the discount was given',`That is the discount only. Add it to the price ${A} paid.`)]});
  }},

 {id:'p6-pct4-percentage-direction',family:'percentage:F028',from:[42453],title:'Does the percentage go up or down?',objective:'Decide whether a percentage rises, falls or stays the same when the whole group changes in size.',skillIds:['P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(3),W=m.r.pick([
    {verb:'wear glasses',none:'None of the new pupils wears glasses.',leave:(n:number)=>`${n} pupils who do not wear glasses leave the class.`,some:(r:number)=>`${r} of the new pupils wear glasses.`},
    {verb:'are girls',none:'All of the new pupils are boys.',leave:(n:number)=>`${n} boys leave the class.`,some:(r:number)=>`${r} of the new pupils are girls.`},
    {verb:'walk to school',none:'None of the new pupils walks to school.',leave:(n:number)=>`${n} pupils who do not walk to school leave the class.`,some:(r:number)=>`${r} of the new pupils walk to school.`},
    {verb:'have a pet',none:'None of the new pupils has a pet.',leave:(n:number)=>`${n} pupils who do not have a pet leave the class.`,some:(r:number)=>`${r} of the new pupils have a pet.`}]);
   const {T,x,q}=m.until(()=>({T:m.r.pick([20,25,40,50,60]),x:m.r.int(3,18),q:m.r.pick([5,10,15,20])}),z=>z.x<z.T&&(z.x*100)%z.T===0&&(v===2?(z.q*z.x)%z.T===0&&z.q<z.T:v===1?z.q<z.T-z.x&&((z.x*200)%(z.T-z.q)===0):((z.x*200)%(z.T+z.q)===0)));
   const r=v===2?q*x/T:0,before=x*100/T,after=v===0?x*100/(T+q):v===1?x*100/(T-q):(x+r)*100/(T+q),pc=(n:number)=>plain(Number(n.toFixed(1)));
   const context=[`A class has ${T} pupils. ${x} of them ${W.verb}.`,v===0?`${q} more pupils join the class. ${W.none}`:v===1?W.leave(q):`${q} more pupils join the class. ${W.some(r)}`];
   const ans=Math.abs(after-before)<1e-9?'It stays the same':after>before?'It goes up':'It goes down';
   const total2=v===1?T-q:T+q,part2=v===2?x+r:x;
   return m.choose({ask:`What happens to the percentage of pupils in the class who ${W.verb}?`,answer:ans,context,
    clue:'Work out the percentage before and after, as the part out of the whole class each time.',start:`Before: ${x} out of ${T}. After: find the new part and the new whole.`,
    steps:[['Find the percentage before.',`${x} ÷ ${T} × 100 = ${pc(before)}%`],[`Find the new numbers: ${part2} out of ${total2} pupils.`,`${part2} out of ${total2}`],['Find the percentage after.',`${part2} ÷ ${total2} × 100 = ${pc(after)}%`],['Compare the two percentages.',`${pc(before)}% → ${pc(after)}%: ${ans.toLowerCase()}`]],
    slips:[sl('It stays the same','only the part was looked at','The number in the group may be the same, but the class is not. The percentage depends on the whole class.')]},['It goes up','It goes down','It stays the same'],3);
  }},

 {id:'p6-pct4-shares-with-extra-coins',family:'money:F043',from:[86427],title:'Three children share coins with extra coins',objective:'Take away the extra coins from the total, share the rest equally, and then add the extra back for one child.',skillIds:['P4.S.DEC.05','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B));
   const n=m.r.int(3,14),c1=m.r.int(2,5),c2=m.r.int(3,7),x1=m.r.int(0,c1),x2=m.r.int(0,c2),e1=20*c1+30*x1,e2=20*c2+30*x2,V=20*n,Bv=V+e1,Cv=Bv+e2,T=3*n+2*c1+c2,W=V+Bv+Cv;
   const extra=`${B} got the same coins as ${A} and ${c1} more coins. Those ${c1} extra coins were worth ${coin(e1)} altogether. ${C} got the same coins as ${B} and ${c2} more coins. Those ${c2} extra coins were worth ${coin(e2)} altogether.`;
   const rest:[string,string][]=[[`${B}'s extra money is counted once for ${B} and once for ${C}. ${C}'s extra money is counted once.`,`${coin(e1)} + ${coin(e1)} + ${coin(e2)} = ${fc(2*e1+e2)}`]];
   if(v===0)return m.ask({ask:`How much money did ${C} get?`,answer:dl(Cv),unit:'dollars',
    context:[`${A}, ${B} and ${C} shared some 20¢ coins and 50¢ coins. The coins were worth ${fc(W)} altogether.`,extra],
    clue:`All three got the same coins to begin with. Take away the extra money, then share the rest equally.`,start:`Find how much extra money is in ${B}'s share and in ${C}'s share together.`,
    steps:[...rest,[`Take it away from the total. What is left is 3 equal shares.`,`${fc(W)} − ${fc(2*e1+e2)} = ${fc(3*V)}`],[`Find one equal share.`,`${fc(3*V)} ÷ 3 = ${fc(V)}`],[`${C} got the equal share and both extra amounts.`,`${fc(V)} + ${coin(e1)} + ${coin(e2)} = ${fc(Cv)}`]],
    slips:[sl(dl(V),'only the equal share was given',`${C} also got the extra coins.`),sl(r3(dl(W/3)),'the total was shared equally',`The coins were not shared equally. ${B} and ${C} got extra coins.`)]});
   return m.ask({ask:`How much money did ${C} get?`,answer:dl(Cv),unit:'dollars',
    context:[`${A}, ${B} and ${C} shared ${T} coins. Each coin was worth 20¢ or 50¢. ${A} got only 20¢ coins.`,extra],
    clue:`All three got the same coins as ${A} to begin with. Take away the extra coins, then share the rest equally to find ${A}'s coins.`,start:`Find how many extra coins ${B} and ${C} got altogether.`,
    steps:[[`${B}'s extra coins are in ${B}'s share and ${C}'s share. ${C}'s extra coins are in ${C}'s share.`,`${c1} + ${c1} + ${c2} = ${2*c1+c2} coins`],[`Take them away from the total number of coins. What is left is 3 equal shares.`,`${T} − ${2*c1+c2} = ${3*n}`],[`Find the number of coins in one equal share.`,`${3*n} ÷ 3 = ${n}`],[`${A} got only 20¢ coins. Find the value of the equal share.`,`${n} × 20¢ = ${fc(V)}`],[`${C} got the equal share and both extra amounts.`,`${fc(V)} + ${coin(e1)} + ${coin(e2)} = ${fc(Cv)}`]],
    slips:[sl(dl(V),'only the equal share was given',`${C} also got the extra coins.`),sl(dl(Bv),`${B}'s money was given`,`That is ${B}'s money. ${C} got ${c2} more coins than ${B}.`)]});
  }},

 {id:'p6-pct4-possible-coin-totals',family:'money:F039',from:[80823],title:'Which total is possible with these coins?',objective:'List the totals that can be made by picking a fixed number of coins and find the one that cannot happen, or can.',skillIds:['P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),k=m.r.pick([2,3]);
   const r=m.until(()=>{
    const n=m.r.int(4,6),coins:number[]=[];for(let i=0;i<n;i++)coins.push(m.r.pick([5,10,10,20,20,50,50,100]));coins.sort((a,b)=>a-b);
    const sums=new Set<number>();for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(k===2)sums.add(coins[i]+coins[j]);else for(let l=j+1;l<n;l++)sums.add(coins[i]+coins[j]+coins[l]);}
    const lo=Math.min(...sums),hi=Math.max(...sums),possible=[...sums],impossible:number[]=[];for(let s=lo;s<=hi;s+=5)if(!sums.has(s))impossible.push(s);
    return {coins,possible,impossible};},x=>new Set(x.coins).size>=3&&x.possible.length>=3&&x.impossible.length>=(v===0?1:3));
   const {coins,possible,impossible}=r;
   const shuffled=m.r.shuffle([...possible]),imp=m.r.shuffle([...impossible]);
   const list=coins.map(coin).join(', ');
   if(v===0){const wrong=shuffled.slice(0,3),ans=imp[0];
    return m.choose({ask:`Which of these amounts could NOT be the total value of the ${k} coins?`,answer:coin(ans),context:[`${A} has these coins: ${list}.`,`${A} uses ${k} of the coins to pay for a toy.`],
     clue:`Try different groups of ${k} coins and write down every total. The amount that never appears is the answer.`,start:`Start with the ${k} smallest coins and then change one coin at a time.`,
     steps:[[`List the totals of every group of ${k} coins.`,[...new Set(possible)].sort((a,b)=>a-b).map(coin).join(', ')],[`Compare with the four choices. Only one choice is not in the list.`,coin(ans)]],
     slips:[]},wrong.map(coin),4);}
   const wrong=imp.slice(0,3),ans=shuffled[0];
   return m.choose({ask:`Which of these amounts could be the total value of the ${k} coins?`,answer:coin(ans),context:[`${A} has these coins: ${list}.`,`${A} uses ${k} of the coins to pay for a toy.`],
    clue:`Try different groups of ${k} coins and write down every total. Only one of the choices appears.`,start:`Start with the ${k} smallest coins and then change one coin at a time.`,
    steps:[[`List the totals of every group of ${k} coins.`,[...new Set(possible)].sort((a,b)=>a-b).map(coin).join(', ')],[`Compare with the four choices. Only one choice is in the list.`,coin(ans)]],
    slips:[]},wrong.map(coin),4);
  }},
];
void gcd;
export default define(6,PATTERNS);
