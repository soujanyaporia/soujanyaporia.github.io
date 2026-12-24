import {define,type Pattern} from './define';
import {two,num} from '../core/kit';

/** Cents to a price: $12 or $12.50. */
const P=(c:number)=>c%100===0?`$${c/100}`:`$${(c/100).toFixed(2)}`;
/** Cents to the text of an answer. */
const S=(c:number)=>c%100===0?String(c/100):(c/100).toFixed(2);
const ORD=(n:number)=>n===1?'1st':n===2?'2nd':n===3?'3rd':`${n}th`;

const THINGS:[string,string][]=[['file','files'],['notebook','notebooks'],['ruler','rulers'],['storybook','storybooks'],['sketchbook','sketchbooks']];
const SOLD:[string,string][]=[['pot','pots'],['kite','kites'],['bookmark','bookmarks'],['tart','tarts'],['key chain','key chains']];
const BASES:[number,number][]=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[3,8],[5,8],[2,7],[3,7]];

const PATTERNS:Pattern[]=[
 {id:'p3-budget-from-unbought',family:'money:F007',from:[106605],title:'Money given from the items not bought',objective:'Use the money left over from the items not bought to find the price of one item, then the money given at first.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),[,many]=m.r.pick(THINGS),v=m.variant(2),{n,k,pc}=m.until(()=>{const n=m.r.int(5,9),k=m.r.int(2,n-2);return {n,k,pc:m.r.int(10,90)*10};},x=>{const r=v===0?x.n*x.pc/100:x.k*x.pc/100;return ![x.n,x.k,x.n-x.k,x.pc/100,x.pc*(x.n-x.k)/100].includes(r);}),left=(n-k)*pc;
   const ctx=[`${a} was given exactly enough money to buy ${n} similar ${many}. ${a} bought only ${k} of them and had ${P(left)} left.`];
   if(v===0)return m.ask({ask:`How much money was ${a} given at first?`,answer:n*pc/100,unit:'dollars',context:ctx,
    clue:'The money left is the price of the items that were not bought.',start:`${n} − ${k} = ${n-k} ${many} were not bought. They cost ${P(left)} altogether.`,
    steps:[[`Find how many ${many} were not bought.`,`${n} − ${k} = ${n-k}`],['Divide the money left by this number to find the price of one.',`${P(left)} ÷ ${n-k} = ${P(pc)}`],[`Multiply by all ${n} ${many} to find the money given.`,`${n} × ${P(pc)} = ${P(n*pc)}`]],
    slips:[{value:S(left),slip:'the money left was given as the answer',say:'That is the money left over. Find the price of one first, then the cost of all of them.'},{value:S(k*pc),slip:'only the money spent was found',say:`That is the money spent on the ${k} ${many} that were bought. ${a} was given enough for all ${n}.`}]});
   return m.ask({ask:`How much did ${a} spend on the ${many} that ${a} bought?`,answer:k*pc/100,unit:'dollars',context:ctx,
    clue:'The money left is the price of the items that were not bought.',start:`${n} − ${k} = ${n-k} ${many} were not bought. They cost ${P(left)} altogether.`,
    steps:[[`Find how many ${many} were not bought.`,`${n} − ${k} = ${n-k}`],['Divide the money left by this number to find the price of one.',`${P(left)} ÷ ${n-k} = ${P(pc)}`],[`Multiply by the ${k} ${many} that were bought.`,`${k} × ${P(pc)} = ${P(k*pc)}`]],
    slips:[{value:S(left),slip:'the money left was given as the answer',say:'That is the money left over. Find the price of one first.'},{value:S(n*pc),slip:'the cost of all of them was found',say:`That is the cost of all ${n} ${many}. ${a} bought only ${k}.`}]});
  }},
 {id:'p3-most-with-packs-and-singles',family:'money:F022',from:[72844],title:'Most items with a pack price and a single price',objective:'Buy as many cheaper packs as possible, then spend the money left on single items, to find the most items that can be bought.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),[one,many]=m.r.pick([['cupcake','cupcakes'],['muffin','muffins'],['sticker sheet','sticker sheets'],['egg tart','egg tarts'],['bun','buns']]);
   const best=(W:number,s:number,b:number,B:number)=>{let top=0;for(let q=0;q*B<=W;q++)top=Math.max(top,q*b+Math.floor((W-q*B)/s));return top;};
   const d=m.until(()=>{const s=m.r.int(5,30)*10,b=m.r.pick([3,4,5]),B=b*s-m.r.int(1,Math.max(1,Math.floor(s/10)-1))*10,W=m.r.int(Math.ceil(2*B/10),Math.ceil(4*B/10)+3)*10;return {s,b,B,W};},
    x=>x.B>0&&x.W%x.B>=x.s&&best(x.W,x.s,x.b,x.B)>Math.floor(x.W/x.s)&&Math.floor(x.W/x.B)>=2&&x.B<x.b*x.s&&best(x.W,x.s,x.b,x.B)===Math.floor(x.W/x.B)*x.b+Math.floor((x.W%x.B)/x.s));
   const {s,b,B,W}=d,q=Math.floor(W/B),rest=W-q*B,extra=Math.floor(rest/s),ans=best(W,s,b,B);
   return m.ask({ask:`What is the greatest number of ${many} ${a} can buy?`,answer:ans,unit:many,
    context:[`One ${one} costs ${P(s)}.`,`A pack of ${b} ${many} costs ${P(B)}.`,`${a} has ${P(W)}.`],
    clue:'The packs give more for the money, so buy as many packs as possible first. Then spend what is left on single items.',start:`Find how many packs, at ${P(B)} each, can be bought with ${P(W)}.`,
    steps:[['Find how many packs can be bought.',`${P(W)} ÷ ${P(B)} = ${q} packs, with ${P(rest)} left`],[`Find how many ${many} are in the packs.`,`${q} × ${b} = ${q*b}`],[`Find how many single ${many} the money left can buy.`,`${P(rest)} ÷ ${P(s)} = ${extra}`],['Add the two numbers.',`${q*b} + ${extra} = ${ans}`]],
    slips:[{value:q*b,slip:'the money left was not used for single items',say:`There is ${P(rest)} left. It can still buy single ${many}.`},{value:Math.floor(W/s),slip:'only single items were bought',say:'Packs cost less for each item. Buy packs first to get more.'}]});
  }},
 {id:'p3-saving-on-pairs',family:'money:F026',from:[113967],title:'Saving when a pair of tickets costs less',objective:'Find the regular price of a pair from a price relation, then multiply the saving on one pair by the number of pairs bought.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),place=m.r.pick(['a puppet show','a zoo','a science centre','a concert']),v=m.variant(2),Ad=m.r.int(6,40)*2;
   const less=m.r.int(2,Math.max(3,Ad/2-1)),child=v===0?Ad/2:Ad-less,reg=Ad+child,d=m.until(()=>m.r.int(2,12),x=>reg-x>Ad&&reg-x>child),promo=reg-d,n=m.r.int(2,4);
   const rel=v===0?'A child ticket costs half as much as an adult ticket.':`A child ticket costs ${P(less*100)} less than an adult ticket.`;
   return m.ask({ask:`How much money will ${a} save by buying during the promotion?`,answer:n*d,unit:'dollars',
    context:[`At ${place}, an adult ticket usually costs ${P(Ad*100)}. ${rel}`,`During a promotion, 1 adult ticket and 1 child ticket cost ${P(promo*100)} together.`,`${a} wants to buy ${n} adult tickets and ${n} child tickets.`],
    clue:'Find how much is saved on one adult and one child ticket together. Then do the same for every pair.',start:'Find the usual price of a child ticket first. Then find the usual price of 1 adult and 1 child ticket together.',
    steps:[['Find the usual price of a child ticket.',v===0?`${P(Ad*100)} ÷ 2 = ${P(child*100)}`:`${P(Ad*100)} − ${P(less*100)} = ${P(child*100)}`],['Add to find the usual price of one pair.',`${P(Ad*100)} + ${P(child*100)} = ${P(reg*100)}`],['Subtract the promotion price to find the saving on one pair.',`${P(reg*100)} − ${P(promo*100)} = ${P(d*100)}`],[`Multiply by the ${n} pairs.`,`${n} × ${P(d*100)} = ${P(n*d*100)}`]],
    slips:[{value:d,slip:'the saving on only one pair was given',say:`That is the saving on one pair. ${a} buys ${n} pairs.`},{value:n*reg,slip:'the usual price of all the pairs was given',say:'That is what the tickets usually cost. Take away the promotion price to find the saving.'}]});
  }},
 {id:'p3-weeks-to-save-target',family:'money:F028',from:[74957],title:'Weeks needed to save a target',objective:'Subtract weekly spending from the weekly allowance to find the weekly saving, then divide the target by it.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),item=m.r.pick(['a football','a board game','a pair of shoes','a model robot','a scooter helmet']),v=m.variant(2),al=m.r.int(8,20),sp=m.r.int(2,al-3),sv=al-sp,w=m.r.int(4,12),had=v===0?0:m.r.int(1,6)*5,cost=sv*w+had;
   const ctx=[`${a} gets an allowance of ${P(al*100)} every week. ${a} spends ${P(sp*100)} each week and saves the rest.`,v===0?`${a} wants to buy ${item} that costs ${P(cost*100)}.`:`${a} already has ${P(had*100)} saved. ${a} wants to buy ${item} that costs ${P(cost*100)}.`];
   return m.ask({ask:`How many weeks will ${a} take to save enough money?`,answer:w,unit:'weeks',context:ctx,
    clue:'The money saved each week is the allowance take away the money spent.',start:`Find how much ${a} saves in 1 week: ${P(al*100)} − ${P(sp*100)}.`,
    steps:[['Find the money saved each week.',`${P(al*100)} − ${P(sp*100)} = ${P(sv*100)}`],...(v===0?[]:[['Find how much more money is needed.',`${P(cost*100)} − ${P(had*100)} = ${P((cost-had)*100)}`] as [string,string]]),['Divide the money needed by the money saved each week.',`${P((cost-had)*100)} ÷ ${P(sv*100)} = ${w}`]],
    slips:[{value:sv,slip:'the money saved in 1 week was given',say:`That is the money saved in 1 week. Find how many weeks it takes to save ${P((cost-had)*100)}.`},v===0?{value:Math.ceil(cost/al),slip:'the whole allowance was treated as saved',say:`${a} spends some of the allowance each week. Only ${P(sv*100)} is saved.`}:{value:Math.ceil(cost/sv),slip:'the money already saved was ignored',say:`${a} already has ${P(had*100)}. Take it away from the cost first.`}].filter(x=>x.value!==w&&(x.value!==sv||x===undefined||true))});
  }},
 {id:'p3-promotion-limit',family:'money:F031',from:[98893],title:'Least cost when a special price has a limit',objective:'Use the special price only as many times as the offer allows, price the rest at the usual price and add.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2);
   if(v===0){
    const A=m.r.int(30,80),C=m.r.int(15,A-10),D=m.r.int(Math.ceil(C/2),C-3),x=m.r.int(1,3),y=m.r.int(x+1,x+3),tot=x*A+x*D+(y-x)*C;
    return m.ask({ask:`What is the least amount the family has to pay for all the tickets?`,answer:tot,unit:'dollars',
     context:[`At a theme park, an adult ticket costs ${P(A*100)} and a child ticket costs ${P(C*100)}.`,`Special offer: for every adult ticket bought, 1 child ticket can be bought for only ${P(D*100)}.`,`A family of ${x} ${x===1?'adult':'adults'} and ${y} children go to the park. ${a} buys all the tickets.`],
     clue:'Each adult ticket allows only one child ticket at the special price. The other child tickets cost the usual price.',start:`There are ${x} adult ${x===1?'ticket':'tickets'}, so only ${x} child ${x===1?'ticket gets':'tickets get'} the special price.`,
     steps:[['Find the cost of the adult tickets.',`${x} × ${P(A*100)} = ${P(x*A*100)}`],['Find the cost of the child tickets at the special price.',`${x} × ${P(D*100)} = ${P(x*D*100)}`],[`The other ${y-x} child ${y-x===1?'ticket costs':'tickets cost'} the usual price.`,`${y-x} × ${P(C*100)} = ${P((y-x)*C*100)}`],['Add the three costs.',`${P(x*A*100)} + ${P(x*D*100)} + ${P((y-x)*C*100)} = ${P(tot*100)}`]],
     slips:[{value:x*A+y*D,slip:'every child ticket was given the special price',say:`Only ${x} child ${x===1?'ticket':'tickets'} can have the special price, one for each adult ticket.`},{value:x*A+y*C,slip:'the special offer was not used',say:'The question asks for the least cost. Use the special price where the offer allows.'}]});
   }
   const [,many]=m.r.pick([['pencil case','pencil cases'],['notebook','notebooks'],['water bottle','water bottles']]),R=m.r.int(6,20),D=m.r.int(Math.ceil(R/2),R-2),L=m.r.int(2,4),n=m.r.int(L+1,L+4),tot=L*D+(n-L)*R;
   return m.ask({ask:`How much does ${a} pay for all the ${many}?`,answer:tot,unit:'dollars',
    context:[`A shop sells ${many} at ${P(R*100)} each. During a sale, each customer pays only ${P(D*100)} each for the first ${L} ${many} bought.`,`${a} buys ${n} ${many}.`],
    clue:'The sale price is used only for the first few. The rest cost the usual price.',start:`${L} of the ${n} ${many} cost ${P(D*100)} each. Find how many cost the usual price.`,
    steps:[[`Find the cost of the first ${L} ${many}.`,`${L} × ${P(D*100)} = ${P(L*D*100)}`],['Find how many are left to pay the usual price.',`${n} − ${L} = ${n-L}`],['Find their cost.',`${n-L} × ${P(R*100)} = ${P((n-L)*R*100)}`],['Add the two costs.',`${P(L*D*100)} + ${P((n-L)*R*100)} = ${P(tot*100)}`]],
    slips:[{value:n*D,slip:'every item was given the sale price',say:`The sale price is only for the first ${L} ${many}.`},{value:n*R,slip:'the sale was not used',say:`The first ${L} ${many} cost less.`}]});
  }},
 {id:'p3-earnings-times-as-many',family:'money:F029',from:[84219],title:'Money earned in two months with times as many',objective:'Use the times-as-many relation to find the amount sold in the other month, add both amounts and multiply by the pay for each.',skillIds:['P3.S.MONEY.01','P3.S.MD.03'],
  make:m=>{
   const [a]=two(m.r),[one,many]=m.r.pick(SOLD),[m1,m2]=m.r.pick([['March','April'],['May','June'],['July','August'],['October','November']]),k=m.r.int(3,8),q=m.r.int(10,60),p=m.r.int(2,9),v=m.variant(2);
   if(v===0){
    const N=q*k,total=(N+q)*p;
    return m.ask({ask:`How much money did ${a} earn in ${m1} and ${m2}?`,answer:total,unit:'dollars',context:[`${a} sold ${num(N)} ${many} in ${m1}. That was ${k} times as many as in ${m2}.`,`${a} was paid ${P(p*100)} for every ${one} sold.`],
     clue:`The ${m1} amount is ${k} times the ${m2} amount, so divide to find the ${m2} amount.`,start:`Find the number sold in ${m2}: ${num(N)} ÷ ${k}.`,
     steps:[[`Find how many were sold in ${m2}.`,`${num(N)} ÷ ${k} = ${q}`],['Add to find how many were sold in all.',`${num(N)} + ${q} = ${num(N+q)}`],['Multiply by the pay for each.',`${num(N+q)} × ${P(p*100)} = ${P(total*100)}`]],
     slips:[{value:N*p,slip:`only ${m1} was counted`,say:`That is the money earned in ${m1}. Add ${m2} too.`},{value:(N+N*k)*p,slip:`${m2} was found by multiplying`,say:`${m1} has more ${many} than ${m2}, so divide by ${k} to find ${m2}.`}]});
   }
   const total=q*(1+k)*p;
   return m.ask({ask:`How much money did ${a} earn in ${m1} and ${m2}?`,answer:total,unit:'dollars',context:[`${a} sold ${num(q)} ${many} in ${m1}. In ${m2}, ${a} sold ${k} times as many as in ${m1}.`,`${a} was paid ${P(p*100)} for every ${one} sold.`],
    clue:`The ${m2} amount is ${k} times the ${m1} amount.`,start:`Find the number sold in ${m2}: ${k} × ${num(q)}.`,
    steps:[[`Find how many were sold in ${m2}.`,`${k} × ${num(q)} = ${num(q*k)}`],['Add to find how many were sold in all.',`${num(q)} + ${num(q*k)} = ${num(q*(1+k))}`],['Multiply by the pay for each.',`${num(q*(1+k))} × ${P(p*100)} = ${P(total*100)}`]],
    slips:[{value:q*k*p,slip:`only ${m2} was counted`,say:`That is the money earned in ${m2}. Add ${m1} too.`},{value:q*(1+k),slip:'the number sold was not multiplied by the pay',say:'That is the number sold. Multiply by the money paid for each.'}]});
  }},
 {id:'p3-equal-gaps-distance',family:'new:equal-gaps',from:[10845],title:'Distance along posts that are equally spaced',objective:'Count the gaps between two posts, multiply by the gap length and give the distance in kilometres and metres.',skillIds:['P3.S.MEASURE.03','P3.S.MD.03'],
  make:m=>{
   const [one,many]=m.r.pick([['bus stop','bus stops'],['water point','water points'],['signboard','signboards'],['rest stop','rest stops']]),v=m.variant(2);
   const dr=m.until(()=>{const d=m.r.int(20,180)*5,i=v===0?1:m.r.int(2,3),j=m.r.int(i+3,9);return {d,i,j,n:j+m.r.int(0,3)};},x=>{const t=(x.j-x.i)*x.d;return t>=1000&&t<9000&&t%1000!==0;});
   const {d,i,j,n}=dr,g=j-i,t=g*d,km=Math.floor(t/1000),mm=t%1000;
   return m.pair({ask:`How far is it from the ${ORD(i)} ${one} to the ${ORD(j)} ${one}? Give your answer in km and m.`,context:[`${n} ${many} are along a straight road. The distance from each ${one} to the next one is ${num(d)} m.`],
    clue:'Count the gaps between the two, not the places. Then multiply the number of gaps by the length of one gap.',start:`From the ${ORD(i)} to the ${ORD(j)} ${one}, count the gaps: ${j} − ${i}.`,
    steps:[['Find the number of gaps.',`${j} − ${i} = ${g}`],['Multiply by the length of one gap.',`${g} × ${num(d)} m = ${num(t)} m`],['Change to km and m.',`${num(t)} m = ${km} km ${mm} m`]]},[km,mm],['km','m']);
  }},
 {id:'p3-equivalent-fraction-box',family:'new:equivalent-box',from:[52354],title:'Missing number in equivalent fractions',objective:'Find the missing numerator or denominator by multiplying or dividing both parts of a fraction by the same number.',skillIds:['P3.S.FRAC.04'],
  make:m=>{
   const v=m.variant(4),[a,b]=m.r.pick(BASES),k=m.until(()=>m.r.int(2,6),x=>b*x<=60);
   const A=a*k,B=b*k;
   const spec=v===0?{show:`${a}/${b} = ☐/${B}`,ans:A,how:`${B} ÷ ${b} = ${k}`,step2:`${a} × ${k} = ${A}`,what:'numerator'}:v===1?{show:`${a}/${b} = ${A}/☐`,ans:B,how:`${A} ÷ ${a} = ${k}`,step2:`${b} × ${k} = ${B}`,what:'denominator'}:v===2?{show:`${A}/${B} = ☐/${b}`,ans:a,how:`${B} ÷ ${b} = ${k}`,step2:`${A} ÷ ${k} = ${a}`,what:'numerator'}:{show:`${A}/${B} = ${a}/☐`,ans:b,how:`${A} ÷ ${a} = ${k}`,step2:`${B} ÷ ${k} = ${b}`,what:'denominator'};
   const up=v<2;
   return m.ask({ask:`What number goes in the box to make the fractions equal?`,answer:spec.ans,show:spec.show,
    clue:`Equal fractions come from ${up?'multiplying':'dividing'} the numerator and the denominator by the same number.`,start:`Compare the two ${spec.what==='numerator'?'denominators':'numerators'} that are shown to find what both parts were ${up?'multiplied':'divided'} by.`,
    steps:[[`Find the number that both parts were ${up?'multiplied':'divided'} by.`,spec.how],[`${up?'Multiply':'Divide'} the other part by the same number.`,spec.step2]],
    slips:[{value:up?(v===0?a+(B-b):b+(A-a)):(v===2?A-(B-b):B-(A-a)),slip:'the same number was added or taken away instead',say:`Equal fractions are made by ${up?'multiplying':'dividing'} both parts by the same number, not by adding or subtracting.`}]});
  }},
 {id:'p3-undo-add-then-subtract',family:'new:undo-two-steps',from:[12329],title:'Find the number after adding, then subtracting',objective:'Undo two steps, adding and subtracting, in the opposite order to find the starting number.',skillIds:['P3.S.AS.01'],
  make:m=>{
   const [a]=two(m.r),v=m.variant(2),A=m.r.int(11,90)*10,B=m.r.int(5,60)*5,x=m.r.int(A+20,A+1500),C=v===0?x+A-B:x-A+B;
   const [w1,w2]=v===0?['added','subtracted']:['subtracted','added'],[p1,p2]=v===0?['to','from']:['from','to'];
   return m.ask({ask:`What number did ${a} think of?`,answer:x,
    context:[`${a} thought of a number. ${a} ${w1} ${num(A)} ${p1} it. Then ${a} ${w2} ${num(B)} ${p2} the answer.`,`The final answer was ${num(C)}.`],
    clue:'Work backwards from the final answer. Undo the last step first.',start:`The last step was ${w2==='added'?'adding':'subtracting'} ${num(B)}. Undo it first by ${w2==='added'?'subtracting':'adding'} ${num(B)}.`,
    steps:[[`Undo the last step.`,v===0?`${num(C)} + ${num(B)} = ${num(C+B)}`:`${num(C)} − ${num(B)} = ${num(C-B)}`],['Undo the first step.',v===0?`${num(C+B)} − ${num(A)} = ${num(x)}`:`${num(C-B)} + ${num(A)} = ${num(x)}`]],
    slips:[{value:v===0?C+A+B:C-A-B,slip:'the steps were not undone',say:'Do the opposite of each step: undo adding by subtracting, and undo subtracting by adding.'},{value:v===0?C-A+B:C+A-B,slip:'the steps were undone in the wrong way',say:'Work from the last step to the first step, doing the opposite each time.'}]});
  }},
];
export default define(3,PATTERNS);
