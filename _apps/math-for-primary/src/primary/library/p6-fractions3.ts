import {define,type Maker,type Pattern} from './define';
import {fraction,gcd,lcm,mixed,num,two,NAMES} from '../core/kit';

type F=[number,number];
const simple={requireSimplified:true};
const f=([a,b]:F)=>`${a}/${b}`;
const slip=(value:string|number,s:string,say:string)=>({value,slip:s,say});
/** A proper fraction in simplest form. */
const proper=(m:Maker,dens=[3,4,5,6,7,8]):F=>{const d=m.r.pick(dens),n=m.r.pick(Array.from({length:d-1},(_,i)=>i+1).filter(x=>gcd(x,d)===1));return [n,d];};
const eq=(n:number,d:number)=>{const s=fraction(n,d);return s===`${n}/${d}`?s:`${n}/${d} = ${s}`;};
const red=(n:number,d:number):F=>{const g=gcd(n,d)||1;return [n/g,d/g];};
const rt=(...v:number[])=>{const g=v.reduce((a,b)=>gcd(a,b));return v.map(x=>x/g).join(' : ');};
const FRAC=['P5.S.FRAC.05','P5.S.FRAC.06'];

const PATTERNS:Pattern[]=[
 {id:'p6-decimal-tenths-factors',family:'decimals:F006',from:[18362,92932],title:'Multiply tenths and find missing decimal factors',objective:'Multiply decimals in tenths, divide by a product of decimals, or find a missing factor.',skillIds:['P4.S.DEC.06','P5.S.DEC.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const a=m.r.int(2,9),b=m.r.int(2,9),ans=a*b/100;
    return m.ask({ask:`Find the value of ${a} tenths × ${b} tenths. Give your answer as a decimal.`,answer:ans,
     clue:'Write each number of tenths as a decimal. Then multiply the decimals.',start:`${a} tenths is ${a/10} and ${b} tenths is ${b/10}.`,
     steps:[['Write each number of tenths as a decimal.',`${a} tenths = ${a/10} and ${b} tenths = ${b/10}`],['Multiply as whole numbers first.',`${a} × ${b} = ${a*b}`],['Each decimal has 1 decimal place, so the answer has 2 decimal places.',`${a/10} × ${b/10} = ${ans}`]],
     slips:[slip(a*b/10,'only 1 decimal place was kept','Each number has 1 decimal place. Count 2 decimal places in all.'),slip(a*b,'the decimal point was left out','Write each number of tenths as a decimal first.')]});}
   if(v===1){
    const a=m.r.int(2,9),b=m.r.int(2,9),q=m.r.int(2,40),prod=a*b/100,dividend=q*a*b/100;
    return m.ask({ask:`Find the value of ${num(dividend)} ÷ (${a/10} × ${b/10}).`,answer:q,
     clue:'Work out the bracket first. Then divide by the answer.',start:`Multiply ${a/10} by ${b/10}.`,
     steps:[['Work out the bracket first.',`${a/10} × ${b/10} = ${prod}`],['Divide by the answer.',`${num(dividend)} ÷ ${prod} = ${q}`]],
     slips:[slip(q*b/10,'the number was divided by the first decimal only',`Divide by the whole bracket, ${prod}.`)]});}
   const d=m.r.pick([0.04,0.05,0.25,0.5,0.8,0.12,0.15,0.2,0.6]);
   const N=m.until(()=>m.r.int(3,120),x=>{const n=x/d;return Math.abs(n-Math.round(n))<1e-9&&n>=20&&n<=2000;}),n=Math.round(N/d);
   return m.ask({ask:`${d} × □ has the same value as ${N}. Find the missing number.`,answer:n,
    clue:'Divide the product by the factor you know.',start:`The missing number is ${N} ÷ ${d}.`,
    steps:[['Divide the product by the known factor.',`${N} ÷ ${d} = ${n}`],['Check by multiplying.',`${d} × ${n} = ${N}`]],
    slips:[slip(Number((N*d).toFixed(6)),'the numbers were multiplied','The missing number is multiplied by the decimal to make the product. Divide to find it.')]});
  }},
 {id:'p6-cuts-then-pieces',family:'fractions:F008',from:[24239,13279],title:'Ribbon cut earlier, then the rest cut again',objective:'Take away the length already cut off, then use the length that is left.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[who]=two(m.r),stuff=m.r.pick(['ribbon','rope','tape','string']);
   const o=m.until(()=>{const d1=m.r.pick([2,3,4,5,6,8]),d2=m.r.pick([2,3,4,5,6,8]),a=proper(m,[d1])[0],b=proper(m,[d2])[0],Lw=m.r.int(2,6),n1=m.r.int(2,6),D=lcm(d1,d2);
    const cut=n1*a*D/d1,remU=Lw*D-cut,bu=b*D/d2;return {d1,d2,a,b,Lw,n1,D,cut,remU,bu,k:Math.floor(remU/bu)};},
    x=>x.remU>0&&x.remU%x.bu!==0&&x.k>=3&&x.k<=16&&(v===0||x.remU%x.D!==0));
   const {d1,d2,a,b,Lw,n1,D,cut,remU,bu,k}=o,p1=`${a}/${d1}`,p2=`${b}/${d2}`;
   const first=[`${who} had a roll of ${stuff} ${Lw} m long.`,`${who} cut off ${n1} pieces, each ${p1} m long.`];
   const cutStep:[string,string]=['Find the length cut off at first.',`${n1} × ${p1} = ${mixed(cut,D)} m`],leftStep:[string,string]=['Take it away from the whole length to find the length left.',`${Lw} − ${mixed(cut,D)} = ${mixed(remU,D)} m`];
   if(v===0)
    return m.ask({ask:`At most, how many new pieces could ${who} cut?`,answer:k,unit:'pieces',context:[...first,`The rest of the ${stuff} was cut into new pieces, each ${p2} m long.`],
     clue:'Take away the length already cut off. Then see how many of the new pieces fit into what is left.',start:`First find how long the ${n1} pieces are together.`,
     steps:[cutStep,leftStep,['Divide the length left by the length of each new piece.',`${mixed(remU,D)} ÷ ${p2} = ${mixed(remU*d2,D*b)}`],['Only whole pieces can be cut, so leave out the part of a piece.',`${k} pieces`]],
     slips:[slip(k+1,'the part of a piece was counted','Only whole pieces count. Leave out the part of a piece.'),slip(Math.floor(Lw*D/bu),'the pieces cut off at first were not taken away',`The ${n1} pieces were cut off first. Take their length away before dividing.`)]});
   return m.ask({ask:`How long is the ${stuff} that is left?`,answer:mixed(remU,D),unit:'m',extra:{requireSimplified:true,...(remU>D?{requireMixed:true}:{})},context:first,
    clue:'Find the length of all the pieces cut off. Take it away from the whole length.',start:`Multiply ${n1} by ${p1}.`,
    steps:[cutStep,leftStep],
    slips:[slip(mixed(cut,D),'the length cut off was given','That is the length that was cut off. Take it away from the whole length.')]});
  }},
 {id:'p6-first-use-from-later',family:'fractions:F022',from:[3341,57998],title:'The first use found from the later use and what is left',objective:'Add the later use to what is left, work back to the whole, then find the first use or all that was used.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),money=m.r.pick([0,0,1])===1;
   const things=[{n:'flour',pack:'packet of flour',one:'to bake cookies',two:'to bake tarts'},{n:'rice',pack:'bag of rice',one:'to cook dinner',two:'to make fried rice'},{n:'sugar',pack:'tub of sugar',one:'to make cakes',two:'to make syrup'}];
   const t=m.r.pick(things),goods=m.r.pick(['a jacket','a bag','a game','a book set']),later=m.r.pick(['a shirt','lunch','a cap','stationery']),s=money?1:10;
   const {b,a,k,X,Y}=m.until(()=>{const [a,b]=proper(m,[4,5,6,8,10]),k=s*m.r.int(money?4:3,money?30:25),rem=(b-a)*k,Y=s*m.r.int(1,rem/s-1);return {a,b,k,X:rem-Y,Y};},o=>o.X>=s&&o.Y>=s&&o.b-o.a>=2);
   const W=b*k,first=a*k,sentence1=money?`${who} spent ${a}/${b} of ${who}’s money on ${goods}.`:`${who} used ${a}/${b} of a ${t.pack} ${t.one}.`;
   const ctx=money?[sentence1,`Then ${who} spent $${X} on ${later}.`,`In the end, ${who} had $${Y} left.`]:[sentence1,`Then ${who} used ${num(X)} g of the ${t.n} ${t.two}.`,`In the end, ${num(Y)} g of the ${t.n} was left.`];
   const u=(n:number)=>money?`$${num(n)}`:`${num(n)} g`;
   const ask=v===0?(money?`How much money did ${who} spend on ${goods}?`:`What mass of ${t.n} was used ${t.one}?`):(money?`How much money did ${who} spend in all?`:`What was the total mass of ${t.n} used?`);
   const steps:[string,string][]=[['Add the later use and what is left. This is what remained after the first use.',`${u(X)} + ${u(Y)} = ${u(X+Y)}`],[`${b-a}/${b} of the whole remained. Find 1/${b} of the whole.`,`${num(X+Y)} ÷ ${b-a} = ${num(k)}`]];
   if(v===0)steps.push([`Find ${a}/${b} of the whole.`,`${a} × ${num(k)} = ${u(first)}`]);else steps.push(['Find the whole.',`${b} × ${num(k)} = ${u(W)}`],['Take away what was left to find how much was used.',`${u(W)} − ${u(Y)} = ${u(W-Y)}`]);
   return m.ask({ask,answer:v===0?first:W-Y,unit:money?'dollars':'g',context:ctx,
    clue:'What was left after the first use is the later use and the amount left, added together. It is a fraction of the whole.',start:`The first use left ${b-a}/${b} of the whole.`,steps,
    slips:v===0?[slip(W,'the whole was given','That is the whole amount. The question asks about the first use only.'),slip(X+Y,'the amount after the first use was given','That is what remained after the first use. Work back to the whole first.')]:[slip(first,'only the first use was found','That is only the first use. Add the later use too.'),slip(W,'the whole was given','That is the amount at first. Take away what was left.')]});
  }},
 {id:'p6-unchanged-group-total',family:'fractions:F041',from:[54492,16769],title:'A group that does not change, before and after',objective:'Use the group that stays the same to link a fraction at first with a fraction after a change.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3);
   if(v===1){
    const who=m.r.pick(NAMES),[c,d]=m.r.pick<F>([[2,5],[3,5],[3,7],[3,8],[2,7],[4,9],[3,10],[5,12]]),j=m.r.int(1,d-c-1),kk=m.r.pick([20,40,50,60,80,100,120,150,200]),W=c*kk,R=j*kk,Fin=d*kk,ans=fraction(j,d);
    return m.ask({ask:'What fraction of all the marbles were red in the end?',answer:ans,extra:simple,context:[`${who} had ${num(W)} white marbles and some black marbles.`,`Then ${who} bought ${num(R)} red marbles.`,`After that, ${c}/${d} of all the marbles were white.`],
     clue:'The number of white marbles did not change. Use it to find all the marbles in the end.',start:`${num(W)} white marbles are ${c}/${d} of all the marbles in the end.`,
     steps:[[`Find 1/${d} of the marbles in the end.`,`${num(W)} ÷ ${c} = ${num(kk)}`],['Find all the marbles in the end.',`${d} × ${num(kk)} = ${num(Fin)}`],['Write the red marbles as a fraction of all the marbles.',`${num(R)}/${num(Fin)} = ${ans}`]],
     slips:[slip(fraction(R,W),'red was compared with white','That compares the red marbles with the white ones. The question asks about all the marbles.'),slip(fraction(R,Fin-R),'red was compared with the other marbles','That compares the red marbles with the rest. Divide by all the marbles.')]});}
   const join=v===2,o=m.until(()=>{const q=m.r.pick([3,4,5,6,8]),p=proper(m,[q])[0],kk2=m.r.int(2,12),T=q*kk2,unch=join?p*kk2:(q-p)*kk2,L=m.r.int(2,join?12:Math.max(2,p*kk2-1)),Fin=join?T+L:T-L,[r,s]=red(unch,Fin);
    return {q,p,T,unch,L,Fin,r,s,gu:lcm(join?p:q-p,r),pp:join?p:q-p};},x=>x.s<=12&&x.s>x.r&&x.unch%x.gu===0&&x.Fin>x.unch&&x.T>x.unch&&x.T>=18);
   const {q,p,T,L,r,s,gu,pp,unch,Fin}=o,t1=gu/pp*q,t2=gu/r*s;
   const ctx=join?[`At first, ${p}/${q} of the children at a party were boys and the rest were girls.`,`Then ${L} more girls joined the party.`,`After that, ${r}/${s} of the children at the party were boys.`]:[`At first, ${p}/${q} of the children at a party were boys and the rest were girls.`,`Then ${L} boys went home.`,`After that, ${r}/${s} of the children at the party were girls.`];
   return m.ask({ask:'How many children were at the party at first?',answer:T,unit:'children',context:ctx,
    clue:`The number of ${join?'boys':'girls'} did not change. Give it the same number of units at first and after.`,start:join?`${p}/${q} of the children at first and ${r}/${s} of the children after are the same boys.`:`At first, the girls were 1 − ${p}/${q} = ${q-p}/${q} of the children.`,
    steps:[[`The number of ${join?'boys':'girls'} stays the same. Give it ${gu} units.`,join?`${p}/${q} of the children at first = ${r}/${s} of the children after = ${gu} units`:`${q-p}/${q} of the children at first = ${r}/${s} of the children after = ${gu} units`],['Find the children at first and after.',`at first: ${pp===1?`${q} units`:`${gu} ÷ ${pp} × ${q} = ${t1} units`}, after: ${r===1?`${s} units`:`${gu} ÷ ${r} × ${s} = ${t2} units`}`],[join?'The difference is the girls who joined.':'The difference is the boys who went home.',`${Math.max(t1,t2)} − ${Math.min(t1,t2)} = ${Math.abs(t1-t2)} units = ${L}`],['Find 1 unit, then the children at first.',Math.abs(t1-t2)===1?`1 unit = ${L}, ${t1} × ${L} = ${T}`:`${L} ÷ ${Math.abs(t1-t2)} = ${num(L/Math.abs(t1-t2))}, ${t1} × ${num(L/Math.abs(t1-t2))} = ${T}`]],
    slips:[slip(Fin,'the children after the change were given','That is the number of children after the change. The question asks about the start.'),slip(unch,`the ${join?'boys':'girls'} were given`,'That is the group that did not change. Find all the children at first.')]});
  }},
 {id:'p6-shared-region-areas',family:'fractions:F014',from:[101588,103243],title:'Areas linked by equal shaded parts, or an overlap',objective:'Use a shared part as one common unit to compare whole shapes or to find the overlap as a fraction of the figure.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),pool:F[]=[[1,2],[1,3],[1,4],[1,5],[2,3],[2,5],[3,4],[3,5],[3,8],[4,5],[5,6]],pct=new Set(['1/2','1/4','1/5','2/5','3/4','3/5','4/5']);
   const show=(x:F)=>pct.has(f(x))&&m.r.int(0,1)?`${100*x[0]/x[1]}%`:f(x);
   const sh=m.r.pick(['Triangle','Rectangle','Circle']);
   if(v===0){
    const [A,B]=m.until(()=>[m.r.pick(pool),m.r.pick(pool)] as [F,F],o=>o[0][0]*o[1][1]>o[1][0]*o[0][1]);
    const s=lcm(A[0],B[0]),aa=s*A[1]/A[0],bb=s*B[1]/B[0],ans=fraction(aa,bb);
    return m.ask({ask:`What fraction of the area of ${sh} B is the area of ${sh} A? Give your answer in simplest form.`,answer:ans,extra:simple,context:[`${show(A)} of ${sh} A is shaded.`,`${show(B)} of ${sh} B is shaded.`,`The shaded part of ${sh} A and the shaded part of ${sh} B have the same area.`],
     clue:'Give the equal shaded parts the same number of units. Then find each whole shape.',start:`Let each shaded part be ${s} square units.`,
     steps:[[`Let each shaded part be ${s} square units. Find the area of ${sh} A.`,`${s} ÷ ${f(A)} = ${aa} square units`],[`Find the area of ${sh} B.`,`${s} ÷ ${f(B)} = ${bb} square units`],['Write A as a fraction of B.',eq(aa,bb)]],
     slips:[slip(fraction(bb,aa),'the fraction was upside down',`Area of ${sh} A is the part. Area of ${sh} B is the whole.`),slip(fraction(B[0]*A[1],A[0]*B[1]),'the shaded fractions were divided the wrong way','The shape with the smaller fraction shaded needs the larger whole. Find each whole area first.')]});}
   if(v===1){
    const o=m.until(()=>{const A=m.r.pick(pool),B=m.r.pick(pool),C=m.r.pick(pool),s=lcm(lcm(A[0],B[0]),C[0]),a=s*A[1]/A[0],b=s*B[1]/B[0],c=s*C[1]/C[0];return {A,B,C,s,a,b,c};},x=>new Set([f(x.A),f(x.B),f(x.C)]).size===3&&x.a<x.b+x.c&&x.s<=60);
    const {A,B,C,s,a,b,c}=o,ans=fraction(a,b+c);
    return m.ask({ask:`What fraction of the total area of ${sh} B and ${sh} C together is the area of ${sh} A? Give your answer in simplest form.`,answer:ans,extra:simple,context:[`${show(A)} of ${sh} A is shaded, ${show(B)} of ${sh} B is shaded and ${show(C)} of ${sh} C is shaded.`,'The three shaded parts have the same area.'],
     clue:'Give each equal shaded part the same number of units. Then find the area of each whole shape.',start:`Let each shaded part be ${s} square units.`,
     steps:[[`Let each shaded part be ${s} square units. Find the area of each shape.`,`A: ${s} ÷ ${f(A)} = ${a}, B: ${s} ÷ ${f(B)} = ${b}, C: ${s} ÷ ${f(C)} = ${c}`],['Add the areas of B and C.',`${b} + ${c} = ${b+c}`],['Write A as a fraction of B and C together.',eq(a,b+c)]],
     slips:[slip(fraction(b+c,a),'the fraction was upside down',`The area of ${sh} A is the part. B and C together are the whole.`),slip(fraction(a,b),`the area of ${sh} C was left out`,`Compare A with B and C together.`)]});}
   const [A,B]=m.until(()=>[m.r.pick(pool),m.r.pick(pool)] as [F,F],o=>f(o[0])!==f(o[1])&&o[0][1]*o[1][1]<=40);
   const s=lcm(A[0],B[0]),R=s*A[1]/A[0],S=s*B[1]/B[0],U=R+S-s,ans=fraction(s,U);
   return m.ask({ask:'What fraction of the whole figure is the overlap?',answer:ans,extra:simple,context:['A rectangle and a circle overlap. Together they make one figure.',`The overlap is ${f(A)} of the rectangle and ${f(B)} of the circle.`],
    clue:'Let the overlap be a number of units. Find the rectangle and the circle. Count the overlap only once in the whole figure.',start:`Let the overlap be ${s} units.`,
    steps:[[`Let the overlap be ${s} units. Find the area of the rectangle and of the circle.`,`rectangle: ${s} ÷ ${f(A)} = ${R}, circle: ${s} ÷ ${f(B)} = ${S}`],['Add them, then take the overlap away once. It was counted twice.',`${R} + ${S} − ${s} = ${U}`],['Write the overlap as a fraction of the whole figure.',eq(s,U)]],
    slips:[slip(fraction(s,R+S),'the overlap was counted twice','The overlap is part of both shapes. Take it away once so it is counted only once.'),slip(fraction(s,R),'only the rectangle was used','The whole figure is the rectangle and the circle together.')]});
  }},
 {id:'p6-undo-wrong-operation',family:'decimals:F012',from:[13268],title:'Work back from a wrong operation with decimals',objective:'Undo the mistake to find the starting number, then do the operation that was meant.',skillIds:['P4.S.DEC.06','P5.S.DEC.01'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   if(v===0){
    const N=m.r.int(11,999)/10,D=m.r.pick([10,100]),M=m.r.pick([10,100,5,4,2]),R=Number((N/D).toFixed(4)),ans=Number((N*M).toFixed(4));
    return m.ask({ask:`What answer should ${who} have got?`,answer:ans,context:[`${who} wanted to multiply a number by ${M}.`,`By mistake, ${who} divided the number by ${D} and got ${num(R)}.`],
     clue:'First undo the mistake to find the number. Then do the operation that was meant.',start:`Dividing by ${D} gave ${num(R)}. Undo it by multiplying by ${D}.`,
     steps:[['Undo the mistake. Multiply by the number that was divided by.',`${num(R)} × ${D} = ${num(N)}`],['Now do the operation that was meant.',`${num(N)} × ${M} = ${num(ans)}`]],
     slips:[slip(N,'only the mistake was undone','That is the number. Now multiply it by '+M+'.'),slip(Number((R*M).toFixed(4)),'the wrong answer was multiplied',`${num(R)} came from the mistake. Undo the mistake first.`)]});}
   const {N,D,M}=m.until(()=>({N:m.r.int(101,9999)/100,D:m.r.pick([10,100]),M:m.r.pick([10,100,4,5,2,8])}),o=>{const t=o.N/o.M*1000;return Math.abs(t-Math.round(t))<1e-6;}),ans=Number((N/M).toFixed(6));
   const R=Number((N*D).toFixed(4));
   return m.ask({ask:`What answer should ${who} have got?`,answer:ans,context:[`${who} wanted to divide a number by ${M}.`,`By mistake, ${who} multiplied the number by ${D} and got ${num(R)}.`],
    clue:'First undo the mistake to find the number. Then do the operation that was meant.',start:`Multiplying by ${D} gave ${num(R)}. Undo it by dividing by ${D}.`,
    steps:[['Undo the mistake. Divide by the number that was multiplied by.',`${num(R)} ÷ ${D} = ${num(N)}`],['Now do the operation that was meant.',`${num(N)} ÷ ${M} = ${num(ans)}`]],
    slips:[slip(N,'only the mistake was undone',`That is the number. Now divide it by ${M}.`),slip(Number((R/M).toFixed(6)),'the wrong answer was divided',`${num(R)} came from the mistake. Undo the mistake first.`)]});
  }},
 {id:'p6-cuts-for-equal-pieces',family:'fractions:F006',from:[85073],title:'Cuts needed to make equal pieces',objective:'Find how many equal pieces there are, then see that there is one cut fewer.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),stuff=m.r.pick(['ribbon','rope','wire','pipe','tape']),n=m.r.int(5,16);
   if(v===0){
    const [a,b]=proper(m,[2,3,4,5,6,8]),L=mixed(n*a,b);
    return m.ask({ask:'How many cuts were made?',answer:n-1,unit:'cuts',context:[`A ${L} m long ${stuff} was cut into equal pieces with nothing left over.`,`Each piece was ${a}/${b} m long.`],
     clue:'Find how many pieces there are. Each cut makes one more piece, so there is one cut fewer than the number of pieces.',start:`Divide ${L} by ${a}/${b}.`,
     steps:[['Divide the total length by the length of each piece to find the number of pieces.',`${L} ÷ ${a}/${b} = ${n}`],['There is one cut fewer than the number of pieces.',`${n} − 1 = ${n-1}`]],
     slips:[slip(n,'the number of pieces was given','That is the number of pieces. Each cut makes one more piece, so there is one cut fewer.')]});}
   const p=m.r.pick([0.2,0.25,0.3,0.4,0.5,0.6,0.75,0.8]),L=Number((n*p).toFixed(4));
   return m.ask({ask:'How many cuts were made?',answer:n-1,unit:'cuts',context:[`A ${L} m long ${stuff} was cut into equal pieces with nothing left over.`,`Each piece was ${p} m long.`],
    clue:'Find how many pieces there are. Each cut makes one more piece, so there is one cut fewer than the number of pieces.',start:`Divide ${L} by ${p}.`,
    steps:[['Divide the total length by the length of each piece to find the number of pieces.',`${L} ÷ ${p} = ${n}`],['There is one cut fewer than the number of pieces.',`${n} − 1 = ${n-1}`]],
    slips:[slip(n,'the number of pieces was given','That is the number of pieces. Each cut makes one more piece, so there is one cut fewer.')]});
  }},
 {id:'p6-pieces-from-equal-length',family:'fractions:F007',from:[13236],title:'Pieces and leftover from a length found earlier',objective:'Find the whole length from the first set of pieces, then see how many new pieces fit and what is left.',skillIds:FRAC,
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),stuff=m.r.pick(['ribbon','rope','wire','string']);
   const o=m.until(()=>{const d1=m.r.pick([2,3,4,5,6,8]),d2=m.r.pick([2,3,4,5,6,8]),a=proper(m,[d1])[0],b=proper(m,[d2])[0],n=m.r.int(4,14),D=lcm(d1,d2),Lu=n*a*D/d1,bu=b*D/d2;return {d1,d2,a,b,n,D,Lu,bu,k:Math.floor(Lu/bu),left:Lu%bu};},x=>x.left>0&&x.k>=3&&x.k<=20&&x.D<=24);
   const {d1,d2,a,b,n,D,Lu,bu,k,left}=o,p1=`${a}/${d1}`,p2=`${b}/${d2}`,ctx=[`${A} cut a ${stuff} into ${n} equal pieces. Each piece was ${p1} m long.`,`${B} has another ${stuff} of the same length.`,`${B} cuts it into as many pieces as possible, each ${p2} m long.`];
   const whole:[string,string]=['Find the length of the whole '+stuff+'.',`${n} × ${p1} = ${mixed(Lu,D)} m`];
   if(v===0)return m.ask({ask:`How many pieces does ${B} get?`,answer:k,unit:'pieces',context:ctx,
    clue:'The two lengths are the same. Find the whole length, then divide it by the length of a new piece.',start:`Multiply ${n} by ${p1} to find the whole length.`,
    steps:[whole,['Divide by the length of each new piece.',`${mixed(Lu,D)} ÷ ${p2} = ${mixed(Lu*d2,D*b)}`],['Only whole pieces count, so leave out the part of a piece.',`${k} pieces`]],
    slips:[slip(k+1,'the part of a piece was counted','Only whole pieces count. Leave out the part of a piece.'),slip(n,`the number of ${A}’s pieces was given`,`That is how many pieces ${A} cut. Find how many pieces of ${p2} m fit into the whole length.`)]});
   return m.ask({ask:`How much ${stuff} is left over after ${B} makes the pieces?`,answer:fraction(left,D),unit:'m',extra:simple,context:ctx,
    clue:'Find the whole length. Take away the length of all the new pieces.',start:`Multiply ${n} by ${p1} to find the whole length.`,
    steps:[whole,['Divide by the length of each new piece. Only whole pieces count.',`${mixed(Lu,D)} ÷ ${p2} = ${mixed(Lu*d2,D*b)}, so ${k} pieces`],['Find the length of the pieces.',`${k} × ${p2} = ${mixed(k*bu,D)} m`],['Take it away from the whole length.',`${mixed(Lu,D)} − ${mixed(k*bu,D)} = ${fraction(left,D)} m`]],
    slips:[slip(mixed(Lu,D),'the whole length was given','That is the whole length. Take away the pieces that were cut.'),slip(fraction(bu-left,D),'the length needed for one more piece was found','That is how much more is needed for one more piece. The question asks for what is left over.')]});
  }},
 {id:'p6-category-share-used',family:'fractions:F049',from:[750],title:'The share of one colour that was used',objective:'Find how much of one colour was used by multiplying fractions, then comparing with the amount of that colour at first.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const who=m.r.pick(NAMES),th=m.r.pick([{n:'beads',use:'to make a necklace',c:['blue','red']},{n:'marbles',use:'in a game',c:['green','yellow']},{n:'stickers',use:'on a poster',c:['star','heart']},{n:'balloons',use:'at a party',c:['white','pink']}]);
   const o=m.until(()=>{const a=proper(m,[3,4,5,6,8]),c=proper(m,[2,3,4,5,6]),e=proper(m,[2,3,4,5,6]),third=m.r.int(0,1),ask=m.r.int(0,1);
    const share=[a,red(a[1]-a[0],a[1])],usedShare:F[]=[third===0?e:red(e[1]-e[0],e[1]),third===0?red(e[1]-e[0],e[1]):e];
    const [n1,d1]=red(c[0]*usedShare[ask][0],c[1]*usedShare[ask][1]),[sn,sd]=share[ask];const [r,s]=red(n1*sd,d1*sn);return {a,c,e,third,ask,r,s,n1,d1,sn,sd};},x=>x.r<x.s&&x.s<=40&&x.s>1&&x.d1<=40);
   const {a,c,e,third,ask,r,s,n1,d1,sn,sd}=o,cols=th.c,thirdC=cols[third],askC=cols[ask];
   return m.ask({ask:`What fraction of the ${askC} ${th.n} were used?`,answer:fraction(r,s),extra:simple,context:[`${f(a)} of ${who}’s ${th.n} were ${cols[0]} and the rest were ${cols[1]}.`,`${who} used ${f(c)} of the ${th.n} ${th.use}.`,`${f(e)} of the ${th.n} used were ${thirdC}.`],
    clue:`Find what fraction of all the ${th.n} were ${askC} ${th.n} that were used. Then compare it with all the ${askC} ${th.n}.`,start:`Think about the ${th.n} that were used. How much of all the ${th.n} were ${askC} ${th.n} that were used?`,
    steps:[[`Find the fraction of the ${th.n} used that were ${askC}.`,askC===thirdC?`${f(e)}`:`1 − ${f(e)} = ${fraction(e[1]-e[0],e[1])}`],[`Find the fraction of all the ${th.n} that were ${askC} and used.`,`${f(c)} × ${askC===thirdC?f(e):fraction(e[1]-e[0],e[1])} = ${fraction(n1,d1)}`],[`Find the fraction of all the ${th.n} that were ${askC} at first.`,ask===0?f(a):`1 − ${f(a)} = ${fraction(a[1]-a[0],a[1])}`],[`Divide the ${askC} ${th.n} used by all the ${askC} ${th.n}.`,`${fraction(n1,d1)} ÷ ${fraction(sn,sd)} = ${fraction(r,s)}`]],
    slips:[slip(fraction(n1,d1),`the ${askC} ${th.n} used were compared with all the ${th.n}`,`That is out of all the ${th.n}. The question asks what fraction of the ${askC} ${th.n} were used.`),slip(fraction(sn,sd),`the share of ${askC} at first was given`,'That is the fraction at first. Find the fraction of them that was used.')]});
  }},
 {id:'p6-equal-removals-fractions',family:'fractions:F042',from:[55883],title:'The same number sold from each kind',objective:'Use the fact that the difference between two kinds does not change when equal numbers are taken from each.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),th=m.r.pick([{n:'muffins',t:['chocolate','blueberry'],bake:'baked'},{n:'cupcakes',t:['vanilla','strawberry'],bake:'baked'},{n:'cookies',t:['oat','raisin'],bake:'baked'}]);
   const o=m.until(()=>{const [c,d]=proper(m,[3,4,5,6,7,8,9,10]),j=m.r.int(2,15),x=m.r.int(3,40),C=c*j+x,B=(d-c)*j+x,N=C+B,[a,b]=red(C,N);return {c,d,j,x,C,B,N,a,b};},z=>z.N<=600&&z.b<=12&&z.b>1&&z.C!==z.B);
   const {c,d,j,x,C,B,N,a,b}=o,[t1,t2]=th.t,left=N-2*x;
   const ask=v===0?`How many ${t2} ${th.n} did ${who} sell?`:v===1?`How many ${th.n} were left?`:`How many ${t1} ${th.n} were left?`;
   const ans=v===0?x:v===1?left:C-x;
   return m.ask({ask,answer:ans,unit:th.n,context:[`${who} ${th.bake} ${N} ${th.n}. ${f([a,b])} of them were ${t1} ${th.n} and the rest were ${t2} ${th.n}.`,`${who} sold an equal number of ${t1} ${th.n} and ${t2} ${th.n}.`,`Then ${f([c,d])} of the ${th.n} left were ${t1} ${th.n}.`],
    clue:`The same number was sold from each kind, so the difference between the two kinds does not change.`,start:`Find how many ${t1} ${th.n} and how many ${t2} ${th.n} there were at first. Then find the difference.`,
    steps:[['Find the number of each kind at first.',`${t1}: ${f([a,b])} × ${N} = ${C}, ${t2}: ${N} − ${C} = ${B}`],['Find the difference. It stays the same.',`${num(Math.abs(C-B))} ${C>B?t1:t2} ${th.n} more`],[`${f([c,d])} were ${t1}, so ${d-c}/${d} were ${t2}. The difference is ${Math.abs(d-2*c)}/${d} of the ${th.n} left.`,`${Math.abs(C-B)} ÷ ${Math.abs(d-2*c)} × ${d} = ${left}`],['Find how many of each kind were left, then how many were sold.',`${t1}: ${left} ÷ ${d} × ${c} = ${c*j}, ${t2}: ${left} − ${c*j} = ${(d-c)*j}; sold ${C} − ${c*j} = ${x}`]],
    slips:v===0?[slip(left,`the ${th.n} left were given`,'That is the number left in all. Find what was sold from one kind.'),slip(2*x,'both kinds were counted',`That is the number sold of both kinds. The question asks about ${t2} ${th.n} only.`)]:[slip(x,'the number sold of one kind was given','That is the number sold of one kind. Find what was left.'),slip(2*x,'the total sold was given','That is how many were sold in all. Find what was left.')]});
  }},
 {id:'p6-ratio-boys-to-adults',family:'new:ratio-boys-to-adults',from:[],title:'Ratio of boys to adults from a fraction and a ratio',objective:'Join a fraction of adults and a ratio of boys to girls into one ratio.',skillIds:['P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),place=m.r.pick(['carnival','concert','fair','sports day']);
   const [b,a]=m.until(()=>{const q=m.r.pick([3,4,5,6,8]),[p]=proper(m,[q]);return [q,p] as F;},z=>z[1]>0);
   const [p,q]=v===0?m.r.pick<F>([[2,1],[3,1]]):m.r.pick<F>([[3,2],[4,3],[5,2],[2,3],[3,4]]);
   const ad=a*(p+q),ch=(b-a)*(p+q),boys=(b-a)*p,girls=(b-a)*q,ans=rt(boys,ad);
   const about=v===0?(p===2?'The number of boys was twice the number of girls.':`The number of boys was ${p} times the number of girls.`):`The ratio of the number of boys to the number of girls was ${p} : ${q}.`;
   return m.choose({ask:'What was the ratio of the number of boys to the number of adults? Give your answer in simplest form.',answer:ans,context:[`${a}/${b} of the people at a ${place} were adults and the rest were children.`,`All the children were boys or girls. ${about}`],
    clue:'Make the number of children the same in the two ratios. Then compare boys with adults.',start:`Adults : children = ${a} : ${b-a}. Boys : girls = ${p} : ${q}.`,
    steps:[['Write adults to children.',`adults : children = ${a} : ${b-a}`],['Boys and girls together make one group of children.',`boys : girls = ${p} : ${q}, so boys : children = ${p} : ${p+q}`],['Give the children the same number of units in both ratios.',`adults : children = ${ad} : ${ch}, boys : children = ${boys} : ${ch}`],['Write boys to adults, then simplify.',`${boys} : ${ad}${ans===`${boys} : ${ad}`?'':' = '+ans}`]],
    slips:[slip(rt(girls,ad),'girls were used','That is girls to adults. The question asks about boys.'),slip(rt(boys,ch),'boys were compared with all the children','That is boys to children. Compare boys with the adults.'),slip(rt(ad,boys),'the ratio was the wrong way round','The ratio is boys to adults, boys first.')]},
    [rt(girls,ad),rt(boys,ch),rt(ad,boys),rt(boys,a*(p+q)+ch)]);
  }},
];
export default define(6,PATTERNS);
