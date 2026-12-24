import {define,type Maker,type Pattern} from './define';
import {table} from './figure';
import {type Slip} from '../core/kit';

const MUL='P3.S.MD.03',DIV='P3.S.MD.04',AS='P3.S.AS.01',MONEY='P3.S.MONEY.01';
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
/** Cents to a price in words: $12 or $12.50. */
const P=(c:number)=>c%100===0?`$${c/100}`:`$${(c/100).toFixed(2)}`;
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const GIRLS=['Aisha','Mei','Siti','Hana','Priya'],BOYS=['Ben','Ravi','Jun','Wei','Daniel'];
/** One girl and one boy, so “she” and “he” are always right. */
const duo=(m:Maker)=>({g:m.r.pick(GIRLS),b:m.r.pick(BOYS)});
const coinName=(c:number)=>c===100?'$1':`${c}¢`;
const list=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
/** Fewest coins by trying every count of each coin; null when the amount cannot be made. */
const fewest=(amount:number,coins:number[]):number|null=>{const best:(number|null)[]=[0];for(let a=1;a<=amount;a++){let b:number|null=null;for(const c of coins)if(c<=a&&best[a-c]!==null){const t=(best[a-c] as number)+1;if(b===null||t<b)b=t;}best.push(b);}return best[amount];};
const greedy=(amount:number,coins:number[]):number|null=>{let n=0,left=amount;for(const c of coins){n+=Math.floor(left/c);left%=c;}return left?null:n;};

const ITEMS:[string,string][]=[['exercise book','exercise books'],['file','files'],['storybook','storybooks'],['toy car','toy cars'],['pen','pens'],['ruler','rulers'],['bag','bags'],['cap','caps'],['towel','towels'],['mug','mugs']];

const PATTERNS:Pattern[]=[
 {id:'p3-equal-cost-groups-price',family:'read:p3-007',from:[105648,7290],title:'Equal cost of two groups, with the price from another purchase',objective:'Find what one group costs from a known price, then divide by the other group\u2019s count to find one item\u2019s price.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(3),[X,Y]=m.r.shuffle(ITEMS).slice(0,2);
   const [a,b,t]=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(1,3)],([a,b,t])=>a!==b&&a*b/gcd(a,b)*t<=120&&a*b/gcd(a,b)*t/Math.max(a,b)>=2),V=a*b/gcd(a,b)*t,pX=V/a,pY=V/b;
   const same=`${a} ${X[1]} cost as much as ${b} ${Y[1]}.`,clue='The two groups cost the same. Find the cost of one group first, then divide by the number of items in the other group.';
   if(v===0)return m.ask({ask:`What is the cost of 1 ${X[0]}?`,answer:pX,unit:'dollars',context:[same,`1 ${Y[0]} costs $${pY}.`],clue,start:`Find the cost of ${b} ${Y[1]} first.`,
    steps:[[`Find the cost of ${b} ${Y[1]}.`,`${b} × $${pY} = $${V}`],[`${a} ${X[1]} cost the same. Divide by ${a}.`,`$${V} ÷ ${a} = $${pX}`]],
    slips:[s(V,'the cost of the whole group was given',`That is the cost of ${a} ${X[1]}. The question asks for 1 ${X[0]}.`),s(pY,'the price that was given was repeated',`That is the price of 1 ${Y[0]}. Find the price of 1 ${X[0]}.`)]});
   let n=m.r.int(2,6);while(n===b)n++;
   const T=n*pY;
   if(v===1)return m.ask({ask:`What is the cost of 1 ${X[0]}?`,answer:pX,unit:'dollars',context:[same,`${n} ${Y[1]} cost $${T}.`],clue,start:`Find the cost of 1 ${Y[0]} from $${T}.`,
    steps:[[`Find the cost of 1 ${Y[0]}.`,`$${T} ÷ ${n} = $${pY}`],[`Find the cost of ${b} ${Y[1]}. This is also the cost of ${a} ${X[1]}.`,`${b} × $${pY} = $${V}`],[`Divide by ${a}.`,`$${V} ÷ ${a} = $${pX}`]],
    slips:[s(pY,'only the first step was done',`That is the price of 1 ${Y[0]}. Use it to find the cost of ${b} ${Y[1]}, then divide by ${a}.`),s(V,'the cost of the whole group was given',`That is the cost of ${a} ${X[1]}. Divide it by ${a}.`)]});
   const c=m.r.int(2,4);
   return m.ask({ask:`What is the cost of ${c} ${X[1]}?`,answer:c*pX,unit:'dollars',context:[same,`${n} ${Y[1]} cost $${T}.`],clue,start:`Find the cost of 1 ${Y[0]} from $${T}.`,
    steps:[[`Find the cost of 1 ${Y[0]}.`,`$${T} ÷ ${n} = $${pY}`],[`Find the cost of ${b} ${Y[1]}. This is also the cost of ${a} ${X[1]}.`,`${b} × $${pY} = $${V}`],[`Find the cost of 1 ${X[0]}.`,`$${V} ÷ ${a} = $${pX}`],[`Find the cost of ${c} ${X[1]}.`,`${c} × $${pX} = $${c*pX}`]],
    slips:[s(pX,`the cost of 1 ${X[0]} was given`,`That is the cost of 1 ${X[0]}. The question asks for ${c}.`),s(c*pY,`the price of ${Y[1]} was used`,`Use the price of ${X[1]}, not ${Y[1]}.`)]});
  }},
 {id:'p3-fewest-coins-amount',family:'read:p3-013',from:[47636,103716],title:'Fewest coins to make an amount',objective:'Use the largest coins first and check the rest can still be made exactly, to count the fewest coins for an amount or for change.',skillIds:[MONEY,AS],
  make:m=>{
   const v=m.variant(3),full=[100,50,20,10,5],who=m.r.pick([...GIRLS,...BOYS]);
   const coinsText=`The coins that can be used are ${list(full.map(coinName))}.`;
   const clue='Use the largest coin you can, as many times as you can. Then use the next coin for what is left.';
   if(v===0){
    const amt=5*m.until(()=>m.r.int(41,79),x=>(fewest(x*5,full) as number)>=4);
    const n=fewest(amt,full) as number,no20=greedy(amt,[100,50,10,5]) as number;
    let left=amt;const parts:string[]=[];for(const c of full){const k=Math.floor(left/c);if(k){parts.push(`${k} × ${coinName(c)}`);left-=k*c;}}
    return m.ask({ask:'What is the fewest number of coins needed?',answer:n,context:[`${who} wants to make exactly ${P(amt)} using coins.`,coinsText],clue,start:`Start with $1 coins. How many $1 coins fit into ${P(amt)}?`,
     steps:[['Take the largest coins first, then smaller ones for what is left.',parts.join(' + ')],['Count the coins.',`${parts.map(p=>p.split(' ')[0]).join(' + ')} = ${n}`]],
     slips:[s(no20,'the 20¢ coin was not used','A 20¢ coin can make the amount with fewer coins than 10¢ coins. Use the largest coin that fits each time.')]});
   }
   if(v===1){
    const pay=m.r.pick([5,10])*100,change=5*m.until(()=>m.r.int(41,pay===500?79:119),x=>(fewest(x*5,full) as number)>=4),cost=pay-change;
    const n=fewest(change,full) as number;
    let left=change;const parts:string[]=[];for(const c of full){const k=Math.floor(left/c);if(k){parts.push(`${k} × ${coinName(c)}`);left-=k*c;}}
    return m.ask({ask:'What is the fewest number of coins that can be given as change?',answer:n,context:[`${who} pays with a ${P(pay)} note for a book that costs ${P(cost)}.`,'All the change is given in coins.',coinsText],clue:'Find the change first. Then make the change with the largest coins you can.',start:`Find the change: ${P(pay)} − ${P(cost)}.`,
     steps:[['Find the change.',`${P(pay)} − ${P(cost)} = ${P(change)}`],['Take the largest coins first, then smaller ones for what is left.',parts.join(' + ')],['Count the coins.',`${parts.map(p=>p.split(' ')[0]).join(' + ')} = ${n}`]],
     slips:[s(fewest(cost,full) as number,'the coins for the price were counted',`That counts the coins for ${P(cost)}, the price. The question asks about the change.`)]});
   }
   const two=[50,20];
   const amt=10*m.until(()=>m.r.int(6,30),x=>{const f=fewest(x*10,two),g=greedy(x*10,two);return f!==null&&(g===null||g!==f)&&f>=4;});
   const n=fewest(amt,two) as number;
   // find the best split by trying every number of 50¢ coins
   let best=-1;for(let k=0;k*50<=amt;k++)if((amt-k*50)%20===0&&k+(amt-k*50)/20===n){best=k;break;}
   const rest=(amt-best*50)/20;
   return m.ask({ask:'What is the fewest number of coins needed?',answer:n,context:[`${who} wants to make exactly ${P(amt)}.`,'Only 50¢ coins and 20¢ coins can be used.'],clue:'Try the most 50¢ coins that fit. If the rest cannot be made with 20¢ coins, use one fewer 50¢ coin and try again.',start:`See how many 50¢ coins fit into ${P(amt)}, then check the rest can be made with 20¢ coins.`,
    steps:[['Try the most 50¢ coins first. The rest must be made exactly with 20¢ coins, so it must be a multiple of 20¢. Use fewer 50¢ coins until it is.',`${best} × 50¢ = ${best*50}¢, rest ${amt-best*50}¢`],[`The rest is made with 20¢ coins.`,`${amt-best*50} ÷ 20 = ${rest}`],['Count the coins.',`${best} + ${rest} = ${n}`]],
    slips:[s(amt/20,'only 20¢ coins were used','Some 50¢ coins will make the amount with fewer coins.'),s(Math.floor(amt/50)+Math.ceil((amt%50)/20),'the last part was rounded up','The amount must be made exactly. Try one fewer 50¢ coin and see whether 20¢ coins make the rest.')]});
  }},
 {id:'p3-price-table-day-and-age',family:'read:p3-036',from:[83516,24988],title:'Total cost from a price table by day and age',objective:'Sort each person into the right price in a table by day and by adult or child, then add the cost, and find the change when a note is used.',skillIds:[MUL,AS,MONEY],
  make:m=>{
   const v=m.variant(3),place=m.r.pick([['Sea Aquarium','the aquarium'],['Bird Park','the bird park'],['Science Garden','the science garden'],['Funland','Funland']]);
   const {aw,ae,cw,ce}=m.until(()=>{const aw=m.r.int(12,20),cw=aw-m.r.int(3,6);return {aw,ae:aw+m.r.int(2,5),cw,ce:cw+m.r.int(1,4)};},x=>x.cw>=6);
   const tab=table(`Ticket prices at ${place[0]}`,['Ticket','Weekday','Weekend'],[['Adult',`$${aw}`,`$${ae}`],['Child',`$${cw}`,`$${ce}`]]);
   const WD=['Monday','Tuesday','Wednesday','Thursday','Friday'],WE=['Saturday','Sunday'];
   const grp=()=>({a:m.r.int(1,3),c:m.r.int(1,4),end:m.r.int(0,1)===1});
   const word=(a:number,c:number)=>`${a} ${a===1?'adult':'adults'} and ${c} ${c===1?'child':'children'}`;
   const cost=(g:{a:number;c:number;end:boolean})=>g.a*(g.end?ae:aw)+g.c*(g.end?ce:cw);
   const lines=(g:{a:number;c:number;end:boolean},day:string)=>[`On ${day}, a group of ${word(g.a,g.c)} visited ${place[1]}.`];
   const calc=(g:{a:number;c:number;end:boolean})=>{const pa=g.end?ae:aw,pc=g.end?ce:cw;return [[`Find the cost of the adult tickets.`,`${g.a} × $${pa} = $${g.a*pa}`] as [string,string],[`Find the cost of the child tickets.`,`${g.c} × $${pc} = $${g.c*pc}`] as [string,string]];};
   const clue='Check which day it is, then use the weekday or weekend price for each adult and each child.';
   if(v===2){
    const g1=m.until(grp,g=>g.end),g2=m.until(grp,g=>!g.end),t=cost(g1)+cost(g2);
    return m.ask({ask:'How much did the two groups pay altogether for their tickets?',answer:t,unit:'dollars',picture:tab,context:[...lines(g1,m.r.pick(WE)),...lines(g2,m.r.pick(WD))],clue,start:`${g1.a===1?'Saturday':'The first day'} is a weekend. The second day is a weekday. Use the right column for each group.`,
     steps:[[`Weekend group: adult and child tickets.`,`${g1.a} × $${ae} + ${g1.c} × $${ce} = $${cost(g1)}`],[`Weekday group: adult and child tickets.`,`${g2.a} × $${aw} + ${g2.c} × $${cw} = $${cost(g2)}`],['Add the two amounts.',`$${cost(g1)} + $${cost(g2)} = $${t}`]],
     slips:[s(g1.a*aw+g1.c*cw+g2.a*aw+g2.c*cw,'weekday prices were used for both groups','One group went on a weekend. Use the weekend column for that group.'),s(cost(g1),'only the first group was counted','Add what the second group paid too.')]});
   }
   const g=m.until(grp,x=>cost(x)<=95),day=m.r.pick(g.end?WE:WD),t=cost(g),pa=g.end?ae:aw,pc=g.end?ce:cw;
   const wrong=g.end?g.a*aw+g.c*cw:g.a*ae+g.c*ce;
   if(v===0)return m.ask({ask:'How much did the group pay for the tickets?',answer:t,unit:'dollars',picture:tab,context:lines(g,day),clue,start:`${day} is a ${g.end?'weekend':'weekday'}. Use the ${g.end?'weekend':'weekday'} column.`,
    steps:[...calc(g),['Add the two amounts.',`$${g.a*pa} + $${g.c*pc} = $${t}`]],slips:[s(wrong,`the ${g.end?'weekday':'weekend'} prices were used`,`${day} is a ${g.end?'weekend':'weekday'}. Use that column.`),s(g.a*pa,'only adults were counted','Add the cost of the children\u2019s tickets too.')]});
   const note=t<=50?50:100,change=note-t;
   return m.ask({ask:'How much change should the group get?',answer:change,unit:'dollars',picture:tab,context:[...lines(g,day),`They paid with a $${note} note.`],clue:`${clue} Then take the cost away from the note.`,start:`${day} is a ${g.end?'weekend':'weekday'}. Find the cost of the tickets first.`,
    steps:[...calc(g),['Add to find the cost of the tickets.',`$${g.a*pa} + $${g.c*pc} = $${t}`],['Take the cost away from the note.',`$${note} − $${t} = $${change}`]],
    slips:[s(t,'the cost of the tickets was given','That is what the tickets cost. The question asks for the change.'),s(note-wrong,`the ${g.end?'weekday':'weekend'} prices were used`,`${day} is a ${g.end?'weekend':'weekday'}. Use that column.`)]});
  }},
 {id:'p3-price-gap-same-money',family:'read:p3-059',from:[12810,99738],title:'Price gap from the same money and two leftovers or shortfalls',objective:'Two children start with the same money, so the difference between their leftovers or shortfalls is the difference in price.',skillIds:[MONEY,AS],
  make:m=>{
   const v=m.variant(3),{g,b}=duo(m),pair=m.r.pick([['pen','file'],['ruler','sharpener'],['kite','top'],['burger','sandwich'],['bookmark','sticker book'],['cup','plate']]);
   const [x,y]=m.r.shuffle(pair),small=5*m.r.int(8,60),big=small+5*m.r.int(6,50),gap=big-small;
   // The item bought by the first child: the dearer one leaves less money behind, or needs more.
   const firstDearer=m.r.int(0,1)===1;
   const clue='Both children started with the same money, so the item that leaves less money behind costs more.';
   const clueShort='Both children started with the same money, so the item that needs more money costs more.';
   if(v===1){
    const l1=firstDearer?big:small,l2=firstDearer?small:big;
    return m.ask({ask:`How much more does the ${firstDearer?x:y} cost than the ${firstDearer?y:x}?`,answer:gap/100,unit:'dollars',context:[`${g} and ${b} have the same amount of money.`,`To buy a ${x}, ${g} needs ${P(l1)} more.`,`To buy a ${y}, ${b} needs ${P(l2)} more.`],clue:clueShort,start:`Find the difference between ${P(l1)} and ${P(l2)}.`,
     steps:[[`${g} and ${b} started with the same money. The ${firstDearer?x:y} needs more money, so it costs more.`,`${P(l1)} and ${P(l2)}`],['Find the difference of the amounts needed.',`${P(big)} − ${P(small)} = ${P(gap)}`]],
     slips:[s((big+small)/100,'the two amounts were added','Both children have the same money, so the amounts needed differ by the price gap. Subtract.')]});
   }
   if(v===2){
    const l1=firstDearer?small:big,l2=firstDearer?big:small;
    return m.choose({ask:'Which item costs more?',answer:firstDearer?x:y,context:[`${g} and ${b} have the same amount of money.`,`After buying a ${x}, ${g} has ${P(l1)} left.`,`After buying a ${y}, ${b} has ${P(l2)} left.`],clue,start:`Who has less money left? That child bought the dearer item.`,
     steps:[[`The same money was used to buy each item. The child with less left spent more.`,`${P(Math.min(l1,l2))} is less than ${P(Math.max(l1,l2))}`],[`That child bought the ${firstDearer?x:y}.`,`${firstDearer?x:y} costs more`]],
     slips:[s(firstDearer?y:x,'the item with more money left was chosen','More money left means less was spent, so that item is cheaper.')]},[firstDearer?y:x]);
   }
   const l1=firstDearer?small:big,l2=firstDearer?big:small;
   return m.ask({ask:`What is the difference in price between the ${x} and the ${y}?`,answer:gap/100,unit:'dollars',context:[`${g} and ${b} have the same amount of money.`,`After buying a ${x}, ${g} has ${P(l1)} left.`,`After buying a ${y}, ${b} has ${P(l2)} left.`],clue,start:`Find the difference between ${P(l1)} and ${P(l2)}.`,
    steps:[[`${g} and ${b} started with the same money. The leftovers show how much each item cost less than the money.`,`${P(l1)} and ${P(l2)}`],['The leftovers differ by the price difference. Subtract.',`${P(big)} − ${P(small)} = ${P(gap)}`]],
    slips:[s((big+small)/100,'the two amounts were added','Both children started with the same money. Subtract the smaller leftover from the bigger one.')]});
  }},
 {id:'p3-discount-every-set',family:'read:p3-066',from:[44721,101113],title:'Discount for every complete set',objective:'Count how many complete sets there are, multiply by the discount for each set, and take it from the full price.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(3);
   const clue='Find how many complete sets there are. Any left-over items do not get a discount.';
   if(v<2){
    const [food,unit]=m.r.pick([['mangoes','kg'],['grapes','kg'],['rice','kg'],['prawns','kg']]);
    const set=m.r.int(2,5),p=m.r.int(2,9),d=m.r.int(1,Math.min(5,set*p-1)),n=m.until(()=>m.r.int(set*2,set*4+set-1),k=>k<=20&&(v===0?k%set!==0:k%set===0)),sets=Math.floor(n/set),full=n*p,off=sets*d,pay=full-off,who=m.r.pick([...GIRLS,...BOYS]);
    return m.ask({ask:`How much must ${who} pay?`,answer:pay,unit:'dollars',context:[`1 ${unit} of ${food} costs $${p}.`,`For every ${set} ${unit} bought, $${d} is taken off the price.`,`${who} buys ${n} ${unit} of ${food}.`],clue,start:`How many groups of ${set} ${unit} are there in ${n} ${unit}?`,
     steps:[['Find the full price.',`${n} × $${p} = $${full}`],[`Find the number of complete sets of ${set} ${unit}.`,`${n} ÷ ${set} = ${sets}${n%set?` remainder ${n%set}`:''}`],['Find the total discount.',`${sets} × $${d} = $${off}`],['Take the discount from the full price.',`$${full} − $${off} = $${pay}`]],
     slips:[s(full,'the discount was not used','Take away the discount for every complete set.'),s(full-Math.ceil(n/set)*d,'the left-over items were counted as a set','Only complete sets get a discount. Leave out the left-over items.'),s(off,'the discount was given','That is the discount. Take it away from the full price.')].filter(x=>n%set!==0||x.slip!=='the left-over items were counted as a set'||true)});
   }
   const set=m.r.int(3,8),p=m.r.int(2,9),d=m.r.int(1,Math.min(6,set*p-1)),n=m.until(()=>m.r.int(set*3,set*8+set-1),k=>k<=60&&k%set!==0),sets=Math.floor(n/set),full=n*p,off=sets*d,pay=full-off;
   return m.ask({ask:'How much does the group pay after the discount?',answer:pay,unit:'dollars',context:[`A group of ${n} visitors would pay $${full} altogether for a visit.`,`The museum takes $${d} off the group price for every ${set} visitors in the group.`],clue,start:`How many groups of ${set} visitors are there in ${n} visitors?`,
    steps:[[`Find the number of complete groups of ${set}.`,`${n} ÷ ${set} = ${sets} remainder ${n%set}`],['Find the total discount.',`${sets} × $${d} = $${off}`],['Take the discount from the group price.',`$${full} − $${off} = $${pay}`]],
    slips:[s(full-Math.ceil(n/set)*d,'the left-over visitors were counted as a group','Only complete groups of '+set+' get a discount.'),s(off,'the discount was given','That is the discount. Take it away from the group price.')]});
  }},
 {id:'p3-gap-reverses-money',family:'read:p3-067',from:[58444,12187],title:'Who has more money after one spends and one receives',objective:'Track the difference between two amounts when it changes from one child being ahead to the other, to find a cost or the money received.',skillIds:[MONEY,AS],
  make:m=>{
   const v=m.variant(3),{g:G,b:B}=duo(m),item=m.r.pick(['phone','bicycle','game','jacket','watch']);
   const clue='Think of the gap between the two children. It changes by what is spent and by what is received.';
   const co=(c:number)=>P(c).replace(/^\$(\d+)$/,'$$$1');
   if(v===2){
    const g=5*m.r.int(200,1200),h=5*m.r.int(60,900),x=g+h;
    return m.ask({ask:`How much did the ${item} cost?`,answer:x/100,unit:'dollars',context:[`At first, ${G} had ${co(g)} more than ${B}.`,`After ${G} bought a ${item}, ${G} had ${co(h)} less than ${B}.`],clue:'First ' + G + ' was ahead. Then ' + B + ' was ahead. The gap was closed and then reversed.',start:`${G} was ahead by ${co(g)}. Then ${G} was behind by ${co(h)}.`,
     steps:[[`The ${item} first closed the gap of ${co(g)}.`,`${co(g)}`],[`Then it made ${G} fall behind by ${co(h)}.`,`${co(h)}`],['Add to find the cost.',`${co(g)} + ${co(h)} = ${co(x)}`]],
     slips:[s((g>h?g-h:h-g)/100,'the amounts were subtracted','The money spent first closed the gap, then went further. Add the two amounts.')]});
   }
   const [g,x,y,h]=m.until(()=>{const g=5*m.r.int(200,1200),x=5*m.r.int(300,1500),y=5*m.r.int(200,1200);return [g,x,y,x+y-g];},([,,,h])=>h>=300&&h<=5000);
   if(v===0)return m.ask({ask:`How much money did ${B} receive?`,answer:y/100,unit:'dollars',context:[`At first, ${G} had ${co(g)} more than ${B}.`,`${G} spent ${co(x)} on a ${item}.`,`${B} received some money from a relative. Then ${B} had ${co(h)} more than ${G}.`],clue,start:`${G} was ahead by ${co(g)}. Then ${B} was ahead by ${co(h)}. How far did the gap change in all?`,
    steps:[[`Find how much the gap changed in all. ${G} was ahead, then ${B} was ahead.`,`${co(g)} + ${co(h)} = ${co(g+h)}`],[`${G}\u2019s spending made up part of the change.`,`${co(g+h)} − ${co(x)} = ${co(y)}`]],
    slips:[s(Math.abs(g-h)/100,'the gaps were subtracted','The gap went from one child being ahead to the other. Add the two gaps.'),s((g+h)/100,`${G}'s spending was not used`,`The total change in the gap is made of what ${G} spent and what ${B} received.`)]});
   return m.ask({ask:`How much did the ${item} cost?`,answer:x/100,unit:'dollars',context:[`At first, ${G} had ${co(g)} more than ${B}.`,`${G} bought a ${item}. ${B} received ${co(y)} from a relative.`,`Then ${B} had ${co(h)} more than ${G}.`],clue,start:`${G} was ahead by ${co(g)}. Then ${B} was ahead by ${co(h)}. How far did the gap change in all?`,
    steps:[[`Find how much the gap changed in all. ${G} was ahead, then ${B} was ahead.`,`${co(g)} + ${co(h)} = ${co(g+h)}`],[`${B}\u2019s money made up part of the change.`,`${co(g+h)} − ${co(y)} = ${co(x)}`]],
    slips:[s(Math.abs(g-h)/100,'the gaps were subtracted','The gap went from one child being ahead to the other. Add the two gaps.'),s((g+h)/100,`${B}'s money was not used`,`The total change in the gap is made of what ${G} spent and what ${B} received.`)]});
  }},
 {id:'p3-counts-in-multiple-total',family:'read:p3-068',from:[113376,110190],title:'Notes or coins in a fixed multiple, from a total value',objective:'Group each smaller set with its matching larger set, find the value of one group, and divide the total by it.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(3),who=m.r.pick([...GIRLS]),times=m.r.pick([2,3,4]),mult=times===2?'twice':`${times} times`;
   const clue='Put 1 of the less common kind with its matching notes or coins. Find the value of one such group.';
   if(v<2){
    const [A,B]=m.r.pick([[2,5],[5,10],[2,10],[5,50],[10,50]]),n=m.r.int(5,30),group=times*A+B,total=group*n;
    const steps:[string,string][]=[[`Make groups. Each group has 1 $${B} note and ${times} $${A} notes. Find the value of one group.`,`$${B} + ${times} × $${A} = $${group}`],['Find the number of groups. This is also the number of $'+B+' notes.',`$${total} ÷ $${group} = ${n}`]];
    if(v===0)return m.ask({ask:`What is the total value of her $${A} notes?`,answer:times*n*A,unit:'dollars',context:[`${who} has $${total} in $${A} notes and $${B} notes.`,`She has ${mult} as many $${A} notes as $${B} notes.`],clue,start:`Find the value of 1 group: 1 $${B} note and ${times} $${A} notes.`,
     steps:[...steps,[`Find the number of $${A} notes.`,`${times} × ${n} = ${times*n}`],[`Find their value.`,`${times*n} × $${A} = $${times*n*A}`]],
     slips:[s(n*B,`the value of the $${B} notes was given`,`That is the value of the $${B} notes. The question asks about the $${A} notes.`),s(times*n,'the number of notes was given','The question asks for the total value, not how many notes.')]});
    return m.pair({ask:`(a) How many $${A} notes does she have? (b) How many $${B} notes does she have?`,context:[`${who} has $${total} in $${A} notes and $${B} notes.`,`She has ${mult} as many $${A} notes as $${B} notes.`],clue,start:`Find the value of 1 group: 1 $${B} note and ${times} $${A} notes.`,
     steps:[...steps,[`(a) Find the number of $${A} notes.`,`${times} × ${n} = ${times*n}`],[`(b) The number of $${B} notes is the number of groups.`,`${n}`]]},[times*n,n],[`(a) $${A} notes`,`(b) $${B} notes`]);
   }
   const [A,B]=m.r.pick([[10,50],[20,50],[5,20],[10,20]]),n=m.r.int(4,25),group=times*A+B,total=group*n;
   return m.pair({ask:`(a) How many ${A}¢ coins are there? (b) How many ${B}¢ coins are there?`,context:[`${who} has $${(total/100).toFixed(2)} in ${A}¢ coins and ${B}¢ coins.`,`She has ${mult} as many ${A}¢ coins as ${B}¢ coins.`],clue,start:`Find the value of 1 group: 1 ${B}¢ coin and ${times} ${A}¢ coins.`,
    steps:[[`Make groups. Each group has 1 ${B}¢ coin and ${times} ${A}¢ coins. Find the value of one group.`,`${B}¢ + ${times} × ${A}¢ = ${group}¢`],['Change the total to cents.',`$${(total/100).toFixed(2)} = ${total}¢`],['Find the number of groups. This is also the number of '+B+'¢ coins.',`${total} ÷ ${group} = ${n}`],[`(a) Find the number of ${A}¢ coins.`,`${times} × ${n} = ${times*n}`],[`(b) The number of ${B}¢ coins is the number of groups.`,`${n}`]]},[times*n,n],[`(a) ${A}¢ coins`,`(b) ${B}¢ coins`]);
  }},
 {id:'p3-three-notes-count-total',family:'read:p3-103',from:[114563],title:'Three kinds of notes from a count and a total',objective:'Use the total value and the number of notes, and the fact that all three kinds are used, to find how many notes of one kind there are.',skillIds:[MONEY,AS,MUL],
  make:m=>{
   const v=m.variant(3),[D1,D2,D3]=m.r.pick([[10,5,2],[20,5,2],[50,10,2]]),who=m.r.pick([...GIRLS,...BOYS]);
   const sols=(N:number,T:number)=>{const out:number[][]=[];for(let a=1;a<N;a++)for(let b=1;a+b<N;b++){const c=N-a-b;if(a*D1+b*D2+c*D3===T)out.push([a,b,c]);}return out;};
   const [a,b,c]=m.until(()=>[m.r.int(1,6),m.r.int(1,7),m.r.int(2,9)],([a,b,c])=>{const N=a+b+c,T=a*D1+b*D2+c*D3;return N>=7&&sols(N,T).length===1&&T<=200;}),N=a+b+c,T=a*D1+b*D2+c*D3;
   const ask=v===0?D3:v===1?D2:D1,ans=v===0?c:v===1?b:a;
   // candidates for the number of $D3 notes: what is left must be a multiple of 5
   const cands:number[]=[];for(let k=1;k<N-1;k++)if((T-D3*k)>0&&(T-D3*k)%D2===0)cands.push(k);
   const tries=cands.map(k=>{const R=N-k,V=T-D3*k,extra=V-D2*R,per=D1-D2,ok=extra>0&&extra%per===0&&extra/per<R-0&&extra/per>=1&&R-extra/per>=1;return {k,R,V,extra,per,ok,a:extra/per};});
   const good=tries.find(t=>t.ok)!;
   const steps:[string,string][]=[[`The $${D1} and $${D2} notes together always make a multiple of $${D2}. So the $${D3} notes must leave a multiple of $${D2} when taken from $${T}. Try these numbers of $${D3} notes: ${list(cands.map(String))}.`,cands.map(k=>`${k} × $${D3} = $${k*D3}; $${T} − $${k*D3} = $${T-k*D3}`).join('; ')],
    [`Check each. The other ${'notes'} must be $${D1} and $${D2} notes, at least 1 of each. ${good.k} $${D3} notes leave ${good.R} notes worth $${good.V}.`,`If all ${good.R} were $${D2}: ${good.R} × $${D2} = $${D2*good.R}`],
    [`The extra money comes from changing $${D2} notes to $${D1} notes. Each change adds $${D1-D2}.`,`$${good.V} − $${D2*good.R} = $${good.extra}; $${good.extra} ÷ $${D1-D2} = ${good.a}`],
    [`So there are ${good.a} $${D1} notes and ${good.R-good.a} $${D2} notes, and ${good.k} $${D3} notes. Check.`,`${good.a} × $${D1} + ${good.R-good.a} × $${D2} + ${good.k} × $${D3} = $${T}`]];
   const others=[a,b,c].filter(x=>x!==ans);
   return m.ask({ask:`How many $${ask} notes did ${who} use?`,answer:ans,context:[`${who} paid a bill of $${T} using $${D1}, $${D2} and $${D3} notes.`,`${who} used ${N} notes altogether, and used some of each kind.`],clue:'Try numbers of the smallest note. The rest of the money must be made by the other two kinds, so check that it can be.',start:'The two larger kinds of note always make a multiple of the value of the middle kind. What does that tell you about the money left after the smallest notes?',steps,
    slips:[s(N,'the number of notes was given','That is all the notes. The question asks about one kind.'),...others.slice(0,2).map(o=>s(o,'the wrong kind of note was found','Check which kind of note the question asks about.'))]});
  }},
 {id:'p3-equal-cost-two-items-together',family:'read:p3-104',from:[106737],title:'Prices from an equal-cost statement and a combined price',objective:'Give each item a number of price units from the equal-cost statement, find the value of one unit from the combined price, and scale to the quantity asked.',skillIds:[MUL,DIV,MONEY],
  make:m=>{
   const v=m.variant(3),[A,B]=m.r.shuffle([['pen','pens'],['marker','markers'],['sharpener','sharpeners'],['ruler','rulers'],['notebook','notebooks'],['sticker book','sticker books'],['paintbrush','paintbrushes'],['file','files']]).slice(0,2);
   const [x,y]=m.until(()=>[m.r.int(2,6),m.r.int(2,6)],([x,y])=>x!==y&&gcd(x,y)===1),u=5*m.r.int(2,10),total=(x+y)*u,pA=y*u,pB=x*u;
   const clue='When some of one item cost as much as some of the other, think of units: each item is worth as many units as the other item\u2019s count.';
   const base=[`A ${A[0]} and a ${B[0]} cost ${P(total)} together.`,`${x} ${A[1]} cost as much as ${y} ${B[1]}.`];
   const unitStep:[string,string][]=[[`${x} ${A[1]} cost the same as ${y} ${B[1]}. So 1 ${A[0]} is ${y} units and 1 ${B[0]} is ${x} units.`,`${A[0]}: ${y} units; ${B[0]}: ${x} units`],['Find the units in one of each.',`${y} + ${x} = ${x+y} units`],['Find the cost of 1 unit.',`${P(total)} ÷ ${x+y} = ${P(u)}`]];
   const start=`Think of each item\u2019s price as a number of units. How many units do one ${A[0]} and one ${B[0]} make together?`;
   const dear=pA>pB?A:B,cheap=pA>pB?B:A;
   if(v===2)return m.ask({ask:`How much more does 1 ${dear[0]} cost than 1 ${cheap[0]}?`,answer:Math.abs(pA-pB)/100,unit:'dollars',context:base,clue,start,steps:[...unitStep,['Find the difference in units.',`${Math.max(x,y)} − ${Math.min(x,y)} = ${Math.abs(y-x)} unit${Math.abs(y-x)===1?'':'s'}`],['Find its cost.',`${Math.abs(y-x)} × ${P(u)} = ${P(Math.abs(pA-pB))}`]].map(t=>t as [string,string]),
    slips:[s(Math.max(pA,pB)/100,`the price of 1 ${dear[0]} was given`,'The question asks how much more one costs than the other. Subtract.')]});
   const n=m.r.int(2,6),it=v===0?B:A,pr=v===0?pB:pA,k=v===0?x:y;
   return m.ask({ask:`What is the cost of ${n} ${it[1]}?`,answer:n*pr/100,unit:'dollars',context:base,clue,start,steps:[...unitStep,[`1 ${it[0]} is ${k} units. Find its cost.`,`${k} × ${P(u)} = ${P(pr)}`],[`Find the cost of ${n} ${it[1]}.`,`${n} × ${P(pr)} = ${P(n*pr)}`]],
    slips:[s(pr/100,`the cost of 1 ${it[0]} was given`,`That is the cost of 1 ${it[0]}. The question asks for ${n}.`),s(n*(v===0?pA:pB)/100,`the other item was used`,`Check which item the question asks about. 1 ${it[0]} is ${k} units.`)]});
  }},
 {id:'p3-exchange-coins-rise',family:'read:p3-105',from:[73176],title:'Coins exchanged for smaller coins, from the rise in coin count',objective:'Find how many coins were added by the exchange, and divide by the extra coins each exchange adds.',skillIds:[MONEY,AS,DIV],
  make:m=>{
   const v=m.variant(3),[big,small]=m.r.pick([[20,10],[50,10],[10,5],[20,5]]),r=big/small,{g:G,b:B}=duo(m);
   const e=m.r.int(2,9),c1=m.r.int(8,16),c2=m.r.int(8,16),before=c1+c2,after=before+e*(r-1);
   const base=[`${G} has ${c1} coins and ${B} has ${c2} coins.`,`All their coins are ${big}¢ coins or ${small}¢ coins.`,`All the ${big}¢ coins are exchanged for ${small}¢ coins. They then have ${after} coins altogether.`];
   const clue='Each exchange swaps one big coin for several small coins, so the number of coins goes up by the same amount each time.';
   const steps:[string,string][]=[['Find how many more coins there are after the exchange.',`${after} − ${before} = ${after-before}`],[`1 ${big}¢ coin becomes ${r} coins, so each exchange adds this many coins.`,`${r} − 1 = ${r-1}`],[`Divide to find how many ${big}¢ coins there were.`,`${after-before} ÷ ${r-1} = ${e}`]];
   if(v<2)return m.ask({ask:`How many ${big}¢ coins did they have at first?`,answer:e,context:base,clue,start:'Find how many coins they had before the exchange, and how many more they have now.',steps,
    slips:[s(after-before,'the rise in coins was given',`That is how many coins were added. Each exchange adds ${r-1}.`),s(after-before+0===0?0:(after-before)/r,'the rise was divided by the wrong number',`Each ${big}¢ coin becomes ${r} coins, but it was 1 coin before. So each exchange adds ${r-1}.`)]});
   return m.ask({ask:`What is the total value of the ${big}¢ coins at first?`,answer:e*big/100,unit:'dollars',context:base,clue,start:'Find how many coins they had before the exchange, and how many more they have now.',steps:[...steps,['Find their value.',`${e} × ${big}¢ = ${e*big}¢ = $${(e*big/100).toFixed(2)}`]],
    slips:[s(e,'the number of coins was given','The question asks for the value of the coins in dollars.'),s(e*big,'the value was left in cents','Change the cents to dollars.')]});
  }},
 {id:'p3-possible-amount-between-totals',family:'read:p3-106',from:[67745],title:'A possible amount between what can and cannot be bought',objective:'Price the items that can be bought and the items that cannot, then choose the amount that lies between the two totals.',skillIds:[MONEY,AS],
  make:m=>{
   const v=m.variant(2),who=m.r.pick([...GIRLS,...BOYS]),names=m.r.shuffle(['teddy bear','toy gun','backpack','kite','drum','robot','puzzle','ball','doll','skateboard']).slice(0,4);
   const [pa,pb,pc,pd]=m.until(()=>[m.r.int(8,40),m.r.int(8,40),m.r.int(10,70),m.r.int(10,70)],([a,b,c,d])=>v===0?a+b+14<=c+d&&c+d<=130:a+b+12<=c&&c<=120&&c>b&&c>a);
   const lo=pa+pb,hi=v===0?pc+pd:pc,ins=m.r.int(lo,hi-1),below=lo-m.r.int(2,Math.min(12,lo-1)),eq=hi,above=hi+m.r.int(3,20);
   const rows=v===0?names.map((n,i)=>[n,`$${[pa,pb,pc,pd][i]}`]):names.slice(0,3).map((n,i)=>[n,`$${[pa,pb,pc][i]}`]);
   const ctx=v===0?[`${who} has some money.`,`It is enough to buy the ${names[0]} and the ${names[1]}.`,`It is not enough to buy the ${names[2]} and the ${names[3]}.`]:[`${who} has some money.`,`It is enough to buy the ${names[0]} and the ${names[1]}.`,`It is not enough to buy the ${names[2]}.`];
   const wrongs=[`$${below}`,`$${eq}`,`$${above}`];
   return m.choose({ask:`Which of these could be the amount of money ${who} has?`,answer:`$${ins}`,picture:table('Prices of the toys',['Toy','Price'],rows),context:ctx,clue:'Find the cost of the toys that can be bought and the cost of the toys that cannot. The money is at least the first cost and less than the second.',start:`Add the prices of the ${names[0]} and the ${names[1]}.`,
    steps:[[`Find the cost of the ${names[0]} and the ${names[1]}. The money is at least this much.`,`$${pa} + $${pb} = $${lo}`],[v===0?`Find the cost of the ${names[2]} and the ${names[3]}. The money is less than this.`:`The money is less than the price of the ${names[2]}.`,v===0?`$${pc} + $${pd} = $${hi}`:`$${hi}`],['Choose the amount between them.',`$${lo} or more, but less than $${hi}: $${ins}`]],
    slips:[s(`$${below}`,'the amount is too small',`${who} can buy the first toys, so the amount is not less than $${lo}.`),s(`$${eq}`,'the amount is enough for the toys that cannot be bought','The money is less than this amount, so it must be below it.'),s(`$${above}`,'the amount is too big','The money is not enough for the toys priced $'+hi+', so it must be less than that.')]},wrongs);
  }},
];
export default define(3,PATTERNS);
