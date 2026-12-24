import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,num,type Slip} from '../core/kit';

/** Averages, tables and graphs: the question types found in later reading. */
/** A listed mistake; one that would not come out evenly gets a value no child would type, so it is dropped. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value:typeof value==='number'&&Math.abs(value*100-Math.round(value*100))>1e-6?-1:value,slip,say:reply});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const listed=(a:(string|number)[])=>`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;

/** Number every line, every second line and so on, so that the numbers never crowd. */
const labelEvery=(top:number)=>Math.max(1,Math.ceil(top/6));
/** A charge graph with numbered grid lines; the graph itself is the only line of three points. */
function chargeGraph(xTitle:string,xs:number[],yStep:number,pts:Pt[]){
 const top=Math.ceil(pts[pts.length-1][1]/yStep),stride=labelEvery(top),end=xs[xs.length-1],W=18,H=13,X=(x:number)=>x/end*W,Y=(v:number)=>v/(top*yStep)*H,items:FigureItem[]=[];
 for(let j=0;j<=top;j++){items.push({k:'line',p:[[0,Y(j*yStep)],[W,Y(j*yStep)]],thin:j>0});if(j%stride===0)items.push({k:'text',at:[-1.4,Y(j*yStep)],t:String(j*yStep)});}
 xs.forEach((x,i)=>{items.push({k:'line',p:[[X(x),0],[X(x),H]],thin:i>0});items.push({k:'text',at:[X(x),-1],t:String(x)});});
 items.push({k:'line',p:pts.map(([x,v])=>[X(x),Y(v)] as Pt)},...pts.map(([x,v])=>({k:'dot' as const,at:[X(x),Y(v)] as Pt})));
 items.push({k:'text',at:[0,H+1.2],t:'Charge ($)'},{k:'text',at:[W/2,-2.6],t:xTitle});
 return figure(`Line graph of charge in dollars against ${xTitle.toLowerCase()}. It is made of straight parts joining ${listed(pts.map(([x,v])=>`(${x}, ${v})`))}.`,items);
}

/** Four small bar graphs with evenly spaced lines, two in a row. A bar of height 1 reaches the first line. */
function fourGraphs(labels:string[],graphs:number[][]){
 const items:FigureItem[]=[],top=Math.max(...graphs.flat())+1,S=4,GAP=labels.length*S,U=1.6;
 graphs.forEach((h,g)=>{
  const ox=(g%2)*(GAP+5),oy=(1-Math.floor(g/2))*(top*U+5*U);
  for(let j=0;j<=top;j++)items.push({k:'line',p:[[ox,oy+j*U],[ox+GAP,oy+j*U]],thin:j>0});
  h.forEach((v,i)=>{items.push({k:'poly',p:rect(ox+i*S+S*0.2,oy,S*0.6,v*U),fill:'a'},{k:'text',at:[ox+i*S+S/2,oy-U],t:labels[i]});});
  items.push({k:'text',at:[ox+GAP/2,oy+top*U+1.4*U],t:`Graph ${g+1}`,big:true});
 });
 return figure(`Four bar graphs with evenly spaced lines. ${graphs.map((h,g)=>`Graph ${g+1}: ${h.map((v,i)=>`${labels[i]} is ${v} ${v===1?'space':'spaces'} high`).join(', ')}.`).join(' ')}`,items);
}

const coveredPick=(m:Maker,n:number)=>Array.from({length:n-2},()=>m.r.int(21,89));

const PATTERNS:Pattern[]=[
 {id:'p6-covered-digits-average',family:'read:p6-006',from:[103879,79196],title:'Covered digits found from an average',objective:'Turn the average into a total, take away the numbers you can see and work out the hidden digits.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(3,6);
   const {seen,p,q,A,B,M}=m.until(()=>{const seen=coveredPick(m,n),p=m.r.int(2,8),q=m.r.int(2,8),A=m.r.int(v===1?1:0,9),B=m.r.int(0,9);
     const first=v===1?10*A+p:10*p+A,second=10*q+B,M=(sum(seen)+first+second)/n;return {seen,p,q,A,B,M};},x=>Number.isInteger(x.M)&&(v===1||(x.A+x.B>=3&&x.A+x.B<=17)));
   const first=v===1?`A${p}`:`${p}A`,second=`${q}B`,total=M*n,known=sum(seen),rest=total-known,a=v===1?10*A+p:10*p+A,b=10*q+B;
   const context=[`The average of ${n} two-digit numbers is ${M}.`,`The numbers are ${listed([...seen,first,second])}.`,'A and B each stand for a digit that is covered by ink.'];
   const steps:[string,string][]=[['Find the total of all the numbers.',`${M} × ${n} = ${total}`],['Take away the numbers you can see.',`${total} − ${known} = ${rest}, the sum of ${first} and ${second}`]];
   const clue='Average × number of numbers gives the total.',start=`Find the total of the ${n} numbers, then take away the ones you can read.`;
   if(v===0)return m.ask({ask:'What is the value of A + B?',answer:A+B,context,clue,start,
    steps:[...steps,['Take away the tens that you can see.',`${rest} − ${10*p} − ${10*q} = ${A+B}`]],
    slips:[say(rest,'the sum of the two numbers was given',`${rest} is the two numbers together. Take away their tens to leave A + B.`),say(a+b-10*p,'the tens of only one number were taken away',`Both ${first} and ${second} have tens to take away.`)]});
   if(v===1){const R=rest-p-10*q;return m.pair({ask:'(a) What is the first covered number? (b) What is the second covered number?',context:[context[0],context[1],'A and B each stand for a digit that is covered by ink.'],clue,start,
     steps:[...steps,['Take away the digits you can see in the two numbers.',`${rest} − ${p} − ${10*q} = ${R}`],[`This is ${A} tens and ${B} ones.`,`A = ${A}, B = ${B}, so the numbers are ${a} and ${b}`]],
     slips:[say(JSON.stringify([String(10*B+p),String(10*q+A)]),'the two digits were swapped','A is in the tens place and B is in the ones place.')]},[a,b],['(a) First number','(b) Second number']);}
   const S=A+B,big=10*p+Math.min(9,S);
   return m.ask({ask:`What is the greatest number that ${first} could be?`,answer:big,context,clue,start,
    steps:[...steps,['Take away the tens to find A + B.',`${rest} − ${10*p} − ${10*q} = ${S}`],['Make A as large as a digit can be.',`A = ${Math.min(9,S)}, B = ${S-Math.min(9,S)}, so the number is ${big}`]],
    slips:[say(10*p+9,'9 was used without checking the total',`A + B must be ${S}. Check that B still works.`),say(10*p+Math.max(0,S-9),'the smallest value was found','To make this number as large as possible, make A large and B small.')]});
  }},
 {id:'p6-charge-graph-with-bend',family:'read:p6-030',from:[26000,23987],title:'Charges that change on a graph',objective:'Read a charge graph, find the rate after the bend and use it beyond the graph.',skillIds:['P4.S.GRAPH.02','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),water=m.r.int(0,1)===1;
   const a=water?m.r.pick([20,30,40]):m.r.pick([2,3,4]),end=water?80:10,r1=water?m.r.pick([2,3]):0,r=water?m.r.int(r1+2,r1+4):m.r.pick([2,3,4]),F=water?a*r1:m.r.pick([4,6,8,10]);
   const at=(x:number)=>x<=a?(water?r1*x:F):F+r*(x-a);
   const xs=Array.from({length:water?9:11},(_,i)=>i*(water?10:1)),yStep=water?20:2;
   const picture=chargeGraph(water?'Water used (m³)':'Mass of parcel (kg)',xs,yStep,[[0,water?0:F],[a,F],[end,at(end)]]);
   const unit=water?'m³':'kg',context=[water?'The graph shows the charges for water used by a home in one month.':'The graph shows what a company charges to send a parcel.',`The charge for each ${unit} after the first ${a} ${unit} stays the same, even beyond the graph.`];
   const clue='Look at how much the charge rises after the bend, and over how many units it rises.',start=`Read the charge at ${a} ${unit} and at ${end} ${unit}.`;
   const rateSteps:[string,string][]=[['Find the rise in charge after the bend.',`$${at(end)} − $${F} = $${at(end)-F}`],[`Divide by the number of ${unit} in that part.`,`$${at(end)-F} ÷ ${end-a} = $${r}`]];
   if(v===0)return m.ask({ask:`How much is charged for each ${unit} after the first ${a} ${unit}?`,answer:r,unit:'dollars',context,picture,clue,start,steps:rateSteps,
    slips:[say(at(end)/end,`the whole charge was shared over all the ${unit}`,`The first ${a} ${unit} are charged differently. Use only the part after the bend.`),say(at(end)-F,'the rise was not divided',`That is the charge for ${end-a} ${unit}. Find the charge for 1 ${unit}.`)]});
   // The mass or volume asked for must not be one of the numbers printed on the charge axis.
   const printed=(x:number)=>x===at(end)||x===F||(x%(labelEvery(Math.ceil(at(end)/yStep))*yStep)===0&&x<=Math.ceil(at(end)/yStep)*yStep);
   const X=m.until(()=>end+(water?10*m.r.int(2,7):m.r.int(2,16)),x=>v!==2||!printed(x)),cost=at(X);
   if(v===1)return m.ask({ask:water?`How much is charged for ${X} m³ of water?`:`How much does it cost to send a parcel of ${X} kg?`,answer:cost,unit:'dollars',context,picture,clue,start,
    steps:[...rateSteps,[`Add the charge for the ${X-a} ${unit} after the first ${a} ${unit}.`,`$${F} + ${X-a} × $${r} = $${cost}`]],
    slips:[say(r*X,'one rate was used for everything',`The first ${a} ${unit} cost $${F} altogether. Use the later rate only after that.`),say(F+r*X,`the first ${a} ${unit} were charged twice`,`Only ${X-a} ${unit} come after the first ${a} ${unit}.`)]});
   return m.ask({ask:water?`A home was charged $${cost} for one month. How many cubic metres of water did it use?`:`It cost $${cost} to send a parcel. What was its mass in kilograms?`,answer:X,unit,context,picture,clue,start,
    steps:[...rateSteps,['Find how much was paid after the bend.',`$${cost} − $${F} = $${cost-F}`],[`Find the number of ${unit} and add the first ${a}.`,`${cost-F} ÷ ${r} + ${a} = ${X}`]],
    slips:[say(X-a,`the first ${a} ${unit} were not added`,`Add the first ${a} ${unit} back.`),say(cost/r,'one rate was used for everything',`The first ${a} ${unit} cost $${F}, not $${r} each.`)]});
  }},
 {id:'p6-two-way-table-relation',family:'read:p6-031',from:[103560,12269],title:'Complete a two-way table using one link',objective:'Use the totals in the table and one fraction or percentage link to find the missing numbers.',skillIds:['P4.S.GRAPH.04','P6.S.PCT.01'],
  make:m=>{
   const v=m.variant(3),pct=m.r.int(0,1)===1,set=m.r.pick([
    {rows:['School A','School B'],cols:['Boys','Girls'],what:'pupils',intro:'The table shows some information about the pupils in two schools.'},
    {rows:['Hall A','Hall B'],cols:['Adults','Children'],what:'people',intro:'The table shows some information about the people in two halls.'},
    {rows:['Stall A','Stall B'],cols:['Curry puffs','Buns'],what:'snacks',intro:'The table shows some information about the snacks sold at two stalls.'}]);
   const [[A,B],[c1,c2]]=[set.rows,set.cols];
   const {n,d,u,b1,b2}=m.until(()=>{const [n,d]=m.r.pick([[1,2],[3,4],[2,5],[3,5],[4,5],[1,4],[7,10],[3,10]]),u=20*m.r.int(4,30)/20*d,b1=m.r.int(120,600),b2=m.r.int(120,600);return {n,d,u,b1,b2};},x=>x.u>=80&&x.u<=800&&Number.isInteger(x.u*x.n/x.d));
   const g1=u,g2=u*n/d,T=b1+b2+g1+g2,TA=b1+g1,first=b1+b2,second=g1+g2,link=pct?`${n*100/d}%`:fraction(n,d),one=c1.toLowerCase(),two=c2.toLowerCase();
   const ans=[g1,b1,b2][v];
   const noun=v===0?`${two} in ${A}`:`${one} in ${v===1?A:B}`;
   return m.ask({ask:`What is the number of ${noun}?`,answer:ans,unit:v===0?two:one,
    context:[set.intro,`The number of ${two} in ${B} is ${link} of the number of ${two} in ${A}.`],
    picture:table(`${A} and ${B}`,['Place',c1,c2,'Total'],[[A,'?','?',TA],[B,'?','?','?'],['Total',first,'?',T]]),
    clue:'Start with a row or column that has only one number missing.',start:`The column totals add up to ${num(T)}, so you can find the total number of ${two}.`,
    steps:[[`Find the total number of ${two}.`,`${num(T)} − ${num(first)} = ${num(second)}`],[`Let ${two} in ${A} be ${d} units. Then ${two} in ${B} are ${n} units.`,`${d+n} units = ${num(second)}, 1 unit = ${num(second/(d+n))}`],[`Find the ${two} in ${A}.`,`${d} × ${num(second/(d+n))} = ${num(g1)}`],...(v===0?[]:[[`Take them from the total of ${A}.`,`${num(TA)} − ${num(g1)} = ${num(b1)}`] as [string,string]]),...(v===2?[[`Take this from the total number of ${one}.`,`${num(first)} − ${num(b1)} = ${num(b2)}`] as [string,string]]:[])],
    slips:[say(v===0?g2:v===1?TA-g2:first-(TA-g2),`the two rows were mixed up`,`The link says the ${two} in ${B} are ${link} of those in ${A}, not the other way round.`),say(v===0?second:v===1?g1:g2,'a different box was given',`Check which box the question asks for: ${noun}.`)]});
  }},
 {id:'p6-graph-fits-clues',family:'read:p6-058',from:[32772,3910],title:'Choose the graph that fits the clues',objective:'Test each graph against every clue and keep the one that fits them all.',skillIds:['P3.S.GRAPH.01','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2);
   let labels:string[],context:string[],good:number[],bad:{h:number[];why:string}[],clues:string;
   if(v===0){
    const set=m.r.pick([{ks:['A','O','P','M'],names:['apples','oranges','pears','mangoes'],intro:'A shop sold four kinds of fruit. The bars show the number of each kind.'},{ks:['C','D','E','F'],names:['cakes','doughnuts','éclairs','flans'],intro:'A baker made four kinds of snack. The bars show the number of each kind.'}]);
    const [w,x,y,z]=set.names,a=m.r.int(2,3),k=m.r.pick([3,4]),least=m.r.int(1,a-1);
    labels=set.ks;good=[a,2*a,k*a,least];
    context=[set.intro,`The key is ${set.ks.map((l,i)=>`${l} for ${set.names[i]}`).join(', ')}.`,`The number of ${w} was half the number of ${x}.`,`The number of ${y} was ${k} times the number of ${w}.`,`There were fewer ${z} than any other kind.`];
    bad=[{h:[a+1,2*a,k*a,least],why:'half'},{h:[a,2*a,k*a-1,least],why:'times'},{h:[a,2*a,k*a,a+1],why:'least'}];
    clues=`Test the clue about half first.`;
   }else{
    const each=m.r.pick([10,20,30,50]),thing=m.r.pick(['pies','tickets','drinks','books']),days=m.r.pick([['Mon','Tue','Wed'],['Wed','Thu','Fri']]);
    const full:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'},[d1,d2,d3]=days.map(x=>full[x]);
    const fall=m.r.int(2,4),rise=m.r.int(1,fall-1>0?fall-1:1),low=m.r.int(2,3),a=low+fall;
    labels=days.map(x=>x.charAt(0));good=[a,low,low+rise];
    context=[`A shop sold ${thing} on ${d1}, ${d2} and ${d3}. The bars in each graph are in this order. In each graph, the space between two lines stands for ${each} ${thing}.`,`Sales fell by ${fall*each} ${thing} from ${d1} to ${d2}.`,`Sales rose by ${rise*each} ${thing} from ${d2} to ${d3}.`];
    bad=[{h:[a+1,low,low+rise],why:'fall'},{h:[a,low,low+rise+1],why:'rise'},{h:[a,low,Math.max(1,low-rise)],why:'way'}];
    clues='Turn each change into a number of spaces between the lines.';
   }
   const graphs=m.r.shuffle([good,...bad.map(b=>b.h)]),answer=`Graph ${graphs.indexOf(good)+1}`;
   const tag=(h:number[])=>`Graph ${graphs.indexOf(h)+1}`;
   const replies:Record<string,string>={half:`Check the half: compare the first two bars again.`,times:'Count the spaces up the third bar. Is it the right number of times the first?',least:'The last bar must be shorter than all the others.',fall:'Count the spaces it falls from the first day to the second.',rise:'Count the spaces it rises from the second day to the third.',way:'On the last day sales must go up, not down.'};
   return m.choose({ask:'Which graph shows this?',answer,context,picture:fourGraphs(labels,graphs),
    clue:'A graph must fit every clue. Cross out a graph as soon as one clue fails.',start:clues,
    steps:v===0?[[`Check each graph: the first bar is half of the second.`,`${good[0]} is half of ${good[1]}`],['Check the third bar and the shortest bar.',`${good[2]} = ${good[2]/good[0]} × ${good[0]}, and ${good[3]} is the smallest`],['Only one graph fits all the clues.',answer]]
     :[['Turn the fall into spaces.',`${(good[0]-good[1])} spaces down`],['Turn the rise into spaces.',`${good[2]-good[1]} ${good[2]-good[1]===1?'space':'spaces'} up`],['Only one graph fits both changes.',answer]],
    slips:bad.map(b=>say(tag(b.h),'one clue was not checked',replies[b.why])),extra:{choices:['Graph 1','Graph 2','Graph 3','Graph 4']}},graphs.map(tag));
  }},
 {id:'p6-choose-numbers-same-average',family:'read:p6-101',from:[6182],title:'Pick numbers with the same average as a list',objective:'Find the average of the whole list, then pick numbers that give the chosen group the same average.',skillIds:['P6.S.AVG.01','P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),size=v===0?3:4;
   const {nums,M,fixed,pair,rest}=m.until(()=>{const nums=m.r.shuffle(Array.from({length:60},(_,i)=>i+36)).slice(0,9),M=sum(nums)/9,fixed=nums.slice(0,size-2),rest=nums.slice(size-2),need=M*size-sum(fixed),pairs:[number,number][]=[];
     rest.forEach((a,i)=>rest.slice(i+1).forEach(b=>{if(a+b===need)pairs.push([a,b]);}));return {nums,M,fixed,pair:pairs.length===1?pairs[0]:undefined,rest};},x=>Number.isInteger(x.M)&&!!x.pair);
   const [a,b]=[...pair!].sort((x,y)=>x-y),name=m.r.pick(NAMES),show=(x:number,y:number)=>`${Math.min(x,y)} and ${Math.max(x,y)}`,need=M*size-sum(fixed);
   const others=m.r.shuffle(rest.flatMap((x,i)=>rest.slice(i+1).map(y=>[x,y] as [number,number]))).filter(([x,y])=>x+y!==need).sort((p,q)=>Math.abs(p[0]+p[1]-need)-Math.abs(q[0]+q[1]-need));
   const card=m.r.shuffle(nums);
   return m.choose({ask:`Which two other numbers must ${name} circle?`,answer:show(a,b),
    context:[`A card has these nine numbers: ${card.join(', ')}.`,`${name} has circled ${fixed.join(' and ')}.`,`${name} will circle two more. The average of the ${size} circled numbers must equal the average of all nine.`],
    clue:'Find the average of all the numbers. It tells you the total the circled numbers need.',start:'Add the nine numbers and divide by 9.',
    steps:[['Find the average of all nine numbers.',`${sum(nums)} ÷ 9 = ${M}`],[`Find the total that ${size} circled numbers need.`,`${M} × ${size} = ${M*size}`],['Take away the numbers already circled.',`${M*size} − ${fixed.join(' − ')} = ${need}`],['Find the pair on the card with this total.',`${a} + ${b} = ${need}, so circle ${show(a,b)}`]],
    slips:[say(show(...others[0]),'the total is close but not exact',`The two new numbers must add up to exactly ${need}.`)]},others.slice(0,3).map(([x,y])=>show(x,y)));
  }},
 {id:'p6-points-band-average',family:'read:p6-102',from:[81347],title:'Points from a table and an average target',objective:'Read points from a table of ranges, find the points still needed and read the lowest result that earns them.',skillIds:['P6.S.AVG.02','P4.S.GRAPH.01'],
  make:m=>{
   const set=[{title:'Standing broad jump',unit:'cm',head:'Distance',base:120+m.r.int(0,30),w:13,did:'jumped',ask:'shortest distance, in whole centimetres, that',verb:'must jump',words:'distance'},
    {title:'Sit-ups in one minute',unit:'sit-ups',head:'Number of sit-ups',base:15+m.r.int(0,6),w:6,did:'did',ask:'smallest number of sit-ups that',verb:'must do',words:'number'},
    {title:'Ball throw',unit:'m',head:'Distance',base:10+m.r.int(0,6),w:5,did:'threw',ask:'shortest distance, in whole metres, that',verb:'must throw',words:'distance'}][m.variant(3)];
   const {title,unit,head,base,w,did,verb}=set,low=(p:number)=>base+(p-1)*w;
   const {p1,p2,T,p3}=m.until(()=>{const p1=m.r.int(1,5),p2=m.r.int(1,5),T=m.r.int(2,4);return {p1,p2,T,p3:3*T-p1-p2};},x=>x.p3>=2&&x.p3<=5&&x.p1!==x.p2);
   const inside=(p:number)=>low(p)+m.r.int(1,p===5?w:w-2),r1=inside(p1),r2=inside(p2),names=m.r.shuffle(NAMES).slice(0,3),ans=low(p3),U=unit==='sit-ups'?'':` ${unit}`;
   const rows=[[5,`${low(5)} or more`],[4,`${low(4)} to ${low(5)-1}`],[3,`${low(3)} to ${low(4)-1}`],[2,`${low(2)} to ${low(3)-1}`],[1,`${low(1)} to ${low(2)-1}`]];
   return m.ask({ask:`What is the ${set.ask} ${names[2]} ${verb}?`,answer:ans,unit,
    context:[`${names[0]} ${did} ${r1}${U} and ${names[1]} ${did} ${r2}${U}.`,`The average number of points for ${names[0]}, ${names[1]} and ${names[2]} must be ${T}.`],
    picture:table(title,['Points',head+(unit==='sit-ups'?'':` (${unit})`)],rows),
    clue:'Work in points first. Turn the average into a total number of points.',start:`Read the points for ${r1} and ${r2} from the table.`,
    steps:[['Find the total points needed.',`${T} × 3 = ${3*T}`],['Read the points already earned and take them away.',`${3*T} − ${p1} − ${p2} = ${p3}`],[`Find the lowest result that earns ${p3} points.`,`${ans}${U}`]],
    slips:[say(p3,'the points were given',`${p3} is the number of points needed. Now use the table to find the ${set.words}.`),say(p3===5?low(4):low(p3+1)-1,p3===5?'the next band down was used':'the top of the band was given',p3===5?`Find the row for ${p3} points.`:'The question asks for the smallest result, so use the start of the range.')]});
  }},
 {id:'p6-member-against-own-average',family:'read:p6-103',from:[39887],title:'One amount compared with an average that includes it',objective:'Treat the average as one unit, remembering that the person is part of the average.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(3),fewer=m.r.int(0,1)===0,n=m.r.pick([3,3,4]),thing=m.r.pick(['sweets','stickers','marbles','cards']);
   const {known,k,u}=m.until(()=>{const known=Array.from({length:n-1},()=>m.r.int(6,45)),k=m.r.int(2,9),u=(sum(known)+(fewer?-k:k))/(n-1);return {known,k,u};},x=>Number.isInteger(x.u)&&x.u>x.k+1);
   const names=m.r.shuffle(NAMES).slice(0,n),who=names[n-1],own=fewer?u-k:u+k,total=u*n,word=fewer?'fewer':'more';
   const ans=v===0?total:v===1?own:u;
   return m.ask({ask:v===0?`How many ${thing} do the ${n} children have altogether?`:v===1?`How many ${thing} does ${who} have?`:`What is the average number of ${thing} that the ${n} children have?`,answer:ans,unit:thing,
    context:[...known.map((x,i)=>`${names[i]} has ${x} ${thing}.`),`${who} has ${k} ${word} ${thing} than the average number of ${thing} of all ${n} children.`],
    clue:'Let the average be 1 unit. All the children together are one unit for each child.',start:`${who} is 1 unit ${fewer?'take away':'and'} ${k}. All ${n} children are ${n} units.`,
    steps:[['Write the total using the average.',`${n} units = ${known.join(' + ')} + (1 unit ${fewer?'−':'+'} ${k})`],['Take 1 unit from both sides.',`${n-1} units = ${sum(known)} ${fewer?'−':'+'} ${k} = ${u*(n-1)}`],['Find 1 unit, the average.',`${u*(n-1)} ÷ ${n-1} = ${u}`],...(v===0?[['Find the total.',`${n} × ${u} = ${total}`] as [string,string]]:v===1?[[`Find ${who}’s number.`,`${u} ${fewer?'−':'+'} ${k} = ${own}`] as [string,string]]:[])],
    slips:[say(v===0?sum(known)+sum(known)/(n-1)+(fewer?-k:k):v===1?sum(known)/(n-1)+(fewer?-k:k):sum(known)/(n-1),'the average was taken without this child',`The average includes ${who} too.`),say(v===0?total-own:v===1?u:own,v===0?`${who}’s share was left out`:v===1?'the average was given':`one child’s number was given`,v===0?`Add ${who}’s ${thing} too.`:v===1?`${who} has ${k} ${word} than the average.`:'The average is the total shared equally among all the children.')]});
  }},
 {id:'p6-average-change-from-graph',family:'read:p6-104',from:[46738],title:'Average increase each month from a graph',objective:'Divide the change from the first to the last month by the number of steps between them.',skillIds:['P6.S.AVG.01','P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(3),points=m.r.pick([5,6]),steps=points-1,scale=m.r.pick([50,100,200]),thing=m.r.pick(['magazines','bicycles','tickets','kites']);
   const labels=['Jan','Feb','Mar','Apr','May','Jun'].slice(0,points),full=['January','February','March','April','May','June'];
   const {vals,up}=m.until(()=>{const first=m.r.int(2,5),up=m.r.int(2,8),mids=Array.from({length:points-2},()=>m.r.int(1,first+up));const vals=[first,...mids,first+up].map(x=>x*scale);return {vals,up};},
    x=>x.up*scale%steps===0&&x.vals.every((y,i)=>i===0||y!==x.vals[i-1])&&(x.vals[2]>x.vals[0]&&(x.vals[2]-x.vals[0])*100%x.vals[0]===0));
   const rise=up*scale,avg=rise/steps,context=[`The graph shows the number of ${thing} sold each month by a shop.`],picture=bars(labels,vals,scale,true),end=full[points-1];
   const clue='Count the steps from one month to the next, not the months.',start=`Read the sales for January and ${end}.`;
   const work:[string,string][]=[['Find the increase from the first month to the last.',`${num(vals[points-1])} − ${num(vals[0])} = ${num(rise)}`],[`There are ${steps} month-to-month steps from January to ${end}.`,`${num(rise)} ÷ ${steps} = ${num(avg)}`]];
   const slips=[say(rise,'the increase was not shared over the months',`That is the whole increase. Share it over the ${steps} steps.`),say(rise/points,'the increase was divided by the number of months',`From January to ${end} there are only ${steps} steps.`),say(sum(vals)/points,'the average sales were found','The question asks for the average increase, not the average number sold.')];
   if(v<2)return m.ask({ask:`What was the average increase in the number of ${thing} sold per month from January to ${end}?`,answer:avg,unit:thing,context,picture,clue,start,steps:work,slips});
   const gain=vals[2]-vals[0],pc=gain*100/vals[0];
   return m.pair({ask:`(a) What was the percentage increase in sales in March compared with January? (b) What was the average increase in sales per month from January to ${end}?`,context,picture,clue,start,
    steps:[['Compare March with January.',`${num(gain)} ÷ ${num(vals[0])} × 100% = ${pc}%`],...work],
    slips:[say(JSON.stringify([String(pc),String(rise/points)]),'the increase was divided by the number of months',`From January to ${end} there are only ${steps} steps.`)]},[pc,avg],['(a) Percentage increase (%)',`(b) Average increase (${thing})`]);
  }},
 {id:'p6-bar-recorded-too-high',family:'read:p6-105',from:[98814],title:'Find the bar drawn with a percentage error',objective:'Compare the recorded total with the true total to find the wrong bar and its true value.',skillIds:['P6.S.PCT.01','P3.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),p=m.r.pick([20,25,50]),labels=['Sleep','School','Study','Play','Other'],name=m.r.pick(NAMES);
   const {vals,w,t,extra}=m.until(()=>{const w=m.r.int(1,3),t=p===50?8*m.r.int(2,5):p===25?16*m.r.int(1,3):20*m.r.int(1,2);
     const vals=[4*m.r.int(12,16),4*m.r.int(6,10),4*m.r.int(3,6),4*m.r.int(3,7),0];vals[w]=t;vals[4]=168-sum(vals);const extra=t*p/100;vals[w]=t+extra;return {vals,w,t,extra};},x=>x.vals[4]>=8&&x.vals[4]<=60&&x.vals.filter(y=>y===x.t+x.extra).length===1);
   const rec=t+extra,context=[`${name} drew a bar graph of how all the hours of one week were spent.`,`One bar was drawn wrongly. It shows ${p}% more than the true number of hours for that activity. The other bars are correct.`];
   const picture=bars(labels,vals,4),clue='The hours in a week are fixed. Any extra in the graph comes from the wrong bar.',start='Work out how many hours there are in one week, then add up all the bars.';
   const work:[string,string][]=[['Find the true number of hours in a week.','7 × 24 = 168'],['Add the bars and find the extra hours.',`${vals.join(' + ')} = ${168+extra}, and ${168+extra} − 168 = ${extra}`],[`The extra is ${p}% of the true time for the wrong activity.`,`${extra} ÷ ${p} × 100 = ${t}`],['Find the bar with the true time and the extra.',`${t} + ${extra} = ${rec}, which is ${labels[w]}`]];
   if(v===0)return m.choose({ask:'Which activity has the wrong bar?',answer:labels[w],context,picture,clue,start,steps:work,slips:[say(labels[vals.indexOf(Math.max(...vals))],'the tallest bar was picked',`The wrong bar is not always the tallest. Work out which bar fits the extra hours.`)]},m.r.shuffle(labels.filter((_,i)=>i!==w)).slice(0,3));
   return m.ask({ask:'What is the true number of hours for the activity with the wrong bar?',answer:t,unit:'hours',context,picture,clue,start,steps:[...work,['The true number of hours is the value before the extra was added.',`${rec} − ${extra} = ${t}`]],
    slips:[say(rec,'the drawn height was given',`That bar is ${p}% too tall. Take the extra hours away.`),say(extra,'the extra hours were given',`${extra} hours is only the extra. It is ${p}% of the true time.`)]});
  }},
 {id:'p6-most-under-ranking',family:'read:p6-106',from:[34574],title:'The most a group can have under a ranking',objective:'Give the other groups the fewest they can have while keeping the order, so that one group is as large as possible.',skillIds:['P4.S.GRAPH.01','P6.S.ALG.01'],
  make:m=>{
   const set=m.r.pick([{what:'snack',names:['chips','crackers','biscuits','nuts','popcorn']},{what:'fruit',names:['mango','papaya','banana','grapes','pear']},{what:'sport',names:['football','swimming','badminton','netball','tennis']}]);
   const five=m.variant(2)===1,[top,bottom,target,other,fifth]=m.r.shuffle(set.names);
   const {N,K,J}=m.until(()=>({N:m.r.int(24,90),K:m.r.int(3,15),J:five?m.r.int(3,15):0}),x=>{const c=Math.floor((x.N-x.K-x.J-2)/2);return c>Math.max(x.K,x.J)+1&&(!five||x.K!==x.J);});
   const known=K+J,left=N-known-1,ans=Math.floor((left-1)/2);
   const rows:[string,string|number][]=[[top,'?'],[target,'?'],[other,K],...(five?[[fifth,J] as [string,number]]:[]),[bottom,'?']];
   return m.ask({ask:`What is the greatest number of children who could have chosen ${target}?`,answer:ans,unit:'children',
    context:[`${N} children each chose one favourite ${set.what}. Every ${set.what} in the table was chosen by at least one child.`,`More children chose ${top} than any other ${set.what}. Fewer children chose ${bottom} than any other ${set.what}.`],
    picture:table(`Favourite ${set.what}`,[set.what.charAt(0).toUpperCase()+set.what.slice(1),'Number of children'],rows),
    clue:'To make one group large, make the other unknown groups as small as the rules allow.',start:`Give ${bottom} the smallest number it can have. Then ${top} must still be more than ${target}.`,
    steps:[[`Let only 1 child choose ${bottom}. Take this and the known numbers from ${N}.`,`${N} − 1 − ${five?`${K} − ${J}`:K} = ${left}`],[`The numbers for ${top} and ${target} add up to ${left}, and ${top} must be the bigger one.`,`${left} ÷ 2 = ${Math.floor(left/2)}${left%2?` remainder 1`:''}`],[left%2?`Give ${target} the half without the remainder.`:`They cannot both have half, so take 1 from ${target} and give it to ${top}.`,`${left-ans} + ${ans} = ${left}, so the greatest number for ${target} is ${ans}`]],
    slips:[say(Math.ceil(left/2),'the most popular group was not kept bigger',`${top} must have more children than ${target}, not the same number.`),say(left-1,`${top} was not counted`,`${top} still needs children, and more than ${target}.`)]});
  }},
];
export default define(6,PATTERNS);
