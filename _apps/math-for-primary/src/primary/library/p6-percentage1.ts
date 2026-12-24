import {define,type Pattern} from './define';
import {figure,table,type FigureItem,type Pt} from './figure';
import {gcd,money,num,plain,two,NAMES,type Slip} from '../core/kit';

/** Percentages in shopping, groups and shapes, and money with prices and offers. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const whole=(n:number)=>Math.abs(n-Math.round(n))<1e-9;
const range=(a:number,b:number,step=1)=>Array.from({length:Math.floor((b-a)/step)+1},(_,i)=>a+i*step);
const cash=(n:number)=>whole(n)?`$${num(n)}`:money(n);

const PATTERNS:Pattern[]=[
 {id:'p6-pct-offers-budget',family:'percentage:F011',from:[92936,751],title:'Two offers and the money you have',objective:'Compare two offers, or two budget gaps, to find a price or an amount of money.',skillIds:['P6.S.PCT.01','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r),thing=r.pick(['bicycle','tablet','keyboard','camera','tent','scooter']);
   if(v===0){const d=m.until(()=>{const S=r.int(3,20)*20,a=r.pick([5,10,15,20]),b=a+r.pick([20,25,30,35,40]),gap=S*(b-a)/100,x=r.int(2,Math.max(2,gap-2));return {S,a,b,gap,x,y:gap-x};},d=>d.x>0&&d.y>0&&d.x!==d.y);
    const {S,a,b,gap,x,y}=d,low=S*(100+a)/100,cost=low+x;
    return m.ask({ask:`What is the price of the ${thing}?`,answer:cost,unit:'$',context:[`${A} is saving for a ${thing}.`,`With ${a}% more than the savings ${A} has now, ${A} would still be $${x} short.`,`With ${b}% more than the savings ${A} has now, ${A} would have $${y} left over after buying it.`],
     clue:'The two amounts of savings differ by the shortfall plus the extra money.',start:`Find how many per cent of the present savings separate the two cases: ${a}% more and ${b}% more.`,
     steps:[['Find the difference in the two percentages.',`${b}% − ${a}% = ${b-a}%`],['This difference is the shortfall plus the money left over.',`${b-a}% of savings = $${x} + $${y} = $${gap}`],['Find the present savings.',`$${gap} ÷ ${b-a} × 100 = $${num(S)}`],['Add the shortfall to the first amount.',`${100+a}% of $${num(S)} + $${x} = $${num(cost)}`]],
     slips:[say(S,'the present savings were given',`That is what ${A} has now. Find the price of the ${thing}.`),say(low,'the shortfall was not added',`With ${a}% more, ${A} is still short. Add $${x}.`),say(low-x,'the shortfall was subtracted','Short means the price is more than the money. Add it.')]});}
   if(v===1){const d=m.until(()=>{const U=r.int(4,20)*20,p=r.pick([20,25,30,35,40]),gap=r.int(12,40),off=U*p/100-gap,left=r.int(3,Math.max(3,gap-3));return {U,p,gap,off,left,short:gap-left};},d=>d.off>=10&&whole(d.off)&&d.short>0&&d.left>0);
    const {U,p,off,short,left,gap}=d,have=U-off-short;
    return m.pair({ask:`(a) What was the usual price of each ${thing}? (b) How much money did ${A} have?`,context:[`Two ${thing}s, P and Q, had the same usual price.`,`In a sale, ${thing} P had a ${p}% discount and ${thing} Q had a $${off} discount.`,`${A} could not buy ${thing} Q because ${A} was $${short} short. ${A} bought ${thing} P instead and had $${left} left.`],
     clue:'Compare the two sale prices using the money the buyer had.',start:`The two sale prices differ by $${short} and $${left} put together.`,
     steps:[['Find the difference between the sale prices.',`$${short} + $${left} = $${gap}`],[`The ${p}% discount is that much more than the $${off} discount.`,`${p}% of the usual price = $${off} + $${gap} = $${off+gap}`],['(a) Find the usual price.',`$${off+gap} ÷ ${p} × 100 = $${num(U)}`],['(b) The money is $'+short+' less than the sale price of Q.',`$${num(U)} − $${off} − $${short} = $${num(have)}`]]},[U,have],['(a) Usual price ($)','(b) Money ($)']);}
   const d=m.until(()=>{const U=r.int(3,24)*20,p=r.pick([10,15,20,25,30,35,40]),off=r.int(2,30)*5;return {U,p,off,cut:U*p/100};},d=>d.cut!==d.off&&d.off<d.U/2&&whole(d.cut)&&Math.abs(d.cut-d.off)<=60);
   const {U,p,off,cut}=d,save=Math.abs(cut-off),percentWins=cut>off;
   return m.ask({ask:`How much cheaper is the ${thing} at the cheaper shop?`,answer:save,unit:'$',context:[`A ${thing} has a usual price of $${num(U)} at two shops.`,`Shop X gives a ${p}% discount. Shop Y takes $${off} off the usual price.`],
    clue:'Find what each shop takes off, then compare.',start:`Find ${p}% of $${num(U)}.`,
    steps:[['Find the discount at Shop X.',`${p}% of $${num(U)} = $${num(cut)}`],['Compare it with the discount at Shop Y.',`$${num(cut)} and $${off}`],[`Shop ${percentWins?'X':'Y'} takes off more. Find the difference.`,`$${num(Math.max(cut,off))} − $${num(Math.min(cut,off))} = $${num(save)}`]],
    slips:[say(U-Math.max(cut,off),'the sale price was given','That is the price at the cheaper shop. Find how much cheaper it is.'),say(Math.abs(p-off),'the percentage was treated as dollars',`${p}% is not $${p}. Find ${p}% of the price first.`)]});
  }},
 {id:'p6-pct-opposite-changes',family:'percentage:F009',from:[7267,45830],title:'One group goes up and another goes down',objective:'Balance a percentage change in one group against a number change in another.',skillIds:['P6.S.PCT.01','P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   if(v===0){const d=m.until(()=>{const p=r.pick([20,25,40,50,60,75]),B=r.int(2,12)*(100/gcd(p,100)),P=r.int(20,60),k=r.int(5,19);return {p,B,P,k};},d=>d.k<d.P&&d.B>=12&&d.B<=80&&d.B*d.p/100!==d.k);
    const {p,B,P,k}=d,T=B+P,add=B*p/100,F=T-k+add,[X,Y]=r.pick([['blue','pink'],['red','yellow'],['green','white']]);
    return m.ask({ask:`How many ${Y} balloons were there at first?`,answer:P,context:[`At first, there were ${T} ${X} and ${Y} balloons altogether.`,`Then ${k} ${Y} balloons burst and the number of ${X} balloons was increased by ${p}%.`,`In the end, there were ${F} balloons altogether.`],
     clue:'First take away the burst balloons. The rest of the change comes from the other colour.',start:`Find ${T} − ${k}, then compare it with ${F}.`,
     steps:[[`Total if only the ${Y} balloons burst.`,`${T} − ${k} = ${T-k}`],[`The extra balloons are ${X}.`,`${F} − ${T-k} = ${add}`],[`${p}% of the ${X} balloons at first is ${add}.`,`${add} ÷ ${p} × 100 = ${B}`],[`Find the ${Y} balloons at first.`,`${T} − ${B} = ${P}`]],
     slips:[say(B,`the ${X} balloons were given`,`That is the number of ${X} balloons. Subtract it from the total.`),say(P-k,'the burst balloons were taken away',`The question asks for the ${Y} balloons at first, before any burst.`)]});}
   const d=m.until(()=>{const p=r.pick([10,20,25,40,50]),J=r.int(2,15)*(100/gcd(p,100)),S=r.int(30,90),N=r.int(10,45);return {p,J,S,N};},d=>d.J>=20&&d.J<=150&&d.J*d.p/100!==d.N);
   const {p,J,S,N}=d,left=J*(100-p)/100,first=J+S,end=left+S+N,change=end-first,club=r.pick(['swimming club','chess club','dance group','choir','badminton team']);
   const story=[`In a ${club}, the number of junior members went down by ${p}% to ${left}.`,`Then ${N} senior members joined. There were ${end} junior and senior members altogether in the end.`];
   if(v===1)return m.ask({ask:'How many members were there altogether at first?',answer:first,context:story,clue:'Work out each group as it was at the start.',start:`The ${left} juniors left are ${100-p}% of the juniors at first.`,
    steps:[['Find the juniors at first.',`${left} ÷ ${100-p} × 100 = ${J}`],['Find the seniors at first.',`${end} − ${left} − ${N} = ${S}`],['Add the two groups.',`${J} + ${S} = ${first}`]],
    slips:[say(end-N,'the juniors who left were not added back',`That total still has only ${left} juniors. Find the juniors at first.`),say(J,'only the juniors were counted','Add the senior members too.')]});
   const word=(n:number)=>`It went ${n>0?'up':'down'} by ${Math.abs(n)}`;
   return m.choose({ask:'How did the total number of members change from the start to the end?',answer:word(change),context:story,clue:'Compare how many juniors left with how many seniors joined.',start:`The ${left} juniors are ${100-p}% of the juniors at first.`,
    steps:[['Find the juniors at first.',`${left} ÷ ${100-p} × 100 = ${J}`],['Find how many juniors left.',`${J} − ${left} = ${J-left}`],['Compare with the seniors who joined.',`${N} joined and ${J-left} left, so the total went ${change>0?'up':'down'} by ${Math.abs(change)}.`]],
    slips:[say(word(-change),'the direction was reversed','Compare which is bigger: the number that joined or the number that left.'),say(word(N),'only the seniors were counted','Some juniors left too.')]},[word(-change),word(N),word(-(J-left))]);
  }},
 {id:'p6-money-ratio-sets',family:'money:F027',from:[34764,45809],title:'Two prices and a ratio of items',objective:'Make one set from a ratio of items, price it, and scale up to the total.',skillIds:['P6.S.RATIO.03','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r);
   const d=m.until(()=>{const a=r.int(2,5),b=r.int(2,7),k=r.int(3,9);return {a,b,k};},d=>d.a!==d.b&&gcd(d.a,d.b)===1);
   const {a,b,k}=d;
   if(v===2){const [p,q]=r.pick([[2,5],[2,10],[5,10]]),set=a*p+b*q,total=set*k;
    return m.ask({ask:`What is the total value of the $${p} notes?`,answer:a*p*k,unit:'$',context:[`${A} has only $${p} notes and $${q} notes, with a total value of $${num(total)}.`,`The ratio of the number of $${p} notes to the number of $${q} notes is ${a} : ${b}.`],
     clue:'The ratio is about numbers of notes, not amounts of money. Make one set of notes.',start:`One set has ${a} notes of $${p} and ${b} notes of $${q}.`,
     steps:[['Find the value of one set.',`${a} × $${p} + ${b} × $${q} = $${set}`],['Find the number of sets.',`$${num(total)} ÷ $${set} = ${k}`],[`Find the value of the $${p} notes.`,`${a} × $${p} × ${k} = $${num(a*p*k)}`]],
     slips:[say(total*a/(a+b),'the money was shared in the ratio of the notes','The ratio is for the number of notes. Each kind of note has a different value.'),say(a*k,'the number of notes was given','That is how many notes. Find their value.'),say(b*q*k,'the other note was used',`Find the value of the $${p} notes.`)]});}
   const [x,y]=r.pick([['chicken rice','spaghetti'],['noodles','fried rice'],['sandwiches','salads']]),p=r.int(3,6),q=p+r.int(1,4),set=a*p+b*q,total=set*k;
   const story=[`A plate of ${x} costs $${p} and a plate of ${y} costs $${q}.`,`${A} ordered plates of ${x} and ${y} in the ratio ${a} : ${b}. The bill was $${num(total)}.`];
   const first:[string,string][]=[['Find the cost of one set.',`${a} × $${p} + ${b} × $${q} = $${set}`],['Find the number of sets.',`$${num(total)} ÷ $${set} = ${k}`]];
   if(v===0)return m.ask({ask:`How many plates of ${x} did ${A} order?`,answer:a*k,context:story,clue:'Put the plates into equal sets that follow the ratio.',start:`One set has ${a} plates of ${x} and ${b} plates of ${y}.`,
    steps:[...first,[`Find the plates of ${x}.`,`${a} × ${k} = ${a*k}`]],slips:[say(k,'the number of sets was given',`Each set has ${a} plates of ${x}.`),say(b*k,'the other food was counted',`Count the plates of ${x}.`)]});
   const diff=Math.abs(b*q-a*p)*k,more=b*q>a*p;
   if(!diff)return m.ask({ask:'How many plates were ordered altogether?',answer:(a+b)*k,context:story,clue:'Put the plates into equal sets that follow the ratio.',start:`One set has ${a} plates of ${x} and ${b} plates of ${y}.`,steps:[...first,['Count all the plates.',`${a+b} × ${k} = ${(a+b)*k}`]]});
   return m.ask({ask:`How much more was spent on ${more?y:x} than on ${more?x:y}?`,answer:diff,unit:'$',context:story,clue:'Find the difference in one set, then in all the sets.',start:`One set has ${a} plates of ${x} and ${b} plates of ${y}.`,
    steps:[...first,['Find the difference in one set.',`$${Math.max(a*p,b*q)} − $${Math.min(a*p,b*q)} = $${Math.abs(b*q-a*p)}`],['Find the difference in all the sets.',`$${Math.abs(b*q-a*p)} × ${k} = $${diff}`]],
    slips:[say(Math.abs(b*q-a*p),'only one set was used','That is the difference for one set. Multiply by the number of sets.'),say(Math.abs(b-a)*k,'the difference in plates was found','That is how many more plates. Find the difference in money.')]});
  }},
 {id:'p6-money-buy-get-free',family:'money:F016',from:[13227,5214],title:'Buy some and get some free',objective:'Count paid and free items in a shop offer to find the cost or the number received.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r),[item,c]=r.pick([['curry puffs',150],['doughnuts',200],['buns',120],['muffins',250],['tarts',180]]),b=r.int(3,6),p=c/100;
   const offer=(f:number)=>`One ${item.replace(/s$/,'')} costs ${money(p)}. For every ${b} bought, ${f} more ${f===1?'is':'are'} given free.`;
   if(v===0){const d=m.until(()=>{const n=r.int(3*b,60);return {n,paid:n-Math.floor(n/(b+1))};},d=>d.n%(b+1)!==0&&whole(d.paid*p));
    const {n,paid}=d,g=Math.floor(n/(b+1)),rest=n-g*(b+1);
    return m.ask({ask:`What is the least amount ${A} must pay to get ${n} ${item}?`,answer:paid*p,unit:'$',context:[offer(1)],clue:'Group the items into those paid for and those free.',start:`Each full group has ${b+1} ${item} but only ${b} are paid for.`,
     steps:[['Find the number of full groups.',`${n} ÷ ${b+1} = ${g} remainder ${rest}`],['Find the number paid for.',`${g} × ${b} + ${rest} = ${paid}`],['Find the cost.',`${paid} × ${money(p)} = $${plain(paid*p)}`]],
     slips:[say(n*p,'no free items were used','Some of them are free. Do not pay for those.'),say(g*b*p,'the left-over items were not paid for',`The ${rest} extra ones are not a full group, so they must be paid for.`)]});}
   const f=v===1?1:2,d=m.until(()=>{const money_=r.int(10,60);return {M:money_,paid:Math.floor(money_*100/c)};},d=>d.paid>=b+1&&d.paid%b!==0);
   const {M,paid}=d,g=Math.floor(paid/b),got=paid+g*f;
   return m.ask({ask:`What is the greatest number of ${item} ${A} can get?`,answer:got,context:[offer(f),`${A} has $${M}.`],clue:'First find how many can be paid for. Then add the free ones.',start:`Divide $${M} by ${money(p)} and keep only the whole number.`,
    steps:[['Find how many can be paid for.',`$${M} ÷ ${money(p)} = ${paid}, with ${money((M*100-paid*c)/100)} left`],['Find the number of full groups paid for.',`${paid} ÷ ${b} = ${g} remainder ${paid%b}`],['Add the free ones.',`${paid} + ${g} × ${f} = ${got}`]],
    slips:[say(paid,'the free items were not added','Add the free ones to those paid for.'),say(paid+Math.floor(paid/(b+f))*f,'the free items were counted inside the group',`A free one is earned after every ${b} that are paid for.`)]});
  }},
 {id:'p6-money-sales-table',family:'money:F020',from:[13242,16802],title:'Compare the money from different sales',objective:'Multiply price by number sold for each kind, then compare or combine the amounts.',skillIds:['P5.S.RATE.02','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   if(v<2){const names=r.shuffle(['Apple','Orange','Mango','Pear','Kiwi','Peach']).slice(0,4);
    const d=m.until(()=>{const price=names.map(()=>r.int(6,24)*10),sold=names.map(()=>r.int(5,30)*10);return {price,sold,got:price.map((p,i)=>p*sold[i]/100)};},d=>new Set(d.got).size===4&&new Set(d.sold).size===4&&(v===1||d.got.indexOf(Math.max(...d.got))!==d.sold.indexOf(Math.max(...d.sold))));
    const {price,sold,got}=d,pic=table('Fruit sold at a stall',['Fruit','Price of one','Number sold'],names.map((n,i)=>[n,money(price[i]/100),sold[i]]));
    const work:[string,string][]=names.map((n,i)=>[`${n}.`,`${sold[i]} × ${money(price[i]/100)} = ${cash(got[i])}`]);
    if(v===0){const best=got.indexOf(Math.max(...got)),most=sold.indexOf(Math.max(...sold)),dear=price.indexOf(Math.max(...price));
     return m.choose({ask:'Which fruit brought in the most money?',answer:names[best],context:['A stall sold four kinds of fruit.'],picture:pic,clue:'Money collected depends on both the price and the number sold.',start:'Multiply the price of one fruit by the number sold, for each kind.',
      steps:[...work,['Choose the largest amount.',`${names[best]}: ${cash(got[best])}`]],slips:[say(names[most],'only the number sold was compared','The most sold is not always the most money. Use the price too.'),...(dear!==most?[say(names[dear],'only the price was compared','Use the number sold as well as the price.')]:[])]},names.filter((_,i)=>i!==best));}
    const hi=sold.indexOf(Math.max(...sold)),lo=sold.indexOf(Math.min(...sold)),ans=Math.abs(got[hi]-got[lo]);
    return m.ask({ask:'Find the difference between the amounts of money these two fruits brought in.',answer:ans,unit:'$',context:['Look at the fruit with the greatest number sold and the fruit with the smallest number sold.'],picture:pic,clue:'Choose the two fruits by the number sold, then work out their money.',start:`The numbers sold are ${sold.join(', ')}. Pick the greatest and the smallest.`,
     steps:[work[hi],work[lo],['Subtract the smaller amount from the larger.',`${cash(Math.max(got[hi],got[lo]))} − ${cash(Math.min(got[hi],got[lo]))} = $${plain(ans)}`]],slips:[say(got[hi]+got[lo],'the amounts were added','Difference means subtract.'),say(sold[hi]-sold[lo],'the numbers sold were subtracted','Find the money for each fruit first.')]});}
   const shops=['Shop A','Shop B','Shop C'],p=r.int(2,5),q=p+r.int(2,6);
   const d=m.until(()=>{const s=shops.map(()=>r.int(10,60)),l=shops.map(()=>r.int(10,60));return {s,l,got:s.map((x,i)=>x*p+l[i]*q)};},d=>new Set(d.got).size===3);
   const {s,l,got}=d,best=got.indexOf(Math.max(...got));
   return m.ask({ask:'One shop collected more money than each of the others. How much did that shop collect?',answer:got[best],unit:'$',context:[`A small tub of ice cream costs $${p} and a large tub costs $${q}.`],picture:table('Tubs of ice cream sold',['Shop','Small tubs','Large tubs'],shops.map((n,i)=>[n,s[i],l[i]])),
    clue:'Each shop has two kinds of sales. Add them before comparing.',start:`For Shop A, find ${s[0]} × $${p} and ${l[0]} × $${q}.`,
    steps:[...shops.map((n,i):[string,string]=>[`${n}.`,`${s[i]} × $${p} + ${l[i]} × $${q} = $${got[i]}`]),['Take the greatest amount.',`$${got[best]}`]],
    slips:[say(Math.max(...l)*q,'only the large tubs were counted','Add the money from the small tubs too.'),say(got.reduce((x,y)=>x+y,0),'all the shops were added','Find the amount for one shop only: the greatest.')]});
  }},
 {id:'p6-pct-shaded-figure',family:'percentage:F005',from:[30290,3337],title:'Percentage of a shape that is shaded',objective:'Count equal parts of a figure to find a shaded or unshaded percentage.',skillIds:['P5.S.PCT.01','P5.S.PCT.02'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   const d=m.until(()=>{const [rows,cols]=r.pick([[4,5],[5,5],[2,10],[4,10],[5,8]]),n=rows*cols,full=r.int(2,n-6),half=v===1?0:r.pick([2,4,6]),shaded=full+half/2,target=r.pick([40,50,60,70,75,80,90]);
    const pct=shaded*100/n,answer=v===1?target*n/100-shaded:v===0?pct:100-pct;return {rows,cols,n,full,half,shaded,target,pct,answer};},d=>d.full+d.half<=d.n-2&&whole(d.answer*10)&&(v!==1||whole(d.answer))&&d.answer>0&&![d.n,d.rows,d.cols,d.full,d.half,d.target].includes(d.answer));
   const {rows,cols,n,full,half,shaded,target,pct,answer}=d,cells=r.shuffle(range(0,n-1)),items:FigureItem[]=[];
   for(let i=0;i<n;i++){const x=i%cols,y=Math.floor(i/cols),at=cells.indexOf(i),box:Pt[]=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
    items.push({k:'poly',p:box,fill:at<full?'shade':'none'});
    if(at>=full&&at<full+half)items.push({k:'poly',p:[box[0],box[1],box[2]],fill:'shade'});}
   const picture=figure(`A rectangle of ${n} equal squares in ${rows} rows of ${cols}. ${full} squares are fully shaded${half?` and ${half} squares are half shaded, along a diagonal`:''}.`,items);
   const count:[string,string]=half?['Count the shaded squares. Two halves make one square.',`${full} + ${half} ÷ 2 = ${shaded}`]:['Count the shaded squares.',`${shaded} shaded squares`];
   const context=[`The figure is made of equal squares.${half?' Some squares are cut in half along a diagonal.':''}`];
   if(v===1){if(!(pct<target))return m.ask({ask:'What percentage of the figure is shaded?',answer:pct,unit:'%',context,picture,clue:'Compare the shaded squares with all the squares.',start:'Count all the squares, then the shaded ones.',steps:[count,['Write it as a percentage.',`${shaded} ÷ ${n} × 100% = ${plain(pct)}%`]]});
    return m.ask({ask:`How many more squares must be shaded so that ${target}% of the figure is shaded?`,answer,context,picture,clue:'Find how many squares the target percentage stands for.',start:`Find ${target}% of ${n} squares.`,
     steps:[[`Find ${target}% of the squares.`,`${target}% of ${n} = ${target*n/100}`],count,['Find how many more are needed.',`${target*n/100} − ${shaded} = ${answer}`]],slips:[say(target*n/100,'the squares already shaded were not taken away','That is the number needed in all. Some are shaded already.'),say(n-shaded,'all the unshaded squares were counted','Only shade enough to reach the target.')]});}
   return m.ask({ask:`What percentage of the figure is ${v?'not shaded':'shaded'}?`,answer,unit:'%',context,picture,clue:'Compare equal parts with all the parts, then write it out of 100.',start:`The figure has ${rows} rows of ${cols} squares.`,
    steps:[['Count all the squares.',`${rows} × ${cols} = ${n}`],count,...(v?[['Find the unshaded squares.',`${n} − ${shaded} = ${n-shaded}`] as [string,string]]:[]),['Write it as a percentage.',`${v?n-shaded:shaded} ÷ ${n} × 100% = ${plain(answer)}%`]],
    slips:[say(100-answer,'the other part was used',v?'That is the shaded percentage. Find the part that is not shaded.':'That is the unshaded percentage. Find the shaded part.'),say((v?n-full-half:full)*100/n,'the half squares were not counted as halves','Each half-shaded square is half shaded and half unshaded.'),say(v?n-shaded:shaded,'the number of squares was given','Write the number of squares as a part of 100.')]});
  }},
 {id:'p6-pct-relative-shares',family:'percentage:F030',from:[93090,46116],title:'Amounts compared with one base amount',objective:'Treat one amount as 100% and use it to find the other amounts.',skillIds:['P6.S.PCT.01','P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A,B]=two(r),C=r.pick(NAMES.filter(x=>x!==A&&x!==B)),thing=r.pick(['stickers','cards','beads','stamps','marbles']);
   const p=r.pick([10,20,30,40,50,60]),q=r.pick([10,20,30,40,50]),base=m.until(()=>r.int(3,20)*20,x=>x!==100&&![(p+q)*x/100,x*(100+p)/100].some(n=>n===100+p||n===100-q));
   if(v===1){const low=base*(100-p)/100,d=base-low,g=base+low,[x,y]=r.pick([['girls','boys'],['adults','children'],['pupils in blue','pupils in red']]);
    return m.ask({ask:'How many people were there altogether?',answer:g,context:[`There were ${d} more ${x} than ${y} in a hall.`,`The number of ${y} was ${p}% less than the number of ${x}.`],clue:`Take the number of ${x} as 100%.`,start:`The difference of ${d} is ${p}% of the ${x}.`,
     steps:[[`Find the number of ${x}.`,`${d} ÷ ${p} × 100 = ${base}`],[`Find the number of ${y}.`,`${base} − ${d} = ${low}`],['Add the two groups.',`${base} + ${low} = ${g}`]],slips:[say(base,'only one group was given','Add the other group too.'),say(d*(200+p)/p,'the wrong group was taken as 100%',`The percentage compares with the ${x}, so the ${x} are 100%.`)]});}
   const a=base*(100+p)/100,c=base*(100-q)/100,total=a+base+c,sum=300+p-q;
   const story=[`${A}, ${B} and ${C} have ${num(total)} ${thing} altogether.`,`${A} has ${p}% more ${thing} than ${B}. ${C} has ${q}% fewer ${thing} than ${B}.`];
   const work:[string,string][]=[[`Take ${B}’s number as 100%.`,`${A} = ${100+p}%, ${C} = ${100-q}%`],['Add the three percentages.',`${100+p}% + 100% + ${100-q}% = ${sum}%`],[`Find ${B}’s number.`,`${num(total)} ÷ ${sum} × 100 = ${base}`]];
   if(v===0)return m.ask({ask:`How many more ${thing} does ${A} have than ${C}?`,answer:a-c,context:story,clue:`Take ${B}’s number as 100%.`,start:`${A} has ${100+p}% and ${C} has ${100-q}% of ${B}’s number.`,
    steps:[...work,['The difference in percentages gives the answer.',`${p+q}% of ${base} = ${a-c}`]],slips:[say(base,`${B}’s number was given`,`That is what ${B} has. Compare ${A} with ${C}.`),say(total*(p+q)/100,'the percentage of the total was found',`The percentages are of ${B}’s number, not of the total.`)]});
   return m.ask({ask:`How many ${thing} does ${A} have?`,answer:a,context:story,clue:`Take ${B}’s number as 100%.`,start:`${A} has ${100+p}% and ${C} has ${100-q}% of ${B}’s number.`,
    steps:[...work,[`Find ${A}’s number.`,`${100+p}% of ${base} = ${a}`]],slips:[say(base,`${B}’s number was given`,`That is ${B}’s number. ${A} has ${p}% more.`),say(c,`${C}’s number was given`,`Find ${A}’s number.`)]});
  }},
 {id:'p6-pct-composition-change',family:'percentage:F018',from:[59394,64448],title:'New percentages after one group changes',objective:'Use the group that does not change to link the percentages before and after.',skillIds:['P6.S.PCT.01','P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   if(v===0){const d=m.until(()=>{const p=r.int(2,12)*5,q=r.pick([10,20,25,40,50,60,75]),left=(100-p)*(100-q)/100;return {p,q,left,ans:p*100/(p+left)};},d=>whole(d.left)&&whole(d.ans));
    const {p,q,left,ans}=d;
    return m.ask({ask:'What percentage of the marbles left in the box are red?',answer:ans,unit:'%',context:[`${p}% of the marbles in a box are red and the rest are blue.`,`${q}% of the blue marbles are taken out. No red marbles are taken out.`],clue:'Start with 100 marbles. The red ones stay the same.',start:`Out of 100 marbles, ${p} are red and ${100-p} are blue.`,
     steps:[['Start with 100 marbles.',`red ${p}, blue ${100-p}`],['Find the blue marbles left.',`${100-q}% of ${100-p} = ${left}`],['Find the new total.',`${p} + ${left} = ${p+left}`],['Find the percentage that is red.',`${p} ÷ ${p+left} × 100% = ${ans}%`]],
     slips:[say(p,'the old percentage was kept','There are fewer marbles now, so the red share is bigger.'),say(p+q,'the percentages were added',`${q}% is of the blue marbles only, not of all the marbles.`)]});}
   if(v===1){const d=m.until(()=>{const a=r.int(4,18)*4,b=r.int(2,15)*4;return {a,b,up:(a-b)*100/b};},d=>d.b<d.a&&whole(d.up)&&d.up<=200);
    const {a,b,up}=d,[x,y]=r.pick([['girls','boys and adults'],['teachers','pupils'],['children','adults']]);
    return m.ask({ask:'By what percentage did the total number of people go up?',answer:up,unit:'%',context:[`At first, ${a}% of the people at a fair were ${x}.`,`Then more ${y} arrived, but no ${x} came or left. Now ${b}% of the people are ${x}.`],clue:`The number of ${x} is the same before and after.`,start:`Let the number of ${x} be ${a*b} units and find the total before and after.`,
     steps:[[`Let there be ${a*b} units of ${x}.`,`total at first = ${a*b} ÷ ${a} × 100 = ${b*100} units`],['Find the total after.',`${a*b} ÷ ${b} × 100 = ${a*100} units`],['Compare the increase with the total at first.',`(${a*100} − ${b*100}) ÷ ${b*100} × 100% = ${up}%`]],
     slips:[say(a-b,'the percentages were subtracted',`Those are percentages of different totals. Compare the totals, using the ${x}.`),say((a-b)*100/a,'the increase was compared with the new total','Compare the increase with the total at first.')]});}
   const d=m.until(()=>{const p=r.int(2,10)*5,q=p+r.int(2,10)*5;return {p,q,now:q*(100-p)/(100-q)};},d=>d.q<=80&&whole((d.now-d.p)*100/d.p)&&d.now>d.p&&(d.now-d.p)*100/d.p!==100&&(d.now-d.p)*100/d.p<=250);
   const {p,q,now}=d,up=(now-p)*100/p;
   return m.ask({ask:'By what percentage did the number of red beads go up?',answer:up,unit:'%',context:[`${p}% of the beads in a jar are red and the rest are blue.`,`More red beads are added. Now ${q}% of the beads are red. The number of blue beads stays the same.`],clue:'The blue beads do not change. Use them to compare.',start:`Out of 100 beads at first, ${p} are red and ${100-p} are blue.`,
    steps:[['Start with 100 beads.',`red ${p}, blue ${100-p}`],[`Now the blue beads are ${100-q}% of all.`,`new total = ${100-p} ÷ ${100-q} × 100 = ${plain((100-p)*100/(100-q))}`],['Find the new number of red beads.',`${q}% of the new total = ${plain(now)}`],['Find the percentage increase.',`(${plain(now)} − ${p}) ÷ ${p} × 100% = ${plain(up)}%`]],
    slips:[say(q-p,'the percentages were subtracted','The total changed too. Use the blue beads, which stay the same.'),say((q-p)*100/p,'the total was taken to stay the same','Adding red beads makes the total bigger.')]});
  }},
 {id:'p6-pct-counts-changed',family:'percentage:F033',from:[83596,89472],title:'Counts before and after changes',objective:'Use units for the counts at first, apply the changes, and match the final facts.',skillIds:['P6.S.PCT.01','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),r=m.r,[A]=two(r);
   if(!v){const d=m.until(()=>{const p=r.pick([50,75,80]),left=r.int(3,20),k=r.int(2,12),f=left*100/(100-p),t=r.int(2,4),two_=t*left-k;return {p,left,k,f,t,x:two_};},d=>whole(d.f)&&d.x>0);
    const {p,left,k,f,t,x}=d,N=x+f,value=left*5+t*left*2,all=t===2?'twice':`${t} times`;
    return m.ask({ask:`How much money did ${A} have in the end?`,answer:value,unit:'$',context:[`${A} had ${N} notes, all of them $2 or $5 notes.`,`${A} spent ${p}% of the $5 notes and was then given ${k} more $2 notes.`,`In the end, the number of $2 notes was ${all} the number of $5 notes.`],
     clue:'Use units for the $5 notes left, then build the other numbers from them.',start:`If 1 unit is the number of $5 notes left, the $2 notes in the end are ${t} units.`,
     steps:[['Write the $5 notes at first.',`1 unit is ${100-p}% of them, so at first they are ${plain(100/(100-p))} units`],['Write the $2 notes at first.',`${t} units − ${k}`],['Add to get all the notes at first.',`${t} units − ${k} + ${plain(100/(100-p))} units = ${N}`],['Find 1 unit.',`${N+k} ÷ ${plain(t+100/(100-p))} = ${left}`],['Find the money in the end.',`${left} × $5 + ${t*left} × $2 = $${value}`]],
     slips:[say(x*2+f*5,'the money at first was found','Find the money after spending and receiving.'),say(left*5+(t*left-k)*2,`the ${k} extra notes were left out`,`The ${k} new $2 notes are still there in the end.`)]});}
   const d=m.until(()=>{const a=r.pick([20,25,40,50,60]),b=r.pick([10,20,25,40,50,60,80]),C=r.int(2,30)*20,P=r.int(2,30)*20,x=C*(100+a)/100,y=P*(100+b)/100,g=gcd(x,y);return {a,b,C,P,x:x/g,y:y/g};},d=>d.a!==d.b&&d.C!==100+d.a&&d.C!==100+d.b&&d.x<=15&&d.y<=15&&whole(d.C*d.a/100)&&whole(d.P*d.b/100));
   const {a,b,C,P,x,y}=d,T=C+P,u=C*(100+a)/100/x;
   return m.ask({ask:'How many chicken pies were there at first?',answer:C,context:[`A bakery had ${num(T)} chicken pies and apple pies altogether.`,`It baked more. The number of chicken pies went up by ${a}% and the number of apple pies went up by ${b}%.`,`The ratio of chicken pies to apple pies then became ${x} : ${y}.`],
    clue:'Work backwards from the final ratio to the ratio at first.',start:`Divide ${x} by ${100+a}% and ${y} by ${100+b}% to compare the numbers at first.`,
    steps:[['Undo the increases.',`chicken = ${x} units ÷ ${100+a} × 100, apple = ${y} units ÷ ${100+b} × 100`],['Each final unit is the same number of pies.',`${x} × ${num(u)} = ${num(x*u)} chicken, ${y} × ${num(u)} = ${num(y*u)} apple`],['Find the chicken pies at first.',`${num(x*u)} ÷ ${100+a} × 100 = ${C}`],['Check the total.',`${C} + ${P} = ${T}`]],
    slips:[say(T*x/(x+y),'the final ratio was used at first','That ratio is only true after the baking. Undo the increases.'),say(P,'the apple pies were given','Find the chicken pies.'),say(x*u,'the number after baking was given','Find the number at first, before the increase.')]});
  }},
 {id:'p6-pct-groups-weighted',family:'percentage:F007',from:[12149,11440],title:'Percentages of groups with different sizes',objective:'Take a percentage of each group separately, then add the counts.',skillIds:['P5.S.PCT.03','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(3),r=m.r;
   if(v===0){const names=['Shop A','Shop B','Shop C'];const n=names.map(()=>r.int(4,30)*20),p=names.map(()=>r.int(2,16)*5),red=n.map((x,i)=>x*p[i]/100),ans=n.reduce((s,x,i)=>s+x-red[i],0);
    return m.ask({ask:'How many of the files in the three shops are not red?',answer:ans,picture:table('Files in three shops',['Shop','Number of files','Red files (%)'],names.map((s,i)=>[s,n[i],p[i]])),clue:'Each percentage is of its own shop’s files.',start:`In Shop A, ${100-p[0]}% of ${n[0]} files are not red.`,
     steps:[...names.map((s,i):[string,string]=>[`${s}, files that are not red.`,`${100-p[i]}% of ${n[i]} = ${n[i]-red[i]}`]),['Add the three shops.',`${n.map((x,i)=>x-red[i]).join(' + ')} = ${ans}`]],
     slips:[say(red.reduce((s,x)=>s+x,0),'the red files were counted','Count the files that are not red.'),say(n.reduce((s,x)=>s+x,0),'all the files were counted','Leave out the red files.')]});}
   if(v===1){const {total,g,a,b}=m.until(()=>({total:r.int(5,30)*100,g:r.int(6,14)*5,a:r.int(2,8)*5,b:r.int(2,8)*5}),d=>whole(d.total*d.g*d.a/1e4)&&whole(d.total*(100-d.g)*d.b/1e4)),G=total*g/100,B=total-G,ans=G*a/100+B*b/100;
    return m.ask({ask:'How many pupils wear glasses?',answer:ans,context:[`A school has ${num(total)} pupils. ${g}% of them are girls and the rest are boys.`,`${a}% of the girls and ${b}% of the boys wear glasses.`],clue:'Find the number of girls and boys first.',start:`Find ${g}% of ${num(total)}.`,
     steps:[['Find the girls and boys.',`${g}% of ${total} = ${G}, boys = ${total} − ${G} = ${B}`],['Girls who wear glasses.',`${a}% of ${G} = ${plain(G*a/100)}`],['Boys who wear glasses.',`${b}% of ${B} = ${plain(B*b/100)}`],['Add them.',`${plain(G*a/100)} + ${plain(B*b/100)} = ${plain(ans)}`]],
     slips:[say(total*(a+b)/100,'the two percentages were added','Each percentage is for its own group, not the whole school.'),say(G*a/100,'only the girls were counted','Add the boys who wear glasses too.')]});}
   const d=m.until(()=>{const sold=r.int(4,20)*20,rr=r.pick([20,25,30,40]),s=r.pick([20,25,40,50,60]),t=r.pick([20,30,40,60,70]),all=sold*100/s,rest=all-sold;return {sold,rr,s,t,all,rest};},d=>whole(d.all)&&whole(d.rest*d.t/100));
   const {sold,rr,s,t,all,rest}=d,blueSold=sold*(100-rr)/100,redSold=sold-blueSold,redLeft=rest*(100-t)/100,ans=redSold+redLeft;
   return m.ask({ask:'How many red pens did the shop have at first?',answer:ans,context:[`A shop had only red and blue pens. It sold ${s}% of all its pens.`,`It sold ${blueSold} blue pens, and ${rr}% of the pens sold were red.`,`Of the pens not sold, ${t}% were blue.`],clue:'Count the red pens sold and the red pens left, then add.',start:`The ${blueSold} blue pens are ${100-rr}% of the pens sold.`,
    steps:[['Find all the pens sold.',`${blueSold} ÷ ${100-rr} × 100 = ${sold}`],['Find the red pens sold.',`${sold} − ${blueSold} = ${redSold}`],['Find the pens not sold.',`${sold} ÷ ${s} × 100 = ${all}, ${all} − ${sold} = ${rest}`],['Find the red pens not sold.',`${100-t}% of ${rest} = ${redLeft}`],['Add the red pens.',`${redSold} + ${redLeft} = ${ans}`]],
    slips:[say(redSold,'only the red pens sold were counted','Add the red pens that were not sold.'),say(redLeft,'only the red pens left were counted','Add the red pens that were sold.')]});
  }},
 {id:'p6-pct-same-price-discounts',family:'percentage:F015',from:[25512,12160],title:'Equal prices with different discounts',objective:'Add the percentages paid for items of the same price to find that price.',skillIds:['P6.S.PCT.01','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r),thing=r.pick(['air fryer','watch','suitcase','chair','fan','blender']);
   const a=r.pick([10,15,20,25]),b=a+r.pick([10,15,20,25]),c=r.pick([5,10,15,20,30].filter(x=>x!==a)),U=m.until(()=>r.int(3,20)*20,x=>![x,x*(a+b)/100].some(n=>n===100-a||n===100-b)),kept=200-a-b,paid=U*kept/100;
   const story=[`Two ${thing}s have the same usual price.`,`A member pays for them with a ${a}% discount on the first and a ${b}% discount on the second. ${A}, a member, paid $${plain(paid)} for both.`];
   const work:[string,string][]=[['Add the percentages of the usual price that were paid.',`${100-a}% + ${100-b}% = ${kept}%`],['Find the usual price.',`$${plain(paid)} ÷ ${kept} × 100 = $${U}`]];
   const common={clue:'Both percentages are of the same usual price, so they can be added.',start:`${A} paid ${100-a}% of one price and ${100-b}% of the other.`};
   if(v===0)return m.ask({...common,ask:`What is the usual price of one ${thing}?`,answer:U,unit:'$',context:story,steps:work,slips:[say(paid/2,'the payment was halved','Halving gives the average price paid, after discounts.'),say(paid*100/(100-a-b),'the discounts were added','Add the percentages paid, not the discounts.')]});
   if(v===1){const one=U*(100-c)/100;return m.ask({...common,ask:`How much would someone who is not a member pay for one ${thing}?`,answer:one,unit:'$',context:[...story,`Someone who is not a member gets a ${c}% discount on each ${thing}.`],steps:[...work,['Take the other discount.',`${100-c}% of $${U} = $${plain(one)}`]],slips:[say(U,'the usual price was given',`Take off the ${c}% discount.`),say(U*c/100,'the discount was given','That is how much is taken off. Find what is paid.')]});}
   const saved=U*2-paid;
   return m.ask({...common,ask:`How much did ${A} save altogether?`,answer:saved,unit:'$',context:story,steps:[...work,['Compare two usual prices with the amount paid.',`2 × $${U} − $${plain(paid)} = $${plain(saved)}`]],slips:[say(U-paid/2,'the saving on only one item was found','Count the saving on both items.'),say(U,'the usual price was given','Find how much was saved.')]});
  }},
 {id:'p6-pct-of-a-percentage',family:'percentage:F006',from:[7234,22736],title:'A percentage of a percentage',objective:'Take one percentage and then another of the result.',skillIds:['P5.S.PCT.03','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r);
   if(v===0){const d=m.until(()=>{const a=r.int(1,18)*5,b=r.int(1,18)*5;return {a,b,c:a*b/100};},d=>whole(d.c)&&d.a!==d.b);
    const {a,b,c}=d;return m.ask({ask:`What is ${a}% of ${b}%? Give your answer as a percentage.`,answer:c,unit:'%',clue:'“Of” means multiply. Think of the second percentage as the whole amount.',start:`Find ${a}% of ${b}.`,
     steps:[[`Find ${a} hundredths of ${b}%.`,`${a}/100 × ${b}% = ${c}%`],['Write the percentage.',`${c}%`]],slips:[say(a+b,'the percentages were added','“Of” means take a part of it, so multiply.'),say(a*b,'the product was not divided by 100','Divide by 100 to keep it as a percentage.')]});}
   if(v===1){const d=m.until(()=>{const off=r.pick([10,20,25,30,40,50]),n=r.int(1,8),now=n*100,U=now*100/(100-off);return {off,now,U};},d=>whole(d.U));
    const {off,now,U}=d,gst=now*9/100,thing=r.pick(['television','sofa','computer','printer','bed frame']);
    return m.ask({ask:'How much GST must be paid?',answer:gst,unit:'$',context:[`The usual price of a ${thing}, before GST, is $${num(U)}.`,`${A} buys it at a ${off}% discount. GST of 9% is charged on the price after the discount.`],clue:'GST is worked out on what is actually paid for the item.',start:`First find the price after the ${off}% discount.`,
     steps:[['Find the discounted price.',`${100-off}% of $${U} = $${now}`],['Find 9% of it.',`9% of $${now} = $${gst}`]],slips:[say(U*9/100,'GST was found on the usual price','The discount comes first. Find GST on the lower price.'),say(now+gst,'the whole bill was given','The question asks for the GST only.')]});}
   const d=m.until(()=>{const p=r.int(4,18)*5,q=r.int(2,18)*5;return {p,q,c:p*(100-q)/100};},d=>whole(d.c)&&d.c!==d.q);
   const {p,q,c}=d;return m.ask({ask:'What percentage of all the members are women?',answer:c,unit:'%',context:[`${p}% of the members of a club are adults. The rest are children.`,`${q}% of the adults are men. The other adults are women.`],clue:'The second percentage is only of the adults.',start:`Find the percentage of the adults who are women, then take that part of ${p}%.`,
    steps:[['Find the percentage of adults who are women.',`100% − ${q}% = ${100-q}%`],['Take that part of the adults.',`${100-q}% of ${p}% = ${c}%`]],slips:[say(100-q,'the answer was left as a part of the adults','That is out of the adults only. Find it out of all the members.'),say(p*q/100,'the men were found','Find the women.'),say(p-q,'the percentages were subtracted','The second percentage is a part of the adults, so multiply.')]});
  }},
 {id:'p6-pct-combined-discounts',family:'percentage:F029',from:[30543,31397],title:'Total discount on two things',objective:'Find one discount and take it from the total to learn about the other item.',skillIds:['P6.S.PCT.01','P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r),[x,y]=r.pick([['jacket','pair of shoes'],['dress','handbag'],['lamp','desk'],['kettle','toaster']]);
   const a=r.pick([10,15,20,25,30]),b=r.pick([10,20,25,30,40,50].filter(z=>z!==a));
   const {U,W}=m.until(()=>({U:r.int(3,15)*20,W:r.int(2,12)*20}),d=>d.W!==100-a&&d.U*(100-a)!==d.W*(100-b)),P=U*(100-a)/100,Q=W*(100-b)/100,D1=U-P,D2=W-Q,D=D1+D2;
   const first:[string,string][]=[[`Find the usual price of the ${x}.`,`$${plain(P)} ÷ ${100-a} × 100 = $${U}`],[`Find the discount on the ${x}.`,`$${U} − $${plain(P)} = $${plain(D1)}`],[`Find the discount on the ${y}.`,`$${plain(D)} − $${plain(D1)} = $${plain(D2)}`]];
   const bought=`${A} paid $${plain(P)} for a ${x} after a ${a}% discount.`;
   if(v===0)return m.ask({ask:`What percentage discount was given on the ${y}?`,answer:b,unit:'%',context:[bought,`${A} also paid $${plain(Q)} for a ${y} at a discount. The total discount on both items was $${plain(D)}.`],clue:'Take the first discount away from the total discount.',start:`$${plain(P)} is ${100-a}% of the ${x}’s usual price.`,
    steps:[...first,['Find the usual price and the percentage.',`$${plain(D2)} ÷ ($${plain(Q)} + $${plain(D2)}) × 100% = ${b}%`]],slips:[say(D2*100/Q,'the discount was compared with the price paid','A discount percentage is out of the usual price, not the price paid.'),say(D*100/(P+Q+D),'the total discount was used',`Use only the discount on the ${y}.`)]});
   if(v===1)return m.ask({ask:`What was the usual price of the ${y}?`,answer:W,unit:'$',context:[bought,`${A} also bought a ${y} at a ${b}% discount. The total discount on both items was $${plain(D)}.`],clue:'Take the first discount away from the total discount.',start:`$${plain(P)} is ${100-a}% of the ${x}’s usual price.`,
    steps:[...first,[`The $${plain(D2)} is ${b}% of the ${y}’s usual price.`,`$${plain(D2)} ÷ ${b} × 100 = $${W}`]],slips:[say(D*100/b,'the total discount was used',`Use only the discount on the ${y}.`),say(Q,'the price paid was given','Find the price before the discount.')]});
   const paid=P+Q,more=Math.abs(Q-P),dearer=Q>P?y:x;
   return m.ask({ask:`How much discount, in dollars, was given on the ${y}?`,answer:D2,unit:'$',context:[`${A} paid $${plain(paid)} for a ${x} and a ${y} in a sale. ${A} paid $${plain(more)} more for the ${dearer} than for the other item.`,`The ${x} had a ${a}% discount. The total discount on both items was $${plain(D)}.`],clue:'Use the total and the difference to find each price paid.',start:`Take $${plain(more)} from $${plain(paid)}, then halve.`,
    steps:[[`Find the price paid for the ${x}.`,Q>P?`($${plain(paid)} − $${plain(more)}) ÷ 2 = $${plain(P)}`:`($${plain(paid)} + $${plain(more)}) ÷ 2 = $${plain(P)}`],...first],slips:[say(D1,`the discount on the ${x} was given`,`Now take that from the total to find the discount on the ${y}.`),say(D/2,'the total discount was halved','The two discounts need not be equal.')]});
  }},
 {id:'p6-money-bundle-discount',family:'money:F006',from:[3361,42986],title:'Discounts for every group bought',objective:'Price full groups and left-over items to count what can be bought.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),r=m.r,[A]=two(r),[item,one]=r.pick([['drumsticks','drumstick'],['cupcakes','cupcake'],['notebooks','notebook'],['pens','pen']]);
   const p=r.int(2,4),size=r.int(3,6),off=r.int(1,p-1),bundle=size*p-off,offer=`One ${one} costs $${p}. For every ${size} ${item} bought, there is a $${off} discount.`;
   const g=r.int(2,8),left=r.int(1,size-1),cost=g*bundle+left*p,n=g*size+left;
   const group:[string,string]=[`Find the cost of one group of ${size}.`,`${size} × $${p} − $${off} = $${bundle}`];
   if(v===2){const full=r.pick([4,6,8,10]),pair=full+full/2,k=r.int(2,7),spare=r.int(0,1),got=2*k+spare,have=k*pair+spare*full+r.int(0,full/2-1);
    return m.ask({ask:`What is the greatest number of ${item} ${A} can buy?`,answer:got,context:[`One ${one} costs $${full}. In every pair bought, the second ${one} is at half price.`,`${A} has $${have}.`],clue:'Find the cost of one pair, then see what the left-over money buys.',start:`One pair costs $${full} and half of $${full}.`,
     steps:[['Find the cost of a pair.',`$${full} + $${full/2} = $${pair}`],['Find the number of pairs.',`$${have} ÷ $${pair} = ${Math.floor(have/pair)} remainder $${have%pair}`],[`Count the ${item}, adding one more at full price if the money left is enough.`,`${Math.floor(have/pair)} × 2 + ${Math.floor(have%pair/full)} = ${got}`]],
     slips:[say(Math.floor(have/full),'the discount was ignored','Every second one costs half. Use the price of a pair.'),say(2*Math.floor(have/pair),'the left-over money was not used',`Check whether the money left can buy one more ${one}.`)]});}
   const work:[string,string][]=[group,['Find the number of full groups.',`$${cost} ÷ $${bundle} = ${g} remainder $${left*p}`],[`The money left buys ${item} at full price.`,`$${left*p} ÷ $${p} = ${left}`],[`Count all the ${item}.`,`${g} × ${size} + ${left} = ${n}`]];
   const common={answer:n,clue:'Split the money into full discounted groups and items at full price.',start:`First find what ${size} ${item} cost with the discount.`,slips:[say(g*size,'the left-over items were not counted','The money left after the full groups buys some more.'),say(Math.floor(cost/p),'the discount was ignored',`Each group of ${size} costs less than usual.`)]};
   if(v===0){const note=Math.ceil((cost+1)/10)*10,change=note-cost;
    return m.ask({...common,ask:`How many ${item} did ${A} buy?`,context:[offer,`${A} paid with $${note} and received $${change} change.`],steps:[['Find the amount spent.',`$${note} − $${change} = $${cost}`],...work]});}
   return m.ask({...common,ask:`What is the greatest number of ${item} ${A} can buy?`,context:[offer,`${A} has $${cost}.`],steps:work});
  }},
];
export default define(6,PATTERNS);
