import {define,type Pattern} from './define';
import {table} from './figure';
import {num,two} from '../core/kit';

/** Cents to a price: $12 or $12.50. */
const P=(c:number)=>c%100===0?`$${num(c/100)}`:`$${(c/100).toFixed(2)}`;
/** Cents to the text of an answer. */
const S=(c:number)=>c%100===0?String(c/100):(c/100).toFixed(2);
const rn=(x:number,p:number)=>Math.round(x/p)*p;
const D=(n:number)=>n<0?`−$${-n}`:`$${n}`;

const BUY:[string,string][]=[['watch','wallet'],['jacket','belt'],['backpack','raincoat'],['lamp','clock'],['camera case','tripod']];
const SOLD:[string,string][]=[['skirt','skirts'],['blouse','blouses'],['mug','mugs'],['plate','plates'],['cap','caps'],['belt','belts'],['notebook','notebooks'],['folder','folders']];
const TREATS:[string,string][]=[['muffin','muffins'],['bun','buns'],['cookie','cookies'],['sticker','stickers'],['pencil','pencils'],['badge','badges']];
const SIMPLE:[string,string][]=[['pen','pens'],['ruler','rulers'],['notebook','notebooks'],['muffin','muffins'],['bun','buns'],['mug','mugs'],['plate','plates'],['bowl','bowls'],['cookie','cookies'],['lollipop','lollipops'],['sticker','stickers'],['kite','kites']];
const COINS:Record<number,string>={5:'5-cent',10:'10-cent',20:'20-cent',50:'50-cent'};

const PATTERNS:Pattern[]=[
 {id:'p4-pct2-round-calculated-amount',family:'money:F036',from:[102896,105707],title:'Find an amount of money, then round it off',objective:'Work out the exact amount of money first, then round it to the place the question asks for.',skillIds:['P4.S.WN.02','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r);
   if(v===0){
    const [i,j]=m.r.pick(BUY),{T,x,y}=m.until(()=>({T:m.r.int(15,48)*10,x:m.r.int(11,99),y:m.r.int(11,89)}),d=>d.T-d.x-d.y>=20&&(d.T-d.x-d.y)%10!==5);
    const left=T-x-y,ans=rn(left,10),other=ans>left?ans-10:ans+10;
    return m.ask({ask:`How much money did ${a} have left? Round off your answer to the nearest ten dollars.`,answer:ans,unit:'dollars',context:[`${a} had $${T}. ${a} spent $${x} on a ${i} and $${y} on a ${j}.`],
     clue:'Find the exact amount left first. Round only at the end.',start:`Take $${x} and $${y} away from $${T}.`,
     steps:[['Add the two amounts spent.',`$${x} + $${y} = $${x+y}`],['Take it away from the money at first.',`$${T} − $${x+y} = $${left}`],[`Round off to the nearest ten. Look at the ones digit of $${left}.`,`$${left} ≈ $${ans}`]],
     slips:[{value:left,slip:'the amount was not rounded off',say:'That is the exact amount. Now round it off to the nearest ten dollars.'},{value:other,slip:'the amount was rounded in the wrong direction',say:`Look at the ones digit of ${left}. Is it 5 or more?`},{value:rn(T-x,10),slip:'only one amount spent was taken away',say:'Take away both amounts spent.'}]});
   }
   const X=m.r.int(200,900)*10,gap=m.until(()=>m.r.int(30,95)*10,g=>(2*X+g)%100!==50&&(2*X+g)%100!==0),total=2*X+gap,ans=rn(total,100),other=ans>total?ans-100:ans+100;
   return m.ask({ask:'How much money did they have altogether? Round off your answer to the nearest hundred dollars.',answer:ans,unit:'dollars',context:[`${a} had $${num(X)}. ${b} had $${num(gap)} more than ${a}.`],
    clue:'Find how much money the one with more has. Add both amounts and round at the end.',start:`${b} has $${num(X)} + $${num(gap)}.`,
    steps:[[`Find how much money ${b} had.`,`$${num(X)} + $${num(gap)} = $${num(X+gap)}`],['Add both amounts.',`$${num(X)} + $${num(X+gap)} = $${num(total)}`],['Round off to the nearest hundred. Look at the tens digit.',`$${num(total)} ≈ $${num(ans)}`]],
    slips:[{value:total,slip:'the amount was not rounded off',say:'That is the exact total. Now round it off to the nearest hundred dollars.'},{value:other,slip:'the amount was rounded in the wrong direction',say:'Look at the tens digit. Is it 5 or more?'},{value:rn(X+gap,100),slip:'only the larger amount was used',say:`That is only ${b}'s money. Add ${a}'s money too.`}]});
  }},
 {id:'p4-pct2-allowance-and-savings',family:'money:F007',from:[9903,105744],title:'Money left or saved after many days or weeks',objective:'Find the money received over a period and take away what was spent, using a bar graph or a fraction.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r);
   if(v===0){
    const A=m.r.pick([20,25,30]),vals=[0,1,2,3,4].map(()=>m.r.int(1,A/5)*5),spent=vals.reduce((s,x)=>s+x,0);
    return m.ask({ask:`How much money did ${a} have left at the end of the 5 days?`,answer:5*A-spent,unit:'dollars',context:[`${a} was given $${A} pocket money on each day from Monday to Friday.`,`The bar graph shows how much ${a} spent each day.`],
     picture:{type:'bars',labels:['Mon','Tue','Wed','Thu','Fri'],values:vals,scale:5},
     clue:'Find all the money received. Then take away all the money spent.',start:`${a} received $${A} on each of 5 days.`,
     steps:[['Find the money received in 5 days.',`5 × $${A} = $${5*A}`],['Add the amounts spent each day, read from the bars.',`${vals.map(x=>'$'+x).join(' + ')} = $${spent}`],['Take the money spent away from the money received.',`$${5*A} − $${spent} = $${5*A-spent}`]],
     slips:[{value:spent,slip:'only the money spent was found',say:'That is how much was spent. Take it away from all the money received.'},{value:A-spent,slip:'only one day of pocket money was used',say:`${a} was given pocket money on all 5 days.`}]});
   }
   const {n,d,W,f}=m.until(()=>{const [n,d]=m.r.pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5]]);return {n,d,W:d*m.r.int(4,12),f:m.r.int(3,12)};},z=>z.W-z.W*z.n/z.d-z.f>=4),weeks=m.r.pick([4,6,8]),use=W*n/d,week=W-use-f;
   const [thing]=m.r.pick([['snacks'],['drinks'],['toys']]);
   return m.ask({ask:`How much does ${a} save in ${weeks} weeks?`,answer:week*weeks,unit:'dollars',context:[`${a} gets $${W} pocket money every week.`,`Each week, ${a} spends ${n}/${d} of it on ${thing} and $${f} on bus fares. ${a} saves the rest.`],
    clue:'Find how much is saved in one week. Then multiply by the number of weeks.',start:`Find ${n}/${d} of $${W} first.`,
    steps:[[`Find the money spent on ${thing} in one week.`,`${n}/${d} of $${W} = $${use}`],['Take away both amounts spent to find one week of savings.',`$${W} − $${use} − $${f} = $${week}`],[`Find the savings in ${weeks} weeks.`,`${weeks} × $${week} = $${week*weeks}`]],
    slips:[{value:week,slip:'the savings of only one week were given',say:`That is for one week. Multiply by ${weeks}.`},{value:(W-f)*weeks,slip:`the money spent on ${thing} was left out`,say:`Do not forget the ${n}/${d} of the pocket money spent on ${thing}.`},{value:(W-use)*weeks,slip:'the bus fares were left out',say:'Take the bus fares away too.'}]});
  }},
 {id:'p4-pct2-rate-difference',family:'money:F029',from:[58845,85867],title:'The difference between two rates, times a quantity',objective:'Find how much two prices or savings differ by, then multiply by the number of items or weeks.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r);
   if(v===0){
    const kind=m.r.pick(['adult','child']),adultW=m.r.int(16,22)*50,adultE=adultW+m.r.int(4,9)*50,childW=adultW-m.r.int(3,6)*50,childE=adultE-m.r.int(3,6)*50,n=m.r.int(3,9);
    const lo=kind==='adult'?adultW:childW,hi=kind==='adult'?adultE:childE,dayA=m.r.pick(['Tuesday','Wednesday','Thursday']),dayB=m.r.pick(['Saturday','Sunday']);
    return m.ask({ask:`How much more do ${n} ${kind} tickets cost on ${dayB} than on ${dayA}?`,answer:(hi-lo)*n/100,unit:'dollars',context:['A cinema charges different prices on different days. The table shows the price of one ticket.'],
     picture:table('Cinema ticket prices',['Ticket','Monday to Friday','Saturday and Sunday'],[['Adult',P(adultW),P(adultE)],['Child',P(childW),P(childE)]]),
     clue:'Find how much more one ticket costs. Then multiply by the number of tickets.',start:`Read the ${kind} price for ${dayA} and for ${dayB} from the table.`,
     steps:[[`Find how much more one ${kind} ticket costs.`,`${P(hi)} − ${P(lo)} = ${P(hi-lo)}`],[`Multiply by the number of tickets.`,`${n} × ${P(hi-lo)} = ${P((hi-lo)*n)}`]],
     slips:[{value:(hi-lo)/100,slip:'the cost of only one ticket was compared',say:`That is for one ticket. There are ${n} tickets.`},{value:hi*n/100,slip:'the cost on one day was found, not the difference',say:'That is the whole cost on one day. Find how much more it is than the other day.'}]});
   }
   if(v===1){
    const sa=m.r.int(40,110)*50,sb=sa+m.r.int(4,30)*50,w=m.r.int(6,12);
    return m.ask({ask:`How much more will ${b} save than ${a} in ${w} weeks?`,answer:(sb-sa)*w/100,unit:'dollars',context:[`${a} saves ${P(sa)} every week.`,`${b} saves ${P(sb)} every week.`],
     clue:'Find how much more is saved in one week. Then multiply by the number of weeks.',start:`Take ${P(sa)} away from ${P(sb)}.`,
     steps:[['Find how much more is saved in one week.',`${P(sb)} − ${P(sa)} = ${P(sb-sa)}`],[`Multiply by the number of weeks.`,`${w} × ${P(sb-sa)} = ${P((sb-sa)*w)}`]],
     slips:[{value:(sb-sa)/100,slip:'only one week was compared',say:`That is for one week. Multiply by ${w}.`},{value:sb*w/100,slip:`only ${b}'s savings were found`,say:`That is how much ${b} saves. Find how much more ${b} saves than ${a}.`}]});
   }
   const [it]=m.r.pick([['pen'],['pencil case'],['notebook'],['sticker sheet']]),pa=m.r.int(8,30)*5+100,pb=pa-m.r.int(2,6)*5,q=m.r.int(8,24),plural=it==='pencil case'?'pencil cases':it==='sticker sheet'?'sticker sheets':it+'s';
   return m.ask({ask:`How much money is saved by buying ${q} ${plural} from Shop B instead of Shop A?`,answer:(pa-pb)*q/100,unit:'dollars',context:[`Shop A sells a ${it} for ${P(pa)}.`,`Shop B sells the same ${it} for ${P(pb)}.`],
    clue:'Find how much is saved on one item. Then multiply by the number bought.',start:`Take ${P(pb)} away from ${P(pa)}.`,
    steps:[['Find how much is saved on one item.',`${P(pa)} − ${P(pb)} = ${P(pa-pb)}`],['Multiply by the number bought.',`${q} × ${P(pa-pb)} = ${P((pa-pb)*q)}`]],
    slips:[{value:(pa-pb)/100,slip:'the saving on only one item was given',say:`That is the saving on one ${it}. Multiply by ${q}.`},{value:pb*q/100,slip:'the cost at Shop B was found',say:'That is the cost at Shop B. Find how much is saved.'}]});
  }},
 {id:'p4-pct2-linked-unit-prices',family:'money:F026',from:[44329,65367],title:'Find a price from groups that cost the same or differ',objective:'Find the cost of a group, then divide or scale to get the price of one item.',skillIds:['P4.S.MD.01','P4.S.MD.03','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r);
   if(v===0){
    const [[s1],[s2,p2]]=m.r.shuffle(SOLD).slice(0,2),{n1,p,n2,y,e}=m.until(()=>{const n=m.r.int(2,7),yy=m.r.int(10,90)*50,a1=m.r.int(3,6),pp=m.r.int(15,60);return {n1:a1,p:pp,n2:n,y:yy,e:n*yy-a1*pp*100};},d=>d.n2!==d.n1&&d.e>=500&&d.e<=6000&&d.e%100===0),cost=n1*p;
    return m.ask({ask:`How much did each ${s2} cost?`,answer:y/100,unit:'dollars',context:[`${a} bought ${n1} similar ${SOLD.find(x=>x[0]===s1)![1]}. Each ${s1} cost $${p}.`,`${b} bought ${n2} similar ${p2}. ${b} spent $${e/100} more than ${a}.`],
     clue:`First find how much ${a} spent. Then find how much ${b} spent.`,start:`${a} spent ${n1} × $${p}.`,
     steps:[[`Find how much ${a} spent.`,`${n1} × $${p} = $${cost}`],[`Add the extra amount to find how much ${b} spent.`,`$${cost} + $${e/100} = ${P(cost*100+e)}`],[`Divide by the number of ${p2}.`,`${P(cost*100+e)} ÷ ${n2} = ${P(y)}`]],
     slips:[{value:(cost*100-e)/n2/100,slip:'the extra amount was taken away',say:`${b} spent more than ${a}, so add the extra amount.`},{value:cost/n2,slip:'the extra amount was left out',say:`${b} spent $${e/100} more than ${a}. Add this first.`},{value:(cost*100+e)/100,slip:`the total spent by ${b} was given`,say:`That is the cost of all ${n2} ${p2}. Divide to find the cost of one.`}]});
   }
   const [[x1,xs],[y1,ys]]=m.r.shuffle([['story book','story books'],['comic','comics'],['ruler','rulers'],['pencil case','pencil cases'],['notebook','notebooks'],['folder','folders']]).slice(0,2),[p,q]=m.r.pick([[2,3],[3,2],[3,4],[2,5],[3,5],[4,3]]),k=m.r.int(2,9),c=m.r.int(2,6),d=m.r.int(2,6),X=q*k,Y=p*k;
   return m.ask({ask:`How much must ${a} pay for ${d} ${ys}?`,answer:d*Y,unit:'dollars',context:[`${p} ${xs} cost as much as ${q} ${ys}.`,`${a} paid $${c*X} for ${c} ${xs}.`],
    clue:`Find the cost of 1 ${x1}. Then find what ${p} of them cost: this is the cost of ${q} ${ys}.`,start:`Find the cost of 1 ${x1}: $${c*X} ÷ ${c}.`,
    steps:[[`Find the cost of 1 ${x1}.`,`$${c*X} ÷ ${c} = $${X}`],[`Find the cost of ${p} ${xs}. This is also the cost of ${q} ${ys}.`,`${p} × $${X} = $${p*X}`],[`Find the cost of 1 ${y1}.`,`$${p*X} ÷ ${q} = $${Y}`],[`Find the cost of ${d} ${ys}.`,`${d} × $${Y} = $${d*Y}`]],
    slips:[{value:d*X,slip:`a ${y1} was taken to cost the same as a ${x1}`,say:`${p} ${xs} cost as much as ${q} ${ys}. One of each does not cost the same.`},{value:c*X,slip:'the price paid for the first group was given',say:`That is what was paid for ${c} ${xs}. Find the cost of ${d} ${ys}.`}]});
  }},
 {id:'p4-pct2-tiered-prices',family:'money:F033',from:[85873],title:'The first few cost more, the rest cost less',objective:'Use one price for the first items and a lower price for each extra item to find a cost or how many can be bought.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),[it,pl]=m.r.pick(TREATS),n=m.r.int(4,8),p1=m.r.int(5,9)*50,p2=p1-m.r.int(1,3)*50;
   const pic=table(`Prices of ${pl}`,[`Number of ${pl}`,'Price of each'],[[`The first ${n}`,P(p1)],[`Each additional ${it}`,P(p2)]]);
   if(v===0){
    const B=m.until(()=>n*p1+m.r.int(2*p2/50,7*p2/50)*50,b=>(b-n*p1)%p2!==0&&(b-n*p1)>=p2&&b%50===0),extra=Math.floor((B-n*p1)/p2),most=n+extra,left=B-n*p1;
    return m.pair({ask:`(a) What is the cost of ${n} ${pl}? (b) What is the greatest number of ${pl} that ${a} can buy with ${P(B)}?`,context:[`${a} buys ${pl} from a shop. The table shows the prices.`],picture:pic,
     clue:'Pay the first price for the first group. The money left buys the cheaper ones, one by one.',start:`${n} ${pl} are all at the first price: ${n} × ${P(p1)}.`,
     steps:[['(a) Find the cost of the first group.',`${n} × ${P(p1)} = ${P(n*p1)}`],['(b) Take it away from the money to find the money left.',`${P(B)} − ${P(n*p1)} = ${P(left)}`],['Find how many whole additional items can be bought.',`${P(left)} ÷ ${P(p2)} = ${extra} (with some money left)`],['Add the items in the first group.',`${n} + ${extra} = ${most}`]],
     slips:[]},[S(n*p1),most],[`(a) Cost (dollars)`,`(b) Number of ${pl}`],true);
   }
   const e=m.r.int(2,7),cost=n*p1+e*p2;
   return m.ask({ask:`How much do ${n+e} ${pl} cost altogether?`,answer:cost/100,unit:'dollars',context:[`${a} buys ${n+e} ${pl}. The table shows the prices.`],picture:pic,
    clue:'The first group is at the higher price. Every other item is at the lower price.',start:`Find how many ${pl} are not in the first ${n}.`,
    steps:[['Find the cost of the first group.',`${n} × ${P(p1)} = ${P(n*p1)}`],['Find how many are additional.',`${n+e} − ${n} = ${e}`],['Find the cost of the additional ones.',`${e} × ${P(p2)} = ${P(e*p2)}`],['Add the two costs.',`${P(n*p1)} + ${P(e*p2)} = ${P(cost)}`]],
    slips:[{value:(n+e)*p1/100,slip:'every item was charged at the first price',say:`Only the first ${n} are at ${P(p1)}. The others cost ${P(p2)} each.`},{value:(n+e)*p2/100,slip:'every item was charged at the lower price',say:`The first ${n} cost ${P(p1)} each.`}]});
  }},
 {id:'p4-pct2-two-shortfalls',family:'money:F020',from:[32407],title:'Two people are short of money for the same item',objective:'Compare two shortfalls for one price to decide who has more money and what must be true about the price.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r),[it]=m.r.pick([['book'],['kite'],['football'],['board game']]),{sa,sb}=m.until(()=>({sa:m.r.int(40,300)*5,sb:m.r.int(40,300)*5}),d=>Math.abs(d.sa-d.sb)>=100&&d.sa%100!==0&&d.sb%100!==0);
   const context=[`${a} wanted to buy a ${it} but was short of ${P(sa)}.`,`${b} wanted to buy the same ${it} but was short of ${P(sb)}.`];
   if(v===0){
    const more=sa<sb?a:b,less=sa<sb?b:a,d=Math.abs(sa-sb);
    return m.ask({ask:`How much more money did ${more} have than ${less}?`,answer:d/100,unit:'dollars',context,
     clue:'The same price minus a smaller shortfall means the person had more money.',start:`${a} needs ${P(sa)} more and ${b} needs ${P(sb)} more.`,
     steps:[[`Find who is short of less. ${more} is short of less for the same price, so ${more} had more money.`,`${P(Math.min(sa,sb))} < ${P(Math.max(sa,sb))}`],['Find how far apart the shortfalls are. This is how much more money one had.',`${P(Math.max(sa,sb))} − ${P(Math.min(sa,sb))} = ${P(d)}`]],
     slips:[{value:(sa+sb)/100,slip:'the two shortfalls were added',say:'Both are short of the same price. Find how far apart the shortfalls are.'}]});
   }
   const L=Math.max(sa,sb),kind=m.r.int(0,3),more=sa<sb?a:b,less=sa<sb?b:a,M=L+m.r.int(2,8)*100;
   const spec=[
    {st:`The ${it} costs at least ${P(L)}.`,ans:'True',why:`The person who is short of ${P(L)} must have had $0 or more, so the price is at least ${P(L)}.`},
    {st:`The ${it} costs less than ${P(L)}.`,ans:'False',why:`The person short of ${P(L)} has $0 or more, so the price is at least ${P(L)}. It cannot be less.`},
    {st:`The ${it} costs ${P(M)}.`,ans:'Not possible to tell',why:`The price can be ${P(L)} or any larger amount. The shortfalls do not fix it.`},
    {st:`${more} had more money than ${less}.`,ans:'True',why:`${more} is short of less for the same price, so ${more} had more money.`},
    {st:`${less} had more money than ${more}.`,ans:'False',why:`${less} is short of more for the same price, so ${less} had less money.`}][kind===3?m.r.int(3,4):kind];
   return m.choose({ask:`Is this statement true, false or not possible to tell? "${spec.st}"`,answer:spec.ans,context,
    clue:'Both people are short of the same price. A bigger shortfall means less money in hand.',start:`The larger shortfall is ${P(L)}.`,
    steps:[[`Find the larger shortfall. The price cannot be less than this.`,`${P(sa)} and ${P(sb)}: ${P(L)} is larger`],[spec.why,`Answer: ${spec.ans}`]],
    slips:['True','False','Not possible to tell'].map(value=>({value,slip:'the shortfalls were not compared with the price',say:'Think about the price. The money each person has is the price minus the shortfall.'}))},['True','False','Not possible to tell']);
  }},
 {id:'p4-pct2-balances-after-spending',family:'money:F030',from:[79828],title:'Who has more after both spend some money?',objective:'Change the gap between two amounts of money by the different amounts each spends.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r),out=v===0?m.r.pick(['A','B','B','same']):m.r.pick(['A','B']);
   const L=out==='A'?m.r.int(2,20):out==='B'?-m.r.int(2,20):0,{d,x,y}=m.until(()=>{const yy=m.r.int(2,35),xx=m.r.int(5,60);return {d:L+xx-yy,x:xx,y:yy};},z=>z.d>=5&&z.d<=60&&z.x<z.d+60);
   const [thing]=m.r.pick([['charity'],['a present'],['snacks']]),spent=thing==='charity'?'gave':'spent',tail=thing==='charity'?' to charity':` on ${thing}`;
   const context=[`At first, ${a} had $${d} more than ${b}.`,`Then ${a} ${spent} $${x}${tail} and ${b} ${spent} $${y}${tail}.`],lead=d-x+y,who=lead>0?a:b;
   if(v===0){
    return m.choose({ask:'Who had more money left?',answer:lead===0?'They had the same amount':who,context,
     clue:'Start with the gap. Each person spending changes the gap.',start:`The gap at first is $${d}, with ${a} ahead. ${a} spent $${x} and ${b} spent $${y}.`,
     steps:[[`Find how much more ${a} spent than ${b}.`,`$${x} − $${y} = $${x-y}`],[`Take it away from the first gap.`,`$${d} − $${x-y} = ${D(lead)}`],[lead===0?'The gap is 0, so they had the same.':lead>0?`The gap is still in ${a}'s favour.`:`The gap has turned round: ${b} is now ahead.`,lead===0?'They had the same amount':who]],
     slips:[{value:a,slip:`${a} was ahead at first`,say:'The gap changes when they spend different amounts. Work out the new gap.'},{value:b,slip:`the gap was thought to turn round`,say:'Work out the new gap and see who is ahead.'},{value:'They had the same amount',slip:'the amounts spent were thought to cancel',say:'Check the new gap carefully.'}]},[a,b,'They had the same amount']);
   }
   const gapNow=Math.abs(lead)||1,w2=lead>0?a:b,l2=lead>0?b:a;
   const ctx2=lead===0?[`At first, ${a} had $${d} more than ${b}.`,`Then ${a} ${spent} $${x+3}${tail} and ${b} ${spent} $${y+3}${tail}.`]:context;
   return m.ask({ask:`How much more money did ${lead===0?a:w2} have than ${lead===0?b:l2} in the end?`,answer:lead===0?d-x+y:gapNow,unit:'dollars',context:ctx2,
    clue:'Find the new gap by changing the first gap by the difference in what they spent.',start:`${a} spent $${lead===0?x+3:x} and ${b} spent $${lead===0?y+3:y}.`,
    steps:[['Find how much more one spent than the other.',`$${lead===0?x+3:x} − $${lead===0?y+3:y} = $${x-y}`],['Change the gap.',`$${d} − $${x-y} = ${D(lead===0?d-x+y:lead)}`],['The gap is how much more one has than the other.',`$${lead===0?d-x+y:gapNow}`]],
    slips:[{value:d,slip:'the first gap was given',say:'The gap changes when they spend different amounts.'}]});
  }},
 {id:'p4-pct2-coins-after-known-coins',family:'money:F024',from:[111059],title:'Two kinds of coin left after the known ones are taken out',objective:'Remove the known coins, then find how many of each of the other two kinds there are from the total value.',skillIds:['P4.S.MD.01','P3.S.MONEY.01'],
  make:m=>{
   const [a]=two(m.r),[d0,lo,hi]=m.r.pick([[10,20,50],[5,20,50],[5,10,20],[10,20,50],[5,10,50]]),t=m.r.int(2,9),x=m.r.int(2,10),y=m.until(()=>m.r.int(2,10),z=>z!==x),n=t+x+y,V=t*d0+x*lo+y*hi,r=x+y,askHi=m.variant(2)===0;
   const total=`$${(V/100).toFixed(2)}`,asked=askHi?hi:lo,ans=askHi?y:x;
   return m.ask({ask:`How many ${COINS[asked]} coins are there?`,answer:ans,context:[`${a} has ${n} coins.`,`${t} of them are ${COINS[d0]} coins. The rest are ${COINS[lo]} coins and ${COINS[hi]} coins.`,`The total value of the coins is ${total}.`],
    clue:'Take the coins you know about away first. Then pretend all the rest are the smaller coin and see how much is missing.',start:`There are ${n} − ${t} coins that are not ${COINS[d0]} coins.`,
    steps:[['Find the number of the other coins.',`${n} − ${t} = ${r}`],[`Find the value of the ${COINS[d0]} coins.`,`${t} × ${d0}¢ = ${t*d0}¢`],['Find the value of the other coins.',`${V}¢ − ${t*d0}¢ = ${V-t*d0}¢`],[`If all ${r} were ${COINS[lo]} coins, the value would be`,`${r} × ${lo}¢ = ${r*lo}¢`],[`Find how much more is needed. Each ${COINS[hi]} coin adds ${hi-lo}¢ more than a ${COINS[lo]} coin.`,`(${V-t*d0}¢ − ${r*lo}¢) ÷ ${hi-lo}¢ = ${y}`],...(askHi?[]:[[`Take this away from the number of other coins.`,`${r} − ${y} = ${x}`] as [string,string]])],
    slips:[{value:askHi?x:y,slip:'the number of the other kind of coin was given',say:`That is the other coin. Check which coin the question asks about.`},{value:r,slip:`all the coins that were not ${COINS[d0]} were counted`,say:'These coins are of two kinds. Find how many are of the kind asked for.'}]});
  }},
 {id:'p4-pct2-coins-for-an-amount',family:'money:F017',from:[114459],title:'How many equal coins make an amount',objective:'Change an amount of money to cents and divide by the value of one coin.',skillIds:['P4.S.MD.02','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r);
   if(v===0){
    const note=m.r.pick([2,5,10]),c=m.r.pick([10,20,50]),count=note*100/c;
    return m.ask({ask:`How many coins does ${a} get?`,answer:count,context:[`${a} changes a $${note} note for ${COINS[c]} coins.`],clue:'Change the dollars to cents. Then find how many coins of that value make the amount.',start:`$${note} = ${note*100}¢. Share it into ${c}¢ coins.`,
     steps:[['Change the dollars to cents.',`$${note} = ${note*100}¢`],['Divide by the value of one coin.',`${note*100}¢ ÷ ${c}¢ = ${count}`]],
     slips:[{value:note*100,slip:'the number of cents was given',say:'That is the amount in cents. Divide by the value of one coin.'},{value:note/(c/100),slip:`the amount was divided by the coin in the wrong units`,say:`Write both amounts in cents first.`}].filter(s=>s.value!==count)});
   }
   const c=m.r.pick([5,10,20,50]),count=m.r.int(6,45),amount=count*c;
   return m.ask({ask:`How many ${COINS[c]} coins are needed?`,answer:count,context:[`${a} wants to save exactly $${(amount/100).toFixed(2)} using only ${COINS[c]} coins.`],clue:'Change the amount to cents. Then divide by the value of one coin.',start:`$${(amount/100).toFixed(2)} = ${amount}¢.`,
    steps:[['Change the dollars to cents.',`$${(amount/100).toFixed(2)} = ${amount}¢`],['Divide by the value of one coin.',`${amount}¢ ÷ ${c}¢ = ${count}`]],
    slips:[{value:amount,slip:'the number of cents was given',say:'That is the amount in cents. Divide by the value of one coin.'}]});
  }},
 {id:'p4-pct2-sales-after-groups-removed',family:'money:F040',from:[110573],title:'Money from what the animals that are left produce',objective:'Find the number of animals left in each group, find what they produce, and work out the money earned.',skillIds:['P4.S.FRAC.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(2),[g1,g2,what,per,price]=v===0?['cow','goat','milk','a day',m.r.int(2,4)*100]:['hen','duck','eggs','a week',m.r.pick([25,30,40])],
    [n1,d1]=m.r.pick([[1,3],[1,4],[1,2],[2,5],[3,4]]),[n2,d2]=m.r.pick([[1,2],[1,5],[1,4],[2,3],[3,5]]),c1=d1*m.r.int(3,8),c2=d2*m.r.int(3,8),b1=v===0?m.r.int(6,12):m.r.int(5,9),b2=v===0?m.r.int(3,5):m.r.int(3,6),
    left1=c1-c1*n1/d1,left2=c2-c2*n2/d2,out=left1*b1+left2*b2,cents=out*price;
   const unit=v===0?'bottles of milk':'eggs',each=v===0?'bottles':'eggs';
   return m.ask({ask:`How much money was collected from selling all the ${what} produced ${per}?`,answer:cents/100,unit:'dollars',context:[`The table shows the ${g1}s and ${g2}s on a farm and the number of ${unit} each one produces ${per}.`,`${n1}/${d1} of the ${g1}s and ${n2}/${d2} of the ${g2}s were sold to another farm. The ${what} from the animals left ${v===0?'was':'were'} sold at ${P(price)} per ${v===0?'bottle':'egg'}.`],
    picture:table('Animals on the farm',['Animal','Number of animals',`Number of ${each} produced by each animal ${per}`],[[g1[0].toUpperCase()+g1.slice(1),c1,b1],[g2[0].toUpperCase()+g2.slice(1),c2,b2]]),
    clue:'Find how many animals of each kind are left. Find what they produce. Then find the money.',start:`${n1}/${d1} of ${c1} ${g1}s were sold.`,
    steps:[[`Find how many ${g1}s were sold and how many are left.`,`${c1} − ${n1}/${d1} × ${c1} = ${left1}`],[`Find how many ${g2}s were sold and how many are left.`,`${c2} − ${n2}/${d2} × ${c2} = ${left2}`],[`Find the number of ${each} produced.`,`${left1} × ${b1} + ${left2} × ${b2} = ${out}`],['Find the money collected.',`${out} × ${P(price)} = ${P(cents)}`]],
    slips:[{value:((c1*b1+c2*b2)*price)/100,slip:'the animals that were sold were counted too',say:'Only the animals that were not sold keep producing.'},{value:(left1+left2)*price/100,slip:`the number of animals was used instead of the number of ${each}`,say:`Each animal produces more than one ${v===0?'bottle':'egg'}.`}]});
  }},
 {id:'p4-pct2-pairs-and-one-extra',family:'money:F035',from:[100465],title:'Complete pairs and one extra item',objective:'Take away the cost of the complete pairs to find the price of the one item left over.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),[[i1,p1],[i2,p2]]=m.r.shuffle(SIMPLE).slice(0,2),x=m.r.int(20,70)*10,y=m.r.int(15,60)*10,k=m.r.int(3,5),firstExtra=m.variant(2)===0,pair=x+y,
    c1=firstExtra?k+1:k,c2=firstExtra?k:k+1,T=c1*x+c2*y,extra=firstExtra?x:y,en=firstExtra?p1:p2,ei=firstExtra?i1:i2,q=m.r.int(2,5);
   return m.ask({ask:`How much do ${q} ${en} cost?`,answer:extra*q/100,unit:'dollars',context:[`A ${i1} and a ${i2} cost ${P(pair)}.`,`${a} bought ${c1} ${p1} and ${c2} ${p2} for ${P(T)}.`],
    clue:`Group the things bought into pairs. The pairs have a known price. What is left is one extra item.`,start:`${a} bought ${k} pairs of one ${i1} and one ${i2}, and one more item.`,
    steps:[['Find the cost of the complete pairs.',`${k} × ${P(pair)} = ${P(k*pair)}`],[`Take it away from the total to find the cost of one ${ei}.`,`${P(T)} − ${P(k*pair)} = ${P(extra)}`],[`Find the cost of ${q} ${en}.`,`${q} × ${P(extra)} = ${P(q*extra)}`]],
    slips:[{value:extra/100,slip:'the cost of only one item was given',say:`That is the cost of 1 ${ei}. Multiply by ${q}.`},{value:(T-pair)*q/100,slip:'only one pair was taken away',say:`There are ${k} pairs. Take away the cost of all of them.`}]});
  }},
 {id:'p4-pct2-overlapping-pair-prices',family:'money:F038',from:[109322],title:'Prices of three things from two pair prices',objective:'Use two pair prices to remove two of the three unknown prices from a bill and find the third.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),[[n1,p1],[n2,p2],[n3,p3]]=m.r.pick([[SIMPLE[0],SIMPLE[1],SIMPLE[2]],[SIMPLE[3],SIMPLE[4],SIMPLE[8]],[SIMPLE[5],SIMPLE[6],SIMPLE[7]],[SIMPLE[11],SIMPLE[10],SIMPLE[9]]]),
    s=m.r.int(10,80)*5,b=m.r.int(10,80)*5,t=m.r.int(10,80)*5,x=m.r.int(2,3),z=m.r.int(2,3),y=x+z+2,p=b+s,q=s+t,T=x*b+y*s+z*t,res=T-x*p-z*q;
   return m.ask({ask:`How much does a ${n1} cost?`,answer:b/100,unit:'dollars',context:[`${a} bought ${x} ${p1}, ${y} ${p2} and ${z} ${p3} for ${P(T)}.`,`A ${n1} and a ${n2} cost ${P(p)}.`,`A ${n2} and a ${n3} cost ${P(q)}.`],
    clue:`Use the pair prices to take ${n1}s and ${n3}s out of the bill. Only ${p2} are left.`,start:`${x} ${p1} and ${x} ${p2} cost ${x} × ${P(p)}.`,
    steps:[[`Take ${x} pairs of ${n1} and ${n2} out of the bill.`,`${x} × ${P(p)} = ${P(x*p)}`],[`Take ${z} pairs of ${n2} and ${n3} out of the bill.`,`${z} × ${P(q)} = ${P(z*q)}`],[`What is left is the cost of ${y-x-z} ${p2}.`,`${P(T)} − ${P(x*p)} − ${P(z*q)} = ${P(res)}`],[`Find the cost of 1 ${n2}.`,`${P(res)} ÷ ${y-x-z} = ${P(s)}`],[`Find the cost of 1 ${n1}.`,`${P(p)} − ${P(s)} = ${P(b)}`]],
    slips:[{value:s/100,slip:`the cost of a ${n2} was given`,say:`That is the cost of a ${n2}. Take it away from ${P(p)}.`},{value:res/100,slip:`the cost of ${y-x-z} ${p2} was given`,say:`That is the cost of ${y-x-z} ${p2}. Divide to find one.`}]});
  }},
 {id:'p4-pct2-daily-increase-savings',family:'money:F031',from:[84140],title:'Savings that go up by the same amount each day',objective:'Write the amount saved on each day, add them, and share the total equally.',skillIds:['P4.S.DEC.05','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(2),[a]=two(m.r),n=v===0?3:m.r.int(4,6);
   const {f,d,k}=m.until(()=>({f:m.r.int(2,8)*50,d:m.r.int(1,5)*10,k:m.r.int(2,6)}),z=>(n*z.f+z.d*n*(n-1)/2)%z.k===0&&(n*z.f+z.d*n*(n-1)/2)/z.k>=100);
   const days=Array.from({length:n},(_,i)=>f+i*d),total=days.reduce((s,x)=>s+x,0),[it,pl]=m.r.pick([['pen','pens'],['notebook','notebooks'],['toy car','toy cars']]);
   const work=['Write the amount saved on each day.',days.map(P).join(', ')] as [string,string],sum:[string,string]=['Add the amounts saved.',`${days.map(P).join(' + ')} = ${P(total)}`];
   const base={context:[`${a} saved ${P(f)} on the first day. On each of the next ${n-1} days, ${a} saved ${P(d)} more than on the day before.`]};
   if(v===0){
    return m.pair({ask:`(a) How much did ${a} save in 3 days? (b) How much did each ${it} cost?`,context:[...base.context,`${a} spent all the savings on ${k} identical ${pl}.`],
     clue:'List the amount saved each day, then add. To find the price of one, share the total equally.',start:`Day 1: ${P(f)}. Day 2: ${P(f)} + ${P(d)}.`,
     steps:[work,['(a) '+sum[0],sum[1]],[`(b) Divide the savings by the number of ${pl}.`,`${P(total)} ÷ ${k} = ${P(total/k)}`]],slips:[]},[S(total),S(total/k)],['(a) Savings (dollars)',`(b) Cost of one ${it} (dollars)`],true);
   }
   return m.ask({ask:`How much did ${a} save in ${n} days?`,answer:total/100,unit:'dollars',context:base.context,
    clue:'List the amount saved on each day, then add them all.',start:`Day 1: ${P(f)}. Day 2: ${P(f)} + ${P(d)}.`,steps:[work,sum],
    slips:[{value:(n*f)/100,slip:'the daily increase was left out',say:`${a} saved more each day. Add the increase each day.`},{value:(f+d*(n-1))*n/100,slip:'the last day was taken as the amount for every day',say:'The amount saved is different each day.'}].filter(s=>s.value!==total/100)});
  }},
];
export default define(4,PATTERNS);
