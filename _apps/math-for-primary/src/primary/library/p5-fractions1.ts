import {define,type Maker,type Pattern} from './define';
import {fraction,gcd,num,plain,two,type Slip} from '../core/kit';

/** Fraction word problems, fraction and decimal sums for Primary 5. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const simple={requireSimplified:true};
const round=(x:number,dp:number)=>Math.round(x*10**dp+1e-9)/10**dp;
/** A proper fraction a/b in lowest terms. */
const proper=(m:Maker,dens:number[]):[number,number]=>{const b=m.r.pick(dens);let a=m.r.int(1,b-1);for(let i=0;i<20&&gcd(a,b)!==1;i++)a=m.r.int(1,b-1);return gcd(a,b)===1?[a,b]:[1,b];};
const txt=(a:number,b:number)=>fraction(a,b);

const PATTERNS:Pattern[]=[
 {id:'p5-bill-one-pays-a-fraction',family:'decimals:F013',from:[110455],title:'A bill shared by one person and some friends',objective:'Use the fraction of a bill each person pays, and how much they differ by, to find the bill or a payment.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r);
   const x=m.until(()=>{const b=m.r.pick([4,5,8,10]),a=m.r.int(1,b-1),n=m.r.int(2,6),k=m.r.int(1,9)*m.r.pick([1,2,5]);return {a,b,n,T:b*n*k};},y=>gcd(y.a,y.b)===1&&y.a*y.n>y.b-y.a&&y.T>=60&&y.T<=800);
   const {a,b,n,T}=x,pay=a*T/b,each=(b-a)*T/(b*n),dif=pay-each,X=a*n-(b-a),Y=b*n;
   const base:[string,string][]=[['Each friend pays an equal share of the rest of the bill.',`${b-a}/${b} ÷ ${n} = ${b-a}/${Y}`],[`Write ${A}’s fraction with the same bottom number.`,`${a}/${b} = ${a*n}/${Y}`],['Find the part of the bill that is the difference.',`${a*n}/${Y} − ${b-a}/${Y} = ${X}/${Y}`],[`This part of the bill is $${dif}. Find 1 part, then all ${Y} parts.`,`${dif} ÷ ${X} × ${Y} = ${T}`]];
   const ask=v===0?`How much did ${A} pay?`:v===1?'What was the total bill?':'How much did each friend pay?';
   const steps:[string,string][]=v===0?[...base,[`${A} paid ${a}/${b} of the bill.`,`${T} × ${a}/${b} = ${pay}`]]:v===1?base:[...base,[`Each friend paid ${b-a}/${Y} of the bill.`,`${T} × ${b-a}/${Y} = ${each}`]];
   return m.ask({ask,answer:v===0?pay:v===1?T:each,unit:'dollars',context:[`${A} shared the cost of a party with ${n} friends. ${A} paid ${a}/${b} of the bill.`,`The friends shared the rest of the bill equally. Each friend paid $${dif} less than ${A}.`],
    clue:'Write what each person pays as a fraction of the whole bill. The difference between two payments matches the difference between two fractions.',start:`The rest of the bill is ${b-a}/${b}. Share it by ${n} to find what fraction of the bill each friend pays.`,steps,
    slips:[say(T,'the whole bill was given',`That is the whole bill. Read the question again for what is asked.`),say(pay,'only the first person’s payment was found',`That is what ${A} paid.`),say(each,'a friend’s payment was found','That is what each friend paid.'),say(dif,'the difference was given',`$${dif} is only the difference between two payments.`)]});
  }},
 {id:'p5-sold-some-bought-more',family:'fractions:F045',from:[110456],title:'Some sold from one kind, more bought of the other',objective:'Use a fraction left of one kind and an extra amount of the other to find the numbers now or at first.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),[k1,k2,thing]=m.r.pick([['red','blue','balloons'],['white','pink','roses'],['green','yellow','apples'],['plain','chocolate','muffins']]);
   const x=m.until(()=>{const b=m.r.pick([3,4,5,6,8]),a=m.r.int(1,b-1),[p,q]=m.r.pick([[1,2],[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8]]),u=m.r.int(1,5),c=m.r.pick([20,30,40,50,60,80]);return {a,b,p,q,u,c};},y=>{const redNow=(y.b-y.a)*y.q*y.u,blueNow=(y.b-y.a)*y.p*y.u,R=y.b*y.q*y.u,B=blueNow-y.c;return gcd(y.a,y.b)===1&&gcd(y.p,y.q)===1&&B>=10&&R>B&&R+B>=100&&R+B<=1500&&redNow>0;});
   const {a,b,p,q,u,c}=x,R=b*q*u,redNow=(b-a)*q*u,blueNow=(b-a)*p*u,B=blueNow-c,T=R+B,units=b*q+(b-a)*p;
   const context=[`A shop had ${num(T)} ${k1} and ${k2} ${thing} altogether. It sold ${a}/${b} of the ${k1} ${thing} and bought ${c} more ${k2} ${thing}.`,`Now the number of ${k2} ${thing} is ${p}/${q} of the number of ${k1} ${thing}.`];
   const steps:[string,string][]=[[`Let the ${k1} ${thing} at first be ${b*q} units. The shop sold ${a}/${b} of them.`,`${b*q} − ${a*q} = ${(b-a)*q} units left`],[`The ${k2} ${thing} now are ${p}/${q} of this.`,`${p}/${q} × ${(b-a)*q} = ${(b-a)*p} units`],[`Before buying ${c} more, the ${k2} ${thing} were ${c} fewer than now.`,`${(b-a)*p} units − ${c}`],[`Add the ${k1} and the ${k2} ${thing} at first. Put the ${c} back to make whole units.`,`${units} units − ${c} = ${num(T)}, so ${units} units = ${num(T+c)}`],['Find 1 unit.',`${num(T+c)} ÷ ${units} = ${u}`]];
   const ask=v===0?`(a) How many ${k2} ${thing} does the shop have now? (b) How many more ${k1} than ${k2} ${thing} did the shop have at first?`:v===1?`How many ${k1} ${thing} did the shop sell?`:`How many ${k2} ${thing} did the shop have at first?`;
   const slips=v===1?[say(redNow,`the ${k1} ${thing} left were given`,`That is how many ${k1} ${thing} are left. The question asks how many were sold.`),say(R,`the number at first was given`,`That is the number at first. Take away what is left.`)]:[say(blueNow,'the number now was used as the number at first',`That is the number of ${k2} ${thing} now. The shop bought ${c} of them.`),say(R,'the other kind was found','Check which kind the question asks about.')];
   const pre={context,clue:`Give the ${k1} ${thing} a number of units so that every fraction is a whole number of units.`,start:`Let the ${k1} ${thing} at first be ${b} × ${q} units.`};
   if(v===0)return m.pair({ask,...pre,steps:[...steps,[`(a) ${k2} ${thing} now.`,`${(b-a)*p} × ${u} = ${blueNow}`],[`(b) The ${k2} ${thing} at first were ${c} fewer. Subtract from the ${k1}.`,`${R} − ${B} = ${R-B}`]]},[blueNow,R-B],[`(a) ${k2} ${thing} now`,'(b) How many more']);
   return m.ask({ask,answer:v===1?a*R/b:B,...pre,steps:[...steps,...(v===1?[[`Find the ${k1} ${thing} sold.`,`${a*q} × ${u} = ${a*R/b}`]] as [string,string][]:[[`The ${k2} ${thing} now.`,`${(b-a)*p} × ${u} = ${blueNow}`],['Take away the ones bought.',`${blueNow} − ${c} = ${B}`]] as [string,string][])],slips});
  }},
 {id:'p5-fraction-of-finishers',family:'fractions:F035',from:[11751,56167],title:'A fraction of one group within a smaller group',objective:'Find what fraction of those who finished, or who are left, belong to one group.',skillIds:['P5.S.FRAC.06','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const smallest=(y:{a:number;b:number;c:number;d:number;e:number;f:number})=>{for(let n=1;n<=400;n++)if((n*y.a)%y.b===0&&((n*y.a/y.b)*y.c)%y.d===0&&(n*y.e)%y.f===0)return n;return 0;};
    const x=m.until(()=>{const [a,b]=proper(m,[3,4,5,6,8]),[c,d]=proper(m,[2,3,4,5]),[e,f]=proper(m,[3,4,5,6,8,10]);return {a,b,c,d,e,f};},y=>{const N=smallest(y);if(!N)return false;const men=N*y.a/y.b,mf=men*y.c/y.d,fin=N-N*y.e/y.f,wf=fin-mf;return wf>0&&wf<=N-men&&wf<fin&&fin/gcd(wf,fin)<=40;});
    const {a,b,c,d,e,f}=x,N=smallest(x);
    const men=N*a/b,mf=men*c/d,nf=N*e/f,fin=N-nf,wf=fin-mf;
    return m.ask({ask:'What fraction of the runners who finished the race were women? Give your answer in simplest form.',answer:txt(wf,fin),context:[`In a race, ${a}/${b} of the runners were men. ${c}/${d} of the men finished the race.`,`${e}/${f} of all the runners did not finish the race.`],extra:simple,
     clue:'Pretend there is a number of runners that makes every fraction a whole number. Find the women who finished, then compare with all who finished.',start:`Pretend there are ${N} runners. Find how many are men.`,
     steps:[['Find the number of men.',`${N} × ${a}/${b} = ${men}`],['Find the men who finished.',`${men} × ${c}/${d} = ${mf}`],['Find the runners who did not finish, then those who did.',`${N} × ${e}/${f} = ${nf}; ${N} − ${nf} = ${fin}`],['Take the men away to find the women who finished.',`${fin} − ${mf} = ${wf}`],['Write the women who finished over all who finished.',`${wf}/${fin} = ${txt(wf,fin)}`]],
     slips:[say(txt(mf,fin),'the men were found','That is the fraction who were men. Find the women.'),say(txt(wf,N),'the whole group was used','Compare with the runners who finished, not all the runners.')]});
   }
   const x=m.until(()=>{const [a,b]=proper(m,[3,4,5,6,8,10]),[c,d]=proper(m,[2,3,4,5,6]),t=m.r.int(1,12);const N=b*d*t,girls=a*d*t,gl=a*c*t,k=m.r.int(2,Math.max(2,gl-1));return {a,b,c,d,N,girls,gl,k};},y=>y.N>=60&&y.N<=500&&y.k<y.gl&&y.k<=12&&y.gl-y.k>0&&gcd(y.gl-y.k,y.girls-y.k)>0&&(y.girls-y.k)/gcd(y.gl-y.k,y.girls-y.k)>1);
   const {a,b,c,d,N,girls,gl,k}=x,left=gl-k,rest=girls-k;
   return m.ask({ask:'What fraction of the girls still in the hall wear glasses? Give your answer in simplest form.',answer:txt(left,rest),context:[`There are ${N} pupils in a hall. ${a}/${b} of them are girls. ${c}/${d} of the girls wear glasses.`,`${k} girls who wear glasses leave the hall.`],extra:simple,
    clue:'Take the girls who left away from the girls with glasses and from all the girls.',start:`Find the number of girls, then the girls with glasses.`,
    steps:[['Find the number of girls.',`${N} × ${a}/${b} = ${girls}`],['Find the girls who wear glasses.',`${girls} × ${c}/${d} = ${gl}`],['Take away the girls who left from both numbers.',`${gl} − ${k} = ${left}; ${girls} − ${k} = ${rest}`],['Write a fraction and simplify.',`${left}/${rest} = ${txt(left,rest)}`]],
    slips:[say(txt(gl,girls),'the girls who left were ignored',`That is the fraction before ${k} girls left. Take them away from both numbers.`),say(txt(left,girls),'only the top number was changed',`The ${k} girls who left are no longer in the hall, so take them from the bottom number too.`)]});
  }},
 {id:'p5-two-colours-then-give-away',family:'fractions:F031',from:[33210,11751],title:'Recover one kind from what is left of the other',objective:'Work back from the amount left of one kind to the whole collection, then find a part of the other kind.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r),[k1,k2,thing]=m.r.pick([['blue','red','pens'],['white','brown','eggs'],['green','red','apples'],['yellow','purple','ribbons']]);
   const x=m.until(()=>{const b=m.r.pick([4,5,6,7,8,9,10]),a=m.r.int(1,b-1),[c,d]=proper(m,[2,3,4,5]),[e,f]=proper(m,[2,3,4,5]),k=m.r.int(1,40);return {a,b,c,d,e,f,k};},y=>{const red=(y.b-y.a)*y.k,blue=y.a*y.k;return gcd(y.a,y.b)===1&&red%y.d===0&&blue%y.f===0&&y.b*y.k<=400&&red*(y.d-y.c)/y.d>=8;});
   const {a,b,c,d,e,f,k}=x,red=(b-a)*k,blue=a*k,total=b*k,R=red*(d-c)/d,given=blue*e/f;
   const first=`${A} had some ${k1} and ${k2} ${thing}. ${a}/${b} of the ${thing} were ${k1} and the rest were ${k2}. ${A} gave away ${c}/${d} of the ${k2} ${thing} and had ${R} ${k2} ${thing} left.`;
   const context=v===2?[first]:[first,`Then ${A} gave away ${e}/${f} of the ${k1} ${thing}.`];
   const base:[string,string][]=[[`${A} kept ${d-c}/${d} of the ${k2} ${thing}. Find 1 part, then all ${d} parts.`,`${R} ÷ ${d-c} × ${d} = ${red}`],[`The ${k2} ${thing} were ${b-a}/${b} of all. Find 1 part, then all ${b} parts.`,`${red} ÷ ${b-a} × ${b} = ${total}`],[`Take away the ${k2} ${thing} to find the ${k1}.`,`${total} − ${red} = ${blue}`]];
   const ask=v===0?`How many ${k1} ${thing} did ${A} give away?`:v===1?`How many ${thing} did ${A} have left altogether?`:`How many ${thing} did ${A} have at first?`;
   const steps:[string,string][]=v===0?[...base,[`Find ${e}/${f} of the ${k1} ${thing}.`,`${blue} × ${e}/${f} = ${given}`]]:v===1?[...base,[`Find ${e}/${f} of the ${k1} ${thing}.`,`${blue} × ${e}/${f} = ${given}`],[`${A} kept the rest of the ${k1} ${thing}. Add the ${k2} ${thing} left.`,`${blue} − ${given} + ${R} = ${blue-given+R}`]]:[...base.slice(0,2)];
   return m.ask({ask,answer:v===0?given:v===1?blue-given+R:total,context,
    clue:`Use the ${k2} ${thing}: the amount left is a fraction of the amount at first.`,start:`${R} is ${d-c}/${d} of the ${k2} ${thing} at first.`,steps,
    slips:[say(red,`only the ${k2} ${thing} at first were found`,`That is the number of ${k2} ${thing} at first. Keep going.`),say(R,'the amount left was given',`That is given in the question. Use it to find more.`),...(v===2?[say(blue,`only the ${k1} ${thing} were found`,`That is only the ${k1} ${thing}. Count both kinds.`)]:[say(total,'the total was given','That is how many there were at first, not what the question asks.')])]});
  }},
 {id:'p5-missing-fraction-removed',family:'fractions:F026',from:[92808],title:'A missing fraction removed before a second fraction',objective:'Work back from the fraction left at the end to the fraction, number or amount removed first.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r);
   if(v===2){
    const x=m.until(()=>{const [a,b]=proper(m,[3,4,5,6]),[c,d]=proper(m,[2,3,4,5]),j=m.r.int(1,20),bus=m.r.int(2,12)*5;return {a,b,c,d,j,bus};},y=>{const rem2=(y.d-y.c)*(y.b-y.a)*y.j;const T=y.b*y.d*y.j;return T>=100&&T<=900&&y.bus<rem2-10&&gcd(y.a,y.b)===1;});
    const {a,b,c,d,j,bus}=x,T=b*d*j,food=a*d*j,rem=T-food,books=c*(b-a)*j,rem2=rem-books,L=rem2-bus;
    return m.ask({ask:`How much did ${A} spend on the bus?`,answer:bus,unit:'dollars',context:[`${A} had $${num(T)}. ${A} spent ${a}/${b} of it on food and ${c}/${d} of the rest on books. ${A} then spent some money on the bus and had $${L} left.`],
     clue:'Find how much money was left after the food and the books. The bus fare is what was used up after that.',start:`Find ${a}/${b} of $${num(T)}, then take it away.`,
     steps:[['Find the money spent on food and the money left.',`${num(T)} × ${a}/${b} = ${num(food)}; ${num(T)} − ${num(food)} = ${num(rem)}`],['Find the money spent on books and the money left.',`${num(rem)} × ${c}/${d} = ${num(books)}; ${num(rem)} − ${num(books)} = ${num(rem2)}`],['The bus fare is the difference between this and the money left at the end.',`${num(rem2)} − ${L} = ${bus}`]],
     slips:[say(rem2,'the money left after books was given',`That is the money before the bus fare. Take away the $${L} that was left.`),say(books,'the books were found','That is the money spent on books.')]});
   }
   const [thing,place]=m.r.pick([['T-shirts','a charity'],['books','the library'],['toys','a children’s home'],['mugs','a school fair']]);
   if(v===0){
    const x=m.until(()=>{const [g,h]=proper(m,[3,4,5,6,8,10]),[c,d]=proper(m,[2,3,4,5]);return {g,h,c,d};},y=>{const n=(y.h-y.g)*(y.d-y.c),dd=y.h*y.d,k=gcd(n,dd);return dd/k<=20&&dd/k>1&&n/k>0;});
    const {g,h,c,d}=x,n=(h-g)*(d-c),dd=h*d,k=gcd(n,dd),e=n/k,f=dd/k;
    return m.ask({ask:`What fraction of the ${thing} did ${A} sell?`,answer:txt(g,h),context:[`${A} sold some ${thing}. ${A} then gave ${c}/${d} of the ${thing} that were left to ${place}.`,`After that, ${A} had ${e}/${f} of all the ${thing} left.`],extra:simple,
     clue:`The fraction left at the end is a fraction of the fraction left after selling.`,start:`Divide the fraction left at the end by the fraction ${A} kept after giving some away.`,
     steps:[['Find the fraction left after selling. It is what was kept, divided by the fraction kept.',`${e}/${f} ÷ ${d-c}/${d} = ${txt(h-g,h)}`],['Take this away from 1 whole.',`1 − ${txt(h-g,h)} = ${txt(g,h)}`]],
     slips:[say(txt(h-g,h),'the fraction left was given','That is the fraction left after selling. The question asks for the fraction sold.'),say(txt(f-e,f),'the fraction left at the end was taken from 1','That also includes the fraction given away. Find the fraction left after selling first.')]});
   }
   const x=m.until(()=>{const [g,h]=proper(m,[3,4,5,6,8,10]),[c,d]=proper(m,[2,3,4,5]),j=m.r.int(1,12);return {g,h,c,d,j};},y=>{const n=(y.h-y.g)*(y.d-y.c),dd=y.h*y.d,k=gcd(n,dd);return dd/k<=20&&dd/k>1&&dd*y.j<=700&&dd*y.j>=100&&y.g>=1;});
   const {g,h,c,d,j}=x,T=h*d*j,sold=g*d*j,n=(h-g)*(d-c),dd=h*d,k=gcd(n,dd),e=n/k,f=dd/k;
   return m.ask({ask:`How many ${thing} did ${A} have at first?`,answer:T,context:[`${A} sold ${num(sold)} ${thing}. ${A} then gave ${c}/${d} of the ${thing} that were left to ${place}.`,`After that, ${A} had ${e}/${f} of all the ${thing} left.`],
    clue:`First find the fraction that was left after selling. Then the ${thing} sold are the rest of the whole.`,start:`Divide the fraction left at the end by the fraction ${A} kept after giving some away.`,
    steps:[['Find the fraction left after selling.',`${e}/${f} ÷ ${d-c}/${d} = ${txt(h-g,h)}`],['The fraction sold is the rest of 1 whole.',`1 − ${txt(h-g,h)} = ${txt(g,h)}`],[`${num(sold)} is this fraction of the ${thing}. Find 1 part, then the whole.`,`${num(sold)} ÷ ${g} × ${h} = ${num(T)}`]],
    slips:[say(T-sold,`the number left after selling was found`,`That is what was left after selling. The question asks for the number at first.`),say(Math.round(sold*f/e),'the fraction left at the end was matched with the number sold','The number sold goes with the fraction sold, not with the fraction at the end.')]});
  }},
 {id:'p5-difference-after-giving-away',family:'fractions:F042',from:[29652,92308],title:'One has more; both give some away; a fraction is left',objective:'Update the difference after each person gives some away, then use the fraction left to find the amounts.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),thing=m.r.pick(['stickers','paper cranes','pebbles','marbles','shells']);
   const [f,g]=m.r.pick([[1,3],[1,4],[2,5],[1,5],[3,8],[2,7],[3,10]]);
   if(v===0){
    const x=m.until(()=>({u:m.r.int(3,20),p:m.r.int(2,15),q:m.r.int(2,15)}),y=>y.p!==y.q&&(g-2*f)*y.u+y.p-y.q>0);
    const {u,p,q}=x,d=(g-2*f)*u+p-q,nd=d-p+q,Bl=f*u;
    return m.ask({ask:`How many ${thing} did ${B} have left?`,answer:Bl,context:[`${A} had ${d} more ${thing} than ${B}. ${A} gave away ${p} ${thing} and ${B} gave away ${q} ${thing}.`,`${B} then had ${f}/${g} of the total number of ${thing} left.`],
     clue:`Find the new difference between them. Then use the fraction as units: the difference is a number of units.`,start:`${A} gave away ${p} and ${B} gave away ${q}. Work out how the difference changed.`,
     steps:[['Find the difference after both gave some away.',`${d} − ${p} + ${q} = ${nd}`],[`${B} has ${f} units out of ${g} units, so ${A} has ${g-f} units.`,`${g-f} − ${f} = ${g-2*f} units`],['Find 1 unit.',`${nd} ÷ ${g-2*f} = ${u}`],[`Find ${B}’s ${thing} left.`,`${f} × ${u} = ${Bl}`]],
     slips:[say(Bl+q,`the number at first was found`,`That is how many ${B} had at first. The question asks how many were left.`),say((g-f)*u,`${A}’s ${thing} left were found`,`That is ${A}’s. Find ${B}’s.`),say(d,'the first difference was used as the difference at the end',`The difference changed when ${A} and ${B} gave away different amounts.`)]});
   }
   const x=m.until(()=>({u:m.r.int(3,25),c:m.r.int(3,16)}),y=>(g-f)*y.u-y.c>=5);
   const {u,c}=x,d=(g-f)*u-c,first=f*u+c;
   return m.ask({ask:`How many ${thing} did ${B} have at first?`,answer:first,context:[`${A} had ${d} more ${thing} than ${B}.`,`${B} gave away ${c} ${thing} and then had ${f}/${g} of the number of ${thing} that ${A} had.`],
    clue:`${A} has the larger amount. Give ${A}’s ${thing} ${g} units so that ${B}’s ${thing} left are ${f} units.`,start:`${B} had ${c} more ${thing} before giving any away than ${f} units.`,
    steps:[[`${A} has ${g} units and ${B} has ${f} units left. At first ${B} had ${f} units and ${c} more, so ${A} has ${d} more than this.`,`${g} units − (${f} units + ${c}) = ${d}`],[`The ${c} given away made the gap bigger. Add it to the difference.`,`${g-f} units = ${d} + ${c} = ${d+c}`],['Find 1 unit.',`${d+c} ÷ ${g-f} = ${u}`],[`${B}’s ${thing} at first.`,`${f} × ${u} + ${c} = ${first}`]],
    slips:[say(f*u,`the number left was found`,`That is how many ${B} had after giving ${c} away. The question asks how many at first.`),say(g*u,`${A}’s ${thing} were found`,`That is ${A}’s. Find ${B}’s.`)]});
  }},
 {id:'p5-add-fractions-and-decimals',family:'decimals:F008',from:[55467,99786],title:'Add decimals and fractions',objective:'Change fractions to decimals, add all the terms and round if asked.',skillIds:['P5.S.FRAC.03','P4.S.DEC.03'],
  make:m=>{
   const v=m.variant(2);
   const form=(w:number,n:number,d:number)=>w?`${w} ${n}/${d}`:`${n}/${d}`;
   if(v===0){
    const x=m.until(()=>{const dec=m.r.int(11,99)/10,[n1,d1]=proper(m,[4,5,8,20,25,50]),[n2,d2]=proper(m,[2,4,5,10,20]),w=m.r.int(0,4);return {dec,n1,d1,n2,d2,w};},y=>{const s=y.dec+y.w+y.n1/y.d1+y.n2/y.d2;return Math.abs(s*1000-Math.round(s*1000))<1e-6&&![y.n1,y.d1,y.n2,y.d2,y.w].includes(round(s,3));});
    const {dec,n1,d1,n2,d2,w}=x,a=w+n1/d1,b=n2/d2,s=dec+a+b;
    return m.ask({ask:`Express ${plain(dec)} + ${form(w,n1,d1)} + ${n2}/${d2} as a decimal.`,answer:plain(round(s,3)),
     clue:'A fraction means the top number divided by the bottom number. Change each fraction to a decimal, then add.',start:`Work out ${n1} ÷ ${d1} and ${n2} ÷ ${d2}.`,
     steps:[[`Change ${form(w,n1,d1)} to a decimal.`,`${w?`${w} + `:''}${n1} ÷ ${d1} = ${plain(a)}`],[`Change ${n2}/${d2} to a decimal.`,`${n2} ÷ ${d2} = ${plain(b)}`],['Add all three numbers.',`${plain(dec)} + ${plain(a)} + ${plain(b)} = ${plain(round(s,3))}`]],
     slips:[{value:plain(round(dec+w+n1+n2,3)),slip:'the top numbers were added as whole numbers',say:'A fraction is not a whole number. Divide the top number by the bottom number first.'}]});
   }
   const x=m.until(()=>({dec:m.r.int(110,990)/100,n:m.r.int(1,10),d:m.r.pick([3,6,7,9,11]),w:m.r.int(0,5)}),y=>{if(gcd(y.n,y.d)!==1||y.n>=y.d)return false;const s=(y.dec+y.w+y.n/y.d)*100,fr=s-Math.floor(s);return fr>.15&&fr<.85&&Math.abs(fr-.5)>.08&&!Number.isInteger(round(y.dec+y.w+y.n/y.d,2));});
   const {dec,n,d,w}=x,fr=w+n/d,s=dec+fr,ans=round(s,2);
   return m.ask({ask:`Find the value of ${plain(dec)} + ${form(w,n,d)}. Give your answer correct to 2 decimal places.`,answer:plain(ans),
    clue:'Change the fraction to a decimal with 3 decimal places, add, then round to 2 decimal places.',start:`Work out ${n} ÷ ${d} to 3 decimal places.`,
    steps:[['Change the fraction to a decimal. Keep 3 decimal places.',`${w?`${w} + `:''}${n} ÷ ${d} = ${fr.toFixed(3)}…`],['Add.',`${plain(dec)} + ${fr.toFixed(3)} = ${s.toFixed(3)}…`],['Round to 2 decimal places.',`${s.toFixed(3)}… ≈ ${plain(ans)}`]],
    slips:[{value:plain(Math.floor(s*100)/100),slip:'the extra digits were cut off without rounding',say:'Look at the third decimal place. If it is 5 or more, round the second one up.'},{value:plain(round(dec+w+n+d,2)),slip:'the top and bottom numbers were added',say:'A fraction means the top number divided by the bottom number.'}]});
  }},
 {id:'p5-halfway-number-line',family:'decimals:F010',from:[92796],title:'Halfway between two numbers on a number line',objective:'Find the number halfway between two mixed numbers or decimals, or an end point from the halfway point.',skillIds:['P5.S.FRAC.03','P5.S.FRAC.04'],
  make:m=>{
   const v=m.variant(2),[P,Q,R]=m.r.pick([['A','B','C'],['P','Q','R'],['K','L','M']]);
   const dens=[2,4,5,8,10],mk=()=>{const d=m.r.pick(dens),n=m.r.int(1,d-1);return {w:m.r.int(0,4),n,d};},val=(t:{w:number;n:number;d:number})=>t.w+t.n/t.d,show=(t:{w:number;n:number;d:number})=>t.w?`${t.w} ${t.n}/${t.d}`:`${t.n}/${t.d}`;
   const x=m.until(()=>[mk(),mk()],y=>{const s=val(y[0])+val(y[1]);return gcd(y[0].d,y[0].n)===1&&gcd(y[1].d,y[1].n)===1&&val(y[1])-val(y[0])>=0.5&&Math.abs(s/2*1000-Math.round(s/2*1000))<1e-6&&val(y[0])>=0.5;});
   const [lo,hi]=x,mid=(val(lo)+val(hi))/2;
   if(v===0)return m.ask({ask:`What number does ${Q} stand for? Give your answer as a decimal.`,answer:plain(round(mid,3)),context:[`On a number line, ${P} stands for ${show(lo)} and ${R} stands for ${show(hi)}.`,`${Q} is halfway between ${P} and ${R}.`],
    clue:'The number halfway between two numbers is half of their sum.',start:`Change ${show(lo)} and ${show(hi)} to decimals.`,
    steps:[['Change both numbers to decimals.',`${show(lo)} = ${plain(val(lo))}; ${show(hi)} = ${plain(val(hi))}`],['Add them.',`${plain(val(lo))} + ${plain(val(hi))} = ${plain(val(lo)+val(hi))}`],['Halve the sum.',`${plain(val(lo)+val(hi))} ÷ 2 = ${plain(round(mid,3))}`]],
    slips:[{value:plain(round(val(lo)+val(hi),3)),slip:'the sum was not halved',say:'Adding gives twice the middle. Divide the sum by 2.'},{value:plain(round(val(hi)-val(lo),3)),slip:'the numbers were subtracted',say:'That is the distance between them. Add them, then halve.'}]});
   const lowDec=plain(round(val(lo),3)),end=val(hi);
   return m.ask({ask:`What number does ${R} stand for? Give your answer as a decimal.`,answer:plain(round(end,3)),context:[`On a number line, ${P} stands for ${lowDec} and ${Q} stands for ${show({w:Math.floor(mid),n:0,d:1}).length?plain(round(mid,3)):''}.`,`${Q} is halfway between ${P} and ${R}.`],
    clue:`The distance from ${P} to ${Q} is the same as the distance from ${Q} to ${R}.`,start:`Find how far it is from ${P} to ${Q}.`,
    steps:[[`Find the distance from ${P} to ${Q}.`,`${plain(round(mid,3))} − ${lowDec} = ${plain(round(mid-val(lo),3))}`],[`${R} is the same distance past ${Q}.`,`${plain(round(mid,3))} + ${plain(round(mid-val(lo),3))} = ${plain(round(end,3))}`]],
    slips:[{value:plain(round(mid+val(lo),3)),slip:`the two numbers were added`,say:`Find the distance from ${P} to ${Q} first, then go that far past ${Q}.`},{value:plain(round(mid-val(lo),3)),slip:'only the distance was found',say:`That is the distance from ${P} to ${Q}. Add it to ${Q}.`}]});
  }},
 {id:'p5-scaled-multiplication-fact',family:'decimals:F011',from:[107939],title:'Use a multiplication fact to divide by a multiple of ten',objective:'Use a given multiplication fact and the place value of the divisor to find a decimal quotient.',skillIds:['P5.S.DEC.01','P5.S.WN.02'],
  make:m=>{
   const v=m.variant(2),k=m.r.int(1,3),[p,q]=m.until(()=>[m.r.int(12,98),m.r.int(12,98)],y=>y[0]%10!==0&&y[1]%10!==0&&y[0]!==y[1]),P=p*q;
   const div=(v?q:p)*10**k,out=(v?p:q)/10**k,keep=v?p:q,shown=v?q:p;
   return m.ask({ask:`Use the fact to find ${num(P)} ÷ ${num(div)}.`,answer:plain(out),context:[`${p} × ${q} = ${num(P)}`],
    clue:`Write the divisor as ${shown} × ${num(10**k)}. Divide by ${shown} first, using the fact.`,start:`${num(P)} ÷ ${shown} gives the other number in the fact.`,
    steps:[[`${num(div)} = ${shown} × ${num(10**k)}. Divide by ${shown} first.`,`${num(P)} ÷ ${shown} = ${keep}`],[`Now divide by ${num(10**k)}. The digits move ${k} place${k>1?'s':''} to the right.`,`${keep} ÷ ${num(10**k)} = ${plain(out)}`]],
    slips:[{value:plain(keep),slip:`the answer was not divided by ${num(10**k)}`,say:`You also divide by ${num(10**k)}, so the digits move ${k} place${k>1?'s':''} to the right.`},{value:plain(keep/10**(k-1)),slip:'the point was moved one place too few',say:`Dividing by ${num(10**k)} moves the digits ${k} place${k>1?'s':''} to the right.`},{value:plain(keep/10**(k+1)),slip:'the point was moved one place too many',say:`Dividing by ${num(10**k)} moves the digits ${k} place${k>1?'s':''}, no more.`}].filter(s=>k>1||!/too few/.test(s.slip))});
  }},
 {id:'p5-count-unit-fractions',family:'new:count-unit-fractions',from:[106522],title:'How many equal fractions are in a number?',objective:'Find how many unit fractions, such as sixths, make up a whole number or mixed number.',skillIds:['P4.S.FRAC.02','P5.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),[name,d]=m.r.pick([['halves',2],['thirds',3],['quarters',4],['fifths',5],['sixths',6],['eighths',8],['tenths',10]] as [string,number][]),unit=name;
   if(v===0){const w=m.r.int(2,9),n=m.r.int(1,d-1);return m.ask({ask:`How many ${unit} are there in ${w} ${n}/${d}?`,answer:w*d+n,clue:`One whole has ${d} ${unit}. Count the ${unit} in the whole numbers, then add the extra.`,start:`${w} wholes have ${w} × ${d} ${unit}.`,
    steps:[[`Find the ${unit} in ${w} wholes.`,`${w} × ${d} = ${w*d}`],[`Add the top number of the fraction part, ${n}.`,`${w*d} + ${n} = ${w*d+n}`]],slips:[{value:w*n,slip:`the whole number was multiplied by the top number`,say:`Each whole has ${d} ${unit}, so multiply by ${d}.`},{value:w+n,slip:'the whole number and the top number were added',say:`Each whole has ${d} ${unit}. Multiply first.`}]});}
   if(v===1){const w=m.r.int(3,12);return m.ask({ask:`How many ${unit} are there in ${w}?`,answer:w*d,clue:`One whole has ${d} ${unit}.`,start:`There are ${d} ${unit} in 1 whole.`,steps:[[`Multiply the number of wholes by the ${unit} in one whole.`,`${w} × ${d} = ${w*d}`],['That gives the answer.',`${w*d} ${unit}`]],slips:[{value:plain(w/d),slip:'the number was divided by the bottom number',say:`There are more ${unit} than wholes. Multiply instead.`},{value:w+d,slip:'the numbers were added',say:`Each whole has ${d} ${unit}. Multiply.`}]});}
   const [dd,nm]=m.r.pick([[4,'quarters'],[6,'sixths'],[8,'eighths'],[10,'tenths'],[12,'twelfths']] as [number,string][]);
   const opts=[[1,2],[1,4],[3,4],[1,3],[2,3]].filter(([,den])=>dd%den===0) as [number,number][],[fn,fd]=m.r.pick(opts),w=m.r.int(1,6),sc=dd/fd;
   return m.ask({ask:`How many ${nm} are there in ${w} ${fn}/${fd}?`,answer:w*dd+fn*sc,clue:`Change the fraction part to ${nm}. One whole has ${dd} ${nm}.`,start:`${fn}/${fd} = ${fn*sc}/${dd}`,
    steps:[[`Find the ${nm} in ${w} wholes.`,`${w} × ${dd} = ${w*dd}`],[`Change the fraction part to ${nm}.`,`${fn}/${fd} = ${fn*sc}/${dd}`],['Add.',`${w*dd} + ${fn*sc} = ${w*dd+fn*sc}`]],slips:[{value:w*dd+fn,slip:'the top number of the fraction was not changed',say:`The pieces in ${fn}/${fd} are not ${nm}. Change ${fn}/${fd} to ${nm} first.`},{value:w*fd+fn,slip:`the whole number was changed using the wrong bottom number`,say:`One whole has ${dd} ${nm}, not ${fd}.`}]});
  }},
];
export default define(5,PATTERNS);
