import {define,type Pattern} from './define';
import {table} from './figure';
/** Money in an answer box: two decimals unless it is whole dollars. */
const cash=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(2);
import {NAMES,fraction,gcd,num,plain,type Slip} from '../core/kit';

/** Dollars from a whole number of cents: $12, $3.50. */
const fc=(c:number)=>'$'+(c%100?(c/100).toFixed(2):num(c/100));
const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
/** Three or more different names. */
const names=(r:{shuffle:<T,>(a:T[])=>T[]},n:number)=>r.shuffle([...NAMES]).slice(0,n);

/** Ratios of three amounts, the largest first, where the largest must give some away so that all three are equal. */
const THREE:[number,number,number][]=[];
for(let a=2;a<=14;a++)for(let b=1;b<a;b++)for(let c=1;c<=b;c++){
 const t=a+b+c;
 if(t%3||gcd(gcd(a,b),c)!==1)continue;
 const mean=t/3;
 if(b>=mean||c>=mean||b===c&&false)continue;
 if((a-mean)*100%a)continue;
 THREE.push([a,b,c]);
}
/** Ratios of two amounts where the larger gives away a whole number of percent so both are equal. */
const TWO:[number,number][]=[];
for(let a=2;a<=14;a++)for(let b=1;b<a;b++)if(gcd(a,b)===1&&((a-b)*50)%a===0)TWO.push([a,b]);

const PATTERNS:Pattern[]=[
 {id:'p6-pct6-coin-swap',family:'read:p6-017',from:[50963,51003],title:'Coins swapped for others of equal value',objective:'Swap some coins for others of the same total value and use the new ratio, or the change in mass, to find an amount of money.',skillIds:['P6.S.RATIO.02','P6.S.RATIO.04'],
  make:m=>{
   const v=m.variant(2),[x,y]=m.r.pick([[10,50],[20,50],[5,20],[10,20],[5,10]]),g=y/gcd(x,y),k1=x/gcd(x,y);
   if(!v){
    const z=m.until(()=>{const a=m.r.int(2,9),b=m.r.int(2,9),u=m.r.int(3,30),t=m.r.int(1,8),n=g*t,k=k1*t,X=a*u,Y=b*u,X2=X-n,Y2=Y+k,q=gcd(X2,Y2);return {a,b,u,n,k,X,Y,X2,Y2,c:X2/q,d:Y2/q};},
     w=>gcd(w.a,w.b)===1&&w.X>w.n+2&&w.c<=40&&w.d<=40&&w.a*w.d!==w.b*w.c&&w.X+w.Y<=220&&w.c!==w.d);
    const {a,b,u,n,k,X,Y,c,d}=z,total=X*x+Y*y;
    return m.ask({ask:'How much money is in the box?',answer:total/100,unit:'dollars',
     context:[`A box has only ${x}-cent and ${y}-cent coins. The ratio of the number of ${x}-cent coins to the number of ${y}-cent coins is ${a} : ${b}.`,`${n} of the ${x}-cent coins are taken out and replaced with ${y}-cent coins of the same total value. Now the ratio of the number of ${x}-cent coins to the number of ${y}-cent coins is ${c} : ${d}.`],
     clue:'Both kinds of coin change by the same swap. Write each count as units from the first ratio, then use the second ratio.',start:`${n} coins of ${x} cents are worth ${n*x} cents. How many ${y}-cent coins is that?`,
     steps:[['Find how many new coins replace the old ones.',`${n} × ${x} = ${n*x} cents = ${k} × ${y} cents`],[`Write the counts at first in units.`,`${x}-cent: ${a} units, ${y}-cent: ${b} units`],[`After the swap the ${x}-cent coins are ${n} fewer and the ${y}-cent coins are ${k} more.`,`${c} : ${d} = (${a} units − ${n}) : (${b} units + ${k})`],
      ['Cross multiply to find what 1 unit is.',`${d} × (${a} units − ${n}) = ${c} × (${b} units + ${k})`],['Collect the units.',`${d*a-c*b} units = ${d*n+c*k}`],['Find 1 unit.',`${d*n+c*k} ÷ ${d*a-c*b} = ${u}`],
      ['Find the number of coins of each kind at first.',`${x}-cent: ${a} × ${u} = ${X}. ${y}-cent: ${b} × ${u} = ${Y}`],['Find the total value.',`${X} × ${x} + ${Y} × ${y} = ${num(total)} cents = ${fc(total)}`]],
     slips:[sl((X*y+Y*x)/100,'the two kinds of coin had their values swapped','Use the ' +x+'-cent value for the '+x+'-cent coins and the '+y+'-cent value for the '+y+'-cent coins.'),sl(X+Y,'the number of coins was given','The question asks for the money, not the number of coins.')]});
   }
   const w=m.until(()=>({mx:m.r.int(2,6),my:m.r.int(3,9),t:m.r.int(3,15)}),s=>g*s.mx>k1*s.my&&g*s.mx-k1*s.my<=25),dec=g*w.mx-k1*w.my,D=w.t*dec,value=w.t*g*x;
   return m.ask({ask:'How much money did the replaced coins add up to?',answer:value/100,unit:'dollars',
    context:[`A bag has only ${x}-cent and ${y}-cent coins. Each ${x}-cent coin has a mass of ${w.mx} g. Each ${y}-cent coin has a mass of ${w.my} g.`,`Some ${x}-cent coins are taken out and replaced with ${y}-cent coins of the same total value. The total mass of the coins in the bag is now ${D} g less.`],
    clue:'Find how much the mass drops when one set of coins is swapped, then see how many sets were swapped.',start:`Find the smallest number of ${x}-cent coins that is worth a whole number of ${y}-cent coins.`,
    steps:[['Find the smallest swap.',`${g} × ${x} cents = ${g*x} cents = ${k1} × ${y} cents`],['Find the mass taken out and the mass put in.',`${g} × ${w.mx} = ${g*w.mx} g. ${k1} × ${w.my} = ${k1*w.my} g`],['Find the drop in mass for one swap.',`${g*w.mx} − ${k1*w.my} = ${dec} g`],['Find the number of swaps.',`${D} ÷ ${dec} = ${w.t}`],['Find the value of the coins that were replaced.',`${w.t} × ${g*x} cents = ${num(value)} cents = ${fc(value)}`]],
    slips:[sl(w.t,'the number of swaps was given','That is how many swaps there were. Find the value of the coins that were replaced.'),sl(D/100,'the drop in mass was read as cents','Grams are not cents. Find the number of swaps first.')]});
  }},

 {id:'p6-pct6-scale-factors',family:'read:p6-022',from:[99985,31208],title:'Percentage change in area or volume',objective:'Multiply the scale factors of the sides to find the percentage change in area or volume, and work backwards to a missing side or percentage.',skillIds:['P6.S.PCT.02','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){
    const [p,q]=m.until(()=>[m.r.pick([10,20,25,30,40,50,60,100]),m.r.pick([10,20,25,30,40,50,60,100])],z=>(100+z[0])*(100+z[1])%100===0&&(100+z[0])*(100+z[1])!==20000&&!z.some(k=>(100+z[0])*(100+z[1])/100-100===100+k)),[d1,d2]=m.r.shuffle(['length','width','height']).slice(0,2);
    const L=m.r.int(4,20),W=m.r.int(3,15),H=m.r.int(3,12),first=100+p,second=first*(100+q)/100;
    return m.ask({ask:'By what percentage does the volume of the cuboid increase?',answer:second-100,unit:'%',
     context:[`A cuboid is ${L} cm long, ${W} cm wide and ${H} cm high.`,`Its ${d1} is increased by ${p}% and its ${d2} is increased by ${q}%. The other measurement does not change.`],
     clue:'Volume is length × width × height, so each change multiplies the volume by its scale factor.',start:`Call the old volume 100%. Increasing the ${d1} by ${p}% makes it ${100+p}% of the old volume.`,
     steps:[[`Change the ${d1}.`,`100% × ${100+p}% = ${plain(first)}%`],[`Change the ${d2}.`,`${plain(first)}% × ${100+q}% = ${plain(second)}%`],['Find the increase.',`${plain(second)}% − 100% = ${plain(second-100)}%`]],
     slips:[sl(p+q,'the two percentages were added','The second change is on the new size, not the old one. Multiply the scale factors.'),sl(second,'the new volume was given as a percentage of the old','That is the new volume as a percentage of the old. Take away 100% to find the increase.')]});
   }
   if(v===1){
    const up=m.r.pick([true,false]),p=up?m.r.pick([10,20,30,40,50,100]):m.r.pick([10,20,30,40,50]),r=m.r.pick([10,20,30,40,50]),f=up?100+p:100-p,area=f*f/100;
    return m.ask({ask:`By what percentage does the area of the circle ${up?'increase':'decrease'}?`,answer:Math.abs(area-100),unit:'%',
     context:[`The radius of a circle is ${r} cm.`,`The radius is ${up?'increased':'decreased'} by ${p}%.`],
     clue:'The area of a circle uses the radius twice (r × r), so the scale factor of the radius is used twice.',start:`The new radius is ${f}% of the old one. Take the old area as 100%.`,
     steps:[['Find the area scale factor.',`${f}% × ${f}% = ${plain(area)}%`],[up?'Find the increase.':'Find the decrease.',up?`${plain(area)}% − 100% = ${plain(area-100)}%`:`100% − ${plain(area)}% = ${plain(100-area)}%`]],
     slips:[sl(p,'the radius change was given','The area changes by more than the radius, because the radius is used twice.'),sl(2*p,'the radius change was doubled','The change in area is not twice the change in radius. Multiply the scale factors.')]});
   }
   if(v===2){
    const z=m.until(()=>{const L=m.r.pick([20,30,40,25,50,60]),B=m.r.int(10,40),p=m.r.pick([10,20,25,50,100,150]),nB=m.r.int(6,50),nL=L*(100+p)/100;return {L,B,p,nB,nL,q:nL*nB*100/(L*B)-100};},
     w=>Number.isInteger(w.nL)&&Number.isInteger(w.q)&&w.q>0&&w.q<=300&&w.nB!==w.B);
    const {L,B,p,nB,nL,q}=z,A=L*B,nA=A*(100+q)/100;
    return m.ask({ask:'What is the new breadth?',answer:nB,unit:'cm',
     context:[`A rectangle is ${L} cm long and ${B} cm wide.`,`Its length is increased by ${p}%. Its breadth is also changed. Its area is increased by ${q}%.`],
     clue:'Find the new length and the new area. Then the new breadth is the new area divided by the new length.',start:`The old area is ${L} × ${B} = ${A} cm². The new area is ${100+q}% of it.`,
     steps:[['Find the new area.',`${100+q}% of ${A} = ${plain(nA)} cm²`],['Find the new length.',`${100+p}% of ${L} = ${plain(nL)} cm`],['Divide the area by the length.',`${plain(nA)} ÷ ${plain(nL)} = ${nB} cm`]],
     slips:[sl(B*(100+q)/100,'the area percentage was used on the breadth','The length changed too. Find the new area and the new length first.'),sl(nA/L,'the old length was used','The length was increased. Divide by the new length.')]});
   }
   const [p,r]=m.until(()=>[m.r.pick([10,20,25,30,40,50,100]),m.r.pick([10,20,25,30,40,50,60,75,100])],z=>(100+z[0])*(100+z[1])%100===0),q=(100+p)*(100+r)/100-100;
   return m.ask({ask:'By what percentage is the breadth increased?',answer:r,unit:'%',
    context:[`The length of a rectangle is increased by ${p}%.`,`The breadth is also increased. The area of the rectangle becomes ${q}% more than before.`],
    clue:'The new area is the old area plus the increase. It is the length scale factor times the breadth scale factor.',start:`The new length is ${100+p}% of the old length.`,
    steps:[['Divide the area factor by the length factor to find the breadth factor.',`${100+q}% ÷ ${100+p}% = ${plain((100+q)/(100+p))}`],['Write it as a percentage.',`${plain((100+q)/(100+p))} = ${plain(100*(100+q)/(100+p))}%`],['Find the increase.',`${plain(100*(100+q)/(100+p))}% − 100% = ${r}%`]],
    slips:[sl(q-p,'the percentages were subtracted','The changes multiply, they do not add. Divide the area factor by the length factor.'),sl(100+r,'the new breadth was given as a percentage of the old','That is the new breadth as a percentage of the old. Take away 100%.')]});
  }},

 {id:'p6-pct6-currency',family:'read:p6-035',from:[40074,25318],title:'Currency exchange at a given rate',objective:'Use an exchange rate to change an amount of money from one currency to another, choosing whether to multiply or divide.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(4);
   const C:[string,string,number[]][]=[['MYR','ringgit',[3.2,3.25,3.3,3.4,3.5]],['USD','US dollars',[0.7,0.72,0.75,0.8]],['AUD','Australian dollars',[1.1,1.12,1.15,1.2]],['GBP','pounds',[0.55,0.58,0.6,0.62]],['JPY','yen',[100,105,110,112]]];
   const [code,name,rates]=m.r.pick(C),r=m.r.pick(rates),rs=r%1?r.toFixed(2):String(r);
   if(v===0){
    const S=m.until(()=>m.r.int(2,60)*10,s=>Number.isInteger(s*r*100/100)&&s*r<=40000);
    return m.ask({ask:`How many ${name} will ${S} SGD be exchanged for?`,answer:Math.round(S*r*100)/100,unit:name,context:[`The exchange rate is 1 SGD = ${rs} ${code}.`],
     clue:'The rate tells you how much 1 Singapore dollar is worth in the other money. Many dollars are many times that.',start:`1 SGD gives ${rs} ${code}. ${S} SGD is ${S} times as much.`,
     steps:[['Read the rate.',`1 SGD = ${rs} ${code}`],['Multiply the number of Singapore dollars by the rate.',`${S} × ${rs} = ${plain(Math.round(S*r*100)/100)} ${code}`]],
     slips:[sl(Math.round(S/r*100)/100,'the amount was divided by the rate','Each Singapore dollar gives more than one unit here, or less than one, so check: more dollars means more of the other money. Multiply.')]});
   }
   if(v===1){
    const S=m.until(()=>m.r.int(2,80)*25,s=>Number.isInteger(s*r)),X=S*r;
    return m.ask({ask:`How many Singapore dollars are needed to get ${num(X)} ${code}?`,answer:S,unit:'dollars',context:[`The exchange rate is 1 SGD = ${rs} ${code}.`],
     clue:'Each Singapore dollar gives the same amount of the other money. Find how many such amounts fit in the money wanted.',start:`1 SGD gives ${rs} ${code}. How many ${rs}s make ${num(X)}?`,
     steps:[['Read the rate.',`1 SGD = ${rs} ${code}`],['Divide the amount wanted by the rate.',`${num(X)} ÷ ${rs} = ${S} SGD`]],
     slips:[sl(Math.round(X*r*100)/100,'the amount was multiplied by the rate','You are going from the other money back to Singapore dollars, so divide by the rate.')]});
   }
   if(v===2){
    const [c2,n2,r2s]=m.r.pick([['JPY','yen',[140,145,150,155]],['PHP','pesos',[55,56,57,58]],['THB','baht',[34,35,36]],['INR','rupees',[80,82,84]]] as [string,string,number[]][]),r1=m.r.pick([0.7,0.72,0.75,0.8]),r2=m.r.pick(r2s);
    const S=m.until(()=>m.r.int(2,40)*25,s=>Number.isInteger(s*r1*r2)),mid=S*r1;
    return m.ask({ask:`How many ${n2} will ${S} SGD be exchanged for?`,answer:S*r1*r2,unit:n2,
     context:['A money changer does not change Singapore dollars straight into '+n2+'. It uses US dollars (USD) in between.',`1 SGD = ${r1.toFixed(2)} USD. 1 USD = ${r2} ${c2}.`],
     clue:'Change to the middle money first. Then change that into the money you want.',start:`First find how many US dollars ${S} SGD is worth.`,
     steps:[['Change the Singapore dollars into US dollars.',`${S} × ${r1.toFixed(2)} = ${plain(mid)} USD`],[`Change the US dollars into ${n2}.`,`${plain(mid)} × ${r2} = ${plain(mid*r2)} ${c2}`]],
     slips:[sl(S*r2,'the first rate was skipped','There is no rate from SGD straight to '+c2+'. Use USD in between.'),sl(Math.round(mid/r2*1000)/1000,'the US dollars were divided by the rate','1 USD buys many '+n2+', so multiply, not divide.')]});
   }
   const per=m.r.pick([[32.5,'MYR','ringgit'],[34.0,'MYR','ringgit'],[33.5,'MYR','ringgit'],[7.5,'USD','US dollars'],[11.0,'AUD','Australian dollars']] as [number,string,string][]),val=per[0];
   const S=m.until(()=>m.r.int(2,30)*10,s=>Number.isInteger(s/10*val));
   return m.ask({ask:`How many ${per[2]} will ${S} SGD be exchanged for?`,answer:S/10*val,unit:per[2],context:[`The exchange rate is 10 SGD = ${val.toFixed(2)} ${per[1]}.`],
    clue:'Find how many lots of 10 Singapore dollars there are, then multiply by what each lot gives.',start:`${S} SGD is ${S/10} lots of 10 SGD.`,
    steps:[['Find the number of lots of 10 SGD.',`${S} ÷ 10 = ${S/10}`],['Multiply by what each lot gives.',`${S/10} × ${val.toFixed(2)} = ${plain(S/10*val)} ${per[1]}`]],
    slips:[sl(S*val,'the rate for 10 SGD was used for each 1 SGD','The rate is for 10 Singapore dollars, not 1. Find how many lots of 10 there are.')]});
  }},

 {id:'p6-pct6-weekly-exception',family:'read:p6-036',from:[51585,53601],title:'Regular daily buying with a weekly exception',objective:'Count the days of a certain weekday in a period, take the special purchases away, and use the all-one-type idea on the rest.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),item=m.r.pick(['stickers','trading cards','marbles','erasers']),colours=m.r.pick([['red','blue','black'],['green','yellow','white'],['pink','orange','grey']]);
   const z=m.until(()=>{const r=m.r.pick([30,40,50,60]),b=r+m.r.pick([20,30,40]),k=m.r.pick([80,90,100,120]),q=m.r.pick([2,3,4]),D=m.r.int(25,60),s=m.r.int(0,6),e=m.r.int(0,6);
     let ne=0;for(let i=0;i<D;i++)if((s+i)%7===e)ne++;
     const P=q*(D-ne),B=m.r.int(Math.ceil(P*.25),Math.floor(P*.75));return {r,b,k,q,D,s,e,ne,P,B,R:P-B};},w=>w.ne>=3&&w.ne<=9&&w.P>=40);
   const {r,b,k,q,D,s,e,ne,P,B,R}=z,two=R*r+B*b,T=two+ne*k;
   return m.pair({ask:`(a) How much did ${A} spend on the ${colours[0]} and ${colours[1]} packs altogether? (b) How many ${colours[1]} packs did ${A} buy?`,
    context:[`Starting on ${DAYS[s]}, ${A} bought ${q} packs of ${colours[0]} and ${colours[1]} ${item} altogether on each day, except on ${DAYS[e]}s.`,`On each ${DAYS[e]}, ${A} bought only one ${colours[2]} pack. After ${D} days, ${A} had spent ${fc(T)}.`],
    picture:table(`Price of one pack of ${item}`,['Colour','Price of 1 pack'],[[colours[0],fc(r)],[colours[1],fc(b)],[colours[2],fc(k)]]),
    clue:'Count how many days were the special day. Take what was bought on those days away, then treat the rest as one kind of pack.',start:`Day 1 is ${DAYS[s]}. Count the ${DAYS[e]}s in ${D} days.`,
    steps:[[`Count the ${DAYS[e]}s in the ${D} days.`,`${ne} ${DAYS[e]}s`],[`Find the money spent on ${colours[2]} packs.`,`${ne} × ${fc(k)} = ${fc(ne*k)}`],['(a) Take it away from the total.',`${fc(T)} − ${fc(ne*k)} = ${fc(two)}`],
     [`Find the number of days with ${colours[0]} and ${colours[1]} packs, then the packs.`,`${D} − ${ne} = ${D-ne} days. ${D-ne} × ${q} = ${P} packs`],[`Suppose all ${P} packs were ${colours[0]}.`,`${P} × ${fc(r)} = ${fc(P*r)}`],['Find how much more was really spent, and the difference in price.',`${fc(two)} − ${fc(P*r)} = ${fc(two-P*r)}. ${fc(b)} − ${fc(r)} = ${fc(b-r)}`],[`(b) Each ${colours[1]} pack adds the difference.`,`${fc(two-P*r)} ÷ ${fc(b-r)} = ${B}`]]},
    [cash(two/100),B],[`(a) Money on ${colours[0]} and ${colours[1]} ($)`,`(b) ${colours[1][0].toUpperCase()+colours[1].slice(1)} packs`],true);
  }},

 {id:'p6-pct6-settle-up',family:'read:p6-037',from:[84461,52756],title:'Settling up after a cost is shared equally',objective:'Find each fair share, work out who paid too much or too little, and use a known repayment to find the other repayment or the total cost.',skillIds:['P6.S.RATIO.03','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(2),N=names(m.r,4);
   if(!v){
    const [p,q]=m.until(()=>{const a=m.r.int(2,12),b=m.r.int(2,12);return [a,b] as [number,number];},z=>z[0]!==z[1]&&gcd(z[0],z[1])===1&&2*z[0]>z[1]&&2*z[1]>z[0]),w=m.r.int(1,8),X=(2*q-p)*w,ans=(2*p-q)*w;
    const [A,B,C]=N;
    return m.ask({ask:`How much must ${A} pay ${B}?`,answer:ans,unit:'dollars',
     context:[`${A}, ${B} and ${C} shared the cost of a meal equally. ${A} had forgotten to bring any money, so ${B} and ${C} paid the whole bill between them.`,`The ratio of the amount ${B} paid to the amount ${C} paid was ${p} : ${q}.`,`To settle up, ${A} pays ${C} ${fc(X*100)} and also pays ${B}.`],
     clue:'Each person should pay one third of the bill. Find how much more each helper paid than a fair share.',start:'Add the two parts of the ratio. Take one fair share as that many units, so the bill is three times that.',
     steps:[['Take one fair share as the total of the ratio parts, so the bill is whole units.',`1 share = ${p} + ${q} = ${p+q} units. The bill is 3 × ${p+q} = ${3*(p+q)} units`],[`Find what ${B} and ${C} paid in units.`,`${B}: ${3*p} units. ${C}: ${3*q} units`],[`Find how much more ${B} and ${C} paid.`,`${B}: ${3*p} − ${p+q} = ${2*p-q} units. ${C}: ${3*q} − ${p+q} = ${2*q-p} units`],
      [`${A} pays ${C} ${fc(X*100)}, which is ${2*q-p} units.`,`1 unit = ${X} ÷ ${2*q-p} = ${w}`],[`Find what ${A} pays ${B}.`,`${2*p-q} × ${w} = ${ans}`]],
     slips:[sl(X,`the amount ${A} paid ${C} was given`,`That is what ${A} pays ${C}. Find how many units each helper paid too much.`),sl(p*w,`${B}'s share of the ratio was used`,'A helper pays back only what was paid above a fair share, not the whole of the payment.')]});
   }
   const [p,q]=m.until(()=>[m.r.int(1,7),m.r.int(1,7)] as [number,number],z=>gcd(z[0],z[1])===1),w=m.r.int(2,15),[A,B,C,D]=N,X=q*w,total=8*(p+q)*w;
   return m.ask({ask:'How much did the present cost?',answer:total,unit:'dollars',
    context:[`${A}, ${B}, ${C} and ${D} shared the cost of a present equally. ${B} did not have enough money and paid only half of ${B}'s share.`,`Only ${A} and ${C} paid the rest of ${B}'s share. The ratio of the amount ${A} paid for ${B} to the amount ${C} paid for ${B} was ${p} : ${q}.`,`The next day, ${B} paid ${C} back the ${fc(X*100)} that ${C} had paid for ${B}.`],
    clue:'The part of B\'s share that others paid is half a share. Use the ratio to see how much of it is C\'s, and use the repayment to find one unit.',start:`The part ${A} and ${C} paid for ${B} is split ${p} : ${q}, which is ${p+q} units. ${C} paid ${q} of them.`,
    steps:[[`${C}'s part is ${q} units and it is ${fc(X*100)}.`,`1 unit = ${X} ÷ ${q} = ${w}`],[`Find the amount ${A} and ${C} paid for ${B}.`,`${p+q} × ${w} = ${(p+q)*w}`],[`That is half of one share, so one share is twice as much.`,`2 × ${(p+q)*w} = ${2*(p+q)*w}`],['There were 4 equal shares.',`4 × ${2*(p+q)*w} = ${total}`]],
    slips:[sl((p+q)*w*2,'only one share was given','That is one share. The present was shared among 4 people.'),sl((p+q)*w*4,'half a share was used as a whole share','The part the helpers paid was only half of a share.')]});
  }},

 {id:'p6-pct6-restaurant-bill',family:'read:p6-043',from:[83847,83885],title:'Restaurant bill with service charge and GST',objective:'Add a service charge and then GST to a bill, or work back from the total payable, and share or compare the cost.',skillIds:['P5.S.PCT.04','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(4),n=m.r.pick([2,3,4,5,6]);
   const MENU:[string,number][]=[['Fried rice',800],['Noodle soup',650],['Steamed fish',1800],['Chicken wings',950],['Tofu dish',700],['Vegetables',600],['Satay set',1250],['Iced tea',250],['Fruit juice',350],['Rice bowl',500]];
   /** Item rows whose price total is a multiple of $10, so the bill with 10% and 9% is exact to the cent. */
   const bill=()=>m.until(()=>{
    const pick=m.r.shuffle([...MENU]).slice(0,4),rows=pick.slice(0,3).map(([name,price])=>({name,qty:m.r.int(1,5),price}));
    const rest=rows.reduce((t,x)=>t+x.qty*x.price,0),[name,base]=pick[3],qty=m.r.int(1,4),need=(1000-rest%1000)%1000+1000*m.r.int(0,2);
    return {rows:[...rows,{name,qty,price:need/qty}],need,qty,base};
   },z=>z.need>0&&Number.isInteger(z.need/z.qty)&&(z.need/z.qty)%50===0&&z.need/z.qty>=200&&z.need/z.qty<=4000);
   const rule='A service charge of 10% is added to the bill. Then GST of 9% is charged on the total of the bill and the service charge.';
   if(v<2){
    const {rows}=bill(),S=rows.reduce((t,x)=>t+x.qty*x.price,0),svc=S/10,sub=S+svc,gst=sub*9/100,T=sub+gst,roundUp=v===1;
    const each=roundUp?Math.ceil(T/100/n):Math.round(T/n)/100;
    if(!roundUp&&T%n!==0)return m.ask({ask:'How much is the total bill?',answer:T/100,unit:'dollars',context:[rule],picture:table('Dinner bill (before service charge and GST)',['Item','Number','Price of each'],rows.map(x=>[x.name,x.qty,fc(x.price)])),clue:'Add up all the items first. Then add the service charge, then the GST on the new total.',start:`Find the cost of each item: number × price of each.`,
     steps:[['Add up the cost of the items.',`${rows.map(x=>`${x.qty} × ${fc(x.price)}`).join(' + ')} = ${fc(S)}`],['Find the service charge, 10%.',`10% of ${fc(S)} = ${fc(svc)}`],['Add it on.',`${fc(S)} + ${fc(svc)} = ${fc(sub)}`],['Find the GST, 9%, on this amount.',`9% of ${fc(sub)} = ${fc(gst)}`],['Add the GST.',`${fc(sub)} + ${fc(gst)} = ${fc(T)}`]]});
    return m.pair({ask:`(a) What is the total bill? (b) ${n} friends share the bill equally. ${roundUp?'Each friend pays a whole number of dollars. What is the least amount each must pay?':'How much does each friend pay?'}`,
     context:[rule],picture:table('Dinner bill (before service charge and GST)',['Item','Number','Price of each'],rows.map(x=>[x.name,x.qty,fc(x.price)])),
     clue:'Add up all the items first. Then add the service charge, then the GST on the new total.',start:`Find the cost of each item: number × price of each.`,
     steps:[['Add up the cost of the items.',`${rows.map(x=>`${x.qty} × ${fc(x.price)}`).join(' + ')} = ${fc(S)}`],['Find the service charge, 10%.',`10% of ${fc(S)} = ${fc(svc)}`],['Add it on.',`${fc(S)} + ${fc(svc)} = ${fc(sub)}`],['Find the GST, 9%, on this amount.',`9% of ${fc(sub)} = ${fc(gst)}`],['(a) Add the GST.',`${fc(sub)} + ${fc(gst)} = ${fc(T)}`],roundUp?[`(b) Share among ${n}, then round up to a whole number of dollars.`,`${fc(T)} ÷ ${n} = $${(T/100/n).toFixed(4)}, so $${each}`]:[`(b) Share among ${n}.`,`${fc(T)} ÷ ${n} = ${fc(T/n)}`]]},
     [cash(T/100),cash(each)],['(a) Total bill ($)','(b) Each friend pays ($)'],true);
   }
   if(v===2){
    const z=bill(),rows=z.rows,S=rows.reduce((t,x)=>t+x.qty*x.price,0),T=S*1199/1000,last=rows[3],known=S-last.qty*last.price;
    return m.ask({ask:`What is the price of one ${last.name.toLowerCase()}?`,answer:last.price/100,unit:'dollars',
     context:[rule,`The total bill, with the service charge and GST, is ${fc(T)}.`],picture:table('Dinner bill (before service charge and GST)',['Item','Number','Price of each'],rows.map((x,i)=>[x.name,x.qty,i===3?'?':fc(x.price)])),
     clue:'The total is 110% of the items, then 109% of that. Work back by dividing, not by taking off percentages.',start:'Together the service charge and GST make the bill 110% × 109% = 119.9% of the cost of the items.',
     steps:[['Find the percentage of the cost of the items that was paid.',`110% × 109% = 119.9%`],['Find the cost of the items. 119.9% is the total.',`${fc(T)} ÷ 119.9 × 100 = ${fc(S)}`],['Find the cost of the items you know.',rows.slice(0,3).map(x=>`${x.qty} × ${fc(x.price)}`).join(' + ')+` = ${fc(known)}`],['Take it away.',`${fc(S)} − ${fc(known)} = ${fc(last.qty*last.price)}`],[`Divide by the number of ${last.name.toLowerCase()}s.`,`${fc(last.qty*last.price)} ÷ ${last.qty} = ${fc(last.price)}`]],
     slips:[sl(Math.round((T-known)/last.qty)/100,'the known items were taken off the total payable','Take the service charge and GST off first. Divide the total by 119.9%.'),sl((T/1.2-known)/last.qty/100,'GST and service charge were added as 20%','The GST is charged on the bill plus the service charge. The factor is 110% × 109%.')]});
   }
   const a=m.r.pick([30,40,50,60,70,80]),aT=Math.round(a*1199/10),gap=m.r.pick([-4,-3,-2,2,3,4,5]),b=aT+gap*50;
   const more=Math.abs(aT-b)*n/100,cheaperB=b<aT;
   return m.ask({ask:`${n} friends will eat at the cheaper restaurant. How much money do they save, compared with the other one?`,answer:more,unit:'dollars',
    context:[`Restaurant A charges $${a} for each person. A service charge of 10% is added. Then GST of 9% is charged on the total of the price and the service charge.`,`Restaurant B charges ${fc(b)} for each person. This price already includes the service charge and GST.`],
    clue:'Find what one person pays at each restaurant, including the extras. Then find the difference for all the friends.',start:`At Restaurant A, 10% of $${a} is $${(a/10).toFixed(2)}, so a person pays $${(a*1.1).toFixed(2)} before GST.`,
    steps:[['Add the service charge at Restaurant A.',`$${a} × 110% = $${(a*1.1).toFixed(2)}`],['Add the GST.',`$${(a*1.1).toFixed(2)} × 109% = ${fc(aT)}`],[`Compare with Restaurant B, ${fc(b)}.`,`${cheaperB?`${fc(aT)} − ${fc(b)}`:`${fc(b)} − ${fc(aT)}`} = ${fc(Math.abs(aT-b))}`],[`Find the saving for ${n} friends.`,`${n} × ${fc(Math.abs(aT-b))} = ${fc(Math.round(more*100))}`]],
    slips:[sl(Math.abs(aT-b)/100,'the saving for one person was given','Find the saving for all the friends.'),sl(Math.abs(Math.round(a*1.2*100)-b)*n/100,'service charge and GST were added as 20%','The GST is charged on the price plus service charge. Use 110% × 109%.')]});
  }},

 {id:'p6-pct6-equal-by-giving',family:'read:p6-044',from:[98193,69534],title:'Percentage of money to give away so all are equal',objective:'Find the equal amount, work out how much the giver must give away, and write it as a percentage of the giver\'s money.',skillIds:['P6.S.PCT.02','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),N=names(m.r,3);
   if(!v){
    const [a,b]=m.r.pick(TWO),[A,B]=N,half=(a+b)/2,give=a-half;
    return m.ask({ask:`What percentage of ${A}'s money must ${A} give to ${B} so that they have the same amount?`,answer:give*100/a,unit:'%',
     context:[`The ratio of ${A}'s money to ${B}'s money is ${a} : ${b}.`],
     clue:'When the money is shared equally, each person has half of the total. Find what the giver must give away.',start:`Together they have ${a} + ${b} = ${a+b} units. Each should have half of that.`,
     steps:[['Find the total number of units.',`${a} + ${b} = ${a+b} units`],['Find the equal amount.',`${a+b} ÷ 2 = ${plain(half)} units`],[`Find how much ${A} gives away.`,`${a} − ${plain(half)} = ${plain(give)} units`],[`Write it as a percentage of ${A}'s money.`,`${plain(give)} ÷ ${a} × 100% = ${plain(give*100/a)}%`]],
     slips:[sl(100*(a-b)/a,'the whole difference was given away','Giving the whole difference makes the other person richer. Give half the difference.')]});
   }
   const [a,b,c]=m.r.pick(THREE),[A,B,C]=N,t=a+b+c,mean=t/3,give=a-mean;
   return m.ask({ask:`What percentage of ${A}'s money must ${A} give away to ${B} and ${C} so that all three have the same amount?`,answer:give*100/a,unit:'%',
    context:[`The ratio of ${A}'s money to ${B}'s money to ${C}'s money is ${a} : ${b} : ${c}.`],
    clue:'When all three have the same amount, each has one third of the total.',start:`Together they have ${a} + ${b} + ${c} = ${t} units.`,
    steps:[['Find the total number of units.',`${a} + ${b} + ${c} = ${t} units`],['Find the equal amount. Divide by 3.',`${t} ÷ 3 = ${mean} units`],[`Find how much ${A} gives away.`,`${a} − ${mean} = ${give} units`],[`Write it as a percentage of ${A}'s money.`,`${give} ÷ ${a} × 100% = ${plain(give*100/a)}%`]],
    slips:[sl(100*(a-b)/a,'only enough was given to match the second person','All three must be equal. Find the equal amount first: one third of the total.')]});
  }},

 {id:'p6-pct6-shortfall-leftover',family:'read:p6-065',from:[43747,29193],title:'Short for one item, some left after another',objective:'Add the amount short to the amount left to find how much dearer one item is, then use the first purchase to find prices or the starting amount.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES);
   if(!v){
    const [pen,pens,pencil,pencils]=m.r.pick([['pen','pens','pencil','pencils'],['marker','markers','ruler','rulers'],['notebook','notebooks','folder','folders']]);
    const z=m.until(()=>{const p=m.r.int(2,12)*20,d=m.r.int(2,8)*10,q=p-d,x=m.r.int(1,d/10-1)*10,y=d-x,n1=m.r.int(2,4),n2=m.r.int(4,9);return {p,q,d,x,y,n1,n2,T:n1*p+n2*q};},w=>w.q>=20&&w.q%5===0&&w.d>=20&&w.x>0&&w.y>0&&w.T<=5000);
    const {p,q,d,x,y,n1,n2,T}=z;
    return m.ask({ask:`How much does 1 ${pen} cost?`,answer:p/100,unit:'dollars',
     context:[`${A} had some money. ${A} spent ${fc(T)} on ${n1} ${pens} and ${n2} ${pencils}.`,`If ${A} bought 1 more ${pen}, ${A} would be short of ${fc(x)}.`,`If ${A} bought 1 more ${pencil} instead, ${A} would have ${fc(y)} left.`],
     clue:'The money left over is the same in both cases. Being short for one and having some left for the other tells you how much dearer one is.',start:`Compare the two ways of spending: the ${pen} costs ${fc(x)} more than the money left, and the ${pencil} costs ${fc(y)} less than the money left.`,
     steps:[[`Find how much more a ${pen} costs than a ${pencil}.`,`${fc(x)} + ${fc(y)} = ${fc(d)}`],[`Imagine all ${n2} ${pencils} cost as much as ${pens}.`,`${n1} + ${n2} = ${n1+n2} ${pens}`],[`Then the cost would be ${n2} × ${fc(d)} more.`,`${fc(T)} + ${n2} × ${fc(d)} = ${fc(T+n2*d)}`],[`Find the cost of 1 ${pen}.`,`${fc(T+n2*d)} ÷ ${n1+n2} = ${fc(p)}`]],
     slips:[sl(q/100,`the price of a ${pencil} was given`,`The question asks for the ${pen}, which costs more.`),sl(Math.round(T/(n1+n2))/100,`the money was shared as if all items cost the same`,`A ${pen} costs ${fc(d)} more than a ${pencil}. Allow for that.`)]});
   }
   const z=m.until(()=>{const s=m.r.int(8,30)*2,d0=m.r.int(2,5)*2,x=m.r.int(1,d0/2)+0,y=d0-x,n1=m.r.int(8,15),n2=m.r.int(10,18);return {s,d:d0,x,y,n1,n2,U:n1*s+n2*(s+d0)};},w=>w.x>0&&w.y>0&&w.U<=700&&w.U>=300);
   const {s,d,x,y,n1,n2,U}=z,roll=U+s+y;
   return m.pair({ask:'(a) How much longer is the wire for a big star than for a small star? (b) How long was the roll of wire at first?',
    context:[`${A} had a roll of wire to make stars. ${A} used ${U} cm of it to make ${n1} small stars and ${n2} big stars.`,`The wire left was not enough for 1 more big star. ${A} would have needed ${x} cm more. So ${A} made 1 small star with it instead, and had ${y} cm of wire left.`],
    clue:'Being short for a big star but having wire left after a small star tells you how much longer the big star wire is.',start:`The wire left after the small star is ${y} cm. The wire left before it was ${x} cm less than a big star needs.`,
    steps:[['(a) The big star needs the wire left plus the amount short. The small star needs the wire left minus what was left over.',`${x} + ${y} = ${d} cm`],['Imagine all the stars were small.',`${n1} + ${n2} = ${n1+n2} stars`],[`The big stars need ${n2} × ${d} cm extra.`,`${U} − ${n2} × ${d} = ${U-n2*d} cm`],['Find the wire for 1 small star.',`${U-n2*d} ÷ ${n1+n2} = ${s} cm`],['Find the wire left after the stars.',`${s} + ${y} = ${s+y} cm`],['(b) Add the wire used and the wire left.',`${U} + ${s+y} = ${roll} cm`]]},
    [d,roll],['(a) Difference (cm)','(b) Roll of wire (cm)']);
  }},

 {id:'p6-pct6-damaged-batches',family:'read:p6-070',from:[53643,62924],title:'Items made from material, some damaged, then sold',objective:'Find the items that can be sold from each batch of material, use the money taken to count batches, and then count the items sold and the material used.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(2),[item,items,mat,mats]=m.r.pick([['paper star','paper stars','sheet of coloured paper','sheets of coloured paper'],['badge','badges','piece of card','pieces of card'],['bookmark','bookmarks','sheet of paper','sheets of paper'],['lantern','lanterns','sheet of red paper','sheets of red paper']]);
   const z=m.until(()=>{const k=m.r.int(2,5),M=m.r.int(8,24),d=m.r.int(2,9),c=m.r.pick([20,25,30,40,50,60,80]),n=m.r.int(4,25);return {k,M,d,c,n,per:k*M-d};},w=>w.d<w.k*w.M/2&&w.per*w.c*w.n<=100000);
   const {k,M,d,c,n,per}=z,sold=n*per,used=n*M,money=sold*c;
   if(!v)return m.pair({ask:`(a) How many ${items} were sold? (b) How many ${mats} were used?`,
    context:[`A club made ${items} to sell for charity. Each ${mat} made ${k} ${items}.`,`For every ${M} ${mats} used, ${d} ${items} were damaged and could not be sold.`,`Each ${item} that was not damaged was sold for ${c} cents. The club collected ${fc(money)}.`],
     clue:'Find how many items can be sold, and how much money that makes, for one batch of material. Then see how many batches were used.',start:`${M} ${mats} make ${M} × ${k} = ${M*k} ${items}. ${d} of them are damaged.`,
     steps:[['Find the items made from one batch of material.',`${M} × ${k} = ${M*k}`],['Take away the damaged ones.',`${M*k} − ${d} = ${per} sold per batch`],['Find the money from one batch.',`${per} × ${c} cents = ${per*c} cents = ${fc(per*c)}`],['Find the number of batches.',`${fc(money)} ÷ ${fc(per*c)} = ${n}`],['(a) Find the number sold.',`${n} × ${per} = ${sold}`],['(b) Find the number of '+mats+' used.',`${n} × ${M} = ${used}`]]},
    [sold,used],['(a) '+items[0].toUpperCase()+items.slice(1)+' sold','(b) '+mats[0].toUpperCase()+mats.slice(1)+' used']);
   return m.pair({ask:`(a) How many ${items} were damaged? (b) How much money did the club collect?`,
    context:[`A club made ${items} to sell for charity. Each ${mat} made ${k} ${items}. The club used ${used} ${mats}.`,`For every ${M} ${mats} used, ${d} ${items} were damaged and could not be sold.`,`Each ${item} that was not damaged was sold for ${c} cents.`],
     clue:'Find how many batches of material were used. Each batch makes the same number of items and has the same number damaged.',start:`${used} ${mats} is ${used} ÷ ${M} = ${n} batches of ${M}.`,
     steps:[['Find the number of batches.',`${used} ÷ ${M} = ${n}`],['(a) Find the damaged items.',`${n} × ${d} = ${n*d}`],['Find the items made.',`${used} × ${k} = ${used*k}`],['Find the items sold.',`${used*k} − ${n*d} = ${sold}`],['(b) Find the money collected.',`${sold} × ${c} cents = ${num(money)} cents = ${fc(money)}`]]},
    [n*d,cash(money/100)],['(a) '+items[0].toUpperCase()+items.slice(1)+' damaged','(b) Money collected ($)'],true);
  }},

 {id:'p6-pct6-cheapest-promotion',family:'read:p6-071',from:[20378,20402],title:'Cheapest shop for a set number of items',objective:'Price the same number of items under three different promotions, using complete deals and leftovers, and compare the totals.',skillIds:['P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(2),item=m.r.pick(['masks','notebooks','batteries','pencils','markers']);
   const z=m.until(()=>{
    const n=m.r.pick([5,10,12]),k=m.r.int(3,9),Q=n*k,u=m.r.pick([300,350,380,400,420,450,480]),x=m.r.pick([10,15,20,25,30]),
     P=Math.round(n*u*m.r.pick([.92,.95,1,1.02])/10)*10,y=m.r.pick([20,25,30,40,50]),q=m.r.pick([300,350,380,400,420,450]),mm=m.r.pick([3,4,5,6]),f=m.r.pick([1,2,3,4]);
    const A=Q*u*(100-x)/100,pairs=Math.floor(k/2),Bc=pairs*(P+P*(100-y)/100)+(k%2)*P,groups=Math.floor(Q/(mm+f)),r=Q%(mm+f),Cc=(groups*mm+Math.min(r,mm))*q;
    return {n,k,Q,u,x,P,y,q,mm,f,A,Bc,Cc};
   },w=>Number.isInteger(w.A)&&Number.isInteger(w.Bc)&&w.A*(100-w.x)%1===0&&new Set([w.A,w.Bc,w.Cc]).size===3&&(()=>{const s=[w.A,w.Bc,w.Cc].sort((a,b)=>a-b);return s[1]-s[0]>=200;})());
   const {n,k,Q,u,x,P,y,q,mm,f,A,Bc,Cc}=z,costs=[A,Bc,Cc],least=Math.min(...costs),shop=['Shop A','Shop B','Shop C'][costs.indexOf(least)];
   const pic=table(`Prices of ${item}`,['Shop','Price','Offer'],[['Shop A',`${fc(u)} for 1`,`${x}% off everything`],['Shop B',`${fc(P)} for a pack of ${n}`,`Buy 1 pack, get the next pack at ${y}% off`],['Shop C',`${fc(q)} for 1`,`Buy ${mm}, get ${f} free`]]);
   const pairs=Math.floor(k/2),groups=Math.floor(Q/(mm+f)),r=Q%(mm+f),paid=groups*mm+Math.min(r,mm);
   const steps:[string,string][]=[['Shop A: find the cost of all the items at the lower price.',`${Q} × ${fc(u)} × ${100-x}% = ${fc(A)}`],
    [`Shop B: ${Q} ${item} is ${k} packs. Every second pack costs ${100-y}% of the price.`,`${pairs} × (${fc(P)} + ${fc(P*(100-y)/100)})${k%2?` + ${fc(P)}`:''} = ${fc(Bc)}`],
    [`Shop C: every ${mm+f} items, ${f} are free. Find how many are paid for.`,`${groups} × ${mm}${r?` + ${Math.min(r,mm)}`:''} = ${paid} items, ${paid} × ${fc(q)} = ${fc(Cc)}`]];
   if(!v)return m.ask({ask:`${Q} ${item} are needed. What is the least amount that must be paid?`,answer:least/100,unit:'dollars',picture:pic,context:[`Each shop has its own promotion. Compare the cost of buying ${Q} ${item} at each shop.`],
    clue:'Work out the cost of exactly the number needed at each shop. Use full deals first, then the items left over.',start:`At Shop B, ${Q} ${item} is ${k} packs of ${n}.`,
    steps:[...steps,['Choose the least.',`${shop} costs the least: ${fc(least)}`]]});
   return m.choose({ask:`${Q} ${item} are needed. Which shop is the cheapest?`,answer:shop,picture:pic,context:[`Each shop has its own promotion. Compare the cost of buying ${Q} ${item} at each shop.`],
    clue:'Work out the cost of exactly the number needed at each shop. Use full deals first, then the items left over.',start:`At Shop B, ${Q} ${item} is ${k} packs of ${n}.`,steps:[...steps,['Choose the least.',`${shop} costs the least: ${fc(least)}`]]},['Shop A','Shop B','Shop C'].filter(s=>s!==shop));
  }},

 {id:'p6-pct6-pay-whole-bill',family:'read:p6-072',from:[34169,34171],title:'One person pays the shared bill: what is left',objective:'Use what each person would have left after paying the whole shared bill, with a known difference, to find the share and each person\'s money.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),[P,R,Y]=names(m.r,3),F:[number,number][]=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[1,6],[5,6]];
   const z=m.until(()=>{const f=m.r.pick(F),g=m.r.pick(F),s=m.r.int(5,40),M0=3*s*(g[1]+g[0])*f[1]/(g[1]*f[1]-g[0]*f[0]),M=M0,Rg=3*s+f[0]*M/f[1];return {f,g,s,M,Rg};},
    w=>w.g[0]/w.g[1]>w.f[0]/w.f[1]&&Number.isInteger(w.M)&&Number.isInteger(w.Rg)&&w.M>w.Rg+10&&w.Rg>3*w.s&&w.M<=900&&Math.abs(w.M-3*w.Rg)>0);
   const {f,g,s,M,Rg}=z,d=M-Rg,pet=3*s,total=pet+Rg+M;
   const ctx=[`${P}, ${R} and ${Y} each had some money. They shared a dinner bill equally.`,`If ${P} paid the whole bill, ${P} would have no money left.`,`If ${R} paid the whole bill, ${R} would have ${f[0]}/${f[1]} of ${Y}'s money left. If ${Y} paid the whole bill, ${Y} would have ${g[0]}/${g[1]} of ${R}'s money left.`,`${Y} had ${fc(d*100)} more than ${R}.`];
   const gf=`${f[0]}/${f[1]}`,gg=`${g[0]}/${g[1]}`,[fa,fb]=f,[ga,gb]=g;
   const lines:[string,string][]=[[`${P} would use up all the money by paying the whole bill, so the bill is the same as ${P}'s money.`,`bill = ${P}'s money`],
    [`${R} pays: ${R}'s money is the bill and ${gf} of ${Y}'s money. ${Y} has ${fc(d*100)} more than ${R}, so ${Y} = bill + ${gf} of ${Y} + ${fc(d*100)}.`,`(1 − ${gf}) of ${Y} = bill + ${fc(d*100)}`],
     [`${Y} pays: ${Y}'s money is the bill and ${gg} of ${R}'s money, and ${R} = ${Y} − ${fc(d*100)}.`,`(1 − ${gg}) of ${Y} = bill − ${gg} of ${fc(d*100)}`],
     [`Take the second line away from the first. The bill is gone.`,`(${gg} − ${gf}) of ${Y} = (1 + ${gg}) of ${fc(d*100)}`],
     [`Find ${Y}'s money.`,`${fraction(ga*fb-fa*gb,gb*fb)} of ${Y} = ${fraction(gb+ga,gb)} of ${fc(d*100)}, so ${Y} = ${fraction((gb+ga)*fb,ga*fb-fa*gb)} × ${fc(d*100)} = ${fc(M*100)}`],[`Find the bill from the first line.`,`${fraction(fb-fa,fb)} × ${fc(M*100)} − ${fc(d*100)} = ${fc(pet*100)}`]];
   if(!v)return m.ask({ask:'How much is each person\'s share of the bill?',answer:s,unit:'dollars',context:ctx,
    clue:'Whoever pays the whole bill pays 3 shares. Write what each person has left using the bill, so that the bill can be taken away.',start:`The bill is the same as ${P}'s money. Write ${R}'s and ${Y}'s money using the bill.`,
    steps:[...lines,['The bill is 3 shares. Divide by 3.',`${fc(pet*100)} ÷ 3 = ${fc(s*100)}`]]});
   return m.ask({ask:`What fraction of the total money is ${P}'s money?`,answer:fraction(pet,total),context:ctx,extra:{requireSimplified:true},
    clue:'The person who would have no money left had exactly the bill. Write what the others have using the bill, so that the bill can be taken away.',start:`The bill is the same as ${P}'s money. Write ${R}'s and ${Y}'s money using the bill.`,
    steps:[...lines,['Find the other amount and the total.',`${R} = ${fc(M*100)} − ${fc(d*100)} = ${fc(Rg*100)}. ${fc(pet*100)} + ${fc(Rg*100)} + ${fc(M*100)} = ${fc(total*100)}`],[`Write ${P}'s money as a fraction of the total in its simplest form.`,`${pet}/${total} = ${fraction(pet,total)}`]]});
  }},

 {id:'p6-pct6-ordered-discounts-back',family:'read:p6-078',from:[11617,27761],title:'Work back from the total discount on two items',objective:'Use the rule that the dearer item gets the first discount and the cheaper item gets the second, to work back from a total discount.',skillIds:['P5.S.PCT.04'],
  make:m=>{
   const v=m.variant(2),[r1,r2]=m.r.pick([[10,20],[15,20],[10,25],[20,30],[15,25],[10,30]]),A=m.r.pick(NAMES);
   const sale=`1st item at ${r1}% discount. 2nd item at ${r2}% discount. The 2nd item must cost the same as or less than the 1st item.`;
   if(!v){
    const kind=m.r.pick(['watches','bicycles','sewing machines','office chairs']),P=m.until(()=>m.r.int(10,60)*10,p=>p*(r1+r2)/100*100%1===0),D=P*(r1+r2)/100;
    return m.ask({ask:`What was the price of one ${kind.replace(/(ch|sh)es$/,'$1').replace(/s$/,'')} before the discount?`,answer:P,unit:'dollars',
     context:[`A shop has a sale. ${sale}`,`${A} bought 2 ${kind} of the same price. ${A} received a total discount of ${fc(Math.round(D*100))}.`],
     clue:'Both items cost the same. Add the two discount percentages to see what percentage of one price the total discount is.',start:`The first item gets ${r1}% off and the second gets ${r2}% off.`,
     steps:[['Add the two percentages.',`${r1}% + ${r2}% = ${r1+r2}%`],[`The total discount is ${r1+r2}% of the price of one.`,`${r1+r2}% of the price = ${fc(Math.round(D*100))}`],['Find 1% and then 100%.',`${fc(Math.round(D*100))} ÷ ${r1+r2} × 100 = ${fc(P*100)}`]],
     slips:[sl(D*100/r1,`only the first discount was used`,'The second item was also discounted. Add both percentages.'),sl(D/2,'the discount was halved','The two items have different percentages off. Add the percentages to find the discount on one price.')]});
   }
   const z=m.until(()=>{
    const ps=m.r.shuffle([30,40,45,60,75,80,95,120,150,180,230,300,420,550]).slice(0,4).sort((a,b)=>a-b),i=m.r.int(0,3),j=m.r.int(0,3);
    return {ps,i,j};
   },w=>{
    if(w.i>=w.j)return false;
    const disc=(a:number,b:number)=>b*r1+a*r2,all:number[]=[];
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)all.push(disc(w.ps[i],w.ps[j]));
    const D=disc(w.ps[w.i],w.ps[w.j]);return all.filter(x=>x===D).length===1;
   });
   const {ps,i,j}=z,hi=ps[j],lo=ps[i],D=hi*r1+lo*r2,pay=(hi+lo)*100-D,labels=m.r.shuffle(['a toaster','a kettle','a blender','a fan','a rice cooker','a microwave','a lamp','an iron']).slice(0,4);
   const rows=labels.map((l,x)=>[l.replace(/^an? /,'').replace(/^./,c=>c.toUpperCase()),fc(ps[x]*100)]);
   return m.ask({ask:`How much did ${A} pay for the 2 items?`,answer:pay/100,unit:'dollars',picture:table('Price list',['Item','Price'],rows),
    context:[`A shop has a sale. ${sale}`,`${A} bought 2 different items from the price list. ${A} received a total discount of ${fc(D)}.`],
    clue:'The dearer item gets the first discount. Test each pair of items until one gives the total discount.',start:`Try a pair: the dearer item has ${r1}% off and the cheaper has ${r2}% off. Does it give ${fc(D)}?`,
    steps:[[`For each pair, ${r1}% of the dearer price plus ${r2}% of the cheaper price. Test the pairs.`,`${fc(hi*100)} × ${r1}% + ${fc(lo*100)} × ${r2}% = ${fc(D)}`],['Only this pair gives the total discount. Add the prices.',`${fc(hi*100)} + ${fc(lo*100)} = ${fc((hi+lo)*100)}`],['Take away the discount.',`${fc((hi+lo)*100)} − ${fc(D)} = ${fc(pay)}`]],
    slips:[sl(D/100,'the discount was given','The question asks how much was paid. Take the discount from the total price.'),sl((hi+lo)-0,'the discount was not taken off','Take the discount away from the total price.')]});
  }},
];
export default define(6,PATTERNS);
