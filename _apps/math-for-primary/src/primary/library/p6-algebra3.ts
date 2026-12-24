import {define,type Pattern} from './define';
import {figure,rect} from './figure';
import {NAMES,num,two} from '../core/kit';

/** Number conditions, sets, shared multipliers and letters on opposite sides: types met once or twice in the papers. */
const M='−';
const sl=(value:string|number,slip:string,say:string)=>({value,slip,say});
const names3=(r:{shuffle:<T,>(a:readonly T[])=>T[]}):[string,string,string]=>{const [a,b,c]=r.shuffle(NAMES);return [a,b,c];};
const FACTOR_STARTS=[48,60,72,80,90,96,100,120,144];

const PATTERNS:Pattern[]=[
 {id:'p6-factor-multiple-constraints',family:'whole-numbers:F025',from:[64445,83580],title:'Numbers that must be a factor and a multiple',objective:'Find a number, a count or a smallest sum when a whole number must be a factor of one number and a multiple of another.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,[who]=two(r);
   const facs=(N:number)=>Array.from({length:N},(_,i)=>i+1).filter(i=>N%i===0);
   if(v===0){
    const d=m.until(()=>{const N=r.pick(FACTOR_STARTS),p=r.pick([2,3,4,5,6,8,10,12]),G=r.int(4,40),L=G+r.int(8,45);return {N,p,G,L};},x=>x.N%x.p===0&&facs(x.N).filter(f=>f>x.G&&f<x.L&&f%x.p===0).length===1);
    const {N,p,G,L}=d,between=facs(N).filter(f=>f>G&&f<L),ans=between.find(f=>f%p===0)!;
    return m.ask({context:[`${who} is thinking of a whole number.`,`It is greater than ${G} and less than ${L}.`,`It is a multiple of ${p}.`,`It is a factor of ${N}.`],ask:'What is the number?',answer:ans,
     clue:'List the numbers that meet one condition, then test each of them against the others.',start:`Write down the factors of ${N} that are between ${G} and ${L}.`,
     steps:[[`List the factors of ${N} that are greater than ${G} and less than ${L}.`,between.join(', ')],[`Keep the one that is a multiple of ${p}.`,`${ans} ÷ ${p} = ${ans/p}`]],
     slips:[sl(between[between.length-1],'only the greatest factor in the range was taken','It must also be a multiple of '+p+'. Test each factor in the range.'),sl(between[0],'only the least factor in the range was taken','It must also be a multiple of '+p+'. Test each factor in the range.')]});
   }
   if(v===1){
    const d=m.until(()=>{const a=r.pick([2,3,4,5,6,7]),t=r.int(10,40),N=r.pick(FACTOR_STARTS),b=r.pick([2,3,4,5,6,8]),u=r.int(b,Math.floor(N/2));return {a,t,N,b,u};},x=>x.N%x.b===0&&facs(x.N).some(f=>f%x.b===0&&f>x.u)&&facs(x.N).filter(f=>f%x.b===0&&f>x.u)[0]>x.b);
    const {a,t,N,b,u}=d,A=(Math.floor(t/a)+1)*a,Bs=facs(N).filter(f=>f%b===0&&f>u),B=Bs[0];
    return m.ask({context:[`A is a multiple of ${a} and A is greater than ${t}.`,`B is a multiple of ${b} and B is a factor of ${N}.`,`B is greater than ${u}.`],ask:'Find the smallest possible value of A + B.',answer:A+B,
     clue:'Find the smallest A and the smallest B separately, then add them.',start:`List the multiples of ${a} just above ${t}.`,
     steps:[[`The smallest multiple of ${a} that is greater than ${t}.`,`A = ${A}`],[`List the factors of ${N} that are multiples of ${b} and greater than ${u}.`,Bs.join(', ')],['Take the smallest of them.',`B = ${B}`],['Add.',`${A} + ${B} = ${A+B}`]],
     slips:[sl(a+B,`A was taken as ${a}`,`A must be greater than ${t}. List multiples of ${a} after ${t}.`),sl(A+b,`B was taken as ${b}`,`B must also be greater than ${u} and divide ${N} exactly.`)]});
   }
   const d=m.until(()=>({N:r.pick([48,60,72,90,96,120,144]),p:r.pick([2,3,4,6,12])}),x=>{const c=facs(x.N).filter(f=>f%x.p===0).length;return c>=3&&c<=6;});
   const {N,p}=d,ok=facs(N).filter(f=>f%p===0);
   return m.ask({context:[`Think about all the whole numbers that are factors of ${N}.`],ask:`How many of them are multiples of ${p}?`,answer:ok.length,
    clue:'A number that is a factor of one number and a multiple of another must be tested against both.',start:`List every factor of ${N} in pairs.`,
    steps:[[`List the factors of ${N}.`,facs(N).join(', ')],[`Keep those that are multiples of ${p}.`,ok.join(', ')],['Count them.',`${ok.length}`]],
    slips:[sl(facs(N).length,'all the factors were counted','Only count the factors that are also multiples of '+p+'.'),sl(ok.length-1,'one number was missed','Check each factor in turn. Is the number itself a multiple of '+p+'?')]});
  }},

 {id:'p6-two-set-overlap',family:'whole-numbers:F008',from:[9937,103252],title:'Pupils in two groups at once',objective:'Use the sizes of two overlapping groups and the total to find how many are in both, or in only one.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   const S=r.pick([
    {A:'play badminton',B:'play table tennis',both:'play both badminton and table tennis',onlyA:'play badminton but not table tennis',unit:'pupils'},
    {A:'join the Art Club',B:'join the Chess Club',both:'join both clubs',onlyA:'join the Art Club only',unit:'pupils'},
    {A:'like cats',B:'like dogs',both:'like both cats and dogs',onlyA:'like cats but not dogs',unit:'pupils'},
    {A:'have a bicycle',B:'have a scooter',both:'have both a bicycle and a scooter',onlyA:'have a bicycle but not a scooter',unit:'pupils'}]);
   const d=m.until(()=>{const both=r.int(3,12),oa=r.int(4,18),ob=r.int(4,18),n=r.int(2,8);return {both,oa,ob,n};},x=>x.both+x.oa+x.ob+x.n<=50);
   const {both,oa,ob,n}=d,a=both+oa,b=both+ob,U=both+oa+ob,T=U+n;
   if(v===0)return m.ask({context:[`There are ${T} pupils in a class.`,`${a} of them ${S.A} and ${b} of them ${S.B}.`,`${n} of the pupils do neither.`],ask:`How many of the pupils ${S.both}?`,answer:both,unit:'pupils',
    clue:'Pupils in both groups are counted twice when the two group sizes are added.',start:`Find how many pupils are in at least one group: ${T} − ${n}.`,
    steps:[['Find how many pupils are in at least one of the groups.',`${T} − ${n} = ${U}`],['Add the two group sizes.',`${a} + ${b} = ${a+b}`],['The extra is the number counted twice.',`${a+b} − ${U} = ${both}`]],
    slips:[sl(a+b-T,'the pupils who do neither were not taken away first',`First take away the ${n} pupils who do neither.`),sl(a+b,'the two groups were just added','Pupils in both groups were counted twice. Take away the number in at least one group.'),sl(U,'the number in at least one group was given','That is how many are in at least one group. Compare it with the sum of the two group sizes.')]});
   if(v===1)return m.ask({context:[`There are ${U} pupils in a group.`,`${a} of them ${S.A} and ${b} of them ${S.B}.`,`All of them ${S.A} or ${S.B}, or both.`],ask:`How many of the pupils ${S.both}?`,answer:both,unit:'pupils',
    clue:'Add the two group sizes. Anyone counted twice is in both groups.',start:`Add ${a} and ${b}, and compare with ${U}.`,
    steps:[['Add the two group sizes.',`${a} + ${b} = ${a+b}`],[`Everybody is in at least one group, so only ${U} pupils are really there. The extra is counted twice.`,`${a+b} − ${U} = ${both}`]],
    slips:[sl(a+b,'the two groups were just added','Some pupils were counted twice. Take away the real number of pupils.'),sl(U-a,'the number in only one group was found','That is only one part of the groups. Find how many are counted twice when the two group sizes are added.')]});
   return m.ask({context:[`There are ${T} pupils in a class.`,`${a} of them ${S.A} and ${b} of them ${S.B}.`,`${n} of the pupils do neither.`],ask:`How many of the pupils ${S.onlyA}?`,answer:oa,unit:'pupils',
    clue:'The pupils who are in at least one group are the ones in the first group only, plus everyone in the second group.',start:`Find the pupils in at least one group: ${T} − ${n}.`,
    steps:[['Find how many pupils are in at least one of the groups.',`${T} − ${n} = ${U}`],['Pupils in at least one group who are not in the second group are in the first group only.',`${U} − ${b} = ${oa}`]],
    slips:[sl(a,'the whole first group was given','The first group includes pupils who are also in the second group. Take them out.'),sl(T-b,'the pupils who do neither were counted','The pupils who do neither are not in the first group either. Take them away first.')]});
  }},

 {id:'p6-missing-common-multiplier',family:'four-operations:F004',from:[6201],title:'Missing number when the same number is multiplied each time',objective:'Find a missing number in a sum or difference of products that share one factor.',skillIds:['P4.S.MD.02','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(4),r=m.r,n=r.int(12,48),k=r.int(14,40),T=n*k;
   const a=r.int(3,k-4),b=r.int(2,k-a-2);
   if(v===0)return m.ask({show:`${a} × ${n} + □ × ${n} = ${num(T)}`,ask:'Find the missing number.',answer:k-a,
    clue:'Both products have the same multiplier, so the missing number and the other number together make a number of lots of the multiplier.',start:`Find how many ${n}s make ${num(T)}: ${num(T)} ÷ ${n}.`,
    steps:[[`Find how many ${n}s make ${num(T)}.`,`${num(T)} ÷ ${n} = ${k}`],[`${a} lots of ${n} and the missing lots of ${n} together make ${k} lots.`,`${k} ${M} ${a} = ${k-a}`]],
    slips:[sl(k,'only the total number of lots was found',`${k} lots altogether include the ${a} lots already there.`),sl(T-a*n,'the missing product was given',`That is the value of the missing part. The question asks for the number that is multiplied by ${n}.`)]});
   if(v===1)return m.ask({show:`□ × ${n} ${M} ${a} × ${n} = ${num(T)}`,ask:'Find the missing number.',answer:k+a,
    clue:'Both products have the same multiplier. Find how many lots are left after the subtraction.',start:`Find how many ${n}s make ${num(T)}: ${num(T)} ÷ ${n}.`,
    steps:[[`Find how many ${n}s make ${num(T)}.`,`${num(T)} ÷ ${n} = ${k}`],[`${a} lots of ${n} were taken away and ${k} lots are left, so there were more lots to begin with.`,`${k} + ${a} = ${k+a}`]],
    slips:[sl(k-a,'the number of lots was taken away instead of added back','The missing number is the larger one. Add back the lots that were taken away.'),sl(k,'only the number of lots left was found',`${k} lots are what is left after taking away ${a} lots.`)]});
   if(v===2)return m.ask({show:`${a} × ${n} + ${b} × ${n} + □ × ${n} = ${num(T)}`,ask:'Find the missing number.',answer:k-a-b,
    clue:'Every product has the same multiplier, so add up the lots.',start:`Find how many ${n}s make ${num(T)}: ${num(T)} ÷ ${n}.`,
    steps:[[`Find how many ${n}s make ${num(T)}.`,`${num(T)} ÷ ${n} = ${k}`],[`Take away the lots that are already there.`,`${k} ${M} ${a} ${M} ${b} = ${k-a-b}`]],
    slips:[sl(k-a,`only ${a} was taken away`,`Take away ${b} as well.`),sl(k-b,`only ${b} was taken away`,`Take away ${a} as well.`)]});
   return m.ask({show:`${n} × ${a} + ${n} × □ = ${num(T)}`,ask:'Find the missing number.',answer:k-a,
    clue:'The same number is multiplied each time, wherever it is written.',start:`Find how many ${n}s make ${num(T)}: ${num(T)} ÷ ${n}.`,
    steps:[[`Find how many ${n}s make ${num(T)}.`,`${num(T)} ÷ ${n} = ${k}`],['Take away the lots already there.',`${k} ${M} ${a} = ${k-a}`]],
    slips:[sl(k,'only the total number of lots was found',`${k} lots altogether include the ${a} lots already there.`)]});
  }},

 {id:'p6-revenue-split-total',family:'algebra:F032',from:[22737],title:'Money collected when the rest are sold at another price',objective:'Find the money collected from two kinds of sale when only the total number and one number are known, in numbers or with a letter.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(3),r=m.r,[who]=two(r),item=r.pick(['bookmarks','badges','postcards','keychains','mugs']);
   const d=m.until(()=>({N:r.int(9,24),k:r.int(2,10),p:r.int(3,12),q:r.int(2,11)}),x=>x.k<x.N-1&&x.N-x.k!==x.k&&x.p!==x.q&&x.k*2!==x.N);
   const {N,k,p,q}=d,R=N-k;
   if(v===0)return m.ask({context:[`${who} had ${N} ${item}.`,`${who} sold ${k} of them at $${p} each.`,`${who} sold the rest at $${q} each.`],ask:`How much money did ${who} collect?`,answer:k*p+R*q,unit:'$',
    clue:'Find how many were sold at each price, then work out the money from each price.',start:`Find how many were sold at $${q}: ${N} ${M} ${k}.`,
    steps:[['Find how many were sold at the second price.',`${N} ${M} ${k} = ${R}`],[`Money from the first ${k}.`,`${k} × ${p} = ${k*p}`],['Money from the rest.',`${R} × ${q} = ${R*q}`],['Add.',`${k*p} + ${R*q} = ${k*p+R*q}`]],
    slips:[sl(N*q+k*p,'the rest was taken to be all of them',`Only ${R} were sold at $${q}.`),sl(k*p+R,'the rest was not multiplied by its price',`Each of the ${R} sold for $${q}.`)]});
   if(v===1){
    const ans=`$(${k*p} + ${R}f)`;
    return m.choose({context:[`${who} had ${N} ${item}.`,`${who} sold ${k} of them at $${p} each.`,'The rest were sold at $f each.'],ask:`How much money did ${who} collect in terms of f?`,answer:ans,
     clue:'Find the number sold at $f first, then write the money from each price.',start:`The number sold at $f is ${N} ${M} ${k}.`,
     steps:[['Number sold at $f.',`${N} ${M} ${k} = ${R}`],['Money from the first group.',`${k} × ${p} = ${k*p}`],['Money from the rest.',`${R} × f = ${R}f`],['Add.',ans]],
     slips:[sl(`$(${k*p} + ${N}f)`,'the number sold at $f was taken as all of them',`Only ${R} were sold at $f.`),sl(`$(${k*p} + ${k}f)`,'the first number was used again',`The number sold at $f is the rest: ${N} ${M} ${k}.`),sl(`$(${k*p+R}f)`,'the two parts were added as if both had f','The $p each and the $f each are different prices. Keep them apart.'.replace('$p',`$${p}`))]},
     [`$(${k*p} + ${N}f)`,`$(${k*p} + ${k}f)`,`$(${k*p+R}f)`]);
   }
   const ans=`$(${k}f + ${R*q})`;
   return m.choose({context:[`${who} had ${N} ${item}.`,`${who} sold ${k} of them at $f each.`,`${who} sold the rest at $${q} each.`],ask:`How much money did ${who} collect in terms of f?`,answer:ans,
    clue:'Find the number sold at $' + q + ' first, then write the money from each price.',start:`The number sold at $${q} is ${N} ${M} ${k}.`,
    steps:[[`Number sold at $${q}.`,`${N} ${M} ${k} = ${R}`],['Money from the first group.',`${k} × f = ${k}f`],['Money from the rest.',`${R} × ${q} = ${R*q}`],['Add.',ans]],
    slips:[sl(`$(${k}f + ${N*q})`,'the rest was taken as all of them',`Only ${R} were sold at $${q}.`),sl(`$(${N}f + ${R*q})`,'the number sold at $f was taken as all of them',`Only ${k} were sold at $f.`),sl(`$(${k}f + ${q})`,'the rest was not multiplied by its price',`Each of the ${R} sold for $${q}.`)]},
    [`$(${k}f + ${N*q})`,`$(${N}f + ${R*q})`,`$(${k}f + ${q})`]);
  }},

 {id:'p6-scaled-then-reduced',family:'algebra:F033',from:[22745],title:'One amount a number of times as many, another a set amount fewer',objective:'Find a difference, a total or an expression when one amount is a multiple of another and a third is a set amount less than that.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(4),r=m.r,[a,b,c]=names3(r),item=r.pick(['stickers','marbles','stamps','beads']);
   const d=m.until(()=>{const k=r.pick([2,3,4]),h=r.int(12,50),dd=r.int(5,(k-1)*h-4);return {k,h,dd};},x=>x.k*x.h-x.dd>x.h&&(v!==1||((2*x.k+1)*x.h-x.dd)%3===0));
   const {k,h,dd}=d,second=k*h,third=second-dd,times=k===2?'twice as many':`${k} times as many`;
   const story=(hh:string)=>[`${a} has ${hh} ${item}.`,`${b} has ${times} ${item} as ${a}.`,`${c} has ${dd} fewer ${item} than ${b}.`];
   const co=k-1,diff=`(${co===1?'':co}h ${M} ${dd})`,total=`(${2*k+1}h ${M} ${dd})`;
   if(v===0)return m.ask({context:story(String(h)),ask:`How many more ${item} does ${c} have than ${a}?`,answer:third-h,unit:item,
    clue:'Find each person’s number in turn. The third person depends on the second.',start:`${b} has ${k} × ${h} ${item}.`,
    steps:[[`Find ${b}’s number.`,`${k} × ${h} = ${second}`],[`Find ${c}’s number.`,`${second} ${M} ${dd} = ${third}`],[`Find the difference.`,`${third} ${M} ${h} = ${third-h}`]],
    slips:[sl(second-h,`${dd} was not taken away`,`${c} has ${dd} fewer than ${b}.`),sl(third,`${c}’s number was given`,`Take away ${a}’s ${item} to find the difference.`)]});
   if(v===1){const tot=h+second+third;return m.ask({context:story(String(h)),ask:`What is the average number of ${item} the three children have?`,answer:tot/3,unit:item,
    clue:'Find the total, then divide by the number of children.',start:`${b} has ${k} × ${h} ${item}.`,
    steps:[[`Find ${b}’s number.`,`${k} × ${h} = ${second}`],[`Find ${c}’s number.`,`${second} ${M} ${dd} = ${third}`],['Add the three numbers.',`${h} + ${second} + ${third} = ${tot}`],['Divide by 3.',`${tot} ÷ 3 = ${tot/3}`]],
    slips:[sl(tot,'the total was not divided by 3','Average means sharing the total equally between the 3 children.'),sl((h+second+second)/3,`${dd} was not taken away`,`${c} has ${dd} fewer than ${b}.`)]});}
   if(v===2){
    const w=[`(${k}h ${M} ${dd})`,`(${co===1?'':co}h + ${dd})`,`(${k+1}h ${M} ${dd})`];
    return m.choose({context:story('h'),ask:`How many more ${item} does ${c} have than ${a}? Give your answer in terms of h.`,answer:diff,
     clue:'Write each person’s number using h. Then take away the smallest.',start:`${b} has ${k} × h, which is ${k}h.`,
     steps:[[`${b}’s number.`,`${k} × h = ${k}h`],[`${c}’s number.`,`${k}h ${M} ${dd}`],['Take away '+a+'’s number.',`${k}h ${M} ${dd} ${M} h = ${co===1?'':co}h ${M} ${dd}`]],
     slips:[sl(w[0],`${a}’s number was not taken away`,`Find how many more than ${a}. Take away h.`),sl(w[1],`${dd} was added`,`${c} has fewer than ${b}, so take away ${dd}.`)]},w);
   }
   const w=[`(${3*k}h ${M} ${dd})`,`(${2*k+1}h + ${dd})`,`(${2*k}h ${M} ${dd})`];
   return m.choose({context:story('h'),ask:`How many ${item} do the three children have altogether? Give your answer in terms of h.`,answer:total,
    clue:'Write each person’s number using h, then add them.',start:`${b} has ${k} × h, which is ${k}h.`,
    steps:[[`${b}’s number.`,`${k} × h = ${k}h`],[`${c}’s number.`,`${k}h ${M} ${dd}`],['Add the three numbers.',`h + ${k}h + ${k}h ${M} ${dd} = ${2*k+1}h ${M} ${dd}`]],
    slips:[sl(w[2],`${a}’s h was left out`,`Add ${a}’s h too: there are three children.`),sl(w[1],`${dd} was added`,`${c} has fewer than ${b}, so take away ${dd}.`)]},w);
  }},

 {id:'p6-unequal-members-allocation',family:'whole-numbers:F023',from:[54487],title:'Unequal numbers of two groups who receive different amounts',objective:'Find how many people there are when two groups get different amounts and one group has more members than the other.',skillIds:['P4.S.MD.03','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,item=r.pick(['sweets','stickers','stamps','pencils','marbles']);
   const [g1s,g1p,g2s,g2p]=r.pick([['boy','boys','girl','girls'],['man','men','woman','women'],['adult','adults','child','children']]);
   const d=m.until(()=>{const x=r.int(2,9),y=r.int(2,9),few=r.int(8,40),dd=r.int(4,20),moreIsFirst=r.int(0,1)===1;return {x,y,few,dd,moreIsFirst};},z=>z.x!==z.y);
   const {x,y,few,dd,moreIsFirst}=d;
   const c1=moreIsFirst?few+dd:few,c2=moreIsFirst?few:few+dd,T=c1*x+c2*y;
   const moreName=moreIsFirst?g1p:g2p,lessName=moreIsFirst?g2p:g1p,extra=moreIsFirst?dd*x:dd*y,pair=x+y;
   const common={context:[`${num(T)} ${item} were given to some ${g1p} and ${g2p}.`,`Each ${g1s} got ${x} ${item} and each ${g2s} got ${y} ${item}.`,`There were ${dd} more ${moreName} than ${lessName}.`]};
   const steps:[string,string][]=[[`Find the ${item} given to the ${dd} extra ${moreName}.`,`${dd} × ${moreIsFirst?x:y} = ${extra}`],[`The ${item} that are left go to equal numbers of ${g1p} and ${g2p}.`,`${num(T)} ${M} ${extra} = ${num(T-extra)}`],[`One ${g1s} and one ${g2s} get ${pair} ${item} together. Find the number of pairs.`,`${num(T-extra)} ÷ ${pair} = ${few}`]];
   const slips=[sl(Math.round(T/pair),'the extra amount was not taken away first',`The ${dd} extra ${moreName} got ${item} as well. Take those away first.`),sl(2*few,`the ${dd} extra were left out`,`There were ${dd} more ${moreName}. Add them.`)];
   const clue='Take away the share of the extra people, and the rest can be shared out in equal pairs.';
   if(v===0)return m.ask({...common,ask:'How many people were there altogether?',answer:2*few+dd,unit:'people',clue,start:`The extra ${moreName} got ${dd} × ${moreIsFirst?x:y} ${item}.`,steps:[...steps,['The pairs plus the extra people.',`${few} + ${few} + ${dd} = ${2*few+dd}`]],slips});
   if(v===1)return m.ask({...common,ask:`How many ${moreName} were there?`,answer:few+dd,unit:moreName,clue,start:`The extra ${moreName} got ${dd} × ${moreIsFirst?x:y} ${item}.`,steps:[...steps,[`There are ${dd} more ${moreName}.`,`${few} + ${dd} = ${few+dd}`]],slips:[sl(few,`the number of ${lessName} was given`,`That is the number of ${lessName}. There are ${dd} more ${moreName}.`),sl(2*few+dd,'the number of people altogether was given',`The question asks only for the ${moreName}.`)]});
   return m.ask({...common,ask:`How many ${lessName} were there?`,answer:few,unit:lessName,clue,start:`The extra ${moreName} got ${dd} × ${moreIsFirst?x:y} ${item}.`,steps,slips:[sl(few+dd,`the number of ${moreName} was given`,`That is the number of ${moreName}. There are ${dd} more ${moreName}.`),sl(Math.round(T/pair),'the extra amount was not taken away first',`The ${dd} extra ${moreName} got ${item} as well. Take those away first.`)]});
  }},

 {id:'p6-fewest-packs-sizes',family:'whole-numbers:F007',from:[7270],title:'Packing exactly into boxes of three sizes',objective:'Find the fewest or most boxes needed to pack an exact total when boxes come in three sizes and every box is full.',skillIds:['P4.S.MD.03','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,item=r.pick(['clips','marbles','beads','cards','stickers']);
   const dp=(T:number,sizes:number[],pick:'min'|'max')=>{const best:(number|null)[]=Array(T+1).fill(null);best[0]=0;for(let t=1;t<=T;t++)for(const s of sizes)if(t>=s&&best[t-s]!==null){const c=best[t-s]!+1,cur=best[t];if(cur===null||(pick==='min'?c<cur:c>cur))best[t]=c;}return best[T];};
   const d=m.until(()=>({sizes:r.pick([[2,3,6],[3,4,8],[2,5,10],[4,5,10],[3,5,9],[2,4,5],[3,6,10]]),T:r.int(30,75)}),x=>{const need=v===1?x.sizes.reduce((a,b)=>a+b,0):0,rest=x.T-need;return rest>=x.sizes[0]&&dp(rest,x.sizes,'min')!==null&&(dp(rest,x.sizes,'min') as number)>=4&&dp(rest,x.sizes,'min')!==dp(rest,x.sizes,'max');});
   const {sizes,T}=d,[s,md,l]=sizes,must=v===1,need=must?s+md+l:0,rest=T-need,most=v===2,ans=(dp(rest,sizes,most?'max':'min') as number)+(must?3:0);
   const greedy=(()=>{let t=rest,c=0;for(const z of [l,md,s]){c+=Math.floor(t/z);t%=z;}return t===0?c+(must?3:0):null;})();
   const best=ans-(must?3:0);
   let mix:[number,number,number]|null=null;
   for(let i=0;i*s<=rest&&!mix;i++)for(let j=0;i*s+j*md<=rest&&!mix;j++){const left=rest-i*s-j*md;if(left>=0&&left%l===0&&i+j+left/l===best)mix=[i,j,left/l];}
   const [ci,cj,ck]=mix!;
   const ctx=[`There are ${T} ${item}.`,`They are packed into small, medium and large boxes. A small box holds ${s}, a medium box holds ${md} and a large box holds ${l}.`,`Every box is full and none is left over. ${must?'At least one box of each size is used.':'Not every size has to be used.'}`];
   const steps:[string,string][]=[];
   if(must)steps.push(['Use one box of each size first.',`${s} + ${md} + ${l} = ${need}`],[`Find how many ${item} are still to be packed.`,`${T} ${M} ${need} = ${rest}`]);
   steps.push(most?[`Use as many small boxes as possible, then change some boxes for larger ones until the total is exact. This mix works.`,`${ci} × ${s} + ${cj} × ${md} + ${ck} × ${l} = ${rest}`]:[`Use as many large boxes as possible, then change some boxes for smaller ones until the total is exact. This mix works.`,`${ci} × ${s} + ${cj} × ${md} + ${ck} × ${l} = ${rest}`],[`Count the boxes. No other mix of boxes can use ${most?'more':'fewer'}.`,`${ci} + ${cj} + ${ck} = ${best}`]);
   if(must)steps.push(['Add the three boxes used first.',`${best} + 3 = ${ans}`]);
   const slips=[];
   if(greedy!==null&&greedy!==ans)slips.push(sl(greedy,'the large boxes were used first with no change of sizes',`That works only if it packs the ${item} exactly. Check whether a different mix needs fewer boxes.`));
   slips.push(sl(Math.ceil(T/(most?s:l)),`the ${item} were divided by one box size`,'Every box must be full, so the sizes must add to the total exactly.'));
   return m.ask({context:ctx,ask:`What is the ${most?'greatest':'least'} number of boxes that can be used?`,answer:ans,unit:'boxes',
    clue:most?'More boxes means smaller boxes, so start with the smallest boxes and adjust.':'Fewer boxes means larger boxes, so start with the largest boxes and adjust.',start:must?`Take one box of each size first: ${s} + ${md} + ${l}.`:`Start with as many ${most?'small':'large'} boxes (${most?s:l} each) as possible.`,
    steps,slips});
  }},

 {id:'p6-mistaken-divisor',family:'four-operations:F008',from:[16787],title:'Divided by the wrong number',objective:'Work back from an answer found with the wrong divisor to the number, then use the right divisor.',skillIds:['P4.S.MD.03','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,[who]=two(r);
   const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
   const d=m.until(()=>({d1:r.int(2,12),d2:r.int(2,12),k:r.int(1,30)}),x=>{if(x.d1===x.d2)return false;const l=x.d1*x.d2/gcd(x.d1,x.d2),N=l*x.k;return N>=120&&N<=2400&&N/x.d1>=10&&N/x.d2>=10;});
   const {d1,d2}=d,l=d1*d2/gcd(d1,d2),N=l*d.k,q1=N/d1,c=N/d2;
   const ctx=[`${who} had to divide a number by ${d2}.`,`By mistake, ${who} divided the number by ${d1} and got ${num(q1)}.`];
   const first:[string,string]=['Work back to the number by multiplying.',`${num(q1)} × ${d1} = ${num(N)}`];
   const clue='Undo the wrong division first to get back to the number.';
   if(v===0)return m.ask({context:ctx,ask:`What should ${who}’s answer be?`,answer:c,clue,start:`Multiply ${num(q1)} by ${d1}.`,steps:[first,['Now divide by the right number.',`${num(N)} ÷ ${d2} = ${num(c)}`]],
    slips:[sl(N,'the number was given','That is the number that was divided. Divide it by '+d2+'.'),sl(q1*d2,`${num(q1)} was multiplied by ${d2}`,`Undo the wrong division: multiply by ${d1}, then divide by ${d2}.`),sl(q1,'the wrong answer was given','That answer came from the mistake. Use the right divisor.')]});
   if(v===1)return m.ask({context:ctx,ask:`What was the number ${who} had to divide?`,answer:N,clue,start:`Multiply ${num(q1)} by ${d1}.`,steps:[first,[`This is the number ${who} had to divide.`,`${num(N)}`]],
    slips:[sl(c,'the correct answer was given','The question asks for the number that was divided, not the right answer.'),sl(q1*d2,`${num(q1)} was multiplied by ${d2}`,`The mistake was dividing by ${d1}. Undo that, so multiply by ${d1}.`)]});
   return m.ask({context:ctx,ask:`What is the difference between the correct answer and ${who}’s answer?`,answer:Math.abs(c-q1),clue,start:`Multiply ${num(q1)} by ${d1}.`,steps:[first,['Divide by the right number.',`${num(N)} ÷ ${d2} = ${num(c)}`],['Find the difference.',`${num(Math.max(c,q1))} ${M} ${num(Math.min(c,q1))} = ${num(Math.abs(c-q1))}`]],
    slips:[sl(N-q1,'the number was used instead of the right answer','Divide the number by '+d2+' first.'),sl(c,'the correct answer was given','The question asks for the difference between the two answers.')]});
  }},

 {id:'p6-container-common-mass',family:'algebra:F027',from:[46593],title:'Identical containers with contents that differ',objective:'Use the difference in total mass and how many times as heavy the contents are to find the contents and the mass of the empty container.',skillIds:['P6.S.RATIO.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,[a,b]=two(r),[cont,stuff]=r.pick([['box','clothes'],['bag','books'],['basket','fruit'],['crate','toys']]);
   const d=m.until(()=>({c:r.int(3,25),t:r.int(1,10),k:r.int(2,4)}),x=>x.c>x.t);
   const {c,t,k}=d,g1=t+c,g2=t+k*c,times=k===2?'twice as heavy as':`${k} times as heavy as`;
   const ctx=[`${a} packs ${stuff} into a ${cont}. The ${cont} and the ${stuff} have a mass of ${g1} kg.`,`${b} packs ${stuff} into an identical ${cont}. The ${cont} and the ${stuff} have a mass of ${g2} kg.`,`${b}’s ${stuff} are ${times} ${a}’s ${stuff}.`];
   const steps:[string,string][]=[['The two empty containers have the same mass, so the difference in total mass is the difference between the contents.',`${g2} ${M} ${g1} = ${g2-g1}`],[`${b}’s ${stuff} are ${k} units and ${a}’s are 1 unit, so the difference is ${k-1} ${k-1===1?'unit':'units'}.`,`${g2-g1} ÷ ${k-1} = ${c}`]];
   const clue='The two containers have the same mass, so the difference in total mass comes only from the contents.';
   if(v===0)return m.ask({context:ctx,ask:`What is the mass of the empty ${cont}?`,answer:t,unit:'kg',clue,start:`Find ${g2} ${M} ${g1}.`,steps:[...steps,[`Take ${a}’s ${stuff} away from ${a}’s total.`,`${g1} ${M} ${c} = ${t}`]],
    slips:[sl(c,`${a}’s ${stuff} were given`,`That is the mass of ${a}’s ${stuff}. Take it away from ${g1} kg.`),sl(g2-g1,'the difference was given',`The difference is ${k-1} ${k-1===1?'unit':'units'} of ${stuff}.`)]});
   if(v===1)return m.ask({context:ctx,ask:`What is the mass of ${a}’s ${stuff}?`,answer:c,unit:'kg',clue,start:`Find ${g2} ${M} ${g1}.`,steps,
    slips:[sl(g2-g1,'the difference was given',`The difference is ${k-1} ${k-1===1?'unit':'units'} of ${stuff}, not 1 unit.`),sl(g1/2,'the total was halved','The two totals are not equal, and each includes the container.')]});
   return m.ask({context:ctx,ask:`What is the mass of ${b}’s ${stuff}?`,answer:k*c,unit:'kg',clue,start:`Find ${g2} ${M} ${g1}.`,steps:[...steps,[`${b}’s ${stuff} are ${k} times as heavy.`,`${k} × ${c} = ${k*c}`]],
    slips:[sl(c,`${a}’s ${stuff} were given`,`${b}’s ${stuff} are ${k} times as heavy.`),sl(g2,'the total mass was given','That includes the container. Take the container away.')]});
  }},

 {id:'p6-multiples-from-difference',family:'algebra:F020',from:[28198],title:'Different numbers of identical groups with a known difference',objective:'Use the known difference and the difference in the number of groups to find the size of one group and the amounts.',skillIds:['P6.S.RATIO.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),r=m.r,[A,B]=two(r),[box,boxes,thing]=r.pick([['box of pencils','boxes of pencils','pencils'],['packet of sweets','packets of sweets','sweets'],['bag of marbles','bags of marbles','marbles'],['tray of eggs','trays of eggs','eggs']]);
   const d=m.until(()=>({p:r.int(4,9),q:r.int(2,6),u:r.int(4,30)}),x=>x.q<x.p);
   const {p,q,u}=d,e=p-q,D=e*u;
   const ctx=[`Every ${box} has the same number of ${thing}.`,`${A} has ${p} ${boxes} and ${B} has ${q} ${boxes}.`,`${A} has ${D} more ${thing} than ${B}.`];
   const step1:[string,string]=[`${A} has ${e} more ${boxes} than ${B}, which hold ${D} ${thing}. Find the number in one.`,`${D} ÷ ${e} = ${u}`];
   const clue='The difference in the number of groups holds the difference in the number of items.';
   if(v===0)return m.ask({context:ctx,ask:`How many ${thing} does ${B} have?`,answer:q*u,unit:thing,clue,start:`Find the difference in the number of ${boxes}: ${p} ${M} ${q}.`,steps:[step1,[`${B} has ${q} ${boxes}.`,`${q} × ${u} = ${q*u}`]],
    slips:[sl(D,'the difference was given',`That is how many more ${A} has. Find how many one holds first.`),sl(u,'the number in one group was given',`${B} has ${q} ${boxes}.`)]});
   if(v===1)return m.ask({context:ctx,ask:`How many ${thing} does ${A} have?`,answer:p*u,unit:thing,clue,start:`Find the difference in the number of ${boxes}: ${p} ${M} ${q}.`,steps:[step1,[`${A} has ${p} ${boxes}.`,`${p} × ${u} = ${p*u}`]],
    slips:[sl(D+u*(q-1),'the working was not completed',`${A} has ${p} ${boxes}.`),sl(q*u,`${B}’s number was given`,`The question asks about ${A}.`)]});
   if(v===2)return m.ask({context:ctx,ask:`How many ${thing} are in one ${box.split(' of ')[0]}?`,answer:u,unit:thing,clue,start:`Find the difference in the number of ${boxes}: ${p} ${M} ${q}.`,steps:[step1,[`So one ${box} holds this many ${thing}.`,`${u}`]],
    slips:[sl(D,'the difference was given',`The difference is for ${e} ${e===1?'box':'boxes'}, not 1.`),sl(D/p,`the difference was shared among ${A}’s ${boxes}`,`Divide by the difference in the number of ${boxes}, which is ${p} ${M} ${q}.`)]});
   return m.ask({context:ctx,ask:`How many ${thing} do they have altogether?`,answer:(p+q)*u,unit:thing,clue,start:`Find the difference in the number of ${boxes}: ${p} ${M} ${q}.`,steps:[step1,[`They have this many ${boxes} altogether.`,`${p} + ${q} = ${p+q}`],['Multiply.',`${p+q} × ${u} = ${(p+q)*u}`]],
    slips:[sl(D+q*u,'only part of the working was done',`Find how many one holds, then multiply by the number of ${boxes} altogether.`),sl(p*u,`only ${A}’s ${thing} were counted`,`Add ${B}’s ${thing} too.`)]});
  }},

 {id:'p6-opposite-sides-letters',family:'algebra:F009',from:[12157],title:'A rectangle with letters on opposite sides',objective:'Use equal opposite sides to find a letter, then use it to find another side or the perimeter.',skillIds:['P6.S.ALG.04','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),r=m.r,L=r.pick(['x','y','n']);
   const d=m.until(()=>{const y=r.int(3,14),a=r.int(3,7),c=r.int(1,a-1),b=r.int(2,20),e=r.int(2,6),f=r.int(1,e*y-3);return {y,a,c,b,e,f};},z=>z.a-z.c>=1&&z.e*z.y-z.f>=3);
   const {y,a,c,b,e,f}=d,dd=b+(a-c)*y,AB=a*y+b,BC=e*y-f,top=r.int(0,1)===0;
   const ex=(k:number,s:number)=>`(${k===1?'':k}${L} ${s<0?M:'+'} ${Math.abs(s)})`;
   const eAB=top?ex(a,b):ex(c,dd),eDC=top?ex(c,dd):ex(a,b),eBC=ex(e,-f);
   const W=12,H=6;
   const pic=figure(`A rectangle ABCD. AB is the top side, DC is the bottom side and BC is the right side. AB = ${eAB} m, DC = ${eDC} m and BC = ${eBC} m.`,[
    {k:'poly',p:rect(0,0,W,H)},{k:'side',a:[0,H],b:[W,H],t:`${eAB} m`},{k:'side',a:[0,0],b:[W,0],t:`${eDC} m`,flip:true},{k:'side',a:[W,0],b:[W,H],t:`${eBC} m`,flip:true},
    {k:'text',at:[0,H],t:'A',dx:-12,dy:-12},{k:'text',at:[W,H],t:'B',dx:12,dy:-12},{k:'text',at:[W,0],t:'C',dx:12,dy:12},{k:'text',at:[0,0],t:'D',dx:-12,dy:12}],'Not drawn to scale');
   const ctx=['ABCD is a rectangle.',`AB = ${eAB} m, DC = ${eDC} m and BC = ${eBC} m.`];
   const same=`${a}${L} + ${b} = ${c===1?'':c}${L} + ${dd}`,nameA=top?'AB':'DC',nameC=top?'DC':'AB',abStep=top?`${a} × ${y} + ${b} = ${AB}`:`${c} × ${y} + ${dd} = ${AB}`;
   const first:[string,string][]=[[`Opposite sides of a rectangle are equal, so ${nameA} = ${nameC}.`,same],[`${nameA} has ${a-c} more ${L}${a-c===1?'':'’s'} and ${dd-b} less in the number part. So those ${a-c} ${L}${a-c===1?'':'’s'} make up the difference of ${dd-b}.`,`${dd} ${M} ${b} = ${dd-b}`],[`Find the value of ${L}.`,`${dd-b} ÷ ${a-c} = ${y}`]];
   const clue='Opposite sides of a rectangle are equal, so the two expressions for them are equal.';
   const start=`Write the two expressions for the opposite sides AB and DC as equal.`;
   if(v===1)return m.ask({picture:pic,context:ctx,ask:`Find the value of ${L}.`,answer:y,clue,start,steps:first,
    slips:[sl(dd-b,`the difference was not divided by ${a-c}`,`${a-c} ${L}s make that difference. Divide by ${a-c}.`),sl(dd+b,'the two numbers were added','Take the smaller number from the larger number.')]});
   if(v===0)return m.ask({picture:pic,context:ctx,ask:'Find the length of BC.',answer:BC,unit:'m',clue,start,steps:[...first,['Put it into BC.',`${e} × ${y} ${M} ${f} = ${BC}`]],
    slips:[sl(y,`the value of ${L} was given`,`The question asks for the length of BC. Put ${L} = ${y} into BC.`),sl(AB,'the length of AB was given','Find BC, not AB.')]});
   return m.ask({picture:pic,context:ctx,ask:'Find the perimeter of the rectangle.',answer:2*(AB+BC),unit:'m',clue,start,steps:[...first,['Find AB.',abStep],['Find BC.',`${e} × ${y} ${M} ${f} = ${BC}`],['Add two sides and double.',`2 × (${AB} + ${BC}) = ${2*(AB+BC)}`]],
    slips:[sl(AB+BC,'only two sides were added','A rectangle has four sides. Double the sum.'),sl(2*AB+BC,'only the length was doubled','Double the breadth too.')]});
  }},
];
export default define(6,PATTERNS);
