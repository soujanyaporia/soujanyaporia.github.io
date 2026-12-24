import {define,type Pattern} from './define';
import {table} from './figure';
import {fraction,gcd,lcm,mixed,NAMES,num,time} from '../core/kit';

/** P5 rate and time question types. */
const usd=(n:number)=>Number.isInteger(n)?`$${num(n)}`:`$${n.toFixed(2)}`;
const cents=(c:number)=>`$${(c/100).toFixed(2)}`;
const clock=(min:number)=>`${time(min)} ${min%1440<720?'a.m.':'p.m.'}`;
const hm=(min:number)=>{const h=Math.floor(min/60),r=min%60;return h&&r?`${h} h ${r} min`:h?`${h} h`:`${r} min`;};
/** A mixed number as [whole, top, bottom]. */
const mix=(w:number,a:number,b:number)=>`${w} ${a}/${b}`;

const PATTERNS:Pattern[]=[
 {id:'p5-production-rounded',family:'rate:F013',from:[95808,107490],title:'Production over weeks, rounded',objective:'Use a steady rate of production to find the weeks needed, or the boxes packed, and round as asked.',skillIds:['P5.S.RATE.02','P4.S.WN.02'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const [thing,verb]=m.r.pick([['dresses','sews'],['scarves','knits'],['cards','makes'],['bracelets','makes']]),k=m.r.int(2,5);
    const {d,dpw,q}=m.until(()=>({d:m.r.int(2,5),dpw:m.r.pick([5,6]),q:m.r.int(8,30)}),y=>y.d!==k&&(y.d*y.q)%y.dpw!==0&&y.d*y.q>y.dpw*3),n=k*q,days=d*q,weeks=Math.ceil(days/dpw);
    return m.ask({ask:`What is the least number of weeks ${A} needs to ${verb.replace(/s$/,'')} ${n} ${thing}?`,answer:weeks,unit:'weeks',
     context:[`${A} ${verb} ${k} ${thing} in ${d} days. ${A} works at the same rate on each working day.`,`${A} works ${dpw} days each week.`],
     clue:'Find the number of working days first. Then see how many weeks of working days that takes.',start:`${n} ${thing} is ${q} lots of ${k} ${thing}. Each lot takes ${d} days.`,
     steps:[['Find how many lots of '+k+' there are.',`${n} ÷ ${k} = ${q}`],['Find the days needed.',`${q} × ${d} = ${days}`],['Divide by the days worked each week.',`${days} ÷ ${dpw} = ${Math.floor(days/dpw)} remainder ${days%dpw}`],['Part of a week still needs a whole week.',`${Math.floor(days/dpw)} + 1 = ${weeks}`]],
     slips:[{value:Math.floor(days/dpw),slip:'the part week was dropped',say:`${days % dpw} days are still left. ${A} needs one more week for them.`},{value:Math.ceil(days/7),slip:'7 days were used for each week',say:`${A} works only ${dpw} days each week.`}]});
   }
   const [thing,box]=m.r.pick([['T-shirts','boxes'],['pencils','packs'],['bottles','crates'],['biscuits','tins']]);
   const x=m.until(()=>({P:m.r.int(12,80)*100,w:m.r.int(2,9),s:m.r.pick([10,20,25,50,100])}),y=>{const t=y.P/y.s*7*y.w,r=t%100;return r>=10&&r<=90&&Math.abs(r-50)>=8;}),s=x.s;
   const perDay=x.P/s,total=perDay*7*x.w,ans=Math.round(total/100)*100;
   return m.ask({ask:`At this rate, how many ${box} can the factory fill in ${x.w} weeks? Round off your answer to the nearest hundred.`,answer:ans,unit:box,
    context:[`A factory makes ${num(x.P)} ${thing} every day. The ${thing} are packed into ${box} of ${s} each.`],
    clue:`Find the number of days, then the number of ${box} filled in one day.`,start:`${x.w} weeks is ${x.w} × 7 days. In one day, ${num(x.P)} ${thing} fill ${num(x.P)} ÷ ${s} ${box}.`,
    steps:[[`Find the ${box} filled in one day.`,`${num(x.P)} ÷ ${s} = ${num(perDay)}`],['Find the number of days.',`${x.w} × 7 = ${7*x.w}`],[`Find the ${box} filled in ${x.w} weeks.`,`${num(perDay)} × ${7*x.w} = ${num(total)}`],['Round to the nearest hundred.',`${num(total)} is closest to ${num(ans)}`]],
    slips:[{value:total,slip:'the answer was not rounded',say:'Round to the nearest hundred as the question asks.'},{value:Math.round(perDay*5*x.w/100)*100,slip:'5 days were used for each week',say:'The factory works every day, so there are 7 days in each week.'}]});
  }},
 {id:'p5-batch-bonus-quantity',family:'rate:F006',from:[16668],title:'How many sold, from the money earned with a bonus',objective:'Use the money earned for one complete group, with its bonus, to work back to the number sold.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),[one,many]=m.r.pick([['chair','chairs'],['pen','pens'],['cake','cakes'],['ticket','tickets'],['plant','plants']]);
   const x=m.until(()=>({a:m.r.int(2,9),g:m.r.pick([10,12,15,20,25]),b:m.r.pick([5,8,10,12,15,20]),n:m.r.int(40,260)}),y=>y.n%y.g!==0&&y.n>=3*y.g);
   const full=Math.floor(x.n/x.g),rest=x.n%x.g,E=x.g*x.a+x.b,T=x.n*x.a+full*x.b;
   const context=[`${A} sold ${many} at a sale. ${A} earns ${usd(x.a)} for each ${one} sold.`,`For every complete group of ${x.g} ${many} sold, ${A} also earns a bonus of ${usd(x.b)}.`,`${A} earned ${usd(T)} altogether.`];
   if(m.variant(2)===0)return m.ask({ask:`How many ${many} did ${A} sell?`,answer:x.n,unit:many,context,
    clue:'One complete group earns the pay for its items and its bonus. Find how many complete groups were paid for first.',start:`One complete group of ${x.g} earns ${x.g} × ${usd(x.a)} and ${usd(x.b)} more.`,
    steps:[['Find the money for one complete group.',`${x.g} × ${usd(x.a)} + ${usd(x.b)} = ${usd(E)}`],['Find how many complete groups were paid for.',`${usd(T)} ÷ ${usd(E)} = ${full} remainder ${usd(T-full*E)}`],['The rest was earned from single items with no bonus.',`${usd(T-full*E)} ÷ ${usd(x.a)} = ${rest}`],['Add the items in the groups and the items left over.',`${full} × ${x.g} + ${rest} = ${x.n}`]],
    slips:[{value:Math.floor(T/x.a),slip:'the bonus was left out',say:'Some of the money was bonus. It did not pay for items.'},{value:full*x.g,slip:'the items left over were forgotten',say:`${usd(T-full*E)} was still left. It was earned by ${many} that did not make a complete group.`}]});
   return m.ask({ask:`How much of ${A}'s money was bonus?`,answer:full*x.b,unit:'dollars',context,
    clue:'Find how many complete groups were sold. Each one earned a bonus.',start:`One complete group of ${x.g} earns ${x.g} × ${usd(x.a)} and ${usd(x.b)} more.`,
    steps:[['Find the money for one complete group.',`${x.g} × ${usd(x.a)} + ${usd(x.b)} = ${usd(E)}`],['Find how many complete groups were paid for.',`${usd(T)} ÷ ${usd(E)} = ${full} remainder ${usd(T-full*E)}`],['Each complete group earned one bonus.',`${full} × ${usd(x.b)} = ${usd(full*x.b)}`]],
    slips:[{value:x.n,slip:'the number sold was given',say:'That is how many were sold. The question asks for the money from bonuses.'},{value:(full+1)*x.b,slip:'the money left over was counted as another group',say:`${usd(T-full*E)} is less than the money for one complete group, so it earned no bonus.`}]});
  }},
 {id:'p5-fraction-of-duration',family:'time:F007',from:[89301],title:'Write one length of time as a fraction of another',objective:'Change both lengths of time to the same unit, then write the first as a fraction of the second in simplest form.',skillIds:['P3.S.TIME.02','P3.S.FRAC.02'],
  make:m=>{
   const v=m.variant(3);let ask='',a=0,b=0,wrongText='';
   if(v===0){const h=m.r.int(2,5),mn=m.until(()=>m.r.int(2,h*12)*5,y=>y<60*h&&gcd(y,60*h)>1&&y!==60*h/2);a=mn;b=60*h;ask=`Express ${mn} minutes as a fraction of ${h} hours in its simplest form.`;wrongText=`${mn}/${h}`;}
   else if(v===1){const [h1,m1]=m.r.pick([[1,30],[2,15],[1,45],[2,30],[3,20],[1,20]]),u=m.until(()=>m.r.int(2,Math.floor((h1*60+m1)/5)-1)*5,y=>y<h1*60+m1);a=u;b=h1*60+m1;ask=`Express ${u} minutes as a fraction of ${h1} hour${h1>1?'s':''} ${m1} minutes in its simplest form.`;wrongText=`${u}/${h1*100+m1}`;}
   else if(m.r.int(0,1)===0){const mm=m.r.int(2,4),s=m.until(()=>m.r.int(2,mm*12)*5,y=>y<60*mm&&gcd(y,60*mm)>1&&y!==60*mm/2);a=s;b=60*mm;ask=`Express ${s} seconds as a fraction of ${mm} minutes in its simplest form.`;wrongText=`${s}/${mm}`;}
   else{const h=m.until(()=>m.r.int(2,20),y=>gcd(y,24)>1&&y!==12);a=h;b=24;ask=`Express ${h} hours as a fraction of 1 day in its simplest form.`;wrongText=`${h}/1`;}
   const small=ask.includes('seconds')?'seconds':ask.includes('hours as')?'hours':'minutes',big=ask.includes('seconds')?'minutes':ask.includes('hours as')?'days':'hours';
   const g=gcd(a,b);
   return m.ask({ask,answer:fraction(a,b),extra:{requireSimplified:true},
    clue:'A fraction compares two amounts in the same unit. Change the longer time to the unit of the shorter one.',start:ask.includes('seconds')?'1 minute has 60 seconds.':ask.includes('hours as')?'1 day has 24 hours.':'1 hour has 60 minutes.',
    steps:[[`Write both lengths of time in ${small}.`,`${a} ${small} and ${b} ${small}`],['Write the first as a fraction of the second.',`${a}/${b}`],['Divide the top and the bottom by their highest common factor.',`${a}/${b} = ${a/g}/${b/g}`]],
    slips:[{value:wrongText,slip:`the two times were not in the same unit`,say:`One time is in ${small} and the other in ${big}. Change them to the same unit first.`},{value:`${a}/${b}`,slip:'the fraction was not simplified',say:'Divide the top and the bottom by the same number to write it in its simplest form.'}]});
  }},
 {id:'p5-repeated-activity-time',family:'time:F003',from:[33754],title:'Total time of repeated trips or tasks',objective:'Find a length of time from clock times, then repeat it or add counted tasks to find the total or a finishing time.',skillIds:['P3.S.TIME.02','P5.S.RATE.02'],
  make:m=>{
   const A=m.r.pick(NAMES);
   if(m.variant(2)===0){
    const trip=m.r.int(14,50),s=m.r.int(6*60+20,7*60+30),days=m.r.pick([5,6,10]),e=s+trip,total=2*trip*days;
    return m.ask({ask:`How many minutes does ${A} spend walking to and from school in ${days} school days?`,answer:total,unit:'minutes',
     context:[`${A} leaves home at ${clock(s)} and walks to school. ${A} arrives at ${clock(e)}.`,`${A} takes the same time to walk home each day.`],
     clue:'Find the time for one walk. A day has a walk to school and a walk home.',start:`From ${clock(s)} to ${clock(e)} is one walk.`,
     steps:[['Find the time for one walk to school.',`${clock(s)} to ${clock(e)} = ${trip} minutes`],['A school day has two walks.',`${trip} × 2 = ${2*trip} minutes`],[`Find the time for ${days} school days.`,`${2*trip} × ${days} = ${total} minutes`]],
     slips:[{value:trip*days,slip:'the walk home was not counted',say:'Each day, the walk home takes the same time as the walk to school.'},{value:2*trip,slip:'only one day was counted',say:`The question asks about ${days} school days.`}]});
   }
   const theme=m.r.pick([['cleans','classrooms','corridors','a classroom','a corridor'],['bakes','trays of buns','trays of tarts','a tray of buns','a tray of tarts'],['marks','spelling tests','essays','a spelling test','an essay']]);
   const [verb,nA,nB,oneA,oneB]=theme,{a,b,x,y}=m.until(()=>({a:m.r.int(3,9),b:m.r.int(2,7),x:m.r.int(4,15),y:m.r.int(6,25)}),z=>{const t=z.a*z.x+z.b*z.y;return t>=60&&t<=300;}),total=a*x+b*y;
   const start=m.r.int(8*12,14*12+6)*5,end=start+total;
   const wrong=[start+a*x+y,start+x+b*y,start+(a+b)*Math.max(x,y),start+total+5,start+a*x+b*y+10].filter(t=>t!==end);
   const w=m.r.shuffle([...new Set(wrong)]).slice(0,3);
   return m.choose({ask:`At what time does ${A} finish?`,answer:clock(end),
    context:[`${A} ${verb} ${a} ${nA} and ${b} ${nB}, one after another. ${A} takes ${x} minutes for ${oneA} and ${y} minutes for ${oneB}.`,`${A} starts at ${clock(start)} and does not stop in between.`],
    clue:'Find the time for each kind of job, then the total time. Add the total to the starting time.',start:`${a} ${nA} take ${a} × ${x} minutes.`,
    steps:[[`Find the time for the ${nA}.`,`${a} × ${x} = ${a*x} minutes`],[`Find the time for the ${nB}.`,`${b} × ${y} = ${b*y} minutes`],['Add them.',`${a*x} + ${b*y} = ${total} minutes, or ${hm(total)}`],['Add the total time to the starting time.',`${clock(start)} + ${hm(total)} = ${clock(end)}`]],
    slips:[{value:clock(start+a*x+y),slip:`only one ${oneB} was counted`,say:`There are ${b} ${nB}, each taking ${y} minutes.`},{value:clock(start+x+b*y),slip:`only one ${oneA} was counted`,say:`There are ${a} ${nA}, each taking ${x} minutes.`}]},w.map(clock));
  }},
 {id:'p5-equal-allocation-rounded',family:'rate:F010',from:[],title:'Equal share for each group in each period, rounded',objective:'Share a total equally among groups and periods, then round the answer as asked.',skillIds:['P5.S.RATE.02','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const {g,T}=m.until(()=>({g:m.r.int(3,9),T:m.r.int(40,300)*100}),y=>{const q=y.T/(12*y.g),f=q-Math.floor(q);return f>0&&Math.abs(f-.5)>=.1;}),q=T/(12*g),ans=Math.round(q);
    const who=m.r.pick([['club','clubs'],['class','classes'],['team','teams']]);
    return m.ask({ask:`How much does each ${who[0]} get each month? Round off your answer to the nearest dollar.`,answer:ans,unit:'dollars',
     context:[`A school gives $${num(T)} for one year. The money is shared equally among ${g} ${who[1]}.`,`Each ${who[0]} gets the same amount in each of the 12 months.`],
     clue:'The total is shared among the groups and also among the months. Divide by both numbers.',start:`There are ${g} ${who[1]} and 12 months, so divide the total by ${g} × 12.`,
     steps:[['Find how many shares there are.',`${g} × 12 = ${12*g}`],['Divide the total by the shares.',`${num(T)} ÷ ${12*g} = ${Number(q.toFixed(3))}`],['Round to the nearest dollar.',`${Number(q.toFixed(3))} is closest to ${ans}`]],
     slips:[{value:Math.floor(q),slip:'the answer was rounded down',say:'Look at the digit after the decimal point to decide how to round.'},{value:Math.round(T/g),slip:'the answer was not divided by 12',say:'The question asks for each month, not the whole year.'}]});
   }
   const dp=v===1?0:1;
   const {g,p,T}=m.until(()=>({g:m.r.int(3,8),p:m.r.pick([5,6,7,10]),T:m.r.int(50,400)*(dp?10:5)}),y=>{const q=y.T/(y.g*y.p)*10**dp,f=q-Math.floor(q);return f>0&&Math.abs(f-.5)>=.1&&y.T/(y.g*y.p)>=3;}),q=T/(g*p),ans=Number(q.toFixed(dp));
   return m.ask({ask:`How many litres does each machine use in one day? Round off your answer to ${dp?'1 decimal place':'the nearest litre'}.`,answer:ans,unit:'ℓ',
    context:[`A factory uses ${num(T)} ℓ of water in ${p} days. It has ${g} identical machines.`,'Each machine uses the same amount of water each day.'],
    clue:'The water is shared among the machines and among the days. Divide by both numbers.',start:`There are ${g} machines and ${p} days, so divide ${num(T)} by ${g} × ${p}.`,
    steps:[['Find how many shares there are.',`${g} × ${p} = ${g*p}`],['Divide the total by the shares.',`${num(T)} ÷ ${g*p} = ${Number(q.toFixed(4))}`],[`Round to ${dp?'1 decimal place':'the nearest litre'}.`,`${Number(q.toFixed(4))} is closest to ${ans}`]],
    slips:[{value:Number((T/g).toFixed(dp)),slip:'the days were not used',say:'The question asks about one day. Divide by the days as well as the machines.'},{value:dp?Math.floor(q*10)/10:Math.floor(q),slip:'the answer was rounded down',say:'Look at the next digit to decide how to round.'}]});
  }},
 {id:'p5-shipment-tariff',family:'rate:F009',from:[45410],title:'Postage from a table of masses and countries',objective:'Pick the correct charge for each parcel from its mass and where it is going, then add them.',skillIds:['P5.S.RATE.02','P3.S.MEASURE.03'],
  make:m=>{
   const [A,B]=m.r.shuffle(NAMES).slice(0,2),places=m.r.shuffle(['Malaysia','Indonesia','Thailand','Japan','Australia']).slice(0,3);
   const base=m.r.int(3,5)*100+m.r.pick([0,20,50,80]),step=m.r.pick([60,80,100,120]),bandUp=m.r.pick([150,200,250,300]),col=m.r.pick([50,70,90,120]);
   const price=(b:number,c:number)=>base+b*step+c*col+(b>1?bandUp*(b-1):0);
   const bands=['500 g or less','More than 500 g, up to 1 kg','More than 1 kg, up to 2 kg'];
   const rows=bands.map((lab,b)=>[lab,...places.map((_,c)=>cents(price(b,c)))]);
   const mass=(b:number):[string,number]=>{if(b===0){const g=m.r.int(5,48)*10;return [`${g} g`,g];}if(b===1){const g=m.r.int(52,98)*10;return [`${g} g`,g];}const g=m.r.int(11,19)*100;return [`${(g/1000).toFixed(1)} kg`,g];};
   const [b1,b2]=m.until(()=>[m.r.int(0,2),m.r.int(0,2)],y=>y[0]!==y[1]),c1=m.r.int(0,2),c2=m.until(()=>m.r.int(0,2),c=>c!==c1),[t1]=mass(b1),[t2]=mass(b2);
   const total=price(b1,c1)+price(b2,c2);
   return m.ask({ask:`How much did they pay for the postage altogether?`,answer:total/100,unit:'dollars',
    context:[`${A} posted a parcel of ${t1} to ${places[c1]}.`,`${B} posted a parcel of ${t2} to ${places[c2]}.`],
    picture:table('Postage for one parcel',['Mass of parcel',...places],rows),
    clue:'For each parcel, find the row for its mass and the column for its place. Then add the two charges.',start:`Find which row holds ${t1} and which column is ${places[c1]}.`,
    steps:[[`Read the charge for ${A}'s parcel (${t1}, ${places[c1]}).`,`${cents(price(b1,c1))}`],[`Read the charge for ${B}'s parcel (${t2}, ${places[c2]}).`,`${cents(price(b2,c2))}`],['Add the two charges.',`${cents(price(b1,c1))} + ${cents(price(b2,c2))} = ${cents(total)}`]],
    slips:[{value:(price(Math.min(b1+1,2),c1)+price(b2,c2))/100,slip:'the wrong mass row was used for the first parcel',say:'Check which mass band the first parcel is in. The bands give the heaviest mass of each row.'},{value:(price(b1,c1)+price(b2,c1))/100,slip:'the same place was used for both parcels',say:'The two parcels went to different places.'}]});
  }},
 {id:'p5-two-threshold-points',family:'rate:F012',from:[89322],title:'Points for every full amount spent, with a bigger bonus',objective:'Count the complete amounts spent for two reward schemes and add the rewards.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const A=m.r.pick(NAMES),t1=m.r.pick([20,25,30,40,50]),p1=m.r.pick([10,20,30,40,50]),t2=m.r.pick([100,120,150,200]),p2=m.r.pick([40,50,60,100]);
   const two=m.variant(2)===1;
   const draw=()=>two?(()=>{return [m.r.int(t2,t2*3),m.r.int(t2,t2*3)];})():[m.r.int(t2*2,t2*9)+m.r.int(1,t1-1)];
   const spends=m.until(draw,s=>{const S=s.reduce((a,b)=>a+b,0);const tot=Math.floor(S/t1)*p1+Math.floor(S/t2)*p2;return S%t1!==0&&S%t2!==0&&S>=2*t2&&S<=2500&&tot!==S&&!s.includes(tot)&&![t1,p1,t2,p2].includes(tot);}),S=spends.reduce((a,b)=>a+b,0);
   const f1=Math.floor(S/t1),f2=Math.floor(S/t2),total=f1*p1+f2*p2;
   return m.ask({ask:`How many points did ${A} earn altogether?`,answer:total,unit:'points',
    context:[`A shopping centre gives ${p1} points for every complete $${t1} spent. It gives ${p2} bonus points for every complete $${t2} spent.`,two?`${A} spent $${num(spends[0])} on Saturday and $${num(spends[1])} on Sunday. Points are worked out on the total spent.`:`${A} spent $${num(S)} at the centre.`],
    clue:'Work out the two kinds of points one at a time. Only complete amounts count.',start:`Find how many complete $${t1} and how many complete $${t2} there are in $${num(S)}.`,
    steps:[...(two?[['Find the total spent.',`${num(spends[0])} + ${num(spends[1])} = ${num(S)}`] as [string,string]]:[]),['Count the complete amounts for the first kind of points.',`${num(S)} ÷ ${t1} = ${f1} remainder ${S-f1*t1}`],['Find those points.',`${f1} × ${p1} = ${f1*p1}`],['Count the complete amounts for the bonus points.',`${num(S)} ÷ ${t2} = ${f2} remainder ${S-f2*t2}`],['Find the bonus points.',`${f2} × ${p2} = ${f2*p2}`],['Add them.',`${f1*p1} + ${f2*p2} = ${total}`]],
    slips:[{value:f1*p1,slip:'the bonus points were forgotten',say:'There are bonus points too. Add them.'},{value:Math.ceil(S/t1)*p1+Math.ceil(S/t2)*p2,slip:'part amounts were counted as complete',say:'Only complete amounts earn points. Leave out the part that is left over.'}]});
  }},
 {id:'p5-time-saved-mixed',family:'time:F010',from:[109955],title:'How much longer or shorter, with mixed-number times',objective:'Subtract one mixed-number length of time from another using a common denominator.',skillIds:['P5.S.FRAC.04','P3.S.TIME.02'],
  make:m=>{
   const A=m.r.pick(NAMES),D=27720,dens=[2,3,4,5,6,8,10,12];
   const x=m.until(()=>{const d1=m.r.pick(dens),d2=m.r.pick(dens),w1=m.r.int(2,4),w2=m.r.int(1,3),a1=m.r.int(1,d1-1),a2=m.r.int(1,d2-1);return {d1,d2,w1,w2,a1,a2,big:w1*D+a1*D/d1,small:w2*D+a2*D/d2};},y=>y.d1!==y.d2&&gcd(y.a1,y.d1)===1&&gcd(y.a2,y.d2)===1&&y.big-y.small>=D/6&&(y.big-y.small)%D!==0);
   const {a1,a2,big,small}=x;
   const diff=big-small,g=gcd(diff,D),n=diff/g,d=D/g,ans=mixed(n,d),isMix=ans.includes(' ');
   const longer=m.variant(2)===1;
   const [bw,ba,bd]=[x.w1,a1,x.d1],[sw,sa,sd]=[x.w2,a2,x.d2];
   const context=longer?[`${A} planned to finish a project in ${mix(sw,sa,sd)} hours.`,`It took ${mix(bw,ba,bd)} hours.`]:[`${A} was given ${mix(bw,ba,bd)} hours to finish a test.`,`${A} finished in ${mix(sw,sa,sd)} hours.`];
   const lcmD=lcm(bd,sd),bn=ba*lcmD/bd,sn=sa*lcmD/sd;
   return m.ask({ask:longer?`How much longer did the project take than ${A} planned? Give your answer in hours.`:`How much time did ${A} save? Give your answer in hours.`,answer:ans,unit:'hours',context,
    extra:isMix?{requireMixed:true}:{requireSimplified:true},
    clue:'Subtract the whole numbers and the fractions. Give both fractions the same denominator first.',start:`The denominators are ${bd} and ${sd}. A common denominator is ${lcmD}.`,
    steps:[['Write the fractions with a common denominator.',`${mix(bw,ba,bd)} = ${mix(bw,bn,lcmD)} and ${mix(sw,sa,sd)} = ${mix(sw,sn,lcmD)}`],['Change both times to improper fractions.',`${bw*lcmD+bn}/${lcmD} and ${sw*lcmD+sn}/${lcmD}`],['Subtract the shorter time from the longer.',`${bw*lcmD+bn}/${lcmD} − ${sw*lcmD+sn}/${lcmD} = ${(bw*lcmD+bn)-(sw*lcmD+sn)}/${lcmD}`],['Simplify, and write as a mixed number if needed.',`${(bw*lcmD+bn)-(sw*lcmD+sn)}/${lcmD} = ${ans}`]],
    slips:[{value:mixed(Math.abs(bw-sw)*lcmD+Math.abs(bn-sn),lcmD),slip:'the smaller fraction was taken from the larger, whatever the order',say:'Subtract the fractions in the right order. You may need to borrow 1 from the whole number.'}]});
  }},
 {id:'p5-rounded-block-end-time',family:'time:F004',from:[317],title:'Find a possible finishing time from the charge paid',objective:'Use a charge made of a first period and further started periods to find which finishing time could have been paid for.',skillIds:['P3.S.TIME.02','P5.S.RATE.02'],
  make:m=>{
   const A=m.r.pick(NAMES),thing=m.r.pick(['bicycle','scooter','kayak','paddle boat']),f=m.r.pick([1,2]),blk=m.r.pick([15,20,30]),a=m.r.int(3,8)*100+m.r.pick([0,50]),b=m.r.int(1,3)*100+m.r.pick([0,50]);
   const k=m.r.int(2,5),P=a+k*b,lo=f*60+(k-1)*blk,hi=f*60+k*blk,start=m.r.int(9*60,13*60+30),start5=start-start%5;
   const dur=lo+5*m.r.int(1,Math.floor((hi-lo)/5)),cands=[lo,hi+10,hi+blk+5,lo-blk+5,hi+2*blk],wrongs=m.r.shuffle([...new Set(cands)].filter(d=>d!==dur&&!(d>lo&&d<=hi))).slice(0,3);
   const label=(d:number)=>clock(start5+d);
   return m.choose({ask:`At what time could ${A} have returned the ${thing}?`,answer:label(dur),
    context:[`${A} borrowed a ${thing} at ${clock(start5)}.`,`${A} paid ${cents(P)} when ${A} returned it.`],
    picture:table(`${thing[0].toUpperCase()+thing.slice(1)} rental charges`,['Time','Charge'],[[f===1?'First hour':`First ${f} hours`,cents(a)],[`Every additional ${blk} min or part of it`,cents(b)]]),
    clue:'Take away the first charge. The money left shows how many extra periods were started.',start:`${cents(P)} − ${cents(a)} = ${cents(P-a)}, paid in extra periods of ${cents(b)}.`,
    steps:[['Find the money paid for extra periods.',`${cents(P)} − ${cents(a)} = ${cents(P-a)}`],['Find the number of extra periods.',`${cents(P-a)} ÷ ${cents(b)} = ${k}`],[`${k} extra period${k>1?'s were':' was'} started, so the time is more than ${k-1} extra period${k>2?'s':''} but not more than ${k}.`,`${hm(lo)} to ${hm(hi)}`],['Add the possible times to the starting time. Choose the finishing time in that range.',`${clock(start5+lo)} to ${clock(start5+hi)}, so ${label(dur)}`]],
    slips:[{value:label(lo),slip:`exactly ${hm(lo)} was used`,say:`After exactly ${hm(lo)}, the charge is for ${k-1} extra period${k>2?'s':''} only. It must be a little longer.`},{value:label(hi+10),slip:`the time was longer than the periods paid for`,say:`That would start another extra period and cost more.`}]},wrongs.map(label));
  }},
 {id:'p5-queue-people-ahead',family:'time:F006',from:[70656],title:'How many people were ahead in a service queue',objective:'Use the time taken to serve each person to find how many people were served before the last one.',skillIds:['P3.S.TIME.01','P5.S.RATE.02'],
  make:m=>{
   const A=m.r.pick(NAMES),v=m.variant(2),shop=m.r.pick([['drinks stall','pupil','pupils'],['ice-cream van','child','children'],['ticket booth','visitor','visitors']]);
   if(v===0){
    const s=m.r.pick([5,6,8,10,12,15]),mins=m.until(()=>m.r.int(1,4),mm=>(60*mm)/s>=5&&(60*mm)%s===0),total=60*mins/s,ahead=total-1;
    return m.ask({ask:`How many ${shop[2]} were in front of ${A} when ${A} joined the queue?`,answer:ahead,unit:shop[2],
     context:[`${/^[aeiou]/.test(shop[0])?'An':'A'} ${shop[0]} takes ${s} seconds to serve each ${shop[1]}, one after another.`,`${A} joined the end of the queue. ${mins} minute${mins>1?'s':''} later, ${A} had been served and left.`],
     clue:'Find how many people were served in that time. One of them was the last person in the queue.',start:`${mins} minute${mins>1?'s':''} is ${60*mins} seconds.`,
     steps:[['Change the time to seconds.',`${mins} × 60 = ${60*mins} seconds`],['Find how many people were served.',`${60*mins} ÷ ${s} = ${total}`],[`The last one served was ${A}. Take ${A} away.`,`${total} − 1 = ${ahead}`]],
     slips:[{value:total,slip:`${A} was counted as well`,say:`${A} was one of the ${total} people served. Only count those in front of ${A}.`},{value:60*mins-1,slip:'the time was not divided by the time for each person',say:`Find how many people were served: divide the time by ${s} seconds.`}]});
   }
      const mm=m.until(()=>({s:m.r.pick([2,3,4,5,6]),h:m.r.int(0,2),e:m.r.pick([0,10,15,20,30,40,45])}),y=>{const tot=y.h*60+y.e;return tot>=30&&tot%y.s===0&&tot/y.s>=6;});
   const tot=mm.h*60+mm.e,served=tot/mm.s,ahead=served-1,span=mm.h?`${mm.h} hour${mm.h>1?'s':''}${mm.e?` ${mm.e} minutes`:''}`:`${mm.e} minutes`;
   return m.ask({ask:`How many ${shop[2]} were in front of ${A} when ${A} joined the queue?`,answer:ahead,unit:shop[2],
    context:[`${/^[aeiou]/.test(shop[0])?'An':'A'} ${shop[0]} takes ${mm.s} minutes to serve each ${shop[1]}, one after another.`,`${A} joined the end of the queue. ${span} later, ${A} had been served and left.`],
    clue:'Find how many people were served in that time. One of them was the last person in the queue.',start:`${span} is ${tot} minutes.`,
    steps:[['Change the time to minutes.',`${span} = ${tot} minutes`],['Find how many people were served.',`${tot} ÷ ${mm.s} = ${served}`],[`The last one served was ${A}. Take ${A} away.`,`${served} − 1 = ${ahead}`]],
    slips:[{value:served,slip:`${A} was counted as well`,say:`${A} was one of the ${served} people served. Only count those in front of ${A}.`},{value:tot-1,slip:'the time was not divided by the time for each person',say:`Find how many people were served: divide the time by ${mm.s} minutes.`}]});
  }},
 {id:'p5-lights-together-nth',family:'time:F005',from:[11741],title:'When two repeating events happen together again',objective:'Use the least common multiple of two repeating times to find when both happen together for a stated time.',skillIds:['P4.S.FACT.03','P3.S.TIME.02'],
  make:m=>{
   const {a,b,n}=m.until(()=>{const [a,b]=m.r.pick([[6,8],[4,6],[6,10],[8,12],[9,12],[10,15],[12,18],[15,20],[4,10],[6,9]]);return {a,b,n:m.r.int(3,8)};},y=>y.n*lcm(y.a,y.b)<=300),L=lcm(a,b),what=m.r.pick([['green light','blue light','blink','blinks'],['red lamp','yellow lamp','flash','flashes'],['school bell','hall bell','ring','rings']]);
   const A=m.r.pick(NAMES),ords=['','1st','2nd','3rd','4th','5th','6th','7th','8th'];
   const context=[`The ${what[0]} ${what[3]} every ${a} minutes. The ${what[1]} ${what[3]} every ${b} minutes.`];
   if(m.variant(2)===0)return m.ask({ask:`After how many minutes do they ${what[2]} together for the ${ords[n]} time?`,answer:n*L,unit:'minutes',context:[...context,`${A} switched both on at the same time.`],
    clue:'They ' +what[2]+' together at the common multiples of the two times. Find the smallest common multiple first.',start:`List multiples of ${a} and of ${b} until you find the same number.`,
    steps:[[`Find the least common multiple of ${a} and ${b}.`,`LCM = ${L}`],['They '+what[2]+' together every '+L+' minutes. Find the '+ords[n]+' time.',`${n} × ${L} = ${n*L} minutes`]],
    slips:[{value:(n-1)*L,slip:'the first time was not counted as a time together',say:`They first ${what[2]} together after ${L} minutes. That is the 1st time.`},{value:L,slip:'only the 1st time together was found',say:`That is the 1st time. The question asks for the ${ords[n]} time.`}]});
   const start=m.r.int(15,18)*60+m.r.pick([0,10,20,30,40,50]),end=start+n*L,wrong=[start+(n-1)*L,start+n*L+L,start+n*a,start+L].filter(t=>t!==end);
   return m.choose({ask:`At what time do they ${what[2]} together for the ${ords[n]} time?`,answer:clock(end),context:[...context,`${A} switched both on at ${clock(start)}.`],
    clue:'Find how often they '+what[2]+' together. Then count that many times from the start.',start:`List multiples of ${a} and of ${b} until you find the same number.`,
    steps:[[`Find the least common multiple of ${a} and ${b}.`,`LCM = ${L}`],['Find the time until the '+ords[n]+' time together.',`${n} × ${L} = ${n*L} minutes, or ${hm(n*L)}`],['Add it to the starting time.',`${clock(start)} + ${hm(n*L)} = ${clock(end)}`]],
    slips:[{value:clock(start+(n-1)*L),slip:'the first time was not counted as a time together',say:`They first ${what[2]} together after ${L} minutes. That is the 1st time.`}]},m.r.shuffle([...new Set(wrong)]).slice(0,3).map(clock));
  }},
 {id:'p5-minute-hand-turn',family:'time:F008',from:[105309],title:'Degrees turned by the minute hand',objective:'Find the minutes that passed and use 6 degrees for each minute to find the turn of the minute hand.',skillIds:['P3.S.TIME.02','P4.S.ANGLE.01'],
  make:m=>{
   const A=m.r.pick(NAMES),act=m.r.pick([['playing netball','playing'],['reading','reading'],['swimming','swimming'],['drawing','drawing']]),v=m.variant(3);
   const start=m.r.int(9*60,16*60),s5=start-start%5;
   if(v===0){const d=m.until(()=>m.r.int(2,11)*5,z=>z!==10),e=s5+d;
    return m.ask({ask:`Through how many degrees did the minute hand turn from the start to the end?`,answer:d*6,unit:'°',context:[`${A} started ${act[0]} at ${clock(s5)} and stopped at ${clock(e)}.`],
     clue:'The minute hand turns 360° in 60 minutes. Find how many degrees it turns in 1 minute.',start:`360° ÷ 60 = 6° in each minute. Find the minutes from ${clock(s5)} to ${clock(e)}.`,
     steps:[['Find the minutes that passed.',`${clock(s5)} to ${clock(e)} = ${d} minutes`],['The minute hand turns 6° each minute.',`${d} × 6 = ${d*6}°`]],
     slips:[{value:d,slip:'the number of minutes was given',say:'That is the minutes. The hand turns 6° in each minute.'},{value:d*30,slip:'30° for each minute was used',say:'30° is the turn between two numbers on the clock, which is 5 minutes. In 1 minute the minute hand turns 6°.'}]});}
   if(v===1){const d=m.r.pick([65,70,75,80,85,90,95,100,105,110,115,125,130,135,140]),e=s5+d;
    return m.ask({ask:`Through how many degrees did the minute hand turn from the start to the end?`,answer:d*6,unit:'°',context:[`${A} started ${act[0]} at ${clock(s5)} and stopped at ${clock(e)}.`],
     clue:'The minute hand turns 6° in 1 minute. It keeps going round, so more than one full turn is possible.',start:`Find the minutes from ${clock(s5)} to ${clock(e)}.`,
     steps:[['Find the minutes that passed.',`${clock(s5)} to ${clock(e)} = ${d} minutes`],['The minute hand turns 6° each minute.',`${d} × 6 = ${d*6}°`]],
     slips:[{value:(d%60)*6,slip:'the full turn was not counted',say:'The minute hand went past 12 and kept going. A full turn is 360°.'},{value:d,slip:'the number of minutes was given',say:'That is the minutes. The hand turns 6° in each minute.'}]});}
   const d=m.r.pick([30,40,45,50,55,60,70,75]),e=s5+d;
   return m.choose({ask:`At what time did ${A} stop?`,answer:clock(e),context:[`${A} started ${act[0]} at ${clock(s5)}.`,`The minute hand turned through ${d*6}° from the start to the end.`],
    clue:'The minute hand turns 6° in 1 minute. Find the minutes, then add them to the start.',start:`${d*6}° ÷ 6° = ${d} minutes.`,
    steps:[['Find the minutes that passed.',`${d*6} ÷ 6 = ${d} minutes`],['Add them to the starting time.',`${clock(s5)} + ${hm(d)} = ${clock(e)}`]],
    slips:[{value:clock(s5+d*6),slip:'the degrees were used as minutes',say:'The minute hand turns 6° in each minute, so divide the degrees by 6.'}]},[...new Set([s5+d*6,s5+d+10,s5+d-10,s5+d+5].filter(t=>t!==e))].slice(0,3).map(clock));
  }},
];
export default define(5,PATTERNS);
