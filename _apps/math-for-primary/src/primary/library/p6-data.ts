import {define,type Pattern,type Maker} from './define';
import type {Question} from '../generate';
import {figure,table,polar,type FigureItem,type Fill} from './figure';
import {NAMES,count,fraction,money,num,plain,time} from '../core/kit';

/** Graphs, tables, pie charts and averages. */
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun'],DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
const TFN=['True','False','Not possible to tell'];
const FRUIT=['Apple','Mango','Guava','Papaya','Durian','Banana','Pear'];
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const distinct=(m:Maker,n:number,lo:number,hi:number,step=1)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>(lo+i)*step)).slice(0,n);
const listed=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
/** A pie chart drawn to scale. `shares` are percentages; `shown[i]` is written under the name. */
function pie(names:string[],shares:number[],shown:string[],title:string){
 const fills:Fill[]=['a','b','c','d','paper'],items:FigureItem[]=[];let at=90;
 shares.forEach((s,i)=>{const to=at-s*3.6,mid=(at+to)/2,p=polar([0,0],13.8,mid);items.push({k:'sector',c:[0,0],r:10,from:to,to:at,fill:fills[i]},{k:'text',at:p,t:names[i],dy:shown[i]?9:0},...(shown[i]?[{k:'text' as const,at:p,t:shown[i],dy:-10}]:[]));at=to;});
 return figure(`${title}: a pie chart. ${names.map((n,i)=>shown[i]?`${n}: ${shown[i]}`:`${n}: not given`).join('. ')}.`,items);
}
/** Four shares, in steps of 5%, none too thin to label. */
function shares4(m:Maker):number[]{return m.until(():number[]|null=>{const a=[m.r.int(3,8)*5,m.r.int(3,8)*5,m.r.int(3,8)*5],d=100-sum(a);return d>=15&&d<=40&&new Set([...a,d]).size===4?[...a,d]:null;},x=>x!==null)!;}

const PATTERNS:Pattern[]=[
 {id:'p6-read-graph',family:'data-graphs:F000',from:[5214,13233],title:'Read values from a graph',objective:'Use the scale of a graph to read an amount, or find where the graph reaches a given amount.',skillIds:['P4.S.GRAPH.02','P3.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const s=m.r.pick([5,10,20]),labels=DAYS,vals=distinct(m,6,1,12,s).sort((a,b)=>b-a),i=m.r.int(1,4),thing=m.r.pick(['bags','caps','kites','mugs']),line=m.r.int(0,1)===1;
    return m.ask({ask:`How many ${thing} were left at the end of ${FULL[labels[i]]}?`,answer:vals[i],context:[`The graph shows the number of ${thing} left in a shop at the end of each day.`],picture:bars(labels,vals,s,line),
     clue:'Find the day along the bottom, then read across to the numbers at the side.',start:`Find ${labels[i]} on the graph. Each line on the grid is worth ${s}.`,
     steps:[[`Find ${FULL[labels[i]]} along the bottom.`],['Read across to the side.',`${FULL[labels[i]]}: ${vals[i]} ${thing}`]],
     slips:[{value:vals[i-1],slip:'the day before was read',say:`That is ${FULL[labels[i-1]]}. Check the name under the point.`},{value:vals[i+1],slip:'the day after was read',say:`That is ${FULL[labels[i+1]]}. Check the name under the point.`}]});
   }
   const s=m.r.pick([2,3,4,5]),d=m.r.pick([1,2]),a=m.r.int(1,3),vals=[0,1,2,3,4,5].map(i=>s*(a+i*d)),units=['1','2','3','4','5','6'],j=m.r.int(3,5),name=m.r.pick(NAMES);
   const context=['The line graph shows the cost of mobile data used overseas.','The bottom shows the number of units used. The side shows the cost in dollars.'],picture=bars(units,vals,s,true);
   if(v===1)return m.ask({ask:`${name} paid $${vals[j]}. How many units of data did ${name} use?`,answer:j+1,unit:'units',context,picture,clue:'Start at the cost on the side, go across to the line, then go down.',start:`Find ${vals[j]} on the side of the graph. Each line on the grid is worth $${s}.`,
    steps:[[`Find $${vals[j]} on the side.`],['Go across to the line and down to the bottom.',`$${vals[j]} → ${j+1} units`]],
    slips:[{value:j,slip:'the point before was read',say:`That point costs $${vals[j-1]}. Go on to $${vals[j]}.`},{value:vals[j]/s,slip:'the grid lines were counted',say:'Do not count grid lines. Read the number of units at the bottom.'}]});
   const i=m.r.int(1,j-2);
   return m.ask({ask:`How many more units can ${name} use so that the total cost is $${vals[j]}?`,answer:j-i,unit:'units',context:[...context,`${name} has already used ${count(i+1,'unit')}.`],picture,clue:'Find the total number of units for that cost. Then take away what is already used.',start:`Read the number of units that cost $${vals[j]} altogether.`,
    steps:[['Read the units for the total cost.',`$${vals[j]} → ${j+1} units`],['Take away the units already used.',`${j+1} − ${i+1} = ${j-i}`]],
    slips:[{value:j+1,slip:'the total units were given',say:'That is the total. Take away the units already used.'}]});
  }},
 {id:'p6-pie-scale-counts',family:'data-graphs:F017',from:[749,13831],title:'Use one pie sector to find other counts',objective:'Use a known count on a pie chart to find the count of other groups.',skillIds:['P6.S.PCT.01','P4.S.GRAPH.03'],
  make:m=>{
   const v=m.variant(3),names=m.r.shuffle(FRUIT).slice(0,4),{p,unit,k,t,u}=m.until(()=>{const [k,t,u]=m.r.shuffle([0,1,2,3]);return {p:shares4(m),unit:m.r.int(2,12),k,t,u};},d=>{const ans=(d.p[d.t]+(v?d.p[d.u]:0))*d.unit/5;return ans!==100&&!d.p.includes(ans);}),total=unit*20,c=p.map(x=>x*total/100);
   const shown=p.map((x,i)=>v===2&&i===k?'':`${x}%`);
   const context=['Some pupils each chose one favourite fruit. The pie chart shows their choices.',`${c[k]} pupils chose ${names[k]}.`],picture=pie(names,p,shown,'Favourite fruit');
   const first:[string,string][]=v===2?[[`Find the percentage for ${names[k]}.`,`100% − ${p.filter((_,i)=>i!==k).join('% − ')}% = ${p[k]}%`]]:[];
   const unitStep:[string,string]=['Find 5% of the pupils.',`${c[k]} ÷ ${p[k]/5} = ${unit}`];
   const start=v===2?`${names[k]} has no percentage. The four parts make 100%.`:`${c[k]} pupils make up ${p[k]}% of the chart.`;
   if(v===0)return m.ask({ask:`How many pupils chose ${names[t]}?`,answer:c[t],context,picture,clue:'The same percentage always stands for the same number of pupils.',start,
    steps:[unitStep,[`Find ${p[t]}%.`,`${unit} × ${p[t]/5} = ${c[t]}`]],slips:[{value:c[k]+p[t]-p[k],slip:'percentages were added as pupils',say:'Percentages are not numbers of pupils. First find what 5% is worth.'},{value:total,slip:'the total was given',say:`That is everyone. Find only the ${names[t]} part.`}]});
   return m.ask({ask:`How many pupils chose ${names[t]} or ${names[u]}?`,answer:c[t]+c[u],context,picture,clue:'Work out what a small percentage is worth, then use it for both parts together.',start,
    steps:[...first,unitStep,['Add the two percentages.',`${p[t]}% + ${p[u]}% = ${p[t]+p[u]}%`],['Find that many pupils.',`${unit} × ${(p[t]+p[u])/5} = ${c[t]+c[u]}`]],
    slips:[{value:c[t],slip:'only one part was counted',say:`Add the ${names[u]} pupils too.`},{value:total,slip:'the total was given',say:'That is everyone. Only two parts are needed.'}]});
  }},
 {id:'p6-graph-greatest-change',family:'data-graphs:F009',from:[13838,5605],title:'Find the greatest change between points',objective:'Compare neighbouring points on a graph to find the biggest change, or no change.',skillIds:['P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(3);
   return m.until(():Question|null=>{
    const s=m.r.pick([10,20,50]),labels=v===0?MONTHS.slice(0,5):DAYS.slice(0,5);
    let vals:number[],start=0;
    if(v===0)vals=distinct(m,5,1,12).map(x=>x*s);
    else{start=12*s;const sold=Array.from({length:5},()=>m.r.int(1,4));
     if(v===2){const z=m.r.int(1,4);sold.forEach((_,i)=>{sold[i]=i===z?0:m.r.int(1,3);});let acc=0;vals=sold.map(x=>(acc+=x)*s);if(Math.max(...vals)>12*s)return null;}
     else{const top=m.r.int(0,4);sold.forEach((_,i)=>{sold[i]=i===top?m.r.int(4,5):m.r.int(1,2);});let left=12;vals=sold.map(x=>(left-=x)*s);if(left<1)return null;}}
    const change=vals.map((x,i)=>v===0?(i?x-vals[i-1]:-Infinity):v===1?(i?vals[i-1]:start)-x:x-(i?vals[i-1]:0));
    const best=v===2?0:Math.max(...change);
    if(change.filter(c=>c===best).length!==1||best<0||(v===0&&best===0))return null;
    const i=change.indexOf(best);
    if(v===0){
     const spans=labels.slice(1).map((l,j)=>`${FULL[labels[j]]} to ${FULL[l]}`),a=spans[i-1];
     return m.choose({ask:'Between which two months next to each other did sales go up the most?',answer:a,context:['The line graph shows the number of fruit boxes a stall sold each month.'],picture:bars(labels,vals,s,true),
      clue:'Look for the rise from one month to the next, not for the highest point.',start:'Subtract each month from the month after it, wherever the line goes up.',
      steps:[['Find each rise.',change.slice(1).map((c,j)=>c>0?`${spans[j]}: ${c}`:'').filter(Boolean).join(', ')],['Choose the biggest rise.',`${a}: ${best}`]]},spans.filter(x=>x!==a));
    }
    const day=FULL[labels[i]],others=labels.map(l=>FULL[l]).filter(x=>x!==day);
    if(v===1)return m.choose({ask:'On which day were the most kites sold?',answer:day,context:[`A shop had ${start} kites before it opened on Monday. The line graph shows the number of kites left at the end of each day. No new kites came in.`],picture:bars(labels,vals,s,true),
     clue:'The number sold in a day is how much the number left went down.',start:`Begin with Monday: compare ${start} with the Monday point.`,
     steps:[['Find how many were sold each day.',change.map((c,j)=>`${labels[j]} ${c}`).join(', ')],['Choose the biggest number.',`${day}: ${best} kites`]]},others);
    return m.choose({ask:'On which day was no money put into the box?',answer:day,context:['A class saves in a money box. The line graph shows the total dollars in the box at the end of each day. The box was empty before Monday. No money was taken out.'],picture:bars(labels,vals,s,true),
     clue:'If nothing is added, the total stays the same as the day before.',start:'Look for a part of the line that stays flat.',
     steps:[['Compare each day with the day before.',change.map((c,j)=>`${labels[j]} +${c}`).join(', ')],['Find the day with nothing added.',`${day}: +0`]]},others);
   },x=>x!==null)!;
  }},
 {id:'p6-graph-part-of-total',family:'data-graphs:F007',from:[60273,77370],title:'Turn counts into a fraction, percentage or ratio',objective:'Add up all the counts, then write one part as a fraction, percentage or ratio.',skillIds:['P5.S.PCT.02','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(4),total=m.r.pick([20,25,40,50]);
   return m.until(():Question|null=>{
    const c=[m.r.int(2,total/2),m.r.int(2,total/2),m.r.int(2,total/2)];c.push(total-sum(c));if(c[3]<2||c[3]>total/2)return null;
    const names=['Walk','Bus','Car','MRT'],i=m.r.int(0,3),adding:[string,string]=['Find the total number of pupils.',`${c.join(' + ')} = ${total}`];
    const t=table('How pupils go to school',['Way','Number of pupils'],names.map((n,j)=>[n,c[j]]));
    const how=i===0?'walk to school':`go to school by ${names[i]==='MRT'?'MRT':names[i].toLowerCase()}`;
    if(v===0)return m.ask({ask:`What percentage of the pupils ${how}?`,answer:c[i]*100/total,unit:'%',picture:bars(names,c,1),context:['The bar graph shows how a group of pupils go to school.'],
     clue:'A percentage compares one part with the whole group.',start:'Add the four bars to find the whole group.',
     steps:[adding,['Write the part out of the total as a percentage.',`${c[i]}/${total} × 100% = ${plain(c[i]*100/total)}%`]],slips:[{value:c[i],slip:'the number of pupils was given',say:'That is a number of pupils. Write it out of the total, then change to a percentage.'}]});
    if(v===1){
     const books=c,k=m.r.int(1,2),n=sum(books.slice(k));
     return m.ask({ask:`What fraction of the pupils read at least ${count(k,'book')}? Give your answer in the simplest form.`,answer:fraction(n,total),context:['The table shows the number of books some pupils read in a week.'],picture:table('Books read',['Number of books','0','1','2','3'],[['Number of pupils',...books]]),extra:{requireSimplified:true},
      clue:'“At least” includes that number and every bigger number.',start:`Add the pupils in the columns from ${k} upwards.`,
      steps:[['Find the total number of pupils.',`${books.join(' + ')} = ${total}`],[`Count pupils who read at least ${count(k,'book')}.`,`${books.slice(k).join(' + ')} = ${n}`],['Write it as a fraction.',`${n}/${total} = ${fraction(n,total)}`]],
      slips:[{value:fraction(books[k],total),slip:'only one column was used',say:'“At least” also includes the bigger numbers of books.'},{value:fraction(n-books[k],total),slip:'the starting number was left out',say:`Include the pupils who read exactly ${count(k,'book')}.`}]});
    }
    if(v===2)return m.ask({ask:`What fraction of the pupils ${how}? Give your answer in the simplest form.`,answer:fraction(c[i],total),picture:t,context:['The table shows how a group of pupils go to school.'],extra:{requireSimplified:true},
     clue:'The bottom number of the fraction is the whole group.',start:'Add all four numbers first.',steps:[adding,['Write the fraction and simplify.',`${c[i]}/${total} = ${fraction(c[i],total)}`]],
     slips:[{value:fraction(c[i],total-c[i]),slip:'the part was compared with the rest',say:'Compare with all the pupils, not just the others.'}]});
    const go=(j:number)=>['walk','go by bus','go by car','go by MRT'][j];
    const [a,b,d]=m.r.shuffle([0,1,2,3]),rest=c[b]+c[d],r=(x:number,y:number)=>fraction(x,y).includes('/')?fraction(x,y).replace('/',' : '):`${fraction(x,y)} : 1`;
    return m.choose({ask:`What is the ratio of the number of pupils who ${go(a)} to the total number of pupils who ${go(b)} or ${go(d)}?`,answer:r(c[a],rest),picture:bars(names,c,1),context:['The bar graph shows how a group of pupils go to school.'],
     clue:'Add the two groups that come second before you write the ratio.',start:`Read the ${names[b]} and ${names[d]} bars and add them.`,
     steps:[['Add the two groups.',`${c[b]} + ${c[d]} = ${rest}`],['Write the ratio in its simplest form.',`${c[a]} : ${rest} = ${r(c[a],rest)}`]]},[r(rest,c[a]),r(c[a],c[b]),r(c[a],total),r(c[a],rest+c[a]+1)]);
   },x=>x!==null)!;
  }},
 {id:'p6-graph-rank',family:'data-graphs:F001',from:[688,36639],title:'Rank values and compare with a target',objective:'Order the values in a table or graph and find which ones meet a condition.',skillIds:['P5.S.PCT.03','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),teams=['Team A','Team B','Team C','Team D'];
   if(v<2){
    const tenths=distinct(m,4,285,349),times=tenths.map(x=>(x/10).toFixed(1)),order=[0,1,2,3].sort((a,b)=>tenths[a]-tenths[b]),picture=table('Race results',['Team','Time (seconds)'],teams.map((t,i)=>[t,times[i]]));
    const context=['Four teams ran the same race. The table shows the time each team took.'],list=order.map(i=>`${teams[i]} ${times[i]}`).join(', ');
    if(v===0){const slow=m.r.int(0,1)===1,a=teams[order[slow?3:0]];return m.choose({ask:`Which team was the ${slow?'slowest':'fastest'}?`,answer:a,context,picture,clue:'In a race, a shorter time means a faster team.',start:'Compare the whole seconds first, then the tenths.',steps:[['Order the times from shortest to longest.',list],[slow?'The longest time is the slowest.':'The shortest time is the fastest.',a]]},teams);}
    const pair=(a:number,b:number)=>`${teams[a]} and ${teams[b]}`,a=pair(order[0],order[2]);
    return m.choose({ask:'Which teams came first and third?',answer:a,context,picture,clue:'First place has the shortest time.',start:'Write the four times from shortest to longest.',steps:[['Order the times from shortest to longest.',list],['Take the first and the third in the list.',a]]},[pair(order[3],order[1]),pair(order[0],order[1]),pair(order[1],order[3]),pair(order[0],order[3])]);
   }
   return m.until(():Question|null=>{
    const target=m.r.pick([200,400,600,800]),p=m.r.pick([25,50]),limit=target*p/100,s=target/8,vals=distinct(m,6,1,9,s),n=vals.filter(x=>x>limit).length;
    if(n<1||n>5||!vals.includes(limit))return null;
    return m.ask({ask:`In how many months did the school collect more than ${p}% of the target number of cans?`,answer:n,context:[`A school wants to collect ${num(target)} cans. The line graph shows the number of cans collected each month.`],picture:bars(MONTHS,vals,s,true),
     clue:'First change the percentage into a number of cans.',start:`Find ${p}% of ${target}.`,
     steps:[['Find the number of cans.',`${p}/100 × ${target} = ${limit}`],['Count the months above that number.',`${vals.map((x,i)=>x>limit?MONTHS[i]:'').filter(Boolean).join(', ')}: ${n}`]],
     slips:[{value:vals.filter(x=>x>=limit).length,slip:'a month equal to the amount was counted',say:`“More than” does not include a month with exactly ${limit}.`},{value:6-n,slip:'the months below were counted',say:'Count the months above the amount.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-graph-times-as-many',family:'data-graphs:F006',from:[7234,46123],title:'Use “times as many” with a graph',objective:'Use a multiplier or fraction to match or work out a bar on a graph.',skillIds:['P5.S.FRAC.05','P3.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),s=m.r.pick([5,10,20]),days=DAYS.slice(0,5),context=['The bar graph shows the number of books a shop sold.'];
   if(v===2){
    const k=m.r.pick([2,3]),base=m.r.int(1,4),others=distinct(m,3,1,12).filter(x=>x!==base).slice(0,2),vals=[others[0]*s,base*s,others[1]*s,m.r.int(1,9)*s],half=m.r.int(0,1)===1;
    const b=half?vals[1]*k:vals[1],ans=half?b/k:b*k;if(half)vals[1]=b;
    return m.ask({ask:'How many books were sold on Friday?',answer:ans,context:[...context,`The bar for Friday is not drawn yet. ${half?`The number sold on Friday was 1/${k} of the number sold on Tuesday.`:`${k===2?'Twice':'Three times'} as many books were sold on Friday as on Tuesday.`}`],picture:bars(days.slice(0,4),vals,s),
     clue:'Read the bar for Tuesday, then use the fraction or the number of times.',start:'Read Tuesday from the graph.',
     steps:[['Read the bar for Tuesday.',`Tuesday: ${vals[1]}`],[half?`Find 1/${k} of it.`:`Multiply it by ${k}.`,half?`${vals[1]} ÷ ${k} = ${ans}`:`${vals[1]} × ${k} = ${ans}`]],
     slips:[{value:half?vals[1]*k:vals[1]/k,slip:'the opposite operation was used',say:half?'Friday sold fewer than Tuesday. Divide.':'Friday sold more than Tuesday. Multiply.'},{value:vals[1],slip:'Tuesday was copied',say:'Friday is different from Tuesday. Use the number of times.'}]});
   }
   return m.until(():Question|null=>{
    const vals=distinct(m,5,1,12).map(x=>x*s),names=days.map(d=>FULL[d]),[i,j,k]=m.r.shuffle([0,1,2,3,4]);
    if(v===0){
     const mult=vals[j]/vals[i];if(![2,3,4,0.5,0.25].includes(mult)||vals.filter(x=>x===vals[j]).length!==1)return null;
     const words=mult>1?`${mult} times the number sold on ${names[i]}`:`${mult===.5?'1/2':'1/4'} of the number sold on ${names[i]}`;
     return m.choose({ask:`On which day was the number of books sold ${words}?`,answer:names[j],context,picture:bars(days,vals,s),clue:'Read the named day first, then work out the number you are looking for.',start:`Read the bar for ${names[i]}.`,
      steps:[[`Read ${names[i]}.`,`${vals[i]} books`],['Work out the number needed.',mult>1?`${vals[i]} × ${mult} = ${vals[j]}`:`${vals[i]} ÷ ${1/mult} = ${vals[j]}`],['Find the bar with that height.',names[j]]]},names.filter((_,x)=>x!==j));
    }
    const total=vals[i]+vals[j],den=m.r.pick([2,3,4]),want=total/den,at=vals.indexOf(want);if(at<0||at===i||at===j||vals.indexOf(want,at+1)>=0||k<0)return null;
    return m.choose({ask:`On which day was the number sold equal to 1/${den} of the total sold on ${names[i]} and ${names[j]}?`,answer:names[at],context,picture:bars(days,vals,s),clue:'Add the two days first. Then find the fraction of that sum.',start:`Read the bars for ${names[i]} and ${names[j]}.`,
     steps:[['Add the two days.',`${vals[i]} + ${vals[j]} = ${total}`],[`Find 1/${den} of the sum.`,`${total} ÷ ${den} = ${want}`],['Find the bar with that height.',names[at]]]},names.filter((_,x)=>x!==at));
   },x=>x!==null)!;
  }},
 {id:'p6-table-threshold-sum',family:'data-graphs:F003',from:[694,25491],title:'Add the groups that meet a condition',objective:'Choose the groups in a table that meet a condition and add their numbers.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),ranges=['0 to 5','6 to 10','11 to 15','16 to 20'],cut=m.r.int(1,3),limit=cut*5,a=ranges.map(()=>m.r.int(3,29));
   if(v<2){
    const more=v===0,part=more?a.slice(cut):a.slice(0,cut),ans=sum(part);
    return m.ask({ask:more?`A player wins a prize by scoring more than ${limit} points. How many players won a prize?`:`How many players scored ${limit} points or fewer?`,answer:ans,context:['The table shows the points scored by the players in a game.'],picture:table('Points scored',['Points','Number of players'],ranges.map((r,i)=>[r,a[i]])),
     clue:'Decide which rows fit before you add.',start:more?`Start with the row “${ranges[cut]}”.`:`Stop at the row “${ranges[cut-1]}”.`,
     steps:[['Pick the rows that fit.',listed(more?ranges.slice(cut):ranges.slice(0,cut))],['Add their numbers.',part.length>1?`${part.join(' + ')} = ${ans}`:`${ans} players`]],
     slips:[{value:sum(a)-ans,slip:'the other rows were added',say:'Those rows do not fit the condition. Add the other ones.'},{value:sum(a),slip:'every row was added',say:'Only some rows fit the condition.'}]});
   }
   const b=ranges.map(()=>m.r.int(3,29)),ans=sum(a.slice(cut))+sum(b.slice(cut));
   return m.ask({ask:`How many pupils scored more than ${limit} points altogether?`,answer:ans,context:['The table shows the quiz points of a group of boys and girls.'],picture:table('Quiz points',['Points','Boys','Girls'],ranges.map((r,i)=>[r,a[i],b[i]])),
    clue:'Count both the boys and the girls in every row that fits.',start:`Start with the row “${ranges[cut]}”.`,
    steps:[['Add the boys in the rows that fit.',`${a.slice(cut).join(' + ')} = ${sum(a.slice(cut))}`],['Add the girls in the same rows.',`${b.slice(cut).join(' + ')} = ${sum(b.slice(cut))}`],['Add the boys and girls.',`${sum(a.slice(cut))} + ${sum(b.slice(cut))} = ${ans}`]],
    slips:[{value:sum(a.slice(cut)),slip:'only boys were counted',say:'Add the girls too.'},{value:sum(b.slice(cut)),slip:'only girls were counted',say:'Add the boys too.'}]});
  }},
 {id:'p6-missing-category-fraction',family:'data-graphs:F020',from:[5399,11437],title:'Find a missing group from its share',objective:'Use a fraction or percentage to work out the missing number in a table.',skillIds:['P6.S.PCT.01','P5.S.FRAC.05'],
  make:m=>{
   const v=m.variant(4),names=['Red','Blue','Green','Yellow'],context=['A shop sold files in four colours. The table shows the sales, but one number is missing.'];
   const tab=(c:(number|string)[])=>table('Files sold',['Colour','Number sold'],names.map((n,i)=>[n,c[i]]));
   return m.until(():Question|null=>{
    if(v<3){
     const [n,d]=v===1?[1,2]:m.r.pick(v===0?[[1,4],[1,5],[2,5],[1,3],[2,7]]:[[1,2],[1,3],[2,3],[1,4],[3,4]]),u=m.r.int(2,15);
     const rest=v===2?d*u:(d-n)*u,ans=n*u,x=m.r.int(2,Math.max(3,rest-4)),y=m.r.int(2,Math.max(3,rest-x-2)),z=rest-x-y;if(z<2)return null;
     const words=v===0?`The number of yellow files was ${n}/${d} of all the files sold.`:v===1?'Half of all the files sold were yellow.':`The number of yellow files was ${n}/${d} of the total number of red, blue and green files.`;
     const add:[string,string]=['Add the three known colours.',`${x} + ${y} + ${z} = ${rest}`];
     return m.ask({ask:'How many yellow files were sold?',answer:ans,context:[...context,words],picture:tab([x,y,z,'?']),
      clue:v===2?'The fraction is of the three other colours, not of all the files.':'If you know the yellow share of all files, the other colours make up the rest.',
      start:v===2?'Add the red, blue and green files first.':v===1?'Think about how the other three colours compare with yellow.':`Work out what fraction of all the files are red, blue or green.`,
      steps:v===0?[add,['These make the rest of the files.',`${d-n}/${d} of the total = ${rest}`],['Find one part.',`${rest} ÷ ${d-n} = ${u}`],['Find the yellow files.',`${u} × ${n} = ${ans}`]]:v===1?[add,['The other half is yellow, so it is the same number.',`yellow = ${ans}`]]:[add,['Find the fraction of that sum.',`${n}/${d} × ${rest} = ${ans}`]],
      slips:[{value:v===0&&rest*n%d===0?rest*n/d:rest+ans,slip:v===0?'the fraction was taken of the other colours':'the total was given',say:v===0?'The fraction is of all the files, including yellow.':'That is the total of all the files. Give only the yellow ones.'},{value:v===2?rest:rest*2,slip:'a total was given',say:'Find only the yellow files.'}]});
    }
    const p=shares4(m),u=m.r.int(2,8),c=p.map(q=>q/5*u),ans=c[3];
    return m.ask({ask:'How many yellow files were sold?',answer:ans,context:[...context,`Red files made up ${p[0]}% of all the files sold, blue ${p[1]}% and green ${p[2]}%. The rest were yellow.`],picture:tab([c[0],'?','?','?']),
     clue:'Use the colour you know both ways: as a number and as a percentage.',start:`${c[0]} red files stand for ${p[0]}%.`,
     steps:[['Find the yellow percentage.',`100% − ${p[0]}% − ${p[1]}% − ${p[2]}% = ${p[3]}%`],['Find 5% of the files.',`${c[0]} ÷ ${p[0]/5} = ${u}`],[`Find ${p[3]}%.`,`${u} × ${p[3]/5} = ${ans}`]],
     slips:[{value:p[3],slip:'the percentage was given',say:'That is the percentage. Change it into a number of files.'},{value:u*20,slip:'the total was given',say:'That is all the files. Find the yellow part.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-paired-groups',family:'data-graphs:F005',from:[749,11437],title:'Compare two sets of figures side by side',objective:'Compare, add or subtract the figures of two groups in a table.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(4),names=['Red','Blue','Green','Yellow'];
   return m.until(():Question|null=>{
    const a=distinct(m,4,12,90),b=distinct(m,4,12,90),picture=table('Files sold',['Colour','Shop A','Shop B'],names.map((n,i)=>[n,a[i],b[i]])),context=['The table shows the number of files two shops sold.'];
    const diff=a.map((x,i)=>Math.abs(x-b[i])),total=a.map((x,i)=>x+b[i]),one=(l:number[])=>l.filter(x=>x===Math.max(...l)).length===1;
    if(v===0){if(!one(diff))return null;const i=diff.indexOf(Math.max(...diff));return m.choose({ask:'For which colour was the difference between the two shops the greatest?',answer:names[i],context,picture,clue:'Find the difference for each colour before you compare.',start:'For each row, take the smaller number from the bigger one.',steps:[['Find each difference.',names.map((n,j)=>`${n} ${diff[j]}`).join(', ')],['Choose the greatest.',names[i]]]},names);}
    if(v===1){if(!one(total))return null;const i=total.indexOf(Math.max(...total));return m.choose({ask:'Which colour had the most files sold by the two shops together?',answer:names[i],context,picture,clue:'Add the two shops for each colour.',start:'Add the two numbers in every row.',steps:[['Find each total.',names.map((n,j)=>`${n} ${total[j]}`).join(', ')],['Choose the greatest.',names[i]]]},names);}
    if(v===2){
     const win=names.filter((_,i)=>a[i]>b[i]);if(win.length!==2)return null;const ans=listed(win);
     return m.choose({ask:'For which colours did Shop A sell more than Shop B?',answer:ans,context,picture,clue:'Compare the two numbers in each row.',start:'Go down the table one row at a time.',steps:[['Find the rows where Shop A has the bigger number.',names.map((n,i)=>a[i]>b[i]?`${n}: ${a[i]} and ${b[i]}`:'').filter(Boolean).join(', ')],['Name those colours.',ans]]},
      [listed(names.filter(n=>!win.includes(n))),listed([win[0],names.find(n=>!win.includes(n))!].sort((x,y)=>names.indexOf(x)-names.indexOf(y))),listed([win[1],...names.filter(n=>!win.includes(n)).slice(1)].sort((x,y)=>names.indexOf(x)-names.indexOf(y)))]);
    }
    const [i,j]=m.r.shuffle([0,1,2,3]),hi=total[i]>total[j]?i:j,lo=hi===i?j:i,ans=total[hi]-total[lo];if(!ans)return null;
    return m.ask({ask:`Altogether, how many more ${names[hi].toLowerCase()} files than ${names[lo].toLowerCase()} files did the two shops sell?`,answer:ans,context,picture,clue:'Find the total for each colour, then subtract.',start:`Add the two ${names[hi].toLowerCase()} numbers.`,
     steps:[[`Add the ${names[hi].toLowerCase()} files.`,`${a[hi]} + ${b[hi]} = ${total[hi]}`],[`Add the ${names[lo].toLowerCase()} files.`,`${a[lo]} + ${b[lo]} = ${total[lo]}`],['Subtract.',`${total[hi]} − ${total[lo]} = ${ans}`]],
     slips:[{value:Math.abs(a[hi]-a[lo]),slip:'only Shop A was used',say:'Use both shops.'},{value:total[hi]+total[lo],slip:'the totals were added',say:'“How many more” needs a subtraction.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-graph-difference',family:'data-graphs:F004',from:[73011,5399],title:'Find the difference between two values',objective:'Read two values from a graph or table and subtract them.',skillIds:['P3.S.GRAPH.01','P6.S.ALG.04'],
  make:m=>{
   const v=m.variant(2),days=['Thu','Fri','Sat','Sun'];
   if(v===0){
    const s=m.r.pick([5,10,20,50]),vals=distinct(m,4,1,12).map(x=>x*s),[i,j]=m.r.shuffle([0,1,2,3]),hi=vals[i]>vals[j]?i:j,lo=hi===i?j:i,ans=vals[hi]-vals[lo];
    return m.ask({ask:`How many more books were sold on ${FULL[days[hi]]} than on ${FULL[days[lo]]}?`,answer:ans,context:['The bar graph shows the number of books sold in a four-day sale.'],picture:bars(days,vals,s),clue:'Read both bars, then subtract.',start:`Read the bars for ${days[hi]} and ${days[lo]}. Each grid line is worth ${s}.`,
     steps:[['Read the two bars.',`${days[hi]} ${vals[hi]}, ${days[lo]} ${vals[lo]}`],['Subtract.',`${vals[hi]} − ${vals[lo]} = ${ans}`]],slips:[{value:vals[hi]+vals[lo],slip:'the bars were added',say:'“How many more” needs a subtraction.'},{value:ans/s,slip:'the grid lines were counted',say:`Each grid line is worth ${s} books.`}]});
   }
   const k=distinct(m,4,2,9),x=m.r.int(3,15),[i,j]=m.r.shuffle([0,1,2,3]),hi=k[i]>k[j]?i:j,lo=hi===i?j:i,ans=(k[hi]-k[lo])*x;
   return m.ask({ask:`If n = ${x}, how many more books were sold on ${FULL[days[hi]]} than on ${FULL[days[lo]]}?`,answer:ans,context:['The table shows the number of books sold in a four-day sale, in terms of n.'],picture:table('Books sold',['Day','Number of books'],days.map((d,z)=>[FULL[d],`${k[z]}n`])),
    clue:'Find the difference in terms of n first, then put in the value of n.',start:`Subtract ${k[lo]}n from ${k[hi]}n.`,steps:[['Find the difference.',`${k[hi]}n − ${k[lo]}n = ${k[hi]-k[lo]}n`],[`Put n = ${x}.`,`${k[hi]-k[lo]} × ${x} = ${ans}`]],
    slips:[{value:k[hi]-k[lo],slip:'n was not replaced',say:`Multiply by the value of n, which is ${x}.`},{value:k[hi]*x,slip:'only one day was used',say:'Take away the other day.'}]});
  }},
 {id:'p6-pie-share',family:'data-graphs:F016',from:[731,13831],title:'Write a pie chart share as asked',objective:'Read the shares on a pie chart and write them as a percentage, fraction or ratio.',skillIds:['P5.S.PCT.02','P4.S.GRAPH.03'],
  make:m=>{
   const v=m.variant(4),names=m.r.shuffle(FRUIT).slice(0,4),context=['The pie chart shows the favourite fruits of a group of pupils.'],[i,j,k]=m.r.shuffle([0,1,2,3]);
   return m.until(():Question|null=>{
    if(v===1){
     const d=[m.r.int(12,22)*5,m.r.int(12,22)*5,m.r.int(12,22)*5];d.push(360-sum(d));if(d[3]<45||d[3]>150)return null;
     const p=d.map(x=>x/3.6),shown=d.map((x,z)=>z===i?`${x}°`:'');
     return m.ask({ask:`What fraction of the pupils chose ${names[i]}? Give your answer in the simplest form.`,answer:fraction(d[i],360),context:[...context,`The angle of the ${names[i]} part at the centre is ${d[i]}°.`],picture:pie(names,p,shown,'Favourite fruit'),extra:{requireSimplified:true},
      clue:'The whole circle is one full turn.',start:`Compare ${d[i]}° with 360°.`,steps:[['A full turn is 360°.',`${d[i]}/360`],['Simplify.',`${d[i]}/360 = ${fraction(d[i],360)}`]],
      slips:[{value:fraction(d[i],180),slip:'a half turn was used',say:'The whole chart is 360°, not 180°.'},...(d[i]<100?[{value:fraction(d[i],100),slip:'the angle was treated as a percentage',say:'Degrees are not percentages. Write it out of 360.'}]:[])]});
    }
    const p=shares4(m),shown=p.map((x,z)=>v===0&&z===i?'':`${x}%`),picture=pie(names,p,shown,'Favourite fruit');
    if(v===0)return m.ask({ask:`What percentage of the pupils chose ${names[i]}?`,answer:p[i],unit:'%',context,picture,clue:'All the parts of a pie chart make 100%.',start:'Add the three percentages that are shown.',
     steps:[['Add the parts shown.',`${p.filter((_,z)=>z!==i).join('% + ')}% = ${100-p[i]}%`],['Take away from the whole.',`100% − ${100-p[i]}% = ${p[i]}%`]],slips:[{value:100-p[i],slip:'the other parts were given',say:'That is the other three parts. Take it away from 100%.'}]});
    if(v===2)return m.ask({ask:`What fraction of the pupils chose ${names[i]} or ${names[j]}? Give your answer in the simplest form.`,answer:fraction(p[i]+p[j],100),context,picture,extra:{requireSimplified:true},clue:'Add the two parts, then write the percentage as a fraction.',start:`Add the ${names[i]} and ${names[j]} percentages.`,
     steps:[['Add the two parts.',`${p[i]}% + ${p[j]}% = ${p[i]+p[j]}%`],['Write it as a fraction.',`${p[i]+p[j]}/100 = ${fraction(p[i]+p[j],100)}`]],slips:[{value:fraction(p[i],100),slip:'only one part was used',say:`Add the ${names[j]} part too.`}]});
    const r=(a:number,b:number)=>{const [x,y='1']=fraction(a,b).split('/');return `${x} : ${y}`;};
    return m.choose({ask:`What is the ratio of the number of pupils who chose ${names[i]} to the number who chose ${names[k]}?`,answer:r(p[i],p[k]),context,picture,clue:'The ratio of the percentages is the same as the ratio of the pupils.',start:`Write ${p[i]} : ${p[k]} and simplify.`,
     steps:[['Write the two percentages as a ratio.',`${p[i]} : ${p[k]}`],['Simplify.',r(p[i],p[k])]]},[r(p[k],p[i]),r(p[i],100),r(p[i],p[i]+p[k]),r(p[i],100-p[i])]);
   },x=>x!==null)!;
  }},
 {id:'p6-pie-relationships',family:'data-graphs:F018',from:[17093,59361],title:'Work out pie shares from clues',objective:'Use clues about how the parts of a pie chart compare to find a share or a number.',skillIds:['P6.S.RATIO.03','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(4),names=['Apples','Mangoes','Pears','Oranges'];
   const chart=(p:number[])=>figure('A pie chart of fruits in a shop with four parts: Apples, Mangoes, Pears and Oranges. No amounts are written on it.',pie(names,p,['','','',''],'Fruits').items);
   const base=['The pie chart shows the fruits in a shop.'];
   if(v===0){
    const [d,k]=m.r.pick([[10,2],[10,3],[8,2],[12,2],[20,3],[5,2],[6,2]]),a=m.r.pick([3,4,5].filter(x=>x!==d)),rest=fraction(a*d-d-a,a*d),[rn,rd]=rest.split('/').map(Number),ans=fraction(rn,rd*(k+1));
    return m.ask({ask:'What fraction of the fruits are pears? Give your answer in the simplest form.',answer:ans,context:[...base,`1/${a} of the fruits are apples and 1/${d} are oranges. The number of mangoes is ${k} times the number of pears.`],picture:chart([100/a,100*rn/rd*k/(k+1),100*rn/rd/(k+1),100/d]),extra:{requireSimplified:true},
     clue:'Find the share left for mangoes and pears together. Then split it into equal parts.',start:`Take 1/${a} and 1/${d} away from 1 whole.`,
     steps:[['Find the share of mangoes and pears.',`1 − 1/${a} − 1/${d} = ${rest}`],[`Mangoes are ${k} parts and pears are 1 part.`,`${k} + 1 = ${k+1}`],['Find one part.',`${rest} ÷ ${k+1} = ${ans}`]],
     slips:[{value:rest,slip:'mangoes and pears were kept together',say:'Now split that share between mangoes and pears.'},{value:fraction(rn*k,rd*(k+1)),slip:'the mango share was given',say:'Pears are the smaller part.'}]});
   }
   if(v===1){
    const [x,y]=m.r.pick([[2,3],[1,2],[3,4],[1,3],[3,5],[4,5],[2,5]]),pa=m.r.pick([20,30,40]),pb=m.r.pick([10,20,25]),left=100-pa-pb,ans=fraction(left*x,100*(x+y));
    return m.ask({ask:'What fraction of the fruits are pears? Give your answer in the simplest form.',answer:ans,context:[...base,`${pa}% of the fruits are apples and ${pb}% are mangoes. The rest are pears and oranges in the ratio ${x} : ${y}.`],picture:chart([pa,pb,left*x/(x+y),left*y/(x+y)]),extra:{requireSimplified:true},
     clue:'First find the share that pears and oranges have together. Then divide it in the ratio.',start:`Take ${pa}% and ${pb}% away from 100%.`,
     steps:[['Find the share of pears and oranges.',`100% − ${pa}% − ${pb}% = ${left}%`],['Divide it in the ratio.',`${x}/${x+y} × ${left}/100 = ${ans}`]],
     slips:[{value:fraction(x,x+y),slip:'the ratio was used on the whole chart',say:'The ratio is only for the pears and oranges part.'},{value:fraction(left*y,100*(x+y)),slip:'the orange share was given',say:'Pears come first in the ratio.'}]});
   }
   if(v===2){
    const k=m.r.pick([2,3,4,5]),u=m.r.int(2,20),total=12*k*u,man=total/2,pear=man/k,other=(total-man-pear)/2;
    return m.ask({ask:'How many apples are there?',answer:other,context:[...base,`There are ${total} fruits. Half of them are mangoes. The number of pears is 1/${k} of the number of mangoes. There are as many apples as oranges.`],picture:chart([100*other/total,50,50/k,100*other/total]),
     clue:'Find the mangoes, then the pears. Apples and oranges share what is left equally.',start:`Find half of ${total}.`,
     steps:[['Find the mangoes.',`${total} ÷ 2 = ${man}`],['Find the pears.',`${man} ÷ ${k} = ${pear}`],['Find apples and oranges together.',`${total} − ${man} − ${pear} = ${total-man-pear}`],['Share them equally.',`${total-man-pear} ÷ 2 = ${other}`]],
     slips:[{value:total-man-pear,slip:'apples and oranges were not split',say:'That is apples and oranges together. Halve it.'},{value:pear,slip:'the pears were given',say:'The question asks for apples.'}]});
   }
   const d=m.r.pick([6,8,10,12]),a=m.r.pick([3,4,5]),each=fraction(a*d-d-a,2*a*d),[en,ed]=each.split('/').map(Number),ans=fraction(en*d+ed,ed*d);
   return m.ask({ask:'What fraction of the fruits are pears or oranges? Give your answer in the simplest form.',answer:ans,context:[...base,`1/${a} of the fruits are apples and 1/${d} are oranges. There are as many mangoes as pears.`],picture:chart([100/a,50*(a*d-d-a)/(a*d),50*(a*d-d-a)/(a*d),100/d]),extra:{requireSimplified:true},
    clue:'Equal groups have equal shares of the chart.',start:'Find the share that mangoes and pears have together, then halve it.',
    steps:[['Find the share of mangoes and pears.',`1 − 1/${a} − 1/${d} = ${fraction(a*d-d-a,a*d)}`],['They are equal, so halve it.',`pears = ${each}`],['Add the oranges.',`${each} + 1/${d} = ${ans}`]],
    slips:[{value:each,slip:'only pears were given',say:'Add the oranges too.'},{value:fraction(a*d-a*d/a,a*d),slip:'everything but apples was given',say:'Mangoes are not asked for.'}]});
  }},
 {id:'p6-data-statements',family:'data-graphs:F012',from:[7235,11418],title:'Decide if a statement about data is true',objective:'Check a statement against a table and say if it is true, false or cannot be told.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),months=['June','July','August','September'],kind=m.r.int(0,2),want=m.r.pick(v===0?TFN.slice(0,2):TFN);
   return m.until(():Question|null=>{
    const vals=distinct(m,4,4,30,10),total=sum(vals),[i,j]=m.r.shuffle([0,1,2,3]);
    let statement='',steps:[string,string?][]=[];
    let hidden=-1,showTotal=false;
    if(v===0){
     const truth=want==='True';
     if(kind===0){const hi=vals[i]>vals[j]?i:j,lo=hi===i?j:i,d=vals[hi]-vals[lo],said=truth?d:d+m.r.pick([-10,10,20]);if(said<=0)return null;statement=`${said} more cars were sold in ${months[hi]} than in ${months[lo]}.`;steps=[['Subtract the two months.',`${vals[hi]} − ${vals[lo]} = ${d}`]];}
     else if(kind===1){const said=truth?total:total+m.r.pick([-20,-10,10,20]);statement=`Altogether, ${said} cars were sold in the four months.`;steps=[['Add the four months.',`${vals.join(' + ')} = ${total}`]];}
     else{const two=vals[i]+vals[j],rest=total-two;const same=two===rest;if(same!==truth)return null;statement=`The total for ${months[i]} and ${months[j]} is the same as the total for the other two months.`;steps=[['Add each pair.',`${two} and ${rest}`]];}
    }else{
     hidden=i;const unknown=want==='Not possible to tell';showTotal=!unknown;
     if(kind===0){const said=unknown?vals[i]:want==='True'?vals[i]:vals[i]+m.r.pick([-20,-10,10,20]);if(said<=0)return null;statement=`${said} cars were sold in ${months[i]}.`;}
     else if(kind===1){if(unknown){statement=`Altogether, ${total} cars were sold in the four months.`;}else{const truth=want==='True';if((vals[i]>vals[j])!==truth)return null;statement=`More cars were sold in ${months[i]} than in ${months[j]}.`;}}
     else{if(unknown)statement=`${months[i]} had the highest sales of the four months.`;else{const top=vals[i]===Math.max(...vals);if(top!==(want==='True'))return null;statement=`${months[i]} had the highest sales of the four months.`;}}
     steps=unknown?[[`The number for ${months[i]} is missing and no total is given.`,'It could be many different numbers.']]:[[`Find the missing number for ${months[i]}.`,`${total} − ${vals.filter((_,z)=>z!==i).join(' − ')} = ${vals[i]}`]];
    }
    const rows=months.map((n,z)=>[n,z===hidden?'?':vals[z]]);
    if(showTotal)rows.push(['Total',total]);
    return m.choose({ask:'Is the statement true, false, or not possible to tell?',answer:want,context:[v===0?'The table shows the number of cars a company sold.':'The table shows the number of cars a company sold. One number is covered by a “?”.',`Statement: ${statement}`],picture:table('Cars sold',['Month','Number of cars'],rows),
     clue:'Choose “not possible to tell” only when the table does not give enough to decide.',start:v===0?'Work out the numbers the statement talks about.':'Ask first whether the covered number can be worked out.',
     steps:[...steps,['Compare with the statement.',want]]},TFN.filter(x=>x!==want));
   },x=>x!==null)!;
  }},
 {id:'p6-frequency-weighted',family:'data-graphs:F024',from:[71664,3358],title:'Totals from a frequency table',objective:'Multiply each value by how many times it occurs to find a total or a missing number.',skillIds:['P5.S.WN.03','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),x=[0,1,2,3],c=x.map(()=>m.r.int(2,15)),i=m.r.int(1,3),total=sum(x.map(k=>k*c[k])),people=sum(c),shown=c.map((n,k)=>k===i?'?':n);
   if(v<2){
    const picture=table('Pets owned by the pupils',['Number of pets',...x],[['Number of pupils',...shown]]),known=x.filter(k=>k!==i&&k>0),ks=sum(known.map(k=>k*c[k]));
    if(v===0)return m.ask({ask:`How many pupils owned ${count(i,'pet')}?`,answer:c[i],context:[`Altogether, the pupils in a class own ${total} pets.`],picture,clue:'Each column gives some of the pets. Find how many pets are still not counted.',start:'Multiply the number of pets by the number of pupils in each known column.',
     steps:[['Count the pets in the known columns.',`${known.map(k=>`${k} × ${c[k]}`).join(' + ')} = ${ks}`],['Find the pets left.',`${total} − ${ks} = ${total-ks}`],['Divide by the pets each of those pupils has.',`${total-ks} ÷ ${i} = ${c[i]}`]],
     slips:[{value:total-ks,slip:'the number of pets was given',say:`That is the number of pets. Each of these pupils has ${count(i,'pet')}.`}]});
    return m.ask({ask:'How many pets do the pupils own altogether?',answer:total,context:[`There are ${people} pupils in a class.`],picture,clue:'Find the missing number of pupils first. Then count the pets column by column.',start:'Take the known numbers of pupils away from the class size.',
     steps:[['Find the missing number of pupils.',`${people} − ${c.filter((_,k)=>k!==i).join(' − ')} = ${c[i]}`],['Multiply in each column and add.',`${[1,2,3].map(k=>`${k} × ${c[k]}`).join(' + ')} = ${total}`]],
     slips:[{value:people,slip:'pupils were counted instead of pets',say:'Multiply each number of pupils by the pets they own.'},{value:ks,slip:'the missing column was left out',say:'Find the missing number of pupils and count their pets too.'}]});
   }
   const [p,q]=m.r.pick([[3,2],[2,1],[5,3],[1,1],[4,3]]),d=[1,2,5],n=[m.r.int(4,12),m.r.int(4,12),m.r.int(4,12)],kids=sum(n);
   const a=n[0],b=n[1],cc=n[2]+(q-(kids%q))%q,all=a+b+cc,unit=all/q,members=unit*(p+q),dist=a*1+b*2+cc*5;
   return m.ask({ask:'What is the total distance run by the children?',answer:dist,unit:'km',context:[`A running club has ${members} members. The ratio of adults to children is ${p} : ${q}.`,'The table shows how far each child ran.'],picture:table('Distances run by the children',['Distance',...d.map(k=>`${k} km`)],[['Number of children',a,'?',cc]]),
    clue:'Use the ratio to find how many children there are. Then fill the missing number.',start:`The ${members} members make ${p+q} equal parts.`,
    steps:[['Find the number of children.',`${members} ÷ ${p+q} × ${q} = ${all}`],['Find the children who ran 2 km.',`${all} − ${a} − ${cc} = ${b}`],['Add the distances.',`${a} × 1 + ${b} × 2 + ${cc} × 5 = ${dist}`]],
    slips:[{value:a+cc*5,slip:'the missing column was left out',say:'Find how many children ran 2 km and add their distance.'},{value:all,slip:'the number of children was given',say:'The question asks for a distance.'}]});
  }},
 {id:'p6-group-average-statements',family:'average:F005',from:[4300,5206],title:'What do group averages tell us?',objective:'Decide which statements about groups follow from their averages.',skillIds:['P6.S.AVG.01','P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),want=m.r.pick(TFN),avg=m.r.int(32,52),gap=m.r.int(2,6),boys=avg+gap,girls=avg-gap,ways=m.r.int(0,1);
   const clue='An average tells you about the group’s total, not about each child.';
   if(v===0){
    let statement:string,why:[string,string];
    if(want==='Not possible to tell'){statement=ways?`Every girl has a mass of ${girls} kg.`:`Every boy is heavier than every girl.`;why=['An average does not give each child’s mass.','Single masses can be higher or lower than the average.'];}
    else{const t=want==='True';statement=ways?`The average mass of the girls is ${t?girls:girls+m.r.pick([1,2,avg-girls])} kg.`:`The total mass of the ${t?'boys':'girls'} is more than the total mass of the ${t?'girls':'boys'}.`;why=['With equal numbers, the two group averages are the same distance from the overall average.',`${avg} − (${boys} − ${avg}) = ${girls} kg for the girls`];}
    return m.choose({ask:'Is the statement true, false, or not possible to tell?',answer:want,context:[`The average mass of a group of children is ${avg} kg. There are as many boys as girls. The average mass of the boys is ${boys} kg.`,`Statement: ${statement}`],clue,start:`Compare the boys’ average of ${boys} kg with the overall average of ${avg} kg.`,
     steps:[why,['Decide.',want]]},TFN.filter(x=>x!==want));
   }
   const high=avg+gap;let statement:string,why:string;
   if(want==='Not possible to tell'){statement=`The average score of Class B is less than ${avg-gap}.`;why=`Class B is below ${avg}, but we cannot tell how far below.`;}
   else{const t=want==='True';statement=ways?`The average score of Class B is ${t?'less':'more'} than ${avg}.`:`The average score of Class B is ${t?'less':'more'} than that of Class A.`;why=`Class A is above the overall average ${avg}, so Class B must be below ${avg}.`;}
   return m.choose({ask:'Is the statement true, false, or not possible to tell?',answer:want,context:[`Class A and Class B took the same test. The average score of both classes together is ${avg}. The average score of Class A is ${high}.`,`Statement: ${statement}`],clue:'The overall average always lies between the averages of the two groups.',start:`Class A, with ${high}, is above the overall average.`,
    steps:[['Use the overall average.',why],['Decide.',want]]},TFN.filter(x=>x!==want));
  }},
 {id:'p6-average-remaining-part',family:'average:F002',from:[42448,89462],title:'Take away from a total found from an average',objective:'Use an average to find a total, then subtract what is known to find the rest.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    return m.until(():Question|null=>{
     const n1=m.r.int(3,8),n2=m.r.int(3,8),a2=m.r.int(30,45),a1=a2+m.r.int(3,12),n=n1+n2,t=n1*a1+n2*a2,all=t/n;
     if(n1===n2||!Number.isInteger(all*10))return null;
     return m.ask({ask:'What is the average mass of the girls?',answer:a2,unit:'kg',context:[`${n} children have an average mass of ${plain(all)} kg. ${n1} of them are boys, with an average mass of ${a1} kg. The rest are girls.`],clue:'Total mass is average × number. Find the total for the girls first.',start:`Find the total mass of all ${n} children.`,
      steps:[['Find the total mass of all the children.',`${n} × ${plain(all)} = ${t}`],['Find the total mass of the boys.',`${n1} × ${a1} = ${n1*a1}`],['Find the girls’ total.',`${t} − ${n1*a1} = ${n2*a2}`],['Divide by the number of girls.',`${n2*a2} ÷ ${n2} = ${a2}`]],
      slips:[{value:n2*a2,slip:'the girls’ total was given',say:`Divide that total among the ${n2} girls.`},{value:plain(all*2-a1),slip:'the two groups were treated as equal in size',say:'The groups have different sizes. Work with totals.'}]});
    },x=>x!==null)!;
   }
   if(v===1){
    const names=m.r.shuffle(NAMES).slice(0,4),[p,q]=m.r.pick([[5,4],[6,5],[11,10],[9,8],[7,6]]),u=m.r.int(3,6)*(p<8?2:1),b=p*u,c=q*u,a=b+m.r.int(-4,4),d=c+m.r.int(-5,5),total=a+b+c+d,extra=(4-total%4)%4,d2=d+extra,t=total+extra,avg=t/4;
    return m.ask({ask:`What is ${names[3]}’s mass?`,answer:d2,unit:'kg',context:[`The average mass of ${listed(names)} is ${avg} kg.`,`${names[0]}’s mass is ${a} kg and ${names[1]}’s mass is ${b} kg. The ratio of ${names[1]}’s mass to ${names[2]}’s mass is ${p} : ${q}.`],
     clue:'Find the total mass of the four, then take away the three you can work out.',start:`Use the ratio to find ${names[2]}’s mass from ${b} kg.`,
     steps:[[`Find ${names[2]}’s mass.`,`${b} ÷ ${p} × ${q} = ${c}`],['Find the total mass.',`${avg} × 4 = ${t}`],[`Take away the other three.`,`${t} − ${a} − ${b} − ${c} = ${d2}`]],
     slips:[{value:t-a-b,slip:'one child was not taken away',say:`Take away ${names[2]}’s mass too.`},{value:c,slip:`${names[2]}’s mass was given`,say:`The question asks for ${names[3]}.`}]});
   }
   return m.until(():Question|null=>{
    const items=m.r.int(3,6),price=m.r.int(4,15),bag=m.r.int(18,60),shoe=m.r.int(30,90),n=items+2,books=items*price,t=bag+shoe+books,name=m.r.pick(NAMES);
    if(t%n)return null;
    return m.ask({ask:'How much did the pair of shoes cost?',answer:shoe,unit:'dollars',context:[`${name} bought ${n} things. Their average price was $${t/n}.`,`One thing was a bag costing $${bag} and one was a pair of shoes. The other ${items} things were books with an average price of $${price}.`],
     clue:'Find the total spent, then take away everything except the shoes.',start:`Find the cost of the ${items} books.`,
     steps:[['Find the total spent.',`${n} × $${t/n} = $${t}`],['Find the cost of the books.',`${items} × $${price} = $${books}`],['Take away the bag and the books.',`$${t} − $${bag} − $${books} = $${shoe}`]],
     slips:[{value:t-bag-price,slip:'only one book was taken away',say:`There are ${items} books.`},{value:t-books,slip:'the bag was not taken away',say:'Take away the bag too.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-derived-values',family:'average:F003',from:[7264,13838],title:'Average of amounts you work out first',objective:'Work out each amount from the clues, then find the total or the average.',skillIds:['P6.S.AVG.01','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v===0){
    const d=m.r.pick([3,4,5]),u=m.r.int(3,12),price=d*u,n=m.r.int(3,6),total=price+n*u;
    return m.ask({ask:'How much did everything cost altogether?',answer:total,unit:'dollars',context:[`${name} bought a bag for $${price} and ${n} books.`,`The average price of the books was 1/${d} of the price of the bag.`],clue:'Find the average price of a book, then the cost of all the books.',start:`Find 1/${d} of $${price}.`,
     steps:[['Find the average price of a book.',`$${price} ÷ ${d} = $${u}`],['Find the cost of the books.',`${n} × $${u} = $${n*u}`],['Add the bag.',`$${price} + $${n*u} = $${total}`]],slips:[{value:n*u,slip:'the bag was left out',say:'Add the price of the bag.'},{value:price+u,slip:'only one book was added',say:`There are ${n} books.`}]});
   }
   if(v===1){
    const p=m.r.pick([10,20,25,50]),base=m.r.int(3,12)*20,third=base*(100+p)/100,a=m.r.int(3,12)*10,extra=(3-(a+base+third)%3)%3,a2=a+extra,avg=(a2+base+third)/3;
    return m.ask({ask:'What is the average number of stickers each child has?',answer:avg,context:[`${NAMES[0]} has ${a2} stickers. ${NAMES[1]} has ${base} stickers.`,`${NAMES[2]} has ${p}% more stickers than ${NAMES[1]}.`],clue:'Work out the third number before finding the average.',start:`Find ${p}% of ${base}.`,
     steps:[[`Find ${NAMES[2]}’s stickers.`,`${base} + ${base*p/100} = ${third}`],['Add all three.',`${a2} + ${base} + ${third} = ${a2+base+third}`],['Divide by 3.',`${a2+base+third} ÷ 3 = ${avg}`]],slips:[{value:a2+base+third,slip:'the total was given',say:'Divide the total by the number of children.'},{value:(a2+2*base)/3,slip:'the percentage increase was missed',say:`${NAMES[2]} has more than ${NAMES[1]}.`}]});
   }
   return m.until(():Question|null=>{
    const k=m.r.pick([2,3]),j=m.r.pick([2,3,4]),c=m.r.int(4,30),x=c*j,b=x*k,total=x+b+c;if(total%3)return null;const ans=total/3;
    return m.ask({ask:'What is the average number of points of the three pupils?',answer:ans,context:[`Ali scored ${x} points. Ben scored ${k} times as many points as Ali. Ali scored ${j} times as many points as Cai.`],clue:'Find each score before finding the average. Read “times as many” carefully.',start:`Use Ali’s ${x} points to find the other two.`,
     steps:[['Find Ben’s points.',`${x} × ${k} = ${b}`],['Find Cai’s points.',`${x} ÷ ${j} = ${c}`],['Find the average.',`(${x} + ${b} + ${c}) ÷ 3 = ${ans}`]],slips:[{value:total,slip:'the total was given',say:'Divide by 3.'},{value:(x+b+x*j)/3,slip:'Cai was multiplied instead of divided',say:'Ali has more points than Cai.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-graph-left-over',family:'data-graphs:F002',from:[41934,28234],title:'Think about what is left',objective:'Use the same starting total to link the amount shown on a graph with the amount left.',skillIds:['P4.S.GRAPH.02','P3.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),least=m.r.int(0,1)===1,s=m.r.pick([5,10,20]),vals=distinct(m,5,1,12).map(x=>x*s);
   if(v===0){
    const labels=DAYS.slice(0,5),i=vals.indexOf(least?Math.max(...vals):Math.min(...vals)),a=FULL[labels[i]],made=Math.max(...vals)+s;
    return m.choose({ask:`On which day were the ${least?'fewest':'most'} muffins left unsold?`,answer:a,context:[`A baker made ${made} muffins every day. The bar graph shows the number of muffins sold each day.`],picture:bars(labels,vals,s),clue:'The more that are sold, the fewer are left.',start:`Think about which bar, tall or short, leaves the ${least?'fewest':'most'} muffins.`,
     steps:[[least?'The fewest left means the most sold.':'The most left means the fewest sold.',`${a}: ${vals[i]} sold`],['Find what is left that day.',`${made} − ${vals[i]} = ${made-vals[i]}`]]},labels.map(l=>FULL[l]));
   }
   const times=['8 a.m.','9 a.m.','10 a.m.','11 a.m.','12 noon'],i=vals.indexOf(least?Math.min(...vals):Math.max(...vals)),a=times[i],lots=Math.max(...vals)+s;
   return m.choose({ask:`At which time were there the ${least?'most':'fewest'} cars in the car park?`,answer:a,context:[`A car park has ${lots} lots. The line graph shows the number of empty lots at different times.`,'Each car uses one lot.'],picture:bars(['8am','9am','10am','11am','12nn'],vals,s,true),clue:'The graph shows empty lots, not cars.',start:`Decide whether ${least?'most':'fewest'} cars means many or few empty lots.`,
    steps:[[least?'The most cars means the fewest empty lots.':'The fewest cars means the most empty lots.',`${a}: ${vals[i]} empty`],['Find the number of cars then.',`${lots} − ${vals[i]} = ${lots-vals[i]}`]]},times);
  }},
 {id:'p6-graph-money-collected',family:'data-graphs:F025',from:[25510,33808],title:'Link the number sold and the money collected',objective:'Multiply or divide by the price to move between the number of items and the money.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),foods=['Chicken','Vegetable','Fish','Beef'];
   if(v===0){
    const prices=[4.5,3.8,4.2,5.5],i=m.r.int(0,3),n=m.r.int(3,24)*5,got=prices[i]*n;
    return m.ask({ask:`How many ${foods[i].toLowerCase()} burgers were sold?`,answer:n,context:[`The stall collected ${money(got)} from the ${foods[i].toLowerCase()} burgers.`],picture:table('Price of one burger',['Burger','Price'],foods.map((f,z)=>[f,money(prices[z])])),clue:'Money collected is the price of one burger times the number sold.',start:`Find the price of one ${foods[i].toLowerCase()} burger.`,
     steps:[['Read the price of one burger.',money(prices[i])],['Divide the money by the price.',`${money(got)} ÷ ${money(prices[i])} = ${n}`]],slips:[{value:Math.round(got*prices[i]),slip:'the money was multiplied by the price',say:'Divide the money by the price of one burger.'}]});
   }
   if(v===1){
    const price=m.r.pick([20,30,50,80]),sold=distinct(m,4,4,20,5),months=['June','July','August','September'],i=m.r.int(0,3),other=m.r.pick([0,0,-10,-5,5,10]),b=sold[i]+other>0?sold[i]+other:sold[i]+5,money2=sold.map((x,z)=>z===i?b*price:(x+m.r.pick([-5,5,10]))*price);
    const ans=b>sold[i]?'More':b<sold[i]?'Fewer':'The same number';
    return m.choose({ask:`In ${months[i]}, did Shop B sell more fans than Shop A, fewer, or the same number?`,answer:ans,context:[`Shop B sold every fan for $${price}. The table shows the number of fans Shop A sold and the money Shop B collected.`],picture:table('Fan sales',['Month','Shop A: fans sold','Shop B: money collected'],months.map((n,z)=>[n,sold[z],`$${num(money2[z])}`])),clue:'Change Shop B’s money into a number of fans before comparing.',start:`Divide Shop B’s money for ${months[i]} by $${price}.`,
     steps:[['Find the number Shop B sold.',`$${num(b*price)} ÷ $${price} = ${b}`],['Compare with Shop A.',`${b} and ${sold[i]}: ${ans}`]]},['More','Fewer','The same number'].filter(x=>x!==ans));
   }
   return m.until(():Question|null=>{
    const prices=foods.map(()=>m.r.int(3,9)),sold=distinct(m,4,4,20,5),got=sold.map((n,z)=>n*prices[z]),best=Math.max(...got);if(got.filter(g=>g===best).length!==1)return null;
    const a=foods[got.indexOf(best)];
    return m.choose({ask:'Which burger brought in the most money?',answer:a,context:['The table shows the price of each burger and how many were sold.'],picture:table('Burger sales',['Burger','Price','Number sold'],foods.map((f,z)=>[f,`$${prices[z]}`,sold[z]])),clue:'The burger sold the most times may not bring in the most money.',start:'Multiply price by number sold for each burger.',
     steps:[['Find the money for each burger.',foods.map((f,z)=>`${f} $${got[z]}`).join(', ')],['Choose the greatest.',a]]},foods);
   },x=>x!==null)!;
  }},
 {id:'p6-graph-above-average',family:'data-graphs:F008',from:[26982,34253],title:'Compare graph values with the average',objective:'Find the average or a share of the total, then compare each value with it.',skillIds:['P6.S.AVG.01','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(3),s=m.r.pick([10,20,50]);
   return m.until(():Question|null=>{
    if(v===1){
     const vals=distinct(m,4,1,12,2),total=sum(vals);if(total%4)return null;const limit=total/4,n=vals.filter(x=>x>limit).length,names=['Apple','Banana','Orange','Pear'];if(n<1||n>3)return null;
     return m.ask({ask:'How many fruits were chosen by more than 25% of the pupils?',answer:n,context:['Each pupil chose one favourite fruit. The table shows the results.'],picture:table('Favourite fruit',['Fruit','Number of pupils'],names.map((f,i)=>[f,vals[i]])),clue:'Find how many pupils 25% of the whole group is.',start:'Add the four numbers to find the whole group.',
      steps:[['Find the total.',`${vals.join(' + ')} = ${total}`],['Find 25% of the total.',`${total} ÷ 4 = ${limit}`],['Count the fruits with more than that.',`${names.filter((_,i)=>vals[i]>limit).join(', ')}: ${n}`]],slips:[{value:vals.filter(x=>x>25).length,slip:'25 pupils was used',say:'25% is a share of the total, not 25 pupils.'},{value:4-n,slip:'the fruits below were counted',say:'Count the ones above 25%.'}]});
    }
    const labels=MONTHS.slice(0,v===0?6:5),vals=distinct(m,labels.length,1,12).map(x=>x*s),total=sum(vals),avg=total/vals.length;
    if(!Number.isInteger(avg))return null;
    const picture=bars(labels,vals,s,m.r.int(0,1)===1),context=['The graph shows the number of jackets sold each month.'],add:[string,string]=['Add the months.',`${vals.join(' + ')} = ${total}`],div:[string,string]=['Divide by the number of months.',`${total} ÷ ${vals.length} = ${avg}`];
    if(v===2)return m.ask({ask:'What was the average number of jackets sold in a month?',answer:avg,context,picture,clue:'The average is the total shared equally among the months.',start:`Read all ${vals.length} values from the graph and add them.`,steps:[add,div],slips:[{value:total,slip:'the total was given',say:'Share the total among the months.'},{value:(Math.max(...vals)+Math.min(...vals))/2,slip:'only the highest and lowest were used',say:'Use every month.'}]});
    const n=vals.filter(x=>x>avg).length;
    return m.ask({ask:'In how many months were sales above the average for these six months?',answer:n,context,picture,clue:'Work out the average first, then compare every month with it.',start:'Add the six values and share them equally.',steps:[add,div,['Count the months above the average.',`${labels.filter((_,i)=>vals[i]>avg).join(', ')}: ${n}`]],
     slips:[{value:6-n,slip:'the months not above average were counted',say:'Count the months above the average.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-bus-timetable',family:'new:bus-timetable',from:[3063],title:'Use a bus timetable after missing a bus',objective:'Find the next bus in a timetable and the time it arrives.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const first=m.r.int(84,96)*5,dep=[first];for(let i=1;i<5;i++)dep.push(dep[i-1]+m.r.pick([15,20,25,30]));
   const ride=m.r.pick([35,40,45,50]),arr=dep.map(d=>d+ride),k=m.r.int(0,2),late=m.until(()=>m.r.int(2,(dep[k+2]-dep[k])-2),x=>x!==dep[k+1]-dep[k]),now=dep[k]+late,i=dep.findIndex(d=>d>now),name=m.r.pick(NAMES);
   const say=(t:number)=>`${time(t)} ${t<720?'a.m.':'p.m.'}`,ans=say(arr[i]);
   return m.choose({ask:`What is the earliest time ${name} can reach the airport?`,answer:ans,context:['The table shows the times of a bus from the interchange to the airport.',`${name} reaches the interchange ${count(late,'minute')} after the ${say(dep[k])} bus has left.`],picture:table('Bus timetable',['Leaves interchange','Reaches airport'],dep.map((d,z)=>[say(d),say(arr[z])])),
    clue:'Find the time of arriving at the stop first. Then look for the next bus that has not left.',start:`Start at ${say(dep[k])} and count on ${count(late,'minute')} to find when ${name} arrives.`,
    steps:[['Find when the interchange is reached.',`${say(dep[k])} + ${late} minutes = ${say(now)}`],['Find the next bus that has not left.',`next bus: ${say(dep[i])}`],['Read when it reaches the airport.',ans]]},[say(arr[k]),say(arr[i-1]),say(dep[i]),say(now+ride),say(arr[Math.min(4,i+1)])]);
  }},
 {id:'p6-queue-spacing',family:'new:queue-spacing',from:[40756],title:'Fit the most people into a queue',objective:'Find the greatest number that fits in a line when there must be gaps.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const gap=m.r.int(2,5),total=m.r.int(30,99),ans=Math.floor((total-1)/(gap+1))+1,[a,b]=m.r.pick([['men','women'],['boys','girls'],['adults','children']]);
   return m.ask({ask:`What is the largest possible number of ${a} in the queue?`,answer:ans,context:[`${total} people stand in a queue. There are at least ${gap} ${b} between any two ${a}.`],
    clue:'To fit the most in, start the queue with one of them and use the smallest gap every time.',start:`Make blocks of one of the ${a} followed by ${gap} ${b}.`,
    steps:[[`Put one of the ${a} at the front. After that, each new one needs ${gap+1} more places.`,`${total} − 1 = ${total-1}`],['Count the full blocks that fit.',`${total-1} ÷ ${gap+1} = ${Math.floor((total-1)/(gap+1))} remainder ${(total-1)%(gap+1)}`],['Add the one at the front.',`${Math.floor((total-1)/(gap+1))} + 1 = ${ans}`]],
    slips:[{value:ans-1,slip:'the one at the front was not counted',say:`Remember the first of the ${a} at the front of the queue.`},{value:Math.floor(total/gap),slip:'each block left out one person',say:`Each block has one of the ${a} and ${gap} ${b}.`}]});
  }},
];
export default define(6,PATTERNS);
