import {define,type Maker,type Pattern} from './define';
import {figure,polar,table,type FigureItem,type Pt} from './figure';
import {NAMES,type Slip,type Step} from '../core/kit';

/** Time and age: timetables, age gaps, events at equal intervals, clock faces, a clock that drifts and timelines. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const TIME=['P3.S.TIME.02'],CLOCK24=['P3.S.TIME.02','P3.S.TIME.03'];
const pad=(n:number)=>String(n).padStart(2,'0');
/** 12-hour and 24-hour ways of writing minutes after midnight. */
const t12=(x:number)=>x===720?'12 noon':`${Math.floor(x/60)%12||12}.${pad(x%60)} ${x<720?'a.m.':'p.m.'}`;
const t24=(x:number)=>`${pad(Math.floor(x/60))} ${pad(x%60)}`;
const long=(x:number)=>x<60?`${x} min`:x%60?`${Math.floor(x/60)} h ${x%60} min`:`${x/60} h`;

const timetable=(m:Maker)=>{
 const v=m.variant(3),name=m.r.pick(NAMES);
 if(v===0){
  const set=m.until(()=>{
   const come=5*m.r.int(156,192),go=come+5*m.r.int(24,36);
   const rows=Array.from({length:4},()=>({start:come+5*m.r.int(-9,15),len:5*m.r.int(15,27)}));
   return {come,go,rows};
  },({come,go,rows})=>{
   const fits=rows.filter(r=>r.start>=come&&r.start+r.len<=go),early=rows.filter(r=>r.start<come&&r.start+r.len<=go),late=rows.filter(r=>r.start>=come&&r.start+r.len>go);
   return fits.length===1&&early.length>=1&&late.length>=1&&new Set(rows.map(r=>r.start)).size===4&&rows.every(r=>Math.abs(r.start+r.len-go)>=5);
  });
  const films=m.r.shuffle(['Sea Journey','The Lost Kite','Robot Friend','Space Farm','Little Dragon','Snow Day']).slice(0,4);
  const rows=set.rows.slice().sort((a,b)=>a.start-b.start),good=rows.findIndex(r=>r.start>=set.come&&r.start+r.len<=set.go),g=rows[good];
  return m.choose({ask:`Which film can ${name} watch from start to end?`,answer:films[good],
   context:[`${name} reaches the cinema at ${t12(set.come)} and must leave by ${t12(set.go)}.`],
   picture:table('Film times',['Film','Starts at','Length of film'],rows.map((r,i)=>[films[i],t12(r.start),long(r.len)])),
   clue:'A film must start after you arrive and end before you leave. Check both.',start:`Cross out the films that start before ${t12(set.come)}. Then find when each of the others ends.`,
   steps:[['Keep only the films that start after arriving.',`at or after ${t12(set.come)}`],['Add the length to the start time to find when the film ends.',`${t12(g.start)} + ${long(g.len)} = ${t12(g.start+g.len)}`],[`This is not later than ${t12(set.go)}, so the answer is this film.`,films[good]]],
   slips:rows.map((r,i)=>r.start<set.come?s(films[i],'a film that had already started was chosen',`That film starts before ${name} arrives.`):s(films[i],'a film that ends too late was chosen',`Work out when that film ends. It is after ${name} must leave.`)).filter(x=>x.value!==films[good])},films.filter((_,i)=>i!==good));
 }
 if(v===1){
  const shows=m.r.shuffle(['Puppet show','Magic show','Drum show','Story time','Art class','Science show']).slice(0,4);
  let at=60*m.r.int(12,14)+5*m.r.int(0,11);
  const rows=shows.map(n=>{const start=at,end=start+5*m.r.int(8,15);at=end+5*m.r.int(2,4);return {n,start,end};});
  const i=m.r.int(0,3),r=rows[i],when=r.start+5*m.r.int(1,(r.end-r.start)/5-1);
  return m.choose({ask:`Which show is on at ${t12(when)}?`,answer:r.n,
   context:[`${name} is at the children's centre. The timetable uses the 24-hour clock.`],
   picture:table('Shows today',['Show','Starts','Ends'],rows.map(x=>[x.n,t24(x.start),t24(x.end)])),
   clue:'For a p.m. time after 12 noon and before 1 p.m., keep the hour. For later p.m. hours, add 12.',start:`First write ${t12(when)} in 24-hour time.`,
   steps:[['Write the time in 24-hour time.',t24(when)],['Find the show that starts before this time and ends after it.',`${t24(r.start)} to ${t24(r.end)}`],['Name that show.',r.n]],
   slips:[]},shows.filter(n=>n!==r.n));
 }
 const ride=5*m.r.int(5,9),first=60*m.r.int(7,9)+5*m.r.int(0,11);
 const buses=[first];while(buses.length<5)buses.push(buses[buses.length-1]+5*m.r.int(3,6));
 const k=m.r.int(1,3),slack=5*m.r.int(0,Math.floor((buses[k+1]-buses[k]-1)/5)),by=buses[k]+ride+slack;
 return m.choose({ask:`What is the latest time ${name} can take the bus?`,answer:t12(buses[k]),
  context:[`${name} must reach the library by ${t12(by)}. The bus ride takes ${ride} minutes.`],
  picture:table('Buses to the library',['Bus','Leaves at'],buses.map((b,i)=>[i+1,t12(b)])),
  clue:'Work backwards from the time you must arrive.',start:`Take ${ride} minutes away from ${t12(by)}.`,
  steps:[['Find the latest time to leave.',`${t12(by)} − ${ride} min = ${t12(by-ride)}`],[`Choose the last bus that leaves at or before this time.`,t12(buses[k])]],
  slips:[s(t12(buses[k+1]),'a bus that arrives too late was chosen',`Add the ${ride}-minute ride to that bus time. You would be late.`),s(t12(buses[k-1]),'an earlier bus was chosen','That bus works, but a later one still arrives in time.')]},[t12(buses[k-1]),t12(buses[k+1]),t12(buses[k===1?3:k-2])]);
};

const ages=(m:Maker)=>{
 const v=m.variant(3),name=m.r.pick(NAMES),rel=m.r.pick(['mother','father','aunt','uncle']);
 if(v===0){
  const child=m.r.int(5,11),gap=m.r.int(22,34),then=child+m.r.int(4,20),old=child+gap;
  return m.ask({ask:`How old will ${name}'s ${rel} be when ${name} is ${then} years old?`,answer:then+gap,unit:'years old',
   context:[`${name} is ${child} years old now. ${name}'s ${rel} is ${old} years old now.`],
   clue:'The difference between their ages never changes.',start:`Find how much older the ${rel} is: ${old} and ${child}.`,
   steps:[['Find the difference in their ages.',`${old} − ${child} = ${gap}`],[`Add it to ${name}'s later age.`,`${then} + ${gap} = ${then+gap}`]],
   slips:[s(old+then,'the two ages were added','Find how many years pass for one, then add the same to the other.'),s(then-child,'the number of years that pass was given',`That is how many years pass. Add it to the ${rel}'s age now.`),s(gap,'the difference in ages was given','That is the gap. Add it to the later age.')]});
 }
 const past=v===2,[k,part]=m.r.pick([[2,'half'],[3,'one third'],[4,'one quarter']] as [number,string][]);
 const set=m.until(()=>{const unit=m.r.int(Math.ceil(20/(k-1)),Math.floor(40/(k-1))),shift=m.r.int(5,k===2?18:9),child=past?unit+shift:unit-shift,gap=(k-1)*unit;return {unit,shift,child,gap,old:child+gap};},x=>x.child>=2&&x.child<=40&&x.old<=70);
 const {unit,shift,child,gap,old}=set;
 return m.ask({ask:past?`How many years ago was ${name}'s age ${part} of the ${rel}'s age?`:`In how many years will ${name}'s age be ${part} of the ${rel}'s age?`,answer:shift,unit:'years',
  context:[`${name} is ${child} years old. ${name}'s ${rel} is ${old} years old.`],
  clue:`The age difference stays the same. When ${name}'s age is ${part} of the ${rel}'s age, ${name} has 1 unit and the ${rel} has ${k} units.`,
  start:`Find the difference between ${old} and ${child}. It is the same as ${k-1} ${k===2?'unit':'units'} at that time.`,
  steps:[['Find the difference in their ages.',`${old} − ${child} = ${gap}`],['At that time the difference is this many units.',`${k} − 1 = ${k-1} ${k===2?'unit':'units'}`],[`Find 1 unit, which is ${name}'s age at that time.`,k===2?`1 unit = ${gap}`:`${gap} ÷ ${k-1} = ${unit}`],
   [past?`Take that age away from ${name}'s age now.`:`Take away ${name}'s age now.`,past?`${child} − ${unit} = ${shift}`:`${unit} − ${child} = ${shift}`]],
  slips:[s(unit,`${name}'s age at that time was given`,'That is the age at that time. Find how many years away it is from now.'),s(gap,'the difference in ages was given','That is the gap. Use it to find 1 unit.')]});
};

const events=(m:Maker)=>{
 const v=m.variant(3),[thing,place,go]=m.r.pick([['ferry','a pier','leaves'],['bus','a bus stop','leaves'],['train','a station','leaves'],['shuttle bus','a hotel','leaves']]);
 const gap=m.r.pick([6,8,10,12,15,20]),first=60*m.r.int(6,10)+m.r.pick([0,15,30,45]),plural=thing==='ferry'?'ferries':thing.endsWith('bus')?thing+'es':thing+'s';
 if(v<2){
  const gaps=m.r.int(4,12),last=first+gaps*gap,extra=v===1?m.r.int(1,gap-1):0,end=last+extra,n=gaps+1;
  return m.ask({ask:`How many ${plural} leave from ${t12(first)} to ${t12(end)}? Count a ${thing} that leaves at either of these times.`,answer:n,unit:plural,
   context:[`A ${thing} ${go} ${place} every ${gap} minutes. The first one ${go} at ${t12(first)}.`],
   clue:'Count the intervals first. There is one more departure than there are intervals.',start:`Find how many minutes there are from ${t12(first)} to ${t12(end)}.`,
   steps:[['Find the length of time.',`${t12(first)} to ${t12(end)} is ${end-first} min`],['Find how many whole intervals fit.',extra?`${end-first} ÷ ${gap} = ${gaps} remainder ${extra}`:`${end-first} ÷ ${gap} = ${gaps}`],[`Add 1 for the first ${thing}.`,`${gaps} + 1 = ${n}`]],
   slips:[s(gaps,`the first ${thing} was not counted`,`You counted the intervals. The ${thing} at ${t12(first)} counts too.`),s(gaps+2,'one too many was counted','Check the last time. Only count departures up to it.')]});
 }
 const n=m.r.int(5,12),start=60*m.r.int(11,17)+m.r.pick([0,10,20,30,40,50]),at=start+(n-1)*gap,ord=`${n}th`;
 return m.choose({ask:`At what time does the ${ord} ${thing} leave? Give your answer in 24-hour time.`,answer:t24(at),
  context:[`A ${thing} ${go} ${place} every ${gap} minutes. The first one ${go} at ${t12(start)}.`],
  clue:'From the 1st departure to a later one, there is one interval fewer than the number of departures.',start:`Find how many intervals come before the ${ord} ${thing}.`,
  steps:[['Count the intervals.',`${n} − 1 = ${n-1}`],['Find the time for them.',`${n-1} × ${gap} = ${(n-1)*gap} min`],['Add this to the first time, in 24-hour time.',`${t24(start)} + ${long((n-1)*gap)} = ${t24(at)}`]],
  slips:[s(t24(at+gap),'one interval too many was added',`Before the ${ord} ${thing} there are ${n-1} intervals, not ${n}.`),s(t24(at-gap),'one interval too few was added',`Count again: there are ${n-1} intervals.`)]},[t24(at+gap),t24(at-gap),t24(at-720)]);
};

/** Four clock faces, A to D, each showing its own time (minutes after 12). */
function clocks(times:number[]):FigureItem[]{
 const items:FigureItem[]=[],centres:Pt[]=[[0,0],[9,0],[0,-9.6],[9,-9.6]];
 times.forEach((x,i)=>{
  const c=centres[i],h=90-x/2,min=90-(x%60)*6;
  items.push({k:'circle',c,r:3.9});
  for(let n=1;n<=12;n++){items.push({k:'line',p:[polar(c,3.5,90-30*n),polar(c,3.9,90-30*n)],thin:true});if(n%3===0)items.push({k:'text',at:polar(c,2.9,90-30*n),t:String(n)});}
  items.push({k:'poly',p:[polar(c,.22,h+90),polar(c,1.8,h),polar(c,.22,h-90),polar(c,.3,h+180)],fill:'shade'},{k:'line',p:[c,polar(c,2.5,min)]},{k:'dot',at:c},
   {k:'text',at:[c[0],c[1]-4.5],t:`Clock ${'ABCD'[i]}`,dy:-4});
 });
 return items;
}
const clockChoice=(m:Maker)=>{
 const v=m.variant(3),name=m.r.pick(NAMES);
 const spec=m.until(()=>{
  const target=60*m.r.int(2,10)+5*m.r.int(1,11),h=Math.floor(target/60),mm=target%60;
  const swapped=60*((mm/5)%12)+(h%12)*5;
  const times=[target,target+60,60*h+(mm+30)%60,swapped];
  return {target,times};
 },({times})=>times.every((a,i)=>times.every((b,j)=>i===j||Math.abs(a%720-b%720)>=20)));
 const {target,times}=spec,order=m.r.shuffle([0,1,2,3]),shown=order.map(i=>times[i]),letter=(i:number)=>`Clock ${'ABCD'[order.indexOf(i)]}`;
 const clock=(x:number)=>t12(x).replace(/ [ap]\.m\.$/,'');
 let context:string[],steps:Step[],start:string;
 if(v===0){
  const d=m.r.pick([35,45,50,75,80,95,105]),from=target-d;
  context=[`${name} starts reading at ${clock(from)} and reads for ${long(d)}.`];start=`Count on ${long(d)} from ${clock(from)}.`;
  steps=[['Add the time spent to the start time.',`${clock(from)} + ${long(d)} = ${clock(target)}`]];
 }else if(v===1){
  const a=m.r.pick([20,25,30,40]),b=m.r.pick([15,35,45,50]),from=target-a-b;
  context=[`${name} starts at ${clock(from)}. ${name} swims for ${a} minutes and then has a snack for ${b} minutes.`];start=`Add the two times to ${clock(from)}, one after the other.`;
  steps=[['Add the first time.',`${clock(from)} + ${a} min = ${clock(from+a)}`],['Add the second time.',`${clock(from+a)} + ${b} min = ${clock(target)}`]];
 }else{
  const d=m.r.pick([25,35,40,45,55,70]),to=target+d;
  context=[`${name} walked for ${long(d)} and reached home at ${clock(to)}.`];start=`Count back ${long(d)} from ${clock(to)}.`;
  steps=[['Take the walking time away from the arrival time.',`${clock(to)} − ${long(d)} = ${clock(target)}`]];
 }
 const mm=target%60,h=Math.floor(target/60);
 steps.push([`At ${clock(target)}, the long hand points at ${mm/5} and the short hand is between ${h} and ${h%12+1}.`,letter(0)]);
 const ask=v===2?`Which clock shows the time ${name} started walking?`:`Which clock shows the time when ${name} finishes?`;
 return m.choose({ask,answer:letter(0),context,
  picture:figure(`Four clock faces. Each has a mark at every hour. The short hand is filled and the long hand is a single line. ${shown.map((x,i)=>`Clock ${'ABCD'[i]}: the long hand points at ${(x%60)/5||12}, the short hand is ${x%60?`between ${Math.floor(x/60)%12||12} and ${Math.floor(x/60)%12+1}`:`at ${Math.floor(x/60)%12||12}`}.`).join(' ')}`,clocks(shown)),
  clue:'Find the time first. The long hand shows the minutes and the short hand shows the hour.',start,steps,
  slips:[s(letter(1),'a clock one hour out was chosen','Look at the short hand. It is one hour later than it should be.'),s(letter(3),'the two hands were mixed up','The long hand shows minutes and the short hand shows hours.')]},[1,2,3].map(letter));
};

const drift=(m:Maker)=>{
 const v=m.variant(3),gains=v!==1,g=m.r.pick([2,3,4,5,10]),h=m.r.int(3,8),set=60*m.r.int(6,9),rate=gains?60+g:60-g;
 const real=set+60*h,shown=set+rate*h,who=m.r.pick(NAMES),verb=gains?'gains':'loses';
 const context=[`${who}'s clock ${verb} ${g} minutes in every hour.`,`It was set to the correct time at ${t12(set)}.`];
 const clue=`In 1 real hour the clock moves ${rate} minutes, not 60 minutes.`;
 if(v===2){
  return m.choose({ask:`What time does the clock show when the correct time is ${t12(real)}?`,answer:t12(shown),context,clue,start:`Count the real hours from ${t12(set)} to ${t12(real)}.`,
   steps:[['Count the real hours.',`${t12(set)} to ${t12(real)} = ${h} hours`],['Find the total time gained.',`${h} × ${g} = ${h*g} min`],['Add the time gained to the correct time.',`${t12(real)} + ${long(h*g)} = ${t12(shown)}`]],
   slips:[s(t12(real-h*g),'the gain was taken away','A clock that gains shows a later time than the correct one.'),s(t12(real+g),'the gain was counted for one hour only',`The clock gains ${g} minutes in each of the ${h} hours.`)]},[t12(real-h*g),t12(real+g),t12(shown+g)]);
 }
 return m.choose({ask:`The clock now shows ${t12(shown)}. What is the correct time?`,answer:t12(real),context,clue,start:`Find how many minutes the clock has moved since ${t12(set)}. Then see how many lots of ${rate} minutes that is.`,
  steps:[['Find the time the clock has moved.',`${t12(set)} to ${t12(shown)} = ${rate*h} min`],['Each real hour moves the clock this much.',`60 ${gains?'+':'−'} ${g} = ${rate} min`],['Find the number of real hours.',`${rate*h} ÷ ${rate} = ${h}`],['Add the real hours to the setting time.',`${t12(set)} + ${h} h = ${t12(real)}`]],
  slips:[s(t12(gains?shown-g:shown+g),`only one hour of ${gains?'gain':'loss'} was corrected`,`The clock is wrong by ${g} minutes for every hour, not just once.`),s(t12(gains?shown+h*g:shown-h*g),'the correction went the wrong way',`A clock that ${verb} shows a ${gains?'later':'earlier'} time than the correct one.`)]},
  [t12(gains?shown-g:shown+g),t12(gains?shown+h*g:shown-h*g),t12(shown)]);
};

const timeline=(m:Maker)=>{
 const v=m.variant(2),step=v?30:60,from=v?60*m.r.int(11,15):60*m.r.int(8,13),to=from+10*step;
 const marks=m.until(()=>m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,4),x=>x.some(d=>from+d*step>=780));
 const names=['P','Q','R','S'],at=marks.slice().sort((a,b)=>a-b),i=m.r.pick([0,1,2,3].filter(j=>from+at[j]*step>=780)),target=from+at[i]*step;
 const items:FigureItem[]=[{k:'line',p:[[0,0],[10,0]]}];
 for(let d=0;d<=10;d++)items.push({k:'line',p:[[d,-.25],[d,.25]],thin:true});
 at.forEach((d,j)=>items.push({k:'dot',at:[d,0]},{k:'text',at:[d,0],t:names[j],dy:22}));
 items.push({k:'text',at:[0,0],t:t24(from),dy:-24},{k:'text',at:[10,0],t:t24(to),dy:-24});
 const each=v?'30 minutes':'1 hour';
 return m.choose({ask:`Which point shows ${t12(target)}?`,answer:names[i],
  context:['The timeline uses the 24-hour clock. It is divided into equal parts.'],
  picture:figure(`A timeline from ${t24(from)} to ${t24(to)} divided into 10 equal parts. ${at.map((d,j)=>`${names[j]} is at mark ${d}`).join(', ')}, counting the start as mark 0.`,items),
  clue:'Change the time to 24-hour time, then find how much time each part stands for.',start:`Find the time from ${t24(from)} to ${t24(to)} and share it into 10 parts.`,
  steps:[['Find the value of one part.',`${long(10*step)} ÷ 10 = ${each}`],['Write the time in 24-hour time.',t24(target)],['Count the parts from the start.',`${at[i]} parts from ${t24(from)}`],['Name the point there.',names[i]]],
  slips:[]},names.filter((_,j)=>j!==i));
};

const PATTERNS:Pattern[]=[
 {id:'p4-timetable-choose',family:'read:p4-009',from:[101452,41768],title:'Choose from a timetable to fit the time',objective:'Read a timetable and pick the film, show or bus that fits the given times.',skillIds:CLOCK24,make:timetable},
 {id:'p4-age-fraction-gap',family:'read:p4-032',from:[111113,113429],title:'Ages at another time, using the age gap',objective:'Use the age difference, which never changes, to find an age or a number of years.',skillIds:['P4.S.FRAC.03','P3.S.AS.01'],make:ages},
 {id:'p4-events-in-window',family:'read:p4-074',from:[39168,113539],title:'Count departures that come at equal intervals',objective:'Count departures in a period, or find when a later one leaves, using the gaps between them.',skillIds:CLOCK24,make:events},
 {id:'p4-clock-face-choose',family:'read:p4-075',from:[115688,107559],title:'Find a time, then pick the clock that shows it',objective:'Work out a time from durations and match it to the correct clock face.',skillIds:TIME,make:clockChoice},
 {id:'p4-clock-gains-loses',family:'read:p4-112',from:[57820],title:'A clock that gains or loses every hour',objective:'Find the correct time from a clock that goes wrong by the same amount each hour.',skillIds:CLOCK24,make:drift},
 {id:'p4-timeline-mark-time',family:'read:p4-113',from:[115906],title:'Find a time on a timeline',objective:'Use the equal parts of a timeline to find where a time belongs.',skillIds:CLOCK24,make:timeline},
];
export default define(4,PATTERNS);
