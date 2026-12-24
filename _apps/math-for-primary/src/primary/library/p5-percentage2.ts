import {define,type Pattern} from './define';
import {figure,rect,type FigureItem} from './figure';
import {NAMES,lcm,num,two,type Slip,type Step} from '../core/kit';

/** Primary 5 percentage and money: shading to a percentage, mixed notes, spending rewards, equal spending, commission and comparing money left. */
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const cash=(cents:number)=>`$${(cents/100).toFixed(2)}`;
const sq=(n:number)=>`${n} square${n===1?'':'s'}`;

const shade:Pattern['make']=m=>{
 const remove=m.variant(2)===1;
 const q=m.until(()=>{
  const [cols,rows]=m.r.pick([[5,2],[4,3],[4,4],[5,3],[5,4],[6,4],[5,5]]),n=cols*rows,p=m.r.pick([20,25,40,50,60,70,75,80]),done=m.r.int(2,n-2);
  const want=remove?done*100/p:n*p/100;return {cols,rows,n,p,done,want};
 },x=>Number.isInteger(x.want)&&(remove?x.want<x.n&&x.want>x.done:x.want>x.done));
 const {cols,n,p,done,want}=q,cells=m.r.shuffle(range(n)).slice(0,done);
 const items:FigureItem[]=range(n).map(i=>({k:'poly' as const,p:rect(i%cols,Math.floor(i/cols),1,1),fill:cells.includes(i)?'shade' as const:'paper' as const}));
 const picture=figure(`A figure made of ${n} equal squares. ${done} of them are shaded.`,items),context=['The figure is made of equal squares.'];
 if(!remove)return m.ask({ask:`How many more squares must be shaded so that ${p}% of the figure is shaded?`,answer:want-done,context,picture,
  clue:'Change the percentage into a number of squares out of the whole figure.',start:`Count all the squares. Then find ${p}% of that number.`,
  steps:[[`Find ${p}% of the ${n} squares.`,`${p}/100 × ${n} = ${want}`],['Take away the squares already shaded.',`${want} − ${done} = ${want-done}`]],
  slips:[s(want,'the shaded squares were not taken away','Some squares are shaded already. Find how many more.'),s(p-done,'used the percentage as a number of squares',`${p}% means ${p} out of every 100, not ${p} squares.`)]});
 return m.ask({ask:`How many unshaded squares must be cut off so that ${p}% of the figure that is left is shaded?`,answer:n-want,context,picture,
  clue:`The shaded squares stay. They must become ${p}% of the new figure.`,start:`${p}% of the new figure is ${sq(done)}. Find 100% of the new figure.`,
  steps:[[`The ${done} shaded squares are ${p}% of the new figure.`,`${p}% → ${done} squares`],['Find the number of squares in the new figure.',`${done} ÷ ${p} × 100 = ${want}`],['Take this away from the squares at first.',`${n} − ${want} = ${n-want}`]],
  slips:[s(want,'gave the number of squares left','That is how many squares stay. Find how many are cut off.'),s(Math.abs(n*p/100-done),'took the percentage of the old figure','The figure gets smaller, so take the percentage of the new figure.')]});
};

/** All ways to use `count` items, at least one of each, to make `total`. */
function ways(v:number[],count:number,total:number){const out:number[][]=[];for(let a=1;a<count;a++)for(let b=1;a+b<count;b++){const c=count-a-b;if(a*v[0]+b*v[1]+c*v[2]===total)out.push([a,b,c]);}return out;}
const threeKinds:Pattern['make']=m=>{
 const notes=m.variant(2)===0,v=notes?[2,5,10]:m.r.pick([[3,5,10],[2,5,10],[1,3,5]]);
 const q=m.until(()=>{const n=[m.r.int(1,9),m.r.int(1,9),m.r.int(1,7)],count=n[0]+n[1]+n[2],total=n[0]*v[0]+n[1]*v[1]+n[2]*v[2];return {n,count,total};},x=>x.count>=8&&x.count<=18&&ways(v,x.count,x.total).length===1);
 const {n:[a,b,c],count,total}=q,extra=total-count*v[0],p=v[1]-v[0],r=v[2]-v[0],[who]=two(m.r);
 const tried=range(c).map(i=>i+1).map(z=>{const left=extra-z*r;return `${z}: ${left} ${left%p?`cannot be split into ${p}s`:`= ${left/p} × ${p}, too many`}`;}).slice(0,-1);
 const top=notes?`$${v[2]} notes`:`${v[2]}-point targets`,mid=notes?`$${v[1]} notes`:`${v[1]}-point targets`;
 const steps:Step[]=[[`Suppose all ${count} were ${notes?`$${v[0]} notes`:`${v[0]}-point hits`}.`,`${count} × ${v[0]} = ${count*v[0]}`],['Find the amount still missing.',`${total} − ${count*v[0]} = ${extra}`],
  [`${notes?`Changing one note to $${v[1]}`:`Changing one hit to ${v[1]} points`} adds ${p}. ${notes?`Changing one note to $${v[2]}`:`Changing one hit to ${v[2]} points`} adds ${r}. Try 1, 2, 3 and so on for the ${top}.`,tried.length?`Numbers of ${top} that do not work: ${tried.join('; ')}`:undefined],
  [`With ${c} of the ${top}, the rest works.`,`${extra} − ${c} × ${r} = ${b*p}, and ${b*p} ÷ ${p} = ${b}`]];
 const spec={clue:`Start by supposing they are all the smallest kind. Then change some of them, and check that every kind is there.`,start:notes?`If all ${count} notes were $${v[0]} notes, find the total. Compare it with $${total}.`:`If all ${count} hits scored ${v[0]} points each, find the total. Compare it with ${total} points.`};
 if(notes)return m.pair({...spec,ask:`(a) How many $5 notes did ${who} have? (b) How much money did ${who} pay for the toy?`,
  context:[`${who} had ${count} notes. They were $2, $5 and $10 notes, with at least one of each. The total was $${total}.`,`${who} used all the $10 notes, and no other notes, to pay for a toy.`],
  steps:[...steps,['Find the money from the $10 notes.',`${c} × 10 = ${10*c}. So (a) ${b} and (b) $${10*c}`]]},[b,10*c],['(a) $5 notes','(b) Price of the toy ($)']);
 return m.ask({...spec,ask:`How many times did ${who} hit the ${v[0]}-point target?`,answer:a,
  context:[`A game has targets worth ${v[0]}, ${v[1]} and ${v[2]} points.`,`${who} hit ${count} targets and scored ${total} points. ${who} hit each kind of target at least once.`],
  steps:[...steps,['Take the other hits away from all the hits.',`${count} − ${b} − ${c} = ${a}`]],
  slips:[s(b,`gave the number of ${mid}`,`Read the question again: it asks about the ${v[0]}-point target.`),s(c,`gave the number of ${top}`,`Read the question again: it asks about the ${v[0]}-point target.`)]});
};

const everyFull:Pattern['make']=m=>{
 const ask=m.variant(2);
 const q=m.until(()=>{
  const t=m.r.pick([20,30,40,50,100]),d=m.r.pick([2,3,4,5,8,10,15,20].filter(x=>x<=t/4)),P=m.r.int(t,t*6);
  const ks=range(30).filter(k=>Math.floor((P+k*d)/t)===k);return {t,d,P,ks};
 },x=>x.ks.length===1&&x.ks[0]>=2&&x.ks[0]<=7);
 const {t,d,P}=q,k=q.ks[0],Q=P+k*d,[who]=two(m.r),thing=m.r.pick(['a watch','a school bag','a pair of shoes','a board game','a jacket','a lamp']);
 return m.ask({ask:ask===0?`What was the price before the discount?`:`How much discount did ${who} get altogether?`,answer:ask===0?Q:k*d,unit:'dollars',
  context:[`A shop takes $${d} off for every full $${t} of the price.`,`${who} bought ${thing} there and paid $${P}.`],
  clue:'Each full block of spending costs less than it says. Find what one block really costs.',start:`For every $${t} of the price, ${who} pays $${t} − $${d}.`,
  steps:[['Find what is paid for one full block.',`${t} − ${d} = ${t-d}`],['Find how many full blocks fit into the money paid.',`${P} = ${k} × ${t-d} + ${P-k*(t-d)}`],['Find the total discount.',`${k} × ${d} = ${k*d}`],...(ask===0?[['Add it back to get the price. Check that the price has that many full blocks.',`${P} + ${k*d} = ${Q}`] as Step]:[])],
  slips:ask===0?[s(P+d,'gave the discount only once',`The $${d} comes off again for every full $${t}.`),s(P+Math.floor(P/t)*d,'counted the blocks in the money paid','Count full blocks of the price before the discount.')]:[s(d,'gave one discount only',`The $${d} comes off for every full $${t}.`),s(Math.floor(P/t)*d,'counted the blocks in the money paid','Count full blocks of the price before the discount.')]});
};

const equalSpend:Pattern['make']=m=>{
 const ask=m.variant(2);
 const [A,B,box,pack]=m.r.pick([['pencils','erasers','box','pack'],['markers','glue sticks','box','pack'],['muffins','buns','box','bag'],['stickers','badges','pack','set']]);
 const q=m.until(()=>{const n1=m.r.pick([6,8,10,12]),n2=m.r.pick([2,3,4,5]),p1=m.r.int(6,30)*20,p2=m.r.int(3,16)*20,L=lcm(p1,p2);return {n1,n2,p1,p2,L};},
  x=>x.p1!==x.p2&&x.L<=6000&&x.L/x.p1>=2&&x.L/x.p2>=2);
 const {n1,n2,p1,p2,L}=q,k1=L/p1,k2=L/p2,total=k1*n1+k2*n2,[who]=two(m.r);
 const context=[`A ${box} of ${n1} ${A} costs ${cash(p1)}. A ${pack} of ${n2} ${B} costs ${cash(p2)}.`,`${who} spends the same amount of money on ${A} as on ${B}. Only full ${box==='box'?'boxes':box+'s'} and ${pack}s are sold.`];
 const steps:Step[]=[['Find the smallest amount that is a multiple of both prices.',`${cash(L)} is the first multiple of both ${cash(p1)} and ${cash(p2)}`],[`Find the number of ${box==='box'?'boxes':box+'s'} and ${pack}s.`,`${cash(L)} ÷ ${cash(p1)} = ${k1} and ${cash(L)} ÷ ${cash(p2)} = ${k2}`]];
 const clue='Both amounts must be the same, so look for a common multiple of the two prices.',start=`List the multiples of ${cash(p1)} and of ${cash(p2)} until one appears in both lists.`;
 if(ask===0)return m.ask({ask:`What is the least total number of ${A} and ${B} ${who} can buy?`,answer:total,context,clue,start,
  steps:[...steps,['Change to items and add.',`${k1} × ${n1} + ${k2} × ${n2} = ${total}`]],
  slips:[s(k1+k2,`counted the ${box==='box'?'boxes':box+'s'} and ${pack}s`,'The question asks for the number of things inside them.'),s(2*lcm(n1,n2),'bought equal numbers of things','The money spent is equal, not the number of things.')]});
 return m.ask({ask:`What is the least amount ${who} can spend altogether?`,answer:(2*L/100).toFixed(2),unit:'dollars',context,clue,start,
  steps:[...steps,['The same amount is spent on each, so double it.',`2 × ${cash(L)} = ${cash(2*L)}, which is ${(2*L/100).toFixed(2)} dollars`]],
  slips:[s((L/100).toFixed(2),'gave the money for one kind only','Add what is spent on both kinds.'),s(((p1+p2)/100).toFixed(2),'bought one of each','The two amounts spent must be the same.')]});
};

const commission:Pattern['make']=m=>{
 const salary=m.variant(2)===1,[thing,lo,hi]=m.r.pick([['fridges',6,20],['sofas',8,30],['washing machines',5,15],['pianos',30,80],['cars',800,1500]] as [string,number,number][]);
 const price=m.r.int(lo,hi)*100,r=m.r.int(2,thing==='cars'?3:8),each=price*r/100,n=m.r.int(3,20),earn=n*each,base=m.r.int(12,30)*100,[who]=two(m.r);
 const first=`${who} sells ${thing} at $${num(price)} each. For each one sold, ${who} gets ${r}% of the price.`;
 return m.ask({ask:`How many ${thing} did ${who} sell that month?`,answer:n,
  context:salary?[first,`${who} also gets a fixed pay of $${num(base)} a month. In one month, ${who} was paid $${num(base+earn)} in all.`]:[first,`In one month, ${who} got $${num(earn)} from these sales.`],
  clue:'Find the money from selling just one first.',start:`Find ${r}% of $${num(price)}.`,
  steps:[...(salary?[['Take away the fixed pay to find the money from sales.',`${num(base+earn)} − ${num(base)} = ${num(earn)}`] as Step]:[]),['Find the money for one sale.',`${r}/100 × ${num(price)} = ${num(each)}`],['Divide the money from sales by the money for one.',`${num(earn)} ÷ ${num(each)} = ${n}`]],
  slips:[...(salary?[s(Math.round((base+earn)/each),'did not take away the fixed pay','The fixed pay does not come from sales. Take it away first.')]:[]),s(each,'gave the money for one sale','That is the money for one. Find how many make up the total.')]});
};

const claims:Pattern['make']=m=>{
 const [a,b,c]=m.r.shuffle(NAMES).slice(0,3),x=m.r.int(2,9)*5,y=m.r.int(2,9)*5,z=m.r.int(3,12)*5,want=m.variant(3);
 const all:[string,string][][]=[
  [[`${a} had more money left than ${c}.`,`${a} spent the least, so ${a} had the most left.`],[`${c} had the least money left.`,`${c} spent the most, so ${c} had the least left.`],[`${a} had $${x+y} more left than ${c}.`,`${c} spent $${x} + $${y} = $${x+y} more than ${a}.`],[`${b} had $${x} less left than ${a}.`,`${b} spent $${x} more than ${a}.`]],
  [[`${b} had more money left than ${a}.`,`${b} spent more than ${a}, so ${b} had less left.`],[`${b} had the most money left.`,`${a} spent the least, so ${a} had the most left.`],[`${c} had $${x} less left than ${a}.`,`${c} spent $${x+y} more than ${a}, not $${x}.`],[`${c} had more money left than ${b}.`,`${c} spent more than ${b}, so ${c} had less left.`]],
  [[`${b} had $${y+z} left.`,'We do not know how much money each had at first.'],[`${c} had more than $${z} left.`,'We do not know how much money each had at first.'],[`${a} spent $${z}.`,'Only the differences in spending are given.'],[`${c} had less than $${z} left.`,'We do not know how much money each had at first.']]];
 const [claim,why]=m.r.pick(all[want]),answer=['True','False','Not possible to tell'][want];
 return m.choose({ask:'Is the statement true, false or not possible to tell?',answer,
  context:[`${a}, ${b} and ${c} had the same amount of money at first.`,`${b} spent $${x} more than ${a}. ${b} spent $${y} less than ${c}.`,`Statement: ${claim}`],
  clue:'Start with equal amounts. The one who spends more has less left.',start:`Put ${a}, ${b} and ${c} in order of the money they spent.`,
  steps:[['Put the spending in order.',`${a} spent the least, then ${b}, then ${c}. So ${a} had the most left and ${c} the least.`],['Test the statement.',why],['Choose.',answer]],
  slips:['True','False','Not possible to tell'].filter(v=>v!==answer).map(v=>s(v,'the clues were not compared carefully',want===2?'Try two different amounts at first. Does the statement stay the same?':'Draw one bar for each person, all the same length, and cross out what each one spent.'))},['True','False','Not possible to tell']);
};

const PATTERNS:Pattern[]=[
 {id:'p5-shade-to-percentage',family:'read:p5-017',from:[34807,108420],title:'Shade or cut squares to reach a percentage',objective:'Turn a percentage into a number of squares and change the figure to match it.',skillIds:['P5.S.PCT.01','P5.S.PCT.03'],make:shade},
 {id:'p5-three-kinds-value',family:'read:p5-024',from:[48565,42635],title:'Three kinds of notes or points with a count and a total',objective:'Use the number of items and their total value to find how many there are of each kind.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],make:threeKinds},
 {id:'p5-off-every-full-amount',family:'read:p5-049',from:[67270],title:'Price before money off for every full amount',objective:'Work back from the money paid when a shop takes money off each full block of spending.',skillIds:['P5.S.RATE.02'],make:everyFull},
 {id:'p5-equal-spending-packs',family:'read:p5-050',from:[51495],title:'Least equal spending on two pack prices',objective:'Use a common multiple of two prices to find the least equal spending.',skillIds:['P4.S.FACT.03','P5.S.RATE.02'],make:equalSpend},
 {id:'p5-sales-from-commission',family:'read:p5-054',from:[34814],title:'Number of sales from the money earned',objective:'Find the percentage earned on one sale, then find how many sales give the total.',skillIds:['P5.S.PCT.03'],make:commission},
 {id:'p5-money-left-claims',family:'read:p5-062',from:[51133],title:'True, false or not possible to tell: money left',objective:'Compare money left from spending differences and see what cannot be known.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],make:claims},
];
export default define(5,PATTERNS);
