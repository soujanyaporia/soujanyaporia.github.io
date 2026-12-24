import {define,type Maker,type Pattern} from './define';
import {NAMES,gcd,lcm,num,plain,two} from '../core/kit';

/** Speed, journeys, clock times and rates that work together. */
const pad=(n:number)=>String(n).padStart(2,'0');
const clock=(t:number)=>`${Math.floor(t/60)%12||12}.${pad(t%60)} ${t%1440<720?'am':'pm'}`;
const span=(t:number)=>t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${t/60} h`;
const wrongTimes=(ans:number,offs:number[])=>offs.map(o=>clock(ans+o));

function midpoint(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 if(v===2){
  const u=r.int(10,25)*10,d=r.pick([20,30,40,50,60]),t=r.int(10,40),S=(2*u+d)*t,D=d*t,half=(S-D)/2;
  return m.ask({ask:`What was ${B}’s speed in m/min?`,answer:u,unit:'m/min',
   context:[`${A} and ${B} started cycling from the same place in opposite directions along a straight path. ${A}’s speed was ${d} m/min faster than ${B}’s speed. They cycled for the same length of time and did not change their speeds.`,`In the end they were ${num(S)} m apart. ${A} had cycled ${num(D)} m further than ${B}.`],
   clue:'The faster cyclist covered more distance only because of the extra speed. Use that to find the time.',start:`${A} was ${d} m/min faster and went ${num(D)} m further. Find how many minutes that takes.`,
   steps:[['Find the time they cycled.',`${num(D)} ÷ ${d} = ${t} min`],['Take the extra distance away from the total, then share the rest equally.',`(${num(S)} − ${num(D)}) ÷ 2 = ${num(half)} m`],[`Find ${B}’s speed.`,`${num(half)} ÷ ${t} = ${u} m/min`]],
   slips:[{value:d,slip:'the speed difference was given',say:`That is how much faster ${A} was. Find ${B}’s own speed.`},{value:S/(2*t),slip:'the total distance was shared equally',say:`${A} cycled further than ${B}. The distances are not equal.`}]});
 }
 const x=m.until(()=>{const s2=r.int(8,14)*5,diff=r.pick([5,10,15,20]),tm=r.pick([30,45,60,75,90,120,150]);return {s2,diff,tm,s1:s2+diff,d:diff*tm/120,route:(2*s2+diff)*tm/60};},x=>Number.isInteger(x.d)&&x.d>=1&&Number.isInteger(x.route));
 const {s1,s2,diff,tm,d,route}=x,start=r.int(6,10)*60+r.pick([0,15,30,45]),h=tm/60;
 const story=[`${A} drove from Town P towards Town R at ${s1} km/h. ${B} drove from Town R towards Town P at ${s2} km/h. They left at the same time and did not change their speeds.`,`Town Q is exactly halfway between Town P and Town R. When ${A} and ${B} met, they were ${d} km from Town Q.`];
 const common={clue:'The faster driver went past the halfway point. The slower driver had not reached it. The two distances from Town Q add up to the extra distance the faster driver covered.',
  start:`The faster driver covered 2 × ${d} = ${2*d} km more than the slower driver. Each hour the faster driver gains ${diff} km.`};
 const steps:[string,string][]=[['Find how much further the faster driver went.',`2 × ${d} = ${2*d} km`],['Find how many km the faster driver gains in 1 hour.',`${s1} − ${s2} = ${diff} km`],['Find the time they drove before they met.',`${2*d} ÷ ${diff} = ${plain(h)} h`]];
 if(v===0)return m.ask({...common,ask:'What is the distance between Town P and Town R?',answer:route,unit:'km',context:story,
  steps:[...steps,['Together they covered the whole distance.',`(${s1} + ${s2}) × ${plain(h)} = ${route} km`]],
  slips:[{value:route/2,slip:'only the distance to the halfway point was found',say:'That is the distance from Town P to Town Q. Find the whole distance.'},{value:(s1+s2)*d/diff,slip:'the distance from the halfway point was used in place of the extra distance',say:'The faster driver went d km past the halfway point and the slower driver stopped d km before it. The difference is 2 times d.'.replace(/d km/g,`${d} km`).replace('2 times d',`2 × ${d} km`)}]});
 return m.choose({...common,ask:'At what time did they meet?',answer:clock(start+tm),context:[`${A} and ${B} left at ${clock(start)}.`,...story],
  steps:[...steps,['Add this time to the time they left.',`${clock(start)} + ${span(tm)} = ${clock(start+tm)}`]],
  slips:[{value:clock(start+tm/2),slip:'only half the time was used',say:'Use the distance of 2 × the gap from Town Q, not just one gap.'}]},[...wrongTimes(start+tm,[-15,15,60]).slice(0,2),clock(start+Math.round(tm/10)*5),clock(start+2*tm)]);
}

function average(m:Maker){
 const r=m.r,v=m.variant(4),[A]=two(r);
 if(v===0){
  const x=m.until(()=>{const a=r.int(10,25)*10,b=r.int(6,20)*10,T=r.int(14,84);return {a,b,T,d:T*a*b/(a+b)};},x=>x.a!==x.b&&Number.isInteger(x.d)&&x.d%100===0&&x.d>=500&&x.d<=6000&&x.T%((x.a+x.b)/gcd(x.a,x.b))===0);
  const {a,b,T,d}=x,g=gcd(a,b),bp=b/g,ap=a/g,units=bp+ap,out=T*bp/units;
  return m.ask({ask:`What is the distance between ${A}’s house and the park?`,answer:d,unit:'m',
   context:[`${A} cycled from her house to a park at a steady ${a} m/min. She did not stop at the park. She cycled back along the same route at a steady ${b} m/min.`,`The whole round trip took ${T} minutes.`],
   clue:'The distance is the same both ways, so the faster the speed, the shorter the time. The times are in the opposite ratio to the speeds.',start:`The speeds are in the ratio ${ap} : ${bp}. So the times, going and coming back, are in the ratio ${bp} : ${ap}.`,
   steps:[['Write the ratio of the times.',`going : back = ${bp} : ${ap}`],['Find the time of the trip there.',`${T} ÷ ${units} × ${bp} = ${out} min`],['Find the distance.',`${a} × ${out} = ${num(d)} m`]],
   slips:[{value:2*d,slip:'the distance of the whole round trip was given',say:'That is there and back together. The question asks for one way.'},{value:a*T/2,slip:'the two trips were given equal time',say:'The slower trip takes longer. The times are not equal.'}]});
 }
 if(v===1){
  const x=m.until(()=>{const s1=r.pick([4,5,6,8,9,10,12,15]),s2=r.pick([4,5,6,8,9,10,12,15,18,20]),t1=r.pick([0.5,1,1.5,2,2.5,3]),t2=r.pick([0.5,1,1.5,2,2.5,3]);return {s1,s2,t1,t2,d1:s1*t1,d2:s2*t2,avg:(s1*t1+s2*t2)/(t1+t2)};},x=>x.s1!==x.s2&&Number.isInteger(x.avg)&&Number.isInteger(x.d1)&&Number.isInteger(x.d2)&&x.avg!==(x.s1+x.s2)/2);
  const {s1,s2,t1,t2,d1,d2,avg}=x,B=r.pick(NAMES.filter(n=>n!==A));
  return m.ask({ask:`What was ${B}’s average speed for the whole journey?`,answer:avg,unit:'km/h',
   context:[`${B} walked ${d1} km at an average speed of ${s1} km/h. Then ${B} cycled another ${d2} km at an average speed of ${s2} km/h.`],
   clue:'Average speed for a whole journey is the total distance divided by the total time. It is not the average of the two speeds.',start:`Find how long each part of the journey took.`,
   steps:[['Find the time for the first part.',`${d1} ÷ ${s1} = ${plain(t1)} h`],['Find the time for the second part.',`${d2} ÷ ${s2} = ${plain(t2)} h`],['Find the total distance and the total time.',`${d1} + ${d2} = ${d1+d2} km; ${plain(t1)} + ${plain(t2)} = ${plain(t1+t2)} h`],['Divide the total distance by the total time.',`${d1+d2} ÷ ${plain(t1+t2)} = ${avg} km/h`]],
   slips:[{value:(s1+s2)/2,slip:'the two speeds were averaged',say:'The two parts took different times. Use the total distance and the total time.'}]});
 }
 if(v===2){
  const x=m.until(()=>{const s1=r.pick([40,45,50,60,80]),s2=r.pick([60,72,90,100,120]),t1=r.pick([1,2,3]),t2=r.pick([1,2,3]);return {s1,s2,t1,t2,d1:s1*t1,D:s1*t1+s2*t2,avg:(s1*t1+s2*t2)/(t1+t2)};},x=>x.s1!==x.s2&&Number.isInteger(x.avg)&&x.avg!==(x.s1+x.s2)/2);
  const {s1,s2,t1,t2,d1,D,avg}=x,rest=D-d1;
  return m.ask({ask:'What was the average speed for the whole journey?',answer:avg,unit:'km/h',
   context:[`A coach travelled ${D} km. It covered the first ${d1} km at ${s1} km/h. It covered the rest of the journey at ${s2} km/h.`],
   clue:'Find the time for each part first. Then divide the whole distance by the whole time.',start:`The rest of the journey is ${D} − ${d1} = ${rest} km.`,
   steps:[['Find the length of the rest of the journey.',`${D} − ${d1} = ${rest} km`],['Find the time for each part.',`${d1} ÷ ${s1} = ${t1} h; ${rest} ÷ ${s2} = ${t2} h`],['Add the times.',`${t1} + ${t2} = ${t1+t2} h`],['Divide the total distance by the total time.',`${D} ÷ ${t1+t2} = ${avg} km/h`]],
   slips:[{value:(s1+s2)/2,slip:'the two speeds were averaged',say:'The two parts took different times. Divide the total distance by the total time.'},{value:D/t1/2,slip:'the time of the second part was left out',say:'Add the time of the second part before you divide.'}]});
 }
 const x=m.until(()=>{const a=r.int(4,9)*10,b=r.int(4,9)*10,k=r.int(1,4);return {a,b,d:lcm(a,b)*k,avg:2*a*b/(a+b)};},x=>x.a!==x.b&&Number.isInteger(x.avg)&&x.d>=60&&x.d<=480);
 const {a,b,d,avg}=x;
 return m.ask({ask:'What was the average speed for the whole round trip?',answer:avg,unit:'km/h',
  context:[`${A} drove ${d} km from Town X to Town Y at an average speed of ${a} km/h. Then ${A} drove back along the same road at an average speed of ${b} km/h.`],
  clue:'Find the time each way. The average speed is the total distance divided by the total time.',start:`The round trip is ${d} + ${d} = ${2*d} km long.`,
  steps:[['Find the time going.',`${d} ÷ ${a} = ${plain(d/a)} h`],['Find the time coming back.',`${d} ÷ ${b} = ${plain(d/b)} h`],['Add the times.',`${plain(d/a)} + ${plain(d/b)} = ${plain(d/a+d/b)} h`],['Divide the total distance by the total time.',`${2*d} ÷ ${plain(d/a+d/b)} = ${avg} km/h`]],
  slips:[{value:(a+b)/2,slip:'the two speeds were averaged',say:'The slower part takes more time, so the average is not halfway between the speeds.'}]});
}

function afterMeeting(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 if(v===0){
  const x=m.until(()=>{const [a,b]=r.pick([[3,2],[2,3],[3,4],[4,3],[5,4],[3,1]]),k=r.pick([8,10,12,15,16,20]),red=r.pick([5,10]),tm=r.pick([30,45,60,75,90,120]),sc=a*k,sb=b*k,dc=sc*tm/60;return {a,b,sc,sb,red,tm,dc,after:dc/(sb-red)*60};},x=>x.sb>x.red+5&&Number.isInteger(x.dc)&&Number.isInteger(x.after)&&x.after>=10&&x.after<=150&&x.sc<=100);
  const {a,b,sc,sb,red,tm,dc,after}=x,start=r.int(7,10)*60+r.pick([0,30]),total=tm+after,route=dc*(a+b)/a,pre=route-dc;
  return m.ask({ask:'How many minutes did the motorcycle take to travel from Town Q to Town P?',answer:total,unit:'min',
   context:[`A car left Town P at ${clock(start)} and travelled towards Town Q at ${sc} km/h. At the same time, a motorcycle left Town Q and travelled towards Town P.`,`They passed each other at ${clock(start+tm)}. At that time, the car had travelled ${a}/${a+b} of the distance from Town P to Town Q.`,`After passing the car, the motorcycle reduced its speed by ${red} km/h for the rest of its journey.`],
   clue:'Both vehicles travelled for the same time before they met. Their distances are in the same ratio as their speeds.',start:`Find the distance the car travelled in ${span(tm)}.`,
   steps:[['Find how far the car went before they met.',`${sc} × ${plain(tm/60)} = ${plain(dc)} km`],[`The car covered ${a} parts of the ${a+b} parts of the road. Find the motorcycle’s distance so far.`,`${plain(dc)} ÷ ${a} × ${b} = ${plain(pre)} km`],['Find the motorcycle’s speed at first.',`${plain(pre)} ÷ ${plain(tm/60)} = ${sb} km/h`],['The distance left for the motorcycle is the distance the car had travelled. Find its slower speed and the time left.',`${sb} − ${red} = ${sb-red} km/h; ${plain(dc)} ÷ ${sb-red} × 60 = ${after} min`],['Add the time before they met.',`${tm} + ${after} = ${total} min`]],
   slips:[{value:after,slip:'only the time after passing was found',say:`That is the time after they passed. Add the ${tm} minutes before.`},{value:tm+dc/sb*60,slip:'the speed was not reduced',say:'The motorcycle slowed down after passing the car.'}]});
 }
 if(v===1){
  const x=m.until(()=>{const s1=r.int(4,9)*10,s2=r.int(4,9)*10,g=r.pick([15,20,30,40]),tw=r.pick([30,40,45,60,75,90,120]),d2=s2*tw/60;return {s1,s2,g,tw,d2,after:d2/s1*60};},x=>x.s1!==x.s2&&Number.isInteger(x.d2)&&Number.isInteger(x.after)&&x.after%5===0&&x.after>=10&&x.after<=150);
  const {s1,s2,g,tw,d2,after}=x,t0=r.int(7,10)*60+r.pick([0,15,30]),meet=t0+g+tw;
  return m.choose({ask:`At what time did ${A} reach Town Q?`,answer:clock(meet+after),
   context:[`${A} left Town P at ${clock(t0)} and travelled towards Town Q at ${s1} km/h. ${B} left Town Q at ${clock(t0+g)} and travelled towards Town P at ${s2} km/h.`,`They passed each other at ${clock(meet)}. Neither of them changed speed.`],
   clue:'When they pass, the distance still left for the first traveller is the distance the second traveller has already covered.',start:`Find how long ${B} had been travelling when they passed.`,
   steps:[[`Find how long ${B} travelled before they met.`,`${clock(t0+g)} to ${clock(meet)} = ${span(tw)}`],[`Find the distance ${B} covered. This is the distance still left for ${A}.`,`${s2} × ${plain(tw/60)} = ${plain(d2)} km`],[`Find the time ${A} needs.`,`${plain(d2)} ÷ ${s1} × 60 = ${after} min`],['Add it to the time they met.',`${clock(meet)} + ${span(after)} = ${clock(meet+after)}`]],
   slips:[{value:clock(meet+tw),slip:`${B}’s travel time was used for ${A}`,say:`${A} travels at a different speed. Divide the distance by ${A}’s speed.`}]},[clock(meet+after+10),clock(meet+after-10),clock(meet+after+20)].filter(c=>c!==clock(meet+tw)).concat(clock(meet+tw)));
 }
 const x=m.until(()=>{const sA=r.int(4,8)*10,tA=r.pick([60,75,90,100,120,150]),g=r.pick([15,20,30]),rem=r.pick([30,40,45,50,60,75,90,100]),sB=sA*tA/rem;return {sA,tA,g,rem,sB,route:(sA*tA+sB*(tA-g))/60};},x=>Number.isInteger(x.sB)&&x.sB>=30&&x.sB<=100&&x.sB!==x.sA&&Number.isInteger(x.route)&&x.rem!==x.tA);
 const {sA,tA,g,rem,sB,route}=x,t0=r.int(7,10)*60+r.pick([0,15,30]);
 return m.ask({ask:'What is the distance between Town P and Town Q?',answer:route,unit:'km',
  context:[`${A} left Town P at ${clock(t0)} and travelled towards Town Q at ${sA} km/h. ${B} left Town Q ${g} minutes later and travelled towards Town P at a steady speed.`,`They passed each other at ${clock(t0+tA)}. After passing, ${B} took ${rem} more minutes to reach Town P.`],
  clue:`After they pass, ${B} still has to cover the distance ${A} has already travelled.`,start:`Find how far ${A} had travelled when they passed.`,
  steps:[[`Find how far ${A} travelled before they met. ${B} still had this distance to go.`,`${sA} × ${plain(tA/60)} = ${plain(sA*tA/60)} km`],[`Find ${B}’s speed.`,`${plain(sA*tA/60)} ÷ ${plain(rem/60)} = ${sB} km/h`],[`Find how long ${B} had travelled before they met.`,`${tA} − ${g} = ${tA-g} min`],[`Find the distance ${B} had covered.`,`${sB} × ${plain((tA-g)/60)} = ${plain(sB*(tA-g)/60)} km`],['Add the two distances.',`${plain(sA*tA/60)} + ${plain(sB*(tA-g)/60)} = ${route} km`]],
  slips:[{value:sA*tA/60,slip:`only ${A}’s distance was given`,say:`That is how far ${A} travelled. Add the distance ${B} covered before they met.`},{value:sB*tA/60+sA*tA/60,slip:`${B} was thought to leave at the same time`,say:`${B} left ${g} minutes later, so travelled for less time before they met.`}]});
}

function units(m:Maker){
 const r=m.r,v=m.variant(4),[A]=two(r);
 if(v===0){
  const {s,t}=m.until(()=>({s:r.int(6,45),t:r.pick([12,15,18,21,24,27,30,36,42,45,48,54])}),x=>(x.s*x.t)%6===0&&x.s*x.t/60<60),d=s*t/60;
  return m.ask({ask:`Find ${A}’s average speed in km/h.`,answer:s,unit:'km/h',context:[`${A} cycled ${plain(d)} km in ${t} minutes.`],
   clue:'Speed in km/h is the distance travelled in 1 hour. Change the minutes into hours first.',start:`${t} minutes is ${t} ÷ 60 hours.`,
   steps:[['Change the time to hours.',`${t} ÷ 60 = ${plain(t/60)} h`],['Divide the distance by the time.',`${plain(d)} ÷ ${plain(t/60)} = ${s} km/h`]],
   slips:[{value:d/t,slip:'the time was left in minutes',say:'That is the speed in km per minute. Change the minutes to hours.'},{value:plain(d*t),slip:'the distance was multiplied by the time',say:'Speed is distance divided by time.'}]});
 }
 if(v===1){
  const {sp,t}=m.until(()=>({sp:r.int(2,40),t:r.int(2,12)*10}),x=>(x.sp*x.t)%10===0&&x.sp*x.t/100<=12),d=sp*t/100;
  return m.ask({ask:'Find its average speed in cm/s.',answer:sp,unit:'cm/s',context:[`A toy robot moved ${plain(d)} m in ${t} seconds.`],
   clue:'The answer is in cm, so change the distance from metres to centimetres first.',start:`1 m is 100 cm. Change ${plain(d)} m to centimetres.`,
   steps:[['Change metres to centimetres.',`${plain(d)} × 100 = ${plain(d*100)} cm`],['Divide the distance by the time.',`${plain(d*100)} ÷ ${t} = ${sp} cm/s`]],
   slips:[{value:d/t,slip:'the distance was left in metres',say:'That is in m/s. The question asks for cm/s.'},{value:d*1000/t,slip:'1 m was taken as 1,000 cm',say:'1 m is 100 cm.'}]});
 }
 const {s,t}=m.until(()=>({s:r.int(1,8)*3,t:r.int(2,12)*5}),x=>x.s*1000/60*x.t%10===0&&x.s*1000/60*x.t>=400),d=s*1000/60*t;
 if(v===2)return m.ask({ask:`Find ${A}’s average speed in km/h.`,answer:s,unit:'km/h',context:[`${A} ${s<=6?'walked':'cycled'} ${num(d)} m in ${t} minutes.`],
  clue:'Change the distance to km and the time to hours before dividing.',start:`${num(d)} m is ${num(d)} ÷ 1,000 km. ${t} min is ${t} ÷ 60 h.`,
  steps:[['Change metres to kilometres.',`${num(d)} ÷ 1,000 = ${plain(d/1000)} km`],['Change minutes to hours.',`${t} ÷ 60 = ${plain(t/60)} h`],['Divide the distance by the time.',`${plain(d/1000)} ÷ ${plain(t/60)} = ${s} km/h`]],
  slips:[{value:d/t,slip:'the speed was left in m/min',say:'That is in m/min. Change to km/h.'},{value:d/1000/t,slip:'the time was left in minutes',say:'Change the minutes to hours as well.'}]});
 return m.ask({ask:'How many minutes did the journey take?',answer:t,unit:'min',context:[`${A} ${s<=6?'walked':'cycled'} ${num(d)} m at a steady speed of ${s} km/h.`],
  clue:'The distance and the speed must use the same unit of length. Change metres to kilometres first.',start:`${num(d)} m = ${plain(d/1000)} km.`,
  steps:[['Change metres to kilometres.',`${num(d)} ÷ 1,000 = ${plain(d/1000)} km`],['Find the time in hours.',`${plain(d/1000)} ÷ ${s} = ${plain(d/1000/s)} h`],['Change hours to minutes.',`${plain(d/1000/s)} × 60 = ${t} min`]],
  slips:[{value:d/s,slip:'metres were divided by km/h',say:'The distance is in m and the speed is in km/h. Change them to the same unit first.'},{value:d/1000/s,slip:'the time was left in hours',say:'That is in hours. The question asks for minutes.'}]});
}

function journey(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 if(v===0){
  const {s,t}=m.until(()=>({s:r.pick([30,36,40,42,45,48,50,54,60,72,80]),t:r.pick([24,30,36,42,45,48,54,72,90,96,108,120,132])}),x=>x.s*x.t%60===0),d=s*t/60,start=r.int(6,15)*60+r.pick([0,5,10,15,20,25,30,35,40,45,50,55]);
  return m.choose({ask:`At what time did ${A} arrive?`,answer:clock(start+t),context:[`${A} left home at ${clock(start)} and drove ${d} km to the airport at a steady ${s} km/h.`],
   clue:'Find how long the journey took, then count on from the time the journey started.',start:`Divide ${d} km by ${s} km/h to find the time in hours.`,
   steps:[['Find the time taken in hours.',`${d} ÷ ${s} = ${plain(t/60)} h`],['Change it to minutes.',`${plain(t/60)} × 60 = ${t} min`],['Add to the starting time.',`${clock(start)} + ${span(t)} = ${clock(start+t)}`]],
   slips:[{value:clock(start+t/2),slip:'the time was not changed from hours to minutes',say:`${plain(t/60)} h is not the same as ${plain(t/60)} minutes.`}]},[clock(start+t+10),clock(start+t-10),clock(start+t+60)]);
 }
 if(v===1){
  const {s,gap}=m.until(()=>({s:r.pick([5,6,8,10,12,60,64,70,75,80]),gap:r.pick([15,20,25,30,40,45,50,60,75,90,100])}),x=>x.s*x.gap%60===0&&x.s*x.gap/60>=2&&x.gap%60!==0),d=s*gap/60,t0=r.int(6,10)*60+r.pick([0,15,30,45]),walk=s<20;
  const what=walk?'jogging':'driving';
  return m.ask({ask:`How far had ${A} gone by the time ${B} started?`,answer:d,unit:'km',context:[`${A} started ${what} at ${clock(t0)} at a steady ${s} km/h. ${B} started from the same place at ${clock(t0+gap)}.`],
   clue:'Find how long the first person had been going when the second person started. Then use distance = speed × time.',start:`Find the time from ${clock(t0)} to ${clock(t0+gap)}.`,
   steps:[[`Find how long ${A} had been going.`,`${clock(t0)} to ${clock(t0+gap)} = ${span(gap)}`],['Multiply the speed by the time.',`${s} × ${plain(gap/60)} = ${plain(d)} km`]],
   slips:[{value:s*gap,slip:'the time was left in minutes',say:`${span(gap)} is not ${gap} hours. Change to hours first.`}]});
 }
 const {s,t}=m.until(()=>({s:r.pick([40,45,48,60,64,72,80]),t:r.pick([30,45,60,75,90,100,120,135,150])}),x=>x.s*x.t%60===0&&x.t%60!==0),d1=s*t/60,d2=r.int(2,9)*10+r.pick([0,5]);
 return m.ask({ask:`How far did ${A} travel altogether?`,answer:d1+d2,unit:'km',context:[`${A} drove at ${s} km/h for ${span(t)}. Then ${A} drove another ${d2} km.`],
  clue:'Find the distance of the first part from its speed and time. Then add the second part.',start:`Change ${span(t)} into hours before using distance = speed × time.`,
  steps:[['Find the distance of the first part.',`${s} × ${plain(t/60)} = ${plain(d1)} km`],['Add the second part.',`${plain(d1)} + ${d2} = ${plain(d1+d2)} km`]],
  slips:[{value:d1,slip:'the second part was left out',say:`That is only the first part. Add the other ${d2} km.`},{value:s*t+d2,slip:'the time was left in minutes',say:'Change the time to hours, or use km per minute.'}]});
}

function overtake(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 if(v===1){
  const x=m.until(()=>{const sl=r.int(15,25)*10,diff=r.pick([50,100,150]),g=r.pick([3,4,5,6,8,10]);return {sl,fa:sl+diff,g,tc:sl*g/diff};},x=>Number.isInteger(x.tc)&&x.tc>=2);
  const {sl,fa,g,tc}=x;
  return m.ask({ask:`How far had ${A} jogged when ${B} caught up with ${A}?`,answer:sl*(g+tc),unit:'m',
   context:[`${A} and ${B} started jogging from the same point and went in the same direction. ${A} started ${g} minutes before ${B}. ${A} jogged at ${sl} m/min and ${B} jogged at ${fa} m/min. They did not change their speeds.`],
   clue:`${B} must make up ${A}’s head start. Each minute ${B} gains the difference between the two speeds.`,start:`Find how far ${A} jogged in the ${g} minutes before ${B} started.`,
   steps:[[`Find ${A}’s head start.`,`${sl} × ${g} = ${num(sl*g)} m`],[`Find how much ${B} gains each minute.`,`${fa} − ${sl} = ${fa-sl} m`],[`Find how many minutes ${B} takes to catch up.`,`${num(sl*g)} ÷ ${fa-sl} = ${tc} min`],[`${A} jogged for ${g} minutes more than ${B}. Find how far ${A} went.`,`${sl} × (${g} + ${tc}) = ${num(sl*(g+tc))} m`]],
   slips:[{value:sl*tc,slip:'the head start was left out',say:`${A} also jogged for ${g} minutes before ${B} started.`},{value:sl*g,slip:'only the head start was given',say:`That is how far ${A} went before ${B} started. ${A} kept jogging.`}]});
 }
 const x=m.until(()=>{const s1=r.pick([50,60,64,70,72,75,80]),s2=s1+r.pick([10,15,20,25,30,40]),g=r.pick([30,45,60,75,90,120]),tc=s1*g/(s2-s1);return {s1,s2,g,tc,rem:r.pick([30,40,45,60,75,90])};},x=>Number.isInteger(x.tc)&&x.tc>=15&&x.tc<=240&&(v===0?x.tc%5===0:x.s2*(x.tc+x.rem)%60===0));
 const {s1,s2,g,tc,rem}=x,t0=r.int(7,10)*60+r.pick([0,15,30,35,45]);
 const story=`${A} started driving from Town P to Town Q at ${clock(t0)} at ${s1} km/h. ${B} started from Town P at ${clock(t0+g)} and drove at ${s2} km/h along the same road. Neither changed speed.`;
 const base:[string,string][]=[[`Find how far ${A} drove before ${B} started.`,`${s1} × ${plain(g/60)} = ${plain(s1*g/60)} km`],[`Find how much ${B} gains each hour.`,`${s2} − ${s1} = ${s2-s1} km`],[`Find how long ${B} took to catch up.`,`${plain(s1*g/60)} ÷ ${s2-s1} = ${plain(tc/60)} h = ${tc} min`]];
 const clue=`${B} gains on ${A} every hour. Divide the gap at the start by the gain each hour.`,start=`Find the time between ${clock(t0)} and ${clock(t0+g)}.`;
 if(v===0)return m.choose({ask:`At what time did ${B} catch up with ${A}?`,answer:clock(t0+g+tc),context:[story],clue,start,
  steps:[...base,['Count on from the time that second driver started.',`${clock(t0+g)} + ${span(tc)} = ${clock(t0+g+tc)}`]],
  slips:[{value:clock(t0+tc),slip:'counted on from the first start',say:`${B} only started at ${clock(t0+g)}. Count on from then.`}]},[clock(t0+tc),clock(t0+g+tc+15),clock(t0+g+tc-15)]);
 const total=tc+rem;
 return m.ask({ask:'What is the distance between Town P and Town Q?',answer:s2*total/60,unit:'km',context:[story,`${B} reached Town Q ${span(rem)} after overtaking ${A}.`],clue,start,
  steps:[...base,[`Find ${B}’s total driving time.`,`${tc} + ${rem} = ${total} min`],['Find the distance.',`${s2} × ${plain(total/60)} = ${plain(s2*total/60)} km`]],
  slips:[{value:s2*tc/60,slip:'only the distance to the overtaking point was found',say:`That is how far ${B} drove before catching up. ${B} drove on for ${span(rem)} more.`},{value:s2*rem/60,slip:'only the last part was found',say:'That is only the distance after overtaking. Add the first part.'}]});
}

function opposing(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 if(v===0){
  const x=m.until(()=>{const s1=r.int(4,9)*10,s2=r.int(4,9)*10,g=r.pick([15,20,30,40,45]),t=r.pick([30,40,45,60,75,90]);return {s1,s2,g,t,D:(s1*(g+t)+s2*t)/60};},x=>Number.isInteger(x.D)&&x.D>=60&&x.D<=400&&x.s1!==x.s2);
  const {s1,s2,g,t,D}=x,t0=r.int(7,10)*60+r.pick([0,15,30,45]),lead=s1*g/60;
  return m.choose({ask:'At what time did they meet?',answer:clock(t0+g+t),
   context:[`Town P and Town Q are ${D} km apart. ${A} left Town P at ${clock(t0)} and drove towards Town Q at ${s1} km/h. ${B} left Town Q at ${clock(t0+g)} and drove towards Town P at ${s2} km/h.`],
   clue:`${A} has already driven some distance when ${B} starts. Take that away, then the two drivers close the gap together.`,start:`Find how far ${A} drove from ${clock(t0)} to ${clock(t0+g)}.`,
   steps:[[`Find ${A}’s head start.`,`${s1} × ${plain(g/60)} = ${plain(lead)} km`],['Find the distance left between them.',`${D} − ${plain(lead)} = ${plain(D-lead)} km`],['Find how fast they come together.',`${s1} + ${s2} = ${s1+s2} km/h`],['Find the time until they meet.',`${plain(D-lead)} ÷ ${s1+s2} = ${plain(t/60)} h = ${t} min`],[`Count on from the time ${B} left.`,`${clock(t0+g)} + ${span(t)} = ${clock(t0+g+t)}`]],
   slips:[{value:clock(t0+t),slip:'the time was counted from the first start',say:`${B} left ${span(g)} later. Count on from ${clock(t0+g)}.`},{value:clock(t0+Math.round(D/(s1+s2)*60/5)*5),slip:'the head start was ignored',say:`${A} was already on the road when ${B} left.`}]},[clock(t0+t),clock(t0+g+t+10),clock(t0+g+t-10)]);
 }
 if(v===1){
  const {s1,s2,t}=m.until(()=>({s1:r.int(3,9)*10,s2:r.int(3,9)*10,t:r.pick([20,30,40,45,50,60,75,90,120])}),x=>(x.s1+x.s2)*x.t%60===0&&(x.s1+x.s2)*x.t/60>=40),D=(s1+s2)*t/60;
  return m.ask({ask:'How many minutes did they take to meet?',answer:t,unit:'min',
   context:[`${A} and ${B} live ${D} km apart. They left their homes at the same time and travelled towards each other along the same road. ${A} travelled at ${s1} km/h and ${B} travelled at ${s2} km/h.`],
   clue:'When two people go towards each other, the gap closes at the sum of their speeds.',start:`Find how fast the gap closes each hour.`,
   steps:[['Add the speeds.',`${s1} + ${s2} = ${s1+s2} km/h`],['Divide the distance by this speed.',`${D} ÷ ${s1+s2} = ${plain(t/60)} h`],['Change to minutes.',`${plain(t/60)} × 60 = ${t} min`]],
   slips:[{value:D/(s1+s2),slip:'the time was left in hours',say:'That is in hours. The question asks for minutes.'},{value:D/Math.abs(s1-s2)*60,slip:'the speeds were subtracted',say:'They travel towards each other, so the gap closes by the sum of the speeds.'}]});
 }
 const {s1,s2,t}=m.until(()=>({s1:r.int(3,9)*10,s2:r.int(3,9)*10,t:r.pick([30,45,60,75,90,120])}),x=>x.s1!==x.s2&&(x.s1+x.s2)*x.t%60===0&&x.s1*x.t%60===0&&x.s1*x.t/60>=10),D=(s1+s2)*t/60;
 return m.ask({ask:`How far from Town X did ${A} meet ${B}?`,answer:s1*t/60,unit:'km',
  context:[`Town X and Town Y are ${D} km apart. ${A} left Town X and drove towards Town Y at ${s1} km/h. At the same time, ${B} left Town Y and drove towards Town X at ${s2} km/h.`],
  clue:'First find how long they take to meet. Then find the distance one of them covered in that time.',start:`The gap closes at ${s1} + ${s2} = ${s1+s2} km/h.`,
  steps:[['Find how fast the gap closes.',`${s1} + ${s2} = ${s1+s2} km/h`],['Find the time to meet.',`${D} ÷ ${s1+s2} = ${plain(t/60)} h`],[`Find how far ${A} went.`,`${s1} × ${plain(t/60)} = ${plain(s1*t/60)} km`]],
  slips:[{value:s2*t/60,slip:`${B}’s distance was found`,say:`That is how far ${B} went. The question asks about ${A}.`},{value:D/2,slip:'they were thought to meet halfway',say:'They travel at different speeds, so they do not meet halfway.'}]});
}

function sumDifference(m:Maker){
 const r=m.r,v=m.variant(3),[A,B]=two(r);
 const {lo,diff}=m.until(()=>({lo:r.int(12,30)*5,diff:r.int(2,10)*5}),x=>x.lo>x.diff);
 const hi=lo+diff,tot=lo+hi,thing=r.pick([['film','films','watched'],['play','plays','watched'],['concert','concerts','attended']]);
 if(v===0)return m.ask({ask:`How long was the shorter ${thing[0]}?`,answer:lo,unit:'min',context:[`${A} ${thing[2]} two ${thing[1]} one after the other. Together they lasted ${tot} minutes. One was ${diff} minutes longer than the other.`],
  clue:'If the longer one were cut by the difference, the two would be equal. Take the difference away from the total first.',start:`Take ${diff} minutes away from ${tot} minutes. What is left is two equal parts.`,
  steps:[['Take away the extra.',`${tot} − ${diff} = ${tot-diff} min`],['Share the rest into two equal parts. This is the shorter one.',`${tot-diff} ÷ 2 = ${lo} min`]],
  slips:[{value:hi,slip:'the longer one was found',say:'That is the longer one. The question asks for the shorter.'},{value:tot/2,slip:'the total was shared equally',say:'The two are not the same length. Take away the difference first.'}]});
 if(v===1){
  return m.ask({ask:`How many minutes did ${B} take?`,answer:lo,unit:'min',context:[`${A} and ${B} ran a relay together. ${A} ran for ${diff} minutes longer than ${B}. Their total running time was ${span(tot)}.`],
   clue:'Change the total to minutes. Take away the difference, then share equally.',start:`Change ${span(tot)} to minutes first.`,
   steps:[['Change the total to minutes.',`${tot} min`],['Take away the extra time.',`${tot} − ${diff} = ${tot-diff} min`],[`Share equally to find ${B}’s time.`,`${tot-diff} ÷ 2 = ${lo} min`]],
   slips:[{value:hi,slip:`${A}’s time was found`,say:`That is ${A}’s time. ${B} ran for less time.`},{value:tot/2,slip:'the total was shared equally',say:`${A} ran longer than ${B}. Take away the difference first.`}]});
 }
 return m.ask({ask:'How long was the longer one?',answer:hi,unit:'min',context:[`${A} watched two ${thing[1]} in a row. Together they lasted ${tot} minutes. The shorter one was ${diff} minutes shorter than the longer one.`],
  clue:'Add the difference to the total. Then the two parts are equal, and each is the longer one.',start:`Add ${diff} minutes to ${tot} minutes.`,
  steps:[['Add the difference to the total.',`${tot} + ${diff} = ${tot+diff} min`],['Share into two equal parts.',`${tot+diff} ÷ 2 = ${hi} min`]],
  slips:[{value:lo,slip:'the shorter one was found',say:'That is the shorter one. The question asks for the longer.'},{value:tot/2,slip:'the total was shared equally',say:'The two are not the same length.'}]});
}

function separation(m:Maker){
 const r=m.r,v=m.variant(2),[A,B]=two(r);
 if(v===0){
  const x=m.until(()=>({s1:r.int(4,9),s2:r.int(8,16),g:r.pick([15,30,45]),dur:r.pick([30,45,60,75,90])}),x=>x.s2!==x.s1&&x.dur>x.g&&Math.abs(x.s1*x.dur-x.s2*(x.dur-x.g))>0&&(Math.abs(x.s1*x.dur-x.s2*(x.dur-x.g))/60*2)%1===0);
  const {s1,s2,g,dur}=x,t0=r.int(6,9)*60+r.pick([0,15,30]),d1=s1*dur/60,d2=s2*(dur-g)/60,ans=Math.abs(d1-d2);
  return m.ask({ask:`How far apart were ${A} and ${B} at ${clock(t0+dur)}?`,answer:ans,unit:'km',
   context:[`${A} started jogging from a park at ${clock(t0)} at ${s1} km/h along a straight path. At ${clock(t0+g)}, ${B} started from the same park and jogged along the same path in the same direction at ${s2} km/h. Neither stopped.`],
   clue:'Find how far each person had gone by that time. The difference is how far apart they are.',start:`Find how long each person had been jogging at ${clock(t0+dur)}.`,
   steps:[[`Find how far ${A} had gone.`,`${s1} × ${plain(dur/60)} = ${plain(d1)} km`],[`Find how far ${B} had gone.`,`${s2} × ${plain((dur-g)/60)} = ${plain(d2)} km`],['Take the shorter distance from the longer.',`${plain(Math.max(d1,d2))} − ${plain(Math.min(d1,d2))} = ${plain(ans)} km`]],
   slips:[{value:d1+d2,slip:'the two distances were added',say:'They went the same way, so the gap is the difference.'},{value:Math.abs(d1-s2*dur/60),slip:`${B} was counted from the first start`,say:`${B} started later, at ${clock(t0+g)}.`}]});
 }
 const {s,t,gap,sd}=m.until(()=>{const s=r.pick([60,70,75,80,90,100,120]),t=r.pick([20,25,30,40,45,50,60]),sd=s-r.int(2,8)*5;return {s,t,sd,gap:(s-sd)*t};},x=>x.gap>=200&&x.gap<=1200&&x.sd>=30);
 return m.ask({ask:`What was ${B}’s average speed?`,answer:sd,unit:'m/min',
  context:[`${A} and ${B} took part in a race. They started running at the same time. After ${t} minutes, ${A} had finished the race. ${B} still had ${num(gap)} m to run.`,`${A}’s average speed was ${s} m/min.`],
  clue:'Find the length of the race from the faster runner. The slower runner has covered the race less the distance left.',start:`Find how far ${A} ran in ${t} minutes.`,
  steps:[['Find the length of the race.',`${s} × ${t} = ${num(s*t)} m`],[`Find how far ${B} ran.`,`${num(s*t)} − ${num(gap)} = ${num(s*t-gap)} m`],[`Divide by the time.`,`${num(s*t-gap)} ÷ ${t} = ${sd} m/min`]],
  slips:[{value:gap/t,slip:'the distance left was divided by the time',say:`That is how much slower ${B} was. Find ${B}’s own speed.`},{value:s+gap/t,slip:'the gap was added',say:`${B} was slower, so take away.`}]});
}

function equalUsage(m:Maker){
 const r=m.r,v=m.variant(3);
 const x=m.until(()=>{const sp=r.pick([{a:'basketball game',on:'players',c:'on the court',cap:5},{a:'netball game',on:'players',c:'on the court',cap:7},{a:'football match',on:'players',c:'on the field',cap:11},{a:'hockey game',on:'players',c:'on the pitch',cap:11}]),cap=v===1?r.int(2,6):sp.cap,n=cap+r.int(1,5),T=v===1?r.int(1,4)*60:r.pick([20,24,30,36,40,45,48,60,72,80,90]);return {cap,n,T,sp,each:T*cap/n};},x=>Number.isInteger(x.each)&&x.each>=8&&x.n<=14);
 const {cap,n,T,each,sp:what}=x;
 if(v===1){
  const comp=r.pick(['computers','tablets','drawing boards']);
  return m.ask({ask:`For how many minutes did each pupil use a ${comp.replace(/s$/,'')}?`,answer:each,unit:'min',context:[`A class has ${cap} ${comp} for a lesson that lasts ${T/60} ${T===60?'hour':'hours'}. There are ${n} pupils in the class.`,`Each ${comp.replace(/s$/,'')} is always in use. All the pupils get the same amount of time.`],
   clue:`Count all the minutes the ${comp} are in use together. Then share them equally among the pupils.`,start:`Change ${T/60} ${T===60?'hour':'hours'} to minutes.`,
   steps:[['Find the lesson time in minutes.',`${T/60} × 60 = ${T} min`],[`Find the total minutes of use for all the ${comp} together.`,`${cap} × ${T} = ${cap*T} min`],['Share equally among the pupils.',`${cap*T} ÷ ${n} = ${each} min`]],
   slips:[{value:T/n,slip:'only one device was counted',say:`There are ${cap} ${comp} in use at the same time.`},{value:T*cap,slip:'the total was not shared',say:'This is the total for all the pupils. Share it equally.'}]});
 }
 const rest=T-each;
 return m.ask({ask:v===0?'For how many minutes did each player play?':'For how many minutes did each player rest on the bench?',answer:v===0?each:rest,unit:'min',
  context:[`A ${what.a} lasted ${T} minutes. A team always has ${cap} ${what.on} ${what.c}. The team has ${n} ${what.on} in all, and the coach shared the playing time equally among all of them.`],
  clue:'Add up the playing time of all the players together. It is the length of the game multiplied by the number of players on at once.',start:`In ${T} minutes there are ${cap} places to fill, so the total playing time is ${cap} × ${T} minutes.`,
  steps:[['Find the total playing time of all the players.',`${cap} × ${T} = ${cap*T} min`],['Share equally among all the players.',`${cap*T} ÷ ${n} = ${each} min`],...(v===2?[['Take the playing time away from the length of the game.',`${T} − ${each} = ${rest} min`] as [string,string]]:[])],
  slips:v===0?[{value:T/n,slip:'only one place on the field was counted',say:`There are ${cap} players playing at the same time.`},{value:rest,slip:'the resting time was found',say:'That is the time each player rests. The question asks for the playing time.'}]:[{value:each,slip:'the playing time was found',say:'That is the playing time. Take it away from the length of the game.'},{value:T/n,slip:'only one place was counted',say:`There are ${cap} players playing at the same time.`}]});
}

function relatedStages(m:Maker){
 const r=m.r,v=m.variant(3),[A]=two(r);
 if(v===0){
  const k=r.pick([2,3]),d=r.pick([20,30,40,45,50,60]),start=r.int(14,19)*60+r.pick([0,5,10,15,20,25,30,35,40,45,50,55]),total=d*(k+1);
  const word=k===2?'twice':'three times';
  return m.choose({ask:'What time did she reach the cinema? Give your answer using the 24-hour clock.',answer:`${pad(Math.floor((start+total)/60)%24)}:${pad((start+total)%60)}`,
   context:[`${A} arrived at a food centre at ${pad(Math.floor(start/60))}:${pad(start%60)}. She spent ${span(d)} having dinner there.`,`Then she spent ${word} as much time travelling to a cinema as she spent on dinner.`],
   clue:`Find the travelling time from the dinner time. Then count on from the time she arrived.`,start:`The travelling time is ${k} × ${span(d)}.`,
   steps:[['Find the travelling time.',`${k} × ${d} = ${k*d} min`],['Find the total time from arriving at the food centre.',`${d} + ${k*d} = ${total} min`],['Count on from the time she arrived.',`${pad(Math.floor(start/60))}:${pad(start%60)} + ${span(total)} = ${pad(Math.floor((start+total)/60)%24)}:${pad((start+total)%60)}`]],
   slips:[{value:`${pad(Math.floor((start+k*d)/60)%24)}:${pad((start+k*d)%60)}`,slip:'the dinner time was left out',say:'She also spent time having dinner before she travelled.'}]},
   [(start+k*d),(start+d+10),(start+total+15)].map(t=>`${pad(Math.floor(t/60)%24)}:${pad(t%60)}`));
 }
 const k=r.pick([2,3,4]),first=r.pick([20,25,30,35,40,45,50,60]),second=k*first,t0=r.int(7,10)*60+r.pick([0,15,30,45]),t1=t0+first+second;
 if(v===1)return m.ask({ask:`How many minutes did ${A} take to travel from Town A to Town B?`,answer:first,unit:'min',
  context:[`${A} left Town A at ${clock(t0)} and reached Town C at ${clock(t1)}. On the way, ${A} passed through Town B without stopping.`,`The journey from Town B to Town C took ${k===2?'twice':k+' times'} as long as the journey from Town A to Town B.`],
  clue:'Draw a bar for the first part. The second part is the same bar repeated. Divide the total time into equal units.',start:`Find the total time from ${clock(t0)} to ${clock(t1)}.`,
  steps:[['Find the total time.',`${clock(t0)} to ${clock(t1)} = ${span(first+second)}`],[`The first part is 1 unit and the second part is ${k} units. Find the number of units.`,`1 + ${k} = ${k+1} units`],['Find 1 unit.',`${first+second} ÷ ${k+1} = ${first} min`]],
  slips:[{value:second,slip:'the second part was found',say:'That is the time from Town B to Town C. The question asks about Town A to Town B.'},{value:(first+second)/2,slip:'the total was shared equally',say:`The second part is ${k===2?'twice':k+' times'} as long, not equal to the first.`}]});
 const unit=r.pick([10,15,20,25]),a=2*unit,b=unit;
 return m.ask({ask:`How long did ${A} take to walk from the library to the park?`,answer:b,unit:'min',
  context:[`${A} left home at ${clock(t0)}, walked to a library and then walked to a park. ${A} arrived at the park at ${clock(t0+a+b)}. ${A} did not stop at the library.`,`The walk from the library to the park took half as long as the walk from home to the library.`],
  clue:'The second walk is half of the first. So the first walk is 2 units and the second is 1 unit.',start:`Find the total time from ${clock(t0)} to ${clock(t0+a+b)}.`,
  steps:[['Find the total time.',`${clock(t0)} to ${clock(t0+a+b)} = ${span(a+b)}`],['The first walk is 2 units and the second is 1 unit. Find the number of units.',`2 + 1 = 3 units`],['Find 1 unit, the walk from the library to the park.',`${a+b} ÷ 3 = ${b} min`]],
  slips:[{value:a,slip:'the first walk was found',say:'That is the walk from home to the library. The question asks about the library to the park.'},{value:(a+b)/2,slip:'the total was shared equally',say:'The two walks are not equal.'}]});
}

function inAndOut(m:Maker){
 const r=m.r,v=m.variant(3);
 const BASES:[number,number][]=[[40,25],[50,20],[50,40],[60,25],[40,30],[50,30],[60,50],[80,50],[40,20],[60,40]];
 const x=m.until(()=>{const [l,w]=r.pick(BASES),inn=r.int(4,16)*r.pick([1,1.5]),out=r.int(1,6)*r.pick([1,1.5]),t=r.int(4,30);const cap=(inn-out)*t;return {l,w,inn,out,t,cap,h:cap*1000/(l*w)};},x=>x.inn>x.out&&Number.isInteger(x.cap)&&Number.isInteger(x.h)&&x.h>=15&&x.h<=100&&x.cap>=20);
 const {l,w,inn,out,t,cap,h}=x,dims=`An empty tank is ${l} cm long, ${w} cm wide and ${h} cm high.`;
 if(v===0)return m.ask({ask:'How many litres of water flowed in from Tap X each minute?',answer:inn,unit:'ℓ',
  context:[dims,`Tap X lets water into the tank. Water leaks out through Tap Y at ${plain(out)} litres per minute. Both taps were open all the time, and the tank was filled to the brim in ${t} minutes.`],
  clue:'The water that stayed in the tank is the water that came in less the water that went out.',start:`Find the capacity of the tank. Then find how much water stayed in each minute.`,
  steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³ = ${plain(cap)} litres`],['Find the net amount of water added each minute.',`${plain(cap)} ÷ ${t} = ${plain(cap/t)} litres`],['Add back the water that went out each minute.',`${plain(cap/t)} + ${plain(out)} = ${plain(inn)} litres`]],
  slips:[{value:cap/t,slip:'the water leaking out was ignored',say:`That is the water that stayed in each minute. Tap Y also let out ${plain(out)} litres each minute.`},{value:cap/t-out,slip:'the leak was taken away instead of added',say:'Tap X had to supply the water that stayed in and the water that left.'}]});
 if(v===1)return m.ask({ask:'How many minutes does it take to fill the tank to the brim?',answer:t,unit:'min',
  context:[dims,`Tap X lets in ${plain(inn)} litres of water per minute. Tap Y lets out ${plain(out)} litres of water per minute. Both taps are open all the time.`],
  clue:'Find how much water stays in the tank each minute. Then divide the capacity by it.',start:`Find the capacity of the tank in litres.`,
  steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³ = ${plain(cap)} litres`],['Find the net amount of water added each minute.',`${plain(inn)} − ${plain(out)} = ${plain(inn-out)} litres`],['Divide the capacity by this.',`${plain(cap)} ÷ ${plain(inn-out)} = ${t} min`]],
  slips:[{value:cap/inn,slip:'the water leaving was ignored',say:`Tap Y lets out ${plain(out)} litres each minute, so the tank fills more slowly.`},{value:cap/(inn+out),slip:'the two rates were added',say:'One tap lets water in and the other lets it out. Take away.'}]});
 const [a,b]=r.pick([[1,4],[1,3],[1,2],[2,5],[1,5]]),y=m.until(()=>({cap:r.int(8,40)*10,net:r.int(2,9)*2}),y=>y.cap*(b-a)/b%y.net===0&&y.cap%b===0&&y.cap*(b-a)/b/y.net>=4&&y.cap*(b-a)/b/y.net<=40);
 const rest=y.cap*(b-a)/b,tt=rest/y.net,i2=y.net+r.int(1,4),o2=i2-y.net;
 return m.ask({ask:'How many more minutes will it take to fill the tank?',answer:tt,unit:'min',
  context:[`A tank holds ${y.cap} litres of water. At first it was ${a}/${b} full.`,`Tap X lets in ${i2} litres per minute. A drain lets out ${o2} litres per minute. Both are turned on and stay on until the tank is full.`],
  clue:'Find the water still needed. Then find how much the amount of water in the tank grows each minute.',start:`The tank is ${a}/${b} full. Find the fraction that is still empty.`,
  steps:[['Find the water still needed.',`${b-a}/${b} × ${y.cap} = ${plain(rest)} litres`],['Find the net water added each minute.',`${i2} − ${o2} = ${y.net} litres`],['Divide.',`${plain(rest)} ÷ ${y.net} = ${tt} min`]],
  slips:[{value:y.cap*a/b/y.net,slip:'the water already in the tank was used',say:'That is the water already there. Use the water still needed.'},{value:rest/i2,slip:'the drain was ignored',say:`The drain lets out ${o2} litres each minute.`}]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-speed-midpoint',family:'speed:F002',from:[5208,4310],title:'Meeting point compared with the halfway point',objective:'Use the distance of a meeting point from the midpoint to find the time, the route or a speed.',skillIds:['P5.S.RATE.02'],make:midpoint},
 {id:'p6-speed-average-whole',family:'speed:F005',from:[86421,38498],title:'Average speed for a whole journey',objective:'Add the distances and the times of the stages, then divide the total distance by the total time.',skillIds:['P5.S.RATE.02'],make:average},
 {id:'p6-speed-after-meeting',family:'speed:F008',from:[97850,66498],title:'Using what happens after two travellers meet',objective:'Use what the travellers did before and after passing to find a time or a distance.',skillIds:['P5.S.RATE.02'],make:afterMeeting},
 {id:'p6-speed-units',family:'speed:F000',from:[86403,4309],title:'Speed, distance and time in different units',objective:'Change minutes, seconds, metres or centimetres so that speed, distance and time use matching units.',skillIds:['P5.S.RATE.02','P3.S.TIME.02'],make:units},
 {id:'p6-speed-journey-times',family:'speed:F001',from:[17087],title:'Journey times, distances and clock times',objective:'Find an arrival time or a distance from a speed and the time spent travelling.',skillIds:['P5.S.RATE.02','P3.S.TIME.03'],make:journey},
 {id:'p6-speed-overtake',family:'speed:F006',from:[43276,96862],title:'Catching up with a slower traveller',objective:'Find the head start, then divide it by how much the faster traveller gains each hour or minute.',skillIds:['P5.S.RATE.02'],make:overtake},
 {id:'p6-speed-opposing',family:'speed:F007',from:[83578],title:'Two travellers going towards each other',objective:'Use the sum of the speeds to find when and where two travellers meet.',skillIds:['P5.S.RATE.02'],make:opposing},
 {id:'p6-time-sum-difference',family:'time:F008',from:[54483,73620],title:'Two lengths of time from their total and difference',objective:'Take the difference from the total and share the rest equally to find the shorter time.',skillIds:['P3.S.TIME.02'],make:sumDifference},
 {id:'p6-speed-separation',family:'speed:F003',from:[13238,17067],title:'How far apart after different starts',objective:'Find how far each person has gone and compare the distances to find the gap or a speed.',skillIds:['P5.S.RATE.02'],make:separation},
 {id:'p6-time-equal-usage',family:'time:F007',from:[42447],title:'Sharing playing or using time equally',objective:'Find the total time of use of all the places together, then share it equally.',skillIds:['P5.S.RATE.02','P3.S.TIME.02'],make:equalUsage},
 {id:'p6-time-related-stages',family:'time:F004',from:[16785,55876],title:'Stages of a journey where one is a multiple of another',objective:'Use the way the stage times are related to find a time or the length of a stage.',skillIds:['P3.S.TIME.03','P6.S.RATIO.03'],make:relatedStages},
 {id:'p6-rate-in-and-out',family:'rate:F011',from:[43280,66503],title:'A tank with water coming in and going out',objective:'Use the net amount of water added each minute to find a flow rate, a time or a volume.',skillIds:['P5.S.RATE.02','P5.S.VOL.04'],make:inAndOut},
];
export default define(6,PATTERNS);
