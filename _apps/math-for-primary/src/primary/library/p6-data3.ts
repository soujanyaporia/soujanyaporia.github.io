import {define,type Pattern} from './define';
import {figure,rect,table,polar,type FigureItem,type Fill,type Pt} from './figure';
import {fraction,num,two} from '../core/kit';

/** Averages, pie charts and bar graphs: the less common question types. */
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const hrs=(min:number)=>min%60===0?`${min/60} ${min===60?'hour':'hours'}`:`${min} minutes`;
const FILLS:Fill[]=['a','b','c','d','paper'];
/** Sectors of a pie chart drawn to scale, each with its name and, when `shown[i]` is not empty, a label. */
function pieItems(c:Pt,names:string[],shares:number[],shown:string[]):FigureItem[]{
 const items:FigureItem[]=[];let at=90;
 shares.forEach((s,i)=>{const to=at-s*3.6,md=(at+to)/2,p=polar(c,14.5,md);items.push({k:'sector',c,r:10,from:to,to:at,fill:FILLS[i]},{k:'text',at:p,t:names[i],dy:shown[i]?9:0});if(shown[i])items.push({k:'text',at:p,t:shown[i],dy:-10});at=to;});
 return items;
}
/** Bars with no numbers on the side, but with faint lines so that every height can be counted in squares. */
function unscaled(title:string,labels:string[],h:number[]){
 const top=Math.max(...h)+1,end=labels.length*2-0.6,items:FigureItem[]=[];
 h.forEach((x,i)=>items.push({k:'poly',p:rect(i*2,0,1.4,x),fill:'a'}));
 for(let j=0;j<=top;j++)items.push({k:'line',p:[[-0.4,j],[end,j]],thin:j>0});
 labels.forEach((l,i)=>items.push({k:'text',at:[i*2+0.7,-0.9],t:l}));
 return figure(`${title}: a bar graph with no numbers on the side, drawn on squares. ${labels.map((l,i)=>`${l} is ${h[i]} squares high`).join(', ')}.`,items);
}
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June'};

const PATTERNS:Pattern[]=[
 {id:'p6-equal-turns-time',family:'average:F022',from:[46112],title:'Equal turns with some playing at a time',objective:'Find the total time everyone is playing together, then share it equally to find the time for each person.',skillIds:['P6.S.AVG.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),{n,k,D}=m.until(()=>{const n=m.r.pick([3,4,5,6,8,10]);return {n,k:m.r.int(2,n-1),D:m.r.pick([60,90,120,150,180,240])};},x=>x.D*x.k%x.n===0),each=D*k/n;
   const [who,verb]=[['pupils','using a computer'],['players','playing'],['children','riding a bicycle']][v];
   const context=[v===0?`${n} pupils took turns to use the computers in a lab for ${hrs(D)}.`:v===1?`${n} players took turns in a football match that lasted ${hrs(D)}.`:`${n} children took turns to ride the bicycles at a park for ${hrs(D)}.`,
    v===0?`${k} computers were in use all the time.`:v===1?`${k} of them were on the field at any one time.`:`${k} bicycles were in use all the time.`,
    `Each of the ${n} ${who} spent the same length of time ${verb}.`];
   return m.ask({ask:v===0?'For how many minutes did each pupil use a computer?':v===1?'For how many minutes did each player play?':'For how many minutes did each child ride a bicycle?',answer:each,unit:'minutes',context,
    clue:'Add up the time of all the people together, then share the total equally.',start:`${k} ${v===1?'players are':'people are'} busy for the whole ${D} minutes, so count ${k} lots of ${D} minutes.`,
    steps:[[`Find the total time of everyone added together. ${k} are busy for ${D} minutes.`,`${k} × ${D} = ${k*D} minutes`],[`Share the total equally among ${n}.`,`${k*D} ÷ ${n} = ${each} minutes`]],
    slips:[{value:D,slip:'the whole time was given',say:`That would mean everyone was busy all the time. Only ${k} of the ${n} are busy at once.`},{value:k*D,slip:'the total time was not shared',say:`That is the time of all of them added together. Share it equally among ${n}.`},{value:D/n,slip:'only one person at a time was counted',say:`${k} are busy at the same time. Count ${k} lots of ${D} minutes first.`}]});
  }},
 {id:'p6-consecutive-average-end',family:'average:F019',from:[80844],title:'Largest or smallest of consecutive numbers from the average',objective:'Use the fact that evenly spaced numbers are centred on their average to find the first or last number.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(3),s=v===2?1:2,big=m.r.int(0,1)===1,kind=v===0?'odd ':v===1?'even ':'';
   const {n,f}=m.until(()=>({n:v===2?m.r.pick([5,7,9]):m.r.int(4,9),f:v===0?2*m.r.int(0,12)+1:v===1?2*m.r.int(1,12):m.r.int(3,40)}),x=>{const e=big?x.f+(x.n-1)*s:x.f;return e>12&&e!==x.n*s&&e!==(x.n-1)*s;}),M=f+(n-1)*s/2;
   const half=(n-1)*s/2,ans=big?M+half:M-half,span=(n-1)*s;
   return m.ask({ask:`What is the ${big?'largest':'smallest'} of the ${n} numbers?`,answer:ans,context:[`The average of ${n} consecutive ${kind}numbers is ${M}.`],
    clue:'Numbers that go up by the same amount each time are centred on their average.',start:`The numbers go up by ${s} each time, and the average is in the middle of the list.`,
    steps:[[`From the first number to the last, there are ${n-1} gaps of ${s}.`,`${n-1} × ${s} = ${span}`],['The average is half-way, so the end is half of that away from the average.',`${span} ÷ 2 = ${half}`],[`${big?'Add to':'Take away from'} the average to reach the ${big?'largest':'smallest'} number.`,`${M} ${big?'+':'−'} ${half} = ${ans}`]],
    slips:[{value:big?M+span:M-span,slip:'the whole span was used',say:'The average is in the middle, so the end is only half of the span away.'},{value:big?M-half:M+half,slip:'the wrong end was found',say:`Check which end the question asks for: the ${big?'largest':'smallest'}.`},{value:M,slip:'the average was given',say:'The average is the middle number. The question asks for an end.'}]});
  }},
 {id:'p6-average-enough-information',family:'average:F006',from:[5206],title:'Is there enough information to find the average?',objective:'Decide which facts are needed to find the average of two groups put together.',skillIds:['P6.S.AVG.01','P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),[a,b]=m.until(()=>[m.r.int(4,12),m.r.int(3,9)],x=>x[0]!==x[1]),A=m.r.int(5,9)*10;
   if(v===0){
    const total=m.r.int(0,1)===1,right=total?`The total mark of the ${b} new pupils`:`The average mark of the ${b} new pupils`,wrong=[`The highest mark of the ${b} new pupils`,`The lowest mark of the ${a} first pupils`,`How many of the ${b} new pupils passed`,`The mark of one of the new pupils`];
    return m.choose({ask:`Which fact is enough to find the average mark of all ${a+b} pupils?`,answer:right,context:[`The average mark of ${a} pupils in a test is ${A}.`,`${b} more pupils sit the same test.`],
     clue:'The average of all the pupils needs the total mark of everyone and the number of pupils.',start:`You already know the total of the first ${a} pupils: ${a} × ${A}. What do you need for the other ${b} pupils?`,
     steps:[['The total mark of the first group is its average times its number.',`${a} × ${A} = ${a*A}`],[`To find the total of all ${a+b} pupils, you also need the total of the ${b} new pupils. It comes from their total, or from their average times ${b}.`]] as [string,string?][],
     slips:[{value:wrong[0],slip:'one mark was used',say:'One mark does not tell you the total of the whole group.'}]},wrong,4);
   }
   const yes=m.r.int(0,1)===1,thing=m.r.pick(['height','mass']),unit=thing==='height'?'cm':'kg',g=m.r.pick(['boys','girls']),h=thing==='height'?m.r.int(14,16)*10:m.r.int(3,5)*10;
   const fact=yes?(m.r.int(0,1)?`The average ${thing} of the ${b} new ${g} is ${h} ${unit}.`:`The total ${thing} of the ${b} new ${g} is ${b*h} ${unit}.`):m.r.pick([`The tallest of the new ${g} is ${h+12} ${unit}.`,`The new ${g} are not as ${thing==='height'?'tall':'heavy'} as the first group.`,`One of the new ${g} is ${h} ${unit}.`]).replace('tallest',thing==='height'?'tallest':'heaviest');
   return m.choose({ask:`Is this enough to find the average ${thing} of all ${a+b} children?`,answer:yes?'Yes':'No',context:[`The average ${thing} of ${a} children is ${A+(thing==='height'?60:-20)} ${unit}.`,`${b} new ${g} join the group.`,fact],
    clue:'You need the total of everyone and the number of children.',start:`The number of children is ${a+b}. Can you find the total of the ${b} new ${g} from the fact?`,
    steps:[['The total of the first group is known from its average and its number.'],[yes?`The fact gives the total of the new ${g}, so the total of all ${a+b} children can be found.`:`The fact does not give the total of the new ${g}, so the total of all ${a+b} children cannot be found.`],[yes?'The answer is yes.':'The answer is no.']] as [string,string?][]},[yes?'No':'Yes'],2);
  }},
 {id:'p6-average-linked-numbers',family:'average:F017',from:[65469],title:'Five numbers linked by clues, with a known average',objective:'Find the total from the average, then use the links between the numbers to find the one that is asked for.',skillIds:['P6.S.AVG.02','P5.S.WN.02'],
  make:m=>{
   const L=['A','B','C','D','E'];
   const d=m.until(()=>{
    const co=[1],off=[0],rel:string[]=[''];
    for(let i=1;i<5;i++){
     const type=m.r.pick(['more','times','less','more']),ref=type==='times'?m.r.pick([0,0,...co.map((_,j)=>off[j]===0?j:0)]):m.r.int(0,i-1),amt=type==='times'?m.r.int(2,3):m.r.int(2,9);
     if(type==='times'){co.push(co[ref]*amt);off.push(0);}else{co.push(co[ref]);off.push(off[ref]+(type==='more'?amt:-amt));}
     rel.push(type==='times'?`${amt} times ${L[ref]}`:`${amt} ${type} than ${L[ref]}`);
    }
    const a=m.r.int(3,14),vals=co.map((c,i)=>c*a+off[i]),T=sum(vals);
    return {co,off,rel,a,vals,T,ask:m.r.int(1,4)};
   },x=>x.T%5===0&&x.vals[x.ask]!==x.a&&x.vals[x.ask]>12&&x.vals.every(y=>y>0&&y<100)&&new Set(x.vals).size===5&&sum(x.co)>=5&&sum(x.co)<=11);
   const {co,off,rel,a,vals,T,ask}=d,M=T/5,units=sum(co),extra=sum(off);
   const tableRows=L.slice(1).map((l,i)=>[l,rel[i+1]]);
   const wk=co.map((c,i)=>`${L[i]} = ${c===1?'1 unit':`${c} units`}${off[i]>0?` + ${off[i]}`:off[i]<0?` − ${-off[i]}`:''}`).join(', ');
   return m.ask({ask:`What number does ${L[ask]} stand for?`,answer:vals[ask],context:[`A, B, C, D and E are five numbers. Their average is ${M}.`,'The table shows how B, C, D and E are linked to the others.'],
    picture:table('How the numbers are linked',['Number','Clue'],tableRows.map(r=>[r[0],r[1].replace(/^(\d+) (more|less) than/,'$1 $2 than')])),
    clue:'Let A be one unit and write every number using units. Use the average to find the total.',start:`The total of the five numbers is ${M} × 5.`,
    steps:[['Find the total of the five numbers.',`${M} × 5 = ${T}`],['Write each number using A as 1 unit.',wk],[`Count the units and the extra amount. There are ${units} units and ${extra<0?'take away '+(-extra):extra===0?'no extra':extra+' extra'}.`,`${units} units ${extra<0?'−':'+'} ${Math.abs(extra)} = ${T}`],[`Find what ${units} units are worth without the extra, then 1 unit.`,`${T-extra} ÷ ${units} = ${a}`],[`Use A = ${a} to find ${L[ask]}.`,`${L[ask]} = ${vals[ask]}`]].map(x=>x[1]?x:[x[0]]) as [string,string?][],
    slips:[{value:a,slip:'only A was found',say:`${a} is A. The question asks for ${L[ask]}.`},{value:M,slip:'the average was given',say:'The average is not one of the numbers. Use it to find the total first.'}]});
  }},
 {id:'p6-net-opposite-pair-averages',family:'average:F018',from:[85339],title:'Missing number on a cube net',objective:'Find which faces are opposite on a net, then use the equal averages of opposite pairs to find a missing number.',skillIds:['P6.S.AVG.01','P6.S.AVG.02'],
  make:m=>{
   const {vals,te,be,yi}=m.until(()=>{
    const S=m.r.int(14,36),p=[0,0,0].map(()=>m.r.int(2,Math.floor((S-1)/2)));
    return {vals:[p[0],p[1],S-p[0],S-p[1],p[2],S-p[2]],S,te:m.r.int(0,3),be:m.r.int(0,3),yi:m.r.int(0,5)};
   },x=>new Set(x.vals).size===6&&x.vals.every(y=>y>=2)),opp=[2,3,0,1,5,4][yi],S=vals[yi]+vals[opp];
   const pos:Pt[]=[[0,1],[1,1],[2,1],[3,1],[te,2],[be,0]],show=vals.map((x,i)=>i===yi?'y':String(x));
   const items:FigureItem[]=[...pos.map(([x,y])=>({k:'poly' as const,p:rect(x,y,1,1),fill:'a' as Fill})),...pos.map(([x,y],i)=>({k:'text' as const,at:[x+.5,y+.5] as Pt,t:show[i]}))];
   const done=[[0,2],[1,3],[4,5]].filter(([a,b])=>a!==yi&&b!==yi)[0],mean=S/2;
   return m.ask({ask:'What number does y stand for?',answer:vals[yi],context:['The net of a cube is shown. The numbers on opposite faces are added in pairs. Every pair has the same average.'],
    picture:figure(`The net of a cube. A row of four squares has ${show.slice(0,4).join(', ')} from left to right. A square marked ${show[4]} is above square number ${te+1} of the row. A square marked ${show[5]} is below square number ${be+1} of the row.`,items),
    clue:'Faces that are opposite each other on the net are not next to each other when the net is folded. Use a pair that is complete.',start:'In the row of four squares, the first and third squares are opposite, and the second and fourth are opposite. The two squares above and below the row are opposite each other.',
    steps:[[`Find a pair of opposite faces with both numbers known: ${vals[done[0]]} and ${vals[done[1]]}.`,`${vals[done[0]]} + ${vals[done[1]]} = ${S}`],[`Every pair has the same average, so every pair has the same sum, ${S}. The face opposite y has ${vals[opp]}.`,''],['Take it away from the pair sum.',`${S} − ${vals[opp]} = ${vals[yi]}`]].map(x=>x[1]?x:[x[0]]) as [string,string?][],
    slips:[{value:mean,slip:'the average of a pair was given',say:`${mean} is the average of each pair. y is one of the two numbers in a pair.`},{value:S,slip:'the pair sum was given',say:`${S} is what the two numbers in a pair add up to. y is only one of them.`},{value:vals[opp],slip:'the opposite number was given',say:'That number is opposite y. y and that number make the pair sum.'}]});
  }},
 {id:'p6-total-in-average-units',family:'average:F020',from:[86165],title:'An amount that is a multiple of an average',objective:'Treat the average as one unit, count the units in the whole total and share the total to find a part.',skillIds:['P6.S.AVG.02','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r),n=m.r.int(3,8),k=m.r.int(2,5),u=m.r.int(4,30),T=(n+k)*u,what=m.r.pick(['stickers','marbles','stamps']);
   const ask=['How many stickers do the children have altogether?','What is the average number of stickers each child has?',`How many stickers does ${A} have?`][v].replace(/stickers/g,what),ans=[n*u,u,k*u][v];
   return m.ask({ask,answer:ans,context:[`${A} has ${k} times as many ${what} as the average number each of ${n} children has.`,`${A} and the ${n} children have ${T} ${what} altogether.`],
    clue:'Let the average number each child has be 1 unit. Then everyone’s amounts can be counted in units.',start:`The ${n} children have ${n} units altogether, because the total is the average times ${n}.`,
    steps:[[`The ${n} children have ${n} units in all. ${A} has ${k} units.`,`${n} + ${k} = ${n+k} units`],[`Find 1 unit, which is the average.`,`${T} ÷ ${n+k} = ${u}`],...(v===0?[[`The ${n} children have ${n} units.`,`${n} × ${u} = ${n*u}`] as [string,string]]:v===2?[[`${A} has ${k} units.`,`${k} × ${u} = ${k*u}`] as [string,string]]:[])],
    slips:[{value:v===0?u:n*u,slip:'a different amount was found',say:`${v===0?'That is one unit, the average. The question asks for the total of all the children.':'That is the total of the children. Check what is asked.'}`},{value:v===2?n*u:k*u,slip:'the wrong amount was found',say:'Check whose amount the question asks for.'},{value:T/n,slip:'the total was shared among the children only',say:`${A}’s ${what} are included in the total. Count ${A} as ${k} units too.`}]});
  }},
 {id:'p6-subgroup-sizes-from-averages',family:'average:F021',from:[101575],title:'How many in each group from the averages',objective:'Use the overall average and the averages of two groups to find how many are in one of the groups.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),sc=m.r.pick([{g1:'boys',g2:'girls',who:'pupils',what:'score',unit:'marks',base:[40,45,50,55,60],gap:[5,10,15,20]},{g1:'men',g2:'women',who:'adults',what:'mass',unit:'kg',base:[50,55,60],gap:[10,15,20]}]),{g1,g2,what,unit}=sc;
   const d=m.until(()=>{const N=m.r.pick([30,36,40,45,48,50,60]),lo=m.r.pick(sc.base),hi=lo+m.r.pick(sc.gap),b=m.r.int(2,N-2);return {N,lo,hi,b,A:(b*hi+(N-b)*lo)/N};},x=>Number.isInteger(x.A)&&x.b!==x.N-x.b&&x.b!==x.hi-x.lo&&x.N-x.b!==x.hi-x.lo);
   const {N,lo,hi,b,A}=d,low=N-b,askLow=v===1,ans=askLow?low:b,hiName=g1,loName=g2;
   const unitStep=hi-A,unitLow=A-lo;
   return m.ask({ask:`How many ${askLow?loName:hiName} are in the group?`,answer:ans,context:[`A group of ${N} ${sc.who} has an average ${what} of ${A} ${unit}.`,`The average ${what} of the ${hiName} is ${hi} ${unit}.`,`The average ${what} of the ${loName} is ${lo} ${unit}.`],
    clue:'Pretend everyone has the lower average. Each person in the other group makes the total bigger by the difference between the two averages.',start:`If all ${N} had ${lo} ${unit}, the total would be ${N} × ${lo}.`,
    steps:[[`If all ${N} had ${lo} ${unit}, the total would be`,`${N} × ${lo} = ${N*lo}`],['The real total is the average times the number of people.',`${N} × ${A} = ${N*A}`],['The real total is bigger by',`${N*A} − ${N*lo} = ${N*A-N*lo}`],[`Each of the ${hiName} adds ${hi-lo} ${unit} more, so the number of ${hiName} is`,`${N*A-N*lo} ÷ ${hi-lo} = ${b}`],...(askLow?[[`The rest are ${loName}.`,`${N} − ${b} = ${low}`] as [string,string]]:[])],
    slips:[{value:askLow?b:low,slip:'the other group was given',say:'Check which group the question asks for.'},{value:N*A-N*lo,slip:'the extra total was not divided',say:`That is how much bigger the total is. Divide by ${hi-lo}, the extra for each of the ${hiName}.`},{value:unitStep+unitLow,slip:'a difference was given',say:'Use the extra total and the extra for each person to find how many people there are.'}]});
  }},
 {id:'p6-cumulative-graph-to-pie',family:'data-graphs:F029',from:[46601],title:'Money saved each month shown on a pie chart',objective:'Find how much was added each month from running totals, then find the angle for it on a pie chart.',skillIds:['P4.S.GRAPH.02','P4.S.GRAPH.03'],
  make:m=>{
   const v=m.variant(3),labels=['Jan','Feb','Mar','Apr'],u=m.r.pick([50,100,200]),inc=m.until(()=>{const a=[0,0,0].map(()=>m.r.int(1,6));return [...a,12-sum(a)];},x=>x[3]>=1&&x[3]<=6&&new Set(x).size>=3&&(v!==2||x.filter(y=>y===Math.max(...x)).length===1)),cum=inc.map((_,i)=>sum(inc.slice(0,i+1))*u);
   const [i,j]=m.r.shuffle([0,1,2,3]).slice(0,2).sort(),top=Math.max(...inc),mx=inc.indexOf(top);
   const ans=v===0?inc[i]*30:v===1?(inc[i]+inc[j])*30:top*30;
   return m.ask({ask:v===0?`What is the size of the angle of the sector for ${FULL[labels[i]]}?`:v===1?`What is the size of the angle of the sector for ${FULL[labels[i]]} and ${FULL[labels[j]]} together?`:'What is the size of the angle of the largest sector?',answer:ans,unit:'°',
    context:['Suresh put money into a money box from January to April. There was no money in the box at first.',`The graph shows the amount in the money box at the end of each month. He draws a pie chart to show how much he put in each month, as part of the total he saved.`],picture:bars(labels,cum,u,true),
    clue:'The amount put in during a month is the difference between two running totals. The angle is that part of 360°.',start:`The amount in the box at the end of April is the total put in: $${num(cum[3])}.`,
    steps:[['Find how much was put in each month from the differences.',inc.map((x,k)=>`${labels[k]} $${num(x*u)}`).join(', ')],['Find the angle for one $'+num(u)+'. The total is shared over 360°.',`360° ÷ ${12} = 30° for $${num(u)}`],...(v===0?[[`${FULL[labels[i]]} is ${inc[i]} lots of $${num(u)}.`,`${inc[i]} × 30° = ${ans}°`] as [string,string]]:v===1?[[`The two months are ${inc[i]+inc[j]} lots of $${num(u)}.`,`${inc[i]+inc[j]} × 30° = ${ans}°`] as [string,string]]:[[`The largest amount is ${top} lots of $${num(u)}, put in during ${FULL[labels[mx]]}.`,`${top} × 30° = ${ans}°`] as [string,string]])],
    slips:[{value:v===0?cum[i]/cum[3]*360:v===1?cum[i]/cum[3]*360:cum[mx]/cum[3]*360,slip:'the running total was used instead of the amount put in',say:'The graph shows the running total. Find how much was put in that month first.'}]});
  }},
 {id:'p6-unscaled-bars-gifts',family:'data-graphs:F028',from:[28234],title:'Whole-number gifts from bars with no scale',objective:'Use a known difference to find what one square stands for, then find the daily totals and share them into whole groups.',skillIds:['P4.S.GRAPH.02','P4.S.MD.03'],
  make:m=>{
   const days=['Monday','Tuesday','Wednesday','Thursday'],thing=m.r.pick(['muffins','buns','tarts']),q=m.r.pick([4,5,6,8,10,12]),g=m.r.pick([3,5,6,7]);
   const hh=m.until(()=>{const w=m.r.int(2,6),dd2=m.r.int(1,3);return [m.r.int(2,9),m.r.int(2,9),w,w+dd2];},x=>x[3]<=9&&x[3]>x[2]&&new Set(x).size>=3),diff=(hh[3]-hh[2])*q,sales=hh.map(x=>x*q),gifts=sales.map(s=>Math.floor(s/g)),ans=sum(gifts);
   return m.ask({ask:`What is the greatest number of free gifts the baker could have given on these four days?`,answer:ans,
    context:[`A baker sold ${thing} from Monday to Thursday. The bar graph shows how many were sold each day. The numbers are not shown on the side.`,`On Thursday, the baker sold ${diff} more ${thing} than on Wednesday.`,`A customer who buys ${g} or more ${thing} gets one free gift.`],picture:unscaled('Number of '+thing+' sold',days.map(d=>d.slice(0,3)),hh),
    clue:'The difference in the heights of two bars is worth the extra amount sold. This tells you what one square is worth.',start:`Thursday’s bar is ${hh[3]-hh[2]} ${hh[3]-hh[2]===1?'square':'squares'} higher than Wednesday’s.`,
    steps:[[`Find what one square is worth.`,`${diff} ÷ ${hh[3]-hh[2]} = ${q}`],['Find the number sold on each day.',sales.map((s,i)=>`${days[i].slice(0,3)} ${hh[i]} × ${q} = ${s}`).join(', ')],[`The most gifts are given when every customer buys exactly ${g}. Divide each day by ${g} and keep the whole number.`,sales.map((s,i)=>`${s} ÷ ${g} → ${gifts[i]}`).join(', ')],['Add the gifts.',`${gifts.join(' + ')} = ${ans}`]],
    slips:[{value:Math.floor(sum(sales)/g),slip:'the four days were added before dividing',say:`A customer buys on one day only. Divide each day by ${g}, keep the whole number, then add.`},{value:Math.round(sales.reduce((a,s)=>a+s/g,0)),slip:'the leftover parts were rounded up or not dropped',say:'Part of a gift is not a gift. Keep only the whole number for each day.'}]});
  }},
 {id:'p6-compare-two-pies',family:'data-graphs:F022',from:[3342],title:'Compare two pie charts of different totals',objective:'Use the totals as well as the percentages to compare the counts shown in two pie charts.',skillIds:['P6.S.PCT.01','P4.S.GRAPH.03'],
  make:m=>{
   const names=['kiwis','peaches','oranges'],k=m.r.pick([2,3]),kw=k===2?'twice':'3 times';
   const mk=()=>m.until(()=>{const a=m.r.int(3,12)*5,b=m.r.int(3,12)*5;return [a,b,100-a-b];},x=>x.every(y=>y>=15&&y<=60));
   const {A,B}=m.until(()=>({A:mk(),B:mk()}),x=>x.A.join()!==x.B.join());
   const cnt={A:A.map(x=>x*k),B:B};
   type S={t:string;ok:boolean;kind:string};
   const pool:S[]=[];
   for(let i=0;i<3;i++){
    pool.push({kind:'more',t:`Basket A has more ${names[i]} than Basket B.`,ok:cnt.A[i]>cnt.B[i]},{kind:'more',t:`Basket B has more ${names[i]} than Basket A.`,ok:cnt.B[i]>cnt.A[i]},{kind:'same',t:`Basket A and Basket B have the same number of ${names[i]}.`,ok:cnt.A[i]===cnt.B[i]});
    for(const r of [2,3,4])pool.push({kind:'times',t:`Basket A has ${r===2?'twice':r+' times'} as many ${names[i]} as Basket B.`,ok:cnt.A[i]===r*cnt.B[i]});
    for(const [nm,sh] of [['A',A],['B',B]] as [string,number[]][])for(const d of [0,-10,5,10,-5]){const s=sh[i]+d;if(s>=10&&s<=70)pool.push({kind:'part',t:`${fraction(s,100)} of the fruits in Basket ${nm} are ${names[i]}.`,ok:d===0});}
    for(let j=0;j<3;j++)if(i!==j)for(const [nm,sh] of [['A',A],['B',B]] as [string,number[]][]){const g=(x:number,y:number)=>{const r=(a:number,b:number):number=>b?r(b,a%b):a;return r(x,y);},tf=g(sh[i],sh[j]);pool.push({kind:'ratio',t:`The ratio of the number of ${names[i]} to the number of ${names[j]} in Basket ${nm} is ${sh[i]/tf} : ${sh[j]/tf}.`,ok:true},{kind:'ratio',t:`The ratio of the number of ${names[i]} to the number of ${names[j]} in Basket ${nm} is ${sh[j]/tf} : ${sh[i]/tf}.`,ok:sh[i]===sh[j]});}
   }
   const pick=m.until(()=>{const good=m.r.shuffle(pool.filter(x=>x.ok))[0],bad:S[]=[];for(const x of m.r.shuffle(pool.filter(y=>!y.ok)))if(bad.length<3&&!bad.some(b=>b.kind===x.kind&&bad.length<2&&x.kind!=='part')&&!bad.some(b=>b.t===x.t))bad.push(x);return good&&bad.length===3?{good,bad}:null;},x=>x!==null)!;
   const items=[...pieItems([-24,0],names.map(n=>n[0].toUpperCase()+n.slice(1)),A,A.map(x=>`${x}%`)),...pieItems([24,0],names.map(n=>n[0].toUpperCase()+n.slice(1)),B,B.map(x=>`${x}%`)),{k:'text' as const,at:[-24,-14.5] as Pt,t:'Basket A',big:true},{k:'text' as const,at:[24,-14.5] as Pt,t:'Basket B',big:true}];
   const word=(s:string)=>s;void word;
   return m.choose({ask:'Which statement is correct?',answer:pick.good.t,context:['The pie charts show the kinds of fruit in two baskets, A and B.',`The total number of fruits in Basket A is ${kw} the total number of fruits in Basket B.`],
    picture:figure(`Two pie charts. Basket A: ${names.map((n,i)=>`${n} ${A[i]}%`).join(', ')}. Basket B: ${names.map((n,i)=>`${n} ${B[i]}%`).join(', ')}.`,items),
    clue:'A percentage of a bigger basket is more fruit. Change the percentages into numbers of fruits using the same total for both baskets.',start:`Say Basket B has 100 fruits. Then Basket A has ${k*100} fruits.`,
    steps:[[`Say Basket B has 100 fruits. Basket A then has ${k*100} fruits.`],['Find the number of each fruit in each basket.',names.map((n,i)=>`${n}: A ${cnt.A[i]}, B ${cnt.B[i]}`).join('; ')],['Check each statement against these numbers. Only one is correct.',`${pick.good.t}`]] as [string,string?][]},pick.bad.map(x=>x.t),4);
  }},
 {id:'p6-stock-graph-free-bags',family:'data-graphs:F026',from:[5214],title:'Money collected when some items are free',objective:'Use the drop in stock each day, take away the free items and work out the money collected.',skillIds:['P4.S.GRAPH.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],item=m.r.pick(['bags','caps','mugs']),one=item.slice(0,-1),P=m.r.int(6,25);
   const d=m.until(()=>{
    const [a1,b1]=m.r.pick([[2,1],[3,1],[4,1],[1,1],[3,2]]),[a2,b2]=m.r.pick([[1,1],[2,2],[1,2],[2,1],[3,1]]);
    const dec=[0,0,0,0].map(()=>m.r.pick([0,10,10,20])),dS=m.r.pick([20,30,40,60]),dU=m.r.pick([10,20,30,40]),tail=m.r.int(0,3)*10;
    return {a1,b1,a2,b2,dec,dS,dU,tail};
   },x=>x.dS%(x.a1+x.b1)===0&&x.dU%(x.a2+x.b2)===0&&(x.dS*x.a1/(x.a1+x.b1))*1!==(x.dU*x.a2/(x.a2+x.b2))&&sum(x.dec)+x.dS+x.dU+x.tail<=140);
   const vals:number[]=[];let left=d.tail+d.dU+d.dS+d.dec.reduce((a,b)=>a+b,0);vals.push(left);
   [...d.dec,d.dS,d.dU].forEach(x=>{left-=x;vals.push(left);});
   const first=vals.slice(0,7);
   const sat=d.dS*d.a1/(d.a1+d.b1)*P,sun=d.dU*d.a2/(d.a2+d.b2)*P;
   const offer=(a:number,b:number)=>`for every ${a} ${a===1?one:item} a customer buys, ${b} more ${b===1?'is':'are'} given free`;
   const ans=v===0?sat:v===1?sun:(sat>sun?'Saturday':'Sunday');
   const ctx=[`Mr Tan sells ${item} at $${P} each. The graph shows how many ${item} were left at the end of each day.`,`On Saturday, ${offer(d.a1,d.b1)}.`,`On Sunday, ${offer(d.a2,d.b2)}.`];
   const stepFor=(day:string,dec:number,a:number,b:number,money:number):[string,string][]=>[[`Find how many ${item} left the shop on ${day}, from the graph.`,`${dec}`],[`In each group of ${a+b}, ${a} ${a===1?'is':'are'} paid for. Find the number paid for.`,`${dec} ÷ ${a+b} × ${a} = ${dec*a/(a+b)}`],['Multiply by the price.',`${dec*a/(a+b)} × ${P} = ${money}`]];
   const picture=bars(days,first,10,true);
   const slips=[{value:d.dS*P,slip:'free items were charged for',say:`The ${item} given free are not paid for. Take them out before you multiply by $${P}.`}];
   if(v===2)return m.choose({ask:'On which day did Mr Tan collect more money?',answer:String(ans),context:ctx,picture,clue:'The drop in the number left includes the free items. Find the paid items on each day.',start:'Find the number left at the end of Friday, Saturday and Sunday from the graph.',
    steps:[...stepFor('Saturday',d.dS,d.a1,d.b1,sat),...stepFor('Sunday',d.dU,d.a2,d.b2,sun),[`Compare $${sat} and $${sun}.`,'']].map(x=>x[1]?x:[x[0]]) as [string,string?][]},['Saturday','Sunday'],2);
   return m.ask({ask:`How much money did Mr Tan collect on ${v===0?'Saturday':'Sunday'}?`,answer:ans,unit:'$',context:ctx,picture,clue:'The drop in the number left includes the free items. Find the paid items first.',start:`Read the number left at the end of ${v===0?'Friday and Saturday':'Saturday and Sunday'} from the graph.`,
    steps:v===0?stepFor('Saturday',d.dS,d.a1,d.b1,sat):stepFor('Sunday',d.dU,d.a2,d.b2,sun),slips:v===0?slips:[{value:d.dU*P,slip:'free items were charged for',say:`The ${item} given free are not paid for.`}]});
  }},
 {id:'p6-pie-count-remaining',family:'data-graphs:F021',from:[82265],title:'The last group on a pie chart, from the others',objective:'Turn shares of a pie chart into counts of the total and take them away to find the remaining group.',skillIds:['P6.S.PCT.01','P4.S.GRAPH.03'],
  make:m=>{
   const v=m.variant(2),names=m.r.shuffle(['Mangoes','Pineapples','Durians','Papayas','Guavas']).slice(0,4);
   const {sh,T}=m.until(()=>{const a=[0,0,0].map(()=>m.r.int(2,8)*5);return {sh:[...a,100-sum(a)],T:m.r.pick([200,400,600,800,1000,1200])};},x=>x.sh[3]>=10&&x.sh[3]<=40&&new Set(x.sh).size===4&&![360,100,...x.sh,...x.sh.map(y=>y*3.6)].includes(x.sh[3]*x.T/100)),cnt=sh.map(x=>x*T/100),ans=cnt[3];
   const shown=sh.map((x,i)=>i<2?(v===0?`${x}%`:`${x*3.6}°`):''),items=pieItems([0,0],names,sh,shown);
   const lab=(i:number)=>v===0?`${sh[i]}%`:`${sh[i]*3.6}°`;
   return m.ask({ask:`How many ${names[3].toLowerCase()} were sold?`,answer:ans,context:[`A stall sold ${T} fruits in one day. The pie chart shows how many of each fruit were sold.`,`The stall sold ${cnt[2]} ${names[2].toLowerCase()}.`],
    picture:figure(`A pie chart of fruits sold. ${names.map((n,i)=>shown[i]?`${n}: ${shown[i]}`:`${n}: not given`).join('. ')}.`,items),
    clue:'Find how many fruits each known part stands for, then take them away from the total.',start:v===0?`${names[0]} is ${lab(0)} of ${T}. Find that many fruits.`:`${names[0]} is ${lab(0)} out of 360°, so it is ${sh[0]*3.6}/360 of ${T}.`,
    steps:[[`Find the number of ${names[0].toLowerCase()}.`,v===0?`${sh[0]}% of ${T} = ${cnt[0]}`:`${sh[0]*3.6}/360 × ${T} = ${cnt[0]}`],[`Find the number of ${names[1].toLowerCase()}.`,v===0?`${sh[1]}% of ${T} = ${cnt[1]}`:`${sh[1]*3.6}/360 × ${T} = ${cnt[1]}`],['Take the three known counts away from the total.',`${T} − ${cnt[0]} − ${cnt[1]} − ${cnt[2]} = ${ans}`]],
    slips:[{value:cnt[0]+cnt[1],slip:'the two shown parts were added',say:'That is the two shown parts together. Take them, and the known count, away from the total.'},{value:T-cnt[0]-cnt[1],slip:'the known count was not taken away',say:`That includes the ${names[2].toLowerCase()}. Take away the ${cnt[2]} ${names[2].toLowerCase()} too.`}]});
  }},
 {id:'p6-unscaled-bars-must-be-true',family:'data-graphs:F023',from:[17086],title:'What must be true from bars with no scale',objective:'Use the heights of bars and a fraction of the total to decide which statement must be true.',skillIds:['P4.S.GRAPH.02','P5.S.FRAC.05'],
  make:m=>{
   const clubs=m.r.shuffle(['Choir','Scouts','Chess','Drama','Art','Netball']).slice(0,4),H=clubs[0],[X,Y,Z]=clubs.slice(1);
   const d=m.until(()=>{const sx=m.r.int(2,8),sy=m.r.int(2,8),sz=m.r.int(2,8),[a,b]=m.r.pick([[1,2],[2,5],[3,5],[3,4],[1,3],[2,3]]),p=sy+sz;if(p*b%a)return null;const sh=p*b/a-p-sx;return sh>=1&&sh<=10?{sx,sy,sz,a,b,sh}:null;},x=>x!==null)!;
   const {sx,sy,sz,a,b,sh}=d,sq:Record<string,number>={[X]:sx,[Y]:sy,[Z]:sz,[H]:sh};
   type S={t:string;ok:boolean;kind:string};const pool:S[]=[];
   for(const W of [X,Y,Z]){
    pool.push({kind:'more',t:`${H} has more pupils than ${W}.`,ok:sh>sq[W]},{kind:'fewer',t:`${H} has fewer pupils than ${W}.`,ok:sh<sq[W]},{kind:'same',t:`${H} has the same number of pupils as ${W}.`,ok:sh===sq[W]},{kind:'twice',t:`${H} has twice as many pupils as ${W}.`,ok:sh===2*sq[W]},{kind:'twice',t:`${W} has twice as many pupils as ${H}.`,ok:sq[W]===2*sh});
    for(const n of [12,15,18,20,24,30])pool.push({kind:'number',t:`There are ${n} pupils in ${W}.`,ok:false});
   }
   pool.push({kind:'more',t:`${Y} has more pupils than ${Z}.`,ok:sy>sz},{kind:'fewer',t:`${Y} has fewer pupils than ${Z}.`,ok:sy<sz},{kind:'number',t:`${H} has 10 more pupils than ${X}.`,ok:false});
   const pk=m.until(()=>{const g=m.r.shuffle(pool.filter(x=>x.ok))[0],bad:S[]=[];for(const x of m.r.shuffle(pool.filter(y=>!y.ok)))if(bad.length<3&&!bad.some(z=>z.kind===x.kind)&&!bad.some(z=>z.t===x.t))bad.push(x);return g&&bad.length===3&&bad.some(z=>z.kind==='number')?{g,bad}:null;},x=>x!==null)!;
   const total=(sy+sz)*b/a;
   return m.choose({ask:'Which statement must be true?',answer:pk.g.t,context:[`The bar graph shows the number of pupils in three clubs. The numbers are not shown on the side. The bar for ${H} has not been drawn.`,`${fraction(a,b)} of the pupils in the four clubs are in ${Y} and ${Z}.`],picture:unscaled('Pupils in three clubs',[X,Y,Z],[sx,sy,sz]),
    clue:'The fraction tells you how many squares all four clubs make. Then the missing bar is what is left over.',start:`${Y} and ${Z} together are ${sy+sz} squares, and that is ${fraction(a,b)} of all the pupils.`,
    steps:[[`${Y} and ${Z} together are ${sy+sz} squares. This is ${fraction(a,b)} of all four clubs.`],[`All four clubs make ${total} squares.`,`${sy+sz} ÷ ${a} × ${b} = ${total}`],[`The bar for ${H} is what is left after the three drawn bars.`,`${total} − ${sx} − ${sy} − ${sz} = ${sh}`],['Check each statement against the squares. A statement that gives a number of pupils cannot be known, because the size of a square is not given.']] as [string,string?][]},pk.bad.map(x=>x.t),4);
  }},
];
export default define(6,PATTERNS);
