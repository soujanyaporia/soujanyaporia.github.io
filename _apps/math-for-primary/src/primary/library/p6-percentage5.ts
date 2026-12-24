import {define,type Pattern} from './define';
import {table} from './figure';
import {NAMES,lcm,num,plain,two,type Slip} from '../core/kit';

/** Dollars from a whole number of cents: $12, $3.50. */
const fc=(c:number)=>'$'+(c%100?(c/100).toFixed(2):num(c/100));
const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});

const PATTERNS:Pattern[]=[
 {id:'p6-pct5-revenue-difference-shares',family:'money:F008',from:[3373],title:'Money from shares of what three children sold',objective:'Use a known difference between two shares to find the total, then price the difference between two other shares.',skillIds:['P6.S.RATIO.03','P4.S.DEC.05'],
  make:m=>{
   const N=m.r.shuffle([...NAMES]).slice(0,3),[A,B,C]=N,[one,many]=m.r.pick([['bracelet','bracelets'],['key ring','key rings'],['bookmark','bookmarks'],['badge','badges']]);
   const d=m.until(()=>{
    const [a,b]=m.r.pick([[1,4],[1,3],[2,5],[1,5],[3,8],[1,2],[3,10],[1,6]]),[p,q]=m.r.pick([[3,2],[2,1],[3,1],[4,3],[3,5],[5,2]]);
    const tot=b*(p+q),u=[a*(p+q),(b-a)*p,(b-a)*q];
    return {a,b,p,q,tot,u,i:m.r.int(0,2),j:m.r.int(0,2),k:m.r.int(0,2),l:m.r.int(0,2),mult:m.r.int(1,Math.max(1,Math.floor(900/tot))),price:m.r.pick([240,350,480,620,750,780,820,960])};
   },x=>x.u[x.i]>x.u[x.j]&&x.u[x.k]>x.u[x.l]&&!(x.i===x.k&&x.j===x.l)&&x.mult*x.tot>=120&&x.mult*x.tot<=1200&&x.mult*(x.u[x.i]-x.u[x.j])<=400);
   const {a,b,p,q,tot,u,i,j,k,l,mult,price}=d,T=mult*tot,diff=mult*(u[i]-u[j]),money=mult*(u[k]-u[l])*price,unitsDiff=u[i]-u[j],rest=tot-u[0];
   return m.pair({ask:`(a) How many ${many} did the three children sell altogether? (b) How much more money did ${N[k]} collect than ${N[l]}?`,
    context:[`${A}, ${B} and ${C} sold some ${many}. ${A} sold ${a}/${b} of the ${many}. ${B} and ${C} sold the rest in the ratio ${p} : ${q}.`,`${N[i]} sold ${diff} more ${many} than ${N[j]}.`,`Each ${one} cost ${fc(price)}.`],
    clue:'Write all three shares as numbers of equal units. The known difference tells you how many items one unit is.',start:`Take the total as ${tot} units. ${A} sold ${a}/${b} of ${tot} units.`,
    steps:[[`Find ${A}'s share of ${tot} units.`,`${a}/${b} × ${tot} = ${u[0]} units`],[`${B} and ${C} sold the rest.`,`${tot} − ${u[0]} = ${rest} units`],[`Share the rest in the ratio ${p} : ${q}.`,`${B}: ${rest} ÷ ${p+q} × ${p} = ${u[1]} units. ${C}: ${rest} ÷ ${p+q} × ${q} = ${u[2]} units`],
     ['Find how many units the known difference is.',`${N[i]} − ${N[j]} = ${u[i]} − ${u[j]} = ${unitsDiff} units`],['Find the value of 1 unit.',`${diff} ÷ ${unitsDiff} = ${mult}`],[`(a) The total is ${tot} units.`,`${tot} × ${mult} = ${T}`],[`(b) Find how many more ${many} ${N[k]} sold than ${N[l]}, then multiply by the price.`,`(${u[k]} − ${u[l]}) × ${mult} × ${fc(price)} = ${fc(money)}`]]},
    [T,money/100],['(a) Number sold','(b) Money ($)'],true);
  }},
 {id:'p6-pct5-equal-amounts-eaten',family:'percentage:F021',from:[26528],title:'The same number used from two amounts',objective:'Find an amount at first when the same number was used from two amounts and the percentages left are known.',skillIds:['P6.S.PCT.01','P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r),[X,Y]=m.r.pick([['chicken wings','nuggets'],['sausages','meatballs'],['curry puffs','sandwiches'],['spring rolls','dumplings']]);
   const {W,p,q,g}=m.until(()=>({W:m.r.int(4,40)*10,p:m.r.pick([10,20,25,30,40,50,60,75]),q:m.r.pick([10,20,25,30,40,50,60,75,80]),g:m.r.pick([20,25,40,50,60,75,100])}),
    x=>x.p!==x.q&&x.W*(100-x.p)%100===0&&(x.W*(100-x.p)/100*100)%(100-x.q)===0&&x.W*(100-x.p)/(100-x.q)!==x.W&&(x.W*x.p/100*x.g)%100===0&&x.W*(100-x.p)/(100-x.q)<=1000&&x.W*x.p/100>=4&&x.W*x.p/100*(100+x.g)/100!==x.W);
   const E=W*(100-p)/100,N=E*100/(100-q),L=W*p/100,Xn=L*(100+g)/100;
   const ctx=[`${A} prepared ${W} ${X} and some ${Y} for a party.`,`During the party, the same number of ${X} and ${Y} were eaten. ${p}% of the ${X} and ${q}% of the ${Y} were not eaten.`];
   const clue='The same number was eaten from each. Use the percentage eaten to find that number, then use it for the other food.',start=`${100-p}% of the ${X} were eaten.`;
   const eat:[string,string][]=[[`Find how many ${X} were eaten.`,`${W} × ${100-p}/100 = ${E}`],[`The same number of ${Y} were eaten. That is ${100-q}% of the ${Y}. Find 1%.`,`${E} ÷ ${100-q} = ${plain(E/(100-q))}`],[`Find 100%, the number of ${Y} at first.`,`${plain(E/(100-q))} × 100 = ${N}`]];
   if(v===0)return m.pair({ask:`(a) How many ${Y} did ${A} prepare? (b) What was the percentage increase in the number of ${X} after ${A} added more?`,context:[...ctx,`Then ${A} added more ${X}. After that, there were ${Xn} ${X}.`],clue,start,
    steps:[...eat,[`Find how many ${X} were not eaten.`,`${W} − ${E} = ${L}`],[`Find how many ${X} were added.`,`${Xn} − ${L} = ${Xn-L}`],[`(b) Write the increase as a percentage of ${L}.`,`${Xn-L} ÷ ${L} × 100 = ${g}%`]]},[N,g],[`(a) ${Y} at first`,'(b) Increase (%)'],true);
   return m.ask({ask:`How many ${X} and ${Y} did ${A} prepare altogether?`,answer:W+N,context:ctx,clue,start,
    steps:[...eat,['Add the two amounts at first.',`${W} + ${N} = ${W+N}`]],slips:[sl(N,`only the ${Y} were counted`,`That is the number of ${Y}. Add the ${X} too.`),sl(E,'the number eaten was given','Find how many there were at first, not how many were eaten.')]});
  }},
 {id:'p6-pct5-equal-quantity-pack-sizes',family:'money:F025',from:[28730],title:'Equal numbers from different box sizes',objective:'Find the smallest equal number that fits both box sizes, price it, and see how many such sets the money buys.',skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r),[X,Y]=m.r.pick([['Egg tarts','fruit tarts'],['Muffins','cupcakes'],['Curry puffs','sausage rolls'],['Cookies','brownies']]);
   const {a,b,ca,cb,c,r}=m.until(()=>{const [a,b]=m.r.pick([[2,4],[3,4],[2,3],[3,6],[4,6],[5,2],[2,5],[3,5],[6,4],[4,5]]);return {a,b,ca:a*m.r.int(1,3),cb:b*m.r.int(1,3),c:m.r.int(2,9),r:m.r.int(1,8)};},
    x=>{const n0=lcm(x.a,x.b),cost=n0/x.a*x.ca+n0/x.b*x.cb;return x.r<cost&&cost*x.c+x.r<=400&&n0>Math.min(x.a,x.b);});
   const n0=lcm(a,b),ba=n0/a,bb=n0/b,cost=ba*ca+bb*cb,M=cost*c+r,total=2*n0*c;
   const ask=v===0?`What is the greatest total number of ${X.toLowerCase()} and ${Y} ${A} can buy?`:v===1?`How much money will ${A} have left after buying as many as possible?`:`How many boxes does ${A} buy altogether?`;
   const common={context:[`${X} are sold in boxes of ${a} for $${ca}. ${Y.charAt(0).toUpperCase()+Y.slice(1)} are sold in boxes of ${b} for $${cb}.`,`${A} wants to buy the same number of ${X.toLowerCase()} and ${Y}. ${A} has $${M}.`],
    clue:'Find the smallest equal number that both box sizes can make. Buy as many such sets as the money allows.',start:`The boxes hold ${a} and ${b}. Look for the smallest number that is in both the ${a} times table and the ${b} times table.`};
   const steps:[string,string][]=[['Find the smallest number that is a multiple of both box sizes.',`Multiples of ${a} and ${b}: the smallest common one is ${n0}`],[`Find the boxes and cost of ${n0} of each.`,`${n0/a} × $${ca} + ${n0/b} × $${cb} = $${cost}`],['Find how many such sets the money buys.',`$${M} ÷ $${cost} = ${c} remainder $${r}`]];
   if(v===0)return m.ask({...common,ask,answer:total,unit:'items',steps:[...steps,['Each set has the same number of each kind. Count all the items.',`${c} × ${n0} × 2 = ${total}`]],slips:[sl(total/2,'only one kind was counted','Count both kinds.')]});
   if(v===1)return m.ask({...common,ask,answer:r,unit:'$',steps:[...steps,['The money left is the remainder.',`$${r}`]],slips:[sl(M,'the money at first was given','Take away what was spent.')]});
   return m.ask({...common,ask,answer:c*(ba+bb),steps:[...steps,['Count the boxes in one set, then in all the sets.',`(${ba} + ${bb}) × ${c} = ${c*(ba+bb)}`]],slips:[sl(c*2*n0,'items were counted instead of boxes','Count boxes, not tarts.')]});
  }},
 {id:'p6-pct5-unit-discount-from-revenue',family:'percentage:F024',from:[33808],title:'Discount on each item from two sales amounts',objective:'Use the percentage difference in money collected and its amount to find the discount on each item.',skillIds:['P5.S.PCT.04','P6.S.PCT.02'],
  make:m=>{
   const [one,many]=m.r.pick([['television set','television sets'],['washing machine','washing machines'],['refrigerator','refrigerators'],['sofa','sofas']]),[m1,m2]=m.r.pick([['June','July'],['March','April'],['August','September']]);
   const {P,nJ,nL,disc}=m.until(()=>({P:m.r.int(3,24)*40,nJ:m.r.int(2,16)*5,nL:m.r.int(2,20)*5,disc:m.r.int(1,9)*10}),
    x=>{const rj=x.P*x.nJ,rl=(x.P-x.disc)*x.nL,g=(rl-rj)*100/rj;return x.disc<x.P*0.3&&Number.isInteger(g)&&Math.abs(g)>=10&&Math.abs(g)<=100&&x.nJ!==x.nL;});
   const rj=P*nJ,rl=(P-disc)*nL,g=Math.abs(rl-rj)*100/rj,D=Math.abs(rl-rj),more=rl>rj,price2=P-disc;
   return m.ask({ask:`How much was the discount on each ${one}?`,answer:disc,unit:'$',
    context:[`A shop sold ${many} at the usual price in ${m1}. In ${m2}, it gave the same discount on every ${one}.`,`The shop sold ${nJ} ${many} in ${m1} and ${nL} ${many} in ${m2}.`,`The money collected in ${m2} was ${g}% ${more?'more':'less'} than in ${m1}. The difference was $${D}.`],
    clue:`The difference is ${g}% of the money collected in ${m1}. Find that money first, then the price of one ${one} each month.`,start:`${g}% of the money collected in ${m1} is $${D}.`,
    steps:[[`Find 1% of the money collected in ${m1}.`,`$${D} ÷ ${g} = $${plain(D/g)}`],[`Find 100%, the money collected in ${m1}.`,`$${plain(D/g)} × 100 = $${rj}`],[`Find the usual price of one ${one}.`,`$${rj} ÷ ${nJ} = $${P}`],[`${m2}'s money is ${100+(more?g:-g)}% of $${rj}.`,`${100+(more?g:-g)}/100 × $${rj} = $${rl}`],[`Find the price of one ${one} in ${m2}.`,`$${rl} ÷ ${nL} = $${price2}`],['Subtract to find the discount.',`$${P} − $${price2} = $${disc}`]],
    slips:[sl(D/Math.abs(nL-nJ),'the money difference was divided by the difference in numbers sold','The two months sold different numbers at different prices. Find the price of one in each month first.'),sl(P,'the usual price was given','That is the usual price. Take the sale price away from it.')]});
  }},
 {id:'p6-pct5-claims-unknown-groups',family:'percentage:F025',from:[34752],title:'True, false or not possible to tell',objective:'Decide which claims follow from percentages of two groups when the sizes of the groups are not known.',skillIds:['P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(4),[X,Y]=two(m.r),[a,b]=m.r.pick([['oranges','apples'],['red beads','blue beads'],['roses','tulips'],['pens','pencils']]);
   const {pX,pY}=m.until(()=>({pX:m.r.int(1,9)*10,pY:m.r.int(1,9)*10}),x=>x.pX!==x.pY&&x.pX!==50&&x.pY!==50);
   const ctx=[`${X} and ${Y} each had a box of ${a} and ${b}.`,`${pX}% of ${X}'s items were ${a}, and the rest were ${b}.`,`${pY}% of ${Y}'s items were ${a}, and the rest were ${b}.`];
   let claim='',ans='';
   const pa=(who:string)=>who===X?pX:pY;
   if(v===0){const w=m.r.pick([X,Y]),more=m.r.pick([a,b]);claim=`${w} had more ${more} than ${more===a?b:a}.`;const pm=more===a?pa(w):100-pa(w);ans=pm>50?'True':'False';}
   else if(v===1){const more=m.r.pick([a,b]);claim=`${Y} had more ${more} than ${X}.`;ans='Not possible to tell';}
   else if(v===2){const it=m.r.pick([a,b]),big=m.r.pick(['greater','smaller']),px=it===a?pX:100-pX,py=it===a?pY:100-pY;claim=`${Y} had a ${big} percentage of ${it} than ${X}.`;ans=(big==='greater'?py>px:py<px)?'True':'False';}
   else{const n=m.r.pick([30,40,60,80,90,120]);claim=`${Y} had ${n} ${m.r.pick([a,b])}.`;ans='Not possible to tell';}
   const note=ans==='Not possible to tell'?'A percentage tells us the share inside one box. It does not tell us how many items there are in the box, so we cannot compare or count.':'Compare the shares inside the boxes. They are enough for this claim.';
   const w=['True','False','Not possible to tell'].filter(x=>x!==ans);
   return m.choose({ask:`Is this statement true, false or not possible to tell? "${claim}"`,answer:ans,context:ctx,
    clue:'A percentage compares a part with its own whole. Think about whether the statement can be decided from the percentages alone.',start:`Write ${pX}% and ${pY}% for the first kind in each box. The rest of each box is the other kind.`,
    steps:[['Find the share of each kind in each box.',`${X}: ${pX}% and ${100-pX}%. ${Y}: ${pY}% and ${100-pY}%`],[note,ans]],
    slips:ans==='Not possible to tell'?[sl('True','a larger percentage was taken to mean a larger number','The boxes may be different sizes. A bigger percentage of a small box can be fewer items.'),sl('False','a larger percentage was taken to mean a larger number','The boxes may be different sizes. We cannot tell.')]:[sl('Not possible to tell','the shares inside one box were forgotten','This statement compares shares, and the percentages give them. It can be decided.')]},w);
  }},
 {id:'p6-pct5-tariff-table',family:'money:F037',from:[72229],title:'Postage from a charges table',objective:'Read the charge for each parcel from a table of weights and places, then add or compare the charges.',skillIds:['P4.S.DEC.05','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r),places=m.r.shuffle(['Japan','Australia','Hong Kong','Thailand','India','Korea']).slice(0,3);
   const bands=['Up to 1 kg','Over 1 kg up to 3 kg','Over 3 kg up to 6 kg','Over 6 kg up to 10 kg'],ws=[[0.4,0.6,0.8],[1.5,2.2,2.8],[3.5,4.2,5.5],[7,8.5,9.2]];
   const ch=places.map(()=>{const s=m.r.int(8,18)*50,inc=m.r.int(4,10)*50;return [0,1,2,3].map(i=>s+inc*i+m.r.int(0,2)*50);});
   const {b1,b2,r1,r2,w1,w2}=m.until(()=>{const b1=m.r.int(0,3),b2=m.r.int(0,3),r1=m.r.int(0,2),r2=m.r.int(0,2);return {b1,b2,r1,r2,w1:m.r.pick(ws[b1]),w2:m.r.pick(ws[b2])};},x=>x.r1!==x.r2&&(v!==2||ch[x.r1][x.b1]>ch[x.r2][x.b2]));
   const c1=ch[r1][b1],c2=ch[r2][b2],sum=c1+c2,note=Math.ceil((sum+1)/1000)*10,pic=table('Charges for posting one parcel',['Weight of parcel',...places],bands.map((bn,i)=>[bn,...places.map((_,k)=>fc(ch[k][i]))]));
   const read:[string,string][]=[[`Find the charge for ${w1} kg to ${places[r1]}. ${w1} kg is in the row "${bands[b1]}".`,`${fc(c1)}`],[`Find the charge for ${w2} kg to ${places[r2]}. ${w2} kg is in the row "${bands[b2]}".`,`${fc(c2)}`]];
   const context=[`${A} posts a parcel of ${w1} kg to ${places[r1]} and a parcel of ${w2} kg to ${places[r2]}.`];
   const common={context,picture:pic,clue:'Find the row for the weight and the column for the place. The charge is where they meet.',start:`The parcel of ${w1} kg belongs in the row "${bands[b1]}". Look along that row to the column for ${places[r1]}.`};
   if(v===0)return m.ask({...common,ask:`How much does ${A} pay altogether?`,answer:sum/100,unit:'$',steps:[...read,['Add the two charges.',`${fc(c1)} + ${fc(c2)} = ${fc(sum)}`]],slips:[sl(c1/100,'only one parcel was counted','Add the charge for the second parcel too.')]});
   if(v===1)return m.ask({...common,ask:`${A} pays with a $${note} note. How much change does ${A} get?`,answer:(note*100-sum)/100,unit:'$',steps:[...read,['Add the two charges.',`${fc(c1)} + ${fc(c2)} = ${fc(sum)}`],['Take it away from the note.',`$${note} − ${fc(sum)} = ${fc(note*100-sum)}`]],slips:[sl(sum/100,'the total charge was given',`That is what ${A} pays. Take it away from the note.`)]});
   return m.ask({...common,ask:`How much more does the parcel to ${places[r1]} cost than the parcel to ${places[r2]}?`,answer:(c1-c2)/100,unit:'$',steps:[...read,['Subtract the smaller charge from the larger.',`${fc(c1)} − ${fc(c2)} = ${fc(c1-c2)}`]],slips:[sl(sum/100,'the charges were added','The question asks how much more. Subtract.')]});
  }},
 {id:'p6-pct5-promotion-single-customers',family:'money:F040',from:[85088],title:'Customers who bought one item when the second is cheaper',objective:'Take the money from customers who bought two off the total, then divide the rest by the usual price.',skillIds:['P4.S.DEC.05','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r),[one,many]=m.r.pick([['shirt','shirts'],['pair of boots','pairs of boots'],['cap','caps'],['bag','bags']]);
   const {P,d,k,s}=m.until(()=>({P:m.r.int(20,70)*100+m.r.pick([0,90]),d:m.r.pick([300,500,590,990,1000]),k:m.r.int(5,30),s:m.r.int(5,40)}),x=>x.d<x.P/3&&x.k!==x.s);
   const two2=2*P-d,R=k*two2+s*P,left=R-k*two2;
   const ask=v===0?`How many customers bought only one ${one}?`:v===1?`How many ${many} were sold altogether?`:'How many customers were there altogether?';
   const ans=v===0?s:v===1?2*k+s:k+s;
   const steps:[string,string][]=[[`A customer who bought two paid a reduced price for the pair. Find what a pair cost.`,`2 × ${fc(P)} − ${fc(d)} = ${fc(two2)}`],[`${k} ${many} were sold at the reduced price. Each was the second one of a pair, so ${k} customers bought two.`,`${k} × ${fc(two2)} = ${fc(k*two2)}`],['Take that away from the money collected.',`${fc(R)} − ${fc(k*two2)} = ${fc(left)}`],['The rest came from customers who bought one at the usual price.',`${fc(left)} ÷ ${fc(P)} = ${s}`]];
   if(v===1)steps.push(['Each of the customers who bought two bought 2 items.',`${k} × 2 + ${s} = ${2*k+s}`]);
   if(v===2)steps.push(['Add the two kinds of customer.',`${k} + ${s} = ${k+s}`]);
   return m.ask({ask,answer:ans,context:[`${A}'s shop sells ${many} at ${fc(P)} each.`,`A customer who buys two pays ${fc(d)} less for the second one. Every customer bought either one or two.`,`One day, ${k} ${many} were sold at the reduced price. The shop collected ${fc(R)} that day.`],
    clue:'Work out the money from customers who bought two. What is left came from customers who bought one.',start:`A customer who buys two pays ${fc(P)} for the first one and ${fc(d)} less for the second one.`,steps,
    slips:v===0?[sl(Math.floor(R/P),'all the money was divided by the usual price','Some of the money came from customers who bought two, at a lower price for the second.'),sl(k,'the number at the reduced price was given','That is how many bought two. Find the number who bought one.')]:undefined});
  }},
 {id:'p6-pct5-total-from-pair-sums',family:'money:F042',from:[86194],title:'Total from the sums of pairs',objective:'Add the three pair totals and halve the result, because each person is counted twice.',skillIds:['P4.S.DEC.05','P6.S.ALG.01'],
  make:m=>{
   const v=m.variant(3),[A,B,C]=m.r.shuffle([...NAMES]).slice(0,3);
   if(v===2){const {a,b,c}=m.until(()=>({a:m.r.int(8,40),b:m.r.int(8,40),c:m.r.int(8,40)}),x=>x.a!==x.b&&x.b!==x.c&&x.a!==x.c),[w1,w2,w3]=[(a+b)/10,(b+c)/10,(c+a)/10],tot=(a+b+c)/10;
    return m.ask({ask:'What is the total mass of the three parcels?',answer:tot,unit:'kg',context:[`Parcel 1 and Parcel 2 have a mass of ${w1} kg together.`,`Parcel 2 and Parcel 3 have a mass of ${w2} kg together.`,`Parcel 3 and Parcel 1 have a mass of ${w3} kg together.`],
     clue:'In the three pair masses, each parcel is counted twice.',start:`Add the three pair masses: ${w1} + ${w2} + ${w3}.`,steps:[['Add the three pair masses. Each parcel is counted twice.',`${w1} + ${w2} + ${w3} = ${plain(w1+w2+w3)} kg`],['Halve it to count each parcel once.',`${plain(w1+w2+w3)} ÷ 2 = ${plain(tot)} kg`]],slips:[sl(w1+w2+w3,'the pair masses were only added','Each parcel was counted twice. Halve the sum.')]});}
   const {a,b,c}=m.until(()=>({a:m.r.int(20,90)*10,b:m.r.int(20,90)*10,c:m.r.int(20,90)*10}),x=>x.a!==x.b&&x.b!==x.c&&x.a!==x.c);
   const s1=a+b,s2=b+c,s3=c+a,tot=a+b+c,who=m.r.int(0,2),per=[a,b,c][who],name=[A,B,C][who],other=[s2,s3,s1][who],oname=[`${B} and ${C}`,`${C} and ${A}`,`${A} and ${B}`][who];
   const ctx=[`${A} and ${B} have ${fc(s1)} together.`,`${B} and ${C} have ${fc(s2)} together.`,`${C} and ${A} have ${fc(s3)} together.`];
   const clue='In the three pair totals, each person is counted twice.',start=`Add the three pair totals: ${fc(s1)} + ${fc(s2)} + ${fc(s3)}.`;
   const half:[string,string][]=[['Add the three pair totals. Each person is counted twice.',`${fc(s1)} + ${fc(s2)} + ${fc(s3)} = ${fc(s1+s2+s3)}`],['Halve it to count each person once.',`${fc(s1+s2+s3)} ÷ 2 = ${fc(tot)}`]];
   if(v===0)return m.ask({ask:'How much do the three of them have altogether?',answer:tot/100,unit:'$',context:ctx,clue,start,steps:half,slips:[sl((s1+s2+s3)/100,'the pair totals were only added','Each person was counted twice. Halve the sum.')]});
   return m.ask({ask:`How much does ${name} have?`,answer:per/100,unit:'$',context:ctx,clue:'First find the total for all three. Then take away the two who are together.',start,steps:[...half,[`Take away what ${oname} have together.`,`${fc(tot)} − ${fc(other)} = ${fc(per)}`]],slips:[sl(tot/100,'the total of the three was given','That is what all three have. Take away the other two.')]});
  }},
 {id:'p6-pct5-area-percentage-scaling',family:'percentage:F034',from:[89448],title:'Area after the length and breadth change',objective:'Multiply the length and breadth scale factors to find the new area as a percentage of the old one.',skillIds:['P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(4),P=[10,20,25,30,40,50];
   if(v===0){const {a,b}=m.until(()=>({a:m.r.pick(P),b:m.r.pick(P)}),x=>(100+x.a)*(100-x.b)%100===0&&(100+x.a)*(100-x.b)!==10000),area=(100+a)*(100-b)/100;
    return m.ask({ask:'Express the area of the new rectangle as a percentage of the area of the original rectangle.',answer:area,unit:'%',context:[`The length of a rectangle is increased by ${a}%. Its breadth is decreased by ${b}%.`],clue:'The new length is a percentage of the old length and the new breadth is a percentage of the old breadth. Multiply the two.',start:`Take the old length and breadth as 100% each. The new length is ${100+a}% and the new breadth is ${100-b}%.`,
     steps:[['Write the new length as a fraction of the old.',`${100+a}% = ${(100+a)/100}`],['Write the new breadth as a fraction of the old.',`${100-b}% = ${(100-b)/100}`],['Multiply to find the new area as a fraction of the old area, then write it as a percentage.',`${(100+a)/100} × ${(100-b)/100} = ${plain(area/100)} = ${area}%`]],
     slips:[sl(100+a-b,'the percentages were added and subtracted','The length and breadth multiply to make the area. Multiply the two scale factors.')]});}
   if(v===1){const {a,b}=m.until(()=>({a:m.r.pick(P),b:m.r.pick(P)}),x=>(100+x.a)*(100+x.b)%100===0),inc=(100+a)*(100+b)/100-100;
    return m.ask({ask:'By what percentage did the area of the rectangle increase?',answer:inc,unit:'%',context:[`The length of a rectangle is increased by ${a}%. Its breadth is increased by ${b}%.`],clue:'Multiply the two scale factors to get the new area as a percentage of the old, then take away 100%.',start:`The new length is ${100+a}% of the old length and the new breadth is ${100+b}% of the old breadth.`,
     steps:[['Multiply the two scale factors.',`${(100+a)/100} × ${(100+b)/100} = ${plain((100+a)*(100+b)/10000)}`],['Write the new area as a percentage of the old area.',`${plain((100+a)*(100+b)/100)}%`],['Find the increase.',`${plain((100+a)*(100+b)/100)}% − 100% = ${inc}%`]],
     slips:[sl(a+b,'the two percentages were added','The area is the length times the breadth, so multiply the scale factors.')]});}
   if(v===2){const s=m.r.pick([10,20,30,40,50]),inc=(100+s)*(100+s)/100-100;
    return m.ask({ask:'By what percentage did the area of the square increase?',answer:inc,unit:'%',context:[`The side of a square is increased by ${s}%.`],clue:'The area is the side times the side. Multiply the scale factor by itself.',start:`The new side is ${100+s}% of the old side.`,
     steps:[['Write the scale factor.',`${100+s}% = ${(100+s)/100}`],['Multiply it by itself.',`${(100+s)/100} × ${(100+s)/100} = ${plain((100+s)*(100+s)/10000)}`],['Write it as a percentage, then take away 100%.',`${plain((100+s)*(100+s)/100)}% − 100% = ${inc}%`]],slips:[sl(s,'the percentage for the side was given','The area changes by more than the side. Multiply the scale factor by itself.'),sl(2*s,'the percentage was doubled','Square the scale factor instead of doubling the percentage.')]});}
   const x=m.r.pick([25,100,150,300,400]),dec=100-10000/(100+x);
   return m.ask({ask:'By what percentage must the breadth be decreased so that the area stays the same?',answer:dec,unit:'%',context:[`The length of a rectangle is increased by ${x}%. The breadth is decreased so that the area of the rectangle does not change.`],clue:'For the same area, the breadth scale factor is the length scale factor turned upside down.',start:`The new length is ${100+x}% of the old length, which is ${(100+x)/100} times as long.`,
    steps:[['Write the length scale factor.',`${(100+x)/100}`],['The area does not change, so the new breadth must be this much of the old breadth.',`1 ÷ ${(100+x)/100} = ${plain(100/(100+x))}`],['Write it as a percentage.',`${plain(10000/(100+x))}%`],['Find the decrease.',`100% − ${plain(10000/(100+x))}% = ${dec}%`]],slips:[sl(x,'the same percentage was used','A percentage of the larger length is bigger. The breadth must shrink by a different percentage.')]});
  }},
 {id:'p6-pct5-transfer-conserved-types',family:'percentage:F035',from:[97426],title:'Items passed between bags with new percentages',objective:'Use the new percentages in both bags to work out how many of each kind were passed on.',skillIds:['P6.S.PCT.01','P6.S.RATIO.04'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),[X,Y]=m.r.pick([['chocolate bars','sweets'],['red cards','blue cards'],['pencils','erasers'],['apples','oranges']]);
   const d=m.until(()=>({pf:m.r.pick([40,50,60,75,80]),qs:m.r.pick([20,25,30,40,60,70]),x:m.r.int(2,6)*20,y:m.r.int(2,8)*20,gC:m.r.int(2,15),gS:m.r.int(2,15)}),
    x=>x.pf>100-x.qs&&x.pf*x.x%100===0&&(100-x.pf)*x.x%100===0&&x.qs*x.y%100===0&&(100-x.qs)*x.y%100===0&&(100-x.qs)*x.y/100-x.gC>=3&&x.qs*x.y/100-x.gS>=3&&x.gC!==x.gS);
   const {pf,qs,x,y,gC,gS}=d,fC=pf*x/100,fS=x-fC,rS=qs*y/100,rC=y-rS,c1=fC+gC,s1=fS+gS,c2=rC-gC,s2=rS-gS,T=c1+s1+c2+s2,C=c1+c2;
   const ask=v===0?`How many ${X} and ${Y} did ${A} give to ${B} altogether?`:`How many ${Y} did ${A} give to ${B}?`;
   return m.ask({ask,answer:v===0?gC+gS:gS,context:[`${A} had a bag with ${c1} ${X} and ${s1} ${Y}. ${B} had another bag with ${c2} ${X} and ${s2} ${Y}.`,`${A} gave some ${X} and some ${Y} to ${B}.`,`In the end, ${pf}% of the items in ${A}'s bag were ${X}, and ${qs}% of the items in ${B}'s bag were ${Y}.`],
    clue:`The ${X} and ${Y} are only moved from one bag to the other, so the total of each kind stays the same. Use that to find how many items are in each bag in the end.`,start:`Altogether there are ${c1+c2} ${X} and ${s1+s2} ${Y}.`,
    steps:[[`The items only move between the bags, so the number of items does not change.`,`${c1} + ${s1} + ${c2} + ${s2} = ${T}`],[`Find the ${X} altogether. This does not change either.`,`${c1} + ${c2} = ${C}`],[`Suppose all ${T} items were in ${B}'s bag. ${100-qs}% of them would be ${X}.`,`${100-qs}% × ${T} = ${plain((100-qs)*T/100)}`],[`The real number of ${X} is more than that.`,`${C} − ${plain((100-qs)*T/100)} = ${plain(C-(100-qs)*T/100)}`],[`Each item in ${A}'s bag instead is ${pf}% ${X}, not ${100-qs}%. Find the extra ${X} for each item.`,`${pf}% − ${100-qs}% = ${pf-(100-qs)}%`],[`Find the number of items in ${A}'s bag in the end.`,`${plain(C-(100-qs)*T/100)} ÷ ${(pf-(100-qs))/100} = ${x}`],
     ...(v===0?[[`Find how many items ${A} gave away.`,`${c1+s1} − ${x} = ${gC+gS}`] as [string,string]]:[[`${A}'s bag has ${100-pf}% ${Y} in the end.`,`${100-pf}% × ${x} = ${fS}`] as [string,string],[`Find how many ${Y} ${A} gave away.`,`${s1} − ${fS} = ${gS}`] as [string,string]])],
    slips:v===0?[sl(gS,`only the ${Y} were counted`,`Add the ${X} given as well.`),sl(gC,`only the ${X} were counted`,`Add the ${Y} given as well.`)]:[sl(gC+gS,'all the items given were counted','The question asks only about '+Y+'.')]});
  }},
 {id:'p6-pct5-earnings-difference-periods',family:'money:F044',from:[101576],title:'Difference in earnings over several months',objective:'Find how much more two workers earn than a third in one period, then multiply by the number of periods.',skillIds:['P4.S.DEC.05','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),[X,Y,Z]=m.r.shuffle([...NAMES]).slice(0,3),unit=v===2?'week':'month',n=m.r.int(3,12);
   const {x,y,z}=m.until(()=>v===2?{x:m.r.int(20,60)*10,y:m.r.int(20,60)*10,z:m.r.int(40,100)*10}:{x:m.r.int(40,160)*10,y:m.r.int(40,160)*10,z:m.r.int(30,120)*10},q=>v===2?q.x+q.y<q.z&&q.z-q.x-q.y>=50:q.x+q.y>q.z&&q.x+q.y-q.z>=50&&q.x!==q.y);
   const diff=Math.abs(x+y-z),pic=table(`Pay in one ${unit}`,['Name',`Pay in one ${unit} ($)`],[[X,x],[Y,y],[Z,z]]),
    clue=`Find how much more the two together earn in one ${unit}, then use the number of ${unit}s.`,start=`In one ${unit}, ${X} and ${Y} together earn $${x} + $${y}.`;
   const one:[string,string]=[`Find what ${X} and ${Y} earn together in one ${unit}.`,`$${x} + $${y} = $${x+y}`];
   if(v===0)return m.ask({ask:`How much more do ${X} and ${Y} earn together than ${Z} in ${n} months?`,answer:n*diff,unit:'$',picture:pic,context:['The table shows the pay of three workers.'],clue,start,steps:[one,[`Find how much more that is than ${Z} earns in one month.`,`$${x+y} − $${z} = $${diff}`],[`Multiply by the number of months.`,`${n} × $${diff} = $${n*diff}`]],slips:[sl(diff,'only one month was found','The question asks about '+n+' months. Multiply.'),sl(n*(x+y),`${Z}'s pay was forgotten`,`Take away what ${Z} earns too.`)]});
   if(v===1)return m.ask({ask:`In how many months will ${X} and ${Y} together earn $${n*diff} more than ${Z}?`,answer:n,unit:'months',picture:pic,context:['The table shows the pay of three workers.'],clue:`Find how much more the two earn together than ${Z} in one month. Then see how many months make the amount.`,start,steps:[one,[`Find how much more that is than ${Z} earns in one month.`,`$${x+y} − $${z} = $${diff}`],['Divide the amount by the difference in one month.',`$${n*diff} ÷ $${diff} = ${n}`]],slips:[sl(diff,'the difference for one month was given','That is the difference in one month. Divide the amount by it.')]});
   return m.ask({ask:`How much less do ${X} and ${Y} earn together than ${Z} in ${n} weeks?`,answer:n*diff,unit:'$',picture:pic,context:['The table shows the weekly pay of three workers.'],clue,start,steps:[one,[`Find how much less that is than ${Z} earns in one week.`,`$${z} − $${x+y} = $${diff}`],['Multiply by the number of weeks.',`${n} × $${diff} = $${n*diff}`]],slips:[sl(diff,'only one week was found','The question asks about '+n+' weeks. Multiply.')]});
  }},
];
export default define(6,PATTERNS);
