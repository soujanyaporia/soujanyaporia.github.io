import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,gcd,num,two,type Slip,type Step} from '../core/kit';

/** Primary 4 question types: graphs, clocks, sharing, fractions of a group, time and patterns. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun'];
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday'};
/** A clock time from minutes after midnight, written as 2.40 p.m. */
const clock=(t:number)=>{const x=((t%1440)+1440)%1440,h=Math.floor(x/60);return `${h%12||12}.${String(x%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
const face=(h:number,min:number)=>`${h}.${String(min).padStart(2,'0')}`;
const plural=(n:number,one:string)=>`${n} ${n===1?one:one+'s'}`;
/** A simple bar chart drawn on gridlines; heights are counted in grid intervals. */
function chart(label:string,names:string[],heights:(number|null)[],ticks:[number,string][],lines:number){
 const wide=1+names.length*2.4,items:FigureItem[]=[];
 for(let y=0;y<=lines;y++)items.push({k:'line',p:[[1,y],[wide,y]],thin:true,dash:y>0});
 heights.forEach((h,i)=>{const x=1.6+i*2.4;if(h!==null)items.push({k:'poly',p:rect(x,0,1.2,h),fill:'c'});items.push({k:'text',at:[x+.6,0],t:names[i],dy:-14});});
 items.push({k:'line',p:[[1,0],[1,lines+.4]]},...ticks.map(([y,t])=>({k:'text' as const,at:[1,y] as Pt,t,dx:-20})));
 return figure(label,items);
}

const PATTERNS:Pattern[]=[
 {id:'p4-graph-extremes',family:'data-graphs:F010',from:[105586,33244],title:'Greatest and least on a bar graph',objective:'Find the greatest and least values on a bar graph and compare them.',skillIds:['P4.S.GRAPH.01','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3),[thing,who]=m.r.pick([['bicycles','A shop'],['books','A school library'],['tickets','A booth'],['pencils','A bookshop']]),scale=m.r.pick([10,20,50]),n=m.r.pick([4,5]),labels=MONTHS.slice(0,n);
   const values=m.until(()=>labels.map(()=>scale*m.r.int(1,7)),x=>{const hi=Math.max(...x),lo=Math.min(...x);return hi>lo&&x.filter(y=>y===hi).length===1&&x.filter(y=>y===lo).length===1;});
   const hi=Math.max(...values),lo=Math.min(...values),verb=thing==='books'?'lent out':'sold',picture={type:'bars' as const,labels,values,scale};
   const context=[`The bar graph shows the number of ${thing} ${verb} each month.`,`${who} kept this record from January to ${n===4?'April':'May'}.`];
   const find:Step=['Read the tallest bar and the shortest bar.',`Greatest = ${hi}, least = ${lo}`],clue='Find the tallest bar and the shortest bar, then read each one against the scale.',start=`Look for the tallest and the shortest of the ${n} bars.`;
   if(v===0){const answer=fraction(lo,hi),g=gcd(lo,hi);
    return m.ask({ask:`The smallest number of ${thing} ${verb} in a month is what fraction of the greatest number? Give your answer in its simplest form.`,answer,context,picture,clue,start,extra:{requireSimplified:true},
     steps:[find,['Write the least over the greatest.',`${lo}/${hi}`],['Simplify the fraction.',`${lo}/${hi} = ${answer}  (divide top and bottom by ${g})`]],
     slips:[slip(fraction(hi-lo,hi),'the difference was used','Put the smallest number itself on top, not the difference.'),slip(fraction(lo,values.reduce((a,b)=>a+b,0)),'the total was used','Compare with the greatest month only, not with the total.')]});}
   const sum=v===2;
   return m.ask({ask:sum?`Find the total of the greatest and the smallest number of ${thing} ${verb} in a month.`:`What is the difference between the greatest and the smallest number of ${thing} ${verb} in a month?`,answer:sum?hi+lo:hi-lo,context,picture,clue,start,
    steps:[find,[sum?'Add the two numbers.':'Subtract the least from the greatest.',sum?`${hi} + ${lo} = ${hi+lo}`:`${hi} − ${lo} = ${hi-lo}`]],
    slips:[slip(sum?hi-lo:hi+lo,sum?'subtracted instead of added':'added instead of subtracted',sum?'The question asks for the total, so add the two.':'A difference means take the smaller from the bigger.'),slip(Math.abs(values[n-1]-values[0]),'the first and last bars were used','Use the tallest and shortest bars, not the first and last.')]});
  }},
 {id:'p4-clock-hand-turn',family:'angles:F020',from:[41018,46504],title:'Turning clock hands',objective:'Link the turn of a clock hand to right angles and the numbers on the clock.',skillIds:['P3.S.ANGLE.01','P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const n=m.r.int(2,3),from=m.r.int(1,11-3*n),to=from+3*n,am=m.r.pick(['a.m.','p.m.']);
    return m.ask({ask:`How many right angles does the hour hand turn through from ${from} ${am} to ${to} ${am}?`,answer:n,clue:'A right angle is a quarter turn. The hour hand takes 12 hours to make a full turn.',start:'Count the hours between the two times.',
     steps:[['Find the number of hours.',`${to} − ${from} = ${to-from} hours`],['The hour hand goes once round (4 right angles) in 12 hours, so 1 right angle takes 3 hours.','12 ÷ 4 = 3'],['Count the groups of 3 hours.',`${to-from} ÷ 3 = ${n}`]],
     slips:[slip(to-from,'hours were counted as right angles','That is the number of hours. One right angle takes 3 hours.'),slip((to-from)*30,'degrees were given','Give the number of right angles, not degrees.')]});}
   if(v===1){const n=m.r.int(1,3),h=m.r.int(1,11),min=m.r.pick([0,5,10,20,25,35,40]),a=h*60+min,b=a+15*n;
    return m.ask({ask:`How many right angles does the minute hand turn through from ${clock(a+720)} to ${clock(b+720)}?`,answer:n,clue:'The minute hand turns one right angle in 15 minutes.',start:'Find how many minutes pass between the two times.',
     steps:[['Find the number of minutes that pass.',`${15*n} minutes`],['The minute hand goes once round (4 right angles) in 60 minutes.','60 ÷ 4 = 15 minutes for 1 right angle'],['Count the groups of 15 minutes.',`${15*n} ÷ 15 = ${n}`]],
     slips:[slip(15*n,'minutes were given','That is the number of minutes. One right angle takes 15 minutes.'),slip(3*n,'numbers on the clock were counted','That counts the numbers passed. Every 3 numbers make one right angle.')]});}
   const s=m.r.int(1,12),deg=m.r.pick([90,180,270]),anti=m.r.int(0,1)===1&&deg!==180,step=deg/30,end=((s-1+(anti?12-step:step))%12)+1,other=((s-1+(anti?step:12-step))%12)+1;
   return m.ask({ask:`${m.r.pick(NAMES)} turns the minute hand ${deg}° ${anti?'anticlockwise':'clockwise'}. Which number does it point to now?`,answer:end,context:[`The minute hand of a clock points at ${s}.`],
    clue:'From one number to the next on a clock is a turn of 30°.',start:`Work out how many numbers the hand moves in a ${deg}° turn.`,
    steps:[['A full turn of 360° passes 12 numbers.','360° ÷ 12 = 30° for each number'],['Find how many numbers the hand moves.',`${deg}° ÷ 30° = ${step}`],[`Count ${step} numbers ${anti?'backwards':'forwards'} from ${s}.`,`The hand points at ${end}.`]],
    slips:[slip(other,'turned the wrong way',`Check the direction: ${anti?'anticlockwise goes back':'clockwise goes forward'} round the clock.`),slip(((s-1+(anti?11:1))%12)+1,'moved only one number','Each number is 30°, so this turn passes more than one number.')]});
  }},
 {id:'p4-line-graph-read',family:'data-graphs:F008',from:[58841,79831],title:'Find a time on a line graph',objective:'Trace from a value on a line graph to the time when it happens.',skillIds:['P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const hours=m.r.int(2,5),start=m.r.int(1,3),scale=m.r.pick([10,20,50]),labels=Array.from({length:6},(_,i)=>String(start+i));
    const drop=m.until(()=>Array.from({length:hours},()=>m.r.int(1,3)),x=>x.reduce((a,b)=>a+b,0)<=8),top=drop.reduce((a,b)=>a+b,0);
    const values=labels.map((_,i)=>scale*(top-drop.slice(0,i).reduce((a,b)=>a+b,0)));
    return m.ask({ask:'How many hours did it take to empty the tank completely?',answer:hours,unit:'hours',context:['The line graph shows the volume of water, in litres, in a tank.','The numbers below the graph are times in p.m.',`The water started to drain out at ${start} p.m.`],picture:{type:'bars',labels,values,scale,line:true},
     clue:'The tank is empty when the line first reaches 0.',start:'Find the first time on the graph where the volume is 0.',
     steps:[['Find when the volume first reaches 0 litres.',`${start+hours} p.m.`],['Count the hours from the start of draining.',`${start+hours} − ${start} = ${hours} hours`]],
     slips:[slip(start+hours,'the clock time was given','That is the time it became empty. Find how long it took from the start.'),slip(hours+1,'the points were counted','Count the gaps between the times, not the points.')]});}
   if(v===1){const [move,scale]=m.r.pick([['jog',1],['cycle',2]] as [string,number][]),labels=['0','10','20','30','40','50'],name=m.r.pick(NAMES);
    const gains=labels.slice(1).map(()=>m.r.int(1,2)),values=labels.map((_,i)=>scale*gains.slice(0,i).reduce((a,b)=>a+b,0)),at=m.r.int(2,5),d=values[at];
    return m.ask({ask:`How many minutes did ${name} take to ${move} ${d} km?`,answer:at*10,unit:'minutes',context:[`The line graph shows the total distance, in km, during ${name}’s ${move}.`,'The numbers below the graph are minutes from the start.'],picture:{type:'bars',labels,values,scale,line:true},
     clue:'Start at the distance on the side, go across to the line, then read down.',start:`Find ${d} on the distance scale and move across until you meet the line.`,
     steps:[[`Find the point on the line at ${d} km.`],['Read down to the number of minutes.',`${at*10} minutes`]],
     slips:[slip((at-1)*10,'the point before was read',`Check that the point you read is at ${d} km.`),slip(d,'the distance was repeated','That is the distance. Read the minutes below the point.')]});}
   const scale=m.r.pick([5,10,20]),thing=m.r.pick(['muffins','water bottles','story books','umbrellas']),zero=m.r.int(2,3),top=m.r.int(zero+1,7),labels=DAYS;
   const falls=[top];for(;falls.length<zero;)falls.push(m.r.int(zero-falls.length,falls[falls.length-1]-1));
   const values=labels.map((_,i)=>scale*(i<zero?falls[i]:i===zero||i===5?0:m.r.int(1,6)));
   const answer=FULL[labels[zero]];
   return m.choose({ask:`On which day did the shop first have no ${thing} left?`,answer,context:[`The line graph shows the number of ${thing} left in a shop at the end of each day.`],picture:{type:'bars',labels,values,scale,line:true},
    clue:'“None left” means the point is on 0.',start:'Read the points from left to right and stop at the first one on 0.',
    steps:[['Follow the graph from Monday.'],[`The first point on 0 is on ${answer}.`]],
    slips:[slip('Saturday','the last zero was chosen','That is a later day with none left. Find the first one.'),slip(FULL[labels[zero-1]],'the day before was chosen','On that day there were still some left. Look for the point on 0.')]},
    [FULL[labels[zero-1]],FULL[labels[zero+1]],'Saturday',FULL[labels[0]]]);
  }},
 {id:'p4-equal-share-rounded',family:'measurement:F005',from:[33244,43135],title:'Equal shares, rounded',objective:'Share an amount equally and round the answer as asked.',skillIds:['P4.S.DEC.07','P4.S.DEC.04'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r);
   const fine=(t:number,n:number)=>{const rest=t%n;return rest!==0&&2*rest!==n;};
   if(v===0){const d=m.until(()=>({n:m.r.int(4,9),total:m.r.int(20,60),poured:m.r.int(205,995)/100}),x=>{const left=Math.round((x.total-x.poured)*100);return left>x.n*200&&fine(left,x.n*100);});
    const left=Math.round((d.total-d.poured)*100)/100,q=left/d.n,answer=Math.round(q);
    return m.ask({ask:'How much water is in each pail? Round your answer to the nearest litre.',answer,unit:'ℓ',context:[`${who} has ${d.total} ℓ of water.`,`${who} pours ${d.poured.toFixed(2)} ℓ into a fish tank.`,`The rest is poured equally into ${d.n} pails.`],
     clue:'Find how much is left first, then share it equally.',start:`Subtract ${d.poured.toFixed(2)} ℓ from ${d.total} ℓ.`,
     steps:[['Find the water left.',`${d.total} − ${d.poured.toFixed(2)} = ${left.toFixed(2)} ℓ`],['Share it equally.',`${left.toFixed(2)} ÷ ${d.n} = ${q.toFixed(2)}… ℓ`],['Round to the nearest litre.',`${answer} ℓ`]],
     slips:[slip(Math.round(d.total/d.n),'the water poured out was not taken away','Take away the water in the fish tank before sharing.'),slip(answer===Math.floor(q)?Math.ceil(q):Math.floor(q),'rounded the wrong way','Look at the tenths digit to decide whether to round up or down.')]});}
   if(v===1){const [thing,part,u]=m.r.pick([['ribbon','pieces','cm'],['flour','bags','g'],['juice','glasses','ml'],['string','pieces','cm']]),d=m.until(()=>({n:m.r.int(6,9),total:m.r.int(205,985)}),x=>fine(x.total,x.n)),q=d.total/d.n,answer=Math.round(q);
    return m.ask({ask:`${u==='cm'?`How long is each piece of ${thing}`:`About how much ${thing} goes into each of the ${part}`}? Give your answer to the nearest ${u==='cm'?'centimetre':u==='g'?'gram':'millilitre'}.`,answer,unit:u,context:[`${who} divides ${d.total} ${u} of ${thing} equally into ${d.n} ${part}.`],
     clue:'Divide first, then round to the nearest whole number.',start:`Work out ${d.total} ÷ ${d.n} with a decimal quotient.`,
     steps:[['Share the amount equally.',`${d.total} ÷ ${d.n} = ${(Math.floor(q*10)/10).toFixed(1)}… ${u}`],['Round to the nearest whole number.',`${answer} ${u}`]],
     slips:[slip(answer===Math.floor(q)?Math.ceil(q):Math.floor(q),'rounded the wrong way','Look at the tenths digit: 5 or more rounds up.'),slip(d.total*d.n,'multiplied instead of divided','Sharing equally means divide.')]});}
   const d=m.until(()=>({a:m.r.int(120,450),k:m.r.int(2,4),n:m.r.int(6,9)}),x=>fine(x.a*(x.k+1),x.n)),big=d.a*d.k,all=big+d.a,q=all/d.n,answer=Math.round(q);
   return m.ask({ask:'How much juice is in each bottle? Round your answer to the nearest millilitre.',answer,unit:'ml',context:[`A jug holds ${d.a} ml of juice.`,`A pot holds ${d.k} times as much juice as the jug.`,`All the juice from both is shared equally into ${d.n} bottles.`],
    clue:'Find all the juice first, using the jug as 1 unit.',start:`The jug is 1 unit and the pot is ${d.k} units.`,
    steps:[['Find the juice in the pot.',`${d.k} × ${d.a} = ${num(big)} ml`],['Find the total juice.',`${num(big)} + ${d.a} = ${num(all)} ml`],['Share it into the bottles and round.',`${num(all)} ÷ ${d.n} = ${(Math.floor(q*10)/10).toFixed(1)}… ≈ ${answer} ml`]],
    slips:[slip(Math.round(big/d.n),'only the pot was shared','Add the juice in the jug too.'),slip(Math.round(d.a*2/d.n),'the pot was taken as equal to the jug',`The pot holds ${d.k} times as much as the jug.`)]});
  }},
 {id:'p4-split-times-as-many',family:'fractions:F031',from:[40594,102900],title:'Split a part so that one gets more',objective:'Find an amount, then split it into units where one share is several times the other.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),k=m.r.int(2,5);
   if(v===0){const [p,q]=m.r.pick([[2,3],[3,4],[2,5],[3,5],[5,6]]),u=m.until(()=>m.r.int(2,12),x=>(x*(k+1))%p===0&&(x*(k+1))/p*q<=200),eaten=u*(k+1),total=eaten/p*q,answer=u*k;
    return m.ask({ask:`How many biscuits did ${a} eat?`,answer,context:[`There were ${total} biscuits in a tin.`,`${a} and ${b} ate ${p}/${q} of the biscuits altogether.`,`${a} ate ${k} times as many biscuits as ${b}.`],
     clue:`Find the number eaten first. Then draw 1 unit for ${b} and ${k} units for ${a}.`,start:`Find ${p}/${q} of ${total}.`,
     steps:[['Find the number of biscuits eaten.',`${p}/${q} × ${total} = ${eaten}`],['Count the units.',`1 + ${k} = ${k+1} units`],['Find 1 unit.',`${eaten} ÷ ${k+1} = ${u}`],[`Find ${a}’s ${k} units.`,`${k} × ${u} = ${answer}`]],
     slips:[slip(u,`${b}’s share was given`,`That is what ${b} ate. ${a} ate ${k} units.`),slip(eaten,'the total eaten was given','That is what they ate together. Now split it into units.')]});}
   if(v===1){const d=m.until(()=>({n:m.r.int(3,6),len:m.r.int(2,9),u:m.r.int(3,15)}),x=>x.n*x.len+x.u*(k+1)<=150),set=d.n*d.len,rest=d.u*(k+1),total=set+rest;
    return m.ask({ask:'How long is the shorter piece?',answer:d.u,unit:'cm',context:[`${a} has a ribbon ${total} cm long.`,`${a} cuts off ${d.n} pieces, each ${d.len} cm long.`,`The rest is cut into two pieces. The longer piece is ${k} times as long as the shorter piece.`],
     clue:'Take away the short equal pieces first. Then draw units for the two pieces left.',start:`Find the total length of the ${d.n} pieces of ${d.len} cm.`,
     steps:[['Find the length cut off.',`${d.n} × ${d.len} = ${set} cm`],['Find the length left.',`${total} − ${set} = ${rest} cm`],['The shorter piece is 1 unit and the longer is '+k+' units.',`1 + ${k} = ${k+1} units`],['Find 1 unit.',`${rest} ÷ ${k+1} = ${d.u} cm`]],
     slips:[slip(d.u*k,'the longer piece was given','That is the longer piece. The shorter piece is 1 unit.'),slip(rest,'the rest was not split','That length is cut into two pieces. Split it into units.')]});}
   const u=m.r.int(8,30),more=m.r.int(5,40),total=u*(k+1),red=u*k,green=red+more;
   return m.ask({ask:'How many green beads are there?',answer:green,context:[`A box has red and blue beads. There are ${total} of them altogether.`,`There are ${k} times as many red beads as blue beads.`,`The box also has ${more} more green beads than red beads.`],
    clue:'Use units to find the red beads first.',start:`Draw 1 unit for the blue beads and ${k} units for the red beads.`,
    steps:[['Count the units.',`1 + ${k} = ${k+1} units`],['Find 1 unit (blue beads).',`${total} ÷ ${k+1} = ${u}`],['Find the red beads.',`${k} × ${u} = ${red}`],['Add the extra to get the green beads.',`${red} + ${more} = ${green}`]],
    slips:[slip(red,'the red beads were given',`That is the number of red beads. There are ${more} more green ones.`),slip(u+more,'the blue beads were used','Green is compared with red, not with blue.')]});
  }},
 {id:'p4-adjusted-share',family:'four-operations:F006',from:[88547,97615],title:'Change the amount, then share',objective:'Work out what is left after changes, then put it into equal groups.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v===0){const n=m.r.int(4,9),each=m.r.int(120,450),got=m.r.int(105,600),gave=m.r.int(15,95),end=n*each,start=end+gave-got,thing=m.r.pick(['stamps','stickers','cards','beads']),box=thing==='beads'?'boxes':'albums';
    return m.ask({ask:`How many ${thing} did ${name} put in each of the ${box}?`,answer:each,context:[`${name} had ${num(start)} ${thing}.`,`${name} gave away ${gave} ${thing} and then received ${got} more.`,`${name} put all the ${thing} equally into ${n} ${box}.`],
     clue:'Work out how many there are after the changes, then divide.',start:`Start with ${num(start)}. Take away ${gave}, then add ${got}.`,
     steps:[[`Take away the ${thing} given away.`,`${num(start)} − ${gave} = ${num(start-gave)}`],[`Add the ${thing} received.`,`${num(start-gave)} + ${got} = ${num(end)}`],['Share them equally.',`${num(end)} ÷ ${n} = ${each}`]],
     slips:[slip(end,'the total was not shared',`Now share the ${thing} into the ${n} ${box}.`),slip(Math.floor(start/n),'the changes were left out',`First take away ${gave} and add ${got}.`)]});}
   if(v===1){const d=m.until(()=>({n:m.r.int(5,9),each:m.r.int(45,160),people:m.r.int(45,160),buy:m.r.int(2,4)}),x=>x.people*(x.buy+1)+x.n*x.each<=2000),out=d.people*(d.buy+1),left=d.n*d.each,start=out+left,[thing,shop]=m.r.pick([['magazines','A bookshop'],['pens','A stationery shop'],['drinks','A stall']]);
    return m.ask({ask:`How many ${thing} are in each box?`,answer:d.each,context:[`${shop} had ${num(start)} ${thing}.`,`Every customer who bought ${d.buy} ${thing} got 1 more free.`,`${d.people} customers each bought ${d.buy} ${thing}.`,`The ${thing} left were packed equally into ${d.n} boxes.`],
     clue:'Each customer takes away the ones bought and the free one.',start:`Find how many ${thing} each customer takes home.`,
     steps:[['Each customer takes home the free one too.',`${d.buy} + 1 = ${d.buy+1}`],[`Find the ${thing} given out.`,`${d.people} × ${d.buy+1} = ${num(out)}`],[`Find the ${thing} left.`,`${num(start)} − ${num(out)} = ${num(left)}`],['Pack them equally.',`${num(left)} ÷ ${d.n} = ${d.each}`]],
     slips:[slip(Math.floor((start-d.people*d.buy)/d.n),'the free ones were forgotten',`Each customer also gets 1 free, so takes ${d.buy+1}.`),slip(left,'the boxes were not used',`Share the ${thing} left into ${d.n} boxes.`)]});}
   const n=m.r.int(4,9),bags=m.r.int(45,180),rest=m.r.int(1,n-1),gone=m.r.int(105,480),total=gone+n*bags+rest,[thing,who]=m.r.pick([['oranges','A fruit seller'],['buns','A baker'],['eggs','A farmer']]);
   return m.ask({ask:'How many bags were filled?',answer:bags,context:[`${who} had ${num(total)} ${thing} and sold ${gone} of them.`,`The rest were packed into bags of ${n}.`,`There ${rest===1?`was 1 ${thing.slice(0,-1)}`:`were ${rest} ${thing}`} left over.`],
    clue:'Take away what was sold and what was left over. Only the rest is in bags.',start:`Subtract ${gone} from ${num(total)} first.`,
    steps:[[`Find the ${thing} not sold.`,`${num(total)} − ${gone} = ${num(total-gone)}`],['Take away the ones left over.',`${num(total-gone)} − ${rest} = ${num(n*bags)}`],['Divide into bags.',`${num(n*bags)} ÷ ${n} = ${bags}`]],
    slips:[slip(Math.floor(total/n),'the ones sold were not taken away',`Take away the ${gone} sold first.`),slip(n*bags,'the number packed was given',`Now divide by ${n} to count the bags.`)]});
  }},
 {id:'p4-two-removals-ratio',family:'fractions:F037',from:[42952,102925],title:'Sell some of each, then compare',objective:'Use units to find starting amounts when some of each kind is removed.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const [p,q,k]=m.r.pick([[1,3,2],[2,5,3],[1,4,3],[3,7,4],[1,5,4],[3,5,2]]),u=m.r.int(8,40),f=m.r.int(12,60),total=(q+1)*u+f,straw=u+f;
    return m.ask({ask:'How many packets of strawberry milk were there at first?',answer:straw,context:[`A shop had ${num(total)} packets of chocolate milk and strawberry milk altogether.`,`It sold ${p}/${q} of the chocolate milk and ${f} packets of strawberry milk.`,`Then the number of chocolate milk packets left was ${k} times the number of strawberry milk packets left.`],
     clue:`Cut the chocolate milk into ${q} equal units and see how many are left.`,start:`After selling ${p}/${q}, ${q-p} units of chocolate milk are left.`,
     steps:[[`Chocolate milk is ${q} units. After selling ${p}/${q}, ${k} units are left.`,`${q} − ${p} = ${k} units`],[`The chocolate left is ${k} times the strawberry left, so the strawberry left is 1 unit.`,`${k} units ÷ ${k} = 1 unit`],['At first, strawberry milk was 1 unit and the packets sold.',`${q} units + 1 unit + ${f} = ${num(total)}`],['Find 1 unit.',`(${num(total)} − ${f}) ÷ ${q+1} = ${u}`],['Find the strawberry milk at first.',`${u} + ${f} = ${straw}`]],
     slips:[slip(u,'the number left was given',`That is the number left. Add back the ${f} packets sold.`),slip(q*u,'the chocolate milk was given','That is the chocolate milk. The question asks for strawberry milk.')]});}
   const [p,q]=m.r.pick([[2,5],[1,4],[1,3],[3,7],[2,7],[3,8]]),u=m.r.int(5,30),f=m.until(()=>m.r.int(6,40),x=>x!==p*u),paint=q*u,post=(q-p)*u+f,total=paint+post,left=q-p,gap=Math.abs(paint-post),more=paint>post?'paintings':'posters',less=paint>post?'posters':'paintings';
   const context=[`At an art show, there were ${num(total)} paintings and posters altogether.`,`${p}/${q} of the paintings and ${f} posters were sold.`,'Then there were as many paintings left as posters left.'];
   const steps:Step[]=[[`Paintings are ${q} units. After selling ${p}/${q}, ${plural(left,'unit')} are left.`,`${q} − ${p} = ${left}`],[`So the posters left are also ${plural(left,'unit')}.`,`Posters at first = ${plural(left,'unit')} + ${f}`],['Put the two together.',`${q} + ${left} = ${q+left} units, and ${q+left} units = ${num(total)} − ${f} = ${num(total-f)}`],['Find 1 unit.',`${num(total-f)} ÷ ${q+left} = ${u}`]];
   const common={context,clue:'The amounts left are equal. Draw the paintings as equal units.',start:'Look at the fraction of paintings sold to decide how many units to draw.'};
   if(v===1)return m.ask({...common,ask:'How many paintings were there at first?',answer:paint,steps:[...steps,['Find the paintings at first.',`${q} × ${u} = ${paint}`]],
    slips:[slip(post,'the posters were given','That is the number of posters. The question asks for paintings.'),slip(left*u,'the number left was given','That is the number left. The question asks about the start.')]});
   return m.ask({...common,ask:`How many more ${more} than ${less} were there at first?`,answer:gap,steps:[...steps,['Find both amounts at first.',`Paintings: ${q} × ${u} = ${paint}. Posters: ${left} × ${u} + ${f} = ${post}`],['Subtract.',`${Math.max(paint,post)} − ${Math.min(paint,post)} = ${gap}`]],
    slips:[slip(p*u,'only the paintings sold were counted',`Some posters were sold too. Find each amount at first.`),slip(Math.max(paint,post),'the bigger amount was given','Subtract the smaller amount from it.')]});
  }},
 {id:'p4-left-over-or-short',family:'four-operations:F007',from:[46513,4407],title:'Left over or short when sharing',objective:'Compare two ways of sharing to find how many friends and items there are.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES),thing=m.r.pick(['marbles','sweets','stickers','cards']),n=m.r.int(5,30),a=m.r.int(3,7),b=a+m.r.int(1,3);
   const short=v!==1,s=short?m.r.int(1,Math.min(9,(b-a)*n-1)):0,extra=short?(b-a)*n-s:(b-a)*n+m.r.int(1,12),small=short?0:extra-(b-a)*n,total=a*n+extra;
   const context=[`${name} is sharing some ${thing} with friends.`,`If each friend gets ${a} ${thing}, there ${extra===1?`will be 1 ${thing.slice(0,-1)}`:`will be ${extra} ${thing}`} left over.`,short?`If each friend gets ${b} ${thing}, ${name} will need ${s} more.`:`If each friend gets ${b} ${thing}, there ${small===1?`will be 1 ${thing.slice(0,-1)}`:`will be ${small} ${thing}`} left over.`];
   const diff=short?extra+s:extra-small,steps:Step[]=[['Find how many more each friend gets the second time.',`${b} − ${a} = ${b-a}`],[short?`The ${extra} left over ${extra===1?'is':'are'} used up, and ${s} more ${s===1?'is':'are'} needed.`:'Find how many of the left-over ones were used.',short?`${extra} + ${s} = ${diff}`:`${extra} − ${small} = ${diff}`],['Find the number of friends.',`${diff} ÷ ${b-a} = ${n}`]];
   const clue='Giving each friend more uses up the extra. Count how many more are used.',start=`Each friend gets ${b-a} more the second time.`;
   if(v===2)return m.ask({ask:'How many friends are there?',answer:n,context,clue,start,steps,slips:[slip(total,`the number of ${thing} was given`,'The question asks for the number of friends.'),slip(diff,'the extra was not divided',`Each friend uses ${b-a} of them, so divide.`)]});
   return m.ask({ask:`How many ${thing} does ${name} have?`,answer:total,context,clue,start,steps:[...steps,[`Find the number of ${thing}.`,`${n} × ${a} + ${extra} = ${total}`]],
    slips:[slip(n,'the number of friends was given',`That is the number of friends. Now find the ${thing}.`),slip(a*n,'the left-over ones were not added',`Add the ${extra} left over.`)]});
  }},
 {id:'p4-graph-scale',family:'data-graphs:F021',from:[43123,109313],title:'Work out a graph’s scale',objective:'Use a known value to find what each step on a graph stands for.',skillIds:['P4.S.GRAPH.01','P4.S.GRAPH.04'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){const step=m.r.pick([2,3,4,5,10,20,25]),names=DAYS.slice(0,4),heights=m.until(()=>names.map(()=>m.r.int(1,8)),x=>new Set(x).size>2),i=m.r.int(0,3),j=m.until(()=>m.r.int(2,8),x=>x!==heights[i]),known=heights[i]*step,[thing,who]=m.r.pick([['books borrowed from a library','books were borrowed'],['cups of juice sold','cups were sold'],['visitors to a museum','people visited']]);
    return m.ask({ask:'What number should be written in place of the question mark?',answer:j*step,context:[`The bar graph shows the number of ${thing}.`,`On ${FULL[names[i]]}, ${known} ${who}.`,'The lines on the graph are equally spaced.'],
     picture:chart(`A bar graph with 8 equal intervals. Only 0 and a question mark, ${j} intervals up, are written on the scale. Bar heights in intervals: ${names.map((n,x)=>`${n} ${heights[x]}`).join(', ')}.`,names,heights,[[0,'0'],[j,'?']],8),
     clue:'Use the bar you know to find the value of one interval.',start:`Count the intervals in the bar for ${FULL[names[i]]}.`,
     steps:[[`The bar for ${FULL[names[i]]} is ${plural(heights[i],'interval')} tall.`],['Find the value of 1 interval.',`${known} ÷ ${heights[i]} = ${step}`],[`The question mark is ${j} intervals up.`,`${j} × ${step} = ${j*step}`]],
     slips:[slip(j,'each line was counted as 1',`Each interval stands for more than 1. Use the ${FULL[names[i]]} bar to find it.`),slip(step,'the value of one interval was given',`That is one interval. The question mark is ${j} intervals up.`)]});}
   const step=m.r.pick([10,20,50]),names=['Food','Books','Savings','Bus'],hs=m.until(()=>names.map(()=>m.r.int(1,8)),x=>new Set(x).size>2),total=hs.reduce((a,b)=>a+b,0)*step,others=(hs[0]+hs[1]+hs[2])*step,bus=hs[3]*step,name=m.r.pick(NAMES);
   return m.ask({ask:'The bar for Bus is missing. How many intervals tall should it be?',answer:hs[3],unit:'intervals',context:[`The bar graph shows, in dollars, how ${name} used $${total}.`,`${name} used all the money on the four things on the graph.`],
    picture:chart(`A bar graph of money in dollars with a scale marked every ${step} from 0 to ${8*step}. ${names.slice(0,3).map((n,x)=>`${n}: ${hs[x]*step}`).join(', ')}. The Bus bar is missing.`,names,[hs[0],hs[1],hs[2],null],Array.from({length:9},(_,y)=>[y,String(y*step)] as [number,string]),8),
    clue:'First find the money used for Bus, then use the scale.',start:'Read the three bars and add them.',
    steps:[['Add the three amounts shown.',`${hs.slice(0,3).map(h=>'$'+h*step).join(' + ')} = $${others}`],['Find the money used for Bus.',`$${total} − $${others} = $${bus}`],['Each interval stands for $'+step+'.',`${bus} ÷ ${step} = ${hs[3]}`]],
    slips:[slip(bus,'the amount was given',`That is the money for Bus. Each interval stands for $${step}.`),slip(others/step,'the other bars were counted','Take the other three amounts away from the total first.')]});
  }},
 {id:'p4-complementary-difference',family:'fractions:F021',from:[48360],title:'How many more in one group',objective:'Find both parts of a whole from one fraction, then compare them.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[p,q]=m.r.pick([[2,3],[3,4],[2,5],[3,5],[4,5],[1,6],[5,6],[3,8],[5,8],[2,7],[5,9],[7,10],[7,12]]),u=m.r.int(4,30),total=q*u,first=p*u,other=total-first,more=Math.abs(first-other);
   const [thing,one,two_,who]=[['ice-cream sticks','are painted yellow','are painted green','An art class has'],['children','walk to school','do not walk to school','A school club has'],['seats','are taken','are empty','A hall has']][v];
   const big=first>other?one:two_,small=first>other?two_:one;
   const rest=v===0?`${p}/${q} of them are painted yellow and the rest are painted green.`:v===1?`${p}/${q} of them walk to school. The rest do not.`:`${p}/${q} of them are taken. The rest are empty.`;
   return m.ask({ask:`How many more ${thing} ${big} than ${small}?`,answer:more,context:[`${who} ${total} ${thing}.`,rest],
    clue:'Find the size of each part, then subtract.',start:`Find ${p}/${q} of ${total}.`,
    steps:[[`Find ${p}/${q} of ${total}.`,`${total} ÷ ${q} × ${p} = ${first}`],['Find the rest.',`${total} − ${first} = ${other}`],['Subtract the smaller part from the bigger part.',`${Math.max(first,other)} − ${Math.min(first,other)} = ${more}`]],
    slips:[slip(first,'only one part was found','Find the other part too, then compare.'),slip(other,'only the rest was found','Now compare the two parts by subtracting.')]});
  }},
 {id:'p4-bill-and-difference',family:'money:F015',from:[30267,21968],title:'Prices from totals and differences',objective:'Use a total and a difference to find the price of one item.',skillIds:['P4.S.MD.03','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),name=m.r.pick(NAMES);
   if(v===0){const cup=m.r.int(12,60),d=m.r.int(4,30),bag=cup+d,shirt=bag+cup,total=2*shirt;
    return m.ask({ask:'How much does the cap cost?',answer:cup,unit:'dollars',context:[`A T-shirt, a bag and a cap cost $${total} altogether.`,`The T-shirt costs as much as the bag and the cap together.`,`The bag costs $${d} more than the cap.`],
     clue:'The T-shirt is worth half of the whole bill.',start:`The T-shirt and “bag and cap” are two equal halves of $${total}.`,
     steps:[['Find the cost of the bag and cap together.',`$${total} ÷ 2 = $${shirt}`],['Take away the extra that the bag costs.',`$${shirt} − $${d} = $${shirt-d}`],['Halve to get the cap.',`$${shirt-d} ÷ 2 = $${cup}`]],
     slips:[slip(bag,'the bag’s price was given','That is the bag. The cap costs less.'),slip(shirt,'the price of two items was given','That is the bag and cap together. Now find the cap.')]});}
   const d=m.until(()=>({n:m.r.pick([3,4,5]),one:m.r.int(9,48),more:m.r.int(40,280),note:m.r.pick([500,1000])}),x=>{const spend=2*x.n*x.one+x.more;return spend<x.note&&x.note-spend<600&&spend>x.note/3;});
   const shirts=d.n*d.one,dress=shirts+d.more,spend=dress+shirts,change=d.note-spend;
   return m.ask({ask:'What is the price of 1 shirt?',answer:d.one,unit:'dollars',context:[`${name} buys a dress and ${d.n} shirts that cost the same.`,`The dress costs $${d.more} more than the ${d.n} shirts together.`,`${name} pays with $${num(d.note)} and gets $${change} change.`],
    clue:'Find what was spent. Then make the two parts equal by taking away the extra.',start:`Subtract $${change} from $${num(d.note)}.`,
    steps:[['Find the money spent.',`$${num(d.note)} − $${change} = $${spend}`],['Take away the extra cost of the dress.',`$${spend} − $${d.more} = $${2*shirts}`],[`Halve to get the cost of the ${d.n} shirts.`,`$${2*shirts} ÷ 2 = $${shirts}`],['Find 1 shirt.',`$${shirts} ÷ ${d.n} = $${d.one}`]],
    slips:[slip(shirts,'the cost of all the shirts was given',`That is ${d.n} shirts. Divide by ${d.n}.`),slip(dress,'the dress price was given','That is the dress. The question asks for one shirt.')]});
  }},
 {id:'p4-repeated-jobs',family:'time:F004',from:[32405,88511],title:'Jobs done one after another',objective:'Multiply the time for one job, then find a start time, end time or total time.',skillIds:['P3.S.TIME.02','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES),[job,jobs]=m.r.pick([['cake','cakes'],['curtain','curtains'],['puppet','puppets'],['kite','kites']]),verb=job==='cake'?'bake':job==='curtain'?'sew':'make';
   if(v===2){const each=m.r.pick([[1,4,15],[3,4,45],[1,3,20],[2,3,40],[1,6,10],[5,6,50]]),n=m.until(()=>m.r.int(4,11),x=>x*each[2]>60&&(x*each[2])%60!==0),all=n*each[2],h=Math.floor(all/60),min=all%60;
    return m.pair({ask:`How long does ${name} take to ${verb} all the ${jobs}? Give your answer in hours and minutes.`,context:[`${name} takes ${each[0]}/${each[1]} of an hour to ${verb} one ${job}.`,`${name} has to ${verb} ${n} ${jobs}, one after another.`],
     clue:'Change the fraction of an hour into minutes first.',start:`Find ${each[0]}/${each[1]} of 60 minutes.`,
     steps:[[`Find the time for one ${job}.`,`${each[0]}/${each[1]} × 60 = ${each[2]} minutes`],['Find the total time.',`${n} × ${each[2]} = ${all} minutes`],['Change to hours and minutes.',`${all} minutes = ${h} h ${min} min`]]},[h,min],['(a) Hours','(b) Minutes']);}
   const each=m.r.pick([15,20,25,30,35,45]),n=m.r.int(3,9),all=n*each,t=m.r.int(8,13)*60+m.r.pick([0,10,15,20,40,45,50]),back=v===0,end=back?t:t+all,begin=back?t-all:t,answer=clock(back?begin:end),h=Math.floor(all/60),min=all%60,dur=`${h?h+' h':''}${h&&min?' ':''}${min?min+' min':''}`;
   const context=back?[`${name} takes ${each} minutes to ${verb} one ${job}.`,`By ${clock(end)}, ${name} has just finished ${n} ${jobs}.`,`${name} did them one after another with no break.`]:[`${name} takes ${each} minutes to ${verb} one ${job}.`,`${name} starts at ${clock(begin)} and ${verb}s ${n} ${jobs} with no break.`];
   const wrong=[clock((back?begin:end)+60),clock((back?begin:end)-each),clock(back?end+all:begin-all),clock((back?begin:end)+10)];
   return m.choose({ask:back?`At what time did ${name} start the first ${job}?`:`At what time does ${name} finish the last ${job}?`,answer,context,clue:`Find the total time for all the ${jobs} first.`,start:`Multiply ${each} minutes by ${n}.`,
    steps:[['Find the total time.',`${n} × ${each} = ${all} minutes = ${dur}`],[back?`Count back from ${clock(end)}.`:`Count on from ${clock(begin)}.`,answer]],
    slips:[slip(wrong[1],'one job too few or too many',`There are ${n} ${jobs}. Use all of them.`),slip(wrong[2],'counted the wrong way',back?'The start comes before the finish, so count back.':'The finish comes after the start, so count on.')]},wrong.slice(0,3));
  }},
 {id:'p4-read-clock-face',family:'time:F008',from:[33243,71931],title:'Read the time on a clock',objective:'Read a clock with hands and say the time in different ways.',skillIds:['P2.S.TIME.01'],
  make:m=>{
   const v=m.variant(3),h=m.r.int(1,12),min=v===0?5*m.r.int(1,11):5*m.r.int(7,11),next=h%12+1,minutes=(h%12)*60+min,picture={type:'clock' as const,minutes},clue='The short hand shows the hour. The long hand shows the minutes.',start='Find where the long hand points and count the minutes in fives.';
   const reading:Step=[`The long hand points at ${min/5}, which is ${min} minutes. The short hand is past ${h}.`,face(h,min)];
   if(v===1){const to=60-min;
    return m.ask({ask:`How many minutes is it to ${next} o’clock?`,answer:to,unit:'minutes',picture,clue,start,steps:[reading,[`Count the minutes from then to ${next} o’clock.`,`60 − ${min} = ${to}`]],
     slips:[slip(min,'minutes past the hour were given',`That is the minutes past ${h}. Count how many are left until ${next} o’clock.`),slip(12-min/5,'numbers were counted as minutes','Each number on the clock is 5 minutes.')]});}
   const swapped=face(Math.round(min/5)||12,(h%12)*5);
   if(v===2){const answer=`${60-min} minutes to ${next}`;
    return m.choose({ask:'Which of these tells the time on the clock?',answer,picture,clue,start,steps:[reading,[`It is ${60-min} minutes before ${next} o’clock.`,answer]],
     slips:[slip(`${60-min} minutes to ${h}`,'the hour just gone was named','“To” names the hour that is coming next.')]},[`${60-min} minutes to ${h}`,`${60-min} minutes past ${next}`,`${min} minutes to ${next}`]);}
   const answer=face(h,min),wrong=[...new Set([swapped,face(next,min),face(h,min/5)])].filter(w=>w!==answer);
   return m.choose({ask:'What time does the clock show?',answer,picture,clue,start,steps:[['The short hand gives the hour and the long hand gives the minutes.'],reading],
    slips:[slip(swapped,'the hands were swapped','The short hand is the hour hand. The long hand shows minutes.'),slip(face(next,min),'the next hour was read','The short hand has not reached the next number yet.'),slip(face(h,min/5),'the number was read as minutes','Count in fives for the long hand.')]},wrong);
  }},
 {id:'p4-joined-tables',family:'patterns:F007',from:[100461],title:'Tables joined in a row',objective:'Find the number added by each extra table and use it for bigger rows.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(2),[shape,first,gain]=m.r.pick([['triangle',3,1],['square',4,2],['trapezium',5,3],['hexagon',6,4],['rectangle',8,4]] as [string,number,number][]),n=m.r.int(7,30),seats=first+(n-1)*gain,rows=[1,2,3].map(i=>first+(i-1)*gain);
   const picture=table('Pupils seated at tables joined in a row',['Number of tables','1','2','3'],[['Number of pupils',...rows]]),context=[`A library has tables shaped like a ${shape}.`,'The tables are joined in a row. The table shows how many pupils can sit.'];
   const clue='See how many more pupils each extra table adds.',start=`Compare ${rows[0]} pupils with ${rows[1]} pupils.`,add:Step=['Find the pupils added by each extra table.',`${rows[1]} − ${rows[0]} = ${gain}`];
   if(v===0)return m.ask({ask:`How many pupils can sit at ${n} tables joined in a row?`,answer:seats,context,picture,clue,start,
    steps:[add,[`After the first table there are ${n-1} more tables.`,`${n-1} × ${gain} = ${(n-1)*gain}`],['Add the pupils at the first table.',`${first} + ${(n-1)*gain} = ${seats}`]],
    slips:[slip(n*first,'the tables were counted separately','Joined tables lose some seats, so each extra table adds fewer.'),slip(first+n*gain,'one table too many was added',`The first table is already counted. Add ${gain} only ${n-1} times.`)]});
   return m.ask({ask:`How many tables are needed to seat exactly ${seats} pupils?`,answer:n,context,picture,clue,start,
    steps:[add,['Take away the pupils at the first table.',`${seats} − ${first} = ${seats-first}`],['Find the number of extra tables.',`${seats-first} ÷ ${gain} = ${n-1}`],['Add the first table.',`${n-1} + 1 = ${n}`]],
    slips:[slip(n-1,'the first table was forgotten','Add 1 for the first table.'),slip(Math.floor(seats/first),'the tables were counted separately','Joined tables do not each seat the same number.')]});
  }},
 {id:'p4-growing-amounts',family:'patterns:F004',from:[27582,44327],title:'Amounts that grow each time',objective:'Add amounts that increase by the same number, or work back from their total.',skillIds:['P4.S.WN.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v===0){const n=2*m.r.int(5,30),sum=n*(n+1)/2;
    return m.ask({ask:'What is the sum of all the page numbers?',answer:sum,context:[`A booklet has ${n} pages, numbered from 1 to ${n}.`,`${name} adds up all the page numbers.`],
     clue:'Pair the first number with the last, the second with the second last, and so on.',start:`Add 1 and ${n}. Then add 2 and ${n-1}.`,
     steps:[['Each pair has the same total.',`1 + ${n} = 2 + ${n-1} = ${n+1}`],['Count the pairs.',`${n} ÷ 2 = ${n/2}`],['Multiply.',`${n/2} × ${n+1} = ${sum}`]],
     slips:[slip(n*(n+1),'the number of pairs was not halved',`There are only ${n/2} pairs.`),slip(n/2*n,'the pair total was wrong',`Each pair adds to ${n+1}.`)]});}
   if(v===1){const a=m.r.int(12,80),d=m.r.int(3,30),total=3*a+3*d,thing=m.r.pick(['pies','tarts','kites','tickets']);
    return m.ask({ask:`How many ${thing} did ${name} sell on the first day?`,answer:a,context:[`${name} sold ${total} ${thing} in 3 days.`,`Each day, ${name} sold ${d} more ${thing} than the day before.`],
     clue:'Draw a bar for each day. The later days have extra parts.',start:`Day 2 has ${d} extra and Day 3 has ${2*d} extra.`,
     steps:[['Find the extra parts.',`${d} + ${2*d} = ${3*d}`],['Take them away from the total.',`${total} − ${3*d} = ${3*a}`],['Share equally among the 3 days.',`${3*a} ÷ 3 = ${a}`]],
     slips:[slip(total/3,'the total was just divided by 3','The days are not equal. Take away the extra first.'),slip(a+d,'the second day was given','That is Day 2. The question asks for Day 1.')]});}
   const a=m.r.int(3,15),d=m.r.int(2,8),days=m.r.int(4,8),amounts=Array.from({length:days},(_,i)=>a+i*d),sums=amounts.map((_,i)=>amounts.slice(0,i+1).reduce((x,y)=>x+y,0)),target=m.r.int(sums[days-2]+1,sums[days-1]);
   return m.ask({ask:`What is the smallest number of days ${name} needs to save at least $${target}?`,answer:days,unit:'days',context:[`${name} saves $${a} on the first day.`,`Each day after that, ${name} saves $${d} more than the day before.`],
    clue:'List each day’s saving and keep a running total.',start:`Begin with $${a}. Each new day is $${d} more than the last.`,
    steps:[['List the savings for each day.',amounts.map(x=>'$'+x).join(', ')],['Add them one day at a time.',sums.map(x=>'$'+x).join(', ')],[`The total first reaches $${target} or more on day ${days}.`,`${days} days`]],
    slips:[slip(days-1,'stopped one day early',`After ${days-1} days the total is still less than $${target}.`),slip(Math.ceil(target/a),'the saving was taken to be the same each day',`The saving grows by $${d} each day.`)]});
  }},
 {id:'p4-equal-start-times-left',family:'new:equal-start-times-left',from:[41605],title:'Same start, then times as many left',objective:'Use units to find a starting amount when two equal amounts change differently.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const [a,b]=two(m.r),k=m.r.int(3,6),u=m.r.int(25,450),small=m.r.int(30,900),big=small+(k-1)*u,start=big+u,[thing]=m.r.pick([['cards'],['stamps'],['beads'],['stickers']]);
   return m.ask({ask:`How many ${thing} did each of them have at first?`,answer:start,context:[`${a} and ${b} had the same number of ${thing} at first.`,`${a} gave away ${num(big)} ${thing} and ${b} gave away ${num(small)} ${thing}.`,`Then ${b} had ${k} times as many ${thing} as ${a}.`],
    clue:`Draw ${a}’s amount left as 1 unit and ${b}’s as ${k} units. The difference comes from what they gave away.`,start:`${a} gave away more, so compare ${num(big)} and ${num(small)}.`,
    steps:[['Find the difference in what they gave away.',`${num(big)} − ${num(small)} = ${num(big-small)}`],['This is the difference between what is left.',`${k} units − 1 unit = ${k-1} units`],['Find 1 unit.',`${num(big-small)} ÷ ${k-1} = ${u}`],[`Add back what ${a} gave away.`,`${u} + ${num(big)} = ${num(start)}`]],
    slips:[slip(u,`the number ${a} had left was given`,`That is what ${a} had left. Add back what ${a} gave away.`),slip(k*u,`the number ${b} had left was given`,`That is what ${b} had left. Add back what ${b} gave away.`)]});
  }},
 {id:'p4-bigger-square',family:'new:complete-bigger-square',from:[1151],title:'Make a bigger square',objective:'Find how many small squares must be added to make a bigger square.',skillIds:['P4.S.SHAPE.01'],
  make:m=>{
   const heights=m.until(()=>Array.from({length:m.r.int(2,5)},()=>m.r.int(1,5)),x=>{const s=Math.max(x.length,...x),c=x.reduce((a,b)=>a+b,0);return s>=3&&c>=3&&s*s-c<=18&&s*s>c;});
   const s=Math.max(heights.length,...heights),count=heights.reduce((a,b)=>a+b,0),answer=s*s-count;
   const items:FigureItem[]=heights.flatMap((h,x)=>Array.from({length:h},(_,y)=>({k:'poly' as const,p:rect(x,y,1,1),fill:'a' as const})));
   return m.ask({ask:'What is the smallest number of squares that must be added to make one big square?',answer,context:['The figure is made of identical small squares.','The squares already there must not be moved.'],
    picture:figure(`Columns of identical small squares standing on a line, with ${heights.join(', ')} squares from left to right.`,items),
    clue:'The big square must be at least as wide and as tall as the figure.',start:'Count the squares across the widest part and up the tallest part.',
    steps:[['The longer of the width and the height gives the side of the big square.',`Side = ${s} small squares`],['Find the squares in the big square.',`${s} × ${s} = ${s*s}`],['Take away the squares already there.',`${s*s} − ${count} = ${answer}`]],
    slips:[slip(s*s,'the squares already there were not taken away',`You already have ${count} squares.`),slip(heights.length*Math.max(...heights)-count,'a rectangle was made instead of a square','A square must have equal width and height.')]});
  }},
];
export default define(4,PATTERNS);
