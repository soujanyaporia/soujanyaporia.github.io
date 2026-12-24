import {define,type Pattern} from './define';
import {table} from './figure';
import {gcd,lcm,two} from '../core/kit';

/** Cents to a price: $12 or $12.50. */
const P=(c:number)=>c%100===0?`$${c/100}`:`$${(c/100).toFixed(2)}`;
/** Cents to the text of an answer. */
const S=(c:number)=>c%100===0?String(c/100):(c/100).toFixed(2);

const FRUIT:[string,string][]=[['pear','pears'],['apple','apples'],['orange','oranges'],['peach','peaches']];
const SINGLE=['melon','mango','pineapple','papaya'];
const PACKED:[string,string,string,string][]=[['plum','plums','bag','bags'],['bun','buns','box','boxes'],['card','cards','pack','packs'],['egg','eggs','tray','trays']];

const PATTERNS:Pattern[]=[
 {id:'p4-money-shortfall-known',family:'money:F013',from:[86921,2213],title:'Money or cost when there is a shortfall',objective:'Add or multiply to find what is needed, then use the shortfall to find the money or the cost.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const [x,y]=m.r.pick([['bag','hat'],['book','pen set'],['football','water bottle'],['T-shirt','cap']]),pa=m.r.int(30,300)*10,pb=m.r.int(20,200)*10,s=m.r.int(5,40)*10,have=pa+pb-s;
    return m.ask({ask:`How much money does ${a} have?`,answer:have/100,unit:'dollars',context:[`${a} wants to buy a ${x} for ${P(pa)} and a ${y} for ${P(pb)}. ${a} does not have enough money. ${a} needs ${P(s)} more to pay for both.`],
     clue:`The money ${a} has plus the money still needed makes the cost of everything.`,start:`First find the cost of both items: ${P(pa)} + ${P(pb)}.`,
     steps:[['Add the two prices to find the total cost.',`${P(pa)} + ${P(pb)} = ${P(pa+pb)}`],['Take away the money still needed.',`${P(pa+pb)} − ${P(s)} = ${P(have)}`]],
     slips:[{value:S(pa+pb+s),slip:'the shortfall was added',say:`The money ${a} has is less than the cost. Take away the shortfall.`},{value:S(pa+pb),slip:'only the total cost was found',say:'That is the cost of both items. Take away the money still needed.'}]});
   }
   const d=m.r.int(20,70)*5,n=m.r.int(5,12),s=m.r.int(5,40)*10,item=m.r.pick(['dress','pair of shoes','toy robot','kite','game']),cost=d*n+s;
   return m.ask({ask:`What is the cost of the ${item}?`,answer:cost/100,unit:'dollars',context:[`${a} is saving to buy a ${item}. ${a} saves ${P(d)} each week. After ${n} weeks, ${a} is still short of ${P(s)}.`],
    clue:'The money saved plus the money still needed makes the cost.',start:`Find how much ${a} saved in ${n} weeks: ${n} × ${P(d)}.`,
    steps:[['Find the money saved in all.',`${n} × ${P(d)} = ${P(d*n)}`],['Add the money still needed.',`${P(d*n)} + ${P(s)} = ${P(cost)}`]],
    slips:[{value:S(d*n-s),slip:'the shortfall was taken away',say:`${a} still needs ${P(s)}, so the cost is more than the savings. Add it.`},{value:S(d*n),slip:'only the savings were found',say:'That is the money saved. Add the money still needed.'}]});
  }},
 {id:'p4-money-two-share-spending',family:'money:F027',from:[58802,10391],title:'Two people share a total, then spend or earn',objective:'Change the total for spending and earning, then divide it into equal or multiple shares.',skillIds:['P4.S.MD.01','P4.S.MD.02'],
  make:m=>{
   const [a,b]=two(m.r),v=m.variant(3);
   if(v===1){
    const [F,s,e]=m.until(()=>[m.r.int(10,80)*10,m.r.int(4,20)*10,m.r.int(4,20)*10],([F,s,e])=>e<F&&s!==e),T=2*F+s-e,first=F+s,[buy]=[m.r.pick(['a watch','a toy','a jacket','a game'])],[earn]=[m.r.pick(['selling old books','washing cars','selling cookies','tutoring'])];
    return m.ask({ask:`How much money did ${a} have at first?`,answer:first,unit:'dollars',context:[`${a} and ${b} had $${T} altogether at first. ${a} spent $${s} on ${buy}. ${b} earned $${e} by ${earn}. In the end, both of them had the same amount of money.`],
     clue:'Find the total at the end. Then share it equally to see how much each has in the end.',start:`Take away $${s} and add $${e} to $${T} to find the total in the end.`,
     steps:[['Find the total in the end.',`$${T} − $${s} + $${e} = $${2*F}`],['Share it equally between the two.',`$${2*F} ÷ 2 = $${F}`],[`Add back what ${a} spent.`,`$${F} + $${s} = $${first}`]],
     slips:[{value:F,slip:`the amount in the end was given`,say:`That is how much ${a} had in the end. Add back the $${s} ${a} spent.`},{value:F-s,slip:'the spending was taken away again',say:`${a} had more at first than in the end. Add back the $${s}.`}]});
   }
   const k=m.r.pick([2,2,3,4]),B=m.r.int(5,40)*10,s=m.r.int(5,30)*10,T=B*(k+1)+s,times=k===2?'twice':`${k} times`,item=m.r.pick(['a bag','a game','some books','a bicycle lamp']);
   const first=k*B+s;
   return m.ask({ask:v===0?`How much money did ${b} have?`:`How much money did ${a} have at first?`,answer:v===0?B:first,unit:'dollars',context:[`${a} and ${b} had $${T} altogether. After ${a} spent $${s} on ${item}, ${a} had ${times} as much money as ${b}.`],
    clue:'Take away the spending first. Then the money left is made of equal parts: one part for the one with less money.',start:`Find the total after the spending: $${T} − $${s}.`,
    steps:[['Find the total after the spending.',`$${T} − $${s} = $${T-s}`],[`${b} has 1 part and ${a} has ${k} parts, so there are ${k+1} parts.`,`$${T-s} ÷ ${k+1} = $${B}`],...(v===0?[]:[[`${a} had ${k} parts after spending. Add back the spending.`,`${k} × $${B} + $${s} = $${first}`] as [string,string]])],
    slips:v===0?[{value:(T-s)/k,slip:`only ${k} parts were used`,say:`${b} has 1 part and ${a} has ${k} parts: that is ${k+1} parts together.`},{value:T/(k+1),slip:'the spending was left out',say:`Take away the $${s} ${a} spent before sharing.`}]:[{value:k*B,slip:'the spending was not added back',say:`That is how much ${a} had after spending. Add back the $${s}.`},{value:B,slip:`${b}'s money was given`,say:`That is ${b}'s money. The question asks about ${a}.`}]});
  }},
 {id:'p4-money-most-coins',family:'money:F021',from:[103131,33243],title:'The greatest number of coins or items for an exact amount',objective:'Try the possible combinations that make an exact amount and pick the one with the most coins or items.',skillIds:['P4.S.MD.01','P3.S.MONEY.01'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const COINS=[50,20,10,5],combos=(counts:number[],target:number)=>{const out:number[][]=[];for(let i=0;i<=counts[0];i++)for(let j=0;j<=counts[1];j++)for(let k=0;k<=counts[2];k++)for(let l=0;l<=counts[3];l++)if(i*50+j*20+k*10+l*5===target)out.push([i,j,k,l]);return out;};
    const [counts,target]=m.until(()=>{const c=COINS.map(()=>m.r.int(1,6));return [c,c.reduce((t,n,i)=>t+m.r.int(0,n)*COINS[i],0)] as [number[],number];},([c,t])=>{if(t<80||t>350)return false;const all=combos(c,t).map(x=>x.reduce((p,q)=>p+q,0));return all.length>=2&&Math.max(...all)>Math.min(...all);});
    const best=combos(counts,target).reduce((p,q)=>q.reduce((x,y)=>x+y,0)>p.reduce((x,y)=>x+y,0)?q:p),total=best.reduce((x,y)=>x+y,0),parts=best.map((n,i)=>n?`${n} × ${COINS[i]}¢`:'').filter(Boolean),fewest=combos(counts,target).reduce((p,q)=>q.reduce((x,y)=>x+y,0)<p.reduce((x,y)=>x+y,0)?q:p).reduce((x,y)=>x+y,0);
    return m.ask({ask:`What is the greatest number of coins ${a} can use?`,answer:total,unit:'coins',context:[`${a} wants to pay exactly ${P(target)} using only the coins in the table.`],picture:table(`Coins that ${a} has`,['Coin','Number of coins'],COINS.map((c,i)=>[`${c}¢`,counts[i]])),
     clue:'Small coins make the most coins. Use as many small coins as you can, as long as the rest can still be paid exactly.',start:`Work in cents. ${P(target)} = ${target}¢. Try the 5¢ coins first.`,
     steps:[['Use as many small coins as possible so that the amount stays exact.',`${parts.join(' + ')} = ${target}¢`],['Count all the coins used.',`${best.filter(n=>n).join(' + ')} = ${total}`]],
     slips:[{value:fewest,slip:'the fewest coins were counted',say:'That is the smallest number of coins. The question asks for the greatest number.'},{value:counts.reduce((x,y)=>x+y,0),slip:'all the coins were counted',say:'All of these coins make more than the amount to be paid. Only some are used.'}]});
   }
   const [pa,pb]=m.r.pick([[3,5],[4,5],[3,4],[2,5],[4,7],[3,7]]),[x,xs]=m.r.pick([['tart','tarts'],['pie','pies'],['sandwich','sandwiches']]),[y,ys]=m.r.pick([['cupcake','cupcakes'],['muffin','muffins'],['bun','buns']]);
   const sols=(T:number)=>{const out:number[]=[];for(let n=1;n*pb<T;n++)if((T-n*pb)%pa===0)out.push(n);return out;};
   const T=m.until(()=>m.r.int(30,70),t=>sols(t).length>=2),list=sols(T),most=Math.max(...list),rest=T-most*pb;
   return m.ask({ask:`What is the greatest number of ${ys} ${a} could have bought?`,answer:most,unit:ys,context:[`${a} spent exactly $${T} on ${xs} and ${ys}. Each ${x} cost $${pa}. Each ${y} cost $${pb}. ${a} bought at least one of each.`],
    clue:`Try buying as many ${ys} as you can. Then check that the money left buys a whole number of ${xs}.`,start:`The money left after buying the ${ys} must pay for a whole number of ${xs} at $${pa} each.`,
    steps:[[`Try the greatest number of ${ys} first, and go down until the money left buys a whole number of ${xs}.`,`${most} × $${pb} = $${most*pb}`],[`Check the money left.`,`$${T} − $${most*pb} = $${rest}, and $${rest} ÷ $${pa} = ${rest/pa}`],[`So ${a} could buy ${most} ${ys} and ${rest/pa} ${rest/pa===1?x:xs}.`,`${most}`]],
    slips:[{value:Math.floor(T/pb),slip:`the ${xs} were left out`,say:`${a} bought at least one ${x}, and the money must be spent exactly.`},{value:rest/pa,slip:`the number of ${xs} was given`,say:`That is the number of ${xs}. The question asks about ${ys}.`}]});
  }},
 {id:'p4-money-missing-part-cost',family:'money:F019',from:[30479,32403],title:'Find the missing price from a total',objective:'Subtract the known prices from the total to find the price that is missing.',skillIds:['P4.S.DEC.05','P3.S.MONEY.01'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const [f,fs]=m.r.pick(FRUIT),other=m.r.pick(SINGLE),c=m.r.pick([2,3,4]),pf=m.r.int(40,160)*5,po=m.r.int(50,200)*5,total=c*pf+po;
    return m.ask({ask:`What is the cost of ${c} ${fs}?`,answer:c*pf/100,unit:'dollars',context:[`${c} ${fs} and 1 ${other} cost ${P(total)} altogether. The ${other} costs ${P(po)}.`],
     clue:`The cost of the ${fs} is the total cost take away the cost of the ${other}.`,start:`Take ${P(po)} away from ${P(total)}.`,
     steps:[[`The total is made of the cost of the ${fs} and the cost of the ${other}.`,`${P(total)} = ${c} ${fs} + ${P(po)}`],[`Take the cost of the ${other} away from the total.`,`${P(total)} − ${P(po)} = ${P(c*pf)}`]],
     slips:[{value:S(pf),slip:`the cost of one ${f} was given`,say:`That is one ${f}. The question asks for ${c} ${fs}.`},{value:S(total+po),slip:'the prices were added',say:`The total already includes the ${other}. Take its price away.`}]});
   }
   const [item1,item2]=m.r.pick([['fried rice','noodles'],['chicken rice','pasta'],['sandwich','burger']]),dr=m.r.int(5,12)*10,drinks=[dr,dr+m.r.int(2,5)*10,dr+m.r.int(7,12)*10],r1=m.r.int(12,18)*10,r2=m.r.int(18,26)*10,mid=[r1,r1+m.r.int(3,6)*10,r1+m.r.int(8,12)*10],n2=[r2,r2+m.r.int(3,6)*10,r2+m.r.int(8,12)*10],sizes=['Small','Medium','Large'],k=m.r.int(0,2),total=drinks[k]+mid[0]+n2[1];
   return m.choose({ask:`What size was the drink that ${a} bought?`,answer:sizes[k],context:[`The table shows part of the menu at a café. ${a} bought a drink, 1 small ${item1} and 1 medium ${item2}. The total cost was ${P(total)}.`],picture:table('Café menu prices',['Item',...sizes],[['Drink',...drinks.map(P)],[item1[0].toUpperCase()+item1.slice(1),...mid.map(P)],[item2[0].toUpperCase()+item2.slice(1),...n2.map(P)]]),
    clue:'Find the price of the drink by taking the other two prices away from the total. Then find that price in the Drink row.',start:`Add the price of the small ${item1} and the medium ${item2}.`,
    steps:[[`Add the price of the small ${item1} and the medium ${item2}.`,`${P(mid[0])} + ${P(n2[1])} = ${P(mid[0]+n2[1])}`],['Take it away from the total to find the price of the drink.',`${P(total)} − ${P(mid[0]+n2[1])} = ${P(drinks[k])}`],[`Find ${P(drinks[k])} in the Drink row.`,sizes[k]]],
    slips:[]},sizes.filter(s=>s!==sizes[k]));
  }},
 {id:'p4-money-full-groups-singles',family:'money:F028',from:[10346],title:'Selling in full groups and leftover singles',objective:'Divide to find the full groups and the leftovers, then price each part.',skillIds:['P4.S.MD.03','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),[it,its,bag,bags]=m.r.pick(PACKED),v=m.variant(2);
   const [N,g,p,q]=m.until(()=>{const g=m.r.int(4,9),N=m.r.int(30,70),q=m.r.int(2,6)*50,p=Math.round(g*q*m.r.pick([.6,.7,.8])/50)*50;return [N,g,p,q] as number[];},([N,g,p,q])=>N%g>=2&&p>q&&p<g*q);
   const full=Math.floor(N/g),left=N%g,rev=full*p+left*q,alone=N*q;
   return m.ask({ask:v===0?`How much money did ${a} collect if every ${it} was sold?`:`How much more money would ${a} have collected if every ${it} had been sold on its own at ${P(q)}?`,answer:(v===0?rev:alone-rev)/100,unit:'dollars',
    context:[`${a} packed ${N} ${its} into ${bags} of ${g}. ${a} sold each full ${bag} at ${P(p)}. Each ${it} that was left over was sold at ${P(q)}.`],
    clue:`Divide to find how many full ${bags} there are and how many ${its} are left over.`,start:`Find how many full ${bags} of ${g} can be made from ${N} ${its}.`,
    steps:[[`Find the full ${bags} and the ${its} left over.`,`${N} ÷ ${g} = ${full} remainder ${left}`],[`Find the money from the full ${bags}.`,`${full} × ${P(p)} = ${P(full*p)}`],[`Find the money from the ${its} left over.`,`${left} × ${P(q)} = ${P(left*q)}`],['Add the two amounts.',`${P(full*p)} + ${P(left*q)} = ${P(rev)}`],...(v===0?[]:[[`Find the money if every ${it} was sold alone.`,`${N} × ${P(q)} = ${P(alone)}`] as [string,string],['Take the smaller amount from the greater amount.',`${P(alone)} − ${P(rev)} = ${P(alone-rev)}`] as [string,string]])],
    slips:v===0?[{value:S(full*p),slip:`the ${its} left over were left out`,say:`The ${left} ${its} left over were sold too.`},{value:S(Math.ceil(N/g)*p),slip:`the leftover ${its} were counted as a full ${bag}`,say:`A ${bag} must be full to sell at ${P(p)}. The ${left} left over are sold one by one.`}]:[{value:S(rev),slip:'the money collected in the sale was given',say:`That is what ${a} collected. Find how much more selling every ${it} alone would give.`},{value:S(alone),slip:'the money from single sales was given',say:`That is the money for selling every ${it} alone. Find how much more than what ${a} collected.`}]});
  }},
 {id:'p4-money-give-to-equalise',family:'money:F025',from:[30483,79834],title:'Money passed on to make amounts equal or reverse',objective:'Use half of the difference to find how much money to pass on.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const [a,b]=two(m.r),v=m.variant(2);
   if(v===0){
    const [k,B]=m.until(()=>[m.r.pick([3,4,5,6,7]),m.r.int(6,60)] as number[],([k,B])=>((k-1)*B)%2===0),A=k*B,give=(A-B)/2;
    return m.ask({ask:`How much money must ${a} give to ${b} so that both have the same amount?`,answer:give,unit:'dollars',context:[`${a} has $${A}. This is ${k} times as much money as ${b} has.`],
     clue:'First find how much the other person has. Money passed on leaves one and joins the other, so each moves half of the difference.',start:`Divide $${A} by ${k} to find ${b}'s money.`,
     steps:[[`Find how much ${b} has.`,`$${A} ÷ ${k} = $${B}`],['Find the difference.',`$${A} − $${B} = $${A-B}`],['To make them equal, the money given is half of the difference.',`$${A-B} ÷ 2 = $${give}`]],
     slips:[{value:A-B,slip:'the whole difference was given',say:`If ${a} gave the whole difference, ${b} would have more. Half of the difference is enough.`},{value:B,slip:`${b}'s money was given`,say:`That is how much ${b} has. Find the money passed on.`}]});
   }
   const [A,B,d]=m.until(()=>[m.r.int(40,120),m.r.int(10,60),m.r.int(4,20)] as number[],([A,B,d])=>A-B>d&&(A-B+d)%2===0&&A-B>=10),give=(A-B+d)/2;
   return m.ask({ask:`How much money must ${a} give to ${b}?`,answer:give,unit:'dollars',context:[`${a} has $${A}. ${b} has $${B}. ${a} gives some money to ${b}. After that, ${b} has $${d} more than ${a}.`],
    clue:'Find the difference now. The money passed on has to close the gap and then make the other lead.',start:`Find how much more ${a} has than ${b} now: $${A} − $${B}.`,
    steps:[['Find the difference now.',`$${A} − $${B} = $${A-B}`],[`${b} must end up $${d} ahead, so the gap changes from $${A-B} ahead to $${d} behind.`,`$${A-B} + $${d} = $${A-B+d}`],['Each dollar passed on changes the gap by 2 dollars, so halve it.',`$${A-B+d} ÷ 2 = $${give}`]],
    slips:[{value:A-B+d,slip:'the change in the gap was not halved',say:'Each dollar given leaves one person and joins the other, so the gap changes by 2 dollars for each dollar.'},{value:(A-B-d)/2,slip:'the gap was subtracted instead of added',say:`${b} must end with more than ${a}, so add $${d} instead of taking it away.`}]});
  }},
 {id:'p4-money-times-as-much',family:'money:F016',from:[40585,48368],title:'Money that is a number of times as much',objective:'Use the number of times to link two amounts of money.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const [a,b]=two(m.r),v=m.variant(2);
   if(v===0){
    const k=m.r.int(3,6),c=m.r.int(30,200)*10+m.r.pick([0,50]);
    return m.ask({ask:`How much money do ${a} and ${b} have altogether?`,answer:c*(k+1)/100,unit:'dollars',context:[`${a} has ${P(c)}. ${b} has ${k} times as much money as ${a}.`],
     clue:`Find ${b}'s money first. Then add ${a}'s money.`,start:`Multiply ${P(c)} by ${k}.`,
     steps:[[`Find ${b}'s money.`,`${k} × ${P(c)} = ${P(k*c)}`],['Add the two amounts.',`${P(c)} + ${P(k*c)} = ${P(c*(k+1))}`]],
     slips:[{value:S(k*c),slip:`only ${b}'s money was given`,say:`Add ${a}'s money too.`},{value:S(c*k+c*(k+1)),slip:'the amounts were added more than once',say:`Siti has ${k} times Mei's money. Find that once, then add Mei's money once.`}]});
   }
   const [k,n,p,r]=m.until(()=>[m.r.pick([3,4,5]),m.r.int(3,8),m.r.int(12,50)*5,m.r.int(4,30)*10] as number[],([k,n,p,r])=>(n*p+r)%k===0&&((n*p+r)/k)%5===0&&(n*p+r)/k>=200),M=(n*p+r)/k,item=m.r.pick(['pencils','erasers','notebooks','rulers']);
   return m.ask({ask:`How much money did ${b} have?`,answer:M/100,unit:'dollars',context:[`${a} had ${k} times as much money as ${b}. ${a} used some of this money to buy ${n} ${item} at ${P(p)} each. ${a} then had ${P(r)} left.`],
    clue:`Find how much ${a} had at first. This is ${k} times what ${b} had.`,start:`Find the cost of the ${n} ${item}: ${n} × ${P(p)}.`,
    steps:[[`Find the cost of the ${item}.`,`${n} × ${P(p)} = ${P(n*p)}`],[`Add the money left to find what ${a} had at first.`,`${P(n*p)} + ${P(r)} = ${P(n*p+r)}`],[`${a} had ${k} times as much as ${b}, so divide by ${k}.`,`${P(n*p+r)} ÷ ${k} = ${P(M)}`]],
    slips:[{value:S(n*p+r),slip:`${a}'s money was given`,say:`That is how much ${a} had. ${b} has less: divide by ${k}.`},{value:S(Math.max(n*p-r,0)/k),slip:'the money left was taken away',say:`${a} had the money left as well as the cost, so add it.`}]});
  }},
 {id:'p4-money-bundle-prices',family:'money:F022',from:[78082],title:'Items sold in bundles',objective:'Find the number of bundles bought, price them and add or share the cost.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const [,fas]=m.r.pick(FRUIT.slice(0,2)),[,fbs]=m.r.pick(FRUIT.slice(2)),ba=m.r.pick([2,3,4]),bb=m.r.pick([3,4,5,6]),pa=m.r.int(10,40)*10,pb=m.r.int(10,60)*10,na=ba*m.r.int(2,5),nb=bb*m.r.int(2,4),ca=na/ba*pa,cb=nb/bb*pb;
    return m.ask({ask:`How much does ${a} pay altogether?`,answer:(ca+cb)/100,unit:'dollars',context:[`${fas[0].toUpperCase()+fas.slice(1)} are sold at ${ba} for ${P(pa)}. ${fbs[0].toUpperCase()+fbs.slice(1)} are sold at ${bb} for ${P(pb)}. ${a} buys ${na} ${fas} and ${nb} ${fbs}.`],
     clue:'Find how many bundles of each kind are bought. Then find the cost of each kind.',start:`${na} ${fas} make ${na/ba} bundles of ${ba}.`,
     steps:[[`Find the cost of the ${fas}.`,`${na} ÷ ${ba} = ${na/ba}, then ${na/ba} × ${P(pa)} = ${P(ca)}`],[`Find the cost of the ${fbs}.`,`${nb} ÷ ${bb} = ${nb/bb}, then ${nb/bb} × ${P(pb)} = ${P(cb)}`],['Add the two costs.',`${P(ca)} + ${P(cb)} = ${P(ca+cb)}`]],
     slips:[{value:S(na*pa+nb*pb),slip:'the bundle price was used for each item',say:`${P(pa)} pays for ${ba} ${fas}, not one. Find the number of bundles first.`},{value:S(ca),slip:`only the ${fas} were counted`,say:`${a} buys ${fbs} too.`}]});
   }
   const [,its]=m.r.pick([['bun','buns'],['muffin','muffins'],['sticker sheet','sticker sheets'],['pencil','pencils']]),[b,n,w,price]=m.until(()=>{const b=m.r.pick([4,5,6,8,10,12]),n=b*m.r.int(2,6),w=m.r.pick([3,4,5,6]),pr=m.r.int(30,120)*10;return [b,n,w,pr] as number[];},([b,n,w,pr])=>(n/b*pr)%w===0&&n>=12&&n<=40&&n/b!==w),total=n/b*price,each=total/w;
   return m.ask({ask:`How much does each friend pay?`,answer:each/100,unit:'dollars',context:[`${its[0].toUpperCase()+its.slice(1)} are sold at ${b} for ${P(price)}. ${w} friends buy ${n} ${its} and share the cost equally.`],
    clue:'Find the number of bundles. Price them, then share the cost.',start:`${n} ÷ ${b} gives the number of bundles bought.`,
    steps:[['Find the number of bundles.',`${n} ÷ ${b} = ${n/b}`],['Find the total cost.',`${n/b} × ${P(price)} = ${P(total)}`],['Share the cost equally.',`${P(total)} ÷ ${w} = ${P(each)}`]],
    slips:[{value:S(total),slip:'the cost was not shared',say:`The friends share the cost, so divide by ${w}.`},{value:S(n*price/w),slip:'the bundle price was used for each item',say:`${P(price)} pays for ${b} ${its}, not one.`}]});
  }},
 {id:'p4-money-rate-amount',family:'money:F010',from:[77202,115792],title:'Money from a table or a price for each item',objective:'Use cost equals number times price, adding from a table or finding the price of one item.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const days=['Monday','Tuesday','Wednesday','Thursday','Friday'],counts=days.map(()=>m.r.int(8,40)),from=m.r.int(0,1),to=m.r.int(from+2,4),p=m.r.int(2,6),[it,its]=m.r.pick([['pen','pens'],['notebook','notebooks'],['ruler','rulers'],['eraser','erasers']]),sold=counts.slice(from,to+1).reduce((x,y)=>x+y,0);
    return m.ask({ask:`How much money was collected from the sale of ${its} from ${days[from]} to ${days[to]}?`,answer:sold*p,unit:'dollars',context:[`The table shows the number of ${its} sold at a school shop in one week. Each ${it} was sold at $${p}.`],picture:table(`${its[0].toUpperCase()+its.slice(1)} sold`,['Day','Number sold'],days.map((d,i)=>[d,counts[i]])),
     clue:'Add the numbers sold on the days asked. Then multiply by the price of one.',start:`Read the numbers for ${days[from]} to ${days[to]} from the table.`,
     steps:[['Add the numbers sold on those days.',`${counts.slice(from,to+1).join(' + ')} = ${sold}`],['Multiply by the price of one.',`${sold} × $${p} = $${sold*p}`]],
     slips:[{value:sold,slip:'the number sold was given',say:`That is the number of ${its}. The question asks for the money.`},{value:counts.reduce((x,y)=>x+y,0)*p,slip:'all five days were used',say:`Use only the days from ${days[from]} to ${days[to]}.`}]});
   }
   const [n,g,u]=m.until(()=>[m.r.int(3,9),m.r.pick([4,5,6,8,10,12]),m.r.int(4,30)*5] as number[],([n,g,u])=>n*g*u>=1000),[it,its,pk,pks]=m.r.pick([['file','files','packet','packets'],['sticker','stickers','sheet','sheets'],['clip','clips','box','boxes']]);
   return m.ask({ask:`How much does each ${it} cost?`,answer:u/100,unit:'dollars',context:[`${a} spent ${P(n*g*u)} on ${n} ${pks} of ${its}. There were ${g} ${its} in each ${pk}.`],
    clue:`Find the number of ${its} first. Then share the money among them.`,start:`Find the number of ${its}: ${n} × ${g}.`,
    steps:[[`Find the number of ${its}.`,`${n} × ${g} = ${n*g}`],['Divide the money by the number of items.',`${P(n*g*u)} ÷ ${n*g} = ${P(u)}`]],
    slips:[{value:S(n*g*u/n),slip:`the cost of a ${pk} was given`,say:`That is the cost of one ${pk}. The question asks for one ${it}.`},{value:S(n*g*u/g),slip:`the number of ${its} in a ${pk} was used`,say:`Find the number of ${its} in all by multiplying ${n} by ${g}.`}]});
  }},
 {id:'p4-money-cheapest-pack-mix',family:'money:F008',from:[27589,28584],title:'Cheapest way to buy an exact number',objective:'Try the whole-pack combinations that make the exact number and find the lowest cost.',skillIds:['P4.S.MD.01','P4.S.DEC.05'],
  make:m=>{
   const [a]=two(m.r),[it]=m.r.pick([['cupcakes'],['markers'],['batteries'],['stickers']]);
   const cost=(x:number,y:number,pa:number,pb:number)=>x*pa+y*pb;
   const [ba,bb,pa,pb,N]=m.until(()=>{const [ba,bb]=m.r.pick([[2,3],[3,5],[2,5],[4,5],[3,4]]),pa=m.r.int(20,80)*10,pb=m.r.int(30,120)*10,N=m.r.int(8,20);return [ba,bb,pa,pb,N] as number[];},([ba,bb,pa,pb,N])=>{const out:number[]=[];for(let x=0;x*ba<=N;x++)if((N-x*ba)%bb===0)out.push(x*pa+(N-x*ba)/bb*pb);return out.length>=2&&Math.max(...out)>Math.min(...out)&&pb>pa*bb/ba*0.8&&pb<pa*bb/ba*1.3;});
   const combos:[number,number,number][]=[];for(let x=0;x*ba<=N;x++)if((N-x*ba)%bb===0){const y=(N-x*ba)/bb;combos.push([x,y,cost(x,y,pa,pb)]);}
   const best=Math.min(...combos.map(c=>c[2]));
   return m.ask({ask:`What is the least amount of money ${a} must spend?`,answer:best/100,unit:'dollars',context:[`${it[0].toUpperCase()+it.slice(1)} are sold only in packs. A pack of ${ba} costs ${P(pa)}. A pack of ${bb} costs ${P(pb)}. ${a} wants to buy exactly ${N} ${it}.`],
    clue:`List every way to make exactly ${N} ${it} from whole packs. Find the cost of each way and pick the lowest.`,start:`Try 0 packs of ${ba} first, then 1, then 2, and see if the ${it} left can be made from packs of ${bb}.`,
    steps:[[`List the ways that make exactly ${N} ${it}, with the cost of each.`,combos.map(c=>`${c[0]} × ${P(pa)} + ${c[1]} × ${P(pb)} = ${P(c[2])}`).join('; ')],['Choose the lowest cost.',P(best)]],
    slips:[{value:S(Math.max(...combos.map(c=>c[2]))),slip:'the greatest cost was chosen',say:'The question asks for the least amount of money.'},{value:S(Math.ceil(N/bb)*pb),slip:'the packs did not make the exact number',say:`The packs must make exactly ${N} ${it}.`}]});
  }},
 {id:'p4-money-discount-saving',family:'money:F032',from:[85845,113264],title:'Cost or saving at a lower price',objective:'Find the lower price, then find the cost or the money saved for the number bought.',skillIds:['P4.S.DEC.05','P4.S.DEC.06','P4.S.FRAC.03'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const [it]=m.r.pick([['prawns'],['mushrooms'],['cherries'],['grapes']]),[p,d,g]=m.until(()=>[m.r.int(16,48)*10,m.r.int(3,9)*10,m.r.int(2,8)*100] as number[],([p,d])=>p>d*3),price=p-d,cost=price*g/100;
    return m.ask({ask:`How much will ${a} spend on ${g} g of ${it} from Stall B?`,answer:cost/100,unit:'dollars',context:[`Stall A sells ${it} at ${P(p)} for every 100 g. Stall B sells 100 g of ${it} at ${P(d)} less than Stall A.`],
     clue:'Find the price of 100 g at Stall B. Then find how many 100 g are in the amount bought.',start:`Take ${P(d)} away from ${P(p)}.`,
     steps:[['Find the price of 100 g at Stall B.',`${P(p)} − ${P(d)} = ${P(price)}`],['Find the number of 100 g in the amount bought.',`${g} ÷ 100 = ${g/100}`],['Find the cost.',`${g/100} × ${P(price)} = ${P(price*g/100)}`]],
     slips:[{value:S(p*g/100),slip:'the price at Stall A was used',say:'Stall B sells for less. Take the discount away first.'},{value:S(price),slip:'the price of 100 g was given',say:`${a} buys ${g} g, which is ${g/100} times 100 g.`}]});
   }
   const [fn,fd]=m.r.pick([[3,4],[4,5],[2,3],[3,5]]),p=fd*m.r.int(1,4),n=m.r.int(4,9),[it]=m.r.pick([['bar of chocolate'],['carton of juice'],['notebook'],['packet of nuts']]),sale=p*fn/fd,save=(p-sale)*n,pl=it==='bar of chocolate'?'bars of chocolate':it==='carton of juice'?'cartons of juice':it==='notebook'?'notebooks':'packets of nuts';
   return m.ask({ask:`How much would ${a} save by buying ${n} ${pl} during the sale?`,answer:save,unit:'dollars',context:[`A ${it} usually costs $${p}. During a sale, the price is ${fn}/${fd} of the usual price.`],
    clue:'Find the price in the sale. The saving for one is the usual price take away the sale price.',start:`Find ${fn}/${fd} of $${p}.`,
    steps:[['Find the price in the sale.',`${fn}/${fd} × $${p} = $${sale}`],['Find the saving on one.',`$${p} − $${sale} = $${p-sale}`],[`Find the saving on ${n}.`,`${n} × $${p-sale} = $${save}`]],
    slips:[{value:sale*n,slip:'the cost in the sale was found',say:'That is what you pay in the sale. The saving is the amount you do not pay.'},{value:p-sale,slip:'the saving on one was given',say:`${a} buys ${n}, so multiply by ${n}.`}]});
  }},
 {id:'p4-money-round-lowest',family:'money:F034',from:[89399,114454],title:'Least possible amount from a rounded amount',objective:'Find the smallest amount that rounds to a given value, then use it.',skillIds:['P4.S.WN.02','P4.S.DEC.04'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const A=m.r.int(15,60)*10,s=m.r.int(2,A/10-2)*10-m.r.pick([0,1]),low=A-5;
    return m.ask({ask:`What is the smallest amount of money ${a} could have left?`,answer:low-s,unit:'dollars',context:[`${a} had about $${A}, correct to the nearest $10. ${a} spent $${s}.`],
     clue:'Find the smallest amount that rounds to the given amount. Then take away what was spent.',start:`Numbers from $${A-5} up to $${A+4} round to $${A} to the nearest $10.`,
     steps:[[`Find the smallest amount that rounds to $${A}.`,`$${A} − $5 = $${low}`],['Take away what was spent.',`$${low} − $${s} = $${low-s}`]],
     slips:[{value:A-s,slip:'the rounded amount was used',say:`$${A} is not the smallest amount. The smallest amount that rounds to it is $5 less.`},{value:A+4-s,slip:'the greatest amount was used',say:'The question asks for the smallest amount left.'}]});
   }
   const B=m.r.int(3,25),[it]=m.r.pick([['box of chocolates'],['pack of notebooks'],['bottle of juice'],['bag of rice']]);
   return m.ask({ask:`What is the lowest possible price of the ${it}?`,answer:B-0.5,unit:'dollars',context:[`A ${it} costs $${B}, correct to the nearest dollar.`],
    clue:'The real price may be a little less than the rounded price and still round to it. Find the price just at the edge.',start:`Think about $${B-1}.40 and $${B-1}.60. Which one rounds to $${B}?`,
    steps:[[`A price of $${B-1}.50 or more rounds up to $${B}, but $${B-1}.49 rounds down to $${B-1}.`,`$${B-1}.50 → $${B}`],['So the lowest possible price is half a dollar less than the rounded price.',`$${B} − $0.50 = $${B-0.5}0`]],
    slips:[{value:B-1,slip:'one dollar was taken away',say:`$${B-1} rounds to $${B-1}, not $${B}. The lowest price is only half a dollar less.`},{value:B,slip:'the rounded price was given',say:'The real price could be lower than the rounded price.'}]});
  }},
 {id:'p4-number-from-factor-clues',family:'new:number-clues-factors',from:[29547],title:'Number from clues about factors and multiples',objective:'Use clues about factors, multiples and size to find the one number that fits.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [a,b,lo,hi,par]=m.until(()=>{const a=m.r.pick([2,3,4,6]),b=m.r.pick([4,5,6,8,9]),lo=m.r.int(2,8)*10,hi=lo+10,par=m.r.pick(['even','odd']);return [a,b,lo,hi,par] as (number|string)[];},([a,b,lo,hi,par])=>{if(a===b)return false;const L=lcm(a as number,b as number),found=[];for(let n=(lo as number)+1;n<(hi as number);n++)if(n%L===0&&(n%2===0?'even':'odd')===par)found.push(n);return found.length===1;}),L=lcm(a as number,b as number),ans=(lo as number)+1+[...Array(9).keys()].find(i=>((lo as number)+1+i)%L===0&&(((lo as number)+1+i)%2===0?'even':'odd')===par)!;
    return m.ask({ask:'What number am I?',answer:ans,context:[`I am a ${par} number. I am between ${lo} and ${hi}. My factors include ${a} and ${b}.`],
     clue:'The number is a multiple of each factor named. Find a number that is a multiple of both.',start:`List multiples of ${b} between ${lo} and ${hi}.`,
     steps:[[`A number with ${a} and ${b} as factors is a multiple of both.`,`Common multiples: ${L}, ${2*L}, ${3*L}, ...`],[`Pick the ${par} one between ${lo} and ${hi}.`,`${ans}`]],
     slips:[{value:L,slip:'the first common multiple was given',say:`Check that the number is between ${lo} and ${hi}.`}]});
   }
   const [a,b,lim]=m.until(()=>{const a=m.r.pick([4,6,8,9,12]),b=m.r.pick([5,6,7,10,15]),lim=m.r.int(60,150);return [a,b,lim];},([a,b,lim])=>a!==b&&lcm(a,b)<=lim/2&&gcd(a,b)<=3);
   const L=lcm(a,b),ans=Math.floor((lim-1)/L)*L;
   return m.ask({ask:'What is the greatest number I could be?',answer:ans,context:[`I am a multiple of ${a}. I am also a multiple of ${b}. I am less than ${lim}.`],
    clue:'Find the common multiples first. Then pick the greatest one under the limit.',start:`List the multiples of ${b} and mark the ones that are also multiples of ${a}.`,
    steps:[[`Find the least common multiple of ${a} and ${b}.`,`${L}`],[`Count up in ${L}s while staying below ${lim}.`,`${ans}`]],
    slips:[{value:L,slip:'the least common multiple was given',say:'The question asks for the greatest number below the limit.'},{value:a*b,slip:`${a} and ${b} were multiplied`,say:`${a} × ${b} is a common multiple but it may be too big. Use the smallest common multiple.`}]});
  }},
];
export default define(4,PATTERNS);
