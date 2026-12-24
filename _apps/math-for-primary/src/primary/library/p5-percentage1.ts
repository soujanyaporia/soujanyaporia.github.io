import {define,type Pattern} from './define';
import {figure,rect,table,type Pt,type FigureItem} from './figure';
import {money,num,plain,NAMES,two} from '../core/kit';

/** Money and percentage problems for Primary 5: groups, bundles, discounts, interest, tariffs and shaded parts. */
const f2=(n:number)=>Number.isInteger(n)?String(n):n.toFixed(2);
const an=(w:string)=>/^[aeiou]/.test(w)?`an ${w}`:`a ${w}`;
const usd=(n:number)=>Number.isInteger(n)?`$${num(n)}`:money(n);
const cents=(c:number)=>c<100?`${c}¢`:`$${(c/100).toFixed(2)}`;
const clock=(min:number)=>{const h=Math.floor(min/60),mm=min%60;return `${h%12||12}:${String(mm).padStart(2,'0')} ${h>=12?'p.m.':'a.m.'}`;};
const ITEMS:[string,string][]=[['computer','computers'],['phone','phones'],['bicycle','bicycles'],['printer','printers']];
const MRS=['Mrs Cheng','Mdm Lee','Mrs Rao','Mdm Salim'];
const FR:[number,number][]=[[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5],[3,8],[5,6]];

const PATTERNS:Pattern[]=[
 {id:'p5-group-bonus-earnings',family:'money:F017',from:[63588],title:'Pay for each item and a bonus for every full group',objective:'Find how many were sold, then add pay for each item and a bonus for each complete group.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),[one,many]=m.r.pick(ITEMS);
   if(m.variant(2)===0){
    const [a,b]=m.r.pick([[2,3],[3,4],[2,5],[3,5],[5,6]] as [number,number][]);
    const x=m.until(()=>({t:m.r.int(5,14),g:m.r.pick([4,5,6]),pay:m.r.pick([20,30,40,50]),bonus:m.r.pick([40,60,80,90])}),y=>{const s=a*y.t;return s%y.g!==0&&s>=2*y.g;});
    const N=b*x.t,s=a*x.t,full=Math.floor(s/x.g),total=s*x.pay+full*x.bonus;
    return m.pair({ask:`(a) How many ${many} did ${A} sell in March and April altogether? (b) How much money did ${A} earn in April?`,
     context:[`In March, ${A} sold ${N} ${many}. In April, ${A} sold ${a}/${b} as many ${many} as in March.`,`${A} earns ${usd(x.pay)} for each ${one} sold. ${A} also earns ${usd(x.bonus)} for every complete group of ${x.g} ${many} sold.`],
     clue:'Find April\'s sales first. Then count the complete groups. Leftover items do not earn a bonus.',start:`April: ${N} ÷ ${b} × ${a}. Then see how many groups of ${x.g} fit into that number.`,
     steps:[['Find the number sold in April.',`${N} ÷ ${b} × ${a} = ${s}`],['(a) Add March and April.',`${N} + ${s} = ${N+s}`],['Pay for each one sold in April.',`${s} × ${x.pay} = ${s*x.pay}`],['Count the complete groups.',`${s} ÷ ${x.g} = ${full} remainder ${s%x.g}, so ${full} groups`],['Bonus for the complete groups.',`${full} × ${x.bonus} = ${full*x.bonus}`],['(b) Add the pay and the bonus.',`${s*x.pay} + ${full*x.bonus} = ${total}`]]},[N+s,total],['(a) Number sold','(b) Money earned ($)']);
   }
   const x=m.until(()=>({g:m.r.pick([4,6,8,10,12]),s:m.r.int(2,8),q:m.r.int(6,18),r:m.r.int(1,3)}),y=>y.r<y.g),P=x.g*x.s-m.r.int(1,Math.min(x.g-1,x.s*2)),N=x.g*x.q+x.r,total=x.q*P+x.r*x.s;
   return m.ask({ask:`How much money did the shop collect?`,unit:'dollars',answer:total,
    context:[`A shop sold ${N} ${many}. They were put into as many complete packs of ${x.g} as possible, and each pack was sold for ${usd(P)}.`,`The ${many} that were left over were sold singly at ${usd(x.s)} each.`],
    clue:'Count the complete packs first. The leftover items are priced one by one.',start:`Divide ${N} by ${x.g} to find the packs and the leftovers.`,
    steps:[['Find the complete packs and the leftovers.',`${N} ÷ ${x.g} = ${x.q} remainder ${x.r}`],['Money from the packs.',`${x.q} × ${P} = ${x.q*P}`],['Money from the leftovers.',`${x.r} × ${x.s} = ${x.r*x.s}`],['Add them.',`${x.q*P} + ${x.r*x.s} = ${total}`]],
    slips:[{value:N*x.s,slip:'every item was priced singly',say:'Complete packs are cheaper. Price the packs first and only the leftovers singly.'},{value:x.q*P,slip:'the leftovers were forgotten',say:'That is only the packs. Add the money from the leftover items.'}]});
  }},
 {id:'p5-bundle-price-residual',family:'money:F028',from:[63581,100605],title:'What the rest of the money buys',objective:'Take the cost of one purchase away from the total to find how much of another item was bought.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [i1,i2]=m.r.pick([['party poppers','light sticks'],['stickers','pencils'],['ribbons','badges'],['paper cups','straws']]);
    const x=m.until(()=>({b:m.r.int(3,8),P:m.r.int(12,60),p1:m.r.int(3,9),c:m.r.int(3,9),Q:m.r.int(5,30),p2:m.r.int(3,12)}),y=>y.b!==y.c);
    const n1=x.b*x.p1,first=x.p1*x.P,T=first+x.p2*x.Q,rest=T-first,packs=rest/x.Q,ans=packs*x.c;
    return m.ask({ask:`How many ${i2} did ${A} buy?`,unit:i2,answer:ans,
     context:[`${A} bought ${n1} ${i1} at ${x.b} for ${usd(x.P)}. Then ${A} bought some ${i2} at ${x.c} for ${usd(x.Q)}.`,`${A} spent ${usd(T)} on the ${i1} and the ${i2} altogether.`],
     clue:'Take the cost of the first item away from the total. What is left was spent on the second item.',start:`The ${i1} come in groups of ${x.b}. Find how many groups of ${x.b} are in ${n1}.`,
     steps:[[`Find the number of groups of ${i1}.`,`${n1} ÷ ${x.b} = ${x.p1}`],[`Find the cost of the ${i1}.`,`${x.p1} × ${x.P} = ${first}`],[`Find the money spent on the ${i2}.`,`${T} − ${first} = ${rest}`],['Find the number of groups bought.',`${rest} ÷ ${x.Q} = ${packs}`],[`Each group has ${x.c} ${i2}.`,`${packs} × ${x.c} = ${ans}`]],
     slips:[{value:packs,slip:'the number of groups was given, not the number of items',say:`That is the number of groups. Each group has ${x.c} ${i2}.`},{value:rest/x.Q*x.c+x.p1*x.b,slip:'the first purchase was added',say:'The question asks only for the second item.'}]});
   }
   const [big,small]=m.r.pick([['large','small'],['tall','short']]),[thing]=m.r.pick([['mugs'],['vases'],['cakes']]);
   const x=m.until(()=>({N:m.r.int(60,150),L:m.r.int(15,50),p:m.r.int(8,25),q:m.r.int(4,15),s:m.r.int(10,60)}),y=>y.q<y.p&&y.N-y.L-y.s>=4&&y.N-y.L-y.s<=y.N/3);
   const R=x.L*x.p+x.s*x.q,left=R-x.L*x.p,sold=left/x.q,unsold=x.N-x.L-sold;
   return m.ask({ask:`How many ${small} ${thing} were not sold?`,unit:thing,answer:unsold,
    context:[`${A} had ${x.N} ${thing}. ${x.L} of them were ${big} and the rest were ${small}.`,`${A} sold all the ${big} ${thing} at ${usd(x.p)} each and some of the ${small} ${thing} at ${usd(x.q)} each. ${A} collected ${usd(R)} altogether.`],
    clue:'Take the money from the sold ones away to see how much came from the other kind.',start:`First find the money from the ${x.L} ${big} ${thing}.`,
    steps:[[`Money from the ${big} ${thing}.`,`${x.L} × ${x.p} = ${x.L*x.p}`],[`Money from the ${small} ${thing}.`,`${R} − ${x.L*x.p} = ${left}`],[`Number of ${small} ${thing} sold.`,`${left} ÷ ${x.q} = ${sold}`],[`Number of ${small} ${thing} at first.`,`${x.N} − ${x.L} = ${x.N-x.L}`],['Take away those sold.',`${x.N-x.L} − ${sold} = ${unsold}`]],
    slips:[{value:sold,slip:'the number sold was given',say:'That is how many were sold. The question asks how many were not sold.'},{value:x.N-x.L,slip:'the number of small ones at first was given',say:'Some of those were sold. Take away the number sold.'}]});
  }},
 {id:'p5-fraction-sold-stock',family:'money:F033',from:[63591,91108],title:'Stock at first from money collected for a fraction',objective:'Use the money collected for a fraction of the stock to find how many there were at first.',skillIds:['P5.S.RATE.02','P5.S.FRAC.01'],
  make:m=>{
   const A=m.r.pick(NAMES),[a,b]=m.r.pick(FR);
   if(m.variant(2)===0){
    const [thing]=m.r.pick([['mangoes'],['pineapples'],['papayas'],['melons']]),x=m.until(()=>({t:m.r.int(4,15),p:m.r.int(2,9)}),y=>y.t*a*y.p<=900),sold=a*x.t,R=sold*x.p,N=b*x.t;
    return m.ask({ask:`How many ${thing} did ${A} have at first?`,unit:thing,answer:N,context:[`${A} sold ${a}/${b} of the ${thing} in the stall at ${usd(x.p)} each. ${A} collected ${usd(R)}.`],
     clue:'Money collected tells you how many were sold. That many is a fraction of all of them.',start:`Divide ${usd(R)} by ${usd(x.p)} to find the number sold.`,
     steps:[['Find the number sold.',`${R} ÷ ${x.p} = ${sold}`],[`${sold} is ${a}/${b} of the total, so 1/${b} is`,`${sold} ÷ ${a} = ${x.t}`],['Find the whole.',`${x.t} × ${b} = ${N}`]],
     slips:[{value:sold,slip:'the number sold was given',say:`That is only ${a}/${b} of the ${thing}. Find the whole.`},{value:R/x.p*b/1,slip:'the sold number was multiplied by the wrong number',say:`First divide by ${a} to find 1/${b}, then multiply by ${b}.`}]});
   }
   const x=m.until(()=>({t:m.r.int(4,12),p:m.r.int(2,6),q:m.r.int(4,9),d:m.r.int(5,18)}),y=>y.q!==y.p&&y.d!==b&&y.d!==b-a&&y.d!==a),Rm=b*x.t,N=Rm+x.d,R=x.t*(a*x.p+(b-a)*x.q);
   return m.ask({ask:`How many cups did ${A} throw away?`,unit:'cups',answer:x.d,
    context:[`${A} had ${N} cups. Some of the cups were cracked and were thrown away.`,`${A} sold ${a}/${b} of the cups that were left at ${usd(x.p)} each and the rest at ${usd(x.q)} each. ${A} collected ${usd(R)}.`],
    clue:'Find the money from one group of cups that are left. Then see how many such groups there were.',start:`Out of every ${b} cups left, ${a} ${a===1?'is':'are'} sold at ${usd(x.p)} and ${b-a} at ${usd(x.q)}. Find the money from every ${b} cups.`,
    steps:[[`Money from every ${b} cups left.`,`${a} × ${x.p} + ${b-a} × ${x.q} = ${a*x.p+(b-a)*x.q}`],['Find how many such groups.',`${R} ÷ ${a*x.p+(b-a)*x.q} = ${x.t}`],['Find the cups that were left.',`${x.t} × ${b} = ${Rm}`],['Take them away from the cups at first.',`${N} − ${Rm} = ${x.d}`]],
    slips:[{value:Rm,slip:'the cups left were given',say:'That is the number of cups that were left. Take it away from the total.'}]});
  }},
 {id:'p5-percent-used-in-two-groups',family:'percentage:F022',from:[99777,100864],title:'Overall percentage from two groups',objective:'Take a percentage of each group and add them to find the overall percentage.',skillIds:['P5.S.PCT.03','P5.S.FRAC.01'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [a,b]=m.r.pick([[1,4],[3,4],[1,5],[2,5],[3,5],[1,2],[3,10],[7,10]] as [number,number][]),r=m.until(()=>m.r.pick([10,20,25,30,40,50,60,75]),x=>Number.isInteger((100*a/b+(b-a)/b*x)*2));
    const blue=100*a/b,red=100-blue,used=red*r/100,ans=blue+used;
    return m.ask({ask:'What percentage of the beads was used to make the bracelet?',unit:'%',answer:ans,
     context:[`There are some beads in a box. ${a}/${b} of them are blue and the rest are red.`,`${A} uses all the blue beads and ${r}% of the red beads to make a bracelet.`],
     clue:'Imagine there are 100 beads. Find how many are blue and red, then how many are used.',start:`Take 100 beads. ${a}/${b} of 100 are blue.`,
     steps:[['Blue beads out of 100.',`${a}/${b} × 100 = ${plain(blue)}`],['Red beads out of 100.',`100 − ${plain(blue)} = ${plain(red)}`],['Red beads used.',`${r}% of ${plain(red)} = ${plain(used)}`],['Beads used out of 100 is the percentage.',`${plain(blue)} + ${plain(used)} = ${plain(ans)}`]],
     slips:[{value:blue+r,slip:'the percentages were added directly',say:`${r}% is only of the red beads, not of all the beads.`},{value:used,slip:'the blue beads were left out',say:'All the blue beads were used too. Add them.'}]});
   }
   const [a,b]=m.r.pick([[2,5],[3,5],[1,4],[3,4],[1,2],[3,10],[7,10]] as [number,number][]),[g1,g2]=m.r.pick([['boys','girls'],['adults','children'],['men','women']]);
   const x=m.until(()=>({r1:m.r.pick([10,20,25,30,40,50,60,70,80]),r2:m.r.pick([10,20,25,30,40,50,60,70,80])}),y=>y.r1!==y.r2&&Number.isInteger((100*a/b*y.r1/100+100*(b-a)/b*y.r2/100)*2));
   const n1=100*a/b,n2=100-n1,c1=n1*x.r1/100,c2=n2*x.r2/100,ans=c1+c2;
   return m.ask({ask:'What percentage of all the people in the group wear a watch?',unit:'%',answer:ans,
    context:[`In a group, ${a}/${b} of the people are ${g1} and the rest are ${g2}.`,`${x.r1}% of the ${g1} and ${x.r2}% of the ${g2} wear a watch.`],
    clue:'Imagine there are 100 people. Find how many wear a watch in each group.',start:`Out of 100 people, ${a}/${b} of 100 are ${g1}.`,
    steps:[[`${g1} out of 100.`,`${a}/${b} × 100 = ${plain(n1)}`],[`${g2} out of 100.`,`100 − ${plain(n1)} = ${plain(n2)}`],[`${g1} who wear a watch.`,`${x.r1}% of ${plain(n1)} = ${plain(c1)}`],[`${g2} who wear a watch.`,`${x.r2}% of ${plain(n2)} = ${plain(c2)}`],['Add them. Out of 100 people this is the percentage.',`${plain(c1)} + ${plain(c2)} = ${plain(ans)}`]],
    slips:[{value:(x.r1+x.r2)/2,slip:'the two percentages were averaged',say:'The two groups are not the same size, so you cannot just average the percentages.'}]});
  }},
 {id:'p5-discount-rate-from-prices',family:'percentage:F010',from:[106643],title:'Find a discount as a percentage',objective:'Work out the usual price, then say what percentage of it was taken off.',skillIds:['P5.S.PCT.04','P5.S.PCT.03'],
  make:m=>{
   const [A,B]=two(m.r),item=m.r.pick(['watch','bag','camera','jacket']);
   const x=m.until(()=>({O:m.r.pick([200,250,300,400,500,600,800,1000]),d:m.r.pick([10,20,25,30,40]),k:m.r.pick([5,10,15,20,25,30,35])}),y=>y.k!==y.d&&y.O*y.d%100===0&&y.O*y.k%100===0);
   if(m.variant(2)===0){
    const px=x.O*(100-x.d)/100,py=x.O*(100-x.k)/100,off=x.O-py;
    return m.ask({ask:`What percentage discount did ${B} get?`,unit:'%',answer:x.k,
     context:[`A shop sells a ${item} at one usual price. ${A} paid ${usd(px)} for the ${item} after a ${x.d}% discount.`,`${B} bought the same ${item} on another day and paid ${usd(py)}.`],
     clue:'Find the usual price first. Then compare the discount in dollars with the usual price.',start:`${usd(px)} is ${100-x.d}% of the usual price. Find 1% first.`,
     steps:[['Find 1% of the usual price.',`${px} ÷ ${100-x.d} = ${plain(px/(100-x.d))}`],['Find the usual price (100%).',`${plain(px/(100-x.d))} × 100 = ${x.O}`],[`Find how much ${B} saved.`,`${x.O} − ${py} = ${off}`],['Write the saving as a percentage of the usual price.',`${off} ÷ ${x.O} × 100 = ${x.k}%`]],
     slips:[{value:100*py/x.O,slip:'the price paid was given as a percentage',say:`That is the percentage that ${B} paid. The discount is what was taken off.`},{value:off*100/py,slip:'the saving was compared with the price paid',say:'Compare the saving with the usual price, not with the price paid.'}]});
   }
   const S=x.O*(100-x.d)/100,X=x.O*x.k/100;
   return m.ask({ask:`The second reduction is what percentage of the usual price?`,unit:'%',answer:x.k,
    context:[`The price of a ${item} was ${usd(S)} after a ${x.d}% discount from the usual price.`,`${A} later saw the ${item} with the price lowered by another ${usd(X)}.`],
    clue:'The percentage must be of the usual price. Find the usual price first.',start:`${usd(S)} is ${100-x.d}% of the usual price.`,
    steps:[['Find 1% of the usual price.',`${S} ÷ ${100-x.d} = ${plain(S/(100-x.d))}`],['Find the usual price.',`${plain(S/(100-x.d))} × 100 = ${x.O}`],['Write the second reduction as a percentage of it.',`${X} ÷ ${x.O} × 100 = ${x.k}%`]],
    slips:[{value:X*100/S,slip:'the reduced price was used as the whole',say:`The percentage is of the usual price (${usd(x.O)}), not of ${usd(S)}.`}]});
  }},
 {id:'p5-stamps-and-coins-feasible',family:'money:F038',from:[88088,109957],title:'Spending all the money on two coin or stamp values',objective:'Test which counts fit the exact amount, then find the greatest number or the total that is not possible.',skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [a,b]=m.r.pick([[20,50],[10,50],[30,50],[20,30],[10,30]] as [number,number][]);
    const best=(T:number)=>{let y=-1;for(let k=1;k*b<T;k++)if((T-k*b)%a===0)y=k;return y;};
    const T=m.until(()=>m.r.int(40,400)*10,t=>{const y=best(t);return y>=4&&y!==Math.floor(t/b);});
    const y=best(T),x=(T-y*b)/a;
    return m.ask({ask:`What is the greatest number of ${b}-cent stamps that ${A} can buy?`,unit:'stamps',answer:y,
     context:[`${A} has ${usd(T/100)}. ${A} spends all of it on ${a}-cent stamps and ${b}-cent stamps, and buys at least one of each kind.`],
     clue:'Buy as many of the dearer stamps as you can, but the money left must be exactly enough for whole cheaper stamps.',start:`Change ${usd(T/100)} into cents: ${T} cents. Try fewer and fewer ${b}-cent stamps until the rest is a multiple of ${a}.`,
     steps:[['Change to cents.',`${usd(T/100)} = ${T} cents`],[`Try the most ${b}-cent stamps first and check that the rest is a multiple of ${a}. Keep going down until it is.`,`${y} × ${b} = ${y*b}, rest ${T-y*b}`],[`Check the ${a}-cent stamps.`,`${T-y*b} ÷ ${a} = ${x}`],['So the greatest number is',`${y}`]],
     slips:[{value:Math.floor(T/b),slip:'the money was divided by the price of one stamp only',say:`The money left must also buy some ${a}-cent stamps with nothing left over, and at least one.`}]});
   }
   const vals=[10,20,50],name=['ten-cent','twenty-cent','fifty-cent'],k=3;
   const totals=(c:number[])=>{const set=new Set<number>();for(let i=0;i<=c[0];i++)for(let j=0;j<=c[1];j++)for(let l=0;l<=c[2];l++)if(i+j+l===k)set.add(i*vals[0]+j*vals[1]+l*vals[2]);return [...set].sort((p,q)=>p-q);};
   const counts=m.until(()=>m.r.pick([[1,2,2],[2,1,2],[2,2,1],[1,1,3],[1,3,1],[3,1,1],[2,2,2]] as number[][]),c=>{const p=totals(c);const miss:number[]=[];for(let v=p[0];v<=p[p.length-1];v+=10)if(!p.includes(v))miss.push(v);return p.length>=4&&miss.length>=1;});
   const poss=totals(counts),miss:number[]=[];for(let v=poss[0];v<=poss[poss.length-1];v+=10)if(!poss.includes(v))miss.push(v);
   const bad=m.r.pick(miss),others=m.r.shuffle(poss).slice(0,3);
   return m.choose({ask:'Which of these amounts could not be the total value of the 3 coins?',answer:cents(bad),
    context:[`${A} has these coins in a wallet: ${counts.map((c,i)=>`${c} ${name[i]} ${c===1?'coin':'coins'}`).join(', ')}.`,`${A} takes out 3 coins and puts them in a collection box.`],
    clue:'List the totals that 3 of the coins can make. The amount that cannot be made is the answer.',start:'Try the smallest total first, then the next, and so on.',
    steps:[['List every way to take 3 coins and add the values.',`Possible totals: ${poss.map(cents).join(', ')}`],['The amount that is not in the list is the answer.',`${cents(bad)}`]]},others.map(cents));
  }},
 {id:'p5-equal-share-of-money',family:'money:F031',from:[57494,73526],title:'Share money equally among some people',objective:'Find the total cost or the money left, then divide it equally among the people.',skillIds:['P4.S.MD.03','P4.S.DEC.05'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const k=m.r.int(2,5),[thing,pl]=m.r.pick([['bar of chocolate','bars of chocolate'],['box of biscuits','boxes of biscuits'],['bag of fruit','bags of fruit']]);
    const x=m.until(()=>({q:m.r.int(3,8),p:m.r.pick([2,3,4,5,6,1.2,2.4,3.6,4.8])}),y=>Math.round(y.q*y.p*100)%(k+1)===0&&y.q*y.p/(k+1)!==k+1&&y.q*y.p/(k+1)!==k&&y.q!==k+1&&y.p!==y.q*y.p/(k+1)),total=x.q*x.p,share=total/(k+1);
    return m.ask({ask:`How much did each person pay?`,unit:'dollars',answer:share,
     context:[`${A} and ${k} friends shared the cost of ${x.q} ${pl} equally. Each ${thing} cost ${usd(x.p)}.`],
     clue:'Find the total cost first. Then share it among all the people, including the one named.',start:`${A} and ${k} friends: that is ${k+1} people.`,
     steps:[['Find the total cost.',`${x.q} × ${x.p} = ${plain(total)}`],['Count the people.',`1 + ${k} = ${k+1}`],['Share the cost equally.',`${plain(total)} ÷ ${k+1} = ${f2(share)}`]],
     slips:[{value:total/k,slip:'the cost was shared among the friends only',say:`${A} pays too. Divide by ${k+1}.`},{value:total,slip:'the total was given',say:'That is the cost for everyone. Divide it by the number of people.'}]});
   }
   const M=m.r.pick(MRS),k=m.r.int(2,5),x=m.until(()=>({n:m.r.int(5,12),d:m.r.pick([2,5,10]),s:m.r.int(10,40)}),y=>y.n*y.d>y.s+k&&(y.n*y.d-y.s)%(k+1)===0&&(y.n*y.d-y.s)/(k+1)>=2&&(y.n*y.d-y.s)/(k+1)!==k+1&&(y.n*y.d-y.s)/(k+1)!==k),left=x.n*x.d-x.s,share=left/(k+1);
   return m.ask({ask:`How much did each person get?`,unit:'dollars',answer:share,
    context:[`${M} had ${x.n} notes of ${usd(x.d)} each. She used ${usd(x.s)} to buy some fruit.`,`She shared the money that was left equally among her ${k} children and herself.`],
    clue:'Find how much money was left. Then divide it by the number of people sharing.',start:`The notes are worth ${x.n} × ${x.d} dollars.`,
    steps:[['Find the money at first.',`${x.n} × ${x.d} = ${x.n*x.d}`],['Take away the money spent.',`${x.n*x.d} − ${x.s} = ${left}`],['Count the people sharing.',`${k} + 1 = ${k+1}`],['Share equally.',`${left} ÷ ${k+1} = ${share}`]],
    slips:[{value:left/k,slip:'the money was shared among the children only',say:`${M} also takes a share. Divide by ${k+1}.`}]});
  }},
 {id:'p5-price-table-bands',family:'money:F014',from:[12942,51974],title:'Charges from a table of bands',objective:'Find which band each amount falls in and read or add the charges.',skillIds:['P4.S.GRAPH.01','P5.S.RATE.02'],
  make:m=>{
   const [A,B]=two(m.r),th=m.r.pick([[20,50,100,250],[100,250,500,1000],[50,100,200,500]]);
   const prices:number[]=[];let c=m.r.pick([60,70,85,90,100]);for(let i=0;i<4;i++){prices.push(c);c+=m.r.pick([20,30,45,55,80,120]);}
   const pick=(i:number)=>{const lo=i?th[i-1]:0,hi=th[i];return m.r.int(lo+Math.ceil((hi-lo)/5),hi-Math.ceil((hi-lo)/5));};
   const i1=m.r.int(0,3),i2=m.until(()=>m.r.int(0,3),j=>j!==i1),w1=pick(i1),w2=pick(i2),cost=(i:number)=>prices[i]/100;
   const t=table('Postage rates for letters',['Mass not over','Postage'],th.map((h,i)=>[`${h} g`,usd(cost(i))]));
   const v=m.variant(3);
   const rule='A letter is charged at the rate of the first row whose mass limit it does not go over.';
   if(v===0)return m.ask({ask:`How much postage did ${A} pay?`,unit:'dollars',answer:cost(i1),context:[`${A} mailed a letter with a mass of ${w1} g. ${rule}`],picture:t,
    clue:'Find the first mass limit that the letter does not go over.',start:`${w1} g is more than ${i1?th[i1-1]:0} g and not over ${th[i1]} g.`,
    steps:[['Find the row.',`${i1?th[i1-1]:0} g < ${w1} g ≤ ${th[i1]} g`],['Read the postage.',`${usd(cost(i1))}`]]});
   if(v===1)return m.ask({ask:`How much postage did ${A} pay altogether?`,unit:'dollars',answer:cost(i1)+cost(i2),context:[`${A} mailed one letter with a mass of ${w1} g and another with a mass of ${w2} g. ${rule}`],picture:t,
    clue:'Find the row for each letter, then add the two postages.',start:`Find the row for ${w1} g and the row for ${w2} g.`,
    steps:[[`Row for ${w1} g.`,`${usd(cost(i1))}`],[`Row for ${w2} g.`,`${usd(cost(i2))}`],['Add.',`${cost(i1).toFixed(2)} + ${cost(i2).toFixed(2)} = ${(cost(i1)+cost(i2)).toFixed(2)}`]],
    slips:[{value:2*cost(i1),slip:'one rate was used twice',say:'The two letters can be in different rows.'}]});
   return m.ask({ask:`How much more postage did the heavier letter need than the lighter letter?`,unit:'dollars',answer:Math.abs(cost(i1)-cost(i2)),context:[`${A} mailed a letter with a mass of ${w1} g. ${B} mailed a letter with a mass of ${w2} g. ${rule}`],picture:t,
    clue:'Find the postage for each letter, then take the smaller from the larger.',start:`Find the row for ${w1} g and the row for ${w2} g.`,
    steps:[[`Row for ${w1} g.`,`${usd(cost(i1))}`],[`Row for ${w2} g.`,`${usd(cost(i2))}`],['Find the difference.',`${Math.max(cost(i1),cost(i2)).toFixed(2)} − ${Math.min(cost(i1),cost(i2)).toFixed(2)} = ${Math.abs(cost(i1)-cost(i2)).toFixed(2)}`]]});
  }},
 {id:'p5-revenue-sum-and-difference',family:'money:F034',from:[65932],title:'Price from total money and the difference in money',objective:'Use a total and a difference in money to find the money from each kind, then the price of one item.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),[o1,o2,p1,p2]=m.r.pick([['chair','table','chairs','tables'],['cap','jacket','caps','jackets'],['mug','teapot','mugs','teapots']]);
   const x=m.until(()=>({n:m.r.int(12,45),k:m.r.int(2,5),c:m.r.int(20,90),E:m.r.int(10,60)}),y=>(y.k-1)*y.c>y.E+10);
   const R1=x.k*x.n*x.c,R2=x.n*(x.c+x.E),T=R1+R2,D=R1-R2,price=x.c+x.E;
   return m.ask({ask:`Find the price of one ${o2}.`,unit:'dollars',answer:price,
    context:[`${A} collected ${usd(T)} from selling some ${p1} and ${p2}. ${A} sold ${x.k} times as many ${p1} as ${p2}.`,`The ${p1} brought in ${usd(D)} more than the ${p2}. Each ${o2} cost ${usd(x.E)} more than each ${o1}.`],
    clue:`First find the money from the ${p1} alone and from the ${p2} alone. Then compare the prices for the same number of items.`,start:`The ${p1} and ${p2} together made ${usd(T)} and the ${p1} made ${usd(D)} more.`,
    steps:[[`Money from the ${p2}: take the difference from the total and halve it.`,`(${T} − ${D}) ÷ 2 = ${R2}`],[`Money from the ${p1}.`,`${R2} + ${D} = ${R1}`],[`${x.k} times the money from the ${p2} is the money for as many ${p2} as there are ${p1}.`,`${x.k} × ${R2} = ${x.k*R2}`],[`These ${p2} cost ${usd(x.E)} more each than the ${p1}, so the extra money is`,`${x.k*R2} − ${R1} = ${x.k*R2-R1}`],[`The extra money is the number of ${p1} × ${x.E}, and the number of ${p1} is ${x.k} times the number of ${p2}. Find the number of ${p2}.`,`${x.k*R2-R1} ÷ ${x.k*x.E} = ${x.n}`],[`Price of one ${o2}.`,`${R2} ÷ ${x.n} = ${price}`]],
    slips:[{value:x.c,slip:`the price of a ${o1} was given`,say:`That is the price of a ${o1}. A ${o2} costs ${usd(x.E)} more.`}]});
  }},
 {id:'p5-ordinary-and-night-parking',family:'money:F027',from:[36848,73336],title:'Parking charges by day and by night',objective:'Split the time into the day period and the night period and add the fee for each.',skillIds:['P3.S.TIME.02','P5.S.RATE.02'],
  make:m=>{
   const A=m.r.pick(NAMES),r=m.r.pick([1,1.5,2,2.5]),night=m.r.pick([4,5,6,8]),v=m.variant(2);
   const t=table('Parking charges',['Time','Charge'],[['7 a.m. to 5 p.m.',`${usd(r)} for every hour or part of an hour`],['5 p.m. to 7 a.m.',`${usd(night)} for the whole night`]]);
   const x=m.until(()=>({arr:v===0?m.r.int(96,200)*5:m.r.int(210,276)*5,dep:m.r.int(86,200)*5}),y=>y.dep>7*60+10&&(v===0?y.arr<17*60-30:y.arr>=17*60+30));
   const first=v===0?17*60-x.arr:0,h1=Math.ceil(first/60),after=x.dep-7*60,h2=Math.ceil(after/60),fee=(v===0?h1*r:0)+night+h2*r;
   const [d1,d2]=m.r.pick([['Monday','Tuesday'],['Wednesday','Thursday'],['Thursday','Friday']]),hm=(n:number)=>`${Math.floor(n/60)} h ${n%60} min`;
   return m.ask({ask:`How much parking fee did ${A} pay?`,unit:'dollars',answer:fee,context:[`${A} parked a car at ${clock(x.arr)} on ${d1} and drove it out of the car park at ${clock(x.dep)} on ${d2}.`],picture:t,
    clue:'Split the time into the day part and the night part. Charge each part by its own rule.',start:v===0?`The first day part is from ${clock(x.arr)} to 5:00 p.m. The second day part is from 7:00 a.m. to ${clock(x.dep)}.`:`The car was there for one whole night. Then count the time from 7:00 a.m. to ${clock(x.dep)}.`,
    steps:[...(v===0?[[`Time from ${clock(x.arr)} to 5:00 p.m.`,`${hm(first)}, which is charged as ${h1} h`] as [string,string],['Charge for it.',`${h1} × ${r} = ${plain(h1*r)}`] as [string,string]]:[]),['The night is charged once.',`${usd(night)}`],[`Time from 7:00 a.m. to ${clock(x.dep)}.`,`${hm(after)}, which is charged as ${h2} h`],['Charge for it.',`${h2} × ${r} = ${plain(h2*r)}`],['Add the charges.',`${v===0?`${plain(h1*r)} + ${night} + ${plain(h2*r)}`:`${night} + ${plain(h2*r)}`} = ${f2(fee)}`]],
    slips:[{value:((v===0?first:0)+after)/60*r+night,slip:'part hours were not rounded up',say:'Every part of an hour is charged as a whole hour.'}]});
  }},
 {id:'p5-same-budget-new-price',family:'money:F035',from:[84548],title:'Same money, a higher price, fewer items',objective:'Compare what the same money buys at two prices to find the price and the money.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),thing=m.r.pick(['notebooks','pens','rulers','toy cars']);
   const x=m.until(()=>({k:m.r.int(2,5),mm:m.r.int(10,40),e:m.r.pick([0.2,0.4,0.5,1,2])}),y=>Math.abs(Math.round(y.mm*y.e*100/y.k)-y.mm*y.e*100/y.k)<1e-9&&y.mm*y.e/y.k>=0.5&&y.mm*y.e/y.k<=15),k=x.k,p=Math.round(x.mm*x.e*100/k)/100,n=x.mm+k,B=n*p;
   return m.ask({ask:`How much money does ${A} have?`,unit:'dollars',answer:B,
    context:[`${A} has just enough money to buy ${n} ${thing}. If the price of each one were ${usd(x.e)} more, ${A} could buy only ${x.mm} ${thing} with the same money.`],
    clue:'The money is the same. The extra price paid for the items that can still be bought is the price of the items that cannot be bought.',start:`At the higher price, ${x.mm} ${thing} cost ${usd(x.mm*x.e)} more than they did at the lower price.`,
    steps:[['Find how many fewer could be bought.',`${n} − ${x.mm} = ${k}`],[`The extra money for ${x.mm} items is the cost of those ${k} items at the usual price.`,`${x.mm} × ${x.e} = ${plain(x.mm*x.e)}`],['Find the usual price of one.',`${plain(x.mm*x.e)} ÷ ${k} = ${plain(p)}`],['Find the money.',`${n} × ${plain(p)} = ${f2(B)}`]],
    slips:[{value:p,slip:'the price of one was given',say:'That is the price of one item. Find the money for all of them.'}]});
  }},
 {id:'p5-more-after-discount',family:'percentage:F011',from:[10664],title:'How many more can be bought after a price change',objective:'Use the same money at a changed price to find how many more or fewer can be bought.',skillIds:['P5.S.PCT.04','P5.S.RATE.02'],
  make:m=>{
   const A=m.r.pick(NAMES),thing=m.r.pick(['egg tarts','muffins','buns','pencils']),up=m.variant(2)===1;
   const rr=up?m.r.pick([10,20,25,50]):m.r.pick([10,20,25,40,50]),ret=up?100+rr:100-rr,g=((a,b)=>{while(b){[a,b]=[b,a%b];}return a;})(100,ret),unit=ret/g;
   const n=unit*m.r.int(2,Math.max(3,Math.floor(60/unit))),p=m.until(()=>m.r.pick([1.2,1.5,2,2.2,2.5,3.2,0.8]),z=>Math.abs(z*ret-Math.round(z*ret))<1e-9),B=n*p,n2=n*100/ret,diff=Math.abs(n2-n);
   return m.ask({ask:`How many ${up?'fewer':'more'} ${thing} can ${A} buy with the same money?`,unit:thing,answer:diff,
    context:[`${thing[0].toUpperCase()+thing.slice(1)} are sold at ${usd(p)} each. ${A} has just enough money to buy ${n} of them.`,up?`The shop then puts the price up by ${rr}%.`:`The shop then gives a ${rr}% discount.`],
    clue:'Find the new price of one. The money does not change, so divide it by the new price.',start:`The new price is ${ret}% of ${usd(p)}.`,
    steps:[['Find the money.',`${n} × ${p} = ${plain(B)}`],['Find the new price.',`${ret}% of ${p} = ${plain(p*ret/100)}`],['Find how many can be bought now.',`${plain(B)} ÷ ${plain(p*ret/100)} = ${n2}`],[up?'Find how many fewer.':'Find how many more.',`${up?`${n} − ${n2}`:`${n2} − ${n}`} = ${diff}`]],
    slips:[{value:n2,slip:'the new number was given',say:`That is the number ${A} can buy now. Compare it with the number ${A} could buy at first.`}]});
  }},
 {id:'p5-withdraw-then-interest',family:'percentage:F013',from:[18277],title:'Money in the bank after taking some out and adding interest',objective:'Take out the money that is not saved, then add one year of interest to the rest.',skillIds:['P5.S.PCT.04','P5.S.PCT.03'],
  make:m=>{
   const x=m.until(()=>({X:m.r.int(30,120)*100,Y:m.r.int(5,25)*100,r:m.r.pick([2,3,4,5,6,8])}),y=>y.X>y.Y+1000),left=x.X-x.Y,int=left*x.r/100,end=left+int;
   if(m.variant(2)===0){
    const A=m.r.pick(NAMES),W=m.r.pick(['friend','cousin','neighbour','charity']);
    return m.ask({ask:`How much money did ${A} have in the bank at the end of 1 year?`,unit:'dollars',answer:end,
     context:[`${A} had ${usd(x.X)}. ${A} gave ${usd(x.Y)} to a ${W} and put the rest of the money in the bank.`,`The bank paid ${x.r}% interest at the end of the year.`],
     clue:'Find the money put in the bank first. Then find the interest on that money and add it.',start:`${usd(x.X)} − ${usd(x.Y)} is put in the bank.`,
     steps:[['Money put in the bank.',`${x.X} − ${x.Y} = ${left}`],['Interest for 1 year.',`${x.r}% of ${left} = ${int}`],['Add the interest.',`${left} + ${int} = ${end}`]],
     slips:[{value:x.X*(100+x.r)/100,slip:'the money given away was not taken off first',say:`Interest is paid only on the money in the bank. Take away ${usd(x.Y)} first.`},{value:int,slip:'only the interest was given',say:'That is the interest. The question asks for all the money in the bank.'}]});
   }
   const M=m.r.pick(MRS);
   return m.ask({ask:'How much money was in the account at the end of the year?',unit:'dollars',answer:end,
    context:[`${M} had ${usd(x.X)} in a bank account. She took ${usd(x.Y)} out of the account.`,`The bank paid ${x.r}% interest on the money left in the account at the end of the year.`],
    clue:'Find the money left in the account. The interest is a percentage of that amount.',start:`The money left is ${usd(x.X)} − ${usd(x.Y)}.`,
    steps:[['Money left in the account.',`${x.X} − ${x.Y} = ${left}`],['Interest.',`${x.r}% of ${left} = ${int}`],['Add the interest.',`${left} + ${int} = ${end}`]],
    slips:[{value:x.X*(100+x.r)/100,slip:'the money taken out was ignored',say:`Interest is paid on the money left, which is ${usd(left)}.`}]});
  }},
 {id:'p5-coins-with-extra-count',family:'money:F036',from:[85437],title:'Count the coins when one kind has extra',objective:'Take the extra coins away, pair up the rest and find the number of coins.',skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
  make:m=>{
   const A=m.r.pick(NAMES),[a,b]=m.r.pick([[50,20],[50,10],[20,10],[50,5],[20,5]] as [number,number][]),e=m.r.int(2,6),n=m.r.int(4,15),T=e*a+n*(a+b),total=2*n+e;
   return m.ask({ask:`How many coins does ${A} have altogether?`,unit:'coins',answer:total,
    context:[`${A} has only ${a}-cent coins and ${b}-cent coins. There are ${e} more ${a}-cent coins than ${b}-cent coins.`,`The total value of all the coins is ${usd(T/100)}.`],
    clue:'Take away the extra coins. The coins left can be put in pairs, one of each kind.',start:`The ${e} extra ${a}-cent coins are worth ${e*a} cents.`,
    steps:[['Change the total to cents.',`${usd(T/100)} = ${T} cents`],['Take away the value of the extra coins.',`${T} − ${e} × ${a} = ${T-e*a} cents`],['One pair of coins is worth',`${a} + ${b} = ${a+b} cents`],['Number of pairs.',`${T-e*a} ÷ ${a+b} = ${n}`],['Coins in the pairs, then add the extra coins.',`${n} × 2 + ${e} = ${total}`]],
    slips:[{value:n,slip:'only the number of pairs was given',say:'Each pair has 2 coins, and the extra coins must be counted too.'},{value:2*n,slip:'the extra coins were forgotten',say:`Add the ${e} extra coins.`}]});
  }},
 {id:'p5-fixed-or-percent-discount',family:'percentage:F008',from:[40897],title:'Compare a fixed discount with a percentage discount',objective:'Work out the price after each kind of discount and compare them.',skillIds:['P5.S.PCT.04','P5.S.PCT.03'],
  make:m=>{
   const item=m.r.pick(['dress','jacket','bag','pair of shoes']);
   if(m.variant(2)===0){
    const x=m.until(()=>({U:m.r.int(6,30)*10,p:m.r.pick([10,15,20,25,30,40]),f:m.r.int(2,12)*5}),y=>y.U*y.p%100===0&&Math.abs(y.f-y.U*y.p/100)>=5&&y.f<y.U/2),pct=x.U*x.p/100,pf=x.U-x.f,pp=x.U-pct;
    return m.ask({ask:`How much cheaper is the ${item} at the shop with the lower price?`,unit:'dollars',answer:Math.abs(pf-pp),
     context:[`The usual price of a ${item} is ${usd(x.U)} in both Shop A and Shop B.`,`Shop A takes ${usd(x.f)} off. Shop B gives a ${x.p}% discount.`],
     clue:'Find the price in each shop after its discount. Then find the difference.',start:`${x.p}% of ${usd(x.U)} is the discount in Shop B.`,
     steps:[['Discount in Shop B.',`${x.p}% of ${x.U} = ${pct}`],['Price in Shop A.',`${x.U} − ${x.f} = ${pf}`],['Price in Shop B.',`${x.U} − ${pct} = ${pp}`],['Find the difference.',`${Math.max(pf,pp)} − ${Math.min(pf,pp)} = ${Math.abs(pf-pp)}`]],
     slips:[{value:Math.abs(x.f-x.p),slip:'the percentage was used as dollars',say:`${x.p}% of ${usd(x.U)} is not ${usd(x.p)}. Find the percentage of the usual price first.`}]});
   }
   const x=m.until(()=>({U:m.r.pick([60,80,100,120,150,200,250,300]),p:m.r.pick([10,20,25,30,40]),f:m.r.int(2,15)*5,eq:m.r.int(0,2)}),y=>y.U*y.p%100===0&&y.f<y.U/2),pc=x.U*x.p/100,F=x.eq===0?pc:x.f;
   const cho=pc===F?'The two shops have the same price.':F>pc?'Shop A has the lower price.':'Shop B has the lower price.';
   return m.choose({ask:'Which statement is correct?',answer:cho,
    context:[`The usual price of a ${item} is ${usd(x.U)} in both Shop A and Shop B.`,`Shop A takes ${usd(F)} off. Shop B gives a ${x.p}% discount.`],
    clue:'Change the percentage discount into dollars and compare it with the fixed discount.',start:`${x.p}% of ${usd(x.U)} is the discount in Shop B.`,
    steps:[['Discount in Shop B.',`${x.p}% of ${x.U} = ${pc}`],['Compare the two discounts.',`${usd(F)} and ${usd(pc)}`],[`A bigger discount means a lower price, so: ${cho}`]]},['The two shops have the same price.','Shop A has the lower price.','Shop B has the lower price.'].filter(s=>s!==cho));
  }},
 {id:'p5-price-sum-and-mixed-cost',family:'money:F012',from:[11743],title:'Price of one item from a pair price and a mixed bill',objective:'Use the price of a pair to take equal numbers away from a mixed bill and find one price.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(MRS),[o1,p1,o2,p2]=m.r.pick([['pair of scissors','pairs of scissors','pencil','pencils'],['notebook','notebooks','pen','pens'],['ruler','rulers','eraser','erasers']]);
   const x=m.until(()=>({s:m.r.int(8,60)*10,p:m.r.int(3,30)*10,n1:m.r.int(9,20),n2:m.r.int(4,12)}),y=>y.n1-y.n2>=3&&y.s>y.p);
   const S=x.s+x.p,T=x.n1*x.s+x.n2*x.p,rest=T-x.n2*S;
   return m.ask({ask:`Find the cost of one ${o1}.`,unit:'dollars',answer:x.s/100,
    context:[`${A} paid ${usd(T/100)} for ${x.n1} ${p1} and ${x.n2} ${p2}.`,`${an(o1)[0].toUpperCase()+an(o1).slice(1)} and ${an(o2)} together cost ${usd(S/100)}.`],
    clue:`Put ${x.n2} of the ${p1} with the ${x.n2} ${p2}. Each pair costs the same.`,start:`${x.n2} ${p2} and ${x.n2} of the ${p1} make ${x.n2} sets, each costing ${usd(S/100)}.`,
    steps:[[`Cost of ${x.n2} sets of one ${o1} and one ${o2}.`,`${x.n2} × ${S/100} = ${plain(x.n2*S/100)}`],[`Take it away from the bill. What is left is the cost of the extra ${p1}.`,`${T/100} − ${plain(x.n2*S/100)} = ${plain(rest/100)}`],[`Number of extra ${p1}.`,`${x.n1} − ${x.n2} = ${x.n1-x.n2}`],[`Cost of one ${o1}.`,`${plain(rest/100)} ÷ ${x.n1-x.n2} = ${f2(x.s/100)}`]],
    slips:[{value:T/100/(x.n1+x.n2),slip:'the bill was divided by the number of items',say:`The ${p1} and ${p2} cost different amounts. Use the cost of a ${o1} and ${o2} together.`}]});
  }},
 {id:'p5-overlap-rectangles-percent',family:'percentage:F006',from:[73544],title:'Percentage of two overlapping rectangles',objective:'Use the ratio of the overlap to one rectangle to find a percentage of the whole figure.',skillIds:['P5.S.PCT.01','P5.S.PCT.02'],
  make:m=>{
   const [a,b,f1,f2]=m.r.pick([[2,5,1/2,4/5],[1,3,1/2,2/3],[2,3,4/5,5/6],[3,4,9/10,5/6],[4,7,2/3,6/7]] as number[][]),W=m.r.int(8,12),H=m.r.int(5,8),asked=m.variant(2)===1;
   const ow=W*f1,oh=H*f2,union=2*b-a,ans=(asked?a:union-a)*100/union;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'paper'},{k:'poly',p:rect(W-ow,H-oh,W,H),fill:'paper'},{k:'poly',p:rect(W-ow,H-oh,ow,oh),fill:'shade'}];
   return m.ask({ask:`What percentage of the whole figure is ${asked?'':'not '}shaded?`,unit:'%',answer:ans,
    context:['The figure is made of 2 identical rectangles that overlap. The part where they overlap is shaded.',`The area of the shaded part to the area of one rectangle is in the ratio ${a} : ${b}.`],
    picture:figure(`Two identical rectangles overlap at one corner. The overlap is shaded. The area of the shaded part : the area of one rectangle = ${a} : ${b}.`,items),
    clue:'Use units. Let the shaded part and one whole rectangle be some number of units. The overlap is only one part of the whole figure.',start:`One rectangle is ${b} units and the shaded part is ${a} units.`,
    steps:[['Units of the whole figure: two rectangles, but the shaded part is counted twice, so take it away once.',`${b} + ${b} − ${a} = ${union}`],[asked?'Shaded units.':'Unshaded units: the whole figure take away the shaded part.',asked?`${a}`:`${union} − ${a} = ${union-a}`],['Write as a percentage of the whole figure.',`${asked?a:union-a}/${union} × 100 = ${plain(ans)}%`]],
    slips:[{value:(asked?a:2*b-a)*100/(2*b),slip:'the whole figure was taken as 2 rectangles',say:'The overlap belongs to both rectangles but is only one part of the figure. Count it once.'}]});
  }},
 {id:'p5-half-squares-shaded',family:'percentage:F004',from:[25905],title:'Percentage shaded with whole squares and half squares',objective:'Count the shaded area in whole squares and half squares, then write it as a percentage.',skillIds:['P5.S.PCT.01','P5.S.PCT.02'],
  make:m=>{
   const [cols,rows]=m.r.pick([[5,4],[5,5],[4,4],[10,2],[5,2],[10,4]] as [number,number][]),cells=cols*rows;
   const x=m.until(()=>({w:m.r.int(1,Math.floor(cells/2)),h:m.r.int(1,4)}),y=>y.w+y.h<=cells&&Number.isInteger((y.w+y.h/2)*100/cells*2)&&![cols,rows,cells,y.w,y.h].includes((y.w+y.h/2)*100/cells));
   const units=x.w+x.h/2,pct=units*100/cells,order=m.r.shuffle(Array.from({length:cells},(_,i)=>i));
   const items:FigureItem[]=[],tri:FigureItem[]=[];
   for(let i=0;i<cells;i++){const cx=i%cols,cy=Math.floor(i/cols),pos=order.indexOf(i);
    if(pos<x.w)items.push({k:'poly',p:rect(cx,cy,1,1),fill:'shade'});
    else{items.push({k:'poly',p:rect(cx,cy,1,1),fill:'paper'});
     if(pos<x.w+x.h){const P:Pt[][]=[[[cx,cy],[cx+1,cy],[cx+1,cy+1]],[[cx,cy],[cx+1,cy+1],[cx,cy+1]],[[cx,cy+1],[cx+1,cy],[cx+1,cy+1]],[[cx,cy],[cx+1,cy],[cx,cy+1]]];tri.push({k:'poly',p:P[m.r.int(0,3)],fill:'shade'});}}}
   return m.ask({ask:'What percentage of the figure is shaded?',unit:'%',answer:pct,
    context:['The figure is a rectangle made of identical squares. Some squares are shaded completely. Some squares are shaded in one half only.'],
    picture:figure(`A rectangle made of ${cols} by ${rows} identical squares. ${x.w} ${x.w===1?'square is':'squares are'} shaded completely and ${x.h} ${x.h===1?'square is':'squares are'} half shaded, each cut along a diagonal.`,[...items,...tri]),
    clue:'Two half squares make 1 whole square. Count the shaded area in squares, then compare it with all the squares.',start:`Count the whole squares and the half squares separately. There are ${cells} squares in all.`,
    steps:[['Count all the squares.',`${cols} × ${rows} = ${cells}`],['Change the half squares to whole squares.',`${x.h} × 1/2 = ${plain(x.h/2)}`],['Shaded area in squares.',`${x.w} + ${plain(x.h/2)} = ${plain(units)}`],['Write as a percentage.',`${plain(units)}/${cells} × 100 = ${plain(pct)}%`]],
    slips:[{value:(x.w+x.h)*100/cells,slip:'each half square was counted as a whole square',say:'A half square is only half of a square. Change halves to whole squares first.'},{value:x.w*100/cells,slip:'the half squares were left out',say:'Add the half squares too, as halves.'}]});
  }},
];
export default define(5,PATTERNS);
