import {define,type Maker,type Pattern} from './define';
import {figure,polar,rect,type FigureItem} from './figure';
import {fraction,gcd,lcm,mixed,two,NAMES,type Spec} from '../core/kit';

type F=[number,number];
const f=(a:number|F,b?:number)=>Array.isArray(a)?`${a[0]}/${a[1]}`:`${a}/${b}`;
const slip=(value:string|number,s:string,say:string)=>({value,slip:s,say});
const norm=(n:number,d:number):F=>{const g=gcd(n,d)||1;return [n/g,d/g];};
/** A proper fraction in simplest form. */
const proper=(m:Maker,dens=[3,4,5,6,7,8]):F=>{const d=m.r.pick(dens),n=m.r.pick(Array.from({length:d-1},(_,i)=>i+1).filter(x=>gcd(x,d)===1));return [n,d];};
/** How the answer must be typed: whole numbers freely, proper fractions simplified, others as mixed numbers. */
const form=(n:number,d:number)=>{const [a,b]=norm(n,d);return b===1?{}:a>b?{requireMixed:true}:{requireSimplified:true};};
const simple={requireSimplified:true};
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const PATTERNS:Pattern[]=[
 {id:'p6-f5-divide-by-proper-fraction',family:'read:p6-004',from:[31356,20573],title:'Divide a number or fraction by a proper fraction',objective:'Divide by a proper fraction by multiplying by its reciprocal, or by counting how many of the fraction fit into the amount.',skillIds:['P5.S.FRAC.06','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){
    const w=proper(m,[3,4,5,6,8,9]),N=m.r.int(2,12),ans=mixed(N*w[1],w[0]);
    return m.ask({ask:'Work out the answer. Give it as a whole number or a mixed number.',show:`${N} ÷ ${f(w)}`,answer:ans,extra:form(N*w[1],w[0]),
     clue:`Dividing by a fraction asks: how many of that fraction fit into the number?`,start:`The upside-down fraction of ${f(w)} is ${w[1]}/${w[0]}.`,
     steps:[['Change ÷ to × and turn the fraction upside down.',`${N} ÷ ${f(w)} = ${N} × ${w[1]}/${w[0]}`],['Multiply, then simplify.',`${N*w[1]}/${w[0]} = ${ans}`]],
     slips:[slip(mixed(N*w[0],w[1]),'the number was multiplied by the fraction','Dividing by a fraction gives a bigger answer. Turn the fraction upside down first.'),slip(mixed(N,w[0]*w[1]),'the number was divided by both parts of the fraction','Turn the fraction upside down and multiply.')]});
   }
   if(v===1){
    const {u,w}=m.until(()=>({u:proper(m,[3,4,5,6,8]),w:proper(m,[3,4,5,6,8])}),o=>f(o.u)!==f(o.w)),n=u[0]*w[1],d=u[1]*w[0],ans=mixed(n,d);
    return m.ask({ask:'Work out the answer in simplest form.',show:`${f(u)} ÷ ${f(w)}`,answer:ans,extra:form(n,d),
     clue:'To divide by a fraction, multiply by the fraction turned upside down.',start:`The upside-down fraction of ${f(w)} is ${w[1]}/${w[0]}.`,
     steps:[['Change ÷ to × and turn the second fraction upside down.',`${f(u)} ÷ ${f(w)} = ${f(u)} × ${w[1]}/${w[0]}`],['Multiply the tops and the bottoms.',`${u[0]*w[1]}/${u[1]*w[0]}`],['Simplify.',`${n}/${d} = ${ans}`]],
     slips:[slip(mixed(u[0]*w[0],u[1]*w[1]),'the fractions were multiplied','The sign is ÷. Turn the second fraction upside down before multiplying.'),slip(mixed(u[1]*w[0],u[0]*w[1]),'the wrong fraction was turned upside down','Keep the first fraction. Turn only the fraction after the ÷ sign.')]});
   }
   if(v===2){
    const {u,w}=m.until(()=>({u:proper(m,[3,4,5,6,8,9]),w:proper(m,[3,4,5,6,8,9])}),o=>f(o.u)!==f(o.w)),right=`${f(u)} × ${w[1]}/${w[0]}`,
     wrong=[`${f(u)} × ${f(w)}`,`${u[1]}/${u[0]} × ${f(w)}`,`${u[1]}/${u[0]} × ${w[1]}/${w[0]}`];
    return m.choose({ask:`Which one has the same value as ${f(u)} ÷ ${f(w)}?`,answer:right,
     clue:'Dividing by a fraction is the same as multiplying by that fraction turned upside down.',start:`Keep ${f(u)}. Turn ${f(w)} upside down.`,
     steps:[['Find the upside-down fraction of the number you divide by.',`${f(w)} upside down is ${w[1]}/${w[0]}`],['Change ÷ to × and turn only the second fraction upside down.',`${f(u)} ÷ ${f(w)} = ${right}`]],
     slips:[slip(wrong[0],'the second fraction was not turned upside down','Dividing by a fraction needs the fraction turned upside down.'),slip(wrong[1],'the first fraction was turned upside down','Keep the first fraction as it is. Turn only the one after ÷.')]},wrong);
   }
   const piece=proper(m,[3,4,5,6,8]),k=m.r.int(3,12),total=mixed(k*piece[0],piece[1]),what=m.r.pick([['juice','glasses','ℓ','glass'],['ribbon','pieces','m','piece'],['rice','bags','kg','bag']] as const);
   return m.ask({ask:what[0]==='ribbon'?`How many pieces can ${who} cut?`:`How many ${what[1]} can ${who} fill completely?`,answer:k,
    context:[what[0]==='ribbon'?`${who} has ${total} ${what[2]} of ribbon.`:`${who} has ${total} ${what[2]} of ${what[0]}.`,what[0]==='ribbon'?`Each piece is ${f(piece)} ${what[2]} long.`:`Each ${what[3]} holds ${f(piece)} ${what[2]}.`],
    clue:'Count how many of the small amount fit into the big amount. That is a division.',start:`Divide ${total} by ${f(piece)}.`,
    steps:[['Write the division.',`${total} ÷ ${f(piece)}`],['Change it to a multiplication by the upside-down fraction.',`${fraction(k*piece[0],piece[1])} × ${piece[1]}/${piece[0]}`],['Work it out.',`= ${k}`]],
    slips:[slip(mixed(k*piece[0]*piece[0],piece[1]*piece[1]),'the amounts were multiplied','Count how many fit, so divide.')]});
  }},

 {id:'p6-f5-pizza-shares-difference',family:'read:p6-007',from:[100110,100111],title:'Difference between the shares of two groups',objective:'Write each equal share as a fraction (items divided by people), then subtract the two shares.',skillIds:['P5.S.FRAC.01','P5.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),item=m.r.pick(['pizzas','cakes','pies']),pair=m.r.pick([['boys','boy','girls','girl'],['men','man','women','woman'],['teachers','teacher','pupils','pupil']] as const);
   const o=m.until(()=>({q:m.r.int(3,9),s:m.r.int(3,9),p:0,r:0}),x=>x.q!==x.s);
   const draw=m.until(()=>({p:m.r.int(2,2*o.q-1),r:m.r.int(2,2*o.s-1)}),x=>x.p%o.q!==0&&x.r%o.s!==0&&x.p*o.s!==x.r*o.q&&Math.abs(x.p*o.s-x.r*o.q)<o.q*o.s&&fraction(Math.abs(x.p*o.s-x.r*o.q),o.q*o.s)!==`${x.p}/${o.q}`);
   const {q,s}=o,{p,r}=draw,den=q*s,top=Math.abs(p*s-r*q),big=p*s>r*q?pair[1]:pair[3],ans=fraction(top,den);
   const ctx=[`${p} ${item} were shared equally among ${q} ${pair[0]}.`,`${r} ${item} were shared equally among ${s} ${pair[2]}.`,`All the ${item} were the same size.`];
   const spec:Spec={ask:`What is the difference between one ${pair[1]}’s share and one ${pair[3]}’s share? Give your answer as a fraction in simplest form.`,answer:ans,context:ctx,
    clue:'A share is the number of items divided by the number of people. Write each share as a fraction.',start:`One ${pair[1]} gets ${p}/${q} of a ${item.slice(0,-1)}.`,
    steps:[[`Write each share as a fraction.`,`${pair[1]}: ${p} ÷ ${q} = ${p}/${q}, ${pair[3]}: ${r} ÷ ${s} = ${r}/${s}`],['Use a common denominator.',`${p*s}/${den} and ${r*q}/${den}`],[`Subtract the smaller share from the bigger one (a ${big} gets more).`,`${Math.max(p*s,r*q)}/${den} − ${Math.min(p*s,r*q)}/${den} = ${top}/${den}${ans===`${top}/${den}`?'':` = ${ans}`}`]],
    slips:[slip(fraction(p*s+r*q,den),'the two shares were added','The question asks for the difference, so subtract.'),slip(fraction(Math.abs(p-r),Math.abs(q-s)),'tops and bottoms were subtracted separately','Change both shares to the same denominator before subtracting.')]};
   if(v===0)return m.ask(spec);
   const wrong=[fraction(p*s+r*q,den),fraction(Math.abs(p-r),Math.abs(q-s)),fraction(top+1,den)].filter(x=>x!==ans&&x!=='0');
   return m.choose({...spec,ask:`What is the difference between one ${pair[1]}’s share and one ${pair[3]}’s share?`},wrong);
  }},

 {id:'p6-f5-daily-use-two-days',family:'read:p6-008',from:[10703,21613],title:'Equal daily use: a fraction left, then an amount left',objective:'Find the fraction of the container used each day, work out what is left on the later day, and then the amount at first.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),thing=m.r.pick([['bottle','syrup'],['bottle','shampoo'],['can','paint'],['bottle','cooking oil']] as const);
   const o=m.until(()=>{const left=proper(m,[3,4,5,6,8]),a=m.r.int(3,12),d=m.r.int(2,10)*5,b=a+m.r.int(2,8),T=a*d*left[1]/(left[1]-left[0]),L=T-b*d;return {left,a,d,b,T,L};},
    x=>Number.isInteger(x.T)&&x.T>=300&&x.T<=2400&&x.L>=40&&x.L%5===0&&(x.T*x.left[0])%x.left[1]===0&&(v===0||(x.L%(2*x.d)===0&&x.b+x.L/(2*x.d)<=40)));
   const {left,a,d,b,T,L}=o,[ln,ld]=left,used=norm((ld-ln),ld*a),gone=norm(b*used[0],used[1]),remain=norm(gone[1]-gone[0],gone[1]);
   const ctx=[`${who} had a ${thing[0]} of ${thing[1]}.`,`${who} used the same amount of ${thing[1]} each day.`,`At the end of Day ${a}, ${f(left)} of the ${thing[0]} was left.`,`At the end of Day ${b}, ${L} ml of ${thing[1]} was left.`];
   const steps:[string,string?][]=[[`After ${a} days, ${f(left)} was left, so this much was used.`,`1 − ${f(left)} = ${ld-ln}/${ld}`],[`Find the fraction used each day.`,`${ld-ln}/${ld} ÷ ${a} = ${f(used)}`],[`Find the fraction used in ${b} days.`,`${b} × ${f(used)} = ${f(gone)}`],[`Find the fraction left on Day ${b}.`,`1 − ${f(gone)} = ${f(remain)}`],[`That fraction is ${L} ml. Divide by it to find the whole.`,`${L} ÷ ${f(remain)} = ${T} ml`]];
   if(v===0)return m.ask({ask:`How much ${thing[1]} was in the ${thing[0]} at first?`,answer:T,unit:'ml',context:ctx,
    clue:'Find what fraction of the whole is used in one day. Then find what fraction is left on the later day.',start:`On Day ${a}, ${ld-ln}/${ld} of the ${thing[0]} had been used in ${a} days.`,steps,
    slips:[slip(L+b*d-a*d,'the amount left on Day '+a+' was given','The question asks for the amount at first, before anything was used.'),slip(L/ln*ld,'the amount left on Day '+b+' was treated as the fraction left on Day '+a,`${L} ml is left on Day ${b}, not on Day ${a}.`)]});
   const w=m.r.int(0,6),N=b+L/(2*d),end=DAYS[(w+N-1)%7];
   return m.choose({ask:`On which day of the week did the ${thing[0]} become empty?`,answer:end,
    context:[...ctx,`Day 1 was a ${DAYS[w]}.`,`From Day ${b+1}, ${who} used twice as much ${thing[1]} each day as before.`],
    clue:'First find how much was used each day and how much was in the container at first.',start:`Find the amount used each day, then see how many days the ${L} ml lasts at twice the amount.`,
    steps:[...steps.slice(0,4),[`Find the amount at first.`,`${L} ÷ ${f(remain)} = ${T} ml`],['Find the amount used each day.',`${T} × ${f(used)} = ${d} ml`],['At twice the amount, how many more days does the rest last?',`${L} ÷ ${2*d} = ${L/(2*d)} days`],[`Find the day number when it was empty.`,`${b} + ${L/(2*d)} = Day ${N}`],['Count on from Day 1 to find the weekday.',`Day ${N} is a ${end}`]] as [string,string?][],
    slips:[slip(DAYS[(w+N-2+7)%7],'the weekday was one day early','Day 1 is the first day, so count Day 1 as the weekday given.'),slip(DAYS[(w+b+L/d-1)%7],'the daily amount was not doubled','From the next day the amount used each day is twice as much.')]},[...new Set([DAYS[(w+N-2+7)%7],DAYS[(w+b+L/d-1)%7],...m.r.shuffle([...DAYS])])].filter(x=>x!==end),4);
  }},

 {id:'p6-f5-circle-parts-areas',family:'read:p6-061',from:[58349,56984],title:'A circle cut into parts that are linked by fractions',objective:'Use a diameter to see that two pairs of parts each make half the circle, then link the parts by the fractions or ratios given.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2);
   const mk=(parts:[string,number,number,'a'|'b'|'c'|'d'][],label:string)=>figure(label,[...parts.map(([,from,to,fill])=>({k:'sector' as const,c:[0,0] as [number,number],r:4,from,to,fill})),{k:'line',p:[[-4,0],[4,0]]},{k:'text',at:[-4.7,0],t:'X'},{k:'text',at:[4.7,0],t:'Y'},...parts.map(([t,from,to])=>({k:'text' as const,at:polar([0,0],2.5,(from+to)/2),t}))]);
   if(v===0){
    const [p,q]=m.r.pick([[1,2],[2,3],[3,4],[2,5],[3,5],[1,3],[3,7],[4,5]]),k=m.r.int(2,5),u=m.until(()=>m.r.int(1,24),x=>(k*(p+q)*x)%(k+1)===0&&p*x<=180),A=p*u,C=k*(p+q)*u/(k+1),D=C/k,half=(p+q)*u;
    const tA=180*p/(p+q),tC=180*k/(k+1);
    return m.ask({ask:'Find the area of C.',answer:C,unit:'cm²',
     context:['A circle is cut into 4 parts, A, B, C and D. The line XY is a diameter of the circle.',`The area of A is ${f(p,q)} of the area of B.`,`The area of C is ${k} times the area of D.`,`The area of A is ${A} cm².`],
     picture:mk([['A',0,tA,'a'],['B',tA,180,'b'],['C',180,180+tC,'c'],['D',180+tC,360,'d']],'A circle with a horizontal diameter XY. Above XY the circle is cut into parts A (on the right) and B (on the left). Below XY it is cut into parts C and D. The figure is not labelled with lengths.'),
     clue:'The diameter cuts the circle into two equal halves. A and B make one half, and C and D make the other half.',start:`A is ${p} units and B is ${q} units, so one half of the circle is ${p+q} units.`,
     steps:[['A and B together make a half of the circle.',`A : B = ${p} : ${q}, so A + B = ${p+q} units`],['Find the area of 1 unit.',`${A} ÷ ${p} = ${u} cm²`],['Find the area of the half circle.',`${p+q} × ${u} = ${half} cm²`],[`C and D make the other half. C is ${k} parts and D is 1 part.`,`${k} + 1 = ${k+1} parts = ${half} cm²`],['Find the area of C.',`${k} × ${half} ÷ ${k+1} = ${C} cm²`]],
     slips:[slip(D,'the area of D was given','C is the bigger part, '+k+' times D.'),slip(half,'the area of the half circle was given','C is only part of the half circle.'),slip(k*A,`A was multiplied by ${k}`,'C and D share the half circle, not A.')]});
   }
   const {p,q}=m.until(()=>({p:m.r.int(3,6),q:m.r.int(2,11)}),x=>gcd(x.p,x.q)===1&&x.q!==x.p&&x.q<2*x.p-1),T=4*p,parts=[p,p,q,2*p-q],sums=new Set<number>();
   for(let mask=1;mask<16;mask++){let n=0,t=0;for(let i=0;i<4;i++)if(mask&(1<<i)){n++;t+=parts[i];}if(n>=2)sums.add(t);}
   const can=[...sums].filter(x=>x<T),cannot=Array.from({length:T-1},(_,i)=>i+1).filter(x=>!sums.has(x));
   const bad=m.r.pick(cannot),good=m.r.shuffle(can).slice(0,3),show=(x:number)=>{const [a,b]=norm(x,T);return `${a}/${b}`;},ans=show(bad);
   const tC=360*q/T;
   return m.choose({ask:'Which of these fractions of the circle cannot be made by adding two or more of the parts?',answer:ans,
    context:['The circle is cut into 4 parts, A, B, C and D. The line XY is a diameter.',`The area of A is the same as the area of B.`,`The ratio of the area of A to the area of C is ${p} : ${q}.`],
    picture:mk([['A',0,90,'a'],['B',90,180,'b'],['C',180,180+tC,'c'],['D',180+tC,360,'d']],'A circle with a horizontal diameter XY. Above XY, parts A (on the right) and B (on the left) are the same size. Below XY the circle is cut into parts C and D.'),
    clue:'A and B make half the circle. Find the area of every part as a fraction of the circle.',start:`A and B are each ${p} units, so the whole circle is ${T} units.`,
    steps:[['A and B are the same size and together make half the circle.',`A = B = ${p} units, so A + B = ${2*p} units = half the circle`],['The whole circle is 4 times as many units as A.',`4 × ${p} = ${T} units`],['Find C and D.',`C = ${q} units, D = ${2*p} − ${q} = ${2*p-q} units`],['Check each fraction against the sums of two or more parts.',`${show(bad)} = ${bad} units out of ${T}. No sum of two or more parts makes it.`]],
    slips:[]},good.map(show));
  }},

 {id:'p6-f5-givers-share-with-rest',family:'read:p6-062',from:[62129,31727],title:'Some members give a fraction of their share to the others',objective:'Find one equal share first, then use the amount handed over and the extra each receiver got to work back to the total.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),set=m.r.pick([['stickers','pupils'],['packets of biscuits','families'],['pencils','children']] as const);
   const o=m.until(()=>({N:m.r.int(10,36),g:m.r.int(3,16),fr:m.r.pick([[1,2],[1,3],[1,4],[2,3],[3,4],[1,5],[2,5]] as F[]),s:m.r.int(4,30)}),
    x=>x.g<x.N-1&&(x.g*x.fr[0]*x.s)%x.fr[1]===0&&(x.g*x.fr[0]*x.s/x.fr[1])%(x.N-x.g)===0&&x.g*x.fr[0]*x.s/x.fr[1]/(x.N-x.g)>=2&&x.g*x.fr[0]*x.s/x.fr[1]/(x.N-x.g)<=20&&x.N*x.s<=900&&(x.s*x.fr[0])%x.fr[1]===0&&x.N-x.g!==x.s+x.g*x.fr[0]*x.s/x.fr[1]/(x.N-x.g));
   const {N,g,fr,s}=o,rest=N-g,give=g*fr[0]*s/fr[1],e=give/rest,T=N*s;
   const ctx=[`Some ${set[0]} were shared equally among ${N} ${set[1]}.`,`${g} of the ${set[1]} each gave away ${f(fr)} of their share to the other ${set[1]}.`,`As a result, each of the other ${set[1]} received ${e} more ${set[0]}.`];
   const steps:[string,string?][]=[[`Find the number of ${set[1]} who did not give.`,`${N} − ${g} = ${rest}`],[`The others received ${rest} × ${e} altogether.`,`${rest} × ${e} = ${give}`],[`${g} ${set[1]} gave away ${give} in all, so find what each gave.`,`${give} ÷ ${g} = ${give/g}`],[`That is ${f(fr)} of one share. Find one share.`,`${give/g} ÷ ${f(fr)} = ${s}`]];
   if(v===0)return m.ask({ask:`How many ${set[0]} were there at first?`,answer:T,context:ctx,
    clue:'Everyone had the same share. Find out how much was handed over, then how much one share was.',start:`The other ${set[1]} received ${rest} × ${e} ${set[0]} altogether.`,steps:[...steps,[`Multiply by the number of ${set[1]}.`,`${N} × ${s} = ${T}`]],
    slips:[slip(s,'only one share was given',`There are ${N} ${set[1]}, each with one share.`),slip(give,'the number given away was given','Find one share first, then all the shares.')]});
   return m.ask({ask:`How many ${set[0]} did each of the other ${set[1]} have in the end?`,answer:s+e,context:ctx,
    clue:'Find one share first. Those who did not give have their share and the extra.',start:`The other ${set[1]} received ${rest} × ${e} ${set[0]} altogether.`,steps:[...steps,['Add the extra to one share.',`${s} + ${e} = ${s+e}`]],
    slips:[slip(s,'only the share at first was given','Each of the others also received extra.'),slip(e,'only the extra was given','Add the extra to the share they already had.')]});
  }},

 {id:'p6-f5-fraction-from-changes',family:'read:p6-063',from:[90264,100925],title:'Find a fraction from changes to its top or bottom number',objective:'Turn each clue about the numerator and denominator into a condition and find the one fraction that fits them all.',skillIds:['P5.S.FRAC.01','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const o=m.until(()=>{const d=m.r.int(5,30),n=m.r.int(1,d-1),x=m.r.int(2,12);return {n,d,x};},z=>gcd(z.n,z.d)===1&&z.n+z.d>=9&&norm(z.n,z.d+z.x)[1]<=12&&norm(z.n,z.d+z.x)[0]!==z.n),{n,d,x}=o,S=n+d,[p,q]=norm(n,d+x),newDen=d+x,ans=f(n,d);
    return m.ask({ask:'What fraction am I thinking of?',answer:ans,extra:simple,
     context:['I am thinking of a fraction in its simplest form.',`The sum of its numerator and its denominator is ${S}.`,`When I add ${x} to the denominator, the fraction becomes ${f(p,q)}.`],
     clue:'The numerator and denominator add up to a fixed total. Draw them as units using the new fraction.',start:`After adding ${x} to the denominator, the numerator is ${p} units and the new denominator is ${q} units.`,
     steps:[['The numerator stays the same. The new total is the old total plus the amount added.',`${S} + ${x} = ${S+x}`],['In the new fraction, the numerator and denominator together make this many units.',`${p} + ${q} = ${p+q} units`],['Find one unit.',`${S+x} ÷ ${p+q} = ${(S+x)/(p+q)}`],['Find the numerator and the new denominator.',`numerator = ${p} × ${(S+x)/(p+q)} = ${n}, new denominator = ${q} × ${(S+x)/(p+q)} = ${newDen}`],['Take away what was added to find the old denominator.',`${newDen} − ${x} = ${d}, so the fraction is ${ans}`]].slice(0,5) as [string,string?][],
     slips:[slip(f(d,n),'numerator and denominator were swapped','The numerator is the top number.'),slip(f(p,q),'the new fraction was given','That is the fraction after adding. Find the one before.')]});
   }
   const o=m.until(()=>{const d=m.r.int(6,30),n=m.r.int(1,d-1),a=m.r.int(1,8),b=m.r.int(2,12);return {n,d,a,b};},z=>{
    if(gcd(z.n,z.d)!==1)return false;const A=norm(z.n+z.a,z.d),B=norm(z.n,z.d+z.b);if(A[1]>12||B[1]>12||f(A)===f(B)||A[0]>=A[1]||B[0]>=B[1])return false;
    let hits=0;for(let d=1;d<=150;d++)for(let n=1;n<d;n++)if((n+z.a)*A[1]===A[0]*d&&n*B[1]===B[0]*(d+z.b))hits++;return hits===1;});
   const {n,d,a,b}=o,A=norm(n+a,d),B=norm(n,d+b),ans=f(n,d);
   return m.ask({ask:'What fraction am I thinking of?',answer:ans,extra:simple,
    context:['I am thinking of a fraction less than 1.',`When I add ${a} to the numerator, the fraction becomes ${f(A)}.`,`When I add ${b} to the denominator, the fraction becomes ${f(B)}.`],
    clue:'Write what each clue says about the numerator and the denominator. Then try the values that fit.',start:`From the first clue, the new numerator is a multiple of ${A[0]} and the denominator is the same multiple of ${A[1]}.`,
    steps:[['The first clue: the denominator is a multiple of '+A[1]+'. List the fractions.',`${f(A)}, ${A[0]*2}/${A[1]*2}, ${A[0]*3}/${A[1]*3}, …`],['Take away '+a+' from each top number to get the numerator, and test the second clue.',`numerator = top − ${a}, then numerator ÷ (denominator + ${b}) must be ${f(B)}`],['Only one fraction fits both clues.',`${n}/${d}: (${n} + ${a})/${d} = ${f(A)} and ${n}/(${d} + ${b}) = ${f(B)}`]],
    slips:[slip(f(A),'the first new fraction was given','That is the fraction after adding. Find the one before.'),slip(f(n+a,d),'the changed numerator was given','Take away what was added to the numerator.')]});
  }},

 {id:'p6-f5-two-alternative-swaps',family:'read:p6-064',from:[76589,37133],title:'Two different swaps or gifts between two people',objective:'Write the result of each alternative as its own equation, use the simpler one first, then use the other to find the second amount.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r);
   if(v===0){
    const pair=m.r.pick([['apples','pears'],['mangoes','oranges'],['peaches','plums']] as const),o=m.until(()=>({f1:m.r.pick([[1,4],[1,5],[1,3],[2,5],[1,2]] as F[]),f2:m.r.pick([[1,4],[1,5],[2,5],[1,3],[3,8]] as F[]),a:m.r.int(5,40)*8,p:m.r.int(5,40)*8}),z=>(z.a*z.f1[0])%z.f1[1]===0&&(z.p*z.f2[0])%z.f2[1]===0&&z.a!==z.p&&z.a+z.p<=500&&fraction(z.a,z.a+z.p)!==f(z.f2[1]-z.f2[0],z.f2[1]));
    const {f1,f2,a,p}=o,X=p+a*f1[0]/f1[1],Y=p-p*f2[0]/f2[1],tot=a+p,ans=fraction(a,tot);
    return m.ask({ask:`What fraction of the fruit is ${pair[0]}? Give your answer in simplest form.`,answer:ans,extra:simple,
     context:[`${A} has some ${pair[0]} and some ${pair[1]}.`,`If ${A} swaps ${f(f1)} of the ${pair[0]} for the same number of ${pair[1]}, ${A} will have ${X} ${pair[1]}.`,`If instead ${A} swaps ${f(f2)} of the ${pair[1]} for the same number of ${pair[0]}, ${A} will have ${Y} ${pair[1]} left.`],
     clue:'The two swaps are different choices. Use the second one first: it only changes the '+pair[1]+'.',start:`After swapping ${f(f2)} of the ${pair[1]} away, ${f(f2[1]-f2[0],f2[1])} of the ${pair[1]} are left. That is ${Y}.`,
     steps:[[`Find the fraction of ${pair[1]} left in the second swap.`,`1 − ${f(f2)} = ${f2[1]-f2[0]}/${f2[1]}`],[`Find the ${pair[1]} at first.`,`${Y} ÷ ${f2[1]-f2[0]} × ${f2[1]} = ${p}`],[`In the first swap, the ${pair[1]} gained are the extra ones.`,`${X} − ${p} = ${X-p}`],[`That is ${f(f1)} of the ${pair[0]}, so find all the ${pair[0]}.`,`${X-p} ÷ ${f1[0]} × ${f1[1]} = ${a}`],['Find the fraction.',`${a}/${tot} = ${ans}`]],
     slips:[slip(fraction(p,tot),`the fraction of ${pair[1]} was given`,`The question asks for the ${pair[0]}.`),slip(fraction(a,p),`${pair[0]} were compared with ${pair[1]}, not with all the fruit`,'Compare with all the fruit.')]});
   }
   const o=m.until(()=>({J:12*m.r.int(5,20),K:m.r.int(20,200),f1:m.r.pick([[1,2],[2,3],[3,4],[5,6]] as F[]),f2:m.r.pick([[1,3],[1,4],[1,6],[1,2]] as F[])}),z=>{
    if(f(z.f1)===f(z.f2)||z.f1[0]/z.f1[1]<=z.f2[0]/z.f2[1]||z.J+z.K>420)return false;
    const d1=z.K+z.J*(2*z.f1[0]-z.f1[1])/z.f1[1],d2=z.K+z.J*(2*z.f2[0]-z.f2[1])/z.f2[1];return d1>0&&d2>0&&d1!==d2;});
   const {J,K,f1,f2}=o,e1=K+J*(2*f1[0]-f1[1])/f1[1],e2=K+J*(2*f2[0]-f2[1])/f2[1],g1=J*f1[0]/f1[1],tot=J+K;
   const say=`will have`;
   const dif=norm(f1[0]*f2[1]-f2[0]*f1[1],f1[1]*f2[1]);
   return m.ask({ask:'How many cards do they have altogether?',answer:tot,
    context:[`${A} and ${B} each have some game cards.`,`If ${A} gives ${B} ${f(f1)} of ${A}’s cards, ${B} ${say} ${e1} more cards than ${A}.`,`If instead ${A} gives ${B} ${f(f2)} of ${A}’s cards, ${B} ${say} ${e2} more cards than ${A}.`],
    clue:'The two gifts are different choices, not one after the other. When cards are given, the gap changes by twice the number of cards given.',start:`${B} gains the cards and ${A} loses them, so the gap between them changes by twice the cards given.`,
    steps:[['The two gaps are different because ${A} gave different amounts. Find how much the gap differs.'.replace('${A}',A),`${e1} − ${e2} = ${e1-e2} cards`],['This is twice the difference in the cards given. Find the difference in the cards given.',`${e1-e2} ÷ 2 = ${(e1-e2)/2} cards`],[`The difference in the gifts is the difference of the two fractions of ${A}’s cards. Find ${A}’s cards.`,`${f(f1)} − ${f(f2)} = ${f(dif)}, so ${A} has ${(e1-e2)/2} ÷ ${f(dif)} = ${J} cards`],[`Use the first gift to find ${B}’s cards.`,`${A} gives ${g1}, so ${B} + ${g1} = ${J-g1} + ${e1}, which gives ${B} = ${K}`],['Add.',`${J} + ${K} = ${tot}`]],
    slips:[slip(K,`only ${B}’s cards were given`,'The question asks for the cards of both.'),slip(J,`only ${A}’s cards were given`,'The question asks for the cards of both.')]});
  }},

 {id:'p6-f5-show-sum-by-parts',family:'read:p6-108',from:[87848],title:'Show a fraction sum by cutting a rectangle into equal parts',objective:'Add the shaded fractions of two identical rectangles, then say how many equal parts the third rectangle needs and how many to shade.',skillIds:['P5.S.FRAC.03','P5.S.FRAC.04'],
  make:m=>{
   const o=m.until(()=>{const b=m.r.int(2,8),d=m.r.int(2,8);return {b,d,a:m.r.int(1,b-1),c:m.r.int(1,d-1)};},z=>z.b!==z.d&&z.a*z.d+z.c*z.b<z.b*z.d);
   const {a,b,c,d}=o,[sn,sd]=norm(a*d+c*b,b*d),W=8,H=3,gap=10,L=lcm(b,d);
   const strips=(x0:number,n:number,shaded:number):FigureItem[]=>Array.from({length:n},(_,j)=>({k:'poly' as const,p:rect(x0+j*W/n,0,W/n,H),fill:j<shaded?'shade' as const:'none' as const}));
   return m.pair({ask:'(a) How many equal parts must Figure C have? Use the fewest parts that work. (b) How many of the parts must be shaded in Figure C?',
    context:['Figures A, B and C are identical rectangles.','Figure A and Figure B are each cut into equal parts and some parts are shaded.','Figure C must show the sum of the fractions shaded in Figure A and Figure B.'],
    picture:figure(`Three identical rectangles side by side. Figure A is cut into ${b} equal parts with ${a} shaded. Figure B is cut into ${d} equal parts with ${c} shaded. Figure C is not cut.`,[...strips(0,b,a),...strips(gap,d,c),...strips(2*gap,1,0),{k:'text',at:[W/2,H+0.9],t:'A'},{k:'text',at:[gap+W/2,H+0.9],t:'B'},{k:'text',at:[2*gap+W/2,H+0.9],t:'C'}]),
    clue:'Find the sum of the two shaded fractions. The bottom number of the sum in simplest form is the number of equal parts.',start:`Figure A shows ${f(a,b)} and Figure B shows ${f(c,d)}. Add them using a common denominator.`,
    steps:[['Write the fractions shaded in A and B.',`${f(a,b)} and ${f(c,d)}`],['Change them to the same denominator and add.',`${a*(L/b)}/${L} + ${c*(L/d)}/${L} = ${a*(L/b)+c*(L/d)}/${L}`],['Write the sum in simplest form.',`${f(sn,sd)}`],['The bottom number is the number of equal parts. The top number is the number of parts shaded.',`${sd} equal parts, ${sn} shaded`]]},[sd,sn],['(a) Equal parts in Figure C','(b) Parts shaded in Figure C']);
  }},

 {id:'p6-f5-bags-linked-sizes',family:'read:p6-109',from:[44919],title:'Items packed into bags whose sizes are linked',objective:'Write each bag size from the small bag, use the fractions to link the packed amounts to the whole, and find a total or a bag size.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),item=m.r.pick(['keychains','bookmarks','badges']);
   const o=m.until(()=>{
    const p=m.r.pick([[1,2],[2,5],[3,8],[1,3],[3,5],[2,3],[3,4]] as F[]),q=m.r.pick([[1,2],[1,3],[2,3],[3,4],[2,5],[3,5]] as F[]),k=m.r.int(2,5),ns=m.r.int(6,16),nm=m.r.int(2,6),x=m.r.int(3,25),P1=(ns+k*nm)*x;
    if((P1*p[1])%p[0]!==0)return null;const T=P1*p[1]/p[0],R=T-P1;if(T>1500||T<100||(R*q[0])%q[1]!==0)return null;
    const Q=R*q[0]/q[1],nbs=[3,4,5,6,7,8,9].filter(n=>Q%n===0&&Q/n-x>=2&&Q/n-x<=20);if(!nbs.length)return null;const nb=m.r.pick(nbs);
    return {p,q,k,ns,nm,x,T,P1,Q,nb,e:Q/nb-x,free:R-Q};},z=>z!==null)!;
   const {p,q,k,ns,nm,x,T,P1,Q,nb,e,free}=o;
   const ctx=[`${who} made some ${item} for a charity sale.`,`${f(p)} of the ${item} were packed into ${ns} small bags and ${nm} medium bags.`,`${f(q)} of the remaining ${item} were packed into ${nb} big bags.`,`The rest were given away as free samples.`,`Bags of the same size held the same number of ${item}. Each medium bag held ${k} times as many ${item} as each small bag.`,`Each big bag held ${e} more ${item} than each small bag.`];
   const S=ns+k*nm,bn=q[0]*(p[1]-p[0])*S,bd=q[1]*p[0],big=mixed(bn,bd),extra=mixed(bn-nb*bd,bd);
   const steps:[string,string?][]=[['Let a small bag hold 1 unit. Find the units in the small and medium bags.',`${ns} + ${nm} × ${k} = ${S} units`],[`These ${S} units are ${f(p)} of all the ${item}. Find the units in the remaining ${item}.`,`${S} × ${fraction(p[1]-p[0],p[0])} = ${mixed(S*(p[1]-p[0]),p[0])} units`],[`The big bags hold ${f(q)} of the remaining ${item}.`,`${f(q)} × ${mixed(S*(p[1]-p[0]),p[0])} = ${big} units`],[`Each big bag is 1 unit and ${e} more, so ${nb} big bags are ${nb} units and ${nb*e} ${item}. Compare.`,`${big} − ${nb} = ${extra} units = ${nb*e} ${item}`],['Find 1 unit.',`${nb*e} ÷ ${extra} = ${x}`]];
   const clue='Call the number in a small bag one unit. Write every bag in units, and use the fractions to compare the packings.';
   const start=`A medium bag is ${k} units and a big bag is 1 unit and ${e} more.`;
   if(v===0)return m.ask({ask:`How many ${item} were there altogether?`,answer:T,context:ctx,clue,start,steps:[...steps,['Find the first packing, then the whole.',`${S} × ${x} = ${P1}, and ${P1} ÷ ${p[0]} × ${p[1]} = ${T}`]],slips:[slip(P1,'only the first packing was given','That is only the first packing. It is just '+f(p)+' of the whole.'),slip(T-P1,'the remaining amount was given','Add the first packing back to find the whole.')]});
   if(v===1)return m.ask({ask:`How many ${item} were in each big bag?`,answer:x+e,context:ctx,clue,start,steps:[...steps,['A big bag has e more than a small bag.'.replace('e more',`${e} more`),`${x} + ${e} = ${x+e}`]],slips:[slip(x,'the number in a small bag was given','A big bag holds more than a small bag.'),slip(k*x,'the number in a medium bag was given','Use the big bag: small bag + '+e+'.')]});
   return m.ask({ask:`How many ${item} were given away as free samples?`,answer:free,context:ctx,clue,start,steps:[...steps,['Find the first packing, the big bags and the whole.',`first: ${S} × ${x} = ${P1}, big bags: ${nb} × ${x+e} = ${Q}, whole: ${P1} ÷ ${p[0]} × ${p[1]} = ${T}`],['Take away both packings.',`${T} − ${P1} − ${Q} = ${free}`]],slips:[slip(T-P1,'only the first packing was taken away','Also take away the big bags’ packing.'),slip(T,'the whole was given','Take away what was packed.')]});
  }},

 {id:'p6-f5-possible-fraction-pair',family:'read:p6-110',from:[76232],title:'Which pair of fractions completes the whole?',objective:'Subtract the known fraction from one whole, then choose the pair that adds to what is left and fits the order given.',skillIds:['P5.S.FRAC.03','P5.S.FRAC.01'],
  make:m=>{
   const [A,B,C]=(()=>{const a=m.r.pick(NAMES),b=m.r.pick(NAMES.filter(n=>n!==a)),c=m.r.pick(NAMES.filter(n=>n!==a&&n!==b));return [a,b,c];})();
   const o=m.until(()=>{const ate=m.r.pick([[1,2],[1,3],[1,4],[2,5],[3,8],[1,6]] as F[]),D=m.r.pick([12,24,20,30,40,16]),R=Math.floor(D*(ate[1]-ate[0])/ate[1]),i=m.r.int(1,Math.floor((R-1)/2)),j=R-i;return {ate,D,i,j};},z=>{
    const rest=norm(z.ate[1]-z.ate[0],z.ate[1]);if((z.D*rest[0])%rest[1]!==0)return false;const R=z.D*rest[0]/rest[1];if(z.i+z.j!==R)return false;
    return norm(z.i,z.D)[1]<=12&&norm(z.j,z.D)[1]<=12&&z.i<z.j&&norm(z.i,z.D)[1]!==norm(z.j,z.D)[1];});
   const {ate,D,i,j}=o,R=i+j,rest=norm(ate[1]-ate[0],ate[1]),sh=(n:number)=>f(norm(n,D)),txt=(s:number,u:number)=>`${A} ate ${sh(s)} and ${C} ate ${sh(u)}.`;
   const cands:[number,number][]=[[i,j+1],[i+1,j+2],[Math.max(1,i-1),j],[i,j-1],[i+2,j]].filter(([s,u])=>s>0&&u>0&&s+u!==R&&s<u) as [number,number][];
   const ans=txt(i,j),swap=txt(j,i),extra=m.r.shuffle(cands.filter(([s,u])=>txt(s,u)!==ans)).slice(0,2).map(([s,u])=>txt(s,u));
   return m.choose({ask:`Which one shows the fractions of the pizza that ${A} and ${C} could have eaten?`,answer:ans,
    context:[`${A}, ${B} and ${C} ate a whole pizza together. Nothing was left.`,`${B} ate ${f(ate)} of the pizza.`,`${A} ate less of the pizza than ${C}.`],
    clue:'Find the fraction of the pizza left for the other two. Then check two things: the sum, and who ate less.',start:`${B} ate ${f(ate)}, so the other two ate 1 − ${f(ate)} together.`,
    steps:[[`Find the fraction eaten by ${A} and ${C} together.`,`1 − ${f(ate)} = ${f(rest)}`],['Check the sum in each choice.',`${sh(i)} + ${sh(j)} = ${f(norm(R,D))}`],[`${A} ate less than ${C}.`,`${sh(i)} is less than ${sh(j)}`]],
    slips:[slip(swap,`${A} ate more than ${C} in this choice`,`The two fractions add up correctly, but ${A} must have eaten less than ${C}.`)]},[swap,...extra],4);
  }},

 {id:'p6-f5-fractions-two-statements',family:'read:p6-111',from:[71469],title:'Two statements about fractions of the same two quantities',objective:'Make the fraction of one quantity the same in both statements, subtract to remove it, and find each quantity.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),set=m.r.pick([['red','blue','marbles'],['green','yellow','beads'],['black','white','buttons']] as const);
   const o=m.until(()=>{
    const r1=m.r.pick([[1,4],[1,5],[1,6],[1,8],[1,10]] as F[]),k=m.r.pick([2,3]),r2=norm(k*r1[0],r1[1]),c1=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6]] as F[]),c2=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6]] as F[]),
     Rr=lcm(r1[1],r2[1])*m.r.int(1,6),Bb=lcm(c1[1],c2[1])*m.r.int(1,8);
    return {r1,k,r2,c1,c2,Rr,Bb};},z=>z.k*z.c1[0]<z.c1[1]&&(v===0||z.Rr-z.Bb>3)&&z.k*z.c1[0]*z.c2[1]!==z.c2[0]*z.c1[1]&&z.Rr!==z.Bb&&z.Rr+z.Bb<=300&&z.Rr>=20&&z.Bb>=20);
   const {r1,k,r2,c1,c2,Rr,Bb}=o,X=Rr*r1[0]/r1[1]+Bb*c1[0]/c1[1],Y=Rr*r2[0]/r2[1]+Bb*c2[0]/c2[1],tot=Rr+Bb;
   const kc:F=norm(k*c1[0],c1[1]),big=kc[0]*c2[1]>c2[0]*kc[1],coef:F=big?norm(kc[0]*c2[1]-c2[0]*kc[1],kc[1]*c2[1]):norm(c2[0]*kc[1]-kc[0]*c2[1],kc[1]*c2[1]),gap=Math.abs(k*X-Y);
   const ctx=[`${who} had some ${set[0]} ${set[2]} and some ${set[1]} ${set[2]} in a box.`,`The sum of ${f(r1)} of the ${set[0]} ${set[2]} and ${f(c1)} of the ${set[1]} ${set[2]} is ${X}.`,`The sum of ${f(r2)} of the ${set[0]} ${set[2]} and ${f(c2)} of the ${set[1]} ${set[2]} is ${Y}.`];
   const steps:[string,string?][]=[[`Make the ${set[0]} fractions match. Multiply the first statement by ${k}.`,`${f(r2)} of ${set[0]} + ${f(kc)} of ${set[1]} = ${k} × ${X} = ${k*X}`],[`Subtract the statement that has ${f(r2)} of ${set[0]} in it, so the ${set[0]} cancel.`,`${f(coef)} of the ${set[1]} = ${gap}`],[`Find the number of ${set[1]} ${set[2]}.`,`${gap} ÷ ${f(coef)} = ${Bb}`],[`Use the first statement to find the ${set[0]} ${set[2]}.`,`${f(r1)} of ${set[0]} = ${X} − ${f(c1)} × ${Bb} = ${X-Bb*c1[0]/c1[1]}, so ${set[0]} = ${Rr}`]];
   const clue='Make the amount of one kind the same in both statements. Then subtract one statement from the other.',start=`Multiply the first statement by ${k}. Then the ${set[0]} ${set[2]} have ${f(r2)} in both.`;
   if(v===0)return m.pair({ask:`(a) How many ${set[2]} were in the box altogether? (b) How many ${set[1]} ${set[2]} were there?`,context:ctx,clue,start,steps:[...steps,['Add for the total.',`${Rr} + ${Bb} = ${tot}`]]},[tot,Bb],[`(a) ${set[2]} altogether`,`(b) ${set[1]} ${set[2]}`]);
   return m.ask({ask:`How many more ${set[0]} ${set[2]} than ${set[1]} ${set[2]} were there?`,answer:Rr-Bb,context:ctx,unit:set[2],clue,start,steps:[...steps,['Find the difference.',`${Rr} − ${Bb} = ${Rr-Bb}`]],
    slips:[slip(tot,'the total was given','The question asks for the difference.'),slip(Rr,'the number of one kind was given','Subtract the two kinds.')]});
  }},

 {id:'p6-f5-successive-pourings',family:'read:p6-112',from:[100116],title:'How many pourings leave a stated fraction of the water',objective:'Spot that each pouring leaves a fraction that cancels with the next, then find the number of pourings or the fraction left.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),s=m.r.pick([2,2,3,4]);
   const ctx=[`${who} had some water in a tank.`,`${who} first poured out ${f(1,s)} of the water.`,`Then ${who} poured out ${f(1,s+1)} of the water that was left.`,`In the third pouring, ${who} poured out ${f(1,s+2)} of the water that was left, and so on. Each pouring takes out a fraction of the water left, and the bottom number goes up by 1 each time.`];
   const chain=`(${s-1}/${s}) × (${s}/${s+1}) × (${s+1}/${s+2}) × …`;
   if(v===0){
    const K=m.r.int(5,12),n=(s-1)*(K-1);
    return m.ask({ask:`How many pourings are needed to leave exactly ${f(1,K)} of the original water in the tank?`,answer:n,context:ctx,
     clue:'After each pouring, find the fraction of the water that is left. Multiply them and look for numbers that cancel.',start:`After the first pouring, ${f(s-1,s)} of the water is left. After the second, ${f(s-1,s)} × ${f(s,s+1)} of the water is left.`,
     steps:[['Write the fraction left after each pouring and multiply.',chain],['Top and bottom numbers cancel in a line. After n pourings the water left is:',`${s-1}/(${s-1} + n)`],['Make it equal to the fraction asked for.',`${s-1}/(${s-1} + n) = 1/${K}, so ${s-1} + n = ${(s-1)*K}`],['Find n.',`n = ${(s-1)*K} − ${s-1} = ${n}`]],
     slips:[slip(K,`the bottom number ${K} was given`,'The fraction left is 1 over a number made from the number of pourings plus the start.'),slip(K-1,`${K-1} was given`,s===2?'Check the start again: the first pouring takes out 1/2.':`The first pouring takes out ${f(1,s)}, so the top number is ${s-1}. Check the cancelling.`)]});
   }
   const n=m.r.int(6,14),ans=fraction(s-1,s-1+n);
   return m.ask({ask:`What fraction of the original water is left after ${n} pourings? Give your answer in simplest form.`,answer:ans,extra:simple,context:ctx,
    clue:'After each pouring, find the fraction of the water that is left. Multiply them and look for numbers that cancel.',start:`After the first pouring, ${f(s-1,s)} of the water is left. After the second, ${f(s-1,s)} × ${f(s,s+1)} of the water is left.`,
    steps:[['Write the fraction left after each pouring and multiply.',chain],['Top and bottom numbers cancel in a line, leaving the first top number over the last bottom number.',`${s-1}/${s-1+n}`],['Simplify.',ans]],
    slips:[slip(fraction(1,s+n),'the last pouring’s fraction was given','That is the fraction poured out each time. Find the water left.'),slip(fraction(n,s+n-1),'the fraction poured out was found','The question asks for the water left, not the water poured out.')]});
  }},
];
export default define(6,PATTERNS);
