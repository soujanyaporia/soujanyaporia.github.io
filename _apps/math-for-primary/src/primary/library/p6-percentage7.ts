import {define,type Pattern} from './define';
import {table} from './figure';
import {NAMES,gcd,num,plain,two,type Slip} from '../core/kit';

/** Dollars from a whole number of cents: $12, $3.50. */
const fc=(c:number)=>'$'+(c%100?(c/100).toFixed(2):num(c/100));
const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const P=(id:string,family:string,from:number[],title:string,objective:string,skillIds:string[],make:Pattern['make']):Pattern=>({id:'p6-pct7-'+id,family,from,title,objective,skillIds,make});
/** A time in minutes after midnight: 9 a.m., 12 noon, 1.30 p.m. */
const clock=(t:number)=>{const h=Math.floor(t/60),mm=t%60,h12=((h+11)%12)+1;return mm===0&&h===12?'12 noon':`${h12}${mm?'.'+String(mm).padStart(2,'0'):''} ${h<12?'a.m.':'p.m.'}`;};

const PATTERNS:Pattern[]=[
 P('same-savings','read:p6-079',[88601,88628],'The same savings from a new salary','Keep the amount saved the same when a salary changes, and find the new salary and the new percentage saved.',['P6.S.PCT.01','P6.S.PCT.02'],m=>{
  const up=m.variant(2),z=m.until(()=>{const q=m.r.pick([10,20,25,40,50]),f=up?100+q:100-q,p=m.r.int(8,48),S=m.r.int(20,90)*100;return {q,f,p,S,np:p*100/f,T:S*f/100,A:S*p/100};},w=>Number.isInteger(w.np)&&w.np<=60&&w.p!==w.np);
  const {q,f,p,np,T,A,S}=z,who=m.r.pick(['Mrs Tan','Mr Lim','Mrs Kumar','Mr Ali','Madam Ong']),her=who.startsWith('Mr ')?'his':'her',she=who.startsWith('Mr ')?'he':'she';
  return m.pair({ask:`(a) What was ${her} salary in February? (b) What percentage of ${her} February salary did ${she} save?`,
   context:[`${who} saved ${p}% of ${her} salary in January.`,`In February, ${her} salary was ${up?'increased':'reduced'} by ${q}%, but ${she} saved the same amount of money as in January. ${she==='he'?'He':'She'} saved $${num(A)} in February.`],
   clue:'The amount saved did not change, so it tells you the January salary.',start:`In January, ${p}% of the salary was $${num(A)}. Find 1% first.`,
   steps:[['Find 1% of the January salary.',`$${num(A)} ÷ ${p} = $${num(A/p)}`],['Find the January salary.',`100 × $${num(A/p)} = $${num(S)}`],[`(a) The February salary is ${f}% of the January salary.`,`${f}% of $${num(S)} = $${num(T)}`],['(b) Compare the savings with the February salary.',`${num(A)} ÷ ${num(T)} × 100% = ${np}%`]]},[T,np],['(a) February salary ($)','(b) Percentage saved (%)']);
 }),

 P('price-range','read:p6-120',[15079],'Which stall fits the money?','Use a table of lowest and highest prices to decide where an amount of money could have been spent.',['P4.S.DEC.02','P4.S.DEC.05'],m=>{
  const v=m.variant(2),L=['A','B','C','D'],[who]=two(m.r);
  const z=m.until(()=>{const lo=L.map(()=>m.r.int(30,80)*10),hi=lo.map(x=>x+m.r.int(15,60)*10);
    if(!v){const B=m.r.int(7,13)*100,pairs:[number,number][]=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push([i,j]);const fit=pairs.filter(([i,j])=>lo[i]+lo[j]<=B);return {lo,hi,B,ok:fit.length===1&&new Set(lo).size===4,pick:fit[0],spent:0};}
    const spent=m.r.int(50,130)*10,fit=[0,1,2,3].filter(i=>lo[i]<=spent&&spent<=hi[i]);return {lo,hi,B:spent<=900?1000:2000,ok:fit.length===1,pick:[fit[0],fit[0]] as [number,number],spent};},w=>w.ok);
  const picture=table('Prices of rice sets at four stalls',['Stall','Lowest price ($)','Highest price ($)'],L.map((s,i)=>[s,(z.lo[i]/100).toFixed(2),(z.hi[i]/100).toFixed(2)]));
  const context=['The table shows the prices of the rice sets sold at four stalls. Each stall has sets at many prices from its lowest price to its highest price.'];
  if(!v){const [i,j]=z.pick,name=(a:number,b:number)=>`Stalls ${L[a]} and ${L[b]}`,others:string[]=[];for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)if(a!==i||b!==j)others.push(name(a,b));
   const order=z.lo.map((x,k)=>[x,k]).sort((a,b)=>a[0]-b[0]);
   return m.choose({ask:`${who} wants to buy one rice set from each of two different stalls. ${who} has $${(z.B/100).toFixed(2)}. Which two stalls can these be?`,answer:name(i,j),context,picture,
    clue:'To spend as little as possible, buy the cheapest set at each stall.',start:'Add the two smallest lowest prices and compare the sum with the money.',
    steps:[['Add the two smallest lowest prices.',`${fc(order[0][0])} + ${fc(order[1][0])} = ${fc(order[0][0]+order[1][0])}, which is not more than ${fc(z.B)}`],['Check the next cheapest pair.',`${fc(order[0][0])} + ${fc(order[2][0])} = ${fc(order[0][0]+order[2][0])}, which is more than ${fc(z.B)}`],['Only one pair works.',name(i,j)]]},m.r.shuffle(others).slice(0,3));}
  const i=z.pick[0],left=z.B-z.spent;
  return m.choose({ask:`${who} had $${(z.B/100).toFixed(2)}. ${who} bought one rice set from one of the stalls and had $${(left/100).toFixed(2)} left. Which stall was it?`,answer:`Stall ${L[i]}`,context,picture,
   clue:'First find the price paid. Then see which stall has that price between its lowest and highest prices.',start:`Take $${(left/100).toFixed(2)} from $${(z.B/100).toFixed(2)}.`,
   steps:[['Find the price paid.',`${fc(z.B)} − ${fc(left)} = ${fc(z.spent)}`],['Find the stall whose price range holds this amount.',`Stall ${L[i]}: ${fc(z.lo[i])} to ${fc(z.hi[i])}`]]},L.filter((_,k)=>k!==i).map(s=>`Stall ${s}`));
 }),

 P('hire-free-time','read:p6-121',[102799],'Free time with every hour paid','Work out how many hours must be paid for when extra time is given free, then add the charges.',['P5.S.RATE.02','P3.S.TIME.02'],m=>{
  const v=m.variant(2),free=v?60:30,paidBlock=v?2:1,block=paidBlock*60+free;
  const blocks=v?m.r.int(1,2):m.r.int(2,4),paid=blocks*paidBlock,dur=blocks*block,start=m.r.int(8,10)*60,[who]=two(m.r);
  const rates=[m.r.int(3,6),m.r.int(7,9),m.r.int(10,14)],n=m.until(()=>[m.r.int(0,2),m.r.int(0,2),m.r.int(0,2)],x=>x.filter(Boolean).length>=2);
  const sizes=['small','medium','big'],hired=n.map((c,i)=>c?`${c} ${sizes[i]} ${c===1?'bicycle':'bicycles'}`:'').filter(Boolean),list=hired.length===2?hired.join(' and '):`${hired[0]}, ${hired[1]} and ${hired[2]}`;
  const hour=n.reduce((t,c,i)=>t+c*rates[i],0),total=hour*paid,deal=v?'For every 2 hours paid, you get 1 more hour free.':'For every 1 hour paid, you get half an hour more free.';
  return m.ask({ask:`How much did ${who} pay altogether?`,answer:total,unit:'dollars',
   context:[`A shop hires out bicycles. You pay for whole hours. ${deal}`,`${who} hired ${list} from ${clock(start)} to ${clock(start+dur)}.`],
   picture:table('Charge for each hour paid',['Bicycle','Charge per hour'],sizes.map((s,i)=>[s[0].toUpperCase()+s.slice(1),`$${rates[i]}`])),
   clue:'Some of the time is free. Group the time into paid hours together with the free time they bring.',start:`Find how long ${who} had the bicycles, then how many groups of ${block%60?(block/60).toFixed(1):block/60} hours that is.`,
   steps:[['Find the length of the hire.',`${clock(start)} to ${clock(start+dur)} = ${plain(dur/60)} hours`],[`Each group is ${paidBlock} paid and ${v?'1':'half'} free ${v?'hour':'an hour'}.`,`${plain(dur/60)} ÷ ${plain(block/60)} = ${blocks}`],['Find the hours paid for.',`${blocks} × ${paidBlock} = ${paid} hours`],['Find the charge for all the bicycles for one hour.',n.map((c,i)=>c?`${c} × $${rates[i]}`:'').filter(Boolean).join(' + ')+` = $${hour}`],['Multiply by the hours paid.',`$${hour} × ${paid} = $${total}`]],
   slips:[sl(hour*dur/60,'the free time was paid for','Some of the time is free. Find the number of hours that are paid for.'),sl(hour,'only one hour was charged',`That is the charge for one hour. ${who} paid for ${paid} hours.`)]});
 }),

 P('boxes','read:p6-122',[25182],'Items sold only in boxes','Use whole boxes to find the numbers that fit an amount spent or a difference in numbers.',['P4.S.FACT.03','P5.S.RATE.02'],m=>{
  const v=m.variant(2),[who]=two(m.r);
  const z=m.until(()=>{const x=m.r.pick([5,6,8,10]),y=m.r.pick([3,4,6]),pa=m.r.int(3,9)*30,pb=m.r.int(8,20)*40;
    if(!v){const i=m.r.int(3,14),j=m.r.int(1,5),T=i*pa+j*pb,sols:[number,number][]=[];for(let b=1;b*pb<T;b++)if((T-b*pb)%pa===0)sols.push([(T-b*pb)/pa,b]);const tot=sols.map(([a,b])=>a*x+b*y),min=Math.min(...tot);return {x,y,pa,pb,T,sols,tot,min,d:0,lo:0,hi:0,ok:x!==y&&pa!==pb&&sols.length>=2&&sols.length<=5&&new Set(tot).size===tot.length&&T<=6000};}
    const i=m.r.int(1,8),j=m.r.int(3,14),d=j*y-i*x,total=j*y+i*x,lo=Math.floor((total-1)/10)*10,hi=lo+m.r.pick([20,30]),sols:[number,number][]=[];
    for(let a=1;a<60;a++)for(let b=1;b<60;b++)if(b*y-a*x===d&&a*x+b*y>lo&&a*x+b*y<hi)sols.push([a,b]);
    return {x,y,pa,pb,T:0,sols,tot:[total],min:total,d,lo,hi,ok:x!==y&&d>=6&&sols.length===1};},w=>w.ok);
  const {x,y,pa,pb,T,sols,d,lo,hi,min}=z,shop=`At a shop, pens are sold only in boxes. A box of ${x} blue pens costs ${fc(pa)} and a box of ${y} gel pens costs ${fc(pb)}.`;
  if(!v){const best=sols[z.tot.indexOf(min)],tot=sols.map(([a,b])=>`${a} × ${x} + ${b} × ${y} = ${a*x+b*y}`);
   return m.ask({ask:`What is the smallest total number of pens ${who} could have bought?`,answer:min,unit:'pens',context:[shop,`${who} bought both kinds of pens and spent exactly ${fc(T)}.`],
    clue:'Try each possible number of gel pen boxes. The money left must buy whole boxes of blue pens.',start:`Take away ${fc(pb)} for 1 box of gel pens. Can the rest be spent exactly on boxes of blue pens? Then try 2 boxes, and so on.`,
    steps:[['List the boxes that cost exactly this amount.',sols.map(([a,b])=>`${b} gel and ${a} blue`).join('; ')],['Count the pens for each.',tot.join('; ')],['Take the smallest total.',`${best[0]*x} + ${best[1]*y} = ${min}`]],
    slips:[sl(Math.max(...z.tot),'the largest total was given','That way of spending the money gives the most pens. Look for the fewest.'),sl(best[0]+best[1],'the boxes were counted','That is the number of boxes. Count the pens inside them.')]});}
  const [a,b]=sols[0],L=(x*y)/gcd(x,y);
  return m.ask({ask:`How many pens did ${who} buy altogether?`,answer:min,unit:'pens',context:[shop,`${who} bought ${d} more gel pens than blue pens. The total number of pens ${who} bought was more than ${lo} but fewer than ${hi}.`],
   clue:'The number of each kind must be a multiple of its box size. List pairs of multiples with the right difference.',start:`List the multiples of ${x} for blue pens. Add ${d} to each and see which results are multiples of ${y}.`,
   steps:[[`Find a number of blue pens (a multiple of ${x}) so that ${d} more is a multiple of ${y}.`,`${a*x} + ${d} = ${b*y}`],[`Such pairs are ${L} blue pens apart. Check the total.`,`${a*x} + ${b*y} = ${min}`],[`It is the only total more than ${lo} and fewer than ${hi}.`,`${min}`]],
   slips:[sl(b*y,'only the gel pens were counted','That is the number of gel pens. Add the blue pens too.'),sl(a+b,'the boxes were counted','That is the number of boxes. Count the pens inside them.')]});
 }),

 P('coin-trade','read:p6-123',[75695],'Swap half the coins, then shop','Follow two people’s coins through a swap and a purchase, then use the ratios to find the money at first.',['P6.S.RATIO.04','P6.S.RATIO.05'],m=>{
  const z=m.until(()=>{const p=m.r.int(2,3),q=m.r.int(p+1,6),B=m.r.int(3,9),C=m.r.int(5,30),h=(2*B*q+C)/(q-p);return {p,q,B,C,h};},w=>Number.isInteger(w.h)&&w.h>2*w.B&&w.h<=80&&w.h>5);
  const {p,q,B,C,h}=z,[a,b]=two(m.r),k=p*h+C;
  return m.ask({ask:`How much money did ${a} have at first?`,answer:h,unit:'dollars',
   context:[`${a} had only 50-cent coins and ${b} had only one-dollar coins. ${a} gave 50% of the 50-cent coins to ${b}. ${b} gave 50% of the one-dollar coins to ${a}.`,
    `Then ${b} used some 50-cent coins to pay for a book that cost $${B}, and ${a} used some one-dollar coins to pay for a bag that cost $${C}. After that, the ratio of ${a}’s 50-cent coins to one-dollar coins was 1 : ${p}, and the ratio of ${b}’s 50-cent coins to one-dollar coins was 1 : ${q}.`],
   clue:'After the swap, both have the same number of 50-cent coins and the same number of one-dollar coins. Then see how many coins each one spends.',start:`Let ${a}’s 50-cent coins after the swap be 1 unit. A $${B} book uses ${2*B} coins of 50 cents.`,
   steps:[['After the swap each has 1 unit of 50-cent coins.',`${b} then spends ${2*B} of them, leaving 1 unit − ${2*B}`],[`${b}’s one-dollar coins are ${q} times as many as ${b}’s 50-cent coins.`,`${q} units − ${q*2*B}`],[`${a} had the same number of one-dollar coins before buying the bag.`,`${p} units + ${C}`],['The two are equal.',`${q-p} units = ${q*2*B} + ${C} = ${q*2*B+C}`],['Find 1 unit.',`${q*2*B+C} ÷ ${q-p} = ${h}`],[`${a} had 2 units of 50-cent coins at first. Find their value.`,`${2*h} × 50 cents = $${h}`]],
   slips:[sl(2*h,'the number of coins was given','That is the number of 50-cent coins. Find how much they are worth.'),sl(k,'the number of one-dollar coins was used',`That is a number of one-dollar coins. The question asks about ${a}’s money at first.`)]});
 }),

 P('count-ways','read:p6-124',[99669],'Ways to spend an exact amount','List the choices in order to count every way of spending an exact amount.',['P4.S.FACT.03','P4.S.MD.01'],m=>{
  const things=m.r.pick([['top','ball','sticker'],['kite','yo-yo','eraser'],['puzzle','marble set','badge']]),[who]=two(m.r);
  const count=(prices:number[],V:number)=>{const out:number[][]=[];for(let a=0;a*prices[0]<=V;a++)for(let b=0;a*prices[0]+b*prices[1]<=V;b++){const r=V-a*prices[0]-b*prices[1];if(r%prices[2]===0)out.push([a,b,r/prices[2]]);}return out;};
  const z=m.until(()=>{const prices=m.r.pick([[5,3,2],[4,2,1],[5,2,1],[4,3,2],[6,4,2],[5,3,1],[6,3,2],[7,4,2]]),V=m.r.int(9,18);return {prices,V,ways:count(prices,V)};},w=>w.ways.length>=4&&w.ways.length<=12);
  const {prices,V,ways}=z,byBig:number[]=[];for(let a=0;a*prices[0]<=V;a++)byBig.push(ways.filter(w=>w[0]===a).length);
  return m.ask({ask:`In how many different ways can ${who} spend the voucher?`,answer:ways.length,unit:'ways',
   context:[`${who} has ${V===11||V===18?'an':'a'} $${V} voucher and must use exactly $${V}. ${who} may buy more than one of an item, and does not have to buy every item.`],
   picture:table('Items at the booth',['Item','Price'],things.map((t,i)=>[t[0].toUpperCase()+t.slice(1),`$${prices[i]}`])),
   clue:'List the choices in order. Start with the dearest item: buy none of it, then one, then two, and so on.',start:`Buy no ${things[0]} first. Find all the ways to make $${V} with the other two items. Then buy one ${things[0]}.`,
   steps:[...byBig.map((n,a):[string,string]=>[`Buy ${a} ${things[0]}${a===1?'':'s'}. List the ways to make the other $${V-a*prices[0]}, as (number of ${things[1]}s, number of ${things[2]}s).`,n?ways.filter(w=>w[0]===a).map(w=>`(${w[1]}, ${w[2]})`).join(', '):'There is no way.']),['Count the ways in each list and add them up.',`${byBig.join(' + ')} = ${ways.length}`]],
   slips:[sl(ways.filter(w=>w.every(Boolean)).length,'only choices with every item were counted','You do not have to buy every item. Count the ways that leave some items out too.'),sl(ways.length-byBig[0],'the ways without the dearest item were missed',`Also count the ways that have no ${things[0]} at all.`)]});
 }),

 P('daily-pay','read:p6-125',[43749],'Different pay, different number of days','Use the total pay, the difference in pay and the link between the days to find days worked or daily pay.',['P6.S.RATIO.04','P5.S.RATE.02'],m=>{
  const v=m.variant(2),n=m.r.int(2,4),d=m.r.int(4,15),pay=m.r.int(8,30)*5,k=m.r.pick([5,10,15,20]),[a,b]=two(m.r);
  const M=pay*d,D=(pay+k)*n*d,T=M+D,G=D-M;
  return m.ask({ask:v?`How much was ${b} paid for each day?`:`How many days did ${a} work?`,answer:v?pay:n*d,unit:v?'dollars':'days',
   context:[`${a} was paid $${k} more than ${b} for each day of work. ${a} worked ${n} times as many days as ${b}.`,`Altogether, they were paid $${num(T)}. ${a} was paid $${num(G)} more than ${b}.`],
   clue:'Find how much each person earned first. Then think about what each would earn at the lower daily pay.',start:`The total is $${num(T)} and the difference is $${num(G)}. Find ${b}’s pay.`,
   steps:[[`Find ${b}’s total pay.`,`(${num(T)} − ${num(G)}) ÷ 2 = ${num(M)}`],[`Find ${a}’s total pay.`,`${num(M)} + ${num(G)} = ${num(D)}`],[`At ${b}’s daily pay, ${n} times as many days would earn ${n} times as much.`,`${n} × ${num(M)} = ${num(n*M)}`],[`${a} earned more than this because of the extra $${k} each day. Find ${a}’s days.`,`(${num(D)} − ${num(n*M)}) ÷ ${k} = ${n*d}`],...(v?[[`Find ${b}’s days and daily pay.`,`${n*d} ÷ ${n} = ${d}, then ${num(M)} ÷ ${d} = ${pay}`] as [string,string]]:[])],
   slips:v?[sl(pay+k,'the other person’s daily pay was given',`That is what ${a} was paid each day. ${b} was paid $${k} less.`)]:[sl(d,'the other person’s days were given',`That is the number of days ${b} worked. ${a} worked ${n} times as many.`)]});
 }),

 P('group-discount','read:p6-126',[33540],'The same money buys more','Find the price of one item, then use the extra items bought to find the discount for each group.',['P5.S.RATE.02','P5.S.PCT.04'],m=>{
  const z=m.until(()=>{const c=m.r.int(12,30),e=m.r.int(2,8),g=m.r.pick([3,4,5,6]),u=m.r.int(8,45),groups=Math.floor((c+e)/g);return {c,e,g,u,groups,off:u*e/groups};},w=>Number.isInteger(w.off)&&w.off<w.g*w.u&&w.groups>=3);
  const {c,e,g,u,groups,off}=z,item=m.r.pick(['chairs','lamps','shirts','stools']),[a,b]=two(m.r),P0=c*u,full=(c+e)*u;
  return m.pair({ask:`(a) How much would ${b} have paid for the ${item} without the card? (b) How much was the discount for every ${g} ${item} bought?`,
   context:[`${a} paid $${num(P0)} for ${c} ${item} at the usual price.`,`${b} paid the same amount but got ${e} more ${item} than ${a}. ${b} had a card that gave a fixed discount for every ${g} ${item} bought.`],
   clue:'The price of one item comes from the first purchase. The extra items tell you how much money the card saved.',start:`Divide $${num(P0)} by ${c} to find the usual price of one.`,
   steps:[['Find the usual price of one.',`$${num(P0)} ÷ ${c} = $${u}`],['(a) Price all the items at the usual price.',`(${c} + ${e}) × $${u} = $${num(full)}`],['Find the total saving.',`$${num(full)} − $${num(P0)} = $${num(full-P0)}`],[`Find the number of complete groups of ${g}.`,`${c+e} ÷ ${g} = ${groups}${(c+e)%g?` remainder ${(c+e)%g}`:''}`],['(b) Share the saving among the groups.',`$${num(full-P0)} ÷ ${groups} = $${num(off)}`]]},[full,off],['(a) Price without the card ($)','(b) Discount for each group ($)']);
 }),

 P('swap-one','read:p6-127',[66875],'Swap one item each','Keep the total cost the same, use the new ratio to share it, and find the price of one item.',['P6.S.RATIO.03','P6.S.RATIO.05'],m=>{
  const v=m.variant(2),z=m.until(()=>{const n=m.r.int(5,12),f=m.r.int(2,15),k=m.r.int(2,15),A=(n-1)*f+k,B=f+(n-1)*k,g=gcd(A,B);return {n,f,k,A,B,a:A/g,b:B/g,s:f+k};},w=>w.f!==w.k&&w.a+w.b<=40&&Number.isInteger(w.n*w.s/(w.a+w.b)));
  const {n,f,k,A,a,b,s}=z,[x,y]=two(m.r),T=n*s,unit=T/(a+b);
  return m.ask({ask:`What was the cost of one ${v?'file':'key ring'}?`,answer:v?f:k,unit:'dollars',
   context:[`${x} bought ${n} identical files and ${y} bought ${n} identical key rings. Altogether, the files and key rings cost $${num(T)}.`,`Then ${x} gave ${y} one file in exchange for one key ring. After that, the ratio of the total cost of ${x}’s things to the total cost of ${y}’s things was ${a} : ${b}.`],
   clue:'The swap does not change the total cost of everything. Share the total in the new ratio.',start:`Find the cost of one file and one key ring together: ${n} of each cost $${num(T)}.`,
   steps:[['Find the cost of 1 file and 1 key ring.',`$${num(T)} ÷ ${n} = $${s}`],[`Find ${x}’s total after the swap.`,`$${num(T)} ÷ (${a} + ${b}) × ${a} = $${num(unit*a)}`],[`${x} now has ${n-1} files and 1 key ring, which is ${n-2} files and 1 pair.`,`$${num(A)} − $${s} = $${num(A-s)}`],['Find the cost of one file.',`$${num(A-s)} ÷ ${n-2} = $${f}`],...(v?[]:[['Find the cost of one key ring.',`$${s} − $${f} = $${k}`] as [string,string]])],
   slips:[sl(v?k:f,'the other item’s price was given',v?'That is the cost of one key ring. The question asks about a file.':'That is the cost of one file. The question asks about a key ring.'),sl(s,'the cost of the pair was given','That is one file and one key ring together. Separate them.')]});
 }),

 P('give-to-two','read:p6-148',[30668],'One gives to two others','Use ratio units and percentages to track what one child gives away and what each of the others receives.',['P6.S.PCT.02','P6.S.RATIO.04'],m=>{
  const z=m.until(()=>{const a=m.r.int(2,8),b=m.r.int(2,8),c=m.r.int(3,9),p=m.r.pick([10,20,25,30,40,50,60,75]),q=m.r.pick([10,20,25,30,40,50,60,75,80]);const given=c*p,gn=b*q,gj=given-gn;return {a,b,c,p,q,given,gn,gj,r:gj/a};},w=>w.gj>0&&Number.isInteger(w.r)&&w.r<100&&w.r!==w.q&&w.a!==w.b&&gcd(gcd(w.a,w.b),w.c)===1);
  const {a,b,c,p,q,given,gn,gj,r}=z,[x,y,w]=m.r.shuffle([...NAMES]).slice(0,3),things=m.r.pick(['stickers','marbles','cards','stamps']);
  return m.ask({ask:`By what percentage did ${x}’s number of ${things} increase?`,answer:r,unit:'%',
   context:[`${x}, ${y} and ${w} had ${things} in the ratio ${a} : ${b} : ${c}.`,`${w} gave away ${p}% of the ${things} that ${w} had, all to ${x} and ${y}. ${y}’s number of ${things} then increased by ${q}%.`],
   clue:'Let each ratio part be 100 small parts, so that percentages give whole numbers.',start:`Write the amounts as ${a*100}, ${b*100} and ${c*100} parts.`,
   steps:[['Write the starting amounts in parts.',`${x}: ${a*100}, ${y}: ${b*100}, ${w}: ${c*100}`],[`Find what ${w} gave away.`,`${p}% of ${c*100} = ${given} parts`],[`Find what ${y} received.`,`${q}% of ${b*100} = ${gn} parts`],[`${x} received the rest.`,`${given} − ${gn} = ${gj} parts`],[`Compare with what ${x} had at first.`,`${gj} ÷ ${a*100} × 100% = ${r}%`]],
   slips:[sl(p-q,'the two percentages were subtracted','These percentages are of different amounts. Work with the number of parts.'),sl(Math.round(gj*100/(c*100)),'compared with the giver’s number',`Compare the gain with what ${x} had at first.`)]});
 }),

 P('profit-cost','read:p6-149',[60990],'Find the cost price from the total profit','Work out the money from each part of the sales and use the total profit to find what one item cost.',['P6.S.PCT.01','P5.S.PCT.04'],m=>{
  const z=m.until(()=>{const N=m.r.pick([40,60,80,100,120,150]),p=m.r.pick([10,20,25,40]),den=m.r.pick([2,3,4,5]),d=m.r.pick([10,12,15,20,25,30]),M=m.r.int(6,30)*20,M2x=M*(100-d)/100,C=Math.round(M2x*m.r.int(55,90)/1000)*10;
    const n1=N*p/100,rest=N-n1,n2=rest/den,n3=rest-n2,M2=M*(100-d)/100,E=n2*M+n3*M2-rest*C;return {N,p,den,d,M,C,n1,rest,n2,n3,M2,E};},w=>Number.isInteger(w.n1)&&Number.isInteger(w.n2)&&Number.isInteger(w.M2)&&w.C<w.M2&&w.E>0);
  const {N,p,den,d,M,C,n1,rest,n2,n3,M2,E}=z,[item,one]=m.r.pick([['bicycles','bicycle'],['fans','fan'],['tablets','tablet'],['watches','watch']]),[who]=two(m.r);
  return m.ask({ask:`How much did ${who} pay for one ${one}?`,answer:C,unit:'dollars',
   context:[`${who} bought ${N} identical ${item}. ${who} sold ${p}% of them at the price paid for them.`,`${who} sold 1/${den} of the remaining ${item} at $${M} each, and the rest at a ${d}% discount on $${M}. In the end, ${who} made a total profit of $${num(E)}.`],
   clue:'Items sold at cost price give no profit and no loss. All the profit comes from the others.',start:`Find how many ${item} were sold at the price paid, then how many were left.`,
   steps:[['Find the number sold at cost. These give no profit.',`${p}% of ${N} = ${n1}`],['Find the number left and split them.',`${N} − ${n1} = ${rest}; ${rest} ÷ ${den} = ${n2}; ${rest} − ${n2} = ${n3}`],['Find the discounted price.',`${100-d}% of $${M} = $${M2}`],[`Find the money collected for the ${rest} ${item}.`,`${n2} × $${M} + ${n3} × $${M2} = $${num(n2*M+n3*M2)}`],['Take away the profit to find their cost.',`$${num(n2*M+n3*M2)} − $${num(E)} = $${num(rest*C)}`],[`Find the cost of one ${one}.`,`$${num(rest*C)} ÷ ${rest} = $${C}`]],
   slips:[sl((n2*M+n3*M2-E)/N,'shared over all the items',`The money and profit used here belong to ${rest} ${item}, not all ${N}.`),sl(E/rest,'the profit on one item was given','That is the profit on each item sold. Find what one cost.')]});
 }),
];
export default define(6,PATTERNS);
