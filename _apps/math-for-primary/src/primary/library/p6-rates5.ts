import {define,type Pattern} from './define';
import {figure,table,polar} from './figure';
import {gcd,lcm,num,plain,two,type Slip} from '../core/kit';

const sl=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const P=(id:string,family:string,from:number[],title:string,objective:string,skillIds:string[],make:Pattern['make']):Pattern=>({id:'p6-rates5-'+id,family,from,title,objective,skillIds,make});
/** A time in minutes after midnight: 9 a.m., 12 noon, 1.30 p.m. */
const clock=(t:number)=>{const h=Math.floor(t/60)%24,mm=t%60,h12=((h+11)%12)+1;return mm===0&&h===12?'12 noon':`${h12}${mm?'.'+String(mm).padStart(2,'0'):''} ${h<12?'a.m.':'p.m.'}`;};
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const nth=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','11th','12th'];
const span=(min:number)=>{const h=Math.floor(min/60),r=min%60;return [h?`${h} ${h===1?'hour':'hours'}`:'',r?`${r} ${r===1?'minute':'minutes'}`:''].filter(Boolean).join(' ');};

/** Daily parts for each pair, chosen so that every pair time and the final time are whole numbers. */
function pairSets(chain:boolean){
 const out:{N:number;pairs:number[];use:number}[]=[],seen=new Set<string>();
 for(const N of [24,36,40,48,60,72,120])for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)for(let c=1;c<=10;c++)for(let d=1;d<=(chain?10:1);d++){
  const pairs=chain?[a+b,b+c,c+d]:[a+b,b+c,a+c],use=chain?a+d:a+b+c,times=pairs.map(x=>N/x),key=`${times}:${N/use}`;
  if(seen.has(key)||!times.every(t=>Number.isInteger(t)&&t>1&&t<=30)||new Set(times).size!==3)continue;
  if(chain?![2,3].some(k=>(k*N)%use===0&&k*N/use!==N)||pairs.includes(use):N%use!==0||N/use<2)continue;
  seen.add(key);out.push({N,pairs,use});
 }
 return out;
}
const TAPS=pairSets(false),PUZZLE=pairSets(true);

const PATTERNS:Pattern[]=[
 P('round-track','read:p6-010',[98815,98842],'Meeting again and again on a round track','Use how far two runners must cover between meetings on a circular track to find a time or a distance.',['P5.S.RATE.02'],m=>{
  const v=m.variant(3),[a,b]=two(m.r),n=m.r.int(2,4);
  const z=m.until(()=>{const L=m.r.pick([200,300,400,600]),va=m.r.int(12,30)*10,vb=m.r.int(10,28)*10,gap=v===0?L/2+(n-1)*L:n*L,rate=v===2?va-vb:va+vb,t=gap/rate;return {L,va,vb,gap,rate,t,d:va*t};},w=>w.va!==w.vb&&w.rate>0&&Number.isInteger(w.t*10)&&w.t>=2&&w.t!==n&&w.t<=40&&w.d!==w.L&&w.d!==w.L/2&&Number.isInteger(w.d)&&(v!==2||w.va-w.vb>=20));
  const {L,va,vb,gap,rate,t,d}=z;
  const pic=(far:boolean)=>figure(`A circular track ${L} m long. ${far?`${a} starts at X and ${b} starts at Y, at the opposite end of a diameter.`:`${a} and ${b} both start at X.`}`,[{k:'circle',c:[0,0],r:10},{k:'dot',at:polar([0,0],10,180)},{k:'text',at:polar([0,0],10,180),t:'X',dx:-14},...(far?[{k:'dot' as const,at:polar([0,0],10,0)},{k:'text' as const,at:polar([0,0],10,0),t:'Y',dx:14}]:[]),{k:'text',at:[0,0],t:`${L} m track`}]);
  if(v===0)return m.ask({ask:`How far had ${a} run when they met for the ${nth[n]} time?`,answer:d,unit:'m',picture:pic(true),
   context:[`A circular running track is ${L} m long. ${a} starts at X and ${b} starts at Y, on opposite sides of the track.`,`They start at the same time and run in opposite directions. ${a} runs at ${va} m/min and ${b} runs at ${vb} m/min.`],
   clue:'Running towards each other, they close the gap together. The first meeting needs only half a lap between them.',start:`Before the first meeting they cover ${L/2} m together. Each later meeting needs one more lap of ${L} m.`,
   steps:[['Find the distance they cover together.',`${L/2} + ${n-1} × ${L} = ${num(gap)} m`],['Find how far they cover together in 1 minute.',`${va} + ${vb} = ${rate} m`],['Find the time.',`${num(gap)} ÷ ${rate} = ${plain(t)} min`],[`Find how far ${a} ran.`,`${va} × ${plain(t)} = ${num(d)} m`]],
   slips:[sl(va*n*L/rate,'a full lap was used for the first meeting','They start half a lap apart, so the first meeting needs only half a lap.'),sl(vb*t,'the other runner’s distance was given',`That is how far ${b} ran. Find how far ${a} ran.`)]});
  const same=v===2;
  return m.ask({ask:same?`After how many minutes did ${a} pass ${b} for the ${nth[n]} time?`:`After how many minutes did they meet for the ${nth[n]} time?`,answer:t,unit:'min',picture:pic(false),
   context:[`A circular running track is ${L} m long. ${a} and ${b} start at X at the same time and run in ${same?'the same direction':'opposite directions'}.`,`${a} runs at ${va} m/min and ${b} runs at ${vb} m/min.`],
   clue:same?'Running the same way, the faster runner must gain one whole lap for each time of passing.':'Running in opposite directions, they cover one whole lap between them before each meeting.',start:same?`Find how many metres ${a} gains on ${b} in 1 minute.`:'Find how many metres they cover together in 1 minute.',
   steps:[[same?`${a} must gain ${n} laps.`:`Together they must cover ${n} laps.`,`${n} × ${L} = ${num(gap)} m`],[same?'Find the distance gained each minute.':'Find the distance covered together each minute.',`${va} ${same?'−':'+'} ${vb} = ${rate} m`],['Find the time.',`${num(gap)} ÷ ${rate} = ${plain(t)} min`]],
   slips:[sl(L/rate,'only one lap was used',`That is the time for one lap. The question asks about the ${nth[n]} time.`),sl(n*L/va,'only one runner’s speed was used','Both runners are moving. Use both speeds.')]});
 }),

 P('deadline','read:p6-011',[40331,40332],'Be there in time','Work back from a deadline, or test each choice, to pick the journey that arrives in time.',['P3.S.TIME.02','P3.S.TIME.03'],m=>{
  const v=m.variant(2),[who]=two(m.r);
  if(!v){
   const z=m.until(()=>{const first=m.r.int(72,84)*5,deps=[first];for(let i=0;i<4;i++)deps.push(deps[i]+m.r.int(4,9)*5);const ride=m.r.int(5,11)*5,walk=m.r.int(2,6)*2,i=m.r.int(1,3),by=deps[i]+ride+walk+m.r.int(0,3)*2;return {deps,ride,walk,i,by};},w=>w.deps[w.i+1]+w.ride+w.walk>w.by);
   const {deps,ride,walk,i,by}=z,best=deps[i];
   return m.choose({ask:`At what time does the latest train that ${who} can take leave?`,answer:clock(best),
    context:[`${who} must reach the check-in counter at the airport by ${clock(by)}. The train ride to the airport takes ${ride} minutes. The walk from the airport station to the counter takes ${walk} minutes.`],
    picture:table('Trains to the airport',['Train','Leaves at'],deps.map((d,k)=>[k+1,clock(d)])),
    clue:'Work backwards from the time you must arrive.',start:`Take the walk of ${walk} minutes and the ride of ${ride} minutes away from ${clock(by)}.`,
    steps:[['Find the latest time to reach the airport station.',`${walk} minutes before ${clock(by)} is ${clock(by-walk)}`],['Find the latest time the train can leave.',`${ride} minutes before ${clock(by-walk)} is ${clock(by-walk-ride)}`],['Pick the last train that leaves no later than this.',clock(best)]]},deps.filter((_,k)=>k!==i).map(clock),4);
  }
  const WAYS=['Bus A','Bus B','Train','Cycling'];
  const z=m.until(()=>{const start=m.r.int(84,96)*5,legs=WAYS.map(w=>w==='Cycling'?[0,m.r.int(25,60),m.r.int(2,5)]:[m.r.int(3,15),m.r.int(10,40),m.r.int(2,12)]),tot=legs.map(l=>l[0]+l[1]+l[2]),s=[...tot].sort((a,b)=>a-b),limit=s[0]+m.r.int(0,Math.max(0,s[1]-s[0]-1));return {start,legs,tot,s,limit,i:tot.indexOf(s[0])};},w=>w.s[1]-w.s[0]>=2&&w.limit>=20);
  const {start,legs,tot,s,limit,i}=z;
  return m.choose({ask:`Which way of travelling gets ${who} to school in time?`,answer:WAYS[i],
   context:[`${who} leaves home at ${clock(start)} and must reach school by ${clock(start+limit)}. The table shows four ways to get there.`],
   picture:table('Minutes for each part of the journey',['Way','Walk or wait first','Ride','Walk after'],WAYS.map((w,k)=>[w,...legs[k]])),
   clue:'Add all the parts for each way, then compare with the time you have.',start:`Find how many minutes there are from ${clock(start)} to ${clock(start+limit)}.`,
   steps:[['Find the time available.',`${clock(start)} to ${clock(start+limit)} = ${limit} minutes`],['Add the parts for each way.',WAYS.map((w,k)=>`${w}: ${legs[k].join(' + ')} = ${tot[k]}`).join('; ')],[`Only one total is not more than ${limit} minutes.`,`${WAYS[i]}: ${s[0]} minutes`]]},WAYS.filter((_,k)=>k!==i));
 }),

 P('same-output','read:p6-045',[26002,1732],'Same amount of work, different speeds','Use the link between time and rate when two machines or workers finish the same amount of work.',['P6.S.RATIO.04','P5.S.RATE.02'],m=>{
  const v=m.variant(3);
  if(v<2){
   const z=m.until(()=>{const a=m.r.int(2,9),b=m.r.int(a+1,v?12:15),u=m.r.int(1,6),g=gcd(a,b);return {a,b,u,g,d:(b-a)*u/g};},w=>w.d>=2&&w.b/w.g*w.u<=60);
   const scale=v?1:m.r.pick([5,10]),a=z.a*scale,b=z.b*scale,ra=z.b/z.g*z.u,rb=z.a/z.g*z.u,d=ra-rb,each=ra*a,t=m.r.int(3,9);
   const context=[v?`Machine A and Machine B each print the same number of cards. The table shows the time each machine takes. Machine A prints ${d} more cards each minute than Machine B.`:`Machine A and Machine B each printed the same number of cards. Machine A took ${a} minutes and Machine B took ${b} minutes. Machine A printed ${d} more cards each minute than Machine B.`];
   const steps:[string,string][]=[['For the same number of cards, the rates are in the opposite order to the times.',`Rate of A : rate of B = ${b} : ${a} = ${z.b/z.g} : ${z.a/z.g}`],['Find 1 unit of rate.',`${z.b/z.g-z.a/z.g} units = ${d}, so 1 unit = ${z.u}`],['Find the rates.',`A: ${ra} cards a minute. B: ${rb} cards a minute`]];
   return m.ask({ask:v?`Both machines start together. How many cards do they print altogether in ${t} minutes?`:'How many cards did the two machines print altogether?',answer:v?(ra+rb)*t:2*each,unit:'cards',context,
    ...(v?{picture:table('Time to print the same number of cards',['Machine','Minutes'],[['A',a],['B',b]])}:{}),
    clue:'For the same amount of work, a shorter time means a faster rate. The two rates are in the opposite order to the two times.',start:`Compare the times ${a} and ${b}. Turn the ratio round to get the ratio of the rates.`,
    steps:[...steps,v?['Find how many both print in the time.',`(${ra} + ${rb}) × ${t} = ${num((ra+rb)*t)}`]:['Find how many each printed, then add.',`${ra} × ${a} = ${num(each)} and ${num(each)} + ${num(each)} = ${num(2*each)}`]],
    slips:v?[sl(d*t,'only the difference was used','That is how many more cards A prints. Add the cards from both machines.'),sl(ra*t,'only one machine was counted','Add the cards from Machine B too.')]:[sl(each,'only one machine was counted','That is what one machine printed. There are two machines.'),sl(d*(a+b),'the difference was multiplied by both times','The extra cards each minute is a difference. Find each machine’s rate first.')]});
  }
  const z=m.until(()=>{const slow=m.r.int(4,20)*5,fast=slow+m.r.int(1,8)*5,late=m.r.int(1,4),early=m.r.int(1,4),D=(fast*early+slow*late)/(fast-slow);return {slow,fast,late,early,D,N:slow*(D+late)};},w=>Number.isInteger(w.D)&&w.D>w.early+1&&w.D<=40);
  const {slow,fast,late,early,D,N}=z,[who]=two(m.r),gap=late+early,units=fast/gcd(fast,slow),su=slow/gcd(fast,slow),one=gap/(units-su);
  return m.ask({ask:`How many badges did ${who} have to make?`,answer:N,unit:'badges',
   context:[`${who} has to make some badges by a certain day. By making ${slow} badges a day, ${who} would finish ${late} ${late===1?'day':'days'} late. By making ${fast} badges a day, ${who} would finish ${early} ${early===1?'day':'days'} early.`],
   clue:'The number of badges is the same, so the number of days is in the opposite order to the daily rate.',start:`The two plans are ${late} + ${early} = ${gap} days apart. Compare the rates ${slow} and ${fast}.`,
   steps:[['Days are in the opposite order to the rates.',`Days at ${slow} : days at ${fast} = ${fast} : ${slow} = ${units} : ${su}`],['Find 1 unit of days.',units-su===1?`1 unit = ${gap} days`:`${units-su} units = ${gap} days, so 1 unit = ${plain(one)} days`],['Find the days needed at the slower rate.',`${units} × ${plain(one)} = ${D+late} days`],['Find the number of badges.',`${slow} × ${D+late} = ${num(N)}`]],
   slips:[sl(slow*D,'the days for the deadline were used',`At ${slow} a day, ${who} needs ${late} more than the days allowed.`),sl((fast-slow)*gap,'the rate difference was multiplied by the day difference','These two differences do not belong together. Compare the days using the ratio of the rates.')]});
 }),

 P('nth-time','read:p6-047',[44641,15268],'The time of the last one','Count the gaps between equally spaced events to find a clock time.',['P3.S.TIME.02','P5.S.RATE.02'],m=>{
  const v=m.variant(2),[who]=two(m.r);
  if(!v){const g=m.r.pick([8,10,12,15,20,25]),n=m.r.int(5,12),first=m.r.int(24,120)*5+240,t=first+(n-1)*g;
   return m.choose({ask:`At what time does the ${nth[n]} shuttle bus leave?`,answer:clock(t),context:[`Shuttle buses leave a station every ${g} minutes. The first bus leaves at ${clock(first)}.`],
    clue:'Count the gaps between the buses, not the buses.',start:`The first bus is already there at ${clock(first)}. Count the gaps from the first bus to the ${nth[n]}.`,
    steps:[['Find the number of gaps.',`${n} − 1 = ${n-1}`],['Find the total time of the gaps.',`${n-1} × ${g} = ${(n-1)*g} minutes`],['Add this to the first time.',`${clock(first)} + ${span((n-1)*g)} = ${clock(t)}`]]},[clock(t+g),clock(t-g),clock(t+2*g)],4);}
  const dose=m.r.pick([5,10]),n=m.r.int(4,6),h=m.r.pick([2,3]),first=m.r.int(6,8)*60,t=first+(n-1)*h*60;
  return m.choose({ask:`At what time did ${who} take the last dose?`,answer:clock(t),context:[`A bottle had ${dose*n} ml of medicine. ${who} took ${dose} ml every ${h} hours until the bottle was empty. ${who} took the first dose at ${clock(first)}.`],
   clue:'First find how many doses there are. The gaps between doses are one fewer than the doses.',start:`Divide ${dose*n} ml by ${dose} ml to find the number of doses.`,
   steps:[['Find the number of doses.',`${dose*n} ÷ ${dose} = ${n}`],['Find the number of gaps.',`${n} − 1 = ${n-1}`],['Find the time of the gaps.',`${n-1} × ${h} = ${(n-1)*h} hours`],['Count on from the first dose.',`${clock(first)} + ${(n-1)*h} hours = ${clock(t)}`]]},[clock(t+h*60),clock(t-h*60),clock(t+60)],4);
 }),

 P('pairs-work','read:p6-080',[83267,84170],'Working in pairs','Use the time each pair takes to find the time for a new group.',['P5.S.RATE.02','P6.S.FRAC.02'],m=>{
  const v=m.variant(2);
  const z=m.r.pick(v?PUZZLE:TAPS);
  const {N,pairs,use}=z,[x,y,q]=pairs.map(r=>N/r),jobs=v?m.until(()=>m.r.int(2,3),k=>(k*N)%use===0&&k*N/use!==N):1,ans=jobs*N/use;
  if(!v)return m.ask({ask:'How many hours will the three taps take to fill the empty tank when they are all turned on?',answer:ans,unit:'h',
   context:[`Taps A and B together fill an empty tank in ${x} hours. Taps B and C together fill it in ${y} hours. Taps A and C together fill it in ${q} hours.`],
   clue:'Give the tank a number of equal parts that all three times divide exactly. Add the three pairs; each tap is counted twice.',start:`Let the tank hold ${N} parts. How many parts does each pair fill in 1 hour?`,
   steps:[[`Let the tank be ${N} parts. Find the parts each pair fills in 1 hour.`,`A and B: ${pairs[0]}. B and C: ${pairs[1]}. A and C: ${pairs[2]}`],['Add them. This counts each tap twice.',`${pairs[0]} + ${pairs[1]} + ${pairs[2]} = ${2*use}`],['Halve to get all three taps once.',`${2*use} ÷ 2 = ${use}`],['Find the time.',`${N} ÷ ${use} = ${ans} hours`]],
   slips:[sl(N/(2*use),'the taps were counted twice','Each tap appears in two pairs. Halve the total rate first.'),sl((x+y+q)/3,'the times were averaged','Times cannot be averaged. Work with how much is filled in 1 hour.')]});
  return m.ask({ask:`How many days will Ali and Devi take to do ${jobs} such jigsaw puzzles together?`,answer:ans,unit:'days',
   context:[`Ali and Ben finish a jigsaw puzzle in ${x} days. Ben and Cara finish the same puzzle in ${y} days. Cara and Devi finish it in ${q} days. Each person always works at the same rate.`],
   clue:'Give the puzzle a number of equal parts that all three times divide. Then add and subtract the daily parts to leave only the two you want.',start:`Let the puzzle have ${N} parts. Find how many parts each pair does in a day.`,
   steps:[[`Let one puzzle be ${N} parts. Find the parts done in a day.`,`Ali and Ben: ${pairs[0]}. Ben and Cara: ${pairs[1]}. Cara and Devi: ${pairs[2]}`],['Take away the Ben and Cara rate from the other two rates. This leaves Ali and Devi.',`${pairs[0]} + ${pairs[2]} − ${pairs[1]} = ${use}`],[`Find the parts in ${jobs} puzzles.`,`${jobs} × ${N} = ${jobs*N}`],['Find the number of days.',`${jobs*N} ÷ ${use} = ${ans}`]],
   slips:[sl(N/use,'only one puzzle was done',`The question asks for ${jobs} puzzles.`),sl(x+q,'the days were added','Days cannot be added like this. Work with how much is done in a day.')]});
 }),

 P('two-leaks','read:p6-081',[89053,100742],'Two leaking tanks','Compare two ways of leaking to find how much water there was at first.',['P6.S.RATIO.05','P5.S.RATE.02'],m=>{
  const [p,q]=m.r.pick([[10,5],[12,4],[15,10],[8,4],[20,5],[15,5]]),L=lcm(p,q),B=L*m.r.int(20,80),A=m.r.int(2,16)*50+B*p/q,r1=A-p*B/q,r2=A-q*B/p;
  const h1=B/q,h2=B/p;
  return m.ask({ask:'How much water was in Tank A at first?',answer:A,unit:'ml',
   context:[`Tank A and Tank B were filled with water. They started leaking at the same time.`,`If Tank A leaked ${p} ml each hour and Tank B leaked ${q} ml each hour, Tank A would still have ${num(r1)} ml of water left when Tank B became empty.`,`If Tank A leaked ${q} ml each hour and Tank B leaked ${p} ml each hour, Tank A would still have ${num(r2)} ml of water left when Tank B became empty.`],
   clue:'In each case, the time comes from Tank B. Compare how much water leaves Tank A in the two cases.',start:`Let Tank B hold ${L} units of ml. How long would it take to empty at ${q} ml an hour, and at ${p} ml an hour?`,
   steps:[['Take a small Tank B and find the water lost by Tank A in each case.',`For ${L} ml in B: case 1 takes ${L/q} h, so A loses ${p*L/q} ml. Case 2 takes ${L/p} h, so A loses ${q*L/p} ml`],['Find how much more A loses in case 1.',`${p*L/q} − ${q*L/p} = ${p*L/q-q*L/p} ml`],['Compare with the real difference in water left.',`${num(r2)} − ${num(r1)} = ${num(r2-r1)} ml`],['Find how many times bigger the real Tank B is.',`${num(r2-r1)} ÷ ${p*L/q-q*L/p} = ${B/L}`],['Find the water in Tank B.',`${B/L} × ${L} = ${num(B)} ml`],['Find the water in Tank A using case 1.',`${num(B)} ÷ ${q} = ${num(h1)} h and ${num(r1)} + ${p} × ${num(h1)} = ${num(A)} ml`]],
   slips:[sl(B,'the water in Tank B was given','That is Tank B. The question asks about Tank A.'),sl(r1+q*h2,'the leak rates were mixed up','In the first case Tank A leaks at the first rate. Keep each case separate.')]});
 }),

 P('ages-months','read:p6-082',[84154,66302],'Ages in years and months','Add and subtract ages, changing 1 year into 12 months when needed.',['P3.S.TIME.02'],m=>{
  const v=m.variant(2),[who]=two(m.r);
  if(!v){const ago=m.r.int(2,4),y=m.r.int(6,11),mo=m.r.int(4,11),later=m.r.int(13-mo,11),total=(y+ago)*12+mo+later,Y=Math.floor(total/12),M=total%12;
   return m.pair({ask:`How old will ${who} be ${later} months from now? Give the answer in years and months.`,context:[`${ago} years ago, ${who} was ${y} years ${mo} months old.`],
    clue:'Add the years and the months separately. 12 months make 1 year.',start:`First find how old ${who} is now by adding ${ago} years.`,
    steps:[['Find the age now.',`${y} years ${mo} months + ${ago} years = ${y+ago} years ${mo} months`],[`Add ${later} months.`,`${y+ago} years ${mo+later} months`],['Change 12 months into 1 year.',`${Y} years ${M} months`]]},[Y,M],['Years','Months']);}
  const born=m.r.int(5,11),by=m.r.int(2012,2016),onM=m.r.int(0,born-1),on=by+m.r.int(7,12),total=(on-by)*12+onM-born,Y=Math.floor(total/12),M=total%12;
  return m.pair({ask:`How old was ${who} on 1 ${MONTHS[onM]} ${on}? Give the answer in completed years and months.`,context:[`${who} was born on 1 ${MONTHS[born]} ${by}.`],
   clue:'Count the whole years first, then the months left over.',start:`Count the years up to the last birthday before 1 ${MONTHS[onM]} ${on}.`,
   steps:[['Find the last birthday before that day.',`1 ${MONTHS[born]} ${on-1}`],['Count the whole years.',`${on-1} − ${by} = ${Y} years`],[`Count the months from 1 ${MONTHS[born]} ${on-1} to 1 ${MONTHS[onM]} ${on}.`,`${M} months`]]},[Y,M],['Years','Months']);
 }),

 P('weekday','read:p6-083',[76803,34596],'Which day of the week?','Use the remainder after dividing by 7 to find the day of the week.',['P5.S.RATE.02','P4.S.MD.03'],m=>{
  const v=m.variant(2),[who]=two(m.r),s=m.r.int(0,6);
  if(!v){const date=m.r.int(2,27),mo=m.r.int(0,11),n=m.until(()=>m.r.int(20,99),x=>x%7!==0),end=(s+n)%7;
   return m.choose({ask:`On which day of the week will ${who} go for the course?`,answer:DAYS[end],context:[`${date} ${MONTHS[mo]} is a ${DAYS[s]}. ${who} will go for a course ${n} days after ${date} ${MONTHS[mo]}.`],
    clue:'The days of the week repeat every 7 days.',start:`Find the remainder when ${n} is divided by 7.`,
    steps:[['Find the number of whole weeks and the days left over.',`${n} ÷ 7 = ${Math.floor(n/7)} remainder ${n%7}`],[`Count ${n%7} ${n%7===1?'day':'days'} on from ${DAYS[s]}.`,DAYS[end]]]},[DAYS[(end+1)%7],DAYS[(end+6)%7],DAYS[(end+2)%7]],4);}
  const first=m.r.int(2,15),each=m.r.int(2,6),n=m.until(()=>m.r.int(12,45),x=>x%7!==0),T=first+each*n,end=(s+n)%7;
  return m.choose({ask:`On which day of the week will ${who} have saved $${T} altogether?`,answer:DAYS[end],context:[`${who} saved $${first} on a ${DAYS[s]}. From the next day on, ${who} saved $${each} every day.`],
   clue:'Find how many days after the first day are needed. Then use weeks of 7 days.',start:`Take away the first $${first} from $${T}.`,
   steps:[['Find the money saved after the first day.',`${T} − ${first} = ${T-first}`],['Find the number of days after the first day.',`${T-first} ÷ ${each} = ${n}`],['Find the days left after whole weeks.',`${n} ÷ 7 = ${Math.floor(n/7)} remainder ${n%7}`],[`Count ${n%7} ${n%7===1?'day':'days'} on from ${DAYS[s]}.`,DAYS[end]]]},[DAYS[(end+1)%7],DAYS[(end+6)%7],DAYS[(end+2)%7]],4);
 }),

 P('candles','read:p6-150',[31869],'Two candles burning','Find the fraction of each candle left, then compare the lengths at first.',['P6.S.RATIO.05','P6.S.RATIO.01'],m=>{
  const z=m.until(()=>{const a=m.r.int(2,8),b=m.r.int(a+1,12),t=m.r.int(1,a-1),x=a*(b-t),y=b*(a-t),g=gcd(x,y);return {a,b,t,x:x/g,y:y/g};},w=>w.x<=40&&w.t*(w.a+w.b)!==w.a*w.b);
  const {a,b,t,x,y}=z,ga=gcd(a-t,a),gb=gcd(b-t,b),fa=`${(a-t)/ga}/${a/ga}`,fb=`${(b-t)/gb}/${b/gb}`;
  return m.choose({ask:'What was the ratio of the length of Candle A to the length of Candle B at first?',answer:`${x} : ${y}`,
   context:[`Candle A and Candle B were lit at the same time. Each burns evenly. Candle A can burn for ${a} hours and Candle B can burn for ${b} hours.`,`After ${t} ${t===1?'hour':'hours'}, the two candles had the same length left.`],
   clue:'Find what fraction of each candle is left. Those two parts are equal in length.',start:`After ${t} of its ${a} hours, what fraction of Candle A is left?`,
   steps:[['Find the fraction of each candle left.',`A: ${fa}. B: ${fb}`],['These two parts are equal in length.',`${fa} of A = ${fb} of B`],['Make the numerators the same and compare the wholes.',`A : B = ${x} : ${y}`]]},[`${y} : ${x}`,`${a} : ${b}`,`${b} : ${a}`,`${a-t} : ${b-t}`],4);
 }),

 P('cube-drain','read:p6-151',[50009],'A cube tank pouring into another tank','Add the water from two sources, then find the side of a cube from its volume.',['P6.S.VOL.03','P5.S.RATE.02'],m=>{
  const z=m.until(()=>{const s=m.r.pick([20,30,40]),den=m.r.pick([2,4]),l=m.r.pick([40,50,60,80]),w=m.r.pick([30,40,50]),h=m.r.pick([40,60,80,100]),fr=m.r.pick([2,4]),t=m.r.pick([4,5,8,10]),out=s*s*s*(den-1)/den,inC=l*w*h/fr,r=(inC-out)/t;return {s,den,l,w,h,fr,t,out,inC,r};},z=>Number.isInteger(z.r)&&Number.isInteger(z.out)&&z.r>=500&&z.r<=9000&&z.r%50===0);
  const {s,den,l,w,h,fr,t,out,inC,r}=z,frac=(d:number)=>d===2?'half':'one quarter';
  return m.ask({ask:'What is the length of one side of Container A?',answer:s,unit:'cm',
   context:[`Container A is a cube and is full of water. Container C is an empty rectangular tank ${l} cm long, ${w} cm wide and ${h} cm high.`,`Water flows out of Container A into Container C. At the same time, a tap also pours water into Container C at ${num(r)} cm³ per minute.`,`After ${t} minutes, the water level in Container A is ${frac(den)} of its height and the water level in Container C is ${frac(fr)} of its height.`],
   clue:'All the water in C came from the tap and from A. Find how much came from A.',start:'Find the volume of water in Container C from its length, its width and the height of the water.',
   steps:[['Find the water in C.',`${l} × ${w} × ${h/fr} = ${num(inC)} cm³`],['Find the water from the tap.',`${num(r)} × ${t} = ${num(r*t)} cm³`],['Find the water from A.',`${num(inC)} − ${num(r*t)} = ${num(out)} cm³`],[`This is ${den-1}/${den} of A’s volume. Find the whole volume.`,`${num(out)} ÷ ${den-1} × ${den} = ${num(s*s*s)} cm³`],['Find the side of the cube.',`${s} × ${s} × ${s} = ${num(s*s*s)}, so the side is ${s} cm`]],
   slips:[sl(s*s*s,'the volume was given','That is the volume of Container A. Find the length of one side.')]});
 }),

 P('turn-back','read:p6-152',[39888],'Meeting on the way back','Add the two distances travelled when one traveller turns back and meets the other.',['P5.S.RATE.02'],m=>{
  const z=m.until(()=>{const va=m.r.int(4,10)*2+4,vb=m.r.int(4,8)*2,lag=1,T=m.r.int(3,6),L=(va*T+vb*(T-lag))/2,arrive=L/vb*60;return {va,vb,lag,T,L,arrive};},w=>w.va>w.vb&&Number.isInteger(w.L)&&w.va*w.T>w.L&&w.vb*(w.T-w.lag)<w.L&&Number.isInteger(w.arrive)&&w.va*w.lag<w.L);
  const {va,vb,lag,T,L,arrive}=z,[a,b]=two(m.r),s=7*60,meet=s+T*60,end=s+lag*60+arrive;
  return m.choose({ask:`At what time did ${b} reach Town N?`,answer:clock(end),
   context:[`At ${clock(s)}, ${a} left Town M and cycled to Town N at ${va} km/h. At ${clock(s+lag*60)}, ${b} left Town M and cycled to Town N at ${vb} km/h.`,`When ${a} reached Town N, ${a} turned round at once and cycled back. ${a} met ${b} at ${clock(meet)}. Both cycled at the same speeds all the way.`],
   picture:figure(`A road from Town M to Town N.`,[{k:'line',p:[[0,0],[10,0]]},{k:'dot',at:[0,0]},{k:'dot',at:[10,0]},{k:'text',at:[0,0],t:'Town M',dy:18},{k:'text',at:[10,0],t:'Town N',dy:18}]),
   clue:'When they meet, one has gone to N and part of the way back. Together their distances make twice the road.',start:`Find how far each had cycled by ${clock(meet)}.`,
   steps:[[`Find how far ${a} had cycled.`,`${va} × ${T} = ${va*T} km`],[`Find how far ${b} had cycled.`,`${vb} × ${T-lag} = ${vb*(T-lag)} km`],['Together this is twice the distance from M to N.',`(${va*T} + ${vb*(T-lag)}) ÷ 2 = ${L} km`],[`Find ${b}’s time for the whole road.`,arrive%60?`${L} ÷ ${vb} = ${plain(L/vb)} hours = ${span(arrive)}`:`${L} ÷ ${vb} = ${L/vb} hours`],['Add this to the starting time.',`${clock(s+lag*60)} + ${span(arrive)} = ${clock(end)}`]]},[clock(end-60),clock(s+arrive+120),clock(s+lag*60+Math.round(va*T/vb*60/5)*5),clock(end+30)],4);
 }),

 P('pool','read:p6-153',[49797],'Meetings in the swimming pool','Follow two swimmers length by length and count every time they pass each other.',['P5.S.RATE.02'],m=>{
  const z=m.until(()=>{const Ta=m.r.pick([20,24,30,36,40]),Tb=m.r.pick([30,36,40,45,50,60]),mins=m.r.int(2,5),end=mins*60,len=m.r.pick([30,60]);
    const at=(t:number,T:number,fromFar:boolean)=>{const k=(t/T)%2,x=k<=1?k:2-k;return fromFar?1-x:x;};
    const marks=[...new Set([0,end,...Array.from({length:30},(_,i)=>(i+1)*Ta),...Array.from({length:30},(_,i)=>(i+1)*Tb)])].filter(t=>t<=end).sort((a,b)=>a-b);
    let bad=false;const times:number[]=[];
    for(let i=1;i<marks.length;i++){const d0=at(marks[i-1],Ta,false)-at(marks[i-1],Tb,true),d1=at(marks[i],Ta,false)-at(marks[i],Tb,true);if(Math.abs(d1)<1e-9)bad=true;else if(d0*d1<0)times.push(marks[i-1]+(marks[i]-marks[i-1])*d0/(d0-d1));}
    return {Ta,Tb,mins,len,times,bad};},w=>w.Ta<w.Tb&&!w.bad&&w.times.length>=4&&w.times.length<=12&&Number.isInteger(w.len/w.Ta*10)&&Number.isInteger(w.len/w.Tb*10));
  const {Ta,Tb,mins,len,times}=z,[a,b]=two(m.r),per=Array.from({length:mins},(_,i)=>times.filter(t=>t>i*60&&t<=(i+1)*60).length);
  return m.ask({ask:`How many times did they pass each other in ${mins} minutes?`,answer:times.length,unit:'times',
   context:[`A swimming pool is ${len} m long. ${a} and ${b} start at the same time from opposite ends. ${a} swims at ${plain(len/Ta)} m/s and ${b} swims at ${plain(len/Tb)} m/s.`,`They swim up and down the pool without stopping, and turning takes no time. Count every time one passes the other, whether they swim towards each other or the same way.`],
   clue:'Draw a graph of time along the bottom and distance from one end up the side. Each crossing of the two paths is one pass.',start:`Find how long each swimmer takes for one length: ${len} m at each speed.`,
   steps:[['Find the time for one length.',`${a}: ${Ta} s. ${b}: ${Tb} s`],['Draw each path as a zigzag from one end of the pool to the other.',`${a} starts at one end and ${b} at the other`],['Count the crossings in each minute.',per.map((n,i)=>`minute ${i+1}: ${n}`).join(', ')],['Add them up.',`${per.join(' + ')} = ${times.length}`]],
   slips:[sl(Math.floor(mins*60/Tb),'the lengths of one swimmer were counted','That counts lengths, not the times they pass. Draw both paths and count the crossings.'),sl(Math.floor((mins*60/Ta+mins*60/Tb)/2),'it was assumed that they only meet going towards each other','The faster swimmer also passes the slower one going the same way. Check the graph.')]});
 }),

 P('tunnel','read:p6-154',[43743],'A train through a tunnel','Remember that a train must travel the length of the tunnel and its own length to pass through.',['P5.S.RATE.02'],m=>{
  const v=m.variant(2),len=m.r.int(6,24)*10,speed=m.r.pick([15,20,25,30]),secs=m.until(()=>m.r.int(20,120),s=>speed*s-len>=200),tunnel=speed*secs-len;
  const clue='From the moment the front enters to the moment the back leaves, the train travels the tunnel length and its own length.';
  if(!v)return m.ask({ask:'What is the length of the tunnel?',answer:tunnel,unit:'m',context:[`A train ${len} m long travels at ${speed} m/s. It takes ${secs>=60?`${Math.floor(secs/60)} min ${secs%60?`${secs%60} s`:''}`.trim():`${secs} s`} to pass completely through a tunnel.`],
   clue,start:'Change the time to seconds and find the distance the front of the train travels.',
   steps:[['Change the time into seconds.',`${secs} s`],['Find the distance travelled.',`${speed} × ${secs} = ${num(speed*secs)} m`],['Take away the length of the train.',`${num(speed*secs)} − ${len} = ${num(tunnel)} m`]],
   slips:[sl(speed*secs,'the train’s own length was forgotten','Take away the length of the train.'),sl(speed*secs+len,'the train’s length was added','The distance travelled already includes the train. Take its length away.')]});
  return m.ask({ask:'How many seconds does the train take to pass completely through the tunnel?',answer:secs,unit:'s',context:[`A train ${len} m long travels at ${speed} m/s through a tunnel ${num(tunnel)} m long.`],
   clue,start:'Add the length of the tunnel and the length of the train.',
   steps:[['Find the distance travelled.',`${num(tunnel)} + ${len} = ${num(speed*secs)} m`],['Divide by the speed.',`${num(speed*secs)} ÷ ${speed} = ${secs} s`]],
   slips:[sl(tunnel/speed,'the train’s own length was forgotten','The back of the train must leave the tunnel too. Add the train’s length.'),sl((tunnel-len)/speed,'the train’s length was taken away','Add the train’s length to the tunnel length.')]});
 }),
];
export default define(6,PATTERNS);
