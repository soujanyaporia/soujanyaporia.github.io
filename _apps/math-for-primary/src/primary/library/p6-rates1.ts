import {define,type Maker,type Pattern} from './define';
import {figure,table,type FigureItem,type Pt} from './figure';
import {NAMES,count,fraction,gcd,lcm,money,num,time,two} from '../core/kit';

/** Rates and time: clocks, flow graphs, joint work, charges and catching up. */
const t12=(t:number)=>`${time(t)} ${((t%1440)+1440)%1440<720?'a.m.':'p.m.'}`;
const t24=(t:number)=>time(((t%1440)+1440)%1440,true);
const span=(t:number)=>t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${t/60} h`;
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const chart=(labels:(string|number)[],values:number[],scale:number)=>({type:'bars' as const,line:true,labels:labels.map(String),values,scale});
/** Pairs of whole times whose shared time is also a whole number. */
const TOGETHER:[number,number][]=[[3,6],[4,12],[6,12],[10,15],[20,30],[30,60],[12,24],[15,30],[24,40],[18,36],[14,35],[21,28],[36,45],[40,60]];
const lowest=(m:Maker,dens:number[])=>{const d=m.r.pick(dens);let n=m.r.int(1,d-1);while(gcd(n,d)>1)n=m.r.int(1,d-1);return [n,d] as const;};

const PATTERNS:Pattern[]=[
 {id:'p6-time-back-past-midnight',family:'time:F000',from:[28732],title:'Count across midnight or back from a clock',objective:'Find an earlier or later time, changing the day when the time passes midnight.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES),d=m.r.int(2,9)*60+m.r.int(1,11)*5;
   if(v===0){const gap=m.r.int(1,4)*60+m.r.int(1,11)*5,now=m.r.int(12*12+1,18*12-1)*5,then=now-gap;
    return m.choose({ask:`At what time did ${name} leave home?`,answer:t12(then),context:[`The clock shows the time now. It is afternoon.`,`${name} left home ${span(gap)} ago.`],picture:{type:'clock',minutes:now%720},
     clue:'Read the clock first. Then count back.',start:'Look at the short hand for the hour and the long hand for the minutes.',
     steps:[['Read the time on the clock.',t12(now)],['Count back the hours.',`${t12(now)} → ${t12(now-Math.floor(gap/60)*60)}`],['Count back the minutes.',`${t12(now-Math.floor(gap/60)*60)} → ${t12(then)}`]],
     slips:[{value:t12(now+gap),slip:'the time was counted forwards',say:'“Ago” means earlier. Count back from the clock time.'},{value:t12(then+720),slip:'a.m. and p.m. were mixed up',say:'Check whether your time is before noon or after noon.'}]},[t12(now+gap),t12(then+720),t12(then+60),t12(then-60)]);}
   const day=m.r.int(0,6),today=DAYS[day],before=DAYS[(day+6)%7],after=DAYS[(day+1)%7];
   const trip=m.r.pick([['A ship','left the port','reached the island'],['A train','left the first station','reached the last station'],['A lorry','left the warehouse','reached the shop'],['A coach','left the city','reached the resort']]);
   const at=(t:number,w:string)=>`${t24(t)} on ${w}`;
   if(v===1){const end=m.r.int(6,Math.floor((d-5)/5))*5,begin=1440+end-d;
    return m.choose({ask:`When did the journey start? Give the time using the 24-hour clock and the day.`,answer:at(begin,before),context:[`${trip[0]} ${trip[2]} at ${at(end,today)}.`,`The journey took ${span(d)}.`],
     clue:'Count back to midnight first. Then count back the rest.',start:`From midnight to ${t24(end)} is ${span(end)}. The rest of the journey was on the day before.`,
     steps:[['Count back to midnight.',`${span(end)} of the journey was on ${today}`],['Find the part of the journey before midnight.',`${span(d)} − ${span(end)} = ${span(d-end)}`],['Count this back from midnight.',`24:00 − ${span(d-end)} = ${at(begin,before)}`]],
     slips:[{value:at(begin,today),slip:'the day was not changed',say:'The journey passed midnight. It started on the day before.'},{value:at(end+d,today),slip:'the time was added',say:'The start comes before the arrival, so count back.'}]},[at(begin,today),at(end+d,today),at(begin+60,before),at(begin-60,before)]);}
   const left=1440-m.r.int(6,Math.floor((d-5)/5))*5,first=1440-left,end=d-first;
   return m.choose({ask:`When did the journey end? Give the time using the 24-hour clock and the day.`,answer:at(end,after),context:[`${trip[0]} ${trip[1]} at ${at(left,today)}.`,`The journey took ${span(d)}.`],
    clue:'Count on to midnight first. Then count on the rest.',start:`Find the time from ${t24(left)} to midnight.`,
    steps:[['Count on to midnight.',`${t24(left)} to 24:00 is ${span(first)}`],['Find the part of the journey after midnight.',`${span(d)} − ${span(first)} = ${span(end)}`],['Count this on from midnight.',`00:00 + ${span(end)} = ${at(end,after)}`]],
    slips:[{value:at(end,today),slip:'the day was not changed',say:'The journey passed midnight. It ended on the next day.'},{value:at(left-d,today),slip:'the time was taken away',say:'The end comes after the start, so count on.'}]},[at(end,today),at(left-d,today),at(end+60,after),at(end-60,after)]);
  }},
 {id:'p6-flow-graph',family:'rate:F001',from:[3370,26526],title:'Water flow shown on a line graph',objective:'Read a line graph of water in a tank and work out how fast the water flows.',skillIds:['P5.S.RATE.02','P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(4),x='The numbers along the bottom of the graph are minutes.';
   if(v===0){const r1=5*m.r.int(1,2),r2=5*m.r.int(1,2),times=[0,2,4,6,8],vals=times.map(t=>t<=4?r1*t:4*r1+(r1+r2)*(t-4));
    return m.ask({ask:'How many litres of water flowed from Tap B in one minute?',answer:r2,unit:'ℓ',context:['Tap A was turned on to fill an empty tank. After 4 minutes, Tap B was turned on too. Both taps ran at steady rates.',x],picture:chart(times,vals,10),
     clue:'Before the 4th minute only Tap A was on. After it, both taps were on.',start:'Find how much water came in each minute before the 4th minute, and after it.',
     steps:[['Find the rate of Tap A.',`${vals[2]} ÷ 4 = ${r1} ℓ per minute`],['Find the rate of both taps.',`(${vals[4]} − ${vals[2]}) ÷ 4 = ${r1+r2} ℓ per minute`],['Take away the rate of Tap A.',`${r1+r2} − ${r1} = ${r2} ℓ`]],
     slips:[{value:r1+r2,slip:'the rate of both taps was given',say:'That is both taps together. Take away Tap A.'},{value:vals[4]/8,slip:'the whole graph was averaged',say:'The graph has two parts. Work them out one at a time.'}]});}
   if(v===1){const [cap,t,r]=m.until(()=>[m.r.pick([100,120,150,160,200,240]),m.r.pick([4,6,8]),m.r.pick([10,20])] as const,([c,t,r])=>8*r<c&&r*t<c),times=[0,2,4,6,8],vals=times.map(z=>r*z);
    return m.ask({ask:`What fraction of the tank was filled ${t} minutes after the tap was turned on? Give the simplest form.`,answer:fraction(r*t,cap),extra:{requireSimplified:true},context:[`The graph shows the litres of water in a tank after a tap was turned on. The tank can hold ${cap} ℓ.`,x],picture:chart(times,vals,20),
     clue:'A fraction of the tank compares the water in it with all it can hold.',start:`Read the graph at ${t} minutes.`,
     steps:[[`Read the water at ${t} minutes.`,`${r*t} ℓ`],['Write it as a fraction of the full tank and simplify.',`${r*t}/${cap} = ${fraction(r*t,cap)}`]],
     slips:[{value:fraction(r*t,8*r),slip:'the top of the graph was used as the full tank',say:`The full tank holds ${cap} ℓ, not the highest reading on the graph.`},{value:fraction(cap-r*t,cap),slip:'the empty part was given',say:'That is the fraction still empty.'}]});}
   if(v===2){const r=m.r.pick([5,10]),T=m.r.pick([10,12,14]),times=[0,2,4,6],vals=times.map(z=>r*(T-z));
    return m.ask({ask:'At this rate, how many minutes after the tap was opened will the tank be empty?',answer:T,unit:'min',context:['A full tank is being drained through a tap at a steady rate. The graph shows the litres of water left.',x],picture:chart(times,vals,2*r),
     clue:'Find how much water flows out each minute.',start:`The water goes from ${vals[0]} ℓ to ${vals[3]} ℓ in 6 minutes.`,
     steps:[['Find the water drained in 6 minutes.',`${vals[0]} − ${vals[3]} = ${6*r} ℓ`],['Find the water drained in one minute.',`${6*r} ÷ 6 = ${r} ℓ`],['Divide the full amount by this rate.',`${vals[0]} ÷ ${r} = ${T} minutes`]],
     slips:[{value:T-6,slip:'only the time after the graph ends was found',say:'Count the time from when the tap was opened.'},{value:vals[3]/r+2,slip:'the graph was read at the wrong time',say:'Start from the full amount at 0 minutes.'}]});}
   const [a0,da,b0,db]=m.until(()=>[10*m.r.int(6,9),10*m.r.pick([1,2]),10*m.r.int(4,9),10*m.r.pick([1,2])] as const,([a0,da,b0,db])=>da!==db&&a0!==b0&&a0-3*da>=0&&b0-3*db>=0&&Math.abs(a0-3*da-(b0-3*db))>=20);
   const px=(t:number,q:number):Pt=>[t*10,q/10*7],top=Math.max(a0,b0),items:FigureItem[]=[];
   for(let q=0;q<=top;q+=10)items.push({k:'line',p:[px(0,q),px(6,q)],thin:true},{k:'text',at:px(0,q),t:String(q),dx:-16});
   for(let t=0;t<=6;t+=2)items.push({k:'line',p:[px(t,0),px(t,top)],thin:true},{k:'text',at:px(t,0),t:String(t),dy:-22});
   const va=[0,1,2,3].map(i=>a0-da*i),vb=[0,1,2,3].map(i=>b0-db*i);
   items.push({k:'line',p:va.map((q,i)=>px(2*i,q))},{k:'line',p:vb.map((q,i)=>px(2*i,q)),dash:true},...va.map((q,i)=>({k:'dot' as const,at:px(2*i,q)})),...vb.map((q,i)=>({k:'dot' as const,at:px(2*i,q)})),
    {k:'text',at:px(6,va[3]),t:'A',dx:18},{k:'text',at:px(6,vb[3]),t:'B',dx:18},{k:'text',at:px(0,top),t:'Litres',dy:26},{k:'text',at:px(3,0),t:'Minutes',dy:-46});
   const slowA=da<db,s=slowA?'A':'B',f=slowA?'B':'A',drop=2*Math.min(da,db),other=2*Math.max(da,db),o=(tank:string,q:number)=>`Tank ${tank}, ${q} ℓ`;
   return m.choose({ask:'Which tank drained more slowly? How much water drained out of that tank from the 2nd minute to the 6th minute?',answer:o(s,drop),context:['Two tanks were drained at steady rates. The graph shows the water left in Tank A (solid line) and Tank B (dashed line).'],
    picture:figure(`A line graph of litres against minutes at 0, 2, 4 and 6 minutes. Tank A, solid line: ${va.join(', ')} litres. Tank B, dashed line: ${vb.join(', ')} litres.`,items),
    clue:'A line that goes down less steeply shows slower draining.',start:'Compare how far each line drops in 2 minutes.',
    steps:[['Compare the drops in 2 minutes.',`Tank A: ${da} ℓ. Tank B: ${db} ℓ. Tank ${s} drains more slowly.`],[`Read Tank ${s} at the 2nd and 6th minutes.`,`${slowA?va[1]:vb[1]} ℓ and ${slowA?va[3]:vb[3]} ℓ`],['Subtract to get the answer.',`${slowA?va[1]:vb[1]} − ${slowA?va[3]:vb[3]} = ${drop} ℓ, so ${o(s,drop)}`]],
    slips:[{value:o(f,other),slip:'the faster tank was chosen',say:'The slower tank loses less water in the same time.'}]},[o(f,other),o(s,3*drop/2),o(f,drop),o(f,3*other/2)]);
  }},
 {id:'p6-joint-work',family:'rate:F007',from:[34757],title:'Working together on one job',objective:'Use the part of a job done each minute to find how long it takes when working together.',skillIds:['P5.S.RATE.02','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const [a,b]=m.r.pick(TOGETHER.filter(p=>p[0]>=10)),[A,B]=two(m.r),units=lcm(a,b),ra=units/a,rb=units/b,t=units/(ra+rb);
    const [job,verb]=m.r.pick([['paint a fence','paint it'],['clean a hall','clean it'],['pack a box of gifts','pack it'],['wash a school bus','wash it']]);
    return m.ask({ask:`They ${verb} together. How many minutes do they take?`,answer:t,unit:'min',context:[`${A} takes ${a} minutes to ${job} alone. ${B} takes ${b} minutes to do the same job alone.`,'Each of them works at a steady rate.'],
     clue:'Cut the job into equal units that suit both times.',start:`Let the whole job be ${units} units.`,
     steps:[[`Let the job be ${units} units. Find what ${A} does in one minute.`,`${units} ÷ ${a} = ${count(ra,'unit')}`],[`Find what ${B} does in one minute.`,`${units} ÷ ${b} = ${count(rb,'unit')}`],['Find the time for both together.',`${units} ÷ (${ra} + ${rb}) = ${t} minutes`]],
     slips:[{value:a+b,slip:'the two times were added',say:'Two people working together take less time than one alone.'},{value:(a+b)/2,slip:'the average of the times was taken',say:'Together they must be faster than the quicker person.'}]});}
   if(v===1){const [a,b,k]=m.until(()=>{const [a,b]=m.r.pick(TOGETHER.filter(p=>p[0]>=10));return [a,b,m.r.int(2,a-1)] as const;},([a,b,k])=>{const u=lcm(a,b);return (u-k*u/a)%(u/a+u/b)===0;}),u=lcm(a,b),ra=u/a,rb=u/b,rest=u-k*ra,t=rest/(ra+rb);
    return m.ask({ask:'How many more minutes does it take to fill the tank?',answer:t,unit:'min',context:[`Tap P alone can fill an empty tank in ${a} minutes. Tap Q alone can fill it in ${b} minutes.`,`Tap P was turned on for ${k} minutes. Then Tap Q was turned on too.`],
     clue:'Find how much of the tank is still empty. Then use both taps.',start:`Let the tank be ${u} units. Find what each tap gives in one minute.`,
     steps:[[`Let the tank be ${u} units.`,`P: ${u} ÷ ${a} = ${ra}. Q: ${u} ÷ ${b} = ${rb}`],[`Find the units still empty after ${k} minutes.`,`${u} − ${k} × ${ra} = ${rest}`],['Fill the rest with both taps.',`${rest} ÷ (${ra} + ${rb}) = ${t} minutes`]],
     slips:[{value:t+k,slip:'the total time was given',say:`The question asks only for the time after Tap Q was turned on.`},{value:u/(ra+rb),slip:'the first minutes were ignored',say:'Some of the tank was already filled by Tap P.'}]});}
   const [a,b,c]=m.until(()=>[m.r.pick([10,12,15,20,24,30]),m.r.pick([15,20,30,40,60]),m.r.pick([20,30,40,60])] as const,([a,b,c])=>{const u=lcm(lcm(a,b),c),net=u/a+u/b-u/c;return a<b&&net>0&&c>a&&u%net===0;});
   const u=lcm(lcm(a,b),c),ra=u/a,rb=u/b,rc=u/c,net=ra+rb-rc,t=u/net;
   return m.ask({ask:'The tank was empty. Both taps and the drain were opened together. How many minutes did it take to fill the tank?',answer:t,unit:'min',context:[`Tap P alone can fill a tank in ${a} minutes. Tap Q alone can fill it in ${b} minutes.`,`A drain can empty the full tank in ${c} minutes.`],
    clue:'The taps add water and the drain takes water away.',start:`Let the tank be ${u} units. Find the units for each tap and for the drain in one minute.`,
    steps:[[`Let the tank be ${u} units. Find the units in one minute.`,`P: ${ra}. Q: ${rb}. Drain: ${rc}`],['Find the gain in one minute.',`${ra} + ${rb} − ${rc} = ${count(net,'unit')}`],['Find the time to fill the tank.',`${u} ÷ ${net} = ${t} minutes`]],
    slips:[{value:u/(ra+rb),slip:'the drain was left out',say:'The drain lets water out while the taps run.'},{value:u/(ra+rb+rc),slip:'the drain was added',say:'The drain takes water away. Subtract it.'}]});
  }},
 {id:'p6-overdue-and-bonus-charges',family:'rate:F008',from:[17081,13832],title:'Charges that change after some time',objective:'Work out a charge or pay whose rate changes, and work backwards from the total.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v<2){const b1=m.r.pick([20,30,40]),b2=b1+m.r.pick([20,30]),g1=m.r.pick([10,15]),g2=g1+m.r.pick([5,10]),items=[['Book',b1,b2],['Magazine',g1,g2]] as const;
    const fine=(a:number,b:number,d:number)=>Math.min(d,7)*a+Math.max(0,d-7)*b,c=(x:number)=>money(x/100);
    const picture=table('Library fines for each day late',['Item','First 7 days','Each day after that'],items.map(([n,a,b])=>[n,c(a)+' a day',c(b)+' a day']));
    const i=m.r.int(0,1),[item,a,b]=items[i],d=m.r.int(9,24),total=fine(a,b,d),over=d-7;
    if(v===0)return m.ask({ask:`How much was the fine?`,answer:(total/100).toFixed(2),unit:'dollars',context:[`${name} returned a ${item.toLowerCase()} ${d} days late.`],picture,
     clue:'The first 7 days and the later days have different rates.',start:`Split ${d} days into 7 days and the rest.`,
     steps:[['Find the fine for the first 7 days.',`7 × ${c(a)} = ${c(7*a)}`],['Find the fine for the other days.',`${over} × ${c(b)} = ${c(over*b)}`],['Add the two amounts.',`${c(7*a)} + ${c(over*b)} = $${(total/100).toFixed(2)}`]],
     slips:[{value:d*a/100,slip:'one rate was used for every day',say:'The rate goes up after the first 7 days.'},{value:d*b/100,slip:'the higher rate was used for every day',say:'The first 7 days are charged at the lower rate.'}]});
    const all:string[]=[];for(const [n,x,y] of items)for(let z=1;z<=200;z++)if(fine(x,y,z)===total)all.push(`${n}, ${z} days`);
    const ans=`${item}, ${d} days`,other=items[1-i];
    if(all.length===1)return m.choose({ask:`Which item did ${name} return, and how many days late was it?`,answer:ans,context:[`${name} paid a fine of ${c(total)} for one item.`],picture,
     clue:'Test each item. Take away the charge for the first 7 days, then see if the rest divides exactly.',start:`Start with a book. Take 7 days of fines away from ${c(total)}.`,
     steps:[[`Test the ${item.toLowerCase()} rates. Take away the first 7 days.`,`${c(total)} − ${c(7*a)} = ${c(total-7*a)}`],['Find the number of later days.',`${c(total-7*a)} ÷ ${c(b)} = ${over}`],['Add the first 7 days.',`7 + ${over} = ${d} days, so ${ans}`],[`The ${other[0].toLowerCase()} rates cannot give exactly ${c(total)} in whole days.`]],
     slips:[{value:`${item}, ${over} days`,slip:'the first 7 days were left out',say:'Add the first 7 days to the later days.'}]},[`${item}, ${over} days`,`${other[0]}, ${d} days`,`${other[0]}, ${d+3} days`,`${item}, ${d+2} days`]);}
   const first=m.r.int(12,18),next=m.r.int(8,11),bonus=m.r.int(5,9),h=m.r.int(5,12),pay=(x:number)=>first+(x-1)*next+Math.floor(x/4)*bonus,total=pay(h),b=Math.floor(h/4);
   return m.ask({ask:`How many hours did ${name} work?`,answer:h,unit:'hours',context:[`A helper is paid $${first} for the first hour and $${next} for each hour after that. A bonus of $${bonus} is added for every 4 full hours of work.`,`${name} worked a whole number of hours and was paid $${total}.`],
    clue:'Try a number of hours. Add the hourly pay and the bonuses, then compare with the total.',start:`Every 4 hours brings one bonus. Estimate the hours, then check the pay.`,
    steps:[['Try the number of hours that fits. Count the bonuses.',`${h} hours gives ${b} ${b===1?'bonus':'bonuses'} of $${bonus}`],['Find the pay for the hours.',`${first} + ${h-1} × ${next} = ${total-b*bonus}`],['Add the bonus to check the total.',`${total-b*bonus} + ${b*bonus} = ${total}, so ${h} hours`]],
    slips:[{value:h-1,slip:'the first hour was not counted',say:'Add the first hour to the later hours.'}]});
  }},
 {id:'p6-workers-and-time',family:'rate:F010',from:[38493,46598],title:'Change the number of workers',objective:'Find the work of one person first, then work out a new time or number of people.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const [k,j]=m.until(()=>[m.r.int(3,8),m.r.int(2,9)] as const,([a,b])=>a!==b),u=m.r.int(2,6),each=m.r.int(2,5),t=u*each,n=k*each,z=m.r.int(4,15),q=j*z;
    const thing=m.r.pick(['paper stars','bookmarks','paper flowers','cards']);
    return m.ask({ask:`At this rate, how many minutes do ${j} pupils take to make ${q} ${thing}?`,answer:z*u,unit:'min',context:[`${k} pupils make ${n} ${thing} in ${t} minutes. Each pupil works at the same steady rate.`],
     clue:'Find how long one pupil takes to make one item.',start:`Find how many ${thing} one pupil makes in ${t} minutes.`,
     steps:[[`Find what one pupil makes in ${t} minutes.`,`${n} ÷ ${k} = ${each}`],['Find the time one pupil takes for one.',`${t} ÷ ${each} = ${u} minutes`],[`Find how many each of the ${j} pupils must make.`,`${q} ÷ ${j} = ${z}`],['Find the time.',`${z} × ${u} = ${z*u} minutes`]],
     slips:[{value:q*u,slip:'one pupil was made to do all the work',say:`${j} pupils share the work.`},{value:q*t/n,slip:'the change in pupils was ignored',say:`There are now ${j} pupils, not ${k}.`}]});}
   if(v===1){const [w,d,d2]=m.until(()=>[m.r.int(4,15),m.r.int(6,24),m.r.int(3,16)] as const,([w,d,d2])=>d2<d&&w*d%d2===0&&w*d/d2<=60),need=w*d/d2,job=m.r.pick(['tile a car park','build a wall around a field','paint a block of flats','plant trees in a park']);
    return m.ask({ask:`How many more workers are needed to finish the job in ${d2} days?`,answer:need-w,unit:'workers',context:[`${w} workers can ${job} in ${d} days. All workers work at the same steady rate.`],
     clue:'The job needs the same number of worker-days however many workers there are.',start:`Find how many days one worker would need: ${w} workers for ${d} days.`,
     steps:[['Find the work in worker-days.',`${w} × ${d} = ${w*d}`],['Find the workers needed.',`${w*d} ÷ ${d2} = ${need}`],['Take away the workers already there.',`${need} − ${w} = ${need-w}`]],
     slips:[{value:need,slip:'the total number of workers was given',say:'The question asks how many more.'}]});}
   const [on,squad,T]=m.until(()=>[m.r.pick([5,6,7]),m.r.int(7,12),m.r.pick([40,45,48,50,60,70,72,80,90])] as const,([p,s,T])=>s>p&&p*T%s===0),each=on*T/squad;
   const [game,place]=m.r.pick([['netball','court'],['football','field'],['captain’s ball','court']]);
   return m.ask({ask:'How many minutes does each player play?',answer:each,unit:'min',context:[`A ${game} game lasts ${T} minutes. A team has ${squad} players, but only ${on} are on the ${place} at a time.`,'The players take turns so that each one plays for the same length of time.'],
    clue:'Add up the minutes played by all the places on the team. Then share them equally.',start:`Find the total playing minutes for ${on} places over ${T} minutes.`,
    steps:[['Find the total playing minutes.',`${on} × ${T} = ${on*T}`],['Share them among all the players.',`${on*T} ÷ ${squad} = ${each} minutes`]],
    slips:[{value:T/squad,slip:'the game time was shared without counting places',say:`${on} players are playing at the same time.`}]});
  }},
 {id:'p6-head-start-catch-up',family:'rate:F006',from:[12162,28230],title:'Catching up after a head start',objective:'Find the gap at the start and see how much of it is closed each minute or week.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(4);
   if(v<2){const [p,q,k]=m.until(()=>[5*m.r.int(4,12),5*m.r.int(6,20),m.r.pick([10,15,20,30])] as const,([p,q,k])=>q>p&&p*k%(q-p)===0&&p*k/(q-p)<=90),lead=p*k,t=lead/(q-p),each=q*t;
    const start=m.r.int(8,10)*60+m.r.pick([0,15,30]),go=`Machine P started at ${t12(start)} Machine Q started ${k} minutes later.`;
    const rates=`Machine P prints ${p} leaflets a minute. Machine Q prints ${q} leaflets a minute.`;
    const base:[string,string][]=[[`Find P’s head start.`,`${p} × ${k} = ${num(lead)}`],['Find how much Q gains each minute.',`${q} − ${p} = ${q-p}`],['Find how long Q takes to catch up.',`${num(lead)} ÷ ${q-p} = ${t} minutes`]];
    if(v===0)return m.ask({ask:'Both machines were switched off when they had printed the same number. How many leaflets did they print altogether?',answer:2*each,unit:'leaflets',context:[rates,go],
     clue:'Q gains on P every minute until the gap is gone.',start:`Find how many leaflets P printed in the first ${k} minutes.`,
     steps:[...base,['Find what Q printed.',`${q} × ${t} = ${num(each)}`],['Both machines printed the same number.',`2 × ${num(each)} = ${num(2*each)}`]],
     slips:[{value:each,slip:'only one machine was counted',say:'The question asks for both machines altogether.'},{value:(p+q)*t,slip:'P’s head start was left out',say:`P also printed for ${k} minutes before Q started.`}]});
    return m.choose({ask:'At what time had both machines printed the same number of leaflets?',answer:t12(start+k+t),context:[rates,go],
     clue:'Q gains on P every minute until the gap is gone.',start:`Find how many leaflets P printed in the first ${k} minutes.`,
     steps:[...base,['Count on from the time Q started.',`${t12(start+k)} + ${t} min = ${t12(start+k+t)}`]],
     slips:[{value:t12(start+t),slip:'the time was counted from when P started',say:'The catching up began only when Q started.'}]},[t12(start+t),t12(start+k+t+k),t12(start+k+t+5),t12(start+k+t-5)]);}
   if(v===2){const [A,B]=two(m.r),[s1,s2,w]=[m.r.int(3,9),m.r.int(10,18),m.r.int(4,15)],gap=(s2-s1)*w,a=10*m.r.int(3,8)+gap,b=a-gap;
    return m.ask({ask:'After how many weeks will they have the same amount of money?',answer:w,unit:'weeks',context:[`${A} has $${a} and saves $${s1} each week. ${B} has $${b} and saves $${s2} each week.`],
     clue:'The gap between their amounts gets smaller by the same sum each week.',start:`Find the difference between $${a} and $${b}.`,
     steps:[['Find the gap now.',`$${a} − $${b} = $${gap}`],['Find how much the gap closes each week.',`$${s2} − $${s1} = $${s2-s1}`],['Divide the gap by this.',`${gap} ÷ ${s2-s1} = ${w} weeks`]],
     slips:[{value:gap/(s1+s2),slip:'the weekly savings were added',say:'Both are saving. The gap closes by the difference.'}]});}
   const [a,b,c,h]=m.until(()=>[60*m.r.int(3,6),60*m.r.int(2,5),60*m.r.int(2,5),m.r.pick([30,60])] as const,([a,b,c,h])=>b+c>a&&a*h%(b+c-a)===0&&a*h/(b+c-a)>=15&&a*h/(b+c-a)<=240),lead=a*h/60,net=b+c-a,t=a*h/net;
   return m.pair({ask:'How long after Machines B and C started will they have printed as many posters as Machine A? Give your answer in hours and minutes.',context:[`Machine A prints ${a} posters an hour. Machine B prints ${b} posters an hour. Machine C prints ${c} posters an hour.`,`Machine A started first. ${h} minutes later, B and C started while A carried on.`],
    clue:'Compare what B and C print together with what A prints in the same time.',start:`Find how many posters A printed in the first ${h} minutes.`,
    steps:[['Find A’s head start.',`${a} × ${h} ÷ 60 = ${lead} posters`],['Find how many posters B and C gain each hour.',`${b} + ${c} − ${a} = ${net}`],['Find the time in minutes.',`${lead} × 60 ÷ ${net} = ${t} min`],['Write it in hours and minutes.',`${Math.floor(t/60)} h ${t%60} min`]]},[Math.floor(t/60),t%60],['Hours','Minutes']);
  }},
 {id:'p6-rates-added-together',family:'rate:F005',from:[28744,28757],title:'Two or more rates working at once',objective:'Combine or compare rates that run for the same length of time.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const a=m.r.int(7,12),c=m.r.int(3,a-2),k=m.r.int(2,3),h=m.r.int(2,6),one=a+k*c,paid=one*h,name=m.r.pick(NAMES);
    return m.ask({ask:'What is the greatest number of hours they could have had the bicycles?',answer:h,unit:'hours',context:[`Bicycle rent is $${a} per hour or part of an hour for an adult, and $${c} for a child.`,`${name}, an adult, and ${k} children rented one bicycle each for the same time. The total rent was $${paid}.`],
     clue:'Find what the whole group pays for one hour.',start:`Add the adult’s rent to the rent for ${k} children.`,
     steps:[['Find the rent for one hour.',`$${a} + ${k} × $${c} = $${one}`],['Find the number of hours paid for.',`$${paid} ÷ $${one} = ${h}`],['Part of an hour is charged as a full hour, so the longest time is the hours paid for.',`${h} hours`]],
     slips:[{value:h+1,slip:'an extra hour was added',say:'Any time over the paid hours would be charged as one more hour.'}]});}
   if(v===1){const [x,y,t]=m.until(()=>[10*m.r.int(8,20),m.r.int(2,5),m.r.int(3,15)] as const,([x,y])=>x!==60*y),a=x*t,b=60*y*t,hi=60*y>x?'B':'A';
    return m.ask({ask:`How many more pages does the faster machine print than the slower one in ${t} minutes?`,answer:Math.abs(a-b),unit:'pages',context:[`Machine A prints ${x} pages a minute. Machine B prints ${y} pages a second.`],
     clue:'Write both rates for the same unit of time.',start:`Change ${y} pages a second into pages a minute.`,
     steps:[['Change B’s rate to pages a minute.',`${y} × 60 = ${60*y}`],['Find the difference in one minute.',`${Math.max(x,60*y)} − ${Math.min(x,60*y)} = ${Math.abs(x-60*y)}. Machine ${hi} is faster.`],[`Multiply by ${t} minutes.`,`${Math.abs(x-60*y)} × ${t} = ${num(Math.abs(a-b))}`]],
     slips:[{value:Math.abs(x-y)*t,slip:'the units were not changed',say:'One rate is per minute and the other is per second.'}]});}
   if(v===2){const [ra,rb,ta,tb,T]=[m.r.int(4,15),m.r.int(4,15),m.r.int(3,8),m.r.int(3,8),m.r.int(10,45)];
    const thing=m.r.pick(['buns','bottle caps','labels','toy bricks']);
    return m.ask({ask:`How many ${thing} do the two machines make together in ${T} minutes?`,answer:(ra+rb)*T,unit:thing,context:[`Machine X makes ${ra*ta} ${thing} in ${ta} minutes. Machine Y makes ${rb*tb} ${thing} in ${tb} minutes.`,'Both machines work at steady rates.'],
     clue:'Find how many each machine makes in one minute.',start:`Divide ${ra*ta} by ${ta}.`,
     steps:[['Find X’s rate.',`${ra*ta} ÷ ${ta} = ${ra} a minute`],['Find Y’s rate.',`${rb*tb} ÷ ${tb} = ${rb} a minute`],['Add the rates and multiply by the time.',`(${ra} + ${rb}) × ${T} = ${num((ra+rb)*T)}`]],
     slips:[{value:(ra*ta+rb*tb)*T,slip:'the totals were used as rates',say:'First find how many are made in one minute.'}]});}
   const n=m.r.int(3,8),r=5*m.r.int(3,12),t=m.r.int(6,30),target=n*r*t,thing=m.r.pick(['cans','packets','boxes']);
   return m.ask({ask:`How many minutes do ${n} of these machines take to fill ${num(target)} ${thing}?`,answer:t,unit:'min',context:[`One machine fills ${r} ${thing} a minute. All the machines are the same and work at the same time.`],
    clue:'More machines fill more in each minute.',start:`Find how many ${thing} ${n} machines fill in one minute.`,
    steps:[['Find the rate of all the machines.',`${n} × ${r} = ${n*r} a minute`],['Divide the number needed by this rate.',`${num(target)} ÷ ${n*r} = ${t} minutes`]],
    slips:[{value:target/r,slip:'only one machine was used',say:`There are ${n} machines working together.`}]});
  }},
 {id:'p6-fill-fraction-clock',family:'rate:F002',from:[1021,4313],title:'Filling a tank part by part',objective:'Use the fraction filled in a known time to find another time.',skillIds:['P5.S.RATE.02','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){const [T,a,b,c,d]=m.until(()=>{const [a,b]=lowest(m,[3,4,5,6,8]),[c,d]=lowest(m,[2,3,4,5,6,8]);return [m.r.pick([24,30,36,40,48,60,72,90,120]),a,b,c,d] as const;},([T,a,b,c,d])=>T%b===0&&T%d===0&&c/d-a/b>.15);
    const first=T/b*a,second=T/d*c,start=m.r.int(7,10)*60+m.r.int(0,11)*5,f1=`${a}/${b}`,f2=`${c}/${d}`;
    if(v===0)return m.choose({ask:`At what time will the tank be ${f2} full?`,answer:t12(start+second),context:[`A tap was turned on at ${t12(start)} to fill an empty tank at a steady rate.`,`At ${t12(start+first)}, the tank was ${f1} full.`],
     clue:'First find how long the tap takes to fill the whole tank.',start:`${first} minutes fills ${f1} of the tank.`,
     steps:[[`Find the time for 1/${b} of the tank.`,`${first} ÷ ${a} = ${T/b} min`],['Find the time for the whole tank.',`${T/b} × ${b} = ${T} min`],[`Find the time for ${f2} of the tank.`,`${T} ÷ ${d} × ${c} = ${second} min`],['Count on from the time the tap was turned on.',`${t12(start)} + ${second} min = ${t12(start+second)}`]],
     slips:[{value:t12(start+first+second),slip:'the time was counted from the second reading',say:'Count from when the tap was turned on.'}]},[t12(start+first+second),t12(start+T),t12(start+second+5),t12(start+second-5),t12(start+second+10)]);
    return m.ask({ask:'How many minutes does the tap take to fill the whole tank from empty?',answer:T,unit:'min',context:[`A tap fills a tank at a steady rate.`,`At ${t12(start+first)}, the tank was ${f1} full. At ${t12(start+second)}, it was ${f2} full.`],
     clue:'The change in the fraction matches the time that passed.',start:`Take ${f1} away from ${f2}. Then find the minutes between the two times.`,
     steps:[['Find the fraction filled between the two times.',`${f2} − ${f1} = ${fraction(c*b-a*d,b*d)}`],['Find the time between them.',`${t12(start+first)} to ${t12(start+second)} is ${second-first} min`],['Find the time for the whole tank.',`${second-first} min ÷ ${fraction(c*b-a*d,b*d)} = ${T} min`]],
     slips:[{value:second-first,slip:'the time between the readings was given',say:'That time fills only part of the tank.'}]});}
   const rate=m.r.pick([4,8]),v0=20*m.r.int(1,3),more=m.r.int(3,20),end=v0+15*rate,cap=end+more*rate,h=m.r.int(8,11)*60,labels=[0,5,10,15].map(z=>time(h+z)),vals=[0,5,10,15].map(z=>v0+z*rate),ans=h+30+more;
   return m.choose({ask:'At what time was the tank full?',answer:t12(ans),context:[`A tank holds ${cap} ℓ. The graph shows the water in it while a tap ran from ${t12(h)} to ${t12(h+15)} The tap was then turned off.`,`At ${t12(h+30)}, the tap was turned on again at the same rate until the tank was full.`],picture:chart(labels,vals,20),
    clue:'Use the graph to find the rate. Then find how much space is left.',start:'Find how much water flowed in during the first 15 minutes.',
    steps:[['Find the rate from the graph.',`(${end} − ${v0}) ÷ 15 = ${rate} ℓ per minute`],['Find the water still needed.',`${cap} − ${end} = ${cap-end} ℓ`],['Find the time needed.',`${cap-end} ÷ ${rate} = ${more} min`],['Count on from the time the tap was turned on again.',`${t12(h+30)} + ${more} min = ${t12(ans)}`]],
    slips:[{value:t12(h+15+more),slip:'the break was not counted',say:`The tap was off until ${t12(h+30)}`}]},[t12(h+15+more),t12(ans+v0/rate),t12(ans+5),t12(ans-5),t12(ans+10)]);
  }},
 {id:'p6-output-between-times',family:'rate:F000',from:[722,34754],title:'Work done between two clock times',objective:'Find the time spent, then use the rate to find how much was done.',skillIds:['P5.S.RATE.02','P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){const k=m.r.int(2,5),n=m.r.int(6,15),groups=m.until(()=>m.r.int(8,30),g=>g*k<=100),d=groups*k,start=m.until(()=>m.r.int(8*12,17*12)*5,s=>Math.floor(s/60)!==Math.floor((s+d)/60));
    const thing=m.r.pick(['booklets','stickers','tickets','flyers']);
    return m.pair({ask:`(a) How many minutes did the machine run? (b) How many ${thing} did it print?`,context:[`A machine printed ${thing} from ${t12(start)} to ${t12(start+d)}`,`It printed ${n} ${thing} every ${k} minutes.`],
     clue:'Find the time first. Then count how many equal time blocks fit into it.',start:`Count the minutes from ${t12(start)} to ${t12(start+d)}`,
     steps:[['(a) Find the time the machine ran.',`${t12(start)} to ${t12(start+d)} is ${d} min`],[`Find the number of ${k}-minute blocks.`,`${d} ÷ ${k} = ${groups}`],['(b) Multiply by the number printed in each block.',`${groups} × ${n} = ${groups*n}`]]},[d,groups*n],['(a) Minutes',`(b) Number of ${thing}`]);}
   const each=m.r.pick([20,30,40,45,90,150]),made=m.until(()=>m.r.int(12,90),c=>c*each%60===0&&c*each>=1200&&c*each<=7200),total=made*each/60,mins=Math.floor(each/60),secs=each%60,one=mins?`${mins} min ${secs} s`:`${secs} s`;
   const [verb,thing]=m.r.pick([['fold','paper boats'],['seal','envelopes'],['wrap','small gifts'],['label','jars']]);
   return m.ask({ask:`How many ${thing} can ${m.r.pick(NAMES)} ${verb} in ${span(total)}?`,answer:made,unit:thing,context:[`It takes ${one} to ${verb} one of the ${thing}. The work goes on at this steady rate.`],
    clue:'Change both times to the same unit.',start:`Change ${span(total)} and ${one} into seconds.`,
    steps:[['Change the whole time to seconds.',`${total} × 60 = ${num(total*60)} s`],mins?['Change the time for one into seconds.',`${one} = ${each} s`]:['The time for one is already in seconds.',one],['Divide.',`${num(total*60)} ÷ ${each} = ${made}`]],
    slips:[{value:total/each,slip:'the units were not changed',say:'One time is in minutes and the other in seconds.'}]});
  }},
 {id:'p6-time-less-breaks',family:'time:F002',from:[5193,26490],title:'Time left after taking away breaks',objective:'Find a length of time, then take away the parts that do not count.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v===0){const open=m.r.int(10*4,11*4+3)*15,shut=m.r.int(21*4,23*4)*15,from=m.r.int(14*4,15*4)*15,to=m.r.int(17*4,18*4)*15,all=shut-open,gap=to-from,ans=all-gap,place=m.r.pick(['restaurant','clinic','bakery','shop']);
    return m.pair({ask:`For how long is the ${place} open each day? Give your answer in hours and minutes.`,context:[`A ${place} is open from ${t12(open)} to ${t12(shut)} every day, except that it closes from ${t12(from)} to ${t12(to)}`],
     clue:'Find the whole time, then take away the time it is closed.',start:`Find the time from ${t12(open)} to ${t12(shut)}`,
     steps:[['Find the time from opening to closing.',`${t12(open)} to ${t12(shut)} is ${span(all)}`],['Find the closed time.',`${t12(from)} to ${t12(to)} is ${span(gap)}`],['Subtract.',`${span(all)} − ${span(gap)} = ${span(ans)}`]]},[Math.floor(ans/60),ans%60],['Hours','Minutes']);}
   if(v===1){const start=m.r.int(9,16)*60+m.r.pick([0,15,30]),len=m.r.pick([75,90,105,120,150]),late=m.r.int(1,4)*5,early=m.r.int(1,5)*5,ans=len-late-early,lesson=m.r.pick(['swimming lesson','art class','coding class','choir practice']);
    return m.ask({ask:`For how many minutes was ${name} at the ${lesson}?`,answer:ans,unit:'min',context:[`The ${lesson} was from ${t12(start)} to ${t12(start+len)}`,`${name} came ${late} minutes late and left ${early} minutes before the end.`],
     clue:'Both the late arrival and the early leaving cut the time.',start:`Find the length of the ${lesson} in minutes.`,
     steps:[['Find the length of the whole session.',`${t12(start)} to ${t12(start+len)} is ${len} min`],['Add the time missed.',`${late} + ${early} = ${late+early} min`],['Subtract.',`${len} − ${late+early} = ${ans} min`]],
     slips:[{value:len-late,slip:'the early leaving was not counted',say:`${name} also left early.`},{value:len,slip:'the whole session was given',say:`${name} missed part of it.`}]});}
   const s=m.r.pick([20,25,30,35,40,45]),n=m.r.int(4,9),rest=m.r.pick([15,30,45,60]),start=m.r.int(8,10)*60+m.r.pick([0,30]),end=start+n*s+rest;
   return m.ask({ask:'How many games were played?',answer:n,unit:'games',context:[`A games morning ran from ${t12(start)} to ${t12(end)} There was one break of ${rest} minutes.`,`Apart from the break, games were played one after another. Each game lasted ${s} minutes.`],
    clue:'Take the break away before you divide.',start:`Find the minutes from ${t12(start)} to ${t12(end)}`,
    steps:[['Find the whole time.',`${t12(start)} to ${t12(end)} is ${end-start} min`],['Take away the break.',`${end-start} − ${rest} = ${n*s} min`],['Divide by the length of one game.',`${n*s} ÷ ${s} = ${n}`]],
    slips:[{value:Math.floor((end-start)/s),slip:'the break was not taken away',say:'No games were played during the break.'}]});
  }},
 {id:'p6-average-covered-number',family:'new:average-covered-number',from:[29832],title:'Find a covered number using the average',objective:'Use the average to find the total, then work out the number that is covered in a table.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const [thing,verb]=m.r.pick([['books','read'],['stickers','collected'],['points','scored'],['shells','found']]);
   const d=m.until(()=>{const vals=[m.r.int(2,6),m.r.int(7,11),m.r.int(12,18)],counts=[m.r.int(3,12),m.r.int(3,12),m.r.int(3,12)],hide=m.r.int(0,2);return {vals,counts,hide,n:counts[0]+counts[1]+counts[2],sum:vals[0]*counts[0]+vals[1]*counts[1]+vals[2]*counts[2]};},x=>x.sum%x.n===0);
   const {vals,counts,hide,n,sum}=d,avg=sum/n,known=[0,1,2].filter(i=>i!==hide),part=known.reduce((s,i)=>s+vals[i]*counts[i],0),x=vals[hide];
   return m.ask({ask:'What is the covered number?',answer:x,context:[`The table shows how many ${thing} each pupil in a group ${verb}. One number is covered by a “?”.`,`The average number of ${thing} ${verb} by a pupil was ${avg}.`],
    picture:table(`${thing.charAt(0).toUpperCase()+thing.slice(1)} ${verb}`,['Number for each pupil',...vals.map((z,i)=>i===hide?'?':z)],[['Number of pupils',...counts]]),
    clue:'The average times the number of pupils gives the total.',start:'Count the pupils in the group first.',
    steps:[['Count the pupils.',`${counts.join(' + ')} = ${n}`],['Find the total from the average.',`${n} × ${avg} = ${sum}`],['Take away the totals that you can work out.',`${sum} − ${known.map(i=>`${vals[i]} × ${counts[i]}`).join(' − ')} = ${sum-part}`],['Divide by the pupils in the covered column.',`${sum-part} ÷ ${counts[hide]} = ${x}`]],
    slips:[{value:sum-part,slip:'the column total was given',say:`That is for all ${counts[hide]} pupils in the column. Divide to find one pupil’s number.`}]});
  }},
];
export default define(6,PATTERNS);
