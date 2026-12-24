import {define,type Maker,type Pattern} from './define';
import {figure,polar,rect,table,type FigureItem,type Pt} from './figure';
import {fraction,gcd,mixed,money,NAMES,num,two,type Spec,type Step} from '../core/kit';

/** Primary 4 question types: patterns, time, folding, fractions, money, angles, graphs and number sense. */

const pad=(n:number)=>String(n).padStart(2,'0');
const wrap=(t:number)=>((t%1440)+1440)%1440;
/** 875 → “2.35 p.m.” */
const t12=(t:number)=>{const x=wrap(t),h=Math.floor(x/60);return `${h%12||12}.${pad(x%60)} ${h<12?'a.m.':'p.m.'}`;};
/** 875 → “14 35” */
const t24=(t:number)=>{const x=wrap(t);return `${pad(Math.floor(x/60))} ${pad(x%60)}`;};
const dur=(d:number)=>{const h=Math.floor(d/60),m=d%60;return [h?`${h} h`:'',m?`${m} min`:''].filter(Boolean).join(' ');};
/** Multiple choice between times, with replies for the usual slips. */
const chooseTime=(m:Maker,s:Omit<Spec,'answer'>,at:number,show:(t:number)=>string,slips:[number,string,string][])=>{
 const answer=show(at),wrong=[...new Set([...slips.map(x=>show(x[0])),show(at+60),show(at-60),show(at+10),show(at-10)])].filter(w=>w!==answer);
 return m.choose({...s,answer,slips:slips.map(([v,slip,say])=>({value:show(v),slip,say}))},wrong.slice(0,3));
};

/** Figures 1 to 3 of a growing square pattern, side by side. */
function squareFigures(offset:number,shaded:(x:number,y:number,side:number)=>boolean,label:string){
 const items:FigureItem[]=[];let left=0;
 for(let n=1;n<=3;n++){const side=n+offset;
  for(let x=0;x<side;x++)for(let y=0;y<side;y++)items.push({k:'poly',p:rect(left+x,y,1,1),fill:shaded(x,y,side)?'shade':'paper'});
  items.push({k:'text',at:[left+side/2,-1],t:`Figure ${n}`});left+=side+2.5;}
 return figure(label,items);
}
/** Stick patterns: the sticks of Figure n, each drawn once. */
const STICKS={
 square:{one:'square',each:3,sticks:(n:number)=>{const s:[Pt,Pt][]=[[[0,0],[0,1]]];for(let i=0;i<n;i++)s.push([[i,0],[i+1,0]],[[i,1],[i+1,1]],[[i+1,0],[i+1,1]]);return s;}},
 triangle:{one:'triangle',each:2,sticks:(n:number)=>{const p=(i:number):Pt=>[i*.6,i%2?1.04:0],s:[Pt,Pt][]=[[p(0),p(1)]];for(let i=0;i<n;i++)s.push([p(i),p(i+2)],[p(i+1),p(i+2)]);return s;}},
 hexagon:{one:'hexagon',each:5,sticks:(n:number)=>{const w=1.2,s:[Pt,Pt][]=[[[0,.35],[0,1.05]]];for(let i=0;i<n;i++){const x=i*w,v:Pt[]=[[x,.35],[x+w/2,0],[x+w,.35],[x+w,1.05],[x+w/2,1.4],[x,1.05]];for(let j=0;j<5;j++)s.push([v[j],v[j+1]]);}return s;}},
} as const;

const WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const below100=(n:number)=>n<20?WORDS[n]:TENS[Math.floor(n/10)]+(n%10?'-'+WORDS[n%10]:'');
const below1000=(n:number)=>n<100?below100(n):`${WORDS[Math.floor(n/100)]} hundred${n%100?' and '+below100(n%100):''}`;
const inWords=(n:number)=>{const t=Math.floor(n/1000),r=n%1000;return `${below100(t)} thousand${r?(r<100?' and ':', ')+below1000(r):''}`;};

const factorsOf=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(i=>n%i===0);

const PATTERNS:Pattern[]=[
 {id:'p4-growing-squares',family:'patterns:F005',from:[503],title:'Growing square patterns',objective:'Find the rule in a pattern of squares and use it for a later figure.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(4),offset=v===0||v===3?m.r.pick([1,2]):2,n=m.r.int(7,15),side=n+offset,total=side*side;
   const shade=v===1?(x:number,y:number,s:number)=>(x===0||x===s-1)&&(y===0||y===s-1):v===2?(x:number,y:number,s:number)=>x===0||y===0||x===s-1||y===s-1:(x:number)=>x===0;
   const what=v===1?'The four corner squares are shaded.':v===2?'The squares around the edge are shaded.':'The squares in the left column are shaded.';
   const picture=squareFigures(offset,shade,`Figures 1, 2 and 3 are large squares with sides of ${1+offset}, ${2+offset} and ${3+offset} small squares. ${what}`);
   const context=['The figures are made of small identical squares. The pattern continues.',what];
   const rule:Step=['Count the small squares along one side of Figures 1, 2 and 3.',`${1+offset}, ${2+offset}, ${3+offset}: the side is the figure number plus ${offset}`];
   const clue='Look at how long each side of the large square is, and compare it with the figure number.';
   if(v===0)return m.ask({ask:`How many small squares are there altogether in Figure ${n}?`,answer:total,context,picture,clue,start:`Figure 1 has ${1+offset} squares along each side. Figure 2 has ${2+offset}.`,
    steps:[rule,[`Find the side of Figure ${n}.`,`${n} + ${offset} = ${side}`],['Multiply the side by itself.',`${side} × ${side} = ${total}`]],
    slips:[{value:n*n,slip:'the figure number was used as the side',say:`The side of Figure ${n} is longer than ${n} small squares. Count the side of Figure 1.`},{value:side*4,slip:'only the edge was counted',say:'Count all the squares inside the large square, not just the edge.'}]});
   if(v===1)return m.ask({ask:`How many unshaded squares are there in Figure ${n}?`,answer:total-4,context,picture,clue,start:`Find how many small squares are along one side of Figure ${n}. The number of shaded squares does not change.`,
    steps:[rule,[`Find all the squares in Figure ${n}.`,`${side} × ${side} = ${total}`],['Take away the 4 shaded corner squares.',`${total} − 4 = ${total-4}`]],
    slips:[{value:total,slip:'the shaded squares were included',say:'That is the total. Take away the shaded squares.'},{value:n*n-4,slip:'the figure number was used as the side',say:`The side of Figure ${n} is ${side} small squares, not ${n}.`}]});
   if(v===2){const border=total-n*n;return m.ask({ask:`How many shaded squares are there in Figure ${n}?`,answer:border,context,picture,clue:'The shaded edge is the whole large square without the unshaded square inside it.',start:`Look at the unshaded square in the middle of Figures 1, 2 and 3. Then picture Figure ${n}.`,
    steps:[rule,[`Find all the squares in Figure ${n}.`,`${side} × ${side} = ${total}`],['Find the unshaded squares in the middle.',`${n} × ${n} = ${n*n}`],['Take them away from the total.',`${total} − ${n*n} = ${border}`]],
    slips:[{value:side*4,slip:'the corner squares were counted twice',say:'Each corner square belongs to two sides. Count it only once.'},{value:n*n,slip:'the unshaded squares were counted',say:'Those are the unshaded squares. Find the shaded ones around the edge.'}]});}
   return m.ask({ask:`Which figure has ${total} small squares altogether?`,answer:n,context,picture,clue,start:`Which number multiplied by itself gives ${total}? That is the side of the large square.`,
    steps:[rule,['Find the side of the large square.',`${side} × ${side} = ${total}, so the side is ${side}`],[`Take away ${offset} to get the figure number.`,`${side} − ${offset} = ${n}`]],
    slips:[{value:side,slip:'the side was given as the figure number',say:`${side} is the side. The figure number is smaller.`}]});
  }},
 {id:'p4-two-activities-timeline',family:'time:F003',from:[66173,77147],title:'Times with two parts',objective:'Add or subtract two lengths of time one after the other to find a clock time.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),first=m.r.int(7,19)*5,second=m.r.int(5,17)*5,begin=m.r.int(8,17)*60+m.r.int(1,11)*5;
   if(v===0){const end=begin+first+second;return chooseTime(m,{ask:`At what time did ${a} finish exercising?`,context:[`${a} started reading at ${t12(begin)}.`,`${a} read for ${dur(first)}. Straight after that, ${a} exercised for ${dur(second)}.`],
     clue:'Move along the timeline one activity at a time.',start:`First add ${dur(first)} to ${t12(begin)}.`,steps:[['Find when the reading ended.',`${t12(begin)} + ${dur(first)} = ${t12(begin+first)}`],['Add the time spent exercising.',`${t12(begin+first)} + ${dur(second)} = ${t12(end)}`]]},end,t12,[[begin+first,'the second activity was left out','That is when the reading ended. Add the exercise time too.'],[begin+second,'the first activity was left out','Add both lengths of time, not just the second one.']]);}
   if(v===1){const delay=m.r.int(2,9)*5,long=m.r.int(13,31)*5,end=begin+delay+long;return chooseTime(m,{ask:`At what time did ${b} finish the work? Give your answer using the 24-hour clock.`,context:[`${a} started work at ${t24(begin)}.`,`${b} started work ${delay} minutes after ${a}.`,`${b} took ${dur(long)} to finish the work.`],
     clue:`First find when ${b} started.`,start:`Add ${delay} minutes to ${t24(begin)}.`,steps:[[`Find when ${b} started.`,`${t24(begin)} + ${delay} min = ${t24(begin+delay)}`],['Add the time taken.',`${t24(begin+delay)} + ${dur(long)} = ${t24(end)}`]]},end,t24,[[begin+long,'the later start was left out',`${b} did not start at the same time as ${a}. Add the ${delay} minutes.`],[begin-delay+long,'the delay was taken away',`${b} started after ${a}, so add the delay.`]]);}
   const walk=m.r.int(2,9)*5,stop=m.r.int(2,8)*5,ride=m.r.int(5,19)*5,arrive=begin+walk+stop+ride;
   const story=[`The bus ride took ${dur(ride)}. Then ${a} stopped at a shop for ${stop} minutes.`,`After that, ${a} walked for ${walk} minutes to the library.`];
   if(v===2)return chooseTime(m,{ask:`At what time did ${a} get on the bus?`,context:[...story,`${a} reached the library at ${t12(arrive)}.`],clue:'Work backwards from the arrival time.',start:`Add the three lengths of time. Then count back from ${t12(arrive)}.`,
     steps:[['Find the total time.',`${ride} + ${stop} + ${walk} = ${ride+stop+walk} min = ${dur(ride+stop+walk)}`],['Count back from the arrival time.',`${t12(arrive)} − ${dur(ride+stop+walk)} = ${t12(begin)}`]]},begin,t12,[[arrive+ride+stop+walk,'the time was added','The bus ride came before the arrival, so count back.'],[arrive-ride-walk,'the stop was left out','Count the time at the shop too.']]);
   return chooseTime(m,{ask:`At what time did ${a} reach the library?`,context:[`${a} got on a bus at ${t12(begin)}.`,...story],clue:'Add each part of the journey in order.',start:`First add the bus ride to ${t12(begin)}.`,
     steps:[['Add the bus ride.',`${t12(begin)} + ${dur(ride)} = ${t12(begin+ride)}`],['Add the stop at the shop.',`${t12(begin+ride)} + ${stop} min = ${t12(begin+ride+stop)}`],['Add the walk.',`${t12(begin+ride+stop)} + ${walk} min = ${t12(arrive)}`]]},arrive,t12,[[arrive-stop,'the stop was left out','Count the time at the shop too.'],[begin+ride+stop,'the walk was left out',`${a} still had to walk to the library.`]]);
  }},
 {id:'p4-stick-patterns',family:'patterns:F006',from:[42946],title:'Stick patterns',objective:'Find how many sticks are added each time and use the rule for later figures.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(3),key=m.r.pick(['square','triangle','hexagon'] as const),{one,each,sticks}=STICKS[key],n=m.r.int(8,20),total=(k:number)=>each*k+1;
   const items:FigureItem[]=[];for(let f=1;f<=3;f++){const up=(3-f)*2.4;for(const [p,q] of sticks(f))items.push({k:'line',p:[[p[0],p[1]+up],[q[0],q[1]+up]]});items.push({k:'text',at:[-2,up+.6],t:`Figure ${f}`});}
   const picture=figure(`Sticks make rows of ${one}s joined side by side. Figure 1 has 1 ${one}, Figure 2 has 2 ${one}s and Figure 3 has 3 ${one}s.`,items);
   const context=[`The figures are made with sticks. Each new figure has one more ${one} than the figure before it.`];
   const clue='Count the sticks in each figure. See how many more are needed each time.';
   const rule:Step[]=[['Count the sticks in Figures 1, 2 and 3.',`${total(1)}, ${total(2)}, ${total(3)}`],['Find how many sticks are added each time.',`${total(2)} − ${total(1)} = ${each}`]];
   if(v===0)return m.ask({ask:`How many sticks are needed to make Figure ${n}?`,answer:total(n),context,picture,clue,start:`Start with the ${total(1)} sticks of Figure 1. Count how many times more sticks are added to reach Figure ${n}.`,
    steps:[...rule,[`From Figure 1 to Figure ${n}, sticks are added ${n-1} times.`,`${total(1)} + ${n-1} × ${each} = ${total(n)}`]],
    slips:[{value:total(1)*n,slip:`every ${one} was counted on its own`,say:`Neighbouring ${one}s share a stick. Only ${each} new sticks are added each time.`},{value:total(n+1),slip:'sticks were added one time too many',say:`From Figure 1 to Figure ${n}, sticks are added only ${n-1} times.`},{value:each*n,slip:'the first stick was left out',say:'Check your rule on Figure 1.'}]});
   if(v===1)return m.ask({ask:`Which figure uses ${total(n)} sticks?`,answer:n,context,picture,clue,start:`Figure 1 uses ${total(1)} sticks. How many more than that are in ${total(n)} sticks?`,
    steps:[...rule,[`Find how many sticks were added after Figure 1.`,`${total(n)} − ${total(1)} = ${total(n)-total(1)}`],['Find how many times sticks were added.',`${total(n)-total(1)} ÷ ${each} = ${n-1}`],['Count Figure 1 as well.',`${n-1} + 1 = ${n}`]],
    slips:[{value:n-1,slip:'Figure 1 was not counted',say:'You found how many times sticks were added. Count Figure 1 too.'}]});
   return m.ask({ask:'How many sticks are needed to make Figure 4?',answer:total(4),context,picture,clue,start:'Count the sticks in Figure 3. Then count the new sticks from Figure 2 to Figure 3.',
    steps:[...rule,['Add once more to Figure 3.',`${total(3)} + ${each} = ${total(4)}`]],
    slips:[{value:total(3)+total(1),slip:`a whole ${one} was added`,say:`The new ${one} shares one side with the old figure.`},{value:total(3),slip:'Figure 3 was counted',say:'Figure 4 has one more shape than Figure 3.'}]});
  }},
 {id:'p4-elapsed-time',family:'time:F000',from:[9696,31734],title:'How long it took',objective:'Find the length of time between two clock times.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),a=m.r.pick(NAMES);
   if(v===0){const start=m.r.int(19,23)*60+m.r.int(1,11)*5,end=m.r.int(1,6)*60+m.r.int(1,11)*5,before=1440-start,d=before+end,mm=d%60;
    const [thing,verb]=m.r.pick([['A night train left the station','reached the next city'],['A night flight took off','landed'],['A night shift at a bakery began','ended']]);
    const e=mm?end:end+5,dd=before+e;
    return m.pair({ask:'How long was it from the start to the end? Give your answer in hours and minutes.',context:[`${thing} at ${t12(start)}.`,`It ${verb} at ${t12(e)} the next day.`],
     clue:'Split the time at midnight.',start:`First find the time from ${t12(start)} to midnight.`,steps:[['Find the time before midnight.',`${t12(start)} to midnight is ${dur(before)}`],['Find the time after midnight.',`Midnight to ${t12(e)} is ${dur(e)}`],['Add the two times.',`${dur(before)} + ${dur(e)} = ${dur(dd)}`]]},[Math.floor(dd/60),dd%60],['Hours','Minutes']);}
   if(v===1){const open=m.r.int(8,10)*60,shut=m.r.int(16,18)*60+30,late=m.r.int(20,21)*60+30,satOpen=m.r.int(9,11)*60+15,satShut=m.r.int(13,15)*60,sat=m.r.pick([true,false]),day=sat?'Saturday':'Friday',from=sat?satOpen:open,to=sat?satShut:late,d=to-from,mins=d%60;
    const h=Math.floor(d/60),answer=mins?`${h} h ${mins} min`:`${h} h`,wrong=[`${h+1} h ${mins||30} min`,`${h-1} h ${mins||30} min`,`${h} h ${mins?60-mins:30} min`,`${h+1} h`];
    return m.choose({ask:`For how long is the library open on a ${day}?`,answer,picture:table('Library opening hours',['Day','Opens','Closes'],[['Monday to Thursday',t12(open),t12(shut)],['Friday',t12(open),t12(late)],['Saturday',t12(satOpen),t12(satShut)]]),
     clue:'Choose the row for the right day first.',start:`Find the ${day} row. Count from the opening time to the closing time.`,steps:[[`Read the times for ${day}.`,`${t12(from)} to ${t12(to)}`],['Count on from the opening time to the closing time.',`${t12(from)} to ${t12(to)} is ${answer}`]]},wrong);}
   const shows=m.r.pick([['Puppet show','Magic show','Science show','Music show']])!,lengths=m.r.pick([[50,65,85,105],[45,75,95,110],[55,70,80,100]]),i=m.r.int(0,3),d=lengths[i],start=m.r.int(9,14)*60+m.r.int(1,11)*5;
   return m.choose({ask:'Which show did '+a+' watch?',answer:shows[i],context:[`${a} watched one show from ${t12(start)} to ${t12(start+d)}. The table shows how long each show lasts.`],picture:table('Show lengths',['Show','Length'],shows.map((s,j)=>[s,dur(lengths[j])])),
    clue:'Find the length of time first. Then look for it in the table.',start:`Count on from ${t12(start)} to ${t12(start+d)}.`,steps:[['Find how long the show was.',`${t12(start)} to ${t12(start+d)} is ${dur(d)}`],['Find this length in the table.',`${dur(d)} is the ${shows[i]}`]]},shows.filter((_,j)=>j!==i));
  }},
 {id:'p4-folded-paper',family:'area-perimeter:F019',from:[840,34419],title:'A folded strip of paper',objective:'Work out the lengths of a rectangle before it was folded.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),w=m.r.int(3,8),a=m.r.int(3,7),b=m.r.int(a-1,a+6),len=b+2*a;
   const picture=figure(`A folded strip of paper. It is ${w} cm wide. The right end, ${a} cm long, is folded back to lie on the strip. To the left of the folded part, ${b} cm of the strip is not covered.`,[
    {k:'poly',p:rect(0,0,b,w),fill:v===2?'shade':'a'},{k:'poly',p:rect(b,0,a,w),fill:'b'},
    {k:'side',a:[0,0],b:[b,0],t:`${b} cm`,flip:true,bar:true},{k:'side',a:[b,0],b:[b+a,0],t:`${a} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,w],t:`${w} cm`,bar:true},{k:'text',at:[-len/12,0],t:''}]);
   const context=[`The right end of a rectangular strip of paper was folded back once, as shown. The folded end is the ${a} cm part. It lies flat on the strip.`];
   const clue='The paper under the folded part is as long as the folded part.';
   const lengthStep:Step=['Open the fold. The hidden part is as long as the folded part.',`${b} + ${a} + ${a} = ${len} cm`];
   if(v===0)return m.ask({ask:'What was the area of the strip before it was folded?',answer:len*w,unit:'cm²',context,picture,clue,start:`Picture the ${a} cm end opened out again. It adds more length to the strip.`,
    steps:[lengthStep,['Multiply length by breadth.',`${len} × ${w} = ${len*w} cm²`]],
    slips:[{value:(a+b)*w,slip:'the folded end was counted once',say:'The folded end covers another part of the strip. Both layers are paper.'},{value:b*w,slip:'only the uncovered part was found',say:'Find the area of the whole strip before folding.'}]});
   if(v===1){const p=2*(len+w);return m.ask({ask:'What was the perimeter of the strip before it was folded?',answer:p,unit:'cm',context,picture,clue,start:`Find the full length of the strip first. The ${a} cm end covers ${a} cm of paper.`,
    steps:[lengthStep,['Add the four sides.',`${len} + ${w} + ${len} + ${w} = ${p} cm`]],
    slips:[{value:2*(a+b+w),slip:'the folded length was used',say:'That is the perimeter after folding. Open the strip first.'},{value:len+w,slip:'only two sides were added',say:'A rectangle has four sides.'}]});}
   return m.ask({ask:`The strip was ${len} cm long before it was folded. Find the area of the shaded part that is not covered.`,answer:b*w,unit:'cm²',
    context,picture:figure(`A folded strip of paper, ${w} cm wide. The folded end is ${a} cm long. The rest of the strip is not covered.`,[
     {k:'poly',p:rect(0,0,b,w),fill:'shade'},{k:'poly',p:rect(b,0,a,w),fill:'b'},{k:'side',a:[b,0],b:[b+a,0],t:`${a} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,w],t:`${w} cm`,bar:true},{k:'text',at:[-len/12,0],t:''}]),
    clue,start:`Both layers of the fold are ${a} cm long. Take them away from ${len} cm.`,
    steps:[['Find the length of the shaded part.',`${len} − ${a} − ${a} = ${b} cm`],['Multiply by the breadth.',`${b} × ${w} = ${b*w} cm²`]],
    slips:[{value:(len-a)*w,slip:'only one layer was taken away',say:`The folded end and the paper under it are both ${a} cm long.`},{value:len*w,slip:'the whole strip was found',say:'Find only the part that is not covered.'}]});
  }},
 {id:'p4-start-or-finish-time',family:'time:F001',from:[858,94423],title:'Find a start or finish time',objective:'Count forwards or backwards to find when something started or ended.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),a=m.r.pick(NAMES),d=m.r.int(1,2)*60+m.r.int(1,11)*5;
   if(v===0){const end=m.r.int(14,21)*60+m.r.int(1,11)*5,begin=end-d;return chooseTime(m,{ask:`At what time did ${a} start? Give your answer using the 12-hour clock.`,context:[`${a} finished a painting at ${t24(end)}.`,`${a} had been painting for ${dur(d)}.`],
     clue:'Count back from the finish time.',start:`Change ${t24(end)} to the 12-hour clock. Then take away the hours first.`,steps:[['Change the finish time to the 12-hour clock.',`${t24(end)} is ${t12(end)}`],['Count back the time taken.',`${t12(end)} − ${dur(d)} = ${t12(begin)}`]]},begin,t12,[[end+d,'the time was added','The start comes before the finish, so count back.'],[begin+720,'a.m. and p.m. were mixed up','Check whether the time is before noon or after noon.']]);}
   if(v===1){const begin=m.r.int(10,11)*60+m.r.int(1,11)*5,end=begin+d;return chooseTime(m,{ask:'At what time did the match end? Give your answer using the 24-hour clock.',context:[`A match started at ${t12(begin)}.`,`It lasted ${dur(d)}.`],
     clue:'Write the start time in the 24-hour clock, then count on.',start:`${t12(begin)} is ${t24(begin)}. Add the hours first.`,steps:[['Write the start time using the 24-hour clock.',`${t12(begin)} is ${t24(begin)}`],['Add the length of the match.',`${t24(begin)} + ${dur(d)} = ${t24(end)}`]]},end,t24,[[end-720,'the time after noon was written like a morning time','After 12 00, the hours go on to 13, 14 and so on.'],[begin-d,'the time was taken away','The end comes after the start, so count on.']]);}
   const begin=m.r.int(8,11)*60+m.r.int(1,11)*5,end=begin+d;
   return chooseTime(m,{ask:`The clock shows the time in the morning when ${a} started a hike. The hike took ${dur(d)}. At what time did it end?`,picture:{type:'clock',minutes:begin},context:[],
    clue:'Read the clock first. Then count on.',start:'Look at the short hand for the hour and the long hand for the minutes.',steps:[['Read the start time from the clock.',t12(begin)],['Add the time the hike took.',`${t12(begin)} + ${dur(d)} = ${t12(end)}`]]},end,t12,[[begin-d,'the time was taken away','The end comes after the start, so count on.'],[end+(end>=720?-720:720),'a.m. and p.m. were mixed up','Check whether the hike ended before noon or after noon.']]);
  }},
 {id:'p4-fractions-as-mixed',family:'fractions:F045',from:[481],title:'Answer as a mixed number',objective:'Add or subtract fractions and write the answer as a mixed number.',skillIds:['P4.S.FRAC.02','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),d=m.r.pick([6,8,9,10,12]),small=m.r.pick(factorsOf(d).filter(x=>x>1&&x<d)),k=d/small;
   const unit=(q:number)=>{let n=m.r.int(1,q-1);while(gcd(n,q)>1)n=m.r.int(1,q-1);return n;};
   let p=unit(small),q=unit(d);
   const frac=`${p}/${small}`,other=`${q}/${d}`,extra={requireMixed:true,requireSimplified:true};
   if(v===0){
    // Keep the sum above 1 so that it really is a mixed number.
    while(p*k+q<=d){p=unit(small);q=unit(d);}
    const n=p*k+q;return m.ask({ask:`Find the value of ${p}/${small} + ${q}/${d}. Give your answer as a mixed number in its simplest form.`,answer:mixed(n,d),extra,
     clue:'Make both fractions have the same denominator.',start:`Change ${p}/${small} into a fraction with denominator ${d}.`,steps:[['Use the same denominator.',`${p}/${small} = ${p*k}/${d}`],['Add the numerators.',`${p*k}/${d} + ${q}/${d} = ${n}/${d}`],['Write it as a mixed number in simplest form.',`${n}/${d} = ${mixed(n,d)}`]],
     slips:[{value:`${p+q}/${small+d}`,slip:'the denominators were added',say:'Do not add the denominators. Make them the same first.'}]});}
   if(v===1){const w=m.r.int(3,6),n=(w*d)-p*k-q;return m.ask({ask:`Find the value of ${w} − ${p}/${small} − ${q}/${d}. Give your answer as a mixed number in its simplest form.`,answer:mixed(n,d),extra,
     clue:'Write the whole number as a fraction with the same denominator.',start:`Change ${w} and ${p}/${small} into fractions with denominator ${d}.`,steps:[['Write everything with the same denominator.',`${w} = ${w*d}/${d} and ${p}/${small} = ${p*k}/${d}`],['Subtract the numerators.',`${w*d}/${d} − ${p*k}/${d} − ${q}/${d} = ${n}/${d}`],['Write it as a mixed number in simplest form.',`${n}/${d} = ${mixed(n,d)}`]],
     slips:[{value:mixed((w-1)*d+p*k+q,d),slip:'the fractions were added back',say:'Take both fractions away from the whole number.'}]});}
   const e=unit(d),n=p*k+q+e+d;
   return m.ask({ask:`Find the value of 1 ${e}/${d} + ${frac} + ${other}. Give your answer as a mixed number or a whole number in its simplest form.`,answer:mixed(n,d),extra:n%d?extra:{},
    clue:'Add the fraction parts using one denominator. Then add the whole number.',start:`Change ${frac} into a fraction with denominator ${d}.`,steps:[['Use the same denominator.',`${frac} = ${p*k}/${d}`],['Add the fraction parts.',`${e}/${d} + ${p*k}/${d} + ${q}/${d} = ${e+p*k+q}/${d}`],['Add the 1 and simplify.',`1 + ${e+p*k+q}/${d} = ${mixed(n,d)}`]],
    slips:[{value:mixed(n-d,d),slip:'the whole number was left out',say:'Remember to add the 1 from the mixed number.'}]});
  }},
 {id:'p4-money-left-after-fraction',family:'fractions:F019',from:[91497],title:'Money left after spending a fraction',objective:'Use the fraction that is left to find the amounts of money.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),d=m.r.pick([5,7,8,9]),n=m.r.int(2,d-2),unit=m.r.int(6,18),total=d*unit,spent=n*unit,left=total-spent;
   const f=fraction(n,d),rest=fraction(d-n,d),g=gcd(n,d),fn=n/g,fd=d/g,part=total/fd,keep=fd-fn;
   if(v===0){const bag=m.r.int(3,left-10),end=left-bag;return m.ask({ask:`How much money did ${a} have at first?`,answer:total,unit:'dollars',context:[`${a} spent ${f} of the money on a present and $${bag} on a bag.`,`${a} had $${end} left.`],
     clue:'The bag and the money left together make up the fraction that was not spent on the dress.',start:`Add $${bag} and $${end}. This is ${rest} of the money.`,
     steps:[['Add the cost of the bag to the money left.',`$${bag} + $${end} = $${left}`],[`This is ${keep} out of ${fd} equal parts. Find 1 part.`,`$${left} ÷ ${keep} = $${part}`],[`Find all ${fd} parts.`,`$${part} × ${fd} = $${total}`]],
     slips:[{value:left,slip:'the dress money was left out',say:'That is only the bag and the money left. Find the whole amount.'},{value:left*fd/fn===Math.floor(left*fd/fn)?left*fd/fn:spent,slip:'the spent fraction was used for the money left',say:`$${left} is ${rest} of the money, not ${f}.`}]});}
   if(v===1){const give=m.r.int(Math.ceil(total*.25),Math.floor(total*.75)),other=total-give;return m.ask({ask:`How much money did ${b} put in?`,answer:other,unit:'dollars',context:[`${a} and ${b} put their money together to buy a present.`,`They spent ${f} of the money and had $${left} left.`,`${a} had put in $${give}.`],
     clue:'First find how much money they had altogether.',start:`$${left} is ${rest} of all the money.`,
     steps:[[`The money left is ${keep} out of ${fd} parts. Find 1 part.`,`$${left} ÷ ${keep} = $${part}`],['Find the total money.',`$${part} × ${fd} = $${total}`],[`Take away ${a}'s money.`,`$${total} − $${give} = $${other}`]],
     slips:[{value:total,slip:'the total was given',say:`That is all their money. Take away ${a}'s share.`},{value:Math.abs(left-give),slip:'the money left was used as the total',say:'Find the total money before they spent any.'}]});}
   if(v===2){const k=fd>2*fn?[fn,fd]:[keep,fd],s=k[0]*part,l=total-s;return m.ask({ask:`How much more money did ${a} have left than ${a} spent?`,answer:l-s,unit:'dollars',context:[`${a} spent $${s}. This was ${k[0]}/${fd} of the money ${a} had at first.`],
     clue:'Find the value of one part first.',start:`Find the value of one part from $${s}.`,
     steps:[['Find 1 part.',`$${s} ÷ ${k[0]} = $${part}`],['Find the money left.',`$${part} × ${fd-k[0]} = $${l}`],['Find the difference.',`$${l} − $${s} = $${l-s}`]],
     slips:[{value:l,slip:'the money left was given',say:'Compare the money left with the money spent.'},{value:total,slip:'the money at first was given',say:'The question asks how much more was left than was spent.'}]});}
   const x=m.r.int(3,spent-3),y=spent-x,thing=m.r.pick([['a game','a book'],['a jacket','a cap'],['a racket','a ball']]);
   return m.ask({ask:`How much did ${a} pay for the ${thing[0].slice(2)}?`,answer:x,unit:'dollars',context:[`${a} had $${total}. ${a} bought ${thing[0]} and then spent $${y} on ${thing[1]}.`,`${a} had ${rest} of the money left.`],
    clue:'Find the money left first. The rest of the money was spent.',start:`Find ${rest} of $${total}.`,
    steps:[['Find the money left.',`$${total} ÷ ${fd} × ${keep} = $${left}`],['Find the money spent altogether.',`$${total} − $${left} = $${spent}`],[`Take away the cost of ${thing[1]}.`,`$${spent} − $${y} = $${x}`]],
    slips:[{value:spent,slip:'both items were counted',say:`That is the cost of both items. Take away $${y}.`},{value:left,slip:'the money left was given',say:'That is the money left. Find the money spent.'}]});
  }},
 {id:'p4-factor-and-multiple',family:'whole-numbers:F019',from:[6909,27556,29547],title:'What number am I?',objective:'Find the number that is both a factor and a multiple as the clues say.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),numbers=[24,36,40,48,56,60,72,80,84,90,96];
   if(v===2){
    const add=m.r.int(2,5),list:{of:number;div:number;lo:number;x:number}[]=[];
    for(const of of numbers)for(const div of [4,5,6,7,8,9,10])for(let lo=10;lo<=60;lo+=5){const hit=factorsOf(of).filter(x=>(x+add)%div===0&&x+add>lo);if(hit.length===1)list.push({of,div,lo,x:hit[0]});}
    const {of,div,lo,x}=m.r.pick(list),f=factorsOf(of);
    return m.ask({ask:'What is the number?',answer:x,context:[`I am a factor of ${of}.`,`When you add ${add} to me, you get a multiple of ${div} that is greater than ${lo}.`],
     clue:'List all the factors first. Then test each one with the second clue.',start:`Write the factors of ${of} in pairs, starting with 1 × ${of}.`,
     steps:[['List the factors.',f.join(', ')],[`Add ${add} to each factor and look for a multiple of ${div} greater than ${lo}.`,`${x} + ${add} = ${x+add}`],['So the number is the factor that works.',`${x}`]],
     slips:[{value:x+add,slip:`${add} was not taken off again`,say:`That is the number after adding ${add}. Give the number before adding.`}]});
   }
   // Exactly one number in the range fits both clues, but several are multiples.
   const of=m.r.pick(numbers),options:{lo:number;hi:number;div:number;x:number}[]=[];
   for(const div of [3,4,5,6,7,8,9])for(let lo=5;lo<60;lo+=5)for(let gap=10;gap<=30;gap+=5){const hi=lo+gap,inside=Array.from({length:hi-lo-1},(_,i)=>lo+1+i).filter(x=>x%div===0&&(v!==1||x%2===1)),hit=inside.filter(x=>of%x===0);if(hit.length===1&&inside.length>1)options.push({lo,hi,div,x:hit[0]});}
   const {lo,hi,div,x}=options.length?m.r.pick(options):{lo:10,hi:30,div:5,x:15};
   const answerOf=options.length?of:45;
   return m.ask({ask:'What is the number?',answer:x,context:[`I am ${v===1?'an odd number':'a number'} greater than ${lo} but less than ${hi}.`,`I am a multiple of ${div} and a factor of ${answerOf}.`],
    clue:'List the numbers that fit the range and the multiples. Then test which one is a factor.',start:`List the multiples of ${div} between ${lo} and ${hi}.`,
    steps:[[`List the ${v===1?'odd ':''}multiples of ${div} between ${lo} and ${hi}.`,Array.from({length:hi-lo-1},(_,i)=>lo+1+i).filter(y=>y%div===0&&(v!==1||y%2===1)).join(', ')],[`Find the one that divides ${answerOf} with no remainder.`,`${answerOf} ÷ ${x} = ${answerOf/x}, so the number is ${x}`]],
    slips:[{value:div,slip:'the range was not checked',say:`The number must be between ${lo} and ${hi}.`}]});
  }},
 {id:'p4-money-gap-then-times',family:'money:F002',from:[13507,105586],title:'Money before and after spending',objective:'Use equal parts to compare money before and after spending.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),k=m.r.pick([2,3,4]),part=m.r.int(12,95),times=k===2?'twice':k===3?'3 times':'4 times';
   if(v===0){const d=m.r.int(15,90),spend=d+(k-1)*part,left=part,first=left+spend,other=first-d;return m.ask({ask:`How much money did ${a} have at first?`,answer:first,unit:'dollars',context:[`At first, ${a} had $${d} more than ${b}.`,`After ${a} spent $${spend}, ${b} had ${times} as much money as ${a}.`],
     clue:`${b}'s money did not change. Draw bars for the end.`,start:`After spending, ${a} has 1 part and ${b} has ${k} parts. ${a} now has less than ${b}. How much less?`,
     steps:[[`Find how much less ${a} has than ${b} at the end.`,`$${spend} − $${d} = $${spend-d}`],[`This is ${k-1} ${k===2?'part':'parts'}. Find 1 part, which is ${a}'s money left.`,`$${spend-d} ÷ ${k-1} = $${left}`],['Add back the money spent.',`$${left} + $${spend} = $${first}`]],
     slips:[{value:left,slip:'the money left was given',say:`That is ${a}'s money at the end. Add back what was spent.`},{value:other,slip:`${b}'s money was given`,say:`That is ${b}'s money. Find ${a}'s money at first.`}]});}
   if(v===1){const keep=m.r.int(10,60),sb=m.r.int(8,50),bf=keep+sb,af=k*bf,sa=af-keep;return m.ask({ask:`How much money did ${b} have at first?`,answer:bf,unit:'dollars',context:[`At first, ${a} had ${times} as much money as ${b}.`,`After ${a} spent $${sa} and ${b} spent $${sb}, they had the same amount of money left.`],
     clue:'They end with the same amount, so the extra money at first was all used in the extra spending.',start:`Draw ${k} parts for ${a} and 1 part for ${b}.`,
     steps:[[`${a} spent this much more than ${b}.`,`$${sa} − $${sb} = $${sa-sb}`],[`This is the gap at first, which is ${k-1} ${k===2?'part':'parts'}. Find 1 part.`,`$${sa-sb} ÷ ${k-1} = $${bf}`]],
     slips:[{value:af,slip:`${a}'s money was given`,say:`That is ${a}'s money. Find ${b}'s.`},{value:keep,slip:'the money left was given',say:'That is the money left. Find the money at first.'}]});}
   if(v===2){const sb=m.r.int(8,40),sa=sb+(k-1)*part,same=sa+part;return m.ask({ask:`How much money did ${a} have left?`,answer:part,unit:'dollars',context:[`${a} and ${b} had the same amount of money at first.`,`${a} spent $${sa} and ${b} spent $${sb}. Then ${b} had ${times} as much money left as ${a}.`],
     clue:'They started equal. The one who spent more has less left.',start:`Draw 1 part for ${a}'s money left and ${k} parts for ${b}'s.`,
     steps:[[`Find how much more ${a} spent.`,`$${sa} − $${sb} = $${sa-sb}`],[`This is the gap at the end, which is ${k-1} ${k===2?'part':'parts'}. Find 1 part.`,`$${sa-sb} ÷ ${k-1} = $${part}`]],
     slips:[{value:k*part,slip:`${b}'s money left was given`,say:`That is ${b}'s money left. Find ${a}'s.`},{value:same,slip:'the money at first was given',say:'The question asks for the money left.'}]});}
   const small=m.r.int(20,90),gap=(k-1)*small,sa=m.r.int(gap+5,gap+small-5),sb=sa-gap,end=k*small-sa;
   return m.ask({ask:'How much money did each of them have left?',answer:end,unit:'dollars',context:[`At first, ${a} had ${times} as much money as ${b}.`,`${a} spent $${sa} and ${b} spent $${sb}. Then they had the same amount of money left.`],
    clue:'Find the money at first from the difference in spending.',start:`${a} spent more than ${b} by the same amount as ${a} had more at first.`,
    steps:[['Find the difference in spending.',`$${sa} − $${sb} = $${gap}`],[`This is ${k-1} ${k===2?'part':'parts'}. Find ${b}'s money at first.`,`$${gap} ÷ ${k-1} = $${small}`],[`Take away what ${b} spent.`,`$${small} − $${sb} = $${end}`]],
    slips:[{value:small,slip:'the money at first was given',say:`That is ${b}'s money at first. Take away what was spent.`},{value:gap,slip:'the difference was given',say:'Use the difference to find one part first.'}]});
  }},
 {id:'p4-surplus-and-shortfall',family:'money:F012',from:[48658],title:'Money left over or not enough',objective:'Compare two purchases to find the price of one item.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),[item,per]=m.r.pick([['prawns',[12,19]],['grapes',[6,12]],['fish',[8,15]],['cherries',[11,18]]] as [string,number[]][]),price=m.r.int(per[0]*2,per[1]*2)/2,small=m.r.int(2,4),extra=m.r.int(3,5),big=small+extra;
   const left=m.r.int(4,Math.floor(price*extra*2)-4)/2,need=price*extra-left,cash=price*small+left,$=(n:number)=>money(n);
   const context=[`${a} and ${b} had the same amount of money. All the ${item} were sold at the same price per kilogram.`,`After ${a} bought ${small} kg of ${item}, ${a} had ${$(left)} left.`,`${b} wanted to buy ${big} kg of ${item} but needed ${$(need)} more.`];
   const clue='The money left over and the money still needed together pay for the extra kilograms.';
   const steps:Step[]=[['Find how many more kilograms the second purchase has.',`${big} − ${small} = ${extra} kg`],['Add the money left over and the money needed.',`${$(left)} + ${$(need)} = ${$(price*extra)}`],['Find the price of 1 kg.',`${$(price*extra)} ÷ ${extra} = ${$(price)}`]];
   const start=`${big} kg is ${extra} kg more than ${small} kg. What pays for those ${extra} kg?`;
   if(v===0)return m.ask({ask:`How much did 1 kg of ${item} cost?`,answer:price.toFixed(2),unit:'dollars',context,clue,start,steps,
    slips:[{value:(price*extra/big).toFixed(2),slip:'it was shared among all the kilograms of the bigger purchase',say:`Share it among the extra ${extra} kg only.`},{value:(Math.abs(need-left)/extra).toFixed(2),slip:'the two amounts were subtracted',say:'Add the money left and the money needed.'}]});
   if(v===1)return m.ask({ask:`How much money did ${a} have at first?`,answer:cash.toFixed(2),unit:'dollars',context,clue,start,steps:[...steps,[`Add the cost of ${small} kg and the money left.`,`${$(price)} × ${small} + ${$(left)} = ${$(cash)}`]],
    slips:[{value:(price*small).toFixed(2),slip:'the money left was not added',say:`${a} still had ${$(left)} left. Add it.`},{value:(price*big).toFixed(2),slip:`the cost of ${big} kg was given`,say:`${b} did not have enough for ${big} kg.`}]});
   const want=big+m.r.int(1,3);
   return m.ask({ask:`How much would ${want} kg of ${item} cost?`,answer:(price*want).toFixed(2),unit:'dollars',context,clue,start,steps:[...steps,[`Multiply by ${want}.`,`${$(price)} × ${want} = ${$(price*want)}`]],
    slips:[{value:price.toFixed(2),slip:'the price of 1 kg was given',say:`Now find the cost of ${want} kg.`}]});
  }},
 {id:'p4-share-a-right-angle',family:'angles:F009',from:[56775,93250],title:'Parts of a right angle',objective:'Share a right angle in a square among smaller angles.',skillIds:['P4.S.ANGLE.01','P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(4),s=6,A:Pt=[0,0];
   const draw=(cuts:number[],names:string[],label:string)=>{const at=(d:number):Pt=>d<=45?[s,s*Math.tan(d*Math.PI/180)]:[s/Math.tan(d*Math.PI/180),s],dirs=[0,...cuts,90];
    return figure(label,[{k:'poly',p:rect(0,0,s,s)},...cuts.map(d=>({k:'line' as const,p:[A,at(d)]})),...names.map((t,i)=>({k:'angle' as const,at:A,a:polar(A,s,dirs[i]),b:polar(A,s,dirs[i+1]),t,far:62+i%2*24}))]);};
   const right='All the angles of a square are right angles.';
   if(v===0){const n=m.r.pick([2,3,5,6,9,10]),each=90/n;
    return m.ask({ask:'Find the size of ∠x.',answer:each,unit:'°',context:[`The figure is a square. One corner is cut into ${n} equal angles by straight lines. One of them is ∠x.`],
     picture:draw(Array.from({length:n-1},(_,i)=>each*(i+1)),['x',...Array(n-1).fill('')],`A square with one corner split into ${n} equal angles. One of them is marked x.`),
     clue:right,start:`The ${n} equal angles together make one right angle.`,steps:[['A corner of a square is a right angle.','90°'],[`Share it into ${n} equal angles.`,`90° ÷ ${n} = ${each}°`]],
     slips:[{value:180/n,slip:'180° was shared',say:'A corner of a square is 90°, not 180°.'},{value:360/n,slip:'360° was shared',say:'Only one corner is being split. It is 90°.'}]});}
   if(v===1){const k=m.r.pick([2,4,5]),y=90/(k+1),x=k*y;
    return m.ask({ask:'Find the size of ∠x.',answer:x,unit:'°',context:['The figure is a square. A straight line splits one corner into ∠x and ∠y.',`∠x is ${k===2?'twice':k+' times'} as big as ∠y.`],
     picture:draw([y],['y','x'],`A square with one corner split by a line into angle y and the larger angle x, which is ${k} times y.`),
     clue:right,start:`Think of ∠y as 1 part and ∠x as ${k} parts.`,steps:[['Count the equal parts.',`1 + ${k} = ${k+1} parts`],['Find 1 part.',`90° ÷ ${k+1} = ${y}°`],['Find ∠x.',`${y}° × ${k} = ${x}°`]],
     slips:[{value:y,slip:'∠y was given',say:'That is the smaller angle. Find ∠x.'},{value:90/k,slip:'the right angle was shared without counting the part for y',say:`There are ${k+1} parts altogether.`}]});}
   if(v===2){const each=m.r.int(20,38),known=90-2*each;
    return m.ask({ask:'Find the size of ∠x.',answer:each,unit:'°',context:[`The figure is a square. Two straight lines split one corner into three angles.`,`One angle is ${known}°. The other two angles are equal, and each is ∠x.`],
     picture:draw([each,each+known],['x',`${known}°`,'x'],`A square with one corner split into three angles: x, ${known} degrees and x.`),
     clue:right,start:`Take ${known}° away from the right angle first.`,steps:[['Find what is left of the right angle.',`90° − ${known}° = ${2*each}°`],['Share it into 2 equal angles.',`${2*each}° ÷ 2 = ${each}°`]],
     slips:[{value:2*each,slip:'both angles were given together',say:'That is two angles together. Halve it.'},{value:(180-known)/2,slip:'180° was used',say:'A corner of a square is 90°.'}]});}
   const [p,q]=m.r.pick([[2,3],[3,2],[2,2],[4,4],[3,5],[5,3]]),y=90/(1+p+q),x=p*y,z=q*y;
   return m.ask({ask:'Find the size of ∠x.',answer:x,unit:'°',context:['The figure is a square. Two straight lines split one corner into ∠x, ∠y and ∠z.',`∠x is ${p===2?'twice':p+' times'} as big as ∠y. ∠z is ${q===2?'twice':q+' times'} as big as ∠y.`],
    picture:draw([x,x+y],['x','y','z'],'A square with one corner split by two lines into angles x, y and z.'),
    clue:right,start:`Let ∠y be 1 part. How many parts are ∠x and ∠z?`,steps:[['Count all the parts.',`${p} + 1 + ${q} = ${p+q+1} parts`],['Find 1 part.',`90° ÷ ${p+q+1} = ${y}°`],['Find ∠x.',`${y}° × ${p} = ${x}°`]],
    slips:[{value:y,slip:'∠y was given',say:'That is 1 part. Find ∠x.'},{value:z,slip:'∠z was given',say:'That is ∠z. Find ∠x.'}]});
  }},
 {id:'p4-time-zones',family:'time:F015',from:[92680,94423],title:'Times in two cities',objective:'Use the time difference between two cities to find a time or a day.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(4),[city,off]=m.r.pick([['Tokyo',60],['Seoul',60],['Bangkok',-60],['Jakarta',-60],['Dubai',-240],['Delhi',-150]] as [string,number][]),n=Math.abs(off),side=off>0?'ahead of':'behind',gap=n%60?`${Math.floor(n/60)} h ${n%60} min`:`${n/60} ${n===60?'hour':'hours'}`,fact=`The time in ${city} is ${gap} ${side} the time in Singapore.`;
   const flight=m.r.int(3,7)*60+m.r.int(1,11)*5,dir=off>0?'+':'−',back=off>0?'−':'+';
   if(v===0||v===1){const dep=m.r.int(6,12)*60+m.r.int(1,11)*5,sgArr=dep+flight,arr=sgArr+off;
    if(v===0)return chooseTime(m,{ask:`What was the time in ${city} when the plane landed? Give your answer using the 24-hour clock.`,context:[fact,`A plane left Singapore at ${t24(dep)}, Singapore time. The flight to ${city} took ${dur(flight)}.`],
     clue:'Find the landing time on the Singapore clock first. Then change it to the other city.',start:`Add ${dur(flight)} to ${t24(dep)}.`,steps:[['Find the Singapore time when the plane landed.',`${t24(dep)} + ${dur(flight)} = ${t24(sgArr)}`],[`Change it to ${city} time.`,`${t24(sgArr)} ${dir} ${gap} = ${t24(arr)}`]]},arr,t24,[[sgArr,'the time difference was left out',`That is the Singapore time. Change it to ${city} time.`],[sgArr-off,'the time difference was used the wrong way',`${city} is ${side} Singapore.`]]);
    return chooseTime(m,{ask:`What was the time in Singapore when the plane left Singapore? Give your answer using the 24-hour clock.`,context:[fact,`A plane flew from Singapore to ${city}. The flight took ${dur(flight)}.`,`It landed at ${t24(arr)}, ${city} time.`],
     clue:'Change the landing time to Singapore time. Then count back.',start:`When it is ${t24(arr)} in ${city}, what time is it in Singapore?`,steps:[['Change the landing time to Singapore time.',`${t24(arr)} ${back} ${gap} = ${t24(sgArr)}`],['Count back the flight time.',`${t24(sgArr)} − ${dur(flight)} = ${t24(dep)}`]]},dep,t24,[[arr-flight,'the time difference was left out','The two cities have different clocks. Change to Singapore time.'],[arr+off-flight,'the time difference was used the wrong way',`${city} is ${side} Singapore.`]]);}
   const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],day=m.r.int(0,6);
   const say=(t:number)=>`${t12(t)} on ${days[(day+Math.floor(t/1440)+7)%7]}`;
   if(v===2){const behind=off<0,sg=behind?m.r.int(1,n/5-1)*5:1440-m.r.int(1,n/5-1)*5,there=sg+off;
    return chooseTime(m,{ask:`What are the time and day in ${city} then?`,context:[fact,`It is ${say(sg)} in Singapore.`],clue:'Move the clock by the time difference. Watch for midnight.',start:`Count ${gap} ${behind?'back':'on'} from ${t12(sg)}.`,
     steps:[[`${city} is ${side} Singapore, so count ${behind?'back':'on'}.`,`${say(sg)} ${dir} ${gap}`],['Midnight is crossed, so the day changes.',say(there)]]},there,say,[[there+(behind?1440:-1440),'the day was not changed','The count passes midnight, so the day changes.'],[sg-off,'the time difference was used the wrong way',`${city} is ${side} Singapore.`]]);}
   const dep=m.r.int(21,23)*60+m.r.int(0,11)*5,long=m.r.int(6,8)*60+m.r.int(1,11)*5,sgArr=dep+long,arr=sgArr+off;
   return chooseTime(m,{ask:`What were the time and day in ${city} when the plane landed?`,context:[fact,`A plane left Singapore at ${say(dep)}, Singapore time. The flight took ${dur(long)}.`],clue:'Find the landing time on the Singapore clock first. Then change it to the other city.',start:`Count ${dur(long)} on from ${t12(dep)}. It passes midnight.`,
    steps:[['Find the Singapore time and day when the plane landed.',say(sgArr)],[`Change it to ${city} time.`,`${say(sgArr)} ${dir} ${gap} = ${say(arr)}`]]},arr,say,[[sgArr,'the time difference was left out',`That is the Singapore time. Change it to ${city} time.`],[arr-1440,'the day was not changed','The flight passes midnight, so the day changes.']]);
  }},
 {id:'p4-ticket-takings',family:'data-graphs:F016',from:[7774,72162],title:'Ticket money from a bar graph',objective:'Read a bar graph and use one price to work out amounts of money.',skillIds:['P4.S.GRAPH.01','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),days=['Mon','Tue','Wed','Thu','Fri'],full=['Monday','Tuesday','Wednesday','Thursday','Friday'],values=days.map(()=>m.r.int(3,18)*20),price=m.r.int(3,9);
   const [i,j]=m.r.shuffle([0,1,2,3,4]),context=[`The bar graph shows the number of visitors to a playground. Each ticket costs $${price} and each visitor buys one ticket.`];
   if(v===0){const sum=values[i]+values[j];return m.ask({ask:`How much money was collected altogether on ${full[i]} and ${full[j]}?`,answer:sum*price,unit:'dollars',context,picture:{type:'bars',labels:days,values,scale:20},
     clue:'Find the number of visitors first.',start:`Read the bars for ${full[i]} and ${full[j]}.`,steps:[['Add the visitors on the two days.',`${values[i]} + ${values[j]} = ${sum}`],['Multiply by the ticket price.',`${sum} × $${price} = $${sum*price}`]],
     slips:[{value:sum,slip:'the number of visitors was given',say:'That is the number of visitors. Find the money.'},{value:values[i]*price,slip:'only one day was counted',say:'Count the visitors on both days.'}]});}
   const hi=values[i]>values[j]?i:j,lo=hi===i?j:i;if(values[hi]===values[lo])values[hi]+=40;const diff=values[hi]-values[lo];
   if(v===1)return m.ask({ask:`How much more money was collected on ${full[hi]} than on ${full[lo]}?`,answer:diff*price,unit:'dollars',context,picture:{type:'bars',labels:days,values,scale:20},
    clue:'Only the extra visitors make the difference in money.',start:`Read the bars for ${full[hi]} and ${full[lo]}.`,steps:[['Find how many more visitors there were.',`${values[hi]} − ${values[lo]} = ${diff}`],['Multiply by the ticket price.',`${diff} × $${price} = $${diff*price}`]],
    slips:[{value:diff,slip:'the difference in visitors was given',say:'Now multiply by the price of a ticket.'},{value:(values[hi]+values[lo])*price,slip:'the two days were added',say:'"How much more" asks for a difference.'}]});
   const extra=m.r.int(2,9)*10,ans=values[j]+extra;
   return m.ask({ask:'How many visitors were there on Saturday?',answer:ans,context:[...context,`Saturday is not shown in the graph. $${extra*price} more was collected on Saturday than on ${full[j]}.`],picture:{type:'bars',labels:days,values,scale:20},
    clue:'Change the difference in money into a difference in visitors.',start:`How many $${price} tickets make $${extra*price}?`,steps:[['Find how many more visitors there were.',`$${extra*price} ÷ $${price} = ${extra}`],[`Add this to ${full[j]}'s visitors.`,`${values[j]} + ${extra} = ${ans}`]],
    slips:[{value:extra,slip:'only the extra visitors were given',say:`Add them to the visitors on ${full[j]}.`},{value:values[j]+extra*price,slip:'the money was added to the visitors',say:'Divide the money by the ticket price first.'}]});
  }},
 {id:'p4-linked-prices',family:'money:F018',from:[27585,28581],title:'Prices that depend on each other',objective:'Work out each price from how it compares with another, then add.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),a=m.r.pick(NAMES);
   if(v===0){const shelf=m.r.int(12,45)*10,d=m.r.int(10,79)*10,desk=shelf+d,k=m.r.pick([2,3]),sum=shelf+desk,all=sum+k*shelf;
    return m.pair({ask:'(a) What is the cost of the bookshelf? (b) What is the total cost of the bookshelf, the study table and the sofa?',context:[`A bookshelf and a study table cost $${num(sum)} altogether. The study table costs $${d} more than the bookshelf.`,`A sofa costs ${k===2?'twice':'3 times'} as much as the bookshelf.`],
     clue:'Take away the extra money to get two equal amounts.',start:`Take $${d} away from $${num(sum)}. What is left is the cost of 2 bookshelves.`,
     steps:[['Take away the extra cost of the table.',`$${sum} − $${d} = $${sum-d}`],['(a) Halve it to get the bookshelf.',`$${sum-d} ÷ 2 = $${shelf}`],['Find the cost of the sofa.',`$${shelf} × ${k} = $${shelf*k}`],['(b) Add the sofa to the other two.',`$${sum} + $${shelf*k} = $${all}`]]},[shelf,all],['(a) Bookshelf ($)','(b) Total ($)']);}
   if(v===1){const p=m.r.int(12,60),d1=m.r.int(5,30),d2=m.r.int(5,30),q=p+d1,r=q+d2,all=p+q+r;
    return m.ask({ask:'How much do the three items cost altogether?',answer:all,unit:'dollars',context:[`A cap costs $${p}. A shirt costs $${d1} more than the cap. A pair of shoes costs $${d2} more than the shirt.`],
     clue:'Find each price in order.',start:`The shirt costs $${d1} more than $${p}.`,steps:[['Find the price of the shirt.',`$${p} + $${d1} = $${q}`],['Find the price of the shoes.',`$${q} + $${d2} = $${r}`],['Add the three prices.',`$${p} + $${q} + $${r} = $${all}`]],
     slips:[{value:p+d1+d2,slip:'the differences were added once',say:'Find the price of each item first, then add the three prices.'},{value:p+q+p+d2,slip:'the shoes were compared with the cap',say:'The shoes cost more than the shirt, not the cap.'}]});}
   if(v===2){const walnut=m.r.int(14,19)*5,choc=m.r.int(11,16)*5,d=m.r.int(2,7)*5,almond=walnut+d,change=m.r.int(20,170)*5,paid=choc+almond+change,$=(c:number)=>money(c/100);
    return m.ask({ask:`How much money did ${a} give the seller?`,answer:(paid/100).toFixed(2),unit:'dollars',context:[`One almond cookie costs ${d} cents more than one walnut cookie.`,`${a} bought one chocolate cookie and one almond cookie, and received ${$(change)} change.`],picture:table('Cookie prices',['Cookie','Price of each'],[['Chocolate',`${choc} cents`],['Walnut',`${walnut} cents`]]),
     clue:'The money given is the cost of the cookies plus the change.',start:`First find the price of the almond cookie from the walnut price.`,
     steps:[['Find the price of an almond cookie.',`${walnut} + ${d} = ${almond} cents`],['Find the cost of the two cookies.',`${choc} + ${almond} = ${choc+almond} cents = ${$(choc+almond)}`],['Add the change.',`${$(choc+almond)} + ${$(change)} = ${$(paid)}`]],
     slips:[{value:((choc+walnut+change)/100).toFixed(2),slip:'the walnut price was used',say:'The almond cookie costs more than the walnut cookie.'},{value:((choc+almond)/100).toFixed(2),slip:'the change was left out',say:'Add the change to the cost of the cookies.'}]});}
   const p=m.r.int(5,40),d=m.r.int(3,25),q=p+d,k=m.r.pick([2,3,4]),r=k*(p+q);
   return m.ask({ask:'What is the price of the tent?',answer:r,unit:'dollars',context:[`A torch costs $${p}. A sleeping bag costs $${d} more than the torch.`,`A tent costs ${k} times as much as the torch and the sleeping bag together.`],
    clue:'Find the two smaller prices and their sum first.',start:`The sleeping bag costs $${p} + $${d}.`,steps:[['Find the price of the sleeping bag.',`$${p} + $${d} = $${q}`],['Add the torch and the sleeping bag.',`$${p} + $${q} = $${p+q}`],[`Multiply by ${k}.`,`$${p+q} × ${k} = $${r}`]],
    slips:[{value:k*q,slip:'only the sleeping bag was multiplied',say:'The tent is compared with both items together.'},{value:p+q,slip:'the two smaller prices were given',say:'Now find the price of the tent.'}]});
  }},
 {id:'p4-part-of-pay-then-compare',family:'new:whole-from-fraction',from:[92692],title:'Find the whole, then compare',objective:'Use a fraction of an amount to find the whole, then work out another amount.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),d=m.r.pick([5,6,7,8,9]),n=m.r.int(2,d-1),g=gcd(n,d),num_=n/g,den=d/g,part=m.r.int(12,45)*20,spent=num_*part,whole=den*part,diff=m.r.int(2,9)*30,other=v?whole+diff:whole-diff;
   if(num_===1)return m.ask({ask:'What was Mrs Tan\'s salary?',answer:whole-diff,unit:'dollars',context:[`Mr Tan saved $${spent}. This was 1/${den} of his salary.`,`Mrs Tan's salary was $${diff} less than Mr Tan's salary.`],clue:'Find Mr Tan\'s whole salary first.',start:`$${spent} is 1 out of ${den} equal parts.`,steps:[['Find Mr Tan\'s salary.',`$${spent} × ${den} = $${whole}`],['Take away the difference.',`$${whole} − $${diff} = $${whole-diff}`]],slips:[{value:whole,slip:'Mr Tan\'s salary was given',say:'Now find Mrs Tan\'s salary.'},{value:spent-diff,slip:'the part was used as the salary',say:'Find the whole salary first.'}]});
   return m.ask({ask:'What was Mrs Tan\'s salary?',answer:other,unit:'dollars',context:[`Mr Tan spent $${spent}. This was ${num_}/${den} of his salary.`,`Mrs Tan's salary was $${diff} ${v?'more':'less'} than Mr Tan's salary.`],
    clue:'Find Mr Tan\'s whole salary first.',start:`$${spent} is ${num_} out of ${den} equal parts. Find 1 part.`,
    steps:[['Find 1 part.',`$${spent} ÷ ${num_} = $${part}`],['Find Mr Tan\'s salary.',`$${part} × ${den} = $${whole}`],[v?'Add the difference.':'Take away the difference.',`$${whole} ${v?'+':'−'} $${diff} = $${other}`]],
    slips:[{value:whole,slip:'Mr Tan\'s salary was given',say:'Now find Mrs Tan\'s salary.'},{value:v?spent+diff:spent-diff,slip:'the money spent was used as the salary',say:'Find the whole salary first.'}]});
  }},
 {id:'p4-angle-in-rectangle',family:'new:rectangle-corner-angle',from:[18777],title:'Angles at a corner of a rectangle',objective:'Use the right angle at a corner of a rectangle to find a missing angle.',skillIds:['P4.S.SHAPE.01','P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(2),w=10,h=7,A:Pt=[0,0],at=(d:number):Pt=>{const t=Math.tan(d*Math.PI/180);return w*t<=h?[w,w*t]:[h/t,h];};
   const corner=(cuts:number[],names:string[],label:string)=>{const dirs=[0,...cuts,90],E=cuts.map(at);
    return figure(label,[{k:'poly',p:rect(0,0,w,h)},...E.map(e=>({k:'line' as const,p:[A,e]})),...names.map((t,i)=>({k:'angle' as const,at:A,a:polar(A,5,dirs[i]),b:polar(A,5,dirs[i+1]),t,far:66+i%2*24})),
     {k:'text',at:A,t:'A',dx:-12,dy:12},{k:'text',at:[w,0],t:'B',dx:12,dy:12},{k:'text',at:[w,h],t:'C',dx:12,dy:-10},{k:'text',at:[0,h],t:'D',dx:-12,dy:-10}]);};
   if(v===0){const x=m.r.int(18,70),y=90-x;return m.ask({ask:'Find the size of ∠y.',answer:y,unit:'°',context:[`ABCD is a rectangle. A straight line from A splits the right angle at A into an angle of ${x}° and ∠y.`],
     picture:corner([x],[`${x}°`,'y'],`Rectangle ABCD with a line from corner A. The angle between AB and the line is ${x} degrees. The angle between the line and AD is y.`),
     clue:'Each corner of a rectangle is a right angle.',start:`∠y and ${x}° together make the angle at A.`,steps:[['The angle at corner A is a right angle.','90°'],['Take away the given angle.',`90° − ${x}° = ${y}°`]],
     slips:[{value:180-x,slip:'180° was used',say:'A corner of a rectangle is 90°.'},{value:x,slip:'the given angle was copied',say:'The two angles are parts of the right angle. Subtract from 90°.'}]});}
   const p=m.r.int(20,35),q=m.r.int(20,35),y=90-p-q;return m.ask({ask:'Find the size of ∠y.',answer:y,unit:'°',context:[`ABCD is a rectangle. Two straight lines from A split the right angle at A into angles of ${p}°, ∠y and ${q}°, as shown.`],
    picture:corner([p,p+y],[`${p}°`,'y',`${q}°`],`Rectangle ABCD with two lines from corner A. The angles from AB to AD are ${p} degrees, y and ${q} degrees.`),
    clue:'Each corner of a rectangle is a right angle.',start:'Add the two given angles first.',steps:[['Add the two given angles.',`${p}° + ${q}° = ${p+q}°`],['Take them away from the right angle.',`90° − ${p+q}° = ${y}°`]],
    slips:[{value:90-p,slip:'only one angle was taken away',say:'Take away both given angles.'},{value:180-p-q,slip:'180° was used',say:'A corner of a rectangle is 90°.'}]});
  }},
 {id:'p4-words-to-numerals',family:'new:numbers-in-words',from:[90430,42039,44964],title:'Write a number in numerals',objective:'Write a number up to 100 000 in figures from its words.',skillIds:['P4.S.WN.04'],
  make:m=>{
   const v=m.variant(3),t=m.r.int(11,99),h=v===0?m.r.int(1,9):0,te=v===1?m.r.int(2,9):m.r.int(1,9),o=m.r.int(1,9),n=v===2?t*1000+m.r.int(1,9)*100+o:t*1000+h*100+te*10+o,words=inWords(n);
   const below=n%1000;
   return m.ask({ask:`Write ${words} in numerals.`,answer:n,clue:'Write the thousands first. Then fill the hundreds, tens and ones places.',start:'Write how many thousands there are. Three digits must come after them.',
    steps:[['Write the number of thousands.',`${t}`],['Write the rest using exactly three digits.',`${String(below).padStart(3,'0')}`],['Put the two parts together.',`${n}`]],
    slips:[{value:Number(`${t}${below}`),slip:'a zero was left out',say:'There must be three digits after the thousands. Use 0 for an empty place.'},{value:Number(`${t}000${below}`),slip:'the two parts were written one after the other',say:'The hundreds, tens and ones go in the last three places.'}]});
  }},
 {id:'p4-equivalent-fraction',family:'new:equivalent-fraction',from:[20745],title:'Which fraction is equal?',objective:'Recognise a fraction that has the same value as another.',skillIds:['P3.S.FRAC.01','P3.S.FRAC.02'],
  make:m=>{
   const [n,d]=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5],[4,5],[1,6],[5,6],[3,8],[5,8]]),k=m.r.int(2,6),answer=`${n*k}/${d*k}`;
   const wrong=[`${n+k}/${d+k}`,`${n*k}/${d*(k+1)}`,`${n*(k+1)}/${d*k}`,`${d*k-n*k}/${d*k}`,`${n}/${d*k}`].filter((w,i,all)=>{const [a,b]=w.split('/').map(Number);return a*d!==b*n&&a<b&&all.indexOf(w)===i;});
   return m.choose({ask:`Which of these fractions is equivalent to ${n}/${d}?`,answer,clue:'Equivalent fractions come from multiplying the top and bottom by the same number.',start:`Look for a fraction where ${n} and ${d} have both been multiplied by the same number.`,
    steps:[['Multiply the numerator and denominator by the same number.',`${n} × ${k} = ${n*k} and ${d} × ${k} = ${d*k}`],['So the equivalent fraction is',answer]],
    slips:[{value:`${n+k}/${d+k}`,slip:'the same number was added',say:'Multiply both numbers. Adding changes the value.'}]},wrong.slice(0,3));
  }},
 {id:'p4-decimal-places',family:'new:decimal-place-value',from:[20745],title:'Places in a decimal',objective:'Say which digit is in a decimal place and what it is worth.',skillIds:['P4.S.DEC.01'],
  make:m=>{
   const v=m.variant(2),digits=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,5),[a,b,c,d,e]=digits,text=`${a}${b}.${c}${d}${e}`,i=m.r.int(0,2),place=['tenths','hundredths','thousandths'][i],x=[c,d,e][i];
   const pos=['First','Second','Third'][i];
   if(v===0)return m.choose({ask:`In the number ${text}, which digit is in the ${place} place?`,answer:String(x),clue:'After the decimal point come the tenths, then the hundredths, then the thousandths.',start:'Start at the decimal point and move to the right.',
    steps:[[`The ${place} place is the ${pos.toLowerCase()} place after the decimal point.`],[`The digit there is`,String(x)]]},digits.filter(y=>y!==x).map(String).slice(0,3));
   const value=(x/10**(i+1)).toFixed(i+1);
   return m.choose({ask:`What is the value of the digit ${x} in ${text}?`,answer:value,clue:'The value depends on the place of the digit.',start:`Count how many places the digit ${x} is after the decimal point.`,
    steps:[[`The digit ${x} is in the ${place} place.`],[`So its value is ${x} ${place}.`,value]]},[String(x),...[1,2,3].filter(k=>k!==i+1).map(k=>(x/10**k).toFixed(k)),String(x*10)]);
  }},
 {id:'p4-place-value-sum',family:'new:place-value-sum',from:[52085],title:'Build a number from place values',objective:'Put place values together to make a number, using zero for empty places.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const places=[['ten thousand',10000],['thousand',1000],['hundred',100],['ten',10],['one',1]] as const,first=m.r.pick([0,0,1]),chosen=[first,...m.r.shuffle([1,2,3,4].filter(i=>i!==first)).slice(0,m.r.int(1,2))].sort((p,q)=>p-q);
   const parts=chosen.map(i=>({n:m.r.int(2,9),name:places[i][0],size:places[i][1]})),total=parts.reduce((s,p)=>s+p.n*p.size,0),sum=parts.map(p=>`${p.n} ${p.name}s`).join(' + ');
   const squashed=Number(parts.map(p=>p.n).join(''));
   return m.ask({ask:`What number is ${sum}?`,answer:total,clue:'Each part goes in its own place. Empty places need a 0.',start:`Write down the value of ${parts[0].n} ${parts[0].name}s first.`,
    steps:[['Write the value of each part.',parts.map(p=>p.n*p.size).join(', ')],['Add the values.',`${parts.map(p=>p.n*p.size).join(' + ')} = ${total}`]],
    slips:[{value:squashed,slip:'the empty places were left out',say:'Put a 0 in every place that has no part.'}]});
  }},
 {id:'p4-mixed-and-improper',family:'new:mixed-and-improper',from:[107238,44964],title:'Mixed numbers and improper fractions',objective:'Change between a mixed number and an improper fraction.',skillIds:['P4.S.FRAC.02'],
  make:m=>{
   const v=m.variant(2),d=m.r.pick([3,4,5,6,7,8,9,10,11,12]),w=m.r.int(1,6);let r=m.r.int(1,d-1);while(gcd(r,d)>1)r=m.r.int(1,d-1);const n=w*d+r;
   if(v===0)return m.ask({ask:`Change ${w} ${r}/${d} into an improper fraction.`,answer:`${n}/${d}`,extra:{requireImproper:true},clue:'Each whole is cut into as many parts as the denominator.',start:`How many equal parts of size 1/${d} are in ${w}?`,
    steps:[['Change the whole number into parts.',`${w} = ${w*d}/${d}`],['Add the fraction part.',`${w*d}/${d} + ${r}/${d} = ${n}/${d}`]],
    slips:[{value:`${w+r}/${d}`,slip:'the whole number was added to the numerator',say:`Each whole is worth ${d}/${d}, not 1/${d}.`},{value:`${w*r}/${d}`,slip:'the whole number was multiplied by the numerator',say:'Multiply the whole number by the denominator, then add the numerator.'}]});
   return m.ask({ask:`Write ${n}/${d} as a mixed number.`,answer:`${w} ${r}/${d}`,extra:{requireMixed:true},clue:'Find how many wholes are in the fraction. The rest stays as a fraction.',start:`How many groups of ${d} can you make from ${n}?`,
    steps:[['Divide the numerator by the denominator.',`${n} ÷ ${d} = ${w} remainder ${r}`],['The quotient is the whole number and the remainder is the numerator.',`${w} ${r}/${d}`]],
    slips:[{value:`${r} ${w}/${d}`,slip:'the quotient and remainder were swapped',say:'The quotient is the number of wholes. The remainder goes on top.'}]});
  }},
 {id:'p4-rest-of-a-group',family:'new:remaining-fraction',from:[79267],title:'The rest of a group',objective:'Find the fraction that is left, and use it to find the whole group.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(2),[d,small]=m.r.pick([[8,4],[10,5],[12,4],[12,3],[12,6],[9,3],[10,2]]),k=d/small,a=m.r.int(1,small-1),b=m.r.int(1,Math.max(1,d-a*k-1));
   const bb=Math.min(b,d-a*k-1),rest=d-a*k-bb,men=fraction(a,small),women=fraction(bb,d),ans=fraction(rest,d),one=m.r.int(6,30),kids=rest*one,all=d*one;
   const context=[`At a fair, ${men} of the people were men, ${women} of the people were women and the rest were children.`];
   const steps:Step[]=[['Write both fractions with the same denominator.',`${men} = ${a*k}/${d}`],['Take the men and women away from the whole.',`${d}/${d} − ${a*k}/${d} − ${bb}/${d} = ${rest}/${d}`]];
   const clue='The whole group is 1. Take away the parts you know.';
   if(v===0)return m.ask({ask:'What fraction of the people were children? Give your answer in its simplest form.',answer:ans,extra:{requireSimplified:true},context,clue,start:`Change the fractions so that both are out of ${d}.`,steps:[...steps,['Simplify.',`${rest}/${d} = ${ans}`]],
    slips:[{value:fraction(a*k+bb,d),slip:'the adults were given',say:'That is the fraction of men and women. Find the rest.'}]});
   return m.ask({ask:'How many people were at the fair altogether?',answer:all,context:[...context,`There were ${kids} children.`],clue,start:`First find the fraction of the people who were children.`,
    steps:[...steps,[`${kids} children make ${rest} out of ${d} equal parts. Find 1 part.`,`${kids} ÷ ${rest} = ${one}`],[`Find all ${d} parts.`,`${one} × ${d} = ${all}`]],
    slips:[{value:kids*d,slip:'the children were taken as 1 part',say:`The children make ${rest} parts, not 1.`},{value:all-kids,slip:'only the adults were counted',say:'Count everyone, including the children.'}]});
  }},
 {id:'p4-pour-and-share',family:'new:decimal-pour-and-share',from:[18536],title:'Pour out, then share',objective:'Subtract a decimal amount, then share what is left equally.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const n=m.r.pick([4,5,6,8,9]),each=m.r.int(115,395)/100,left=Math.round(each*n*100)/100,out=m.r.int(21,99)/10,total=Math.round((left+out)*100)/100,thing=m.r.pick([['A tank had','water','poured out of the tank','bottles'],['A pot had','soup','served from the pot','containers'],['A barrel had','juice','sold from the barrel','jugs']]);
   return m.ask({ask:`How much ${thing[1]} was in each of the ${thing[3]}?`,answer:each.toFixed(2),unit:'ℓ',context:[`${thing[0]} ${total.toFixed(2)} ℓ of ${thing[1]}. ${out.toFixed(1)} ℓ of it was ${thing[2]}.`,`The rest was poured equally into ${n} empty ${thing[3]}.`],
    clue:'Find what is left before sharing it.',start:`Subtract ${out.toFixed(1)} from ${total.toFixed(2)}. Line up the decimal points.`,
    steps:[[`Find the ${thing[1]} left.`,`${total.toFixed(2)} − ${out.toFixed(1)} = ${left.toFixed(2)} ℓ`],[`Share it equally among ${n}.`,`${left.toFixed(2)} ÷ ${n} = ${each.toFixed(2)} ℓ`]],
    slips:[{value:left.toFixed(2),slip:'the sharing was left out',say:`That is what was left. Share it among the ${n} ${thing[3]}.`}]});
  }},
 {id:'p4-letter-symmetry',family:'new:letter-symmetry',from:[115719],title:'Lines of symmetry in letters',objective:'Count the lines of symmetry of a capital letter.',skillIds:['P4.S.SYM.01'],
  make:m=>{
   const v=m.variant(2),one=['A','M','T','U','V','W','Y','C','D','E','B'],none=['F','G','J','L','N','P','R','S','Z'],both=['H','I','X'];
   const answer=m.r.pick(v?both:one),wrong=m.r.shuffle(v?[...one.slice(0,7),...none]:[...none,...both]).slice(0,3),lines=v?'exactly two lines':'only one line';
   return m.choose({ask:`Which of these capital letters has ${lines} of symmetry?`,answer,clue:'A line of symmetry folds a shape into two halves that fit exactly.',start:'For each letter, try a fold down the middle and a fold across the middle.',
    steps:[['Test a fold down the middle and a fold across the middle of each letter.'],[`The letter with ${lines} of symmetry is`,answer]]},wrong);
  }},
 {id:'p4-buy-in-groups',family:'new:buy-in-groups',from:[107238],title:'Buying in groups',objective:'Find how many items can be bought when they are sold in groups.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),a=m.r.pick(NAMES),size=m.r.int(3,6),price=m.r.int(2,5),groups=m.r.int(3,12),spare=m.r.int(1,price-1),cash=groups*price+spare,item=m.r.pick(['apples','pears','buns','pencils','stickers']),offer=`A shop sells ${item} at ${size} for $${price}. They are sold only in groups of ${size}.`;
   if(v===0)return m.ask({ask:`What is the greatest number of ${item} ${a} can buy with $${cash}?`,answer:groups*size,context:[offer],clue:'First find how many full groups the money can pay for.',start:`How many times can you take $${price} from $${cash}?`,
    steps:[['Find the number of full groups.',`${cash} ÷ ${price} = ${groups} remainder ${spare}`],['Find the number of items.',`${groups} × ${size} = ${groups*size}`]],
    slips:[{value:groups,slip:'the number of groups was given',say:`Each group has ${size} ${item}.`},{value:(groups+1)*size,slip:'one group too many was bought',say:`The money left, $${spare}, is not enough for another group.`}]});
   return m.ask({ask:`How much does ${a} pay for ${groups*size} ${item}?`,answer:groups*price,unit:'dollars',context:[offer],clue:'Find how many groups are needed.',start:`Divide ${groups*size} into groups of ${size}.`,
    steps:[['Find the number of groups.',`${groups*size} ÷ ${size} = ${groups}`],['Multiply by the price of one group.',`${groups} × $${price} = $${groups*price}`]],
    slips:[{value:groups*size*price,slip:'the price was taken for one item',say:`$${price} pays for ${size} ${item}, not 1.`},{value:groups,slip:'the number of groups was given',say:'Now find the price of those groups.'}]});
  }},
];
/** A time such as “2.35 p.m.” at the end of a sentence needs only one full stop. */
const oneStop=(p:Pattern):Pattern=>({...p,make:m=>JSON.parse(JSON.stringify(p.make(m)).replace(/([ap]\.m\.)\./g,'$1'))});
export default define(4,PATTERNS.map(oneStop));
