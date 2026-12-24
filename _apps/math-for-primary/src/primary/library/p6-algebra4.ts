import {define,type Pattern} from './define';
import {NAMES,gcd,lcm,num,two} from '../core/kit';

/** Whole-number reasoning types met once or twice in the papers: gaps after a gift, queues, digits, packing and fares. */
const sl=(value:string|number,slip:string,say:string)=>({value,slip,say});
const ord=(n:number)=>`${n}${n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10<4?n%10:0]}`;
const list=(a:(string|number)[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const perms=(d:number[]):number[][]=>d.length<2?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const three=(r:{shuffle:<T,>(a:readonly T[])=>T[]}):[string,string,string]=>{const [a,b,c]=r.shuffle(NAMES);return [a,b,c];};
const PLACES=['ones','tens','hundreds'];

const PATTERNS:Pattern[]=[
 {id:'p6-transfer-reverse-gap',family:'four-operations:F006',from:[96851],title:'A gift that reverses who has more',objective:'Use the way a gift changes the gap between two people by twice the amount given.',skillIds:['P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),item=m.r.pick(['stickers','marbles','stamps','cards','sweets']);
   const x=m.r.int(6,40),d2=m.r.int(2,x),d1=2*x-d2;
   if(!v)return m.ask({ask:`How many ${item} did ${A} give to ${B}?`,answer:x,
    context:[`${A} had ${d1} more ${item} than ${B}.`,`${A} gave some ${item} to ${B}.`,`Then ${B} had ${d2} more ${item} than ${A}.`],
    clue:'Each gift moves one item from the giver to the other person, so the gap between them changes by 2 for every item given.',start:`At first ${A} was ${d1} ahead. In the end ${A} was ${d2} behind. Find how much the gap changed.`,
    steps:[[`${A} was ${d1} ahead and ended ${d2} behind. The gap changed by this much.`,`${d1} + ${d2} = ${d1+d2}`],['Each item given changes the gap by 2.',`${d1+d2} ÷ 2 = ${x}`]],
    slips:[sl(d1+d2,'the change in the gap was given','That is how much the gap changed. Each item given changes it by 2, so divide.'),sl((d1-d2)/2,'the two gaps were subtracted','One gap is ahead and the other is behind, so add them.')]});
   return m.ask({ask:`How many more ${item} did ${A} have than ${B} at first?`,answer:d1,
    context:[`${A} had some more ${item} than ${B}.`,`${A} gave ${x} ${item} to ${B}.`,`Then ${B} had ${d2} more ${item} than ${A}.`],
    clue:'Each item given changes the gap between the two people by 2.',start:`${A} gave away ${x} ${item}. Find how much the gap changed.`,
    steps:[['Giving some items changes the gap by twice that number.',`2 × ${x} = ${2*x}`],[`In the end ${A} was ${d2} behind, so before that ${A} was ahead by the change less ${d2}.`,`${2*x} − ${d2} = ${d1}`]],
    slips:[sl(x-d2,'the gift was not doubled','Each item given changes the gap by 2, one off one side and one on the other.'),sl(2*x+d2,'the final gap was added','In the end ${A} was behind, so take the final gap away.'.replace('${A}',A))]});
  }},
 {id:'p6-queue-middle-size',family:'whole-numbers:F010',from:[13786],title:'How many people in a queue from the middle person',objective:'Find the place of the middle person, then use the same number of people on both sides to find the size of the queue.',skillIds:['P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),p=m.r.int(3,15),g=m.r.int(2,12),mid=p+g+1,N=2*mid-1,end=v?'back':'front',other=v?'front':'back';
   return m.ask({ask:'How many people are in the queue?',answer:N,unit:'people',
    context:[`${A} is exactly in the middle of a queue.`,`${B} is ${ord(p)} from the ${end} of the queue and ${A} is ${v?'in front of':'behind'} ${B}.`,`There are ${g} people between ${B} and ${A}.`],
    clue:'The person in the middle has the same number of people on each side.',start:`Find ${A}’s place counted from the ${end}.`,
    steps:[[`Count from the ${end}: ${B}, the people between, then ${A}.`,`${p} + ${g} + 1 = ${mid}`],[`There are ${mid-1} people in front of ${A} and ${mid-1} behind.`,`${mid} − 1 = ${mid-1}`],['Add both sides and the middle person.',`${mid-1} + ${mid-1} + 1 = ${N}`]],
    slips:[sl(2*mid,'the middle person was counted twice','The middle person is only one person. Count the two sides and then add 1.'),sl(mid,`${A}’s place was given`,`That is ${A}’s place from the ${end}. The same number of people stand on the ${other} side too.`),sl(2*(p+g),'the people at the two ends of the count were missed','Count from the end to the middle person first. Then double it and take away the middle person once.')]});
  }},
 {id:'p6-divisible-digit-numbers',family:'whole-numbers:F019',from:[42435],title:'Count the multiples that can be made from four digit cards',objective:'Count how many numbers made from all the cards are multiples of 2, 5 or 10, by choosing the ones digit first.',skillIds:['P4.S.FACT.03','P4.S.WN.01'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),r=m.r;
   const d=m.until(()=>{const pool=r.shuffle([1,2,3,4,5,6,7,8,9]),digits=v?pool.slice(0,4):[0,...pool.slice(0,3)],rule=r.pick(v?[2,5]:[2,5,10]);return {digits:r.shuffle(digits),rule};},
    x=>{const E=x.digits.filter(e=>x.rule===10?e===0:e%x.rule===0);return E.length>=1&&(x.rule!==2||E.length<=2)&&(E.length>=2||x.rule===10||x.digits.includes(0));});
   const {digits,rule}=d,E=digits.filter(e=>rule===10?e===0:e%rule===0).sort((a,b)=>a-b),counts=E.map(e=>digits.filter(x=>x!==e).includes(0)?4:6),total=counts.reduce((a,b)=>a+b,0);
   const endText=rule===2?'even':rule===5?'0 or 5':'0';
   if(total!==perms(digits).filter(p=>p[0]!==0&&Number(p.join(''))%rule===0).length)throw Error('count mismatch');
   return m.ask({ask:`How many different 4-digit numbers that are multiples of ${rule} can ${who} make using all four cards?`,answer:total,
    context:[`${who} has four digit cards: ${list(digits)}.`,'Each number uses every card once, and a number cannot start with 0.'],
    clue:`A multiple of ${rule} is decided by its ones digit, so choose the ones digit first and then arrange the other cards.`,start:`List the cards that can be in the ones place. For a multiple of ${rule} the ones digit must be ${endText}.`,
    steps:[[`Find the cards that can go in the ones place.`,E.join(', ')],...E.map((e,i):[string,string]=>[`Ones digit ${e}: arrange the other three cards${digits.filter(x=>x!==e).includes(0)?', but 0 cannot be first, so take away the arrangements that start with 0':''}.`,digits.filter(x=>x!==e).includes(0)?`3 × 2 × 1 − 2 × 1 = ${counts[i]}`:`3 × 2 × 1 = ${counts[i]}`]),['Add the ways for each ones digit.',`${counts.join(' + ')} = ${total}`]],
    slips:[sl(E.length*6,'arrangements starting with 0 were counted','A number cannot start with 0. Take those arrangements away.'),sl(24,'every arrangement was counted','Only the numbers that end the right way are multiples. Choose the ones digit first.')]});
  }},
 {id:'p6-digits-in-numbers',family:'whole-numbers:F033',from:[86429],title:'How many digits are used to write the numbers',objective:'Group consecutive numbers by how many digits they have and add the digits used.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),r=m.r,a=v===2?r.int(5,60):1,b=m.until(()=>r.int(a+20,v===0?r.int(40,99):r.int(120,420)),x=>x>a+15);
   const thing=['The pages of a book are numbered','The houses in a street are numbered','Raffle tickets are numbered'][v],end=['page','house','ticket'][v];
   let total=0;const steps:[string,string][]=[];
   for(let L=1;L<=3;L++){const lo=Math.max(a,L===1?1:10**(L-1)),hi=Math.min(b,10**L-1);if(hi<lo)continue;const c=hi-lo+1;total+=c*L;steps.push([`Numbers with ${L} digit${L>1?'s':''}, from ${lo} to ${hi}.`,`${c} × ${L} = ${c*L}`]);}
   const parts=steps.map(s=>s[1].split('= ')[1]);
   return m.ask({ask:'How many digits are used to write all the numbers?',answer:total,unit:'digits',
    context:[`${thing} from ${a} to ${b}, with one number on each ${end}.`],
    clue:'Numbers with the same number of digits can be counted together.',start:`Count how many of the numbers have ${steps.map((_,i)=>{const L=String(a).length+i;return L+' digit'+(L>1?'s':'')}).join(' and how many have ')}.`,
    steps:[...steps,['Add the digits used.',`${parts.join(' + ')} = ${total}`]],
    slips:[sl(b-a+1,'the numbers were counted, not the digits','That counts the numbers. Some of them have more than one digit.'),sl((b-a+1)*String(b).length,'every number was given as many digits as the last one','Not every number has that many digits. Count the numbers with fewer digits separately.')]});
  }},
 {id:'p6-digit-of-sum-of-evens',family:'whole-numbers:F034',from:[95907],title:'A digit in the sum of the even or odd numbers',objective:'Add a run of even or odd numbers by pairing the first and last, then read one digit of the total.',skillIds:['P4.S.WN.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),r=m.r,kind=v?'odd':'even';
   const d=m.until(()=>{const a=v?2*r.int(1,14):2*r.int(0,14)+1,n=r.int(8,30),place=r.int(0,2),b=a+2*n,sum=n*(a+b)/2;return {a,n,b,place,sum};},x=>x.sum>=10**x.place*(x.place?1:10)&&Math.floor(x.sum/10**x.place)%10>0);
   const {a,n,b,place,sum}=d,digit=Math.floor(sum/10**place)%10,first=a+1,last=b-1;
   return m.ask({ask:`What is the digit in the ${PLACES[place]} place of the sum?`,answer:digit,
    context:[`Add up all the ${kind} numbers between ${a} and ${b}.`],
    clue:'Pair the first and last numbers, the second and second last, and so on. Every pair has the same sum.',start:'Find the first and the last of the numbers. Then count how many numbers there are.',
    steps:[['Count the numbers. They go up by 2 each time.',`(${last} − ${first}) ÷ 2 + 1 = ${n}`],['Each pair of first and last makes the same sum, and the pairs are half as many as the numbers.',`${n} × (${first} + ${last}) ÷ 2 = ${num(sum)}`],[`Read the digit in the ${PLACES[place]} place.`,`${digit}`]],
    slips:[...[0,1,2].filter(p=>p!==place).map(p=>sl(Math.floor(sum/10**p)%10,`the digit in the ${PLACES[p]} place was given`,`That is the digit in the ${PLACES[p]} place. Look at the ${PLACES[place]} place.`)),sl(n,'the number of numbers was given','That is how many numbers there are. Add them up and read the digit.')]});
  }},
 {id:'p6-equal-packs-minimum',family:'whole-numbers:F035',from:[95909],title:'Ways to pack equally with at least some in each',objective:'List the ways to share a total equally and keep only those that meet both minimums.',skillIds:['P4.S.FACT.01','P3.S.MD.04'],
  make:m=>{
   const r=m.r,who=r.pick(NAMES),item=r.pick(['beads','stickers','pencils','buttons','coins']);
   const d=m.until(()=>({T:r.pick([36,48,60,72,80,84,90,96,120,144]),k:r.int(2,12),n:r.int(2,9)}),x=>{const c=Array.from({length:x.T},(_,i)=>i+1).filter(b=>x.T%b===0&&b>=x.n&&x.T/b>=x.k).length;return c>=2&&c<=4&&Array.from({length:x.T},(_,i)=>i+1).filter(b=>x.T%b===0&&b>=x.n).length>c&&Array.from({length:x.T},(_,i)=>i+1).filter(b=>x.T%b===0&&x.T/b>=x.k).length>c;});
   const {T,k,n}=d,pairs=Array.from({length:T},(_,i)=>i+1).filter(b=>T%b===0).map(b=>[b,T/b]),ok=pairs.filter(([b,s])=>b>=n&&s>=k);
   return m.ask({ask:`In how many different ways can ${who} pack the ${item}?`,answer:ok.length,unit:'ways',
    context:[`${who} has ${T} ${item}.`,'All of them are packed equally into bags.',`There must be at least ${n} bags and at least ${k} ${item} in each bag.`],
    clue:'List every way to share the total equally, then cross out the ways that break a rule.',start:`Find pairs of numbers that multiply to ${T}: the number of bags and the number in each bag.`,
    steps:[['List every way, as bags × in each bag.',pairs.map(([b,s])=>`${b}×${s}`).join(', ')],[`Keep the ways with at least ${n} bags and at least ${k} in each bag.`,ok.map(([b,s])=>`${b}×${s}`).join(', ')],['Count them.',`${ok.length} ways`]],
    slips:[sl(pairs.length,'ways that break a rule were counted','Some of these have too few bags or too few in a bag. Keep only the ones that meet both rules.'),sl(pairs.filter(([b])=>b>=n).length,'only one rule was used','The ${item} must also meet the minimum in each bag.'.replace('${item}',item))]});
  }},
 {id:'p6-two-box-sizes-remaining',family:'four-operations:F005',from:[756],title:'Two sizes of box: find one size, then what is still needed',objective:'Use a link between two sizes of box to find how much each holds, then the amount needed to fill the rest.',skillIds:['P4.S.MD.02','P6.S.RATIO.04'],
  make:m=>{
   const r=m.r,[who]=two(r),item=r.pick(['marbles','beads','buttons','pebbles']),[p,q]=r.pick([[2,3],[3,4],[4,5],[5,6],[3,5],[2,5]]),t=r.int(2,9);
   const cs=p*t,cl=q*t,d=m.until(()=>{const A=r.int(10,24),B=r.int(10,24),s=r.int(4,A-3),l=r.int(4,B-3);return {A,B,s,l};},x=>x.s*cs+x.l*cl<=900);
   const {A,B,s,l}=d,M=s*cs+l*cl,U=s*p+l*q,R=(A-s)*p+(B-l)*q,rest=R*t;
   return m.pair({ask:`(a) How many ${item} does one large box hold? (b) How many more ${item} does ${who} need to fill the remaining boxes?`,
    context:[`${who} had ${A} small boxes and ${B} large boxes. All small boxes are the same and all large boxes are the same.`,`${num(M)} ${item} filled ${s} small boxes and ${l} large boxes completely.`,`The ${item} that fill ${p} large boxes are the same as the ${item} that fill ${q} small boxes.`],
    clue:'If a number of large boxes hold the same as some small boxes, their sizes are in the opposite ratio. Think of each box as a number of equal units.',start:`${p} large boxes hold the same as ${q} small boxes. So one small box is ${p} units and one large box is ${q} units.`,
    steps:[[`Units in ${s} small and ${l} large boxes.`,`${s} × ${p} + ${l} × ${q} = ${U}`],['Find the number of items in one unit.',`${num(M)} ÷ ${U} = ${t}`],['(a) One large box is '+q+' units.',`${q} × ${t} = ${cl}`],['Units in the boxes still to be filled.',`${A-s} × ${p} + ${B-l} × ${q} = ${R}`],['(b) Change the units to items.',`${R} × ${t} = ${num(rest)}`]]},[cl,rest],['(a) Items in a large box','(b) More items needed']);
  }},
 {id:'p6-unsold-reconstruct',family:'algebra:F015',from:[19573],title:'How many each had to sell, from what was left',objective:'Use the relationships between what each person had left to find the unsold amounts, then add back what was sold.',skillIds:['P6.S.ALG.01','P6.S.RATIO.04'],
  make:m=>{
   const r=m.r,v=m.variant(2),[X,Y,Z]=three(r),item=r.pick(['tickets','cards','coupons','stickers']),k=r.pick([2,3,4]),a=r.int(8,50),d=r.int(3,15),s=r.int(10,90);
   const U=a*(1+2*k)-d,left=v?k*a:k*a-d,N=left+s,seller=v?Y:Z;
   return m.ask({ask:`How many ${item} did each of them have to sell at first?`,answer:N,unit:item,
    context:[`${X}, ${Y} and ${Z} were each given the same number of ${item} to sell.`,`${seller} sold ${s} ${item}.`,`${Y} had ${k} times as many ${item} left unsold as ${X}.`,`${Z} had ${d} fewer ${item} left unsold than ${Y}.`,`In all, ${U} ${item} were left unsold.`],
    clue:'Show what each person had left as units. The one with the fewest left is 1 unit.',start:`Let ${X}’s unsold ${item} be 1 unit. Then ${Y} has ${k} units and ${Z} has ${k} units less ${d}.`,
    steps:[[`Together they have ${1+2*k} units less ${d}, which is ${U}. Add the ${d} back.`,`${U} + ${d} = ${U+d}`],['Find 1 unit.',`${U+d} ÷ ${1+2*k} = ${a}`],[`Find what ${seller} had left.`,v?`${k} × ${a} = ${k*a}`:`${k} × ${a} − ${d} = ${k*a-d}`],[`Add what ${seller} sold. Each of them had this many at first.`,`${left} + ${s} = ${N}`]],
    slips:[sl(left,`only what ${seller} had left was found`,`That is how many were left unsold. Add the ones ${seller} sold.`),sl(a+s,`${X}’s unsold ${item} plus the number sold`,`${X} did not sell ${s}. Find who sold them.`),sl(Math.round(U/3)+s,'the total was shared equally','The unsold amounts are not equal. Use the units.')]});
  }},
 {id:'p6-allocation-claim',family:'four-operations:F014',from:[42437],title:'True, false or not possible to tell from a total and a share',objective:'Find the total and the number of people from the cost and share, then decide whether a statement is settled by what is known.',skillIds:['P4.S.MD.03','P6.S.ALG.01'],
  make:m=>{
   const r=m.r,[who]=two(r),v=m.variant(4);
   const d=m.until(()=>({p:r.pick([2,3,4,5]),c:r.int(10,40),R:r.int(12,40),e:r.pick([2,3,4])}),x=>(x.c+x.R)%x.e===0);
   const {p,c,R,e}=d,all=c+R,T=p*all,people=all/e;
   let statement='',truth='',stepsEnd:[string,string]=['',''];
   if(v===0){statement=`There were ${people} people at the party.`;truth='True';stepsEnd=[`Find the number of people: ${all} ÷ ${e}.`,`${all} ÷ ${e} = ${people}, so the statement is true`];}
   else if(v===1){const w=people+r.pick([-4,-3,-2,2,3,4,5]);statement=`There were ${w} people at the party.`;truth='False';stepsEnd=[`Find the number of people: ${all} ÷ ${e}.`,`${all} ÷ ${e} = ${people}, not ${w}, so the statement is false`];}
   else if(v===2){const N=r.int(2,R-2);statement=`${who} bought ${N} cheese tarts.`;truth='Not possible to tell';stepsEnd=[`Cheese and blueberry tarts together are ${all} − ${c} = ${R}. They could be split in many ways.`,`${N} cheese and ${R-N} blueberry, or another split: it cannot be settled`];}
   else{const ok=r.int(0,1)===1,w=ok?R:R+r.pick([-6,-4,-3,3,4,5]);statement=`${who} bought ${w} tarts that were not chocolate.`;truth=ok?'True':'False';stepsEnd=['Find how many tarts were not chocolate.',`${all} − ${c} = ${R}, ${ok?'so the statement is true':`not ${w}, so the statement is false`}`];}
   const wrong=['True','False','Not possible to tell'].filter(x=>x!==truth);
   return m.choose({ask:`Is this statement true, false or not possible to tell? “${statement}”`,answer:truth,
    context:[`${who} bought ${c} chocolate tarts, some cheese tarts and some blueberry tarts for a party.`,`Each tart cost $${p}.`,`${who} paid $${T} for all the tarts.`,`Every person at the party took ${e} tarts and none were left.`],
    clue:'Find the total number of tarts first. Then decide whether the statement follows from what is known.',start:`Divide the money paid by the price of one tart to find the number of tarts.`,
    steps:[['Find the number of tarts.',`${T} ÷ ${p} = ${all}`],stepsEnd],
    slips:truth==='Not possible to tell'?[sl('True','the statement was assumed to be true','Only the total of the cheese and blueberry tarts is known. Could they be split another way?'),sl('False','the statement was assumed to be false','It could be true, but it could also be false. The split is not known.')]:[sl('Not possible to tell','it was thought there was not enough information','There is enough: find the number of tarts, then check the statement.')]},wrong);
  }},
 {id:'p6-taxi-fare-steps',family:'new:taxi-fare-steps',from:[18912],title:'A taxi fare with distance and waiting charges',objective:'Count each part-charge for the extra distance and waiting time, rounding up, and add them to the starting fare.',skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
  make:m=>{
   const r=m.r,v=m.variant(2),f=r.pick([1,2]),b=r.pick([3.2,3.4,3.6,4]),y=r.pick([20,25,30]),g=r.pick([350,400,500]),w=r.pick([30,45,60]);
   const dist=m.until(()=>({D:r.int(f+2,f+9),E:v?r.pick([50,150,250,350,450,550,650,750,850,950]):0,mi:r.int(0,2),se:r.pick([0,15,30,45,50])}),x=>x.E!==0||!v);
   const {D,E,mi,se}=dist,wait=v?0:mi*60+se,extra=(D-f)*1000+E,nd=Math.ceil(extra/g),nw=Math.ceil(wait/w),cents=Math.round(b*100)+y*nd+(v?0:y*nw);
   const trip=`The taxi travelled ${D} km${E?` ${E} m`:''}${v?'.':` and waited for ${mi} min ${se} s at traffic lights.`}`;
   const money=(c:number)=>(c/100).toFixed(2);
   return m.ask({ask:'How much was the fare?',answer:cents/100,unit:'dollars',
    context:[`The fare is $${b.toFixed(2)} for the first ${f} km.`,`After that, it is $${(y/100).toFixed(2)} for every ${g} m or less.`,...(v?[]:[`Waiting time costs $${(y/100).toFixed(2)} for every ${w} seconds or less.`]),trip],
    clue:'Each part-charge is paid in full even if only part of it is used, so round each number of charges up.',start:`Take the first ${f} km off the distance travelled and change what is left to metres.`,
    steps:[[`Distance after the first ${f} km, in metres.`,`${D*1000+E} − ${f*1000} = ${extra} m`],[`Charges for distance. Any part of ${g} m counts as a whole charge.`,extra%g?`${extra} ÷ ${g} is between ${nd-1} and ${nd}, so ${nd} charges`:`${extra} ÷ ${g} = ${nd}, so ${nd} charges`],[`Cost of the distance charges.`,`${nd} × $${(y/100).toFixed(2)} = $${money(nd*y)}`],
     ...(v?[]:[[`Waiting time in seconds.`,`${mi} × 60 + ${se} = ${wait} s`] as [string,string],[`Charges for waiting. Any part of ${w} s counts as a whole charge.`,wait%w?`${wait} ÷ ${w} is between ${nw-1} and ${nw}, so ${nw} charges`:`${wait} ÷ ${w} = ${nw}, so ${nw} charges`] as [string,string],[`Cost of waiting.`,`${nw} × $${(y/100).toFixed(2)} = $${money(nw*y)}`] as [string,string]]),
     ['Add all the charges to the starting fare.',`$${b.toFixed(2)} + $${money(nd*y)}${v?'':` + $${money(nw*y)}`} = $${money(cents)}`]],
    slips:[sl((Math.round(b*100)+y*Math.floor(extra/g)+(v?0:y*Math.floor(wait/w)))/100,'part-charges were not rounded up','A part of a charge is still paid for in full. Round up.'),sl((y*nd+(v?0:y*nw))/100,'the starting fare was left out','Add the starting fare for the first part of the journey.')]});
  }},
 {id:'p6-two-halls-ratio',family:'new:two-ratios-two-totals',from:[16210],title:'Compare boys in two halls from two ratios and the totals',objective:'Make the totals fit both ratios, then compare the numbers of boys or girls in the two halls.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.05'],
  make:m=>{
   const r=m.r,v=m.variant(2),pick=()=>{for(;;m.tick()){const a=r.int(1,8),b=r.int(1,8);if(a!==b&&gcd(a,b)===1)return [a,b];}};
   const d=m.until(()=>{const [a1,b1]=pick(),[a2,b2]=pick(),[p,q]=r.pick([[2,3],[3,4],[3,5],[4,5],[2,5],[3,2],[5,4]]);return {a1,b1,a2,b2,p,q};},x=>x.a1+x.b1!==x.a2+x.b2&&x.a1+x.b1<=10&&x.a2+x.b2<=10);
   const {a1,b1,a2,b2,p,q}=d,sA=a1+b1,sB=a2+b2,K=lcm(sA,sB),tA=p*K,tB=q*K,[x1,x2]=v?[a1,a2]:[b1,b2],cA=tA/sA*x1,cB=tB/sB*x2,g=gcd(cA,cB),ans=`${cA/g} : ${cB/g}`,gp=v?'girls':'boys';
   const fmt=(x:number,y:number)=>{const h=gcd(x,y);return `${x/h} : ${y/h}`;};
   return m.choose({ask:`What is the ratio of the number of ${gp} in Hall A to the number of ${gp} in Hall B? Give the simplest form.`,answer:ans,
    context:[`The ratio of girls to boys in Hall A is ${a1} : ${b1}.`,`The ratio of girls to boys in Hall B is ${a2} : ${b2}.`,`The number of pupils in Hall A is ${p}/${q} of the number of pupils in Hall B.`],
    clue:'Choose totals for the two halls that fit their ratio of totals and also divide evenly into the parts of each hall’s ratio.',start:`Hall A has ${sA} parts and Hall B has ${sB} parts. Use a common multiple of ${sA} and ${sB} to build the totals.`,
    steps:[[`Let Hall A have ${p} × ${K} pupils and Hall B ${q} × ${K}, where ${K} is a common multiple of ${sA} and ${sB}.`,`Hall A: ${tA}, Hall B: ${tB}`],[`Find the number of ${gp} in Hall A.`,`${tA} ÷ ${sA} × ${x1} = ${cA}`],[`Find the number of ${gp} in Hall B.`,`${tB} ÷ ${sB} × ${x2} = ${cB}`],['Write the ratio in the simplest form.',g>1?`${cA} : ${cB} = ${ans}`:`${cA} : ${cB}`]],
    slips:[sl(fmt(x1,x2),'the parts of the two ratios were compared directly','The halls have different totals and different numbers of parts. Find the actual numbers first.'),sl(fmt(cB,cA),'the ratio was written the wrong way round','Hall A comes first.'),sl(fmt(p,q),'the ratio of the totals was given','That is the ratio of all the pupils. Find the number of '+gp+' only.')]},[fmt(x1,x2),fmt(cB,cA),fmt(p,q),fmt(b1*p*sB,a2*q*sA)]);
  }},
];
export default define(6,PATTERNS);
