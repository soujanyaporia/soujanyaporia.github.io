import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,two,type Slip} from '../core/kit';

/** Primary 3: graphs, capacity, heights, queues, detours, units and a few number puzzles. */
const AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const list=(xs:string[])=>`${xs.slice(0,-1).join(', ')} and ${xs[xs.length-1]}`;
const ord=(n:number)=>`${n}${n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th'}`;
/** Heights for a bar graph, in whole steps of the scale, no more than seven steps. */
const bars=(m:Maker,n:number)=>m.r.shuffle([1,2,3,4,5,6,7]).slice(0,n);

const PATTERNS:Pattern[]=[
 {id:'p3-bar-graph-add-change',family:'data-graphs:F004',from:[62087,9390],title:'More or fewer than a bar',objective:'Read a bar on a graph, then add or take away a given number.',skillIds:['P3.S.GRAPH.01',AS],
  make:m=>{
   const v=m.variant(2),scale=m.r.pick([2,5,10]),kids=names(m,5),units=bars(m,5),values=units.map(u=>u*scale);
   const [thing,verb,did]=m.r.pick([['paper stars','make','made'],['stamps','collect','collected'],['beads','use','used']]),title=`The graph shows the ${thing} that five children ${did}.`;
   const picture={type:'bars' as const,labels:kids,values,scale};
   if(!v){
    const pairs:[number,number][]=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(values[j]>values[i])pairs.push([i,j]);
    const [i,j]=m.r.pick(pairs),d=values[j]-values[i];
    return m.choose({ask:`Who ${did} ${d} more ${thing} than ${kids[i]}?`,answer:kids[j],context:[title],picture,
     clue:'First read the bar of the child named. Then add.',start:`Read the number for ${kids[i]} from the graph.`,
     steps:[[`Read the bar for ${kids[i]}.`,`${values[i]}`],[`Add ${d}.`,`${values[i]} + ${d} = ${values[j]}`],[`Find the bar that shows ${values[j]}.`,kids[j]]]},m.r.shuffle(kids.filter((_,x)=>x!==j&&x!==i)));
   }
   const i=units.indexOf(Math.max(...units)),d=m.r.int(2,values[i]-2),want=values[i]-d,who=kids[i];
   return m.ask({ask:`How many ${thing} did ${who} ${verb} on Sunday?`,answer:want,context:[title.replace('.',' on Saturday.'),`On Sunday, ${who} ${did} ${d} fewer ${thing} than on Saturday.`],picture,
    clue:'Read the Saturday number from the graph. “Fewer” means take away.',start:`Read the bar for ${who}.`,
    steps:[[`Read the bar for ${who}.`,`${values[i]}`],[`Take away ${d}.`,`${values[i]} − ${d} = ${want}`]],
    slips:[s(values[i]+d,'the number was added','Fewer means a smaller number. Take away.'),s(values[i],'only the graph was read',`That is the Saturday number. Now take away ${d}.`)]});
  }},
 {id:'p3-capacity-nested',family:'measurement:F015',from:[22879,62095],title:'Small containers that fill bigger ones',objective:'Divide a large capacity twice to find the capacity of a small container.',skillIds:['P3.S.MEASURE.01',DIV],
  make:m=>{
   const v=m.variant(2),[big,mid,small]=m.r.pick([['jug','bottle','glass'],['pot','flask','cup'],['pail','jar','mug']]),
    [g,n,c]=m.until(()=>[m.r.pick([80,100,120,125,150,200,250]),m.r.int(2,5),m.r.int(2,6)],([g,n,c])=>n!==c&&g*n*c<=3000&&g*n*c>=600),mv=g*n,J=mv*c;
   const many=(x:string)=>x==='glass'?'glasses':x+'s';
   const context=[`A ${big} holds ${J} ml of water.`,`${c} full ${many(mid)} of water can fill the ${big} completely.`,`${n} full ${many(small)} of water can fill one ${mid} completely.`];
   const steps:[string,string][]=[[`Find the capacity of one ${mid}.`,`${J} ÷ ${c} = ${mv} ml`],[`Find the capacity of one ${small}.`,`${mv} ÷ ${n} = ${g} ml`]];
   const clue=`Work from the biggest container to the smallest. Find one ${mid} first.`,start=`Share ${J} ml equally among ${c} ${many(mid)}.`;
   if(v)return m.pair({ask:`(a) What is the capacity of one ${mid}, in ml? (b) What is the capacity of one ${small}, in ml?`,context,clue,start,steps},[mv,g],[`(a) One ${mid} (ml)`,`(b) One ${small} (ml)`]);
   return m.ask({ask:`What is the capacity of one ${small}?`,answer:g,unit:'ml',context,clue,start,steps,
    slips:[s(mv,'one step only',`That is one ${mid}. Now share it among the ${many(small)}.`),s(J/n,`the ${big} was shared once`,`The ${big} is filled by ${many(mid)}. Find one ${mid} first.`)]});
  }},
 {id:'p3-bar-graph-above',family:'data-graphs:F012',from:[42403,56314],title:'More than a number on a graph',objective:'Pick the bars that are more than a number, then count them or add them.',skillIds:['P3.S.GRAPH.01',AS],
  make:m=>{
   const v=m.variant(2),scale=m.r.pick([2,5,10]);
   if(!v){
    const kids=names(m,5),units=bars(m,5),values=units.map(u=>u*scale),T=m.r.int(2,5)*scale,over=values.filter(x=>x>T),thing=m.r.pick(['stickers','shells','coupons']);
    return m.ask({ask:`How many children collected more than ${T} ${thing}?`,answer:over.length,context:[`The graph shows the ${thing} that five children collected.`],picture:{type:'bars',labels:kids,values,scale},
     clue:`“More than ${T}” does not include ${T}.`,start:`Find ${T} on the side of the graph. Look for bars that go higher.`,
     steps:[[`List the numbers more than ${T}.`,over.join(', ')],['Count the children.',`${over.length}`]],
     slips:[s(values.filter(x=>x>=T).length,`a bar of exactly ${T} was counted`,`${T} is not more than ${T}. Count only taller bars.`),s(5-over.length,'the other children were counted',`Count the bars that are higher than ${T}.`)]});
   }
   const labels=['1','2','3','4','5'],units=m.until(()=>Array.from({length:5},()=>m.r.int(1,7)),u=>Math.max(...u)>=5),values=units.map(u=>u*scale),t=m.r.int(2,3),over=values.slice(t),total=over.reduce((a,b)=>a+b,0);
   return m.ask({ask:`How many pupils read for more than ${t} hours?`,answer:total,context:['Some pupils were asked how many hours they read last week. In the graph, the numbers along the bottom are hours. The heights of the bars show the number of pupils.'],picture:{type:'bars',labels,values,scale},
    clue:`Use only the bars for more than ${t} hours. Then add the pupils.`,start:`Look at the bars for ${list(labels.slice(t))} hours.`,
    steps:[[`Read the bars for more than ${t} hours.`,over.join(', ')],['Add the pupils.',`${over.join(' + ')} = ${total}`]],
    slips:[s(total+values[t-1],`the ${t}-hour bar was added`,`More than ${t} hours does not include ${t} hours.`),s(over.length,'the bars were counted','Each bar stands for many pupils. Add the heights of the bars.')]});
  }},
 {id:'p3-free-items',family:'money:F023',from:[42406,88662],title:'Buy some, get one free',objective:'Work out how much to pay when some items are free.',skillIds:[MUL,DIV,'P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),b=m.r.int(2,4),p=m.r.int(2,6),item=m.r.pick(['muffin','notebook','yoghurt cup','juice box']),many=item==='juice box'?'juice boxes':item+'s',who=m.r.pick(NAMES);
   const offer=`A shop sells ${many} at $${p} each. For every ${b} ${many} you pay for, you get 1 more free.`;
   if(!v){
    const n=m.until(()=>m.r.int(b+2,20),n=>n%(b+1)!==0),g=Math.floor(n/(b+1)),rest=n-g*(b+1),paid=g*b+Math.min(rest,b);
    return m.ask({ask:`What is the least amount ${who} must pay to get ${n} ${many}?`,answer:paid*p,unit:'$',context:[offer,`${who} needs ${n} ${many}.`],
     clue:`One group is ${b} paid and 1 free. That gives ${b+1} ${many}.`,start:`See how many groups of ${b+1} are in ${n}.`,
     steps:[['Find the full groups.',`${n} ÷ ${b+1} = ${g} remainder ${rest}`],['Find how many must be paid for.',`${g} × ${b} + ${rest} = ${paid}`],['Find the cost.',`${paid} × $${p} = $${paid*p}`]],
     slips:[s(n*p,'every item was paid for','Some are free. Take away the free ones before you pay.'),s(g*b*p,'the extra items were left out',`You still need ${rest} more. Pay for them too.`)]});
   }
   const n=m.until(()=>m.r.int(2*(b+1),24),n=>n%(b+1)!==b),free=Math.floor(n/(b+1)),paid=n-free;
   return m.ask({ask:`How much did ${who} pay?`,answer:paid*p,unit:'$',context:[offer,`${who} took home ${n} ${many} in all, with the free ones. ${who} used the offer as many times as possible.`],
    clue:`In every ${b+1} ${many}, 1 is free.`,start:`Find how many groups of ${b+1} are in ${n}.`,
    steps:[['Count the free items.',`${n} ÷ ${b+1} = ${free}${n%(b+1)?` remainder ${n%(b+1)}`:''}, so ${free} are free`],['Count the items paid for.',`${n} − ${free} = ${paid}`],['Find the cost.',`${paid} × $${p} = $${paid*p}`]],
    slips:[s(n*p,'every item was paid for','Some are free. Count them and take them away first.'),s((n-Math.floor(n/b))*p,'the free item was counted inside the paid group',`A group has ${b} paid and 1 free. That is ${b+1} items.`)]});
  }},
 {id:'p3-heights-diagram',family:'measurement:F021',from:[56313],title:'Find a height from a picture',objective:'Use a marked difference in a picture to find a height.',skillIds:['P3.S.MEASURE.02',AS],
  make:m=>{
   const v=m.variant(2),[A,B,C]=names(m,3),a=m.r.int(128,148),b=m.until(()=>m.r.int(120,150),b=>Math.abs(a-b)>=8),d=m.until(()=>m.r.int(8,24),d=>d!==Math.abs(a-b)),[up,c]=m.until(()=>{const up=b<a?m.r.pick([true,false]):true;return [up,up?b+d:b-d] as const;},([,c])=>Math.abs(c-a)>=3);
   const col=(x:number,h:number):FigureItem=>({k:'poly',p:rect(x,0,16,h),fill:'a'});
   const name=(x:number,t:string):FigureItem=>({k:'text',at:[x+8,0],t,dy:-16});
   const items:FigureItem[]=[col(0,a),col(52,b),col(104,c),name(0,A),name(52,B),name(104,C),
    {k:'side',a:[0,0],b:[0,a],t:`${a} cm`},{k:'side',a:[52,0],b:[52,b],t:`${b} cm`},
    {k:'line',p:[[68,b],[124,b]] as Pt[],dash:true},{k:'side',a:[124,Math.min(b,c)],b:[124,Math.max(b,c)],t:`${d} cm`,flip:true,bar:true}];
   const picture=figure(`${A} is ${a} cm tall. ${B} is ${b} cm tall. The top of ${C} is ${d} cm ${up?'above':'below'} the top of ${B}.`,items);
   const find:[string,string]=[`${C} is ${up?'taller':'shorter'} than ${B} by ${d} cm.`,`${b} ${up?'+':'−'} ${d} = ${c} cm`];
   const look:[string]=[`Look at the dashed line. The top of ${C} is ${up?'above':'below'} the top of ${B}.`];
   const clue=`The picture shows how ${C} compares with ${B}.`,start=`The dashed line is at the top of ${B}. Is ${C} above it or below it?`,context=['The picture shows the heights of three children.'];
   if(!v)return m.ask({ask:`How tall is ${C}?`,answer:c,unit:'cm',context,picture,clue,start,steps:[look,find],
    slips:[s(up?b-d:b+d,up?'the difference was taken away':'the difference was added',`Look at the picture. ${C} is ${up?'taller':'shorter'} than ${B}.`),s(up?a+d:a-d,`${A} was used`,`The mark compares ${C} with ${B}, not with ${A}.`)]});
   return m.ask({ask:'What is the total height of the three children?',answer:a+b+c,unit:'cm',context,picture,clue,start:`Find the height of ${C} first.`,steps:[look,find,['Add the three heights.',`${a} + ${b} + ${c} = ${a+b+c} cm`]],
    slips:[s(a+b+d,'the marked part was used as a height',`${d} cm is only the difference. Find how tall ${C} is.`),s(a+b,`${C} was left out`,'There are three children. Add all three heights.')]});
  }},
 {id:'p3-fraction-shares-difference',family:'fractions:F011',from:[56316],title:'Two shares that differ by a fraction',objective:'Take away a fraction to find the smaller share, then add the two shares.',skillIds:['P3.S.FRAC.05'],
  make:m=>{
   const v=m.variant(2),[A,B]=two(m.r),thing=m.r.pick(['jug of juice','cake','ribbon','pizza']),verb=thing==='ribbon'?'used':thing==='cake'||thing==='pizza'?'ate':'drank';
   const [d,e,n,f]=m.until(()=>{const d=m.r.pick([4,6,8,9,10,12]),e=m.r.pick([2,3,4,5,6,d].filter(e=>d%e===0));return [d,e,m.r.int(2,d-1),m.r.int(1,e-1||1)];},
    ([d,e,n,f])=>{const small=n-f*d/e;return small>0&&n+small<d&&fraction(n,d)===`${n}/${d}`&&fraction(f,e)===`${f}/${e}`;});
   const k=f*d/e,small=n-k,answer=fraction(v?n+small:small,d),context=[`${A} ${verb} ${n}/${d} of a ${thing}.`,`${B} ${verb} ${f}/${e} of the ${thing} less than ${A}.`];
   const first:[string,string]=[`Take away to find ${B}’s share.`,`${n}/${d} − ${k}/${d} = ${small}/${d}${fraction(small,d)===`${small}/${d}`?'':` = ${fraction(small,d)}`}`];
   const extra={requireSimplified:true};
   const same:[string,string]=d===e?['Both fractions have the same bottom number.',`${B} had ${f}/${d} less than ${A}.`]:[`Write ${f}/${e} with ${d} as the bottom number.`,`${f}/${e} = ${k}/${d}`];
   if(!v)return m.ask({ask:`What fraction of the ${thing} did ${B} ${verb==='ate'?'eat':verb==='used'?'use':'drink'}? Give your answer in the simplest form.`,answer,context,extra,clue:'“Less than” means take away. Make the bottom numbers the same first.',start:d===e?`Take ${f} parts from ${n} parts.`:`Write ${f}/${e} with ${d} as the bottom number.`,steps:[same,first],
    slips:[s(fraction(n+k,d),'the fractions were added',`${B} had less than ${A}. Take away.`),s(fraction(f,e),'the difference was given',`${f}/${e} is how much less. Take it away from ${A}’s share.`)]});
   return m.ask({ask:`What fraction of the ${thing} did they ${verb==='ate'?'eat':verb==='used'?'use':'drink'} altogether? Give your answer in the simplest form.`,answer,context,extra,clue:`Find ${B}’s share first. Then add the two shares.`,start:`Take ${f}/${e} away from ${n}/${d} to find ${B}’s share.`,
    steps:[same,first,['Add the two shares.',`${n}/${d} + ${small}/${d} = ${n+small}/${d}${answer===`${n+small}/${d}`?'':` = ${answer}`}`]],
    slips:[s(fraction(small,d),`only ${B}’s share was given`,`Now add ${A}’s share too.`),s(fraction(n*e+f*d,d*e),'the difference was added to the first share',`${f}/${e} is not ${B}’s share. It is how much less ${B} had.`)]});
  }},
 {id:'p3-balance-mass',family:'measurement:F025',from:[72826],title:'Find a mass on a balance',objective:'Use the weights on a level balance to find the mass of an item.',skillIds:['P3.S.MEASURE.02',AS,DIV],
  make:m=>{
   const v=m.variant(2),[item,items_]=m.r.pick([['pear','pears'],['apple','apples'],['orange','oranges'],['mango','mangoes']]),g=m.r.pick([120,130,140,160,170,180,210,230,240,260]);
   let weights:number[],n=1,extra=0;
   if(!v){extra=m.r.pick([20,50,100]);const total=g+extra,w=m.until(()=>m.r.pick([50,100,150,200]),w=>w<total&&w!==g&&total-w!==g);weights=[w,total-w];}
   else{n=m.r.int(2,3);const total=n*g,w=m.until(()=>m.r.pick([100,200,50]),w=>w!==g&&total-w!==g&&total>w);weights=[w,total-w];}
   const box=(x:number,t:string):FigureItem[]=>[{k:'poly',p:rect(x,2,34,22),fill:'b'},{k:'text',at:[x+17,13],t}];
   const fruit=(x:number):FigureItem[]=>[{k:'circle',c:[x+18,20],r:18,fill:'a'},{k:'text',at:[x+18,20],t:item}];
   const onLeft=v?Array.from({length:n},(_,i)=>fruit(i*38)).flat():[...fruit(0),...box(40,`${extra} g`)];
   const L=v?n*38:76,R=L+40;
   const items:FigureItem[]=[...onLeft,...box(R,`${weights[0]} g`),...box(R+38,`${weights[1]} g`),
    {k:'line',p:[[-4,0],[L,0]]},{k:'line',p:[[R-4,0],[R+76,0]]},{k:'line',p:[[L/2,0],[L/2,-10],[R+36,-10],[R+36,0]]},
    {k:'poly',p:[[(L/2+R+36)/2,-10],[(L/2+R+36)/2-12,-30],[(L/2+R+36)/2+12,-30]],fill:'c'}];
   const lhs=v?`${n} identical ${items_}`:`1 ${item} and a ${extra} g mass`,picture=figure(`A level balance. Left pan: ${lhs}. Right pan: a ${weights[0]} g mass and a ${weights[1]} g mass.`,items);
   const total=weights[0]+weights[1];
   return m.ask({ask:`What is the mass of ${v?`one ${item}`:`the ${item}`}?`,answer:g,unit:'g',context:[`The balance is level.${v?` The ${items_} have the same mass.`:''}`],picture,
    clue:'A level balance has the same mass on both sides.',start:`Add the masses on the right: ${weights[0]} g and ${weights[1]} g.`,
    steps:[['Find the mass on the right side.',`${weights[0]} + ${weights[1]} = ${total} g`],v?[`Share it among the ${n} ${items_}.`,`${total} ÷ ${n} = ${g} g`]:[`Take away the ${extra} g on the left.`,`${total} − ${extra} = ${g} g`]],
    slips:v?[s(total,'the whole side was given',`That is the mass of ${n} ${items_}. Share it equally.`)]:[s(total,'the mass on the left was not taken away',`The left side also has a ${extra} g mass. Take it away.`),s(total+extra,'the left mass was added',`Both sides are equal. Take the ${extra} g away.`)]});
  }},
 {id:'p3-queue-positions',family:'whole-numbers:F025',from:[84216,104165],title:'Places in a queue',objective:'Work out positions in a queue from the front and from the back.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   if(!v){const p=m.r.int(9,25),k=m.r.int(2,p-3);
    return m.ask({ask:`What is ${who}’s position from the front now? Write the number only.`,answer:p-k,context:[`${who} is ${ord(p)} from the front of a queue.`,`${k} children in front of ${who} leave the queue.`],clue:`Fewer children in front means ${who} moves forward.`,start:`Count the children in front of ${who} at first. It is ${p} − 1.`,
     steps:[[`Children in front at first:`,`${p} − 1 = ${p-1}`],['Children in front now:',`${p-1} − ${k} = ${p-1-k}`],[`${who} is next after them.`,`${p-1-k} + 1 = ${p-k}`]],
     slips:[s(p+k,'the children were added','Children in front have left. The position number gets smaller.'),s(p-1-k,'the children in front were counted',`That is how many are in front. ${who} comes next.`)]});}
   const f=m.r.int(3,15),b=m.r.int(3,15),total=f+b-1;
   return m.ask({ask:'How many children are in the queue altogether?',answer:total,context:[`${who} is ${ord(f)} from the front of a queue.`,`${who} is also ${ord(b)} from the back of the queue.`],clue:`${who} is counted both times.`,start:`Count the children in front of ${who} and behind ${who}.`,
    steps:[['Children in front:',`${f} − 1 = ${f-1}`],['Children behind:',`${b} − 1 = ${b-1}`],[`Add them and ${who}.`,`${f-1} + 1 + ${b-1} = ${total}`]],
    slips:[s(f+b,`${who} was counted twice`,`${who} is in both counts. Count ${who} only once.`),s(f+b-2,`${who} was left out`,`Add ${who} to the children in front and behind.`)]});
  }},
 {id:'p3-detour',family:'measurement:F027',from:[85804,88908],title:'How much further is the long way?',objective:'Add the two parts of a longer route and take away the short route.',skillIds:['P3.S.MEASURE.03',AS],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),[stop,end]=m.r.pick([['Library','School'],['Shop','Park'],['Bakery','Pool'],['Post office','Station']]);
   const [a,b,c]=m.until(()=>v?[m.r.int(220,320)*5,m.r.int(220,320)*5,m.r.int(200,300)*5]:[m.r.int(60,190)*5,m.r.int(60,190)*5,m.r.int(80,240)*5],([a,b,c])=>{const cos=(a*a+b*b-c*c)/(2*a*b),x=a+b-c;return x!==a&&x!==b&&x!==c&&cos<.75&&cos>-.6&&(v?x>1000&&x%1000!==0&&x<2000:x>=60&&x<1000);});
   const x=(a*a+c*c-b*b)/(2*c),P:Pt[]=[[0,0],[x,Math.sqrt(a*a-x*x)],[c,0]],extra=a+b-c;
   const picture=figure(`Three places joined by straight paths. Home to ${stop}: ${a} m. ${stop} to ${end}: ${b} m. Home straight to ${end}: ${c} m.`,[
    {k:'poly',p:P},...P.map(p=>({k:'dot' as const,at:p})),
    {k:'text',at:P[0],t:'Home',dy:-16},{k:'text',at:P[1],t:stop,dy:16},{k:'text',at:P[2],t:end,dy:-16},
    {k:'side',a:P[0],b:P[1],t:`${a} m`},{k:'side',a:P[1],b:P[2],t:`${b} m`},{k:'side',a:P[0],b:P[2],t:`${c} m`,flip:true}]);
   const context=[`${who} can walk from home straight to the ${end.toLowerCase()}. ${who} can also walk past the ${stop.toLowerCase()} first.`];
   const steps:[string,string][]=[['Find the length of the longer way.',`${a} + ${b} = ${a+b} m`],['Take away the straight way.',`${a+b} − ${c} = ${extra} m`]];
   const clue='Find the whole length of the longer way. Then compare it with the straight way.',start=`Add ${a} m and ${b} m.`;
   const ask=`How much further does ${who} walk by going past the ${stop.toLowerCase()} first?`;
   if(v)return m.pair({ask:`${ask} Give your answer in km and m.`,context,picture,clue,start,steps:[...steps,['1000 m is 1 km.',`${extra} m = 1 km ${extra-1000} m`]]},[1,extra-1000],['km','m']);
   return m.ask({ask,answer:extra,unit:'m',context,picture,clue,start,steps,slips:[s(a+b,'the whole longer way was given','The question asks how much further. Take away the straight way.'),s(a+b+c,'all three paths were added','Compare the two ways. Take the straight way from the longer way.')]});
  }},
 {id:'p3-multiple-difference',family:'four-operations:F042',from:[85809],title:'How many more, after times as many',objective:'Multiply to find the bigger amount, then take away to compare.',skillIds:[MUL,AS],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),base=m.r.int(24,240),k=m.r.int(3,8),big=base*k,diff=big-base,thing=m.r.pick(['stickers','marbles','stamps','beads']);
   const ctx=v===2?[`A farm has ${base} ducks. It has ${k} times as many hens as ducks.`]:[`${A} has ${base} ${thing}.`,`${B} has ${k} times as many ${thing} as ${A}.`];
   const ask=v===0?`How many more ${thing} does ${B} have than ${A}?`:v===1?`How many fewer ${thing} does ${A} have than ${B}?`:'How many more hens than ducks are there?';
   return m.ask({ask,answer:diff,context:ctx,clue:`Draw 1 unit for the smaller amount and ${k} units for the bigger amount.`,start:`The difference is ${k} − 1 units. One unit is ${base}.`,
    steps:[['Find the difference in units.',`${k} − 1 = ${k-1} units`],['Multiply by the size of one unit.',`${k-1} × ${base} = ${diff}`]],
    slips:[s(big,'the bigger amount was given','That is the bigger amount. Now take away the smaller amount.'),s(big+base,'the two amounts were added','The question asks for the difference, not the total.')]});
  }},
 {id:'p3-units-with-extras',family:'four-operations:F037',from:[97725,111187],title:'Share a total when some have extra',objective:'Take away the extra amounts from a total to find one equal part.',skillIds:[AS,DIV],
  make:m=>{
   const v=m.variant(2),[A,B,C]=names(m,3),base=m.r.int(90,260),thing=m.r.pick(['badges','tickets','stickers','cards']);
   const e=m.r.int(2,15)*5,f=m.until(()=>m.r.int(2,15)*5,f=>f!==e);
   const a=v?base-e:base+e,c=base+f,total=a+base+c;
   if(!v)return m.ask({ask:`How many ${thing} did ${C} sell?`,answer:c,context:[`${A}, ${B} and ${C} sold ${total} ${thing} altogether.`,`${A} sold ${e} more ${thing} than ${B}.`,`${C} sold ${f} more ${thing} than ${B}.`],
    clue:`Give each child the same number as ${B}. Take away the extras first.`,start:`Take ${e} and ${f} away from ${total}.`,
    steps:[['Take away the extras.',`${total} − ${e} − ${f} = ${3*base}`],[`This is 3 equal parts. Find ${B}’s share.`,`${3*base} ÷ 3 = ${base}`],[`Add ${C}’s extra.`,`${base} + ${f} = ${c}`]],
    slips:[s(base,`${B}’s number was given`,`That is ${B}’s number. ${C} sold ${f} more.`),s(a,`${A}’s number was given`,`That is ${A}’s number. The question asks about ${C}.`)]});
   return m.ask({ask:`How many ${thing} did ${A} sell?`,answer:a,context:[`${A}, ${B} and ${C} sold ${total} ${thing} altogether.`,`${A} sold ${e} fewer ${thing} than ${B}.`,`${C} sold ${f} more ${thing} than ${B}.`],
    clue:`Make all three the same as ${B}. Add what is missing and take away what is extra.`,start:`Add ${e} to ${total}, then take away ${f}.`,
    steps:[[`Make all three like ${B}.`,`${total} + ${e} − ${f} = ${3*base}`],[`Find ${B}’s share.`,`${3*base} ÷ 3 = ${base}`],[`Find ${A}’s share.`,`${base} − ${e} = ${a}`]],
    slips:[s(base,`${B}’s number was given`,`That is ${B}’s number. ${A} sold ${e} fewer.`),s(c,`${C}’s number was given`,`That is ${C}’s number. The question asks about ${A}.`)]});
  }},
 {id:'p3-units-shortfall',family:'algebra:F001',from:[104169,85999],title:'Units when one has fewer',objective:'Use equal parts to find an amount when one person has fewer.',skillIds:[AS,MUL,DIV],
  make:m=>{
   const v=m.variant(2),[A,B,C]=names(m,3),thing=m.r.pick(['stamps','shells','marbles','stickers']),u=m.r.int(30,150),d=m.r.int(3,25);
   if(!v){const small=u,big=u+d,total=small+big;
    return m.ask({ask:`How many ${thing} does ${B} have?`,answer:big,context:[`${A} has ${d} fewer ${thing} than ${B}.`,`Together, they have ${total} ${thing}.`],clue:`If ${A} had ${d} more, both would have the same number.`,start:`Add ${d} to ${total}. That makes two of ${B}’s amounts.`,
     steps:[[`Add the ${d} that ${A} is short of.`,`${total} + ${d} = ${2*big}`],['Share into 2 equal parts.',`${2*big} ÷ 2 = ${big}`]],
     slips:[s(small,`${A}’s number was found`,`That is the smaller amount. ${B} has more.`),s(total-d,'the difference was only taken away',`Make the two amounts equal. Then divide by 2.`)]});}
   const k=m.r.int(2,4),total=u+k*u+(u-d),n=k+2;
   return m.ask({ask:`How many ${thing} does ${A} have?`,answer:k*u,context:[`${A} has ${k} times as many ${thing} as ${B}.`,`${C} has ${d} fewer ${thing} than ${B}.`,`The three children have ${total} ${thing} altogether.`],
    clue:`Let ${B}’s amount be 1 unit. ${A} has ${k} units.`,start:`${C} is 1 unit less ${d}. Add ${d} to the total to get full units.`,
    steps:[['Add the shortfall.',`${total} + ${d} = ${n*u}`],['Find 1 unit.',`${n*u} ÷ ${n} = ${u}`],[`Find ${A}’s ${k} units.`,`${k} × ${u} = ${k*u}`]],
    slips:[s(u,'one unit was given',`That is ${B}’s amount. ${A} has ${k} units.`),s(u-d,`${C}’s number was found`,`The question asks about ${A}.`)]});
  }},
 {id:'p3-line-order',family:'other:F003',from:[106596,114093],title:'Who stands where in a line?',objective:'Use clues about front and behind to find the order of a line.',skillIds:['P1.S.WN.06'],
  make:m=>{
   const v=m.variant(2),line=names(m,4),[p,q,r]=v?line.slice(1):line.slice(0,3),end=v?line[0]:line[3];
   const clue1=m.r.pick([`${p} is in front of ${q}.`,`${q} is behind ${p}.`]),clue2=m.r.pick([`${q} is in front of ${r}.`,`${r} is behind ${q}.`]);
   const answer=v?r:line[2],wrong=line.filter(x=>x!==answer);
   return m.choose({ask:v?'Who is last in the line?':'Who is third from the front?',answer,context:[`${list([...line].sort())} stand in a line, one behind another.`,`${end} is ${v?'first':'last'} in the line.`,...m.r.shuffle([clue1,clue2])],
    clue:'Put the child you know in place first. Then order the other three.',start:`Write ${end} at the ${v?'front':'back'}. Then join the two other clues.`,
    steps:[['Join the two clues, from front to back.',`${p}, ${q}, ${r}`],[`Put ${end} at the ${v?'front':'back'}.`,line.join(', ')],[v?'The last child is':'The third child is',answer]]},wrong);
  }},
 {id:'p3-shade-more',family:'new:shade-more-parts',from:[7411],title:'Shade more to make a fraction',objective:'Find how many more equal parts to shade to show a fraction.',skillIds:['P3.S.FRAC.01'],
  make:m=>{
   const [cols,rows]=m.r.pick([[4,2],[5,2],[4,3],[6,2],[5,3],[4,4],[6,3]]),n=cols*rows;
   const [a,b]=m.until(()=>{const b=m.r.pick([2,3,4,5,6,8].filter(b=>n%b===0&&b<n));return [m.r.int(1,b-1),b];},([a,b])=>fraction(a,b)===`${a}/${b}`&&n/b*a>=3),want=n/b*a,done=m.r.int(1,want-1),cells=m.r.shuffle(Array.from({length:n},(_,i)=>i)).slice(0,done);
   const items:FigureItem[]=Array.from({length:n},(_,i)=>({k:'poly' as const,p:rect(i%cols,Math.floor(i/cols),1,1),fill:cells.includes(i)?'shade' as const:'paper' as const}));
   return m.ask({ask:`How many more squares must be shaded so that ${a}/${b} of the figure is shaded?`,answer:want-done,context:['The figure is made of equal squares.'],picture:figure(`A rectangle of ${n} equal squares. ${done} of them ${done===1?'is':'are'} shaded.`,items),
    clue:`Find how many squares make ${a}/${b} of the whole figure.`,start:`Count all the squares. Split them into ${b} equal groups.`,
    steps:[['Find the squares in one of the equal groups.',`${n} ÷ ${b} = ${n/b}`],[`Find ${a}/${b} of the squares.`,`${n/b} × ${a} = ${want}`],['Take away the squares already shaded.',`${want} − ${done} = ${want-done}`]],
    slips:[s(want,'the shaded squares were not taken away',`${done} ${done===1?'is':'are'} shaded already. Find how many more.`),s(n-done,'all the other squares were counted',`Shade only until ${a}/${b} of the figure is shaded.`)]});
  }},
 {id:'p3-sum-grid',family:'new:sum-grid',from:[10573],title:'Rows and columns with the same total',objective:'Use the same total for each row and column to fill the blanks.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),S=m.r.int(8,18)*50;
   const g=m.until(()=>{const a=m.r.int(40,S/2),b=m.r.int(40,S/2),d=m.r.int(40,S/2),e=m.r.int(40,S/2);return [a,b,S-a-b,d,e,S-d-e,S-a-d,S-b-e,S-(S-a-d)-(S-b-e)];},g=>g.every(x=>x>=20));
   // Variant 1 puts both blanks in Row 1, so the columns are needed. Otherwise each blank is alone in its row.
   const first=v?0:m.r.pick([0,1,2]),second=v?1:m.until(()=>m.r.int(3,8),j=>j%3!==first),blank=[first,second];
   const cell=(i:number)=>i===blank[0]?'(a)':i===blank[1]?'(b)':String(g[i]);
   const line=(i:number,col:boolean)=>[0,1,2].map(k=>col?i%3+3*k:3*Math.floor(i/3)+k).filter(j=>j!==i);
   const step=(i:number,label:string,col:boolean):[string,string]=>{const [p,q]=line(i,col).map(j=>g[j]);return [`Use the ${col?'column':'row'} with (${label}).`,`${S} − ${p} − ${q} = ${g[i]}`];};
   return m.pair({ask:'Find the missing numbers (a) and (b).',context:[`Each row and each column of the table adds up to ${S}.`],picture:table('Number square',['','Column 1','Column 2','Column 3'],[0,1,2].map(r=>[`Row ${r+1}`,cell(3*r),cell(3*r+1),cell(3*r+2)])),
    clue:'Find a row or column that has only one blank.',start:v?'Row 1 has two blanks. Use the columns.':'Use the row that has (a). Take the two known numbers from the total.',
    steps:[step(blank[0],'a',v===1),step(blank[1],'b',v===1)]},[g[blank[0]],g[blank[1]]],['(a)','(b)']);
  }},
 {id:'p3-order-capacities',family:'new:order-capacities',from:[12316],title:'Put capacities in order',objective:'Change litres to millilitres and put amounts in order.',skillIds:['P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2),L=m.r.int(1,3),x=m.r.int(2,9),y=m.until(()=>m.r.int(1,9),y=>y!==x);
   const vals=m.r.shuffle([L*1000+x*10,L*1000+x*100,y*100,L*1000+y*100+x*10]),ids=['A','B','C','D'];
   const show=(n:number)=>n>=1000?`${Math.floor(n/1000)} ℓ ${n%1000} ml`:`${n} ml`;
   const order=(f:(a:number,b:number)=>number)=>ids.map((id,i)=>[id,vals[i]] as const).sort((a,b)=>f(a[1],b[1])).map(p=>p[0]).join(', ');
   const up=order((a,b)=>a-b),down=order((a,b)=>b-a),answer=v?down:up;
   const swap=(t:string,i:number)=>{const p=t.split(', ');[p[i],p[i+1]]=[p[i+1],p[i]];return p.join(', ');};
   return m.choose({ask:`Which list shows the bottles in order, from the ${v?'largest':'smallest'} capacity to the ${v?'smallest':'largest'}?`,answer,context:['The table shows the capacities of four bottles.'],picture:table('Capacities',['Bottle','Capacity'],ids.map((id,i)=>[id,show(vals[i])])),
    clue:'Change every capacity to ml. Then compare.',start:'1 ℓ is 1000 ml. Write each capacity in ml.',
    steps:[['Write each capacity in ml.',ids.map((id,i)=>`${id} = ${vals[i]} ml`).join(', ')],[`Order from ${v?'largest':'smallest'}.`,answer]],slips:[s(v?up:down,'the order was reversed',`Start with the ${v?'largest':'smallest'} capacity.`)]},[v?up:down,swap(answer,1),swap(answer,2),swap(answer,0)]);
  }},
 {id:'p3-remainder-riddle',family:'new:remainder-riddle',from:[82933],title:'Guess the number from its remainders',objective:'Find a number that leaves given remainders when divided.',skillIds:['P3.S.MD.02'],
  make:m=>{
   const [p,q]=m.r.pick([[4,5],[3,5],[4,7],[5,6],[3,7],[6,7],[4,9],[5,8]]),lo=m.r.pick([20,30,40,50,60]),hi=lo+p*q>lo+20?lo+20:lo+p*q;
   const n=m.until(()=>m.r.int(lo+1,hi-1),n=>n%p!==0&&n%q!==0&&Array.from({length:hi-lo-1},(_,i)=>lo+1+i).filter(x=>x%p===n%p&&x%q===n%q).length===1),r=n%p,t=n%q;
   const fits=Array.from({length:hi-lo-1},(_,i)=>lo+1+i).filter(x=>x%p===r);
   return m.ask({ask:'What is the number?',answer:n,context:[`A number is more than ${lo} and less than ${hi}.`,`When it is divided by ${p}, the remainder is ${r}.`,`When it is divided by ${q}, the remainder is ${t}.`],
    clue:'List the numbers that fit one clue. Then test them with the other clue.',start:`List numbers between ${lo} and ${hi} that are ${r} more than a number in the ${p} times table.`,
    steps:[[`Numbers that leave remainder ${r} when divided by ${p}:`,fits.join(', ')],[`Divide each by ${q}. Find the one with remainder ${t}.`,`${n} ÷ ${q} = ${Math.floor(n/q)} remainder ${t}`],['The number is',`${n}`]],
    slips:fits.filter(x=>x!==n).slice(0,2).map(x=>s(x,'only the first clue was used',`${x} fits the first clue. Check it with the second clue too.`))});
  }},
];
export default define(3,PATTERNS);
