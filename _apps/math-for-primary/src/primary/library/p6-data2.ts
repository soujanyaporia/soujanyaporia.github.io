import {define,type Pattern,type Maker} from './define';
import type {Question} from '../generate';
import {figure,table,polar,rect,type FigureItem,type Fill} from './figure';
import {NAMES,plain,num} from '../core/kit';

/** More graphs, tables and averages. */
const FULL:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
const DAYS=['Mon','Tue','Wed','Thu','Fri'];
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const listed=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
/** A pie chart drawn to scale. `shares` are percentages; `shown[i]` is written under the name. */
function pie(names:string[],shares:number[],shown:string[],title:string){
 const fills:Fill[]=['a','b','c','d','paper'],items:FigureItem[]=[];let at=90;
 shares.forEach((s,i)=>{const to=at-s*3.6,mid=(at+to)/2,p=polar([0,0],13.8,mid);items.push({k:'sector',c:[0,0],r:10,from:to,to:at,fill:fills[i]},{k:'text',at:p,t:names[i],dy:shown[i]?9:0},...(shown[i]?[{k:'text' as const,at:p,t:shown[i],dy:-10}]:[]));at=to;});
 return figure(`${title}: a pie chart. ${names.map((n,i)=>shown[i]?`${n}: ${shown[i]}`:`${n}: not given`).join('. ')}.`,items);
}
/** Four shares in steps of 5%, none too thin to label. */
function shares4(m:Maker):number[]{return m.until(():number[]|null=>{const a=[m.r.int(3,8)*5,m.r.int(3,8)*5,m.r.int(3,8)*5],d=100-sum(a);return d>=15&&d<=40&&new Set([...a,d]).size===4?[...a,d]:null;},x=>x!==null)!;}
/** Split a total into n whole parts that are all of similar size. */
function parts(m:Maker,total:number,n:number):number[]{
 const mean=total/n;return m.until(():number[]|null=>{const a=Array.from({length:n-1},()=>m.r.int(Math.ceil(mean*.5),Math.floor(mean*1.5))),last=total-sum(a);return last>=mean*.5&&last<=mean*1.5?[...a,last]:null;},x=>x!==null)!;
}
/** Bars with no numbers on the side: every square is worth the same. */
function squareBars(labels:string[],heights:number[]){
 const n=labels.length,top=Math.max(...heights),fills:Fill[]=['a','b','c','d'],items:FigureItem[]=[];
 for(let y=1;y<=top;y++)items.push({k:'line',p:[[-.4,y],[n*2-.4,y]],thin:true});
 labels.forEach((l,i)=>{items.push({k:'poly',p:rect(i*2,0,1.4,heights[i]),fill:fills[i%4]},{k:'text',at:[i*2+.7,-.8],t:l});});
 items.push({k:'line',p:[[-.4,0],[n*2-.4,0]]},{k:'line',p:[[-.4,0],[-.4,top+.5]]});
 return figure(`A bar graph with no numbers on the side. Each square up the side is worth the same amount. Heights in squares: ${labels.map((l,i)=>`${l} ${heights[i]}`).join(', ')}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p6-scale-from-difference',family:'data-graphs:F019',from:[11246,86395],title:'Find the scale from a known difference',objective:'Use a known difference between two groups to find what one share or one square of a graph is worth.',skillIds:['P4.S.GRAPH.03','P4.S.GRAPH.02'],
  make:m=>{
   if(m.variant(2)===0){
    const themes=[
     {intro:'The pie chart shows the books in a school library, by language.',names:['Malay','Tamil','Chinese','English'],diff:(a:string,b:string,d:number)=>`There are ${num(d)} more ${a} books than ${b} books.`,ask:(c:string)=>`How many ${c} books are there?`,unit:'books'},
     {intro:'The pie chart shows the fruit chosen by the pupils in a school.',names:['Apple','Mango','Orange','Pear'],diff:(a:string,b:string,d:number)=>`${num(d)} more pupils chose ${a} than ${b}.`,ask:(c:string)=>`How many pupils chose ${c}?`,unit:'pupils'},
     {intro:'The pie chart shows the members of four school clubs.',names:['Chess','Drama','Scouts','Tennis'],diff:(a:string,b:string,d:number)=>`${a} has ${num(d)} more members than ${b}.`,ask:(c:string)=>`How many members does ${c} have?`,unit:'members'}];
    const th=m.r.pick(themes);
    return m.until(():Question|null=>{
     const sh=shares4(m),T=m.r.int(2,10)*40,idx=m.r.shuffle([0,1,2,3]),[i,j,k]=idx;
     if(sh[i]<=sh[j]||sh.includes(T*sh[k]/100))return null;
     const d=T*(sh[i]-sh[j])/100,ans=T*sh[k]/100,names=m.r.shuffle(th.names),p=sh[i]-sh[j];
     return m.ask({ask:th.ask(names[k]),answer:ans,unit:th.unit,context:[th.intro,th.diff(names[i],names[j],d)],picture:pie(names,sh,sh.map(s=>`${s}%`),th.intro.replace(/^The pie chart shows /,'').replace(/\.$/,'')),
      clue:'The difference in the number of things matches the difference in their shares. Use it to find what 1% is worth.',start:`Find the difference between the shares of ${names[i]} and ${names[j]}.`,
      steps:[['Find the difference in the shares.',`${sh[i]}% − ${sh[j]}% = ${p}%`],['Find what 1% is worth.',`${num(d)} ÷ ${p} = ${plain(d/p)}`],[`Find the number for ${names[k]}.`,`${sh[k]} × ${plain(d/p)} = ${num(ans)}`]],
      slips:[{value:d,slip:'the difference was given',say:`That is the difference between ${names[i]} and ${names[j]}. Find what 1% is worth, then find ${names[k]}.`},{value:sh[k]*d/100,slip:'the difference was treated as the whole',say:`${num(d)} is not the whole. It matches ${p}% of the whole.`}]});
    },x=>x!==null)!;
   }
   return m.until(():Question|null=>{
    const labels=DAYS.slice(0,4),h=m.r.shuffle([2,3,4,5,6,7,8,9]).slice(0,4),k=m.r.pick([5,10,15,20,25,30,50]),thing=m.r.pick(['visitors','tickets','cookies','books']);
    const order=m.r.shuffle([0,1,2,3]),[a,b,c]=order;
    if(h[b]<=h[a])return null;
    const d=k*(h[b]-h[a]);
    return m.ask({ask:`How many ${thing} were there on ${FULL[labels[c]]}?`,answer:k*h[c],context:[`The bar graph shows the number of ${thing} on four days. There are no numbers on the side of the graph, but every square is worth the same amount.`,`On ${FULL[labels[b]]}, there were ${num(d)} more ${thing} than on ${FULL[labels[a]]}.`],picture:squareBars(labels,h),
     clue:'Count how many squares taller one bar is than the other. That many squares are worth the difference.',start:`Count the squares between the tops of the ${FULL[labels[b]]} and ${FULL[labels[a]]} bars.`,
     steps:[['Find the difference in squares.',`${h[b]} − ${h[a]} = ${h[b]-h[a]} squares`],['Find what one square is worth.',`${num(d)} ÷ ${h[b]-h[a]} = ${k}`],[`Find the number for ${FULL[labels[c]]}.`,`${h[c]} × ${k} = ${num(k*h[c])}`]],
     slips:[{value:d,slip:'the difference was given',say:`That is only the difference. Find what one square is worth first.`},{value:h[c],slip:'the squares were given',say:'Each square is worth more than 1. Multiply by what one square is worth.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-count-customers',family:'average:F001',from:[65477,94089],title:'Find how many from a total and an average',objective:'Add the amounts in a table, then use the average to find how many people shared them.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),sc=m.r.pick([
    {intro:'A book sale sold the books shown in the table.',head:'Kind of book',items:['Comics','Travel','Horror','Cooking'],thing:'books',who:'customer'},
    {intro:'A fruit stall sold the fruit shown in the table.',head:'Fruit',items:['Apples','Pears','Oranges','Mangoes'],thing:'pieces of fruit',who:'shopper'},
    {intro:'A school fair sold the tickets shown in the table.',head:'Kind of ticket',items:['Game','Food','Raffle','Show'],thing:'tickets',who:'pupil'}]);
   const k=m.r.int(3,7),N=m.r.int(8,24),total=k*N,cols=m.r.shuffle(sc.items).slice(0,3);
   if(v===0){
    const c=parts(m,total,3);
    return m.ask({ask:`How many ${sc.who}s were there?`,answer:N,unit:`${sc.who}s`,context:[sc.intro,`All the ${sc.thing} were sold. On average, each ${sc.who} bought ${k} ${sc.thing}.`],picture:table('Number sold',[sc.head,...cols],[['Number sold',...c]]),
     clue:'Total = average × number of people, so the number of people = total ÷ average.',start:`Add the three numbers in the table to find how many were sold.`,
     steps:[[`Find the total number of ${sc.thing}.`,`${c.join(' + ')} = ${total}`],[`Divide by what each ${sc.who} bought.`,`${total} ÷ ${k} = ${N}`]],
     slips:[{value:total,slip:'the total was given',say:`That is the total number of ${sc.thing}. Divide it by ${k}.`},{value:plain(total/3),slip:'the total was divided by the number of columns',say:`Divide by ${k}, the number each ${sc.who} bought.`}]});
   }
   const c=parts(m,total,6);
   return m.ask({ask:`How many ${sc.who}s were there altogether?`,answer:N,unit:`${sc.who}s`,context:[`${sc.intro.replace('shown in the table','shown in the table in the morning and in the afternoon')}`,`All the ${sc.thing} were sold. On average, each ${sc.who} bought ${k} ${sc.thing} in the whole day.`],picture:table('Number sold',[sc.head,...cols],[['Morning',...c.slice(0,3)],['Afternoon',...c.slice(3)]]),
    clue:'Add every number in the table first. Then divide the total by the average for one person.',start:'Add the three numbers in each row, then add the two rows.',
    steps:[['Find the total for the morning.',`${c.slice(0,3).join(' + ')} = ${sum(c.slice(0,3))}`],['Find the total for the afternoon.',`${c.slice(3).join(' + ')} = ${sum(c.slice(3))}`],['Add the two totals and divide by the average.',`(${sum(c.slice(0,3))} + ${sum(c.slice(3))}) ÷ ${k} = ${N}`]],
    slips:[{value:total,slip:'the total was given',say:`That is the total number of ${sc.thing}. Divide it by ${k}.`},{value:plain(sum(c.slice(0,3))/k),slip:'only the morning was counted',say:'Add the afternoon too.'}]});
  }},
 {id:'p6-average-whole-number-limits',family:'average:F010',from:[16797,42448],title:'Whole-number limits on a number from an average',objective:'Use an average and a whole-number rule to decide which values are possible.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   if(m.variant(2)===0){
    return m.until(():Question|null=>{
     const A=m.r.int(46,78),k=m.r.pick([2,3,4]),lo=Math.max(10,Math.ceil((3*A-99)/(1+k))),hi=Math.min(Math.floor(99/k),Math.floor((3*A-10)/(1+k)));
     if(lo<=10||lo>hi)return null;
     const r=3*A-99;
     return m.ask({ask:'What is the smallest possible value of X?',answer:lo,context:['X, Y and Z are three whole numbers. Each of them has two digits.',`The average of the three numbers is ${A}.`,`Y is ${k} times as large as X.`],
      clue:'Find the total of the three numbers. Z can be at most 99, so X and Y together must be large enough.',start:`Find the total of X, Y and Z, using the average ${A}.`,
      steps:[['Find the total of the three numbers.',`3 × ${A} = ${3*A}`],['Z is at most 99. Find the least that X and Y can total.',`${3*A} − 99 = ${r}`],[`X and Y together are ${1+k} units of X.`,`X ≥ ${r} ÷ ${1+k} = ${plain(r/(1+k))}`],['Choose the smallest whole number that fits.',`X = ${lo}`]],
      slips:[{value:Math.ceil(r/(1+k))-1,slip:'the value was rounded down',say:'X must be a whole number and X and Y together must reach the least total. Round up.'},{value:10,slip:'the smallest two-digit number was used',say:`With X = 10, Z would be more than 99. Check Z.`}]});
    },x=>x!==null)!;
   }
   const name=m.r.pick(NAMES);
   return m.until(():Question|null=>{
    const s=m.r.pick([2,3,4]),cap=m.r.pick([5,6]),n=m.r.int(1,cap-1),S=m.r.int(4,15)*s*5,H=m.r.int(5,30)*5*n+m.r.int(0,2)*5,P100=(S+H)*100/(s+n);
    if(!Number.isInteger(P100))return null;
    const P=P100/100,good:number[]=[];
    for(let t=1;t<cap;t++){const x=(s+t)*P100/100-S;if(Math.abs(x-Math.round(x))<1e-9&&x>0)good.push(t);}
    if(good.length!==1||good[0]!==n)return null;
    const rows=Array.from({length:cap-1},(_,i)=>i+1).filter(t=>t!==n).map(t=>`${t}: $${(((s+t)*P100-S*100)/100).toFixed(2)}`);
    return m.ask({ask:'How many pairs of shoes were bought?',answer:n,context:[`${name} bought ${s} identical pairs of socks and fewer than ${cap} identical pairs of shoes.`,`The socks cost $${S} altogether. The average price of all the pairs was $${P.toFixed(2)}.`,'The shoes cost a whole number of dollars altogether.'],
     clue:'Try each possible number of pairs of shoes. Total cost = average price × number of pairs.',start:'Try each possible number of pairs of shoes in turn, beginning with the smallest.',
     steps:[['For each number of pairs, find the cost of everything, then take away the socks.',`(${s} + pairs) × $${P.toFixed(2)} − $${S}`],[`With ${n} ${n===1?'pair':'pairs'} the shoes cost a whole number of dollars.`,`${s+n} × $${P.toFixed(2)} − $${S} = $${H}`],['The other numbers of pairs do not give a whole number of dollars.',rows.join(', ')]],
     slips:[{value:s,slip:'the number of pairs of socks was given',say:'The question asks about the shoes.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-ratio-split',family:'average:F007',from:[5207,103240],title:'Share what is left of a total in a ratio',objective:'Find a total from an average, take away what is known and share the rest in a ratio.',skillIds:['P6.S.AVG.02','P6.S.RATIO.03'],
  make:m=>{
   const [a,b,c]=m.r.shuffle(NAMES);
   if(m.variant(2)===0){
    return m.until(():Question|null=>{
     const u=m.r.int(5,30),k=m.r.pick([2,3,4,5]),e=m.r.int(10,60),T=e+(k+1)*u;
     if(T%3)return null;
     const A=T/3;
     return m.ask({ask:`How much did ${b} save?`,answer:k*u,unit:'dollars',context:[`${a}, ${b} and ${c} saved an average of $${A} each.`,`${a} saved $${e}.`,`${b} saved ${k} times as much as ${c}.`],
      clue:'Find the total saved. Take away what is known. The rest is shared in a ratio.',start:`Find the total saved by the three children.`,
      steps:[['Find the total saved.',`3 × $${A} = $${T}`],[`Take away ${a}’s savings to find ${b}’s and ${c}’s savings.`,`$${T} − $${e} = $${T-e}`],[`${c} is 1 unit and ${b} is ${k} units, so 1 unit is $${u}.`,`$${T-e} ÷ ${k+1} = $${u}`],[`Find ${b}’s savings.`,`${k} × $${u} = $${k*u}`]],
      slips:[{value:u,slip:`${c}’s savings were given`,say:`That is ${c}’s share. The question asks about ${b}.`},{value:T-e,slip:'the share of two children was given',say:`That is ${b} and ${c} together. Share it by the ratio ${k} : 1.`}]});
    },x=>x!==null)!;
   }
   return m.until(():Question|null=>{
    const [p,q]=m.r.pick([[2,3],[3,4],[2,5],[3,5],[4,5],[1,3]]),u=m.r.int(2,16)*2,A=(p+q)*u/2,th=m.r.pick([['parcel','parcels'],['bag of rice','bags of rice'],['pumpkin','pumpkins']]),thing=th[0],unit='kg';
    if(!Number.isInteger(A*2))return null;
    return m.ask({ask:`What is the mass of the lighter ${thing}?`,answer:p*u,unit,context:[`The average mass of two ${th[1]} is ${plain(A)} kg.`,`Their masses are in the ratio ${p} : ${q}.`],
     clue:'Two things with this average have a total of 2 × the average. Share the total using the ratio.',start:`Find the total mass of the two ${th[1]}.`,
     steps:[['Find the total mass.',`2 × ${plain(A)} = ${plain(2*A)}`],['Find the number of units.',`${p} + ${q} = ${p+q}`],['Find the mass of 1 unit.',`${plain(2*A)} ÷ ${p+q} = ${u}`],['Find the lighter mass.',`${p} × ${u} = ${p*u}`]],
     slips:[{value:q*u,slip:'the heavier mass was given',say:'That is the heavier one. The smaller number in the ratio is the lighter one.'},{value:plain(2*A),slip:'the total was given',say:'Share the total using the ratio.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-reverse-changes',family:'average:F016',from:[46121,82263],title:'Work back from the end to the start',objective:'Use the final relationship between amounts, undo the changes and use the total from an average.',skillIds:['P6.S.AVG.02','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),[a,b,c]=m.r.shuffle(NAMES);
   if(v<2){
    return m.until(():Question|null=>{
     const u=v?m.r.int(2,6)*3:m.r.int(4,15),bb=m.r.int(3,12),cc=m.r.int(2,9),T=5*u+cc-bb;
     if(bb>=2*u||2*u-bb<10)return null;
     const B=2*u-bb,end=7*u/3;
     return m.ask({ask:v?'What was the average amount of money each child had in the end?':`How much money did ${b} have at first?`,answer:v?end:B,unit:'dollars',
      context:[`${a}, ${b} and ${c} had $${T} altogether.`,`Later, ${a}’s money doubled. ${b} was given $${bb} more. ${c} spent $${cc}.`,`In the end, ${a} had twice as much as ${b}, and ${b} had twice as much as ${c}.`],
      clue:'Draw units for the end. Then undo each change to see what they had at first.',start:`In the end, ${c} had 1 unit, ${b} had 2 units and ${a} had 4 units.`,
      steps:[[`${c} spent $${cc}, so at first ${c} had 1 unit and $${cc} more.`],[`${b} was given $${bb}, so at first ${b} had 2 units less $${bb}. ${a}’s money doubled, so at first ${a} had 2 units.`],[`Add all three at first.`,`5 units + $${cc} − $${bb} = $${T}`],['Find the value of 1 unit.',`(${T} − ${cc} + ${bb}) ÷ 5 = ${u}`],v?['In the end the three had 7 units. Divide by 3.',`7 × ${u} ÷ 3 = ${plain(end)}`]:[`Find ${b}’s money at first.`,`2 × ${u} − ${bb} = ${B}`]].filter(Boolean) as [string,string?][],
      slips:v?[{value:7*u,slip:'the total at the end was given',say:'Divide the total at the end by 3.'}]:[{value:2*u,slip:`${b}’s money at the end was given`,say:`${b} was given $${bb} later, so take that away.`},{value:u,slip:'the value of 1 unit was given',say:`${b} had 2 units in the end. Undo the change.`}]});
    },x=>x!==null)!;
   }
   return m.until(():Question|null=>{
    const w=m.r.int(10,30)*2,x=m.r.int(5,15),y=m.r.int(5,15),S=5*w/2+x-y;
    if(S%3||y>=w)return null;
    return m.ask({ask:`How much money did ${a} have at first?`,answer:w+x,unit:'dollars',context:[`${a}, ${b} and ${c} had an average of $${S/3} each at first.`,`Then ${a} spent $${x}, ${b} was given $${y} and ${c}’s money doubled.`,'In the end, the three children had the same amount of money.'],
     clue:'Call the amount they all have in the end 1 unit. Undo each change to find what each had at first.',start:`At first, ${a} had 1 unit and $${x} more. ${c} had half of 1 unit.`,
     steps:[[`Find what each had at first.`,`${a}: 1 unit + $${x}. ${b}: 1 unit − $${y}. ${c}: 1/2 unit.`],['Find the total at first.',`3 × $${S/3} = $${S}`],['The three together are 2 1/2 units plus $'+x+' less $'+y+'.',`2 1/2 units = $${S} − $${x} + $${y} = $${S-x+y}`],['Find 1 unit.',`${S-x+y} ÷ 2.5 = ${w}`],[`Find ${a}’s money at first.`,`${w} + ${x} = ${w+x}`]],
     slips:[{value:w,slip:'the amount at the end was given',say:`That is what each had in the end. ${a} spent money, so ${a} had more at first.`},{value:w-x,slip:'the change was undone the wrong way',say:`${a} spent $${x}, so ${a} had more before, not less.`}]});
   },x=>x!==null)!;
  }},
 {id:'p6-table-bar-mismatch',family:'data-graphs:F014',from:[28198,42423],title:'Find the bar that does not match a table',objective:'Find a missing count from a total, then compare every count with the bars in a graph.',skillIds:['P4.S.GRAPH.02','P4.S.GRAPH.01'],
  make:m=>{
   return m.until(():Question|null=>{
    const names=m.r.shuffle(['Tennis','Chess','Drama','Scouts','Choir']).slice(0,4),s=m.r.pick([10,20,25]),c=m.r.shuffle([2,3,4,5,6,7,8]).slice(0,4).map(x=>x*s),T=sum(c);
    const hid=m.r.int(0,3),bad=m.r.int(0,3),shift=m.r.pick([-2,-1,1,2])*s,drawn=c.map((x,i)=>i===bad?x+shift:x);
    if(drawn[bad]<s||Math.max(...drawn)>10*s)return null;
    const known=names.map((n,i)=>i===hid?null:`${n} ${c[i]} children`).filter(Boolean);
    return m.choose({ask:'Which club’s bar is drawn wrongly?',answer:names[bad],context:[`The records show ${listed(known as string[])}.`,`The record for ${names[hid]} was lost, but there are ${T} children in the four clubs altogether.`,'A pupil drew this bar graph from the records. One bar is wrong.'],picture:bars(names,drawn,s),
     clue:'First find the lost number from the total. Then compare each count with its bar.',start:`Take the known numbers away from ${T} to find ${names[hid]}.`,
     steps:[[`Find the number for ${names[hid]}.`,`${T} − ${sum(c)-c[hid]} = ${c[hid]}`],['Compare each count with its bar.',names.map((n,i)=>`${n}: ${c[i]} and ${drawn[i]}`).join('; ')],['Only one does not match.',names[bad]]],
     slips:bad===hid?[]:[{value:names[hid],slip:'the lost record was thought to be wrong',say:`Work out ${names[hid]} from the total first. Then check it against its bar.`}]},names.filter((_,i)=>i!==bad));
   },x=>x!==null)!;
  }},
 {id:'p6-two-tanks-table',family:'data-graphs:F011',from:[26526,55880],title:'Find a time from water amounts in a table',objective:'Read a table of amounts at different times to find when two tanks match or when the rate of change alters.',skillIds:['P4.S.GRAPH.02','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),times=[0,2,4,6,8,10,12],head=['Time (min)',...times];
   if(v===0){
    return m.until(():Question|null=>{
     const j=m.r.int(1,4),ra=m.r.pick([5,10,15,20]),rb=m.r.pick([5,10,15,20]);
     if(ra===rb)return null;
     const V=m.r.int(1,6)*10+Math.max(ra,rb)*(6-j),A=times.map((_,i)=>V+ra*(j-i)),B=times.map((_,i)=>V+rb*(j-i));
     if(A.some(x=>x<0)||B.some(x=>x<0)||A[0]>400)return null;
     return m.ask({ask:'After how many minutes was there the same amount of water in both tanks?',answer:times[j],unit:'min',context:['Water is let out of Tank A and Tank B at the same time.','The table shows the amount of water left, in litres, every 2 minutes.'],picture:table('Water left in each tank (ℓ)',head,[['Tank A',...A],['Tank B',...B]]),
      clue:'Find the time when the two numbers in the same column are equal.',start:'Look at the two rows. At the start one tank has more. Look for the column where they are the same.',
      steps:[['Compare the two rows column by column.',`At ${times[j-1]} min: ${A[j-1]} and ${B[j-1]}`],['They are equal at one time.',`At ${times[j]} min: ${A[j]} and ${B[j]}`]],
      slips:[{value:A[j],slip:'the amount of water was given',say:'That is the amount of water. The question asks for the time.'},{value:times[j-1],slip:'the time before was read',say:`At ${times[j-1]} minutes the amounts are ${A[j-1]} and ${B[j-1]}. Go to the next column.`}]});
    },x=>x!==null)!;
   }
   return m.until(():Question|null=>{
    const c=m.r.int(2,4),r1=m.r.pick([6,8,10,12]),r2=m.r.pick([16,20,24,28,32]),V=r1*c+r2*(6-c)+m.r.int(0,3)*10,A=times.map((_,i)=>V-(i<=c?r1*i:r1*c+r2*(i-c)));
    if(A.some(x=>x<0))return null;
    const name=m.r.pick(['Tank','Pool','Drum']);
    const ctx=[`Water is let out of a ${name.toLowerCase()} through a tap. Part of the way through, the tap is opened wider.`,'The table shows the amount of water left, in litres, every 2 minutes.'],pic=table(`Water left in the ${name.toLowerCase()} (ℓ)`,head,[['Water left',...A]]);
    if(v===1)return m.ask({ask:'After how many minutes from the start was the tap opened wider?',answer:times[c],unit:'min',context:ctx,picture:pic,
     clue:'Look at how much the water drops in each 2 minutes. The drop gets bigger when the tap is opened wider.',start:'Find the drop in water from one column to the next.',
     steps:[['Find the drop in every 2 minutes.',A.slice(1).map((x,i)=>`${A[i]} − ${x} = ${A[i]-x}`).join(', ')],['The drop gets bigger at one time.',`${r1} → ${r2} at ${times[c]} min`]],
     slips:[{value:times[c+1],slip:'the time after the change was read',say:'The drop first gets bigger in the 2 minutes after the tap was opened wider. Read the time when it began.'},{value:r2,slip:'the drop was given',say:'The question asks for the time.'}]});
    return m.ask({ask:'How many litres of water flowed out in each minute after the tap was opened wider?',answer:r2/2,unit:'ℓ per minute',context:ctx,picture:pic,
     clue:'Find the drop in each 2 minutes. After the change, the drop is bigger and stays the same.',start:'Find the drop in water in the last 2 minutes.',
     steps:[['Find the drop in the last 2 minutes.',`${A[5]} − ${A[6]} = ${r2}`],['Divide by 2 to find the drop in 1 minute.',`${r2} ÷ 2 = ${r2/2}`]],
     slips:[{value:r2,slip:'the drop in 2 minutes was given',say:'The question asks about 1 minute. Divide by 2.'},{value:r1/2,slip:'the rate before the change was used',say:'Use the drops after the tap was opened wider.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-bars-match-shares',family:'data-graphs:F015',from:[4285,11385],title:'Match unnamed bars to percentages',objective:'Match the heights of bars to a list of percentages, then read the counts you need.',skillIds:['P4.S.GRAPH.03','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(2),sc=m.r.pick([{n:['Apple','Mango','Orange','Pear'],unit:'children',what:'fruit'},{n:['Soccer','Hockey','Golf','Tennis'],unit:'pupils',what:'sport'},{n:['Bus','Train','Car','Bicycle'],unit:'people',what:'way of travel'}]);
   return m.until(():Question|null=>{
    const sh=Array.from({length:4},()=>m.r.int(2,9)*5);
    if(sum(sh)!==100||new Set(sh).size!==4)return null;
    const u=m.r.pick([2,4,5,10]),T=20*u,cnt=sh.map(s=>s*T/100),order=m.r.shuffle([0,1,2,3]),barNames=['A','B','C','D'];
    const x=m.r.int(0,3),y=m.r.pick([0,1,2,3].filter(z=>z!==x)),ask=v?`How many more ${sc.unit} chose ${sc.n[x]} than ${sc.n[y]}?`:`How many ${sc.unit} chose ${sc.n[x]} or ${sc.n[y]} altogether?`;
    const ans=v?cnt[x]-cnt[y]:cnt[x]+cnt[y];
    if(ans<=0)return null;
    return m.ask({ask,answer:ans,unit:sc.unit,context:[`Everyone chose one ${sc.what}. Here are the percentages: ${sc.n.map((n,i)=>`${n} ${sh[i]}%`).join(', ')}.`,'The bar graph shows the numbers, but the bars have letters instead of names.'],picture:bars(barNames,order.map(i=>cnt[i]),u),
     clue:'The bigger the percentage, the taller the bar. Match the tallest bar to the biggest percentage, and so on.',start:'Put the percentages in order from biggest to smallest, and the bars in order from tallest to shortest.',
     steps:[['Match the bars to the percentages by size.',sc.n.map((n,i)=>`${n} ${sh[i]}% = bar ${barNames[order.indexOf(i)]} = ${cnt[i]}`).join('; ')],[v?'Take the two numbers away.':'Add the two numbers.',v?`${cnt[x]} − ${cnt[y]} = ${ans}`:`${cnt[x]} + ${cnt[y]} = ${ans}`]],
     slips:[{value:v?cnt[x]+cnt[y]:Math.abs(cnt[x]-cnt[y]),slip:'the wrong sign was used',say:v?'Take the smaller number away from the larger.':'Add the two numbers.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-net-score-savings',family:'data-graphs:F027',from:[43265,43277],title:'Net points or net savings from a table',objective:'Work out a gain minus a loss for each row or column of a table, then compare or add them.',skillIds:['P4.S.GRAPH.01','P3.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(4);
   if(v<3){
    const nm=m.r.shuffle(NAMES).slice(0,4),p=m.r.pick([3,4,5]),d=m.r.pick([1,2]);
    return m.until(():Question|null=>{
     const cor=nm.map(()=>m.r.int(15,30)),wr=nm.map(()=>m.r.int(2,12)),sc=cor.map((c,i)=>c*p-wr[i]*d),best=Math.max(...sc),low=Math.min(...sc);
     if(sc.filter(x=>x===best).length>1||sc.filter(x=>x===low).length>1)return null;
     const bi=sc.indexOf(best),mostRight=cor.indexOf(Math.max(...cor));
     if(v===0&&(bi===mostRight||cor.filter(x=>x===cor[mostRight]).length>1))return null;
     const context=[`A quiz gave ${p} points for each correct answer. ${d} point${d>1?'s were':' was'} taken off for each wrong answer.`],picture=table('Answers in the quiz',['Student','Correct','Wrong'],nm.map((n,i)=>[n,cor[i],wr[i]]));
     const steps:[string,string?][]=[['Find each score: points for correct answers, less points for wrong ones.',nm.map((n,i)=>`${n}: ${cor[i]} × ${p} − ${wr[i]} × ${d} = ${sc[i]}`).join('; ')]];
     if(v===0)return m.choose({ask:'Which student scored the most points?',answer:nm[bi],context,picture,clue:'Work out every student’s score first. The one with the most correct answers may not score the most.',start:`Find ${nm[0]}’s score: ${cor[0]} × ${p} − ${wr[0]} × ${d}.`,steps:[...steps,['Choose the highest score.',nm[bi]]],
      slips:[{value:nm[mostRight],slip:'the most correct answers were chosen',say:'Wrong answers lose points. Work out each score.'}]},nm.filter((_,i)=>i!==bi));
     if(v===1)return m.ask({ask:'What was the highest score?',answer:best,unit:'points',context,picture,clue:'Work out every student’s score first, then pick the highest.',start:`Find ${nm[0]}’s score: ${cor[0]} × ${p} − ${wr[0]} × ${d}.`,steps:[...steps,['The highest score is',`${best}`]],
      slips:[{value:Math.max(...cor)*p,slip:'wrong answers were ignored',say:'Take away the points lost for wrong answers.'}]});
     return m.ask({ask:'How many more points did the student with the highest score get than the student with the lowest score?',answer:best-low,unit:'points',context,picture,clue:'Work out every score, then take the lowest from the highest.',start:`Find ${nm[0]}’s score: ${cor[0]} × ${p} − ${wr[0]} × ${d}.`,steps:[...steps,['Take the lowest from the highest.',`${best} − ${low} = ${best-low}`]],
      slips:[{value:best,slip:'the highest score was given',say:'Take the lowest score away from it.'}]});
    },x=>x!==null)!;
   }
   const mo=['Jan','Feb','Mar','Apr','May'],name=m.r.pick(NAMES);
   return m.until(():Question|null=>{
    const sp=mo.map(()=>m.r.int(10,25)*10),gain=mo.map(()=>m.r.int(2,9)*10),inc=sp.map((x,i)=>x+gain[i]),from=m.r.int(0,1),to=m.r.int(from+2,4),ans=sum(gain.slice(from,to+1));
    const f={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May'} as Record<string,string>;
    return m.ask({ask:`How much did ${name} save altogether from ${f[mo[from]]} to ${f[mo[to]]}?`,answer:ans,unit:'dollars',context:[`${name} saves the money left each month after spending.`,'The table shows the money received and the money spent, in dollars.'],picture:table('Money in and out each month ($)',['',...mo],[['Received',...inc],['Spent',...sp]]),
     clue:'Savings in a month = money received − money spent. Find them month by month, then add.',start:`Find the savings in ${f[mo[from]]}: ${inc[from]} − ${sp[from]}.`,
     steps:[['Find the savings in each month.',mo.slice(from,to+1).map((x,i)=>`${x}: ${inc[from+i]} − ${sp[from+i]} = ${gain[from+i]}`).join(', ')],['Add them.',`${gain.slice(from,to+1).join(' + ')} = ${ans}`]],
     slips:[{value:sum(inc.slice(from,to+1)),slip:'only the money received was added',say:'Take away the money spent in each month first.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-graph-percent-change',family:'data-graphs:F010',from:[17064,38483],title:'Which years had a given percentage increase?',objective:'Compare each increase on a line graph with the amount it started from.',skillIds:['P5.S.PCT.03','P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(2),yrs=m.r.int(2012,2020),labels=Array.from({length:5},(_,i)=>String(yrs+i)),thing=m.r.pick(['members of a fitness club','visitors to a museum','pupils in a school choir','users of a library']);
   return m.until(():Question|null=>{
    const p=v===0?m.r.pick([25,50,100]):m.r.pick([30,40,60]),vals=[m.r.int(3,12)*50],j=m.r.int(0,3);
    for(let i=0;i<4;i++)vals.push(vals[i]+m.r.pick([-150,-100,-50,50,100,150,200]));
    if(v===0)vals[j+1]=vals[j]*(100+p)/100;
    if(vals.some(x=>x<100||x>1000||x%50))return null;
    const rise=(i:number)=>(vals[i+1]-vals[i])*100/vals[i],hits=[0,1,2,3].filter(i=>v===0?Math.abs(rise(i)-p)<1e-9:rise(i)>p);
    if(hits.length!==1||[0,1,2,3].some(i=>Math.abs(rise(i)-p)<1e-9&&v===1))return null;
    const pair=(i:number)=>`${labels[i]} and ${labels[i+1]}`,big=[0,1,2,3].reduce((b,i)=>vals[i+1]-vals[i]>vals[b+1]-vals[b]?i:b,0),ans=pair(hits[0]);
    return m.choose({ask:v===0?(p===100?'Between which two years did the number double?':`Between which two years did the number go up by exactly ${p}%?`):`Between which two years did the number go up by more than ${p}%?`,answer:ans,context:[`The line graph shows the number of ${thing} each year from ${labels[0]} to ${labels[4]}.`],picture:bars(labels,vals,100,true),
     clue:'A percentage increase compares the rise with the starting number: rise ÷ starting number × 100%.',start:`Find the rise from ${labels[0]} to ${labels[1]}, then compare it with ${vals[0]}.`,
     steps:[['Find each rise as a percentage of the starting number.',[0,1,2,3].map(i=>`${labels[i]}–${labels[i+1]}: ${vals[i+1]>=vals[i]?'':'−'}${Math.abs(vals[i+1]-vals[i])} ÷ ${vals[i]} = ${rise(i)<0?'−':''}${plain(Math.round(Math.abs(rise(i))*10)/10)}%`).join('; ')],['Choose the years that fit.',ans]],
     slips:big!==hits[0]?[{value:pair(big),slip:'the biggest rise in numbers was chosen',say:'A percentage compares the rise with the number it started from, not just the size of the rise.'}]:[]},[0,1,2,3].filter(i=>i!==hits[0]).map(pair));
   },x=>x!==null)!;
  }},
 {id:'p6-cumulative-cutoff',family:'data-graphs:F013',from:[26497,33797],title:'Use running totals to find a cut-off',objective:'Add up the counts in a table from one end to find a cut-off score or time, or a percentage.',skillIds:['P4.S.GRAPH.01','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(4),name=m.r.pick(NAMES);
   return m.until(():Question|null=>{
    const secs=v===1||v===2,vals=secs?m.r.pick([[40,50,55,60,62,70],[35,42,48,55,61,68],[20,25,30,45,50,60]]):m.r.pick([[1,2,3,4,5,6],[10,20,30,40,50,60],[2,4,6,8,10,12]]),cnt=Array.from({length:6},()=>m.r.int(2,9)),N=sum(cnt),c=m.r.int(2,4),first=sum(cnt.slice(0,c));
    if(v===2&&![20,25,40,50].includes(N))return null;
    if(v!==2&&(N<20||N>45))return null;
    const head=secs?'Time (s)':'Points scored',pic=table(secs?'Time taken to wrap a dumpling':'Points scored in the first round',[head,...vals],[[secs?'Number of people':'Number of pupils',...cnt]]);
    if(v===0)return m.ask({ask:'What is the least number of points a pupil needed to score to take part in the second round?',answer:vals[c],unit:'points',context:[`There are ${N} pupils in a class. The table shows their points in the first round of a game.`,`Only pupils with high enough scores could take part in the second round. ${first} pupils could not take part.`],picture:pic,
     clue:'Those who could not take part had the lowest scores. Add the counts from the lowest score upwards until you reach that number.',start:`Add the counts from the lowest score: ${cnt[0]} + ${cnt[1]} + …`,
     steps:[['Add from the lowest score until you reach the number who could not take part.',cnt.slice(0,c).join(' + ')+` = ${first}`],['The next score is the least that was enough.',`${vals[c]} points`]],
     slips:[{value:vals[c-1],slip:'the highest score of those who could not take part was given',say:`${first} pupils had up to ${vals[c-1]} points and could not take part. The least that was enough is the next score.`}]});
    if(v===1)return m.ask({ask:`What was the slowest time ${name} could have clocked?`,answer:vals[c-1],unit:'seconds',context:[`${N} people were each timed wrapping a rice dumpling. The table shows their times.`,`The fastest ${first} people each won a prize. ${name} won a prize.`],picture:pic,
     clue:'The prize winners are the fastest people. Add the counts from the shortest time until you reach the number of prizes.',start:`Add the counts from the shortest time: ${cnt[0]} + ${cnt[1]} + …`,
     steps:[['Add from the shortest time until you reach the number of prizes.',cnt.slice(0,c).join(' + ')+` = ${first}`],['The slowest winner clocked the last time you used.',`${vals[c-1]} seconds`]],
     slips:[{value:vals[c],slip:'the first time without a prize was given',say:`Everyone up to ${vals[c-1]} s won a prize, so the slowest winner took ${vals[c-1]} s.`}]});
    if(v===2){const pc=first*100/N;return m.ask({ask:`What percentage of the people took less than ${vals[c]} seconds?`,answer:pc,unit:'%',context:[`${N} people were each timed wrapping a rice dumpling. The table shows their times.`],picture:pic,
     clue:'Add the counts for the times that are less than the number, then write them as a percentage of everyone.',start:`Add the counts for the times shorter than ${vals[c]} seconds.`,
     steps:[[`Add the counts for the times less than ${vals[c]} s.`,cnt.slice(0,c).join(' + ')+` = ${first}`],['Write it as a percentage of everyone.',`${first} ÷ ${N} × 100 = ${plain(pc)}%`]],
     slips:[{value:first,slip:'the number of people was given',say:'The question asks for a percentage.'},{value:(first+cnt[c])*100/N,slip:`${vals[c]} seconds was included`,say:`“Less than ${vals[c]}” does not include ${vals[c]}.`}]});}
    return m.ask({ask:`How many pupils scored at least ${vals[c]} points?`,answer:N-first,unit:'pupils',context:[`There are ${N} pupils in a class. The table shows their points in the first round of a game.`],picture:pic,
     clue:'“At least” means that score or more. Add the counts from that score upwards.',start:`Find ${vals[c]} in the table. Add its count and the counts after it.`,
     steps:[[`Find the counts for ${vals[c]} points and above.`,vals.slice(c).map((x,i)=>`${x} points: ${cnt[c+i]}`).join(', ')],['Add them.',cnt.slice(c).join(' + ')+` = ${N-first}`]],
     slips:[{value:first,slip:'the lower scores were added',say:'“At least” means that score or more.'}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-pair-difference',family:'average:F008',from:[97816],title:'Two unknown scores from their difference',objective:'Use an average to find the total of two unknown amounts, then use their difference to find each one.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const v=m.variant(2),[a,b,c,d,e]=m.r.shuffle(NAMES),n=m.r.pick([4,5]),thing=m.r.pick(['marks','points']);
   return m.until(():Question|null=>{
    const known=Array.from({length:n-2},()=>m.r.int(55,92)),diff=m.r.int(2,12),small=m.r.int(50,88),big=small+diff,T=sum(known)+small+big;
    if(T%n||big>100)return null;
    const A=T/n,named=[c,d,e].slice(0,n-2);
    return m.ask({ask:`How many ${thing} did ${v?b:a} score?`,answer:v?small:big,unit:thing,context:[`The average score of ${n} children was ${A} ${thing}.`,`${listed(named.map((x,i)=>`${x} scored ${known[i]}`))}.`,`${a} scored ${diff} ${thing} more than ${b}.`],
     clue:'Find the total of the two unknown scores. Then use the difference: remove it, share the rest equally, and add it back for the higher one.',start:`Find the total score of all ${n} children, then take away the scores you know.`,
     steps:[['Find the total of all the scores.',`${n} × ${A} = ${T}`],[`Find the total of ${a} and ${b}.`,`${T} − ${sum(known)} = ${big+small}`],[`Take away the difference and share the rest equally. That gives ${b}.`,`(${big+small} − ${diff}) ÷ 2 = ${small}`],[v?`That is ${b}’s score.`:`${a} scored ${diff} more.`,v?`${small}`:`${small} + ${diff} = ${big}`]],
     slips:[{value:big+small,slip:'the total of two scores was given',say:'That is the total of both unknown scores. Use the difference to find each one.'},{value:v?big:small,slip:'the other child’s score was given',say:`Read which child the question asks about. ${a} scored more than ${b}.`}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-from-pair-sums',family:'average:F015',from:[95937],title:'Average from every pair added together',objective:'Add all the pair totals, work out how often each item is counted, and find the average of all the items.',skillIds:['P6.S.AVG.01'],
  make:m=>{
   const v=m.variant(2),n=v?3:4,W=['three','four'],P=['three','six'],thing=m.r.pick([{w:'adults',u:'kg',what:'mass'},{w:'parcels',u:'kg',what:'mass'},{w:'bags',u:'kg',what:'mass'}]);
   return m.until(():Question|null=>{
    const x=Array.from({length:n},()=>m.r.int(40,90)+(m.r.int(0,1)?.5:0)),pairs:number[]=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push(x[i]+x[j]);
    if(new Set(pairs).size!==pairs.length)return null;
    const T=sum(x),avg=T/n,sorted=[...pairs].sort((p,q)=>p-q);
    if(Math.abs(avg*1000-Math.round(avg*1000))>1e-6)return null;
    return m.ask({ask:`What is the average ${thing.what} of the ${W[n-3]} ${thing.w}?`,answer:avg,unit:thing.u,context:[`There are ${W[n-3]} ${thing.w}. Each time, two of them are weighed together, until every pair has been weighed once. That gives ${P[n-3]} readings.`,`The readings, in ${thing.u}, are: ${sorted.map(plain).join(', ')}.`],
     clue:'Each one is in the same number of pairs. So when all the pair totals are added, every one is counted more than once.',start:`Add all ${P[n-3]} readings.`,
     steps:[['Add all the readings.',`${sorted.map(plain).join(' + ')} = ${plain(sum(pairs))}`],[`Each one is counted ${n-1} times, so divide by ${n-1} to find the total of all the ${thing.w}.`,`${plain(sum(pairs))} ÷ ${n-1} = ${plain(T)}`],[`Divide by ${n}.`,`${plain(T)} ÷ ${n} = ${plain(avg)}`]],
     slips:[{value:sum(pairs),slip:'the readings were just added',say:`Each one is in ${n-1} pairs, so it was counted ${n-1} times.`},{value:sum(pairs)/pairs.length,slip:'the average of the readings was found',say:`That is the average of the pair totals. Find the total of all ${n} first.`}]});
   },x=>x!==null)!;
  }},
 {id:'p6-average-best-scores-target',family:'average:F011',from:[28229],title:'Score needed for the average of the best results',objective:'Use only the highest scores in an average and find the lowest score that reaches a target.',skillIds:['P6.S.AVG.02'],
  make:m=>{
   const name=m.r.pick(NAMES),subj=m.r.pick(['Maths','Science','Spelling']);
   return m.until(():Question|null=>{
    const known=m.r.int(3,5),k=known-1,sc=m.r.shuffle(Array.from({length:40},(_,i)=>i+55)).slice(0,known),sd=[...sc].sort((a,b)=>b-a),top=sum(sd.slice(0,k-1)),cut=sd[k-1],T=m.r.int(60,95);
    const s=k*T-top;
    if(s<=cut||s>100)return null;
    return m.ask({ask:`What is the lowest whole-number score ${name} needs in the last test to have a final mark of ${T}?`,answer:s,unit:'marks',context:[`${name}’s ${subj} scores in the first ${known} tests were ${sc.join(', ')}.`,`${name} will take one more test. The final mark will be the average of the ${k} highest scores out of all ${known+1} tests.`],
     clue:'The final mark uses only the highest scores. Find the total those scores must make, then see what the last test must add.',start:`Find the total of the ${k} highest scores that gives an average of ${T}.`,
     steps:[[`Find the total of the ${k} highest scores.`,`${k} × ${T} = ${k*T}`],[`The ${k-1} highest scores already made are ${sd.slice(0,k-1).join(', ')}.`,`${sd.slice(0,k-1).join(' + ')} = ${top}`],['Find what the last test must score.',`${k*T} − ${top} = ${s}`],[`Check that this score is higher than the next best, ${cut}, so it is one of the ${k} highest.`,`${s} > ${cut}`]],
     slips:[{value:(known+1)*T-sum(sc),slip:'all the tests were used',say:'Only the highest scores count.'}]});
   },x=>x!==null)!;
  }},
];
export default define(6,PATTERNS);
