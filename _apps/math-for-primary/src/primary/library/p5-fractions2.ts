import {define,type Pattern} from './define';
import {figure,polar,rect,type FigureItem,type Fill,type Pt} from './figure';
import {cap,fraction,gcd,NAMES,two,type Slip} from '../core/kit';

/** Fraction problems for Primary 5: pie charts, changed fractions, mixtures and fractions of what is left. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const simple={requireSimplified:true};
const art=(w:string)=>/^[aeiou]/.test(w)?'an':'a';

const PATTERNS:Pattern[]=[
 {id:'p5-pie-equal-categories',family:'fractions:F008',from:[315],title:'Equal categories in a pie chart from one sector angle',objective:'Use the angle of one sector to find what fraction of a pie chart each of the other equal sectors is.',skillIds:['P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),ang=m.r.pick([30,36,60,72,90,120,150]);
   const [thing,names]=m.r.pick<[string,string[]]>([['stationery',['rulers','pens','pencils','erasers']],['fruit',['pears','apples','bananas','oranges']],['drinks',['juice','tea','milk','water']],['books',['comics','novels','atlases','dictionaries']]]);
   const rest=360-ang,c:Pt=[0,0],R=5,fills:Fill[]=['a','b','c','d'];
   const cuts:number[]=v===1?[ang,ang+rest/3,ang+2*rest/3,360]:v===0?[ang,ang+rest/2,360]:[ang,ang+rest/2,ang+rest/2+rest/2*3/5,360];
   const items:FigureItem[]=[];
   for(let i=0;i<cuts.length;i++){const from=i?cuts[i-1]:0,to=cuts[i];items.push({k:'sector',c,r:R,from,to,fill:fills[i]},{k:'text',at:polar(c,R*1.3,(from+to)/2),t:names[i]});}
   items.push({k:'angle',at:c,a:polar(c,R,0),b:polar(c,R,ang),t:`${ang}°`});
   const used=names.slice(0,cuts.length),B=names[1],C=names[2],D=names[3];
   const statement=v===0?`The number of ${B} sold is the same as the number of ${C} sold.`:v===1?`The number of ${B}, ${C} and ${D} sold is the same for each kind.`:`The number of ${B} sold is the same as the total number of ${C} and ${D} sold.`;
   const ans=fraction(rest,720*(v===1?1.5:1)),n=rest;
   const den=v===1?1080:720;
   const known=fraction(ang,360),left=fraction(rest,360);
   return m.ask({ask:`What fraction of the ${thing} sold was ${B}? Give your answer in its simplest form.`,answer:fraction(n,den),
    context:[`The pie chart shows the kinds of ${thing} sold in one week. The ${names[0]} sector is ${ang}°.`,statement],
    picture:figure(`A pie chart of the ${thing} sold, with sectors for ${used.join(', ')}. The ${names[0]} sector is ${ang}°.`,items),
    extra:simple,clue:'A whole circle is 360°. Find what fraction of the circle the other sectors share, then split it as the question says.',
    start:`The ${names[0]} sector is ${ang}° out of 360°. The other sectors share the rest of the circle.`,
    steps:[[`Write the ${names[0]} sector as a fraction of the circle.`,`${ang}/360 = ${known}`],[`The other sectors take the rest of the circle.`,`1 − ${known} = ${left}`],
     v===1?[`${cap(B)}, ${C} and ${D} are equal. Share the rest into 3 equal parts.`,`${left} ÷ 3 = ${ans}`]:v===0?[`${cap(B)} and ${C} are equal. Share the rest into 2 equal parts.`,`${left} ÷ 2 = ${ans}`]:[`${cap(B)} is the same as ${C} and ${D} together, so ${B} is half of the rest.`,`${left} ÷ 2 = ${ans}`]],
    slips:[say(known,`the ${names[0]} sector was given`,`That is the ${names[0]} sector. Take it away from the whole circle first.`),say(left,'the rest was not shared','That is all of the other sectors together. Share it as the question says.')]});
  }},
 {id:'p5-fraction-denominator-changed',family:'fractions:F056',from:[84551],title:'A fraction from its difference and a changed denominator',objective:'Use the gap between the top and bottom of a fraction and what it becomes when the bottom changes to find the fraction.',skillIds:['P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2);
   const x=m.until(()=>{const q=m.r.int(3,12),p=m.r.int(1,q-1),t=m.r.int(2,9),k=m.r.int(2,18);const n=p*t,D=v===0?q*t-k:q*t+k;return {q,p,t,k,n,D};},y=>gcd(y.p,y.q)===1&&y.D>y.n&&y.D-y.n>=2&&y.D-y.n<=60&&gcd(y.n,y.D)===1&&y.n>=3);
   const {q,p,t,k,n,D}=x,d=D-n,newDiff=v===0?d+k:d-k;
   return m.ask({ask:'What is the fraction?',answer:`${n}/${D}`,
    context:[`The denominator of a fraction is ${d} more than its numerator.`,v===0?`When ${k} is added to the denominator, the new fraction is equal to ${p}/${q}.`:`When ${k} is taken away from the denominator, the new fraction is equal to ${p}/${q}.`],
    extra:simple,clue:'Draw the new fraction with units. The difference between its top and bottom is some units and also a known number.',
    start:v===0?`After ${k} is added, the denominator is ${d} + ${k} more than the numerator.`:`After ${k} is taken away, the denominator is ${d} − ${k} more than the numerator.`,
    steps:[[v===0?`The new denominator is ${k} more, so it is ${newDiff} more than the numerator.`:`The new denominator is ${k} less, so it is ${newDiff} more than the numerator.`,`${d} ${v===0?'+':'−'} ${k} = ${newDiff}`],
     [`The new fraction is ${p}/${q}. The numerator is ${p} units and the denominator is ${q} units, so the difference is ${q-p} units.`,`${q-p} units = ${newDiff}`],[`Find 1 unit.`,`${newDiff} ÷ ${q-p} = ${t}`],[`Find the numerator.`,`${p} × ${t} = ${n}`],[`The denominator is ${d} more than the numerator.`,`${n} + ${d} = ${D}, so the fraction is ${n}/${D}`]],
    slips:[say(`${p}/${q}`,'the changed fraction was given','That is the fraction after the change. Find the one before the change.'),say(`${n}/${v===0?D+k:D-k}`,'the changed denominator was used',`The denominator in the answer must be ${d} more than the numerator.`)]});
  }},
 {id:'p5-savings-withdraw-deposit',family:'fractions:F054',from:[56158],title:'Savings after a withdrawal and a deposit from salary',objective:'Work back from what was spent, kept and saved to find the savings at first or the monthly salary.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r);
   const x=m.until(()=>{const b=m.r.pick([3,4,5,6]),a=m.r.int(1,b-1),d=m.r.pick([4,5,6,8,10]),c=m.r.int(1,d-1),s=m.r.int(2,12),L=m.r.int(2,8)*50,vv=m.r.int(5,30)*20;return {a,b,c,d,s,L,vv};},
    y=>{const W=y.a*y.s*50,R=(y.b-y.a)*y.s*50,E=R+y.c*y.vv;return gcd(y.a,y.b)===1&&gcd(y.c,y.d)===1&&W-y.L>=100&&E<=20000&&y.d*y.vv<=7000;});
   const {a,b,c,d,s,L,vv}=x,Sv=b*s*50,W=a*s*50,S=W-L,R=Sv-W,Y=d*vv,dep=c*vv,E=R+dep;
   const base:[string,string][]=[['The money taken out is the money spent and the money left.',`${S} + ${L} = ${W}`],[`This is ${a}/${b} of the savings. Find 1 part, then all ${b} parts.`,`${W} ÷ ${a} × ${b} = ${Sv}`]];
   const steps:[string,string][]=v===1?base:[...base,['Find the savings left after July.',`${Sv} − ${W} = ${R}`],['The rise in savings is the money put in during August.',`${E} − ${R} = ${dep}`],[`This is ${c}/${d} of the monthly salary. Find 1 part, then all ${d} parts.`,`${dep} ÷ ${c} × ${d} = ${Y}`]];
   return m.ask({ask:v===1?`How much money was in the account at first?`:`What is ${A}’s monthly salary?`,answer:v===1?Sv:Y,unit:'dollars',
    context:[`${A} had some money in a savings account.`,`In July, ${A} took out ${a}/${b} of the savings. ${A} spent $${S} of the money taken out and had $${L} of it left.`,`In August, ${A} put ${c}/${d} of the monthly salary into the account. The savings then became $${E}.`],
    clue:'Start with what is known about the money taken out. It is a fraction of the savings at first.',start:`The money taken out is the part spent and the part left: $${S} and $${L}.`,steps,
    slips:v===1?[say(W,'the money taken out was given',`That is only ${a}/${b} of the savings.`),say(R,'the savings left was given','That is what was left in July, not what was there at first.')]:[say(dep,'the money put in was given',`That is only ${c}/${d} of the salary.`),say(Sv,'the savings at first was given','That is the savings in July. The question asks for the salary.'),say(R,'the savings left after July was given','Find how much was put in during August first.')]});
  }},
 {id:'p5-glasses-two-groups-mixture',family:'fractions:F033',from:[56167],title:'Girls and boys with different fractions wearing glasses',objective:'Use the total and the fractions of two groups to find how many are in each group.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3);
   const x=m.until(()=>{const b=m.r.pick([2,3,4,5,6,8,10]),d=m.r.pick([2,3,4,5,6,8,10]),a=m.r.int(1,b-1),c=m.r.int(1,d-1),g=b*m.r.int(3,14),bo=d*m.r.int(3,14);return {a,b,c,d,g,bo};},y=>(y.g+y.bo)*y.c%y.d===0&&gcd(y.a,y.b)===1&&gcd(y.c,y.d)===1&&y.a*y.d!==y.c*y.b&&y.g+y.bo>=90&&y.g+y.bo<=400&&y.g!==y.bo);
   const {a,b,c,d,g,bo}=x,N=g+bo,G=g*a/b+bo*c/d,allBoys=N*c/d,gap=Math.abs(G-allBoys),diff=fraction(Math.abs(a*d-c*b),b*d),bigger=a*d>c*b;
   const ask=v===0?'What fraction of the students in the hall are boys? Give your answer in its simplest form.':v===1?'How many girls wear glasses?':'How many boys do not wear glasses?';
   const ans=v===0?fraction(bo,N):v===1?g*a/b:bo*(d-c)/d;
   return m.ask({ask,answer:ans,unit:v===0?undefined:'students',extra:v===0?simple:undefined,
    context:[`There are ${N} students in a hall. ${fraction(a,b)} of the girls and ${fraction(c,d)} of the boys wear glasses.`,`In all, ${G} students in the hall wear glasses.`],
    clue:'Pretend every student is a boy. The number wearing glasses then changes, and each girl makes a known change.',start:`If all ${N} students were boys, ${fraction(c,d)} of ${N} would wear glasses.`,
    steps:[['Pretend all the students are boys and find how many wear glasses.',`${N} × ${fraction(c,d)} = ${allBoys}`],[`The real number is ${bigger?'more':'less'} by this much.`,`${G > allBoys?G:allBoys} − ${G > allBoys?allBoys:G} = ${gap}`],[`Each girl instead of a boy makes the number ${bigger?'rise':'fall'} by the difference of the two fractions.`,`${bigger?fraction(a,b):fraction(c,d)} − ${bigger?fraction(c,d):fraction(a,b)} = ${diff}`],
     ['Divide to find the number of girls.',`${gap} ÷ ${diff} = ${g}`],['Find the boys.',`${N} − ${g} = ${bo}`],
     v===0?['Write the boys as a fraction of all the students.',`${bo}/${N} = ${ans}`]:v===1?['Find the girls who wear glasses.',`${g} × ${fraction(a,b)} = ${ans}`]:['Find the boys who do not wear glasses.',`${bo} × ${fraction(d-c,d)} = ${ans}`]],
    slips:v===0?[say(fraction(g,N),'the fraction of girls was given','That is the girls. The question asks for the boys.')]:[say(g,'the number of girls was given','That is all the girls. Read the question again.'),say(bo,'the number of boys was given','That is all the boys. Read the question again.')]});
  }},
 {id:'p5-sold-fractions-composition',family:'fractions:F034',from:[11067],title:'Fraction sold from what fraction of the sales is one kind',objective:'Use the fraction of each kind that was sold, and the share of one kind in the sales, to find the fraction sold or the amount at first.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2);
   const [P,Q,w]=m.r.pick([['apples','oranges','fruits'],['pears','mangoes','fruits'],['cupcakes','muffins','items'],['chicken pies','curry puffs','snacks']]);
   const x=m.until(()=>{const b=m.r.int(3,6),a=m.r.int(1,b-1),d=m.r.int(3,6),c=m.r.int(1,d-1),q=m.r.int(3,6),p=m.r.int(1,q-1),s=m.r.int(1,3);return {a,b,c,d,p,q,s};},
    y=>{const A=y.b*y.c*(y.q-y.p)*y.s,O=y.d*y.p*y.a*y.s;return gcd(y.a,y.b)===1&&gcd(y.c,y.d)===1&&gcd(y.p,y.q)===1&&A+O>=80&&A+O<=500&&y.a*y.c*y.q*y.s<A+O;});
   const {a,b,c,d,p,q,s}=x,unit=a*c,A=b*c*(q-p)*s,O=d*p*a*s,sold=q*unit*s,atFirst=(b*c*(q-p)+d*p*a),tot=A+O;
   const steps:[string,string][]=[[`Let each part of the ${w} sold be ${a} × ${c} = ${unit} units. The ${w} sold are ${q} parts.`,`${q} × ${unit} = ${q*unit} units`],
    [`${cap(Q)} are ${p} parts of the ${w} sold, so ${P} sold are ${q-p} parts. The ${P} sold are ${fraction(a,b)} of all the ${P}.`,`${(q-p)*unit} units ÷ ${a} × ${b} = ${(q-p)*b*c} units`],
    [`The ${Q} sold are ${p} parts. They are ${fraction(c,d)} of all the ${Q}.`,`${p*unit} units ÷ ${c} × ${d} = ${p*d*a} units`],['Add to find all the '+w+' at first.',`${(q-p)*b*c} + ${p*d*a} = ${atFirst} units`]];
   if(v===0)steps.push([`Write the ${w} sold as a fraction of all the ${w}.`,`${q*unit}/${atFirst}${fraction(q*unit,atFirst)===`${q*unit}/${atFirst}`?'':` = ${fraction(q*unit,atFirst)}`}`]);else steps.push([`${q*unit} units are ${sold} ${w}. Find 1 unit.`,`${sold} ÷ ${q*unit} = ${s}`],[`Find all the ${w} at first.`,`${atFirst} × ${s} = ${tot}`]);
   return m.ask({ask:v===0?`What fraction of the ${w} was sold? Give your answer in its simplest form.`:`How many ${w} were there at first?`,answer:v===0?fraction(q*unit,atFirst):tot,unit:v===0?undefined:w,extra:v===0?simple:undefined,
    context:[`A stall had some ${P} and ${Q}.`,`It sold ${fraction(a,b)} of the ${P} and ${fraction(c,d)} of the ${Q}.`,`${fraction(p,q)} of the ${w} sold were ${Q}.`,...(v===1?[`A total of ${sold} ${w} were sold.`]:[])],
    clue:'Show the sold amounts as parts of the same size, then work back to each kind at first.',start:`Choose parts that let ${a}/${b} of the ${P} and ${c}/${d} of the ${Q} both come out whole.`,steps,
    slips:v===0?[]:[say(sold,'the number sold was given','That is the number sold. The question asks for the number at first.')]});
  }},
 {id:'p5-inequality-true-false-tell',family:'fractions:F055',from:[69632],title:'True, false or impossible to tell from fractions of a crowd',objective:'Compare groups using fractions of a crowd and an inequality, and decide what must be true.',skillIds:['P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(4);
   const x=m.until(()=>{const D=m.r.pick([12,20,24,30]),C=m.r.int(2,D-3),W=m.r.int(1,D-C-1);return {D,C,W,M:D-C-W};},y=>{const g=true;const half=2*y.M>=y.C;return y.M>0&&g&&(v===0?y.M===y.W:v===1?y.M!==y.W:v===2?half:!half&&y.M>=2);});
   const {D,C,W,M}=x,both=v>=2,menMore=m.r.int(0,1)===0;
   const stmt=v<2?'There are as many men as women.':menMore?'There are more men than girls.':'There are more girls than men.';
   const ans=v===0?'True':v===1?'False':v===2?(menMore?'True':'False'):'Impossible to tell';
   const steps:[string,string?][]=[[`Take all the people as ${D} equal parts. Find the parts that are children and women.`,`children ${C} parts, women ${W} parts`],['The men are the rest of the people.',`${D} − ${C} − ${W} = ${M} parts`]];
   if(!both)steps.push([`Compare the men with the women.`,`${M} parts and ${W} parts`],[`So the statement is ${ans.toLowerCase()}.`,'']);
   else steps.push([`There are more boys than girls, so the girls are fewer than half of the children.`,`girls < ${C} ÷ 2 = ${C/2} parts`],[v===2?`The men are ${M} parts, which is at least that. So ${menMore?'there are more men than girls':'it is not true that there are more girls than men'}.`:`The men are ${M} parts, which is less than ${C/2}. The number of girls could be more or less than the men, so we cannot tell.`,'']);
   return m.choose({ask:`Is this statement true, false or impossible to tell? “${stmt}”`,answer:ans,
    context:['There are some adults and children at a fun fair. Every person is a man, a woman, a boy or a girl.',`${fraction(C,D)} of the people are children and ${fraction(W,D)} of the people are women.`,...(both?['There are more boys than girls, and there is at least one girl.']:[])],
    clue:'Use the same equal parts for all the people. Say how many parts each group takes.',start:`Think of all the people as ${D} equal parts.`,steps:steps.map(([t,e])=>e?[t,e]:[t]),
    slips:[say('Impossible to tell','the clues were not all used',both?'Work out the parts for men first. Then use what is said about boys and girls.':'Work out the parts for men and for women first. Then compare them.'),say('True','a statement was taken as true too quickly','Compare the numbers of parts before you decide.'),say('False','a statement was taken as false too quickly','Compare the numbers of parts before you decide.')]},['True','False','Impossible to tell'].filter(t=>t!==ans));
  }},
 {id:'p5-region-pair-fraction',family:'fractions:F007',from:[105297],title:'Which two parts make a fraction of a rectangle',objective:'Find the fraction each part of a rectangle is and decide which two parts together make a given fraction.',skillIds:['P5.S.FRAC.06'],
  make:m=>{
   const L=['A','B','C','D'],pairs:[number,number][]=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
   const x=m.until(()=>({w:L.map(()=>m.r.int(2,9)),t:m.r.int(0,5)}),y=>{const W=y.w.reduce((a,b)=>a+b,0),sums=pairs.map(([i,j])=>y.w[i]+y.w[j]),S=sums[y.t];return W<=30&&2*S!==W&&sums.filter(z=>z===S).length===1&&S%gcd(S,W)===0&&W/gcd(S,W)<=15;});
   const {w,t}=x,W=w.reduce((a,b)=>a+b,0),[i,j]=pairs[t],S=w[i]+w[j],f=fraction(S,W),name=(k:[number,number])=>`${L[k[0]]} and ${L[k[1]]}`;
   const items:FigureItem[]=[];let x0=0;
   w.forEach((wd,k)=>{items.push({k:'poly',p:rect(x0,0,wd,6),fill:(['a','b','c','d'] as Fill[])[k]},{k:'text',at:[x0+wd/2,3],t:L[k]},{k:'side',a:[x0,0],b:[x0+wd,0],t:`${wd}`,flip:true});x0+=wd;});
   const comp=pairs.find(([a,b])=>a!==i&&a!==j&&b!==i&&b!==j)!;
   return m.choose({ask:`Which two parts together make ${f} of the whole rectangle?`,answer:name(pairs[t]),
    context:['The rectangle is made up of four parts, A, B, C and D. The width of each part is marked in cm. All the parts are 6 cm tall.'],
    picture:figure(`A rectangle made up of four parts side by side, A, B, C and D, with widths ${w.join(' cm, ')} cm in that order. Each part is 6 cm tall.`,items),
    clue:'Find the width of the whole rectangle. Then find how wide the two parts must be together.',start:`The whole width is ${w.join(' + ')} cm.`,
    steps:[['Add the widths to find the width of the whole rectangle.',`${w.join(' + ')} = ${W} cm`],[`Find the width that is ${f} of the whole.`,`${f} × ${W} = ${S} cm`],[`Find the two parts whose widths add up to ${S} cm.`,`${w[i]} + ${w[j]} = ${S}`]],
    slips:[say(name(comp),'the other two parts were chosen',`Those two parts make ${fraction(W-S,W)} of the rectangle.`)]},pairs.filter(([a,b])=>!(a===i&&b===j)).sort((p,q)=>(p===comp?-1:0)-(q===comp?-1:0)).map(name));
  }},
 {id:'p5-salary-spending-price-mix',family:'fractions:F052',from:[16667],title:'Spending on two items, then on a mixture of two prices',objective:'Find the salary from what is left after two fractions, then use the prices to find how many of each item were bought.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r);
   const [t1,t2]=m.r.pick([['plates','bowls'],['pens','markers'],['notebooks','folders'],['mugs','cups']]);
   const x=m.until(()=>{const b=m.r.pick([3,4,5,6,8]),d=m.r.pick([3,4,5,6,8]),a=m.r.int(1,b-1),c=m.r.int(1,d-1),t=m.r.int(2,15)*5,xp=m.r.pick([2,3,4,5,6,8]),yp=xp+m.r.int(3,8),n=m.r.int(10,28),p=m.r.int(2,n-2);return {a,b,c,d,t,xp,yp,n,p};},
    y=>{const L=(y.b-y.a)*(y.d-y.c)*y.t,S=y.b*y.d*y.t,M=y.p*y.yp+(y.n-y.p)*y.xp;return gcd(y.a,y.b)===1&&gcd(y.c,y.d)===1&&S>=1200&&S<=6000&&M<=L&&M>=L*0.3&&y.p!==y.n-y.p;});
   const {a,b,c,d,t,xp,yp,n,p}=x,L=(b-a)*(d-c)*t,S=b*d*t,M=p*yp+(n-p)*xp,leftFrac=fraction((b-a)*(d-c),b*d);
   const askDear=v===0;
   const steps:[string,string][]=[['Find the fraction of the salary that was left after both purchases.',`${fraction(b-a,b)} × ${fraction(d-c,d)} = ${leftFrac}`],[`$${L} is this fraction of the salary. Find the salary.`,`${L} ÷ ${leftFrac.split('/')[0]} × ${leftFrac.split('/')[1]} = ${S}`],
    [`Suppose all ${n} things were ${t1}. Find the cost.`,`${n} × ${xp} = ${n*xp}`],[`The real cost is more. Each ${t2.replace(/s$/,'')} costs $${yp-xp} more than a ${t1.replace(/s$/,'')}.`,`${M} − ${n*xp} = ${M-n*xp}`],[`Find how many ${t2} there were.`,`${M-n*xp} ÷ ${yp-xp} = ${p}`]];
   if(askDear)steps.push([`Find the money spent on ${t2}.`,`${p} × ${yp} = ${p*yp}`],[`Write it as a fraction of the salary.`,`${p*yp}/${S} = ${fraction(p*yp,S)}`]);else steps.push([`The rest were ${t1}.`,`${n} − ${p} = ${n-p}`]);
   return m.ask({ask:askDear?`What fraction of ${A}’s salary was spent on the ${t2}? Give your answer in its simplest form.`:`How many ${t1} did ${A} buy?`,answer:askDear?fraction(p*yp,S):n-p,unit:askDear?undefined:t1,extra:askDear?simple:undefined,
    context:[`${A} earns a fixed monthly salary. In June, ${A} spent ${fraction(a,b)} of the salary on a phone and ${fraction(c,d)} of the remaining salary on a watch.`,`After that, ${A} had $${L} left.`,`Then ${A} spent $${M} on ${n} ${t1} and ${t2} altogether. Each ${t1.replace(/s$/,'')} cost $${xp} and each ${t2.replace(/s$/,'')} cost $${yp}.`],
    clue:'First find the salary from what was left. Then pretend every item costs the same and see how much more the real cost is.',start:`After the phone, ${fraction(b-a,b)} of the salary was left.`,steps,
    slips:askDear?[say(fraction(M,S),'all the money spent on the items was used','That counts the money spent on both kinds. Use only the money spent on the '+t2+'.'),say(fraction(M,L),'the money was compared with what was left','Compare with the salary, not with what was left.')]:[say(p,`the number of ${t2} was given`,`That is the number of ${t2}. The question asks for ${t1}.`),say(n,'the total number of items was given','That is all the items together.')]});
  }},
 {id:'p5-price-ratio-spending-fraction',family:'fractions:F053',from:[16671],title:'Number bought from a price relation and two spending fractions',objective:'Use how many times as much one item costs and the fractions of money spent to find how many of an item were bought.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const [A]=two(m.r),[big,bigs,small,smalls]=m.r.pick([['pineapple','pineapples','orange','oranges'],['durian','durians','mango','mangoes'],['watermelon','watermelons','apple','apples'],['cabbage','cabbages','tomato','tomatoes']]);
   const x=m.until(()=>{const k=m.r.int(2,5),b=m.r.int(3,6),a=m.r.int(1,b-1),d=m.r.int(2,5),c=m.r.int(1,d-1),p1=m.r.int(2,12),q1=m.r.int(2,15),p2=m.r.int(1,6);return {k,a,b,c,d,p1,q1,p2};},
    y=>{const F=y.k*y.p1+y.q1,Mn=F*y.b/y.a,rem=Mn-F,sec=rem*y.c/y.d;return gcd(y.a,y.b)===1&&gcd(y.c,y.d)===1&&Number.isInteger(Mn)&&Number.isInteger(sec)&&sec-y.k*y.p2>=1&&sec-y.k*y.p2<=40;});
   const {k,a,b,c,d,p1,q1,p2}=x,F=k*p1+q1,Mn=F*b/a,rem=Mn-F,sec=rem*c/d,extra=sec-k*p2;
   return m.ask({ask:`How many ${smalls} did ${A} buy altogether?`,answer:q1+extra,unit:smalls,
    context:[`${art(big)==='an'?'An':'A'} ${big} costs ${k} times as much as ${art(small)} ${small}.`,`${A} spent ${fraction(a,b)} of the money on ${p1} ${bigs} and ${q1} ${smalls}.`,`Then ${A} spent ${fraction(c,d)} of the remaining money on ${p2} more ${p2===1?big:bigs} and some more ${smalls}.`],
    clue:'Let the cost of one small item be 1 unit. Then every cost can be written in units.',start:`One ${small} costs 1 unit, so one ${big} costs ${k} units.`,
    steps:[['Find the first spending in units.',`${p1} × ${k} + ${q1} = ${F} units`],[`This is ${fraction(a,b)} of all the money. Find 1 part, then all ${b} parts.`,`${F} ÷ ${a} × ${b} = ${Mn} units`],['Find the money remaining.',`${Mn} − ${F} = ${rem} units`],[`The second spending is ${fraction(c,d)} of the remaining money.`,`${rem} ÷ ${d} × ${c} = ${sec} units`],[`Take away the cost of the ${bigs}.`,`${p2} × ${k} = ${p2*k}, ${sec} − ${p2*k} = ${extra}`],[`Each ${small} costs 1 unit, so ${extra} ${smalls} were bought in the second spending. Add the ${smalls} bought both times.`,`${q1} + ${extra} = ${q1+extra}`]],
    slips:[say(extra,'only the second purchase was counted','That is only the number bought the second time. Add the first purchase.'),say(q1,'only the first purchase was counted','That is only the number bought the first time. Find the second purchase too.')]});
  }},
 {id:'p5-tank-fraction-after-inflow',family:'fractions:F049',from:[28663],title:'Fraction of a tank filled by a tap',objective:'Use the water in a tank at first, the rate of a tap and the time to fill it to find the fraction of the tank filled at another time.',skillIds:['P5.S.FRAC.06','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3);
   const x=m.until(()=>({V:m.r.int(2,30)*10,r:m.r.pick([4,5,6,8,10,12,15,20]),t:m.r.int(8,30),s:m.r.int(2,29)}),y=>{const C=y.V+y.r*y.t;return y.s<y.t&&y.V/C>0.05&&y.V/C<0.7&&gcd(y.V+y.r*y.s,C)>1&&C<=900&&gcd(y.V,C)>1;});
   const {V,r,t,s}=x,C=V+r*t,now=V+r*s,added=r*t;
   const steps:[string,string][]=[[`The tap adds water for ${t} minutes before the tank is full.`,`${r} × ${t} = ${added} ℓ`],['The tank was holding some water at first. Add to find its capacity.',`${V} + ${added} = ${C} ℓ`]];
   if(v===0)steps.push([`Find the water in the tank after ${s} minutes.`,`${V} + ${r} × ${s} = ${now} ℓ`],[`Write it as a fraction of the capacity.`,`${now}/${C} = ${fraction(now,C)}`]);else if(v===1)steps.push(['Write the water at first as a fraction of the capacity.',`${V}/${C} = ${fraction(V,C)}`]);
   return m.ask({ask:v===0?`What fraction of the tank was full after the tap had been on for ${s} minutes? Give your answer in its simplest form.`:v===1?'What fraction of the tank was full at first? Give your answer in its simplest form.':'What is the capacity of the tank?',answer:v===0?fraction(now,C):v===1?fraction(V,C):C,unit:v===2?'ℓ':undefined,extra:v===2?undefined:simple,
    context:[`A tank had ${V} ℓ of water in it at first.`,`A tap was turned on and filled the tank at ${r} ℓ every minute. After ${t} minutes the tank was full and the tap was turned off.`],
    clue:'The water added by the tap, together with the water at first, makes the capacity of the tank.',start:`The tap ran for ${t} minutes at ${r} ℓ every minute.`,steps,
    slips:v===0?[say(fraction(r*s,C),'only the water added was used','The tank had water in it at first. Add that too.')]:v===1?[say(fraction(added,C),'the water added was used','That is the part filled by the tap. The question asks about the water at first.')]:[say(added,'only the water added was used','The tank had water in it at first. Add that to find the capacity.')]});
  }},
 {id:'p5-three-people-chained-fractions',family:'fractions:F038',from:[28673],title:'Amounts linked by two fractions and a difference',objective:'Find two amounts from a fraction and a difference, then use a second fraction to find a third amount.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),[A,B,C]=m.r.shuffle([...NAMES]),[thing,verb]=m.r.pick([['saved','save'],['collected','collect'],['donated','donate']]);
   const x=m.until(()=>{const y=m.r.int(3,9),xx=m.r.int(1,y-1),f=m.r.int(2,6),e=m.r.int(1,f-1),u=m.r.int(1,20);return {y,xx,f,e,u};},z=>{const sum=(z.xx+z.y)*z.u,Cv=sum*z.e/z.f;return gcd(z.y,z.xx)===1&&gcd(z.e,z.f)===1&&Number.isInteger(Cv)&&Cv>z.xx*z.u&&Cv<=900&&(z.y-z.xx)*z.u>=8&&z.y*z.u<=600;});
   const {y,xx,f,e,u}=x,Av=y*u,Bv=xx*u,d=Av-Bv,sum=Av+Bv,Cv=sum*e/f;
   const steps:[string,string][]=[[`${B}’s amount is ${xx} units and ${A}’s amount is ${y} units. The difference is ${y-xx} units.`,`${y-xx} units = ${d}`],[`Find 1 unit.`,`${d} ÷ ${y-xx} = ${u}`],[`${A} and ${B} together are ${xx+y} units.`,`${xx+y} × ${u} = ${sum}`],[`${C}’s amount is ${fraction(e,f)} of this.`,`${sum} ÷ ${f} × ${e} = ${Cv}`]];
   if(v===0)steps.push([`Find how much more ${C} ${thing} than ${B}.`,`${Cv} − ${Bv} = ${Cv-Bv}`]);else steps.push([`Add all three amounts.`,`${sum} + ${Cv} = ${sum+Cv}`]);
   return m.pair({ask:v===0?`(a) How much did ${A} and ${B} ${verb} together? (b) How much more did ${C} ${verb} than ${B}?`:`(a) How much did ${C} ${verb}? (b) How much did the three children ${verb} altogether?`,
    context:[`${B} ${thing} ${fraction(xx,y)} of the amount that ${A} ${thing}.`,`${A} ${thing} $${d} more than ${B}.`,`${C} ${thing} ${fraction(e,f)} of the amount that ${A} and ${B} ${thing} together.`],
    clue:'Show the two amounts in a model with units. Find the value of 1 unit from the difference.',start:`${B} is ${xx} units and ${A} is ${y} units, so the difference is ${y-xx} units.`,steps,
    },
    v===0?[sum,Cv-Bv]:[Cv,sum+Cv],v===0?['(a) Together ($)','(b) More ($)']:[`(a) ${C} ($)`,'(b) Altogether ($)']);
  }},
 {id:'p5-mixed-load-capacity',family:'fractions:F050',from:[91105],title:'Room left for a different kind of load',objective:'Find the fraction of a space already used and work out how many of the other kind of item fill the rest.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2);
   const [cont,kA,kB]=m.r.pick([['lift','adults','children'],['boat','adults','children'],['van','large crates','small crates'],['basket','big mangoes','small mangoes']]);
   const x=m.until(()=>{const A=m.r.pick([6,8,10,12,15,16,20,24]),C=m.r.pick([9,12,15,18,20,24,30,36,40]),n=m.r.int(1,Math.min(A,C)-2);return {A,C,n};},y=>{const have=v===0?y.A:y.C,other=v===0?y.C:y.A;return y.A<y.C&&(have-y.n)*other%have===0&&y.n>=2&&gcd(y.A,y.C)<Math.min(y.A,y.C);});
   const {A,C,n}=x,have=v===0?A:C,other=v===0?C:A,kHave=v===0?kA:kB,kAsk=v===0?kB:kA,left=(have-n)*other/have;
   return m.ask({ask:`What is the greatest number of ${kAsk} that can still be put in the ${cont}?`,answer:left,unit:kAsk,
    context:[`A ${cont} can hold at most ${A} ${kA} or ${C} ${kB}.`,`There are ${n} ${kHave} in the ${cont}.`],
    clue:'Write the load already inside as a fraction of what the whole space can hold.',start:`${n} ${kHave} take up ${n} out of ${have} of the space.`,
    steps:[[`Find the fraction of the space used by the ${kHave}.`,`${n}/${have} = ${fraction(n,have)}`],['Find the fraction of the space left.',`1 − ${fraction(n,have)} = ${fraction(have-n,have)}`],[`The whole space holds ${other} ${kAsk}. Find that fraction of ${other}.`,`${fraction(have-n,have)} × ${other} = ${left}`]],
    slips:[say(have-n,'the other kind was counted','The ones left are not the same size as the ones already inside.'),say(other-n,'the number inside was taken from the other capacity','The items inside and the items to come do not take up the same room.')]});
  }},
 {id:'p5-equal-starts-removed-share',family:'fractions:F036',from:[91112],title:'How many of one colour were given away from equal starts',objective:'Use what is left of three equal groups to find how many of one kind were removed, or what fraction of those removed it was.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r),[c1,c2,c3]=m.r.pick([['red','blue','green'],['white','pink','yellow'],['purple','orange','black']]),th=m.r.pick(['beads','marbles','buttons']);
   const x=m.until(()=>{const P=m.r.int(8,50),k=m.r.int(2,4),e=m.r.int(10,60),g=m.r.int(10,200);return {P,k,e,g};},y=>{const N=y.P+y.e+y.g;return N<=500&&N-y.k*y.P>=10&&N-y.P>=10&&y.g>=20;});
   const {P,k,e,g}=x,Y=P+e,N=Y+g,T=P*(k+2)+e,redGiven=N-k*P,total=3*N-T;
   const steps:[string,string][]=[[`The ${c2} ${th} left are 1 unit. The ${c1} left are ${k} units. The ${c3} left are 1 unit and ${e} more.`,`${k} + 1 + 1 = ${k+2} units, and ${e} more`],[`Take away the ${e} to find the units.`,`${T} − ${e} = ${T-e}`],[`Find 1 unit.`,`${T-e} ÷ ${k+2} = ${P}`],[`Find the ${c3} ${th} left, then the number each colour had at first.`,`${P} + ${e} = ${Y}, ${Y} + ${g} = ${N}`],[`Find the ${c1} ${th} left.`,`${k} × ${P} = ${k*P}`],[`Find the ${c1} ${th} given away.`,`${N} − ${k*P} = ${redGiven}`]];
   if(v===1)steps.push([`Find the total number given away.`,`${3*N} − ${T} = ${total}`],[`Write the ${c1} ${th} given away as a fraction of all those given away.`,`${redGiven}/${total}${fraction(redGiven,total)===`${redGiven}/${total}`?'':` = ${fraction(redGiven,total)}`}`]);
   return m.ask({ask:v===0?`How many ${c1} ${th} did ${A} give away?`:`What fraction of the ${th} given away were ${c1}? Give your answer in its simplest form.`,answer:v===0?redGiven:fraction(redGiven,total),unit:v===0?th:undefined,extra:v===0?undefined:simple,
    context:[`${A} had the same number of ${c1}, ${c2} and ${c3} ${th}.`,`${A} gave away ${g} ${c3} ${th} and some ${c1} and ${c2} ${th}. ${A} then had ${T} ${th} left.`,`The ${c1} ${th} left were ${k} times as many as the ${c2} ${th} left.`,`The ${c2} ${th} left were ${e} fewer than the ${c3} ${th} left.`],
    clue:'Show what is left with units, starting from the colour with the fewest left.',start:`Let the number of ${c2} ${th} left be 1 unit.`,steps,
    slips:v===0?[say(N,'the number at first was given','That is how many of each colour there were at first. Take away what is left of the '+c1+'.'),say(k*P,`the ${c1} ${th} left were given`,'That is what was left. The question asks how many were given away.')]:[say(fraction(redGiven,N),'the amount at first was used','Divide by all the ones given away, not by the amount of one colour at first.')]});
  }},
 {id:'p5-book-stack-thickness',family:'decimals:F012',from:[108823],title:'Thickness of each book from two stack heights',objective:'Use the drop in a stack’s height to find the thickness of one kind of book, then the other kind.',skillIds:['P4.S.DEC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2);
   const [b1,b2]=m.r.pick([['maths','science'],['story','picture'],['art','music'],['history','geography']]);
   const x=m.until(()=>({a:m.r.int(6,36)*5,s:m.r.int(6,36)*5,n1:m.r.int(2,7),n2:m.r.int(2,6)}),y=>y.a!==y.s);
   const {a,s,n1,n2}=x,H=n1*a+n2*s,H2=v===0?H-s:H-a,hh=(z:number)=>(z/100).toString();
   const removed=v===0?b2:b1,kept=v===0?b1:b2,nk=v===0?n1:n2,nr=v===0?n2:n1,thK=v===0?a:s,thR=v===0?s:a;
   return m.ask({ask:`What is the thickness of each ${kept} book?`,answer:thK/100,unit:'cm',
    context:[`${n1} identical ${b1} books and ${n2} identical ${b2} books were put on top of one another. The stack was ${hh(H)} cm high.`,`When one ${removed} book was taken away, the stack was ${hh(H2)} cm high.`],
    clue:'The fall in height tells you the thickness of the book that was taken away.',start:`The height fell from ${hh(H)} cm to ${hh(H2)} cm.`,
    steps:[[`The fall in height is the thickness of one ${removed} book.`,`${hh(H)} − ${hh(H2)} = ${hh(thR)} cm`],[`Find the height of all the ${removed} books.`,`${nr} × ${hh(thR)} = ${hh(nr*thR)} cm`],[`Take this away from the first height to find the height of the ${kept} books.`,`${hh(H)} − ${hh(nr*thR)} = ${hh(nk*thK)} cm`],[`Divide by the number of ${kept} books.`,`${hh(nk*thK)} ÷ ${nk} = ${hh(thK)} cm`]],
    slips:[say(thR/100,`the thickness of the ${removed} book was given`,`That is the ${removed} book. The question asks for the ${kept} book.`),say((H-nr*thR)/100,'the height of all the books of one kind was given',`Divide by the number of ${kept} books to find one.`)]});
  }},
];
export default define(5,PATTERNS);
