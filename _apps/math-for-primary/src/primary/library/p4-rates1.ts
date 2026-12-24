import {define,type Pattern} from './define';
import {table} from './figure';
import {fraction,lcm,NAMES,two,type Slip,type Step} from '../core/kit';

/** P4 time question types: turns of the minute hand, shared repeats, ages, clocks that are wrong, calendars and schedules. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
const face=(t:number)=>{const x=((t%720)+720)%720,h=Math.floor(x/60);return `${h||12}.${String(x%60).padStart(2,'0')}`;};
const h24=(t:number)=>{const x=((t%1440)+1440)%1440;return `${String(Math.floor(x/60)).padStart(2,'0')}${String(x%60).padStart(2,'0')} h`;};
const uniq=(xs:string[],not:string)=>[...new Set(xs)].filter(x=>x!==not);
const MONTHS:[string,number][]=[['March',31],['April',30],['May',31],['June',30],['July',31],['August',31],['September',30],['October',31],['November',30]];
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
/** A date `d` days after day `day` of month `mi` (months never run past the end of the list used). */
const dateAfter=(day:number,mi:number,d:number)=>{let x=day+d,i=mi;while(x>MONTHS[i][1]){x-=MONTHS[i][1];i++;}return `${x} ${MONTHS[i][0]}`;};

const PATTERNS:Pattern[]=[
 {id:'p4-minute-hand-turn',family:'time:F009',from:[40585],title:'Time after the minute hand turns',objective:'Change a fraction of a full turn of the minute hand into minutes, then add it to a clock time.',skillIds:['P3.S.TIME.02','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3),start=m.r.int(6,10)*60+5*m.r.int(0,11)+(m.r.int(0,1)?720:0);
   const clue='A full turn of the minute hand takes 60 minutes.';
   if(v===2){
    const [a,b]=m.r.pick([[1,4],[1,2],[3,4],[1,3],[2,3],[1,6],[5,12],[1,12],[1,5],[2,5],[3,5],[1,10]]),min=60*a/b,end=start+min;
    return m.ask({ask:'What fraction of a full turn did the minute hand make?',answer:fraction(a,b),context:[`A clock showed ${clock(start)}. A short time later it showed ${clock(end)}.`],clue,start:`Find how many minutes passed from ${clock(start)} to ${clock(end)}.`,
     steps:[['Find the minutes that passed.',`${clock(end)} − ${clock(start)} = ${min} minutes`],['Write it as a fraction of 60 minutes, which is a full turn.',`${min}/60 = ${fraction(a,b)}`]],
     slips:[slip(fraction(min,60)===fraction(a,b)?'':`${min}/12`,'the minutes were put over 12','A full turn is 60 minutes, so the fraction is out of 60.'),slip(`1/${min}`,'the minutes were put at the bottom','The bottom number is 60, the minutes in a full turn.')].filter(s=>s.value!==''),extra:{requireSimplified:true}});}
   const [a,b,w]=v===0?m.r.pick([[1,4,0],[1,2,0],[3,4,0],[1,3,0],[2,3,0],[1,6,0],[5,12,0],[1,12,0],[1,5,0],[2,5,0],[3,5,0],[1,10,0]]):m.r.pick([[1,4,1],[1,2,1],[3,4,1],[1,3,1],[2,3,1],[1,6,1]]);
   const min=60*a/b+60*w,end=start+min,turn=w?`${w} ${a}/${b}`:`${a}/${b}`,part=60*a/b,nm=m.r.pick(NAMES);
   const wrong=uniq([clock(start-min),clock(Math.floor(start/60)*60+part),clock(end+60),clock(end-5),clock(end+5)],clock(end));
   return m.choose({ask:'What time does the clock show after the turn?',answer:clock(end),context:[`${nm} looks at a clock at ${clock(start)}.`,w?`The minute hand then goes round ${turn} times, clockwise.`:`The minute hand then turns ${turn} of a full turn clockwise.`],clue,start:w?`Find the minutes for ${w} full turn and for ${a}/${b} of a turn.`:`Find ${a}/${b} of 60 minutes.`,
    steps:w?[['One full turn is 60 minutes.',`${w} × 60 = 60 minutes`],[`Find ${a}/${b} of 60 minutes.`,`60 ÷ ${b} × ${a} = ${part} minutes`],['Add the minutes.',`60 + ${part} = ${min} minutes`],['Add the time to the clock reading.',`${clock(start)} + ${min} minutes = ${clock(end)}`]]
     :[[`Find ${a}/${b} of 60 minutes.`,`60 ÷ ${b} × ${a} = ${min} minutes`],['Add the minutes to the time on the clock.',`${clock(start)} + ${min} minutes = ${clock(end)}`]],
    slips:[slip(clock(start-min),'the minutes were taken away','The hand turns clockwise, so time goes on. Add the minutes.'),slip(clock(Math.floor(start/60)*60+part),'the clock was read where the hand points','The hand starts where it was. Add the minutes to the time it showed.')]},wrong.slice(0,3));
  }},
 {id:'p4-next-shared-time',family:'time:F012',from:[81752,93293],title:'The next day or time when both happen',objective:'Use the least common multiple of two repeat times to find when two repeating events happen together again.',skillIds:['P4.S.FACT.03','P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),[a,b]=m.r.pick([[2,3],[3,4],[3,5],[4,6],[2,5],[4,5],[6,8],[5,6],[4,10],[6,9],[3,7],[2,7],[5,10],[3,8]]),L=lcm(a,b),[p]=two(m.r);
   const clue='They happen together at a number that is a multiple of both times.',start=`List the multiples of ${a} and of ${b} until you find the first one in both lists.`;
   const lcmStep:Step=[`Find the least common multiple of ${a} and ${b}.`,`LCM = ${L}`];
   if(v===1){
    const t0=m.r.int(8,10)*60+5*m.r.int(0,11),[what,verb]=m.r.pick([['bell','rings'],['buzzer','sounds'],['alarm','beeps']]),end=t0+L,base=verb.replace(/s$/,'');
    return m.choose({ask:`At what time will the two ${what}s ${base} together again?`,answer:clock(end),context:[`The first ${what} ${verb} every ${a} minutes. The second ${what} ${verb} every ${b} minutes.`,`They ${base} together at ${clock(t0)}.`],clue,start,
     steps:[lcmStep,['Add the minutes to the starting time.',`${clock(t0)} + ${L} minutes = ${clock(end)}`]],
     slips:[slip(clock(t0+a*b),'the two times were multiplied','Multiplying gives a time that works, but not the first one. Find the smallest common multiple.'),slip(clock(t0+a+b),'the two times were added','Adding does not give a time when both happen. Use a multiple of each.')]},
     uniq([clock(t0+a*b),clock(t0+a+b),clock(t0+L-a),clock(t0+L+5)],clock(end)).slice(0,3));}
   const mi=m.r.int(0,6),day=m.r.int(1,MONTHS[mi][1]),act=m.r.pick([['runs at the park','plays football'],['goes swimming','goes cycling'],['visits the library','visits the market']]);
   const ctx=[`${p} ${act[0]} every ${a} days. ${p} also ${act[1]} every ${b} days.`,`${p} did both on ${day} ${MONTHS[mi][0]}.`];
   if(v===2)return m.ask({ask:`After how many days will ${p} do both on the same day again?`,answer:L,unit:'days',context:ctx,clue,start,steps:[lcmStep,[`${p} does both again after ${L} days.`]],slips:[slip(a*b===L?a+b:a*b,'the two numbers were multiplied or added','Find the smallest number that is a multiple of both.'),slip(Math.abs(a-b),'the two numbers were subtracted','Find the smallest number that is a multiple of both.')]});
   const end=dateAfter(day,mi,L);
   return m.choose({ask:`On what date will ${p} next do both on the same day?`,answer:end,context:ctx,clue,start,steps:[lcmStep,['Count that many days on from the date.',`${day} ${MONTHS[mi][0]} + ${L} days = ${end}`]],
    slips:[slip(dateAfter(day,mi,a*b),'the two numbers were multiplied','Multiplying gives a day that works, but not the first. Find the smallest common multiple.'),slip(dateAfter(day,mi,L-1),'the starting day was counted as day 1','Count on from the date given, so the next day is 1 day later.')]},
    uniq([dateAfter(day,mi,a*b),dateAfter(day,mi,L-1),dateAfter(day,mi,a+b),dateAfter(day,mi,L+1)],end).slice(0,3));
  }},
 {id:'p4-combined-ages-later',family:'time:F014',from:[114461,47425],title:'Total of ages some years later',objective:'Find the total of ages after some years, remembering that every person gets older by the same number of years.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),n=m.r.int(3,12);
   const clue='Every person grows older by the same number of years.';
   if(v===0){
    const x=m.r.int(8,15),y=m.r.int(3,x-2),now=x+y;
    return m.ask({ask:`What will be the total of their ages in ${n} years?`,answer:now+2*n,unit:'years',context:[`${a} is ${x} years old. ${b} is ${y} years old.`],clue,start:`Find how old each one will be in ${n} years.`,
     steps:[[`${a} will be older by ${n} years.`,`${x} + ${n} = ${x+n}`],[`${b} will be older by ${n} years.`,`${y} + ${n} = ${y+n}`],['Add the two new ages.',`${x+n} + ${y+n} = ${now+2*n}`]],
     slips:[slip(now+n,'the years were added only once','Both children get older. Add the years to each age.'),slip(now,'the years were not added','The question asks for the total after the years have passed.')]});}
   if(v===1){
    const x=m.r.int(8,14),gap=m.r.int(2,6),older=m.r.int(0,1)===1,y=older?x+gap:x-gap;
    return m.ask({ask:`What will be the total of their ages in ${n} years?`,answer:x+y+2*n,unit:'years',context:[`${a} is ${x} years old. ${b} is ${gap} years ${older?'older':'younger'} than ${a}.`],clue,start:`Find how old ${b} is now.`,
     steps:[[`Find ${b}'s age now.`,`${x} ${older?'+':'−'} ${gap} = ${y}`],['Find the total of their ages now.',`${x} + ${y} = ${x+y}`],['Each of the two becomes older by the years that pass.',`${x+y} + 2 × ${n} = ${x+y+2*n}`]],
     slips:[slip(x+y+n,'the years were added only once','Both children get older. Add the years twice.'),slip(x+(older?-gap:gap)+x+2*n,'the age difference was used the wrong way','Check whether the other child is older or younger.')]});}
   const c=m.r.pick(NAMES.filter(x=>x!==a&&x!==b)),x=m.r.int(3,9),y=m.r.int(4,11),z=m.r.int(5,12);
   return m.ask({ask:`What will be the total of the three ages in ${n} years?`,answer:x+y+z+3*n,unit:'years',context:[`${a} is ${x} years old. ${b} is ${y} years old. ${c} is ${z} years old.`],clue,start:`Find the total of the three ages now.`,
    steps:[['Find the total of their ages now.',`${x} + ${y} + ${z} = ${x+y+z}`],[`Each of the three becomes older by ${n} years.`,`3 × ${n} = ${3*n}`],['Add.',`${x+y+z} + ${3*n} = ${x+y+z+3*n}`]],
    slips:[slip(x+y+z+n,'the years were added only once','There are three children. Each one gets older by the years that pass.'),slip(x+y+z+2*n,'the years were added only twice','There are three children. Each one gets older.')]});
  }},
 {id:'p4-fast-slow-clock',family:'time:F011',from:[32388,48339],title:'A clock that is fast or slow',objective:'Use how fast or slow a clock is to find the real time, and then the time a journey ends.',skillIds:['P2.S.TIME.01','P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(4),shown=m.r.int(1,11)*60+5*m.r.int(0,11),d=m.r.pick([5,10,15,20,25]),fast=v===0||v===2,pic={type:'clock' as const,minutes:shown};
   const nm=m.r.pick(NAMES),word=fast?'fast':'slow',actual=fast?shown-d:shown+d,clue=fast?'A fast clock shows a time that is later than the real time.':'A slow clock shows a time that is earlier than the real time.';
   if(v<2){
    const wrong=uniq([face(shown),face(fast?shown+d:shown-d),face(shown+(fast?-d:d)+60),face(actual+5)],face(actual));
    return m.choose({ask:'What is the actual time?',answer:face(actual),context:[`The clock shown is ${d} minutes ${word}.`],picture:pic,clue,start:'Read the time on the clock first.',
     steps:[['Read the time on the clock.',`${face(shown)}`],[fast?'The clock is fast, so the real time is earlier. Take the minutes away.':'The clock is slow, so the real time is later. Add the minutes.',`${face(shown)} ${fast?'−':'+'} ${d} minutes = ${face(actual)}`]],
     slips:[slip(face(shown),'the time on the clock was used','The clock is wrong. Use the minutes it is '+word+' to find the actual time.'),slip(face(fast?shown+d:shown-d),'the correction went the wrong way',fast?'A fast clock is ahead. The actual time is earlier.':'A slow clock is behind. The actual time is later.')]},wrong.slice(0,3));}
   const j=m.r.pick([10,15,20,25,30,35,40]),end=actual+j;
   const wrong=uniq([face(shown+j),face(actual),face((fast?shown+d:shown-d)+j),face(end+5)],face(end));
   return m.choose({ask:`What was the actual time when ${nm} arrived?`,answer:face(end),context:[`${nm} left home at the time shown on the clock. The clock is ${d} minutes ${word}.`,`The journey took ${j} minutes.`],picture:pic,clue:'Find the actual time of leaving, then add the time of the journey.',start:'Read the time on the clock first.',
    steps:[['Read the time on the clock.',face(shown)],[fast?'The clock is fast, so the actual time is earlier.':'The clock is slow, so the actual time is later.',`${face(shown)} ${fast?'−':'+'} ${d} minutes = ${face(actual)}`],['Add the journey.',`${face(actual)} + ${j} minutes = ${face(end)}`]],
    slips:[slip(face(shown+j),'the clock reading was not corrected','The clock is '+word+'. Correct the time first, then add the journey.'),slip(face(actual),'the journey was not added','That is when the journey began. Add the minutes of the journey.')]},wrong.slice(0,3));
  }},
 {id:'p4-weekday-from-calendar',family:'time:F013',from:[93269],title:'Find the day of the week from a calendar',objective:'Count on from a known weekday, skipping whole weeks, to name the weekday of a later date.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),mi=m.r.int(0,7),[mn,len]=MONTHS[mi],next=MONTHS[mi+1][0],first=m.r.int(0,6);
   const clue='There are 7 days in a week, so the weekday repeats every 7 days.';
   const cal=()=>{const rows:string[][]=[];let row:string[]=Array(first).fill('');for(let d=1;d<=len;d++){row.push(String(d));if(row.length===7){rows.push(row);row=[];}}if(row.length)rows.push([...row,...Array(7-row.length).fill('')]);return table(`Calendar for ${mn}`,DAYS.map(x=>x.slice(0,3)),rows);};
   const near=(dow:number)=>[DAYS[(dow+1)%7],DAYS[(dow+6)%7],DAYS[(dow+2)%7],DAYS[(dow+5)%7]];
   if(v===0){
    const t=m.r.int(2,27),dow=(first+len+t-1)%7;
    return m.choose({ask:`What day of the week is ${t} ${next}?`,answer:DAYS[dow],context:[`The calendar shows ${mn}. ${next} follows ${mn}.`],picture:cal(),clue,start:`Find the weekday of the last day of ${mn}, then count on.`,
     steps:[[`${mn} has ${len} days. Find the weekday of ${mn} ${len}.`,`${DAYS[(first+len-1)%7]}`],[`${next} 1 is the next day.`,DAYS[(first+len)%7]],[`Count on ${t-1} more days. Take away complete weeks.`,`${t-1} ÷ 7 leaves ${(t-1)%7}`],[`Move on that many days from ${next} 1.`,DAYS[dow]]],
     slips:[slip(DAYS[(first+t-1)%7],`${mn} was counted instead of ${next}`,`The date is in ${next}. Count on from the end of ${mn}.`)]},near(dow).slice(0,3));}
   if(v===1){
    const t=m.r.int(2,len),known=DAYS[first],dow=(first+t-1)%7;
    return m.choose({ask:`What day of the week is ${t} ${mn}?`,answer:DAYS[dow],context:[`In a certain year, 1 ${mn} is a ${known}.`],clue,start:`Count the days from 1 ${mn} to ${t} ${mn}.`,
     steps:[[`Find the days from 1 ${mn}.`,`${t} − 1 = ${t-1}`],['Take away complete weeks. Find the days left over.',`${t-1} ÷ 7 leaves ${(t-1)%7}`],[`Count on that many days from ${known}.`,DAYS[dow]]],
     slips:[slip(DAYS[(first+t)%7],'the first day was counted as day 1','Start from the known day. It is counted as 0 days later.')]},near(dow).slice(0,3));}
   const day=m.r.int(15,len-1),t=m.r.int(2,25),gap=len-day+t,dow=(first+day-1+gap)%7;
   return m.choose({ask:`What day of the week is ${t} ${next}?`,answer:DAYS[dow],context:[`${day} ${mn} is a ${DAYS[(first+day-1)%7]}. ${mn} has ${len} days.`],clue,start:`Find the number of days from ${day} ${mn} to ${t} ${next}.`,
    steps:[[`Find the days left in ${mn} after ${day} ${mn}.`,`${len} − ${day} = ${len-day}`],[`Add the days in ${next}.`,`${len-day} + ${t} = ${gap}`],['Take away complete weeks.',`${gap} ÷ 7 leaves ${gap%7}`],[`Count on from ${DAYS[(first+day-1)%7]}.`,DAYS[dow]]],
    slips:[slip(DAYS[(first+day-1+gap+(len===31?1:-1))%7],`${mn} was counted with the wrong number of days`,`${mn} has ${len} days.`)]},near(dow).slice(0,3));
  }},
 {id:'p4-leave-earlier-punctual',family:'time:F016',from:[109318],title:'When to leave to arrive on time',objective:'Keep the length of a journey the same and move the leaving time by the number of minutes it was late or early.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),nm=m.r.pick(NAMES),place=m.r.pick(['school','bus interchange','sports hall','community club']),dep=m.r.int(7,14)*60+5*m.r.int(0,11),j=m.r.int(20,70),k=m.r.int(3,12),late=v!==1,meet=late?dep+j-k:dep+j+k;
   const f=v===2?h24:clock,at=f(meet),clue=late?'The journey takes the same time. To arrive earlier, leave earlier by the same number of minutes.':'The journey takes the same time. To arrive later, leave later by the same number of minutes.';
   const ans=late?dep-k:dep+k,wrong=uniq([f(late?dep+k:dep-k),f(dep),f(late?dep-k-j:dep+k+j),f(late?dep-2*k:dep+2*k)],f(ans));
   return m.choose({ask:`At what time should ${nm} leave home to arrive exactly at ${at}?`,answer:f(ans),
    context:[`${nm} wants to be at the ${place} at ${at}.`,`${nm} left home at ${f(dep)} and arrived ${k} minutes ${late?'late':'early'}.`],clue,start:`${nm} should arrive ${k} minutes ${late?'earlier':'later'}.`,
    steps:[[`${nm} arrived ${k} minutes ${late?'late':'early'}. The journey time stays the same.`],[late?`Leave ${k} minutes earlier than ${f(dep)}.`:`Leave ${k} minutes later than ${f(dep)}.`,`${f(dep)} ${late?'−':'+'} ${k} minutes = ${f(ans)}`]],
    slips:[slip(f(late?dep+k:dep-k),'the time was moved the wrong way',late?'To arrive earlier, leave earlier.':'To arrive later, leave later.'),slip(f(dep),'the leaving time was not changed',`That is when ${nm} left. Move it by the minutes ${nm} was ${late?'late':'early'}.`)]},wrong.slice(0,3));
  }},
 {id:'p4-longest-activity',family:'time:F007',from:[33222],title:'Which activity takes the longest?',objective:'Find each length of time from consecutive start times, then compare them.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),count=m.r.int(4,5),start=m.r.int(8,10)*60+5*m.r.int(0,11);
   const names=m.r.shuffle(['Music','Craft','Reading','Games','Art','Story time','PE','Science','Drama','Quiz']).slice(0,count);
   const durs=m.until(()=>Array.from({length:count},()=>5*m.r.int(3,18)),d=>{const s=Math.max(...d),n=Math.min(...d);return d.filter(x=>x===s).length===1&&d.filter(x=>x===n).length===1&&s-n>=10;});
   const starts=[start];for(const x of durs)starts.push(starts[starts.length-1]+x);
   const big=durs.indexOf(Math.max(...durs)),small=durs.indexOf(Math.min(...durs)),pick=v===1?small:big,word=v===1?'shortest':'longest';
   const pic=table('Programme of a day',['Start time','Activity'],[...names.map((n,i)=>[clock(starts[i]),n]),[clock(starts[count]),'End']]);
   const ctx=['Each activity starts as soon as the one before it ends.'];
   const dsteps:Step[]=names.map((n,i)=>[`${n}: ${clock(starts[i+1])} − ${clock(starts[i])}`,`${durs[i]} minutes`] as Step);
   const clue='Each activity lasts from its start time to the next start time.';
      if(v===2)return m.ask({ask:'How many minutes does the longest activity take?',answer:durs[big],unit:'minutes',context:ctx,picture:pic,clue,start:`Work out how long ${names[0]} takes first.`,steps:[...dsteps,['Pick the greatest length.',`${durs[big]} minutes`]],slips:[slip(durs[small],'the shortest was found','Pick the greatest length of time.')]});
   return m.choose({ask:`Which activity takes the ${word} time?`,answer:names[pick],context:ctx,picture:pic,clue,start:`Work out how long ${names[0]} takes first.`,steps:[...dsteps,[`Pick the ${word} one.`,`${names[pick]}`]],},m.r.shuffle(names.filter((_,i)=>i!==pick)),4);
  }},
];
export default define(4,PATTERNS);
