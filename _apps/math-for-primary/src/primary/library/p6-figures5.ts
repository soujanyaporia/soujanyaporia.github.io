import {define,type Pattern} from './define';
import {figure,table,polar,type FigureItem} from './figure';
import {NAMES,lcm,plain,type Slip,type Step} from '../core/kit';

/** Number patterns, circles round squares, and counting along lines. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const ex=(c:number,k:number,L:string)=>`${c===1?'':c}${L} + ${k}`;
const uniq=(a:string[])=>[...new Set(a)];

const PATTERNS:Pattern[]=[
 {id:'p6-fig5-expression-sequence',family:'patterns:F009',from:[101575,34267],title:'Patterns of expressions with a letter',objective:'Find how the number of letters and the number added go up from term to term, then use that to build a missing term or find the letter.',skillIds:['P6.S.ALG.02','P6.S.ALG.04'],
  make:m=>{
   const L=m.r.pick(['a','b','x','y','p']),c1=m.r.int(1,5),dc=m.r.int(1,4),k1=m.r.int(1,6),dk=m.r.int(1,5),v=m.variant(3);
   const C=(n:number)=>c1+dc*(n-1),K=(n:number)=>k1+dk*(n-1),E=(n:number)=>ex(C(n),K(n),L);
   const rule=`${L}’s go up by ${dc} and the number added goes up by ${dk}`;
   if(v===0){
    const T=m.r.int(7,12),ans=E(T);
    return m.choose({ask:`What is Term ${T} of the pattern?`,context:['The table shows the first four terms of a pattern of expressions. The pattern carries on in the same way.'],
     picture:table('The first four terms',['Term 1','Term 2','Term 3','Term 4'],[[1,2,3,4].map(E)]),
     answer:ans,clue:'Look at how the number of letters changes from one term to the next, and then how the number added changes.',start:`Compare Term 1, ${E(1)}, with Term 2, ${E(2)}.`,
     steps:[['Find how each part goes up from term to term.',`the ${L}’s go up by ${dc}; the number added goes up by ${dk}`],[`Term ${T} is ${T-1} steps after Term 1. Find the number of ${L}’s.`,`${c1} + ${dc} × ${T-1} = ${C(T)}`],['Find the number added.',`${k1} + ${dk} × ${T-1} = ${K(T)}`],['Write the term.',ans]],
     slips:[s(ex(c1+dc*T,k1+dk*T,L),`${T} steps were taken instead of ${T-1}`,`Term 1 is the start, so Term ${T} is only ${T-1} steps on.`),s(ex(C(T),K(T-1),L),'the added number was found for the wrong term','Find the number added in the same way as the number of letters.')]},
     uniq([ex(c1+dc*T,k1+dk*T,L),ex(C(T),K(T-1),L),ex(C(T-1),K(T),L),ex(C(T)+1,K(T),L)]).filter(x=>x!==ans));
   }
   if(v===1){
    const j=m.r.int(2,4),ans=E(j+1);
    return m.choose({ask:'What is the missing expression in the box?',context:['The pattern of expressions carries on in the same way.'],
     picture:table('Six terms of a pattern',[1,2,3,4,5,6].map(n=>`Term ${n}`),[[1,2,3,4,5,6].map(n=>n===j+1?'?':E(n))]),
     answer:ans,clue:'Find how much each part goes up from one term to the next.',start:`Compare Term 1, ${E(1)}, with Term 2, ${E(2)}.`,
     steps:[['Find how each part goes up from term to term.',rule],[`The missing term is Term ${j+1}. Add one step to Term ${j}.`,`${E(j)} → ${ans}`]],
     slips:[s(E(j+2),'the term after the missing one was given','That is the next term. The box comes between the terms on each side.')]},
     uniq([E(j+2),E(j),ex(C(j+1)+1,K(j+1),L),ex(C(j+1),K(j+1)+1,L)]).filter(x=>x!==ans));
   }
   const T=m.r.int(6,10),val=m.r.int(2,9),W=C(T)*val+K(T);
   return m.ask({ask:`Term ${T} of the pattern is equal to ${W}. What is the value of ${L}?`,context:['The table shows the first four terms of a pattern of expressions. The pattern carries on in the same way.'],
    picture:table('The first four terms',['Term 1','Term 2','Term 3','Term 4'],[[1,2,3,4].map(E)]),answer:val,
    clue:'First build Term '+T+' as an expression. Then make it equal to the number given.',start:`Find how the ${L}’s and the numbers added go up from Term 1 to Term 2.`,
    steps:[['Find the number of '+L+'’s in Term '+T+'.',`${c1} + ${dc} × ${T-1} = ${C(T)}`],['Find the number added.',`${k1} + ${dk} × ${T-1} = ${K(T)}`],['Take the number added away from the total.',`${W} − ${K(T)} = ${W-K(T)}`],['Divide by the number of '+L+'’s.',`${W-K(T)} ÷ ${C(T)} = ${val}`]],
    slips:[s(W-K(T),'the amount was not divided by the number of letters',`That is ${C(T)} lots of ${L}. Divide by ${C(T)}.`),s(plain(W/C(T)),'the number added was forgotten',`Take away the ${K(T)} that is added first.`)]});
  }},

 {id:'p6-fig5-quotient-remainder-figures',family:'patterns:F013',from:[59398],title:'Squares and circles: quotient and remainder',objective:'Link two number patterns and the quotient and remainder of one divided by the other to find which figure a count belongs to.',skillIds:['P4.S.WN.05','P4.S.MD.03'],
  make:m=>{
   const r=m.r.pick([1,2]),v=m.variant(3),S=(n:number)=>n*(n+2)+r,Cn=(n:number)=>n+2,who=m.r.pick(NAMES);
   const pic=table('Squares and circles in Figures 1 to 4',['Figure number',1,2,3,4],[['Number of squares',...[1,2,3,4].map(S)],['Number of circles',...[1,2,3,4].map(Cn)],['Squares ÷ circles',...[1,2,3,4].map(n=>`${n} R ${r}`)]]);
   const context=[`${who} makes figures from squares and circles in a pattern. The table shows the first four figures. R stands for remainder.`,'The pattern carries on in the same way.'];
      if(v===0){
    const n=m.r.int(20,60),Sx=S(n);
    return m.ask({ask:`One figure has ${Sx} squares. When its number of squares is divided by its number of circles, what is the quotient?`,context,picture:pic,answer:n,
     clue:'In the table the quotient is the figure number, and the circles are 2 more than the figure number.',start:'Squares = figure number × circles + remainder.',
     steps:[['Take away the remainder.',`${Sx} − ${r} = ${Sx-r}`],['This is figure number × (figure number + 2). Add 1 to make a square number.',`${Sx-r} + 1 = ${Sx-r+1} = ${n+1} × ${n+1}`],['The figure number is 1 less. It is the quotient.',`${n+1} − 1 = ${n}`]],
     slips:[s(n+1,'the square root was not reduced by 1','Figure number × (figure number + 2) is one less than a square number, so take 1 away from the square root.'),s(Cn(n),'the number of circles was given','That is the number of circles. The quotient is the figure number.')]});
   }
   if(v===1){
    const n=m.r.int(20,60),Sx=S(n),tot=Sx+Cn(n);
    return m.ask({ask:`One figure has ${Sx} squares. How many squares and circles does it have altogether?`,context,picture:pic,answer:tot,
     clue:'Find the figure number first. Then find its circles.',start:'The quotient is the figure number, and squares = figure number × circles + remainder.',
     steps:[['Take away the remainder.',`${Sx} − ${r} = ${Sx-r}`],['This is figure number × (figure number + 2). Add 1 to make a square number.',`${Sx-r} + 1 = ${n+1} × ${n+1}`],['The figure number is 1 less.',`${n+1} − 1 = ${n}`],['The circles are 2 more than the figure number.',`${n} + 2 = ${n+2}`],['Add the squares and the circles.',`${Sx} + ${n+2} = ${tot}`]],
     slips:[s(Sx,'only the squares were given','The question asks for the squares and the circles together.'),s(n+2,'only the circles were given','Add the squares as well.')]});
   }
   const Q=m.r.int(20,60),Sx=S(Q);
   return m.ask({ask:`In one figure, the number of squares divided by the number of circles gives a quotient of ${Q} and a remainder of ${r}. How many squares does the figure have?`,context,picture:pic,answer:Sx,
    clue:'In the table the quotient is the figure number, and the circles are 2 more than the figure number.',start:`The figure number is ${Q}.`,
    steps:[['The quotient is the figure number, so the circles are 2 more.',`${Q} + 2 = ${Q+2}`],['Squares = quotient × circles + remainder.',`${Q} × ${Q+2} + ${r} = ${Sx}`]],
    slips:[s(Q*Q+r,'the circles were taken to be the same as the figure number','The number of circles is 2 more than the figure number.'),s(Q*(Q+2),'the remainder was left out','Add the remainder to the product.')]});
  }},

 {id:'p6-fig5-square-in-circle',family:'geometry-shapes:F034',from:[103259],title:'A square that just fits inside a circle',objective:'Use the fact that the diagonal of the square is the diameter of the circle to link the area of the square and the circle.',skillIds:['P6.S.CIRCLE.01','P5.S.SHAPE.02'],
  make:m=>{
   const r=m.r.int(3,14),A=2*r*r,v=m.variant(3),obj=m.r.pick(['peg','tile','block']);
   const pts=[0,90,180,270].map(a=>polar([0,0],r,a));
   const base:FigureItem[]=[{k:'circle',c:[0,0],r},{k:'poly',p:pts,fill:'a'}];
   if(v===1){
    const d=2*r;
    return m.ask({ask:`What is the area of the square ${obj}?`,unit:'cm²',context:[`A square ${obj} just fits in a round hole. All four corners of the ${obj} touch the edge of the hole. The hole has a diameter of ${d} cm.`],
     picture:figure(`A square drawn inside a circle so that its four corners touch the circle. The circle has a diameter of ${d} cm.`,[...base,{k:'line',p:[pts[2],pts[0]],dash:true},{k:'side',a:pts[2],b:pts[0],t:`${d} cm`,flip:true}]),answer:A,
     clue:'The long line across the square from corner to corner is also a line across the circle.',start:`The diagonal of the square is ${d} cm. A square is a rhombus, so its area is half of diagonal × diagonal.`,
     steps:[['The diagonal of the square is the diameter of the hole. Both diagonals are the same length.',`${d} cm`],['Area of a square = half × diagonal × diagonal.',`1/2 × ${d} × ${d} = ${A} cm²`]],
     slips:[s(d*d,'the half was left out','The area of a square from its diagonals is half of diagonal × diagonal.'),s(d,'the diameter was given','That is the diagonal. Find the area of the square.')]});
   }
   const pic=figure(`A square drawn inside a circle so that its four corners touch the circle. The area of the square is ${A} square centimetres.`,[...base,{k:'text',at:[0,0],t:`${A} cm²`}]);
   const context=[`A square ${obj} just fits in a round hole. All four corners of the ${obj} touch the edge of the hole. The area of the ${obj} is ${A} cm².`];
   if(v===0)return m.ask({ask:'What is the radius of the round hole?',unit:'cm',context,picture:pic,answer:r,
    clue:'The long line across the square from corner to corner is also the diameter of the hole.',start:`A square is a rhombus, so its area is half of diagonal × diagonal. The area is ${A} cm².`,
    steps:[['Area of a square = half × diagonal × diagonal. Find diagonal × diagonal.',`${A} × 2 = ${2*A}`],['Find the diagonal, which is the diameter of the hole.',`${2*A} = ${2*r} × ${2*r}, so the diagonal is ${2*r} cm`],['Halve the diameter.',`${2*r} ÷ 2 = ${r} cm`]],
    slips:[s(2*r,'the diameter was given','That is the diameter. The radius is half of it.'),s(A/2,'the area was halved and left there','Find the number that multiplies by itself to make diagonal × diagonal.')]});
   const area=3.14*r*r;
   return m.ask({ask:'What is the area of the round hole? Take π = 3.14.',unit:'cm²',context,picture:pic,answer:area,
    clue:'The long line across the square from corner to corner is also the diameter of the hole.',start:'Find the diagonal of the square from its area.',
    steps:[['Area of a square = half × diagonal × diagonal. Find diagonal × diagonal.',`${A} × 2 = ${2*A}`],['The diagonal is the diameter.',`${2*A} = ${2*r} × ${2*r}, so the diameter is ${2*r} cm`],['The radius is half of it.',`${2*r} ÷ 2 = ${r} cm`],['Area of a circle = π × radius × radius.',`3.14 × ${r} × ${r} = ${plain(area)} cm²`]],
    slips:[s(3.14*A,'the area of the square was used as the radius squared','The radius squared is half of the area of the square, not all of it.'),s(3.14*2*r*2*r,'the diameter was used as the radius','Use the radius, which is half of the diameter.')]});
  }},

 {id:'p6-fig5-common-repeats',family:'patterns:F012',from:[55888],title:'Two designs and a common repeat',objective:'Find the shortest length where both designs end together, use the difference in their counts there, and scale up to a wall.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],
  make:m=>{
   const [a10,b10]=m.r.pick([[6,9],[8,12],[4,6],[9,12],[6,8],[12,18],[10,15]]),l10=lcm(a10,b10),[A,B]=m.r.pick([['stars','circles'],['flowers','leaves'],['hearts','diamonds'],['triangles','dots']]),v=m.variant(2);
   const {p,q,k}=m.until(()=>({p:m.r.int(2,6),q:m.r.int(2,5),k:m.r.int(5,30)}),x=>(l10/a10)*x.p-(l10/b10)*x.q>0&&l10*x.k/10<=50);
   const sa=l10/a10,sb=l10/b10,d0=sa*p-sb*q,D=d0*k,len=l10*k/10,who=m.r.pick(NAMES);
   const pic=table('The top and the bottom of the wall',['','Top part','Bottom part'],[['Length of each equal part',`${a10/10} m`,`${b10/10} m`],['Painted in each part',`${p} ${A}`,`${q} ${B}`]]);
   const context=[`${who} decorates a wall. The top part of the wall is divided into equal parts and the bottom part into equal parts, as shown in the table. Both parts of the wall have the same length. Both end with a whole equal part.`];
   const common:Step[]=[['Find the shortest length where both designs end together.',`${a10/10} m and ${b10/10} m: ${l10/10} m`],[`In ${l10/10} m, count the ${A}.`,`${sa} × ${p} = ${sa*p}`],[`In ${l10/10} m, count the ${B}.`,`${sb} × ${q} = ${sb*q}`],['Find the difference in every '+plain(l10/10)+' m.',`${sa*p} − ${sb*q} = ${d0}`]];
   if(v===0)return m.ask({ask:`There are ${D} more ${A} than ${B} on the wall. What is the length of the wall?`,unit:'m',context,picture:pic,answer:len,
    clue:'Find a length where the two designs end together, and see how many more of one there are in that length.',start:`Find the first length that is a whole number of ${a10/10} m parts and a whole number of ${b10/10} m parts.`,
    steps:[...common,['Find how many of these lengths are on the wall.',`${D} ÷ ${d0} = ${k}`],['Find the length of the wall.',`${k} × ${plain(l10/10)} = ${plain(len)} m`]],
    slips:[s(l10/10,'only one common length was found','That is the shortest length where they end together. Find how many of them the wall has.'),s(D,'the difference was given as the length','Divide the difference by the difference in each common length.')]});
   return m.ask({ask:`How many more ${A} than ${B} are on the wall?`,context:[context[0],`The wall is ${plain(len)} m long.`],picture:pic,answer:D,
    clue:'Find a length where the two designs end together, and see how many more of one there are in that length.',start:`Find the first length that is a whole number of ${a10/10} m parts and a whole number of ${b10/10} m parts.`,
    steps:[...common,['Find how many of these lengths are on the wall.',`${plain(len)} ÷ ${plain(l10/10)} = ${k}`],['Find the difference on the whole wall.',`${k} × ${d0} = ${D}`]],
    slips:[s(d0,'only the difference for one common length was given','Find how many of these lengths are on the wall.'),s(sa*p*k,'only the first design was counted',`Take away the ${B} to find how many more ${A} there are.`)]});
  }},

 {id:'p6-fig5-divisor-toggle',family:'patterns:F016',from:[86429],title:'Lockers changed in rounds',objective:'See that a number is changed once for each of its factors, so only square numbers are changed an odd number of times.',skillIds:['P4.S.FACT.01','P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(3),thing=m.r.pick(['locker','light','window']),verb=thing==='light'?['switched on','switched off']:['opened','closed'],who=m.r.pick(NAMES);
   const N=m.r.int(20,100),ctx=(n:number)=>[`There are ${n} ${thing}s numbered 1 to ${n}. All of them are ${verb[1]} at first.`,`In Round 1, ${who} changes every ${thing}: a ${thing} that is ${verb[1]} is ${verb[0]}, and one that is ${verb[0]} is ${verb[1]}.`,`In Round 2, ${who} changes every 2nd ${thing} (${thing}s 2, 4, 6 and so on). In Round 3, every 3rd ${thing} is changed. ${who} carries on like this up to Round ${n}, when only ${thing} ${n} is changed.`];
   const facs=(k:number)=>Array.from({length:k},(_,i)=>i+1).filter(i=>k%i===0);
   if(v===0){
    const sq=Array.from({length:Math.floor(Math.sqrt(N))},(_,i)=>(i+1)**2),n=sq.length;
    return m.ask({ask:`How many ${thing}s are ${verb[0]} at the end?`,context:ctx(N),answer:n,
     clue:`A ${thing} is changed once for each factor of its number.`,start:`Look at ${thing} 12. It is changed in Rounds 1, 2, 3, 4, 6 and 12. That is 6 changes.`,
     steps:[[`A ${thing} ends ${verb[0]} only if it is changed an odd number of times. Factors usually come in pairs, so an odd number of factors happens only when a number is multiplied by itself, as in 36 = 6 × 6.`,'square numbers only'],[`List the square numbers up to ${N}.`,sq.join(', ')],['Count them.',`${n}`]],
     slips:[s(N-n,`the ${thing}s ${verb[1]} were counted`,`That counts the ${thing}s that are ${verb[1]}.`),s(Math.floor(N/2),'it was thought that every 2nd one is left',`Think about how many times each ${thing} is changed.`)]});
   }
   if(v===1){
    const n=Math.floor(Math.sqrt(N)),open=m.r.int(2,n)**2,wrong=m.r.shuffle(Array.from({length:N},(_,i)=>i+1).filter(x=>Math.sqrt(x)%1!==0&&x>3)).slice(0,3);
    return m.choose({ask:`Which of these ${thing}s is ${verb[0]} at the end?`,context:ctx(N),answer:open,
     clue:`A ${thing} is changed once for each factor of its number. It ends ${verb[0]} only if it is changed an odd number of times.`,start:'Write down the factors of each number.',
     steps:[['Only square numbers have an odd number of factors.','1, 4, 9, 16, 25, 36, 49, …'],[`${open} = ${Math.sqrt(open)} × ${Math.sqrt(open)} is a square number.`,`${open}`]],
     slips:[s(wrong[0],'a number that is not a square was chosen',`That ${thing} has an even number of factors, so it is changed an even number of times.`)]},wrong);
   }
   const K=m.r.pick([12,18,20,24,28,30,36,40,42,45,48,60,72,80]),n=Math.max(N,K+5);
   return m.ask({ask:`How many times is ${thing} ${K} changed?`,context:ctx(n),answer:facs(K).length,
    clue:`${thing[0].toUpperCase()+thing.slice(1)} ${K} is changed in Round 1, in Round 2 if 2 goes into ${K}, and so on.`,start:`List the rounds that divide ${K} exactly.`,
    steps:[[`${thing[0].toUpperCase()+thing.slice(1)} ${K} is changed in each round whose number is a factor of ${K}. List the factors.`,facs(K).join(', ')],['Count the factors.',`${facs(K).length}`]],
    slips:[s(facs(K).length-2,'1 and the number itself were left out','Round 1 and Round '+K+' also change it.'),s(Math.floor(K/2),'the multiples were counted instead of the factors',`Count the rounds that divide ${K} exactly.`)]});
  }},

 {id:'p6-fig5-term-in-bounds',family:'patterns:F010',from:[36665],title:'Which week is between two amounts?',objective:'Write each week’s amount in one unit and find the week that lies between two limits.',skillIds:['P4.S.WN.05','P4.S.DEC.05'],
  make:m=>{
   const money=m.r.pick([false,true]),sc=money?100:1000,a=money?m.r.int(5,40)*10:m.r.int(8,40)*100,st=money?m.r.int(11,15)*10:m.r.pick([1100,1200,1300,1400,1500]),who=m.r.pick(NAMES),v=m.variant(2);
   const T=(n:number)=>a+st*(n-1),fmt=(x:number)=>money?`$${(x/100).toFixed(2)}`:`${plain(x/1000)} km`,lim=(x:number)=>money?`$${x}`:`${x} km`;
   const {L}=m.until(()=>({L:m.r.int(Math.ceil(a/sc)+3,Math.ceil(a/sc)+(money?40:22))}),({L})=>{const hits=Array.from({length:200},(_,i)=>i+1).filter(n=>T(n)>L*sc&&T(n)<(L+1)*sc);return hits.length===1&&hits[0]>=3;});
   const weekIn=Array.from({length:200},(_,i)=>i+1).find(n=>T(n)>L*sc&&T(n)<(L+1)*sc)!,first=Array.from({length:200},(_,i)=>i+1).find(n=>T(n)>L*sc)!;
   const context=[money?`In Week 1, ${who} saved ${fmt(a)}.`:`In Week 1, ${who} cycled ${fmt(a)}.`,money?`Each week after that, ${who} saved ${st} cents more than in the week before.`:`Each week after that, ${who} cycled ${st} m farther than in the week before.`];
   const unit=money?'cents':'m',verb=money?'saved':'cycled',n=v?first:weekIn;
   const list=[n-1,n,n+1].filter(x=>x>=1);
   return m.ask({ask:v?`In which week did ${who} first ${money?'save':'cycle'} more than ${lim(L)}?`:`In which week did ${who} ${money?'save':'cycle'} more than ${lim(L)} but less than ${lim(L+1)}?`,context,answer:n,
    clue:`Every week the amount goes up by the same step. Write the amounts in ${unit} so that the step and the first week are in the same unit.`,start:`Week 1 is ${a} ${unit}. Week 2 is ${a} + ${st} = ${a+st} ${unit}.`,
    steps:[[`Change everything to ${unit}.`,`${fmt(a)} = ${a} ${unit}; limits ${L*sc}${v?'':` and ${(L+1)*sc}`} ${unit}`],[`Week n is ${a} + ${st} × (n − 1). List the weeks near the limit.`,list.map(w=>`Week ${w}: ${T(w)} ${unit}`).join('; ')],[v?`Week ${n} is the first week that is more than ${L*sc} ${unit}.`:`Only Week ${n} is between ${L*sc} and ${(L+1)*sc} ${unit}.`,`Week ${n}`]],
    slips:[s(n-1,'the week was taken one too early',`Week ${n-1} is ${fmt(T(n-1))}. Check it against the limit.`),s(n+1,'the week was taken one too late',`Week ${n} already fits. Check the ${verb==='cycled'?'distance':'amount'} in Week ${n}.`)]});
  }},

 {id:'p6-fig5-growing-rounds',family:'patterns:F018',from:[100288],title:'Letters repeated more each round',objective:'Add up the lengths of the rounds to find the round that holds a place far along, and then find the letter in it.',skillIds:['P4.S.WN.05','P4.S.MD.03'],
  make:m=>{
   const nl=m.r.pick([3,4,4,5]),ls='ABCDE'.slice(0,nl).split(''),v=m.variant(2);
   const rnd=(k:number)=>ls.flatMap(x=>Array(k).fill(x)).join(' ');
   const total=(k:number)=>nl*k*(k+1)/2;
   const N=m.r.int(60,260);let k=1;while(total(k)<N)k++;
   const before=total(k-1),pos=N-before,letter=ls[Math.ceil(pos/k)-1];
   const context=['Letters are written in rounds, one round after another.',`Round 1: ${rnd(1)}`,`Round 2: ${rnd(2)}`,`Round 3: ${rnd(3)}`,'The pattern carries on in the same way.'];
   const steps:Step[]=[[`Round ${'k'} has ${nl} × k letters. Add up the letters in each round until the total passes ${N}.`,Array.from({length:k},(_,i)=>`${total(i+1)}`).join(', ')],[`Round ${k} starts after ${before} letters and ends at ${total(k)}.`,`${N} − ${before} = ${pos}th letter in Round ${k}`]];
   if(v===0){
    return m.choose({ask:`What is letter number ${N}?`,context,answer:letter,clue:'Each round has more letters than the last. Add up the rounds to find the round that holds this place.',start:`Round 1 has ${nl} letters, and every round has ${nl} more letters than the one before.`,
     steps:[...steps,[`In Round ${k} each letter is written ${k} times. Share the ${pos} places into groups of ${k}.`,`${pos} ÷ ${k} → group ${Math.ceil(pos/k)}`],[`Group ${Math.ceil(pos/k)} is the letter ${letter}.`]],
     slips:[s(ls[(N-1)%nl],'the rounds were taken to be the same length',`Round ${k} writes each letter ${k} times.`)]},ls.filter(x=>x!==letter));
   }
   return m.ask({ask:`In which round is letter number ${N}?`,context,answer:k,clue:'Each round has more letters than the last. Add up the rounds.',start:'Find the total number of letters after Round 1, after Round 2, after Round 3, and keep going.',
    steps:[steps[0],[`${total(k-1)} is less than ${N}, and ${total(k)} is at least ${N}.`,`Round ${k}`]],
    slips:[s(k+1,'the round was taken to be one too late',`After Round ${k-1} there are ${total(k-1)} letters, so letter ${N} comes in the next round.`),s(Math.ceil(N/nl),'the rounds were taken to be the same length',`In Round ${k} each letter is written ${k} times, so there are ${nl*k} letters in it.`)]});
  }},

 {id:'p6-fig5-snake-grid',family:'patterns:F019',from:[100311],title:'Row and column in a zig-zag table',objective:'Find the place of a number in an arithmetic pattern, then use quotient and remainder and the direction of each row to find its row and column.',skillIds:['P4.S.WN.05','P4.S.MD.03'],
  make:m=>{
   const cols=m.r.pick([4,5]),a=m.r.int(2,15),d=m.r.int(3,9),startLeft=m.variant(2)===0,P=m.r.int(3*cols+3,16*cols);
   const val=(p:number)=>a+d*(p-1),ltr=(r:number)=>startLeft===(r%2===1);
   const row=(r:number)=>Array.from({length:cols},(_,c)=>val((r-1)*cols+(ltr(r)?c+1:cols-c)));
   const rowN=Math.ceil(P/cols),j=(P-1)%cols,colN=ltr(rowN)?j+1:cols-j,t=val(P);
   return m.pair({ask:`(a) In which row is the number ${t}? (b) In which column is it?`,context:['Numbers are written in a table, one row after another. The pattern carries on in the same way.'],
    picture:table('The first four rows',['',...Array.from({length:cols},(_,i)=>`Column ${i+1}`)],[1,2,3,4].map(r=>[`Row ${r}`,...row(r)])),
    clue:'The numbers go up by the same amount each time. Find which number in the list yours is, then share them out into rows.',start:`The first number is ${a} and the numbers go up by ${d} each time.`,
    steps:[['Find the place of the number in the list.',`(${t} − ${a}) ÷ ${d} + 1 = ${P}`],[`Each row holds ${cols} numbers.`,`${P} ÷ ${cols} = ${Math.floor(P/cols)} remainder ${P%cols}`],[P%cols?`There is a remainder, so it is in the next row.`:'There is no remainder, so it is at the end of the row.',`Row ${rowN}`],[`The odd rows go ${startLeft?'left to right':'right to left'} and the even rows go the other way. So Row ${rowN} is written from ${ltr(rowN)?'left to right':'right to left'}.`,`place ${j+1} counted from the ${ltr(rowN)?'left':'right'}`],[`So the column is ${colN}.`,`Column ${colN}`]]
    },[rowN,colN],['(a) Row number','(b) Column number']);
  }},

 {id:'p6-fig5-minimum-gap',family:'patterns:F003',from:[4306],title:'The most of one kind with a minimum gap',objective:'Allow the required gap between each pair of items to find the greatest number of one kind that fit in a line.',skillIds:['P4.S.MD.03','P4.S.WN.05'],
  make:m=>{
   const [x,y,thing]=m.r.pick([['red','blue','flags'],['green','blue','balloons'],['pink','white','lanterns'],['yellow','purple','ribbons']]),g=m.r.int(2,5),k=m.r.int(8,25),v=m.variant(2);
   if(v===0){
    const N=k+g*(k-1)+m.r.int(0,g);
    return m.ask({ask:`What is the greatest possible number of ${x} ${thing}?`,context:[`${N} ${thing} are put in a line. Each one is ${x} or ${y}.`,`There are at least ${g} ${y} ${thing} between any 2 ${x} ${thing}.`],answer:k,
     clue:`Put the ${x} ones as early as possible. Between each pair you need ${g} ${y} ones.`,start:`Each ${x} one except the last needs ${g} ${y} ones after it: ${g+1} places for each.`,
     steps:[[`One group is one ${x} one and the ${g} ${y} ones after it.`,`1 + ${g} = ${g+1} ${thing}`],[`The last ${x} one needs no ${y} ones after it. Pretend there are ${g} more ${thing} at the end.`,`${N} + ${g} = ${N+g}`],['Find the number of groups. This is the number of '+x+' ones.',`${N+g} ÷ ${g+1} = ${Math.floor((N+g)/(g+1))} remainder ${(N+g)%(g+1)}`]],
     slips:[s(Math.floor(N/(g+1)),`the last ${x} one was left out`,`The last ${x} one has no gap after it, so one more can fit.`),s(N-g*(k-1),'the gaps were taken away and the rest counted',`Some of the ${thing} are ${y} and between the ${x} ones.`)]});
   }
   return m.ask({ask:`What is the smallest number of ${thing} in the line?`,context:[`${thing[0].toUpperCase()+thing.slice(1)} are put in a line. Each one is ${x} or ${y}.`,`There are ${k} ${x} ${thing}. There are at least ${g} ${y} ${thing} between any 2 ${x} ${thing}.`],answer:k+g*(k-1),
    clue:`There is a gap between each pair of ${x} ${thing}. Count the gaps.`,start:`${k} ${x} ${thing} in a line have ${k-1} gaps between them.`,
    steps:[['Count the gaps between the '+x+' ones.',`${k} − 1 = ${k-1}`],[`Find the ${y} ones needed.`,`${k-1} × ${g} = ${(k-1)*g}`],['Add the '+x+' ones.',`${(k-1)*g} + ${k} = ${k+g*(k-1)}`]],
    slips:[s(k*g+k,'a gap was counted for every '+x+' one',`There is no gap after the last ${x} one.`),s((k-1)*g,`the ${x} ${thing} were not added`,`Add the ${k} ${x} ${thing}.`)]});
  }},

 {id:'p6-fig5-footpath-circle-tiles',family:'new:footpath-circle-tiles',from:[6196],title:'A path of rectangular and circular tiles',objective:'Find how many tiles fit along a path from the length of one pair, then use circle areas.',skillIds:['P6.S.CIRCLE.01','P4.S.MD.03'],
  make:m=>{
   const w=m.r.pick([42,56,70,84,98]),l=m.r.pick([60,70,80,90,100,120]),v=m.variant(3);
   const n=m.until(()=>m.r.int(12,40),x=>((x+1)*l+x*w)/100<=40),Lcm=(n+1)*l+n*w,L=Lcm/100,rr=w/2;
   const items:FigureItem[]=[{k:'poly',p:[[0,0],[l,0],[l,w],[0,w]],fill:'c'},{k:'circle',c:[l+rr,rr],r:rr,fill:'b'},{k:'poly',p:[[l+w,0],[2*l+w,0],[2*l+w,w],[l+w,w]],fill:'c'},
    {k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true},{k:'side',a:[0,0],b:[0,w],t:`${w} cm`},{k:'text',at:[2*l+w,w/2],t:'…',dx:16}];
   const pic=figure(`The start of a path. A rectangular tile ${l} cm long and ${w} cm wide, then a circular tile with a diameter of ${w} cm, then another rectangular tile. The tiles carry on in this way.`,items);
   const context=[`A footpath ${plain(L)} m long and ${w} cm wide is made with rectangular tiles and circular tiles.`,`Each rectangular tile is ${l} cm long and ${w} cm wide. Each circular tile has a diameter of ${w} cm.`,'The tiles are laid in a line, one rectangular tile and then one circular tile, in turn. The first and the last tiles are rectangular. Each tile touches the next.'];
   const k7=rr/7,per=w*w-154*k7*k7,pair=l+w;
   const stepsN:Step[]=[['Take the first rectangular tile away. What is left is made of pairs: a circular tile and a rectangular tile.',`${Lcm} − ${l} = ${Lcm-l} cm`],['Find the length of one pair.',`${w} + ${l} = ${pair} cm`],['Find the number of pairs. This is the number of circular tiles.',`${Lcm-l} ÷ ${pair} = ${n}`]];
   if(v===0)return m.ask({ask:'How many circular tiles are there?',context,picture:pic,answer:n,clue:'After the first rectangular tile, the tiles come in pairs.',start:`The path is ${plain(L)} m = ${Lcm} cm long.`,steps:stepsN,
    slips:[s(Math.floor(Lcm/pair),'the first rectangular tile was not taken away','The path starts with a rectangular tile that has no circular tile before it.'),s(n+1,'it was thought there is a circular tile for every rectangular tile','There is one more rectangular tile than circular tiles.')]});
   if(v===1)return m.ask({ask:'How many tiles are there altogether?',context,picture:pic,answer:2*n+1,clue:'After the first rectangular tile, the tiles come in pairs.',start:`The path is ${plain(L)} m = ${Lcm} cm long.`,steps:[...stepsN,['There is one more rectangular tile than circular tiles.',`${n} + ${n} + 1 = ${2*n+1}`]],
    slips:[s(2*n,'the first rectangular tile was left out','Add the first rectangular tile.'),s(n,'only the circular tiles were counted','Count the rectangular tiles as well.')]});
   return m.ask({ask:'What is the area of the path that is not covered by tiles? Take π = 22/7.',unit:'cm²',context,picture:pic,answer:n*per,clue:'Each circular tile sits in a square as wide as the path. The part of that square outside the circle is not covered.',start:'First find the number of circular tiles.',
    steps:[...stepsN,['Find the area of the square round one circular tile.',`${w} × ${w} = ${w*w} cm²`],['Find the area of one circular tile.',`22/7 × ${rr} × ${rr} = ${154*k7*k7} cm²`],['Find the part not covered by one circle.',`${w*w} − ${154*k7*k7} = ${per} cm²`],['Multiply by the number of circular tiles.',`${n} × ${per} = ${n*per} cm²`]],
    slips:[s(per,'only one circular tile was used','There are '+n+' circular tiles.'),s(n*154*k7*k7,'the area of the circles was given','That is the area covered by the circles. Find the area that is not covered.')]});
  }},
];
export default define(6,PATTERNS);
