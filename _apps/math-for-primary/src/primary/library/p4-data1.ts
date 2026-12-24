import {define,type Pattern,type Maker} from './define';
import {figure,table,polar,type FigureItem,type Fill} from './figure';
import {fraction,num,two} from '../core/kit';

/** Primary 4 tables, bar graphs, line graphs and pie charts: types that were seen only once or twice in the papers. */
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun'],DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday'};
const TFN=['True','False','Not possible to tell'];
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const distinct=(m:Maker,n:number,lo:number,hi:number,step=1)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>(lo+i)*step)).slice(0,n);
const listed=(a:string[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const FRACS:[number,number][]=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5]];
/** A pie chart drawn to scale from fractions of the whole; each sector carries only its name. */
function pie(names:string[],shares:number[],title:string){
 const fills:Fill[]=['a','b','c','d'],items:FigureItem[]=[];let at=90;
 shares.forEach((s,i)=>{const to=at-s*360,p=polar([0,0],13.8,(at+to)/2);items.push({k:'sector',c:[0,0],r:10,from:to,to:at,fill:fills[i]},{k:'text',at:p,t:names[i]});at=to;});
 return figure(`${title}: a pie chart with ${names.length} sectors named ${listed(names)}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p4-d1-interval-total',family:'data-graphs:F000',from:[822],title:'Total over a run of days or months',objective:'Read the value for each day or month in a run, including the first and the last, and add them.',skillIds:['P4.S.GRAPH.02','P3.S.GRAPH.01'],
  make:m=>{
   const s=m.r.pick([5,10,20]),line=m.variant(2)===1,days=m.r.int(0,1)===0,labels=days?DAYS:MONTHS,thing=m.r.pick(['bags','caps','kites','mugs','books','hats']);
   const v=labels.map(()=>m.r.int(2,12)*s),i=m.r.int(0,1),j=m.r.int(i+2,i+3),pick=v.slice(i,j+1),total=sum(pick),u=days?'day':'month';
   return m.ask({ask:`How many ${thing} were sold from ${FULL[labels[i]]} to ${FULL[labels[j]]}, including both ${u}s?`,answer:total,unit:thing,
    context:[`The ${line?'line':'bar'} graph shows how many ${thing} a shop sold each ${u}.`],picture:bars(labels,v,s,line),
    clue:`Read the value for every ${u} in the run, including the first and the last. Then add them.`,start:`List the ${u}s from ${labels[i]} to ${labels[j]}. Each line on the grid is worth ${s}.`,
    steps:[[`Read the value for each ${u} from ${FULL[labels[i]]} to ${FULL[labels[j]]}.`,pick.join(', ')],['Add them.',`${pick.join(' + ')} = ${num(total)}`]],
    slips:[{value:total-v[j],slip:`the last ${u} was left out`,say:`The run includes ${FULL[labels[j]]}. Add its value too.`},{value:total-v[i],slip:`the first ${u} was left out`,say:`The run includes ${FULL[labels[i]]}. Add its value too.`}]});
  }},
 {id:'p4-d1-pair-with-difference',family:'data-graphs:F005',from:[48365],title:'Which two bars differ by a given amount',objective:'Compare the bars on a graph to find the two whose values differ by a stated amount.',skillIds:['P4.S.GRAPH.01','P3.S.GRAPH.01'],
  make:m=>{
   const s=m.r.pick([2,5,10]),names=m.r.shuffle(['Milk tea','Green tea','Mango shake','Oreo shake','Lemon tea','Soya milk']).slice(0,5);
   const d=m.until(()=>{const v=distinct(m,5,1,14,s),i=m.r.int(0,3),j=m.r.int(i+1,4);return {v,i,j,diff:Math.abs(v[i]-v[j])};},x=>{let c=0;for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)if(Math.abs(x.v[a]-x.v[b])===x.diff)c++;return c===1;});
   const pairs:[number,number][]=[];for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)if(!(a===d.i&&b===d.j))pairs.push([a,b]);
   const wrong=m.r.shuffle(pairs).slice(0,3).map(([a,b])=>`${names[a]} and ${names[b]}`),right=`${names[d.i]} and ${names[d.j]}`;
   return m.choose({ask:`The difference between the numbers sold of two kinds of drink was ${d.diff}. Which two kinds of drink were they?`,answer:right,
    context:['The bar graph shows how many cups of each kind of drink were sold at a fair.'],picture:bars(names,d.v,s),
    clue:'Read the number for each drink. Then find the two numbers that are exactly the given amount apart.',start:`Write down the number for each drink. Look for two numbers with a gap of ${d.diff}.`,
    steps:[['Read the number for each drink.',names.map((n,k)=>`${n} ${d.v[k]}`).join(', ')],[`Find the two numbers that differ by ${d.diff}.`,`${Math.max(d.v[d.i],d.v[d.j])} − ${Math.min(d.v[d.i],d.v[d.j])} = ${d.diff}`]]},wrong,4);
  }},
 {id:'p4-d1-two-way-one-entry',family:'data-graphs:F002',from:[94415],title:'One missing number in a table with totals',objective:'Use the row and column totals in a table to work out one missing number, finding any number needed on the way.',skillIds:['P4.S.GRAPH.04','P4.S.GRAPH.01'],
  make:m=>{
   const th=m.r.pick([{r:['Teachers','Pupils'],c:['Male','Female'],t:'The table shows the people who went to a science camp.'},{r:['Girls','Boys'],c:['Walk','Bus'],t:'The table shows how the pupils in a class go to school.'},{r:['Adults','Children'],c:['Members','Visitors'],t:'The table shows the people at a library on one day.'}]);
   const v=m.variant(2),a=m.r.int(8,40),b=m.r.int(8,40),c=m.r.int(8,60),d=m.r.int(8,60),r1=a+b,r2=c+d,c1=a+c,G=r1+r2;
   const cells:string[][]=v===0?[[String(a),'',''],['','?',String(r2)],[String(c1),'',String(G)]]:[[String(a),'?',''],['','',String(r2)],['','',String(G)]];
   const ans=v===0?d:b,row=v===0?th.r[1]:th.r[0],col=th.c[1];
   const steps:[string,string][]=v===0?[[`Find the number of ${th.r[1]} in the ${th.c[0]} column. The column total takes away the ${th.r[0]} in it.`,`${c1} − ${a} = ${c}`],[`The row total takes away that number.`,`${r2} − ${c} = ${d}`]]:[[`Find the row total for ${th.r[0]}. The overall total takes away the other row.`,`${G} − ${r2} = ${r1}`],[`Take away the number already given in that row.`,`${r1} − ${a} = ${b}`]];
   return m.ask({ask:`What is the missing number for ${row} under ${col}?`,answer:ans,context:[th.t,'Some numbers are not shown. The ? is the number to find.'],
    picture:table('A table with a Total row and a Total column',['',...th.c,'Total'],[[th.r[0],...cells[0]],[th.r[1],...cells[1]],['Total',...cells[2]]]),
    clue:'Each row and column adds up to its total. Use a total to find a number that is not shown, then use that number to find the next.',start:v===0?`Start with the ${th.c[0]} column. Its total and one part are known.`:`Start with the overall total and the total of the ${th.r[1]} row.`,steps:steps,
    slips:v===0?[{value:c,slip:'the number before the last step was given',say:`That number is for ${th.r[1]} under ${th.c[0]}. Use the row total to go on.`}]:[{value:r1,slip:'the row total was given',say:`That is the total of the ${th.r[0]} row. Take away the number already given in that row.`}]});
  }},
 {id:'p4-d1-pie-sector-fraction',family:'data-graphs:F012',from:[9900,9884],title:'Pie chart: the fraction for a sector, or which sector is which',objective:'Read a pie chart as parts of a whole circle: write a sector as a fraction, or match a table of counts to its sector.',skillIds:['P4.S.GRAPH.03'],
  make:m=>{
   if(m.variant(2)===0){
    const set=m.r.pick([[4,2,1,1,8],[5,2,2,1,10],[4,3,2,1,10],[6,3,2,1,12],[3,3,1,1,8],[2,1,1,1,5]]),den=set[4],parts=m.r.shuffle(set.slice(0,4)),names=m.r.shuffle(['Apples','Mangoes','Grapes','Pears','Oranges','Bananas']).slice(0,4),k=m.r.int(0,3);
    const ans=fraction(parts[k],den);
    return m.ask({ask:`What fraction of the money was spent on ${names[k]}? Write it in its simplest form.`,answer:ans,context:['The pie chart shows how a family spent its fruit money in one month.'],picture:pie(names,parts.map(p=>p/den),'Fruit money'),extra:{requireSimplified:true},
     clue:'Compare the sector with the whole circle. Check how many sectors of that size would fill the circle.',start:`Look at the ${names[k]} sector. How many sectors that size, or how many of its halves, make the whole circle?`,
     steps:[[`Compare the ${names[k]} sector with the whole circle.`,`${names[k]} is ${parts[k]} out of ${den} equal parts`],['Write it in simplest form.',ans]],
     slips:[{value:fraction(den-parts[k],den),slip:'the rest of the circle was given',say:`That fraction is for all the other sectors together. Give the fraction for ${names[k]} only.`}]});
   }
   const foods=m.r.shuffle(['Pizza','Noodles','Rice','Burgers','Sandwiches','Pasta']).slice(0,4),letters=['W','X','Y','Z'],total=m.r.pick([20,40,60,80]);
   const p=m.until(()=>{const a=[m.r.int(3,8)*5,m.r.int(3,8)*5,m.r.int(3,8)*5],d=100-sum(a);return d>=15&&d<=40&&new Set([...a,d]).size===4?[...a,d]:null;},x=>x!==null)!,cnt=p.map(x=>x*total/100),k=m.r.int(0,3);
   return m.choose({ask:`Which letter shows the pupils who chose ${foods[k]}?`,answer:letters[k],
    context:[`${total} pupils each chose one favourite food. ${cnt.slice(0,3).map((c,i)=>`${c} chose ${foods[i]}`).join(', ')} and ${cnt[3]} chose ${foods[3]}.`,'The pie chart shows their choices. Its sectors are labelled W, X, Y and Z.'],picture:pie(letters,p.map(x=>x/100),'Favourite food'),
    clue:'A bigger share of the pupils is a bigger sector of the circle. Put the counts in order, then put the sectors in order.',start:`Find the food with the most pupils and the food with the fewest. Find the biggest and smallest sectors.`,
    steps:[['Put the counts in order.',foods.map((f,i)=>`${f} ${cnt[i]}`).join(', ')],[`${foods[k]} has ${cnt[k]} of the ${total} pupils. Find the sector of that relative size.`,`${foods[k]} → ${letters[k]}`]]},letters.filter((_,i)=>i!==k),4);
  }},
 {id:'p4-d1-subgroup-statements',family:'data-graphs:F022',from:[11041],title:'True, false or not possible to tell from a table',objective:'Decide whether a statement about two groups can be checked from a table, and whether it is true or false.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const [c1,c2]=m.r.pick([['4A','4B'],['4X','4Y'],['4C','4D'],['4E','4F']]),foods=m.r.shuffle(['Burgers','Fried rice','Pizza','Noodles']).slice(0,3),v=m.variant(3);
   const ask=(st:string)=>`Is this statement true, false or not possible to tell? "${st}"`;
   if(v===0){
    const want=m.r.int(0,1)===1,d=m.until(()=>({a:foods.map(()=>m.r.int(8,25)),b:foods.map(()=>m.r.int(8,25))}),x=>sum(x.a)!==sum(x.b)&&(sum(x.a)>sum(x.b))===want);
    const ans=want?'True':'False';
    return m.choose({ask:ask(`There are more pupils in ${c1} than in ${c2}.`),answer:ans,context:[`The table shows the favourite food of every pupil in two classes. Each pupil chose one food.`],picture:table('Favourite food of two classes',['Class',...foods],[[c1,...d.a],[c2,...d.b]]),
     clue:'Add the numbers in each row to find the number of pupils in each class. Then compare the totals.',start:`Add the three numbers in the ${c1} row. Then add the three numbers in the ${c2} row.`,
     steps:[[`Add each row.`,`${c1}: ${d.a.join(' + ')} = ${sum(d.a)}; ${c2}: ${d.b.join(' + ')} = ${sum(d.b)}`],[`Compare the totals to judge the statement.`,ans]]},TFN.filter(x=>x!==ans));
   }
   const nums=m.until(()=>distinct(m,3,6,30),x=>x.length===3),both=nums.map(n=>n*2);
   const tab=table('Favourite food of two classes put together',['Favourite food','Pupils in both classes'],foods.map((f,i)=>[f,both[i]]));
   const context=[`The table shows the favourite food of all the pupils in two classes, ${c1} and ${c2}, put together. Each pupil chose one food.`];
   if(v===1){
    const f=m.r.pick(foods);
    return m.choose({ask:ask(`More pupils in ${c1} than in ${c2} chose ${f}.`),answer:'Not possible to tell',context,picture:tab,
     clue:'The table does not show the two classes separately. Check whether the table has the numbers the statement needs.',start:`The statement compares ${c1} with ${c2}. Does the table give a number for ${c1} alone?`,
     steps:[[`The table gives only ${f} for both classes together.`,`${both[foods.indexOf(f)]} pupils in ${c1} and ${c2} together`],['The numbers for each class are not shown, so we cannot compare them.','Not possible to tell']]},['True','False']);
   }
   const want=m.r.int(0,1)===1,order=m.r.shuffle([0,1,2]).slice(0,2),hi=both[order[0]]>both[order[1]];
   const [x,y]=want===hi?order:[order[1],order[0]],ans=want?'True':'False';
   return m.choose({ask:ask(`More pupils chose ${foods[x]} than ${foods[y]}.`),answer:ans,context,picture:tab,
    clue:'This statement is about all the pupils in both classes together. Compare the two numbers in the table.',start:`Find the numbers for ${foods[x]} and ${foods[y]} in the table.`,
    steps:[['Read the two numbers.',`${foods[x]} ${both[x]}, ${foods[y]} ${both[y]}`],['Compare them to judge the statement.',ans]]},TFN.filter(z=>z!==ans));
  }},
 {id:'p4-d1-smaller-from-graph-sum',family:'data-graphs:F025',from:[105717],title:'The smaller group from a graphed total and a difference',objective:'Add up the bars on a graph, then use how many more one group has to find the number in the smaller group.',skillIds:['P3.S.GRAPH.01','P4.S.GRAPH.01'],
  make:m=>{
   const [a,b]=m.r.pick([['adults','children'],['men','women'],['boys','girls']]),s=m.r.pick([10,20,50]),labels=MONTHS.slice(m.r.int(0,2)).slice(0,4);
   const d=m.until(()=>{const v=labels.map(()=>m.r.int(3,12)*s),diff=m.r.int(2,Math.max(2,Math.floor(sum(v)/20)))*10;return {v,diff};},x=>(sum(x.v)-x.diff)%2===0&&x.diff<sum(x.v)/2&&x.diff>=10),total=sum(d.v),small=(total-d.diff)/2;
   return m.ask({ask:`There were ${d.diff} more ${a} than ${b} over the four months. How many ${b} visited the park over the four months?`,answer:small,unit:b,
    context:['The bar graph shows how many people visited a park in each of four months.'],picture:bars(labels,d.v,s),
    clue:'Add the bars to find all the people. Take away the extra, then share what is left equally between the two groups.',start:`Add the four bars first. Each line on the grid is worth ${s}.`,
    steps:[['Add the four bars.',`${d.v.join(' + ')} = ${num(total)}`],[`Take away the ${d.diff} extra ${a}. The rest is two equal groups.`,`${num(total)} − ${d.diff} = ${num(total-d.diff)}`],[`Divide by 2 to find the ${b}.`,`${num(total-d.diff)} ÷ 2 = ${num(small)}`]],
    slips:[{value:total-d.diff,slip:'the equal groups were not shared',say:`${num(total-d.diff)} is for both groups. Divide it by 2.`},{value:small+d.diff,slip:`the number of ${a} was given`,say:`That is the number of ${a}. The question is about ${b}.`}]});
  }},
 {id:'p4-d1-remainder-after-fraction',family:'data-graphs:F026',from:[105735],title:'How many are left after a fraction of the total is taken',objective:'Add the bars to find the total, then find what is left after a fraction of it is taken.',skillIds:['P3.S.GRAPH.01','P4.S.FRAC.03'],
  make:m=>{
   const thing=m.r.pick(['cupcakes','muffins','tarts','buns']),flav=m.r.shuffle(['Chocolate','Vanilla','Lemon','Berry','Mango','Coffee']).slice(0,4),s=m.r.pick([10,20,30]),[A,B]=two(m.r);
   const d=m.until(()=>({v:flav.map(()=>m.r.int(2,9)*s),f:m.r.pick(FRACS.filter(([,q])=>q>=3))}),x=>sum(x.v)%x.f[1]===0&&sum(x.v)<=500),total=sum(d.v),[p,q]=d.f,got=total/q*p,rest=total-got;
   return m.ask({ask:`${A} bought ${p}/${q} of all the ${thing}. ${B} bought the rest. How many ${thing} did ${B} buy?`,answer:rest,unit:thing,
    context:[`The bar graph shows how many ${thing} of each flavour a baker made.`],picture:bars(flav,d.v,s),
    clue:'Add the bars to find all the items. The part that is left is the whole minus the fraction that was taken.',start:`Add the four bars. Then split the total into ${q} equal parts.`,
    steps:[['Add the four bars.',`${d.v.join(' + ')} = ${num(total)}`],[`Find ${p}/${q} of the total.`,`${num(total)} ÷ ${q} × ${p} = ${num(got)}`],[`Take it away from the total.`,`${num(total)} − ${num(got)} = ${num(rest)}`]],
    slips:[{value:got,slip:`the part ${A} bought was given`,say:`That is how many ${A} bought. ${B} bought the rest.`},{value:total,slip:'only the bars were added',say:`That is all the ${thing}. ${A} bought some of them.`}]});
  }},
 {id:'p4-d1-fraction-parts-compare',family:'data-graphs:F027',from:[110566],title:'Compare fractions of two groups on a graph',objective:'Take a fraction of the numbers shown on a graph for two groups, then find how many more one group has.',skillIds:['P3.S.GRAPH.01','P4.S.FRAC.03'],
  make:m=>{
   const clubs=m.r.shuffle(['Chess','Art','Music','Drama','Choir','Robotics']).slice(0,4),v1=m.variant(2)===1;
   const d=m.until(()=>({v:clubs.map(()=>m.r.int(3,12)*10),f:m.r.pick(FRACS),g:m.r.pick(FRACS)}),x=>{const A=v1?x.v[0]+x.v[1]:x.v[0],B=v1?x.v[2]+x.v[3]:x.v[1];return A%x.f[1]===0&&B%x.g[1]===0&&A*x.f[0]/x.f[1]>B*x.g[0]/x.g[1];});
   const A=v1?d.v[0]+d.v[1]:d.v[0],B=v1?d.v[2]+d.v[3]:d.v[1],a=A/d.f[1]*d.f[0],b=B/d.g[1]*d.g[0];
   const n1=v1?`the ${clubs[0]} and ${clubs[1]} clubs together`:`the ${clubs[0]} club`,n2=v1?`the ${clubs[2]} and ${clubs[3]} clubs together`:`the ${clubs[1]} club`;
   return m.ask({ask:`How many more pupils in ${n1} than in ${n2} wear spectacles?`,answer:a-b,unit:'pupils',
    context:['The bar graph shows how many pupils are in each club.',`${d.f[0]}/${d.f[1]} of the pupils in ${n1} wear spectacles. ${d.g[0]}/${d.g[1]} of the pupils in ${n2} wear spectacles.`],picture:bars(clubs,d.v,10),
    clue:'Find the number of pupils with spectacles in each group first. Then take the smaller number from the larger.',start:`Read the bars for ${n1}. Find ${d.f[0]}/${d.f[1]} of that number.`,
    steps:[[`Find the number of pupils in ${n1}.`,v1?`${d.v[0]} + ${d.v[1]} = ${A}`:`${A} pupils`],[`Find ${d.f[0]}/${d.f[1]} of ${A}.`,`${A} ÷ ${d.f[1]} × ${d.f[0]} = ${a}`],[`Find the number of pupils in ${n2} and take the fraction.`,`${B} ÷ ${d.g[1]} × ${d.g[0]} = ${b}`],['Find how many more.',`${a} − ${b} = ${a-b}`]],
    slips:[{value:A-B,slip:'the bars were subtracted before taking the fractions',say:'First find the pupils who wear spectacles in each group. Then subtract.'}]});
  }},
 {id:'p4-d1-top-up-fraction',family:'data-graphs:F023',from:[58841],title:'Water to add to fill a tank to a fraction',objective:'Read the amount of water on a line graph and find how much more is needed to reach a fraction of the capacity.',skillIds:['P4.S.GRAPH.02','P4.S.FRAC.03'],
  make:m=>{
   const s=m.r.pick([10,20,50]),labels=['1 pm','2 pm','3 pm','4 pm','5 pm','6 pm'],half=m.variant(2)===0,[p,q]:[number,number]=half?[1,2]:[3,4];
   const d=m.until(()=>({v:labels.map(()=>m.r.int(1,8)*s),C:m.r.int(4,16)*s*2,i:m.r.int(0,5)}),x=>x.C%q===0&&x.C>=Math.max(...x.v)&&x.C/q*p>x.v[x.i]&&x.C<=2000);
   const target=d.C/q*p,ans=target-d.v[d.i],word=half?'half full':'3/4 full';
   return m.ask({ask:`At ${labels[d.i]}, more water is poured into the tank until it is ${word}. How much water is poured in?`,answer:ans,unit:'ℓ',
    context:['The line graph shows how much water was in a tank at different times.',`The tank holds ${num(d.C)} ℓ when it is full.`],picture:bars(labels,d.v,s,true),
    clue:`Find how much water the tank holds when it is ${word}. Then take away the water already in it at that time.`,start:`Find the point for ${labels[d.i]}. Then find ${half?'half':'3/4'} of ${num(d.C)} ℓ.`,
    steps:[[`Read the water in the tank at ${labels[d.i]}.`,`${num(d.v[d.i])} ℓ`],[`Find the amount when the tank is ${word}.`,`${num(d.C)} ÷ ${q}${p>1?` × ${p}`:''} = ${num(target)} ℓ`],['Take away the water already in the tank.',`${num(target)} − ${num(d.v[d.i])} = ${num(ans)} ℓ`]],
    slips:[{value:target,slip:'the water already in the tank was not taken away',say:'That is how much water the tank holds then. Some is already in it.'}]});
  }},
 {id:'p4-d1-total-from-share',family:'data-graphs:F014',from:[9901],title:'Missing number in a table from one fraction of the total',objective:'Use the fraction of all the people who chose one item to find the total, then find the missing number in the table.',skillIds:['P4.S.GRAPH.01','P4.S.FRAC.03'],
  make:m=>{
   const fr=m.r.shuffle(['Apple','Mango','Orange','Papaya','Guava','Pear']).slice(0,4),[p,q]=m.r.pick(FRACS.filter(([,b])=>b>=3));
   const M=Math.max(p,q),T=m.until(()=>q*m.r.int(5,14),t=>t*(q-p)/q>=M+7&&t*p/q>M)!,known=T*p/q,room=T-known-M-1;
   const d=m.until(()=>{const a=m.r.int(3,Math.max(3,Math.floor(room/2))),b=m.r.int(3,Math.max(3,Math.min(Math.floor(room/2),room-a)));return {T,known,a,b,rest:T-known-a-b};},x=>x.rest>M&&x.a>=3&&x.b>=3);
   const names=m.r.shuffle(fr),row=[String(d.known),String(d.a),String(d.b),'?'];
   return m.ask({ask:`How many students chose ${names[3]}?`,answer:d.rest,unit:'students',
    context:['Some students each chose one favourite fruit. The table shows how many students chose each fruit. The number for one fruit is not shown.',`${p}/${q} of the students chose ${names[0]}.`],picture:table('Favourite fruit',['Fruit',...names],[['Number of students',...row]]),
    clue:`The number who chose ${names[0]} is ${p}/${q} of all the students. Use it to find the total, then take away the numbers you know.`,start:`${d.known} students chose ${names[0]}. That is ${p} out of ${q} equal parts of the total.`,
    steps:[...(p>1?[[`${p}/${q} of the students is ${d.known}. Find 1 part.`,`${d.known} ÷ ${p} = ${num(d.known/p)}`] as [string,string]]:[]),[p>1?'Find the total number of students.':`${p}/${q} of the students is ${d.known}. Find the total number of students.`,`${num(d.known/p)} × ${q} = ${d.T}`],[`Take away the students who chose the other fruits.`,`${d.T} − ${d.known} − ${d.a} − ${d.b} = ${d.rest}`]],
    slips:[{value:d.T,slip:'the total was given',say:`That is the total number of students. Take away those who chose the other fruits.`},{value:d.T-d.a-d.b,slip:`the ${names[0]} number was not taken away`,say:`Take away the ${d.known} who chose ${names[0]} too.`}]});
  }},
 {id:'p4-d1-transfers-selected-total',family:'data-graphs:F024',from:[88542],title:'A total for some groups after people or things move',objective:'Add the numbers for chosen groups in a table, then add what moves in and take away what moves out.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const th=m.r.pick([{noun:'pupils',all:['Chess','Art','Music','Drama'],w:'in each club',h:'Club',ph:(l:string)=>`the ${l} club`},{noun:'cars',all:['Level 1','Level 2','Level 3','Level 4'],w:'on each level',h:'Level',ph:(l:string)=>l}]),labs=th.all;
   const d=m.until(()=>({v:labs.map(()=>m.r.int(12,80)),out:m.r.int(3,12),inn:m.r.int(3,12),mid:m.r.int(3,12),o2:m.r.int(0,1)}),x=>x.out!==x.inn&&x.v[0]>x.out+x.mid&&x.v[2]>x.inn&&x.v[3]>x.out);
   const moves=[`${d.out} ${th.noun} moved from ${th.ph(labs[0])} to ${th.ph(labs[2])}.`,`${d.inn} ${th.noun} moved from ${th.ph(labs[3])} to ${th.ph(labs[1])}.`,`${d.mid} ${th.noun} moved from ${th.ph(labs[0])} to ${th.ph(labs[1])}.`];
   const before=d.v[0]+d.v[1],after=before-d.out+d.inn;
   return m.ask({ask:`How many ${th.noun} are now in ${th.ph(labs[0])} or ${th.ph(labs[1])}?`,answer:after,unit:th.noun,
    context:[`The table shows the number of ${th.noun} ${th.w} at first.`,`Then some ${th.noun} moved. ${moves.join(' ')}`],picture:table(`Number of ${th.noun} ${th.w} at first`,[th.h,...labs],[['At first',...d.v]]),
    clue:`Add the numbers for the two chosen places at first. A move between the two chosen places changes nothing. Take away what leaves them and add what comes in.`,start:`Add ${d.v[0]} and ${d.v[1]}. Then look at each move: does it leave, enter, or stay inside the two places?`,
    steps:[['Add the numbers for the two places at first.',`${d.v[0]} + ${d.v[1]} = ${before}`],[`${d.out} left the two places and ${d.inn} came in. The ${d.mid} who moved between them cancel out.`,`${before} − ${d.out} + ${d.inn} = ${after}`]],
    slips:[{value:before,slip:'the moves were not used',say:'That is the total at first. Some moved in and some moved out.'},{value:before-d.out+d.inn-d.mid,slip:'a move inside the two places was taken away',say:`The ${d.mid} who moved from ${th.ph(labs[0])} to ${th.ph(labs[1])} are still in the two places together.`}]});
  }},
 {id:'p4-d1-check-graph-statement',family:'data-graphs:F007',from:[4019],title:'Is the graph statement true or false?',objective:'Check a statement about a graph, such as equal values, twice as many, or the greatest drop.',skillIds:['P4.S.GRAPH.02','P3.S.GRAPH.01'],
  make:m=>{
   const thing=m.r.pick(['hats','kites','books','mugs']),v=m.variant(3),s=m.r.pick([5,10,20]),want=m.r.int(0,1)===1,ans=want?'True':'False',ctx=[`The graph shows how many ${thing} a shop sold each day.`];
   if(v===0){
    const d=m.until(()=>({v:DAYS.map(()=>m.r.int(2,12)*s),a:m.r.int(0,5),b:m.r.int(0,5)}),x=>x.a!==x.b),vals=[...d.v];if(want)vals[d.b]=vals[d.a];else if(vals[d.b]===vals[d.a])vals[d.b]+=s;
    return m.choose({ask:`Is this statement true or false? "The same number of ${thing} were sold on ${FULL[DAYS[d.a]]} and on ${FULL[DAYS[d.b]]}."`,answer:ans,context:ctx,picture:bars(DAYS,vals,s),
     clue:'Read the two bars. Then check whether they are the same.',start:`Read the bar for ${DAYS[d.a]} and the bar for ${DAYS[d.b]}. Each line on the grid is worth ${s}.`,steps:[['Read the two bars.',`${FULL[DAYS[d.a]]} ${vals[d.a]}, ${FULL[DAYS[d.b]]} ${vals[d.b]}`],['Compare them.',ans]]},[want?'False':'True']);
   }
   if(v===1){
    const d=m.until(()=>({v:DAYS.map(()=>m.r.int(2,12)*s),a:m.r.int(0,5),b:m.r.int(0,5)}),x=>x.a!==x.b),vals=[...d.v];
    if(want){vals[d.b]=m.r.int(1,6)*s;vals[d.a]=vals[d.b]*2;}else if(vals[d.a]===vals[d.b]*2)vals[d.a]+=s;
    return m.choose({ask:`Is this statement true or false? "On ${FULL[DAYS[d.a]]}, twice as many ${thing} were sold as on ${FULL[DAYS[d.b]]}."`,answer:ans,context:ctx,picture:bars(DAYS,vals,s),
     clue:'Find twice the smaller bar. Then see whether the other bar is that tall.',start:`Read the bar for ${DAYS[d.b]}. Find twice that number.`,steps:[['Read the two bars.',`${FULL[DAYS[d.a]]} ${vals[d.a]}, ${FULL[DAYS[d.b]]} ${vals[d.b]}`],[`Twice ${vals[d.b]} is ${vals[d.b]*2}. Compare it with ${vals[d.a]}.`,ans]]},[want?'False':'True']);
   }
   const d=m.until(()=>{const vals=DAYS.map(()=>m.r.int(2,14)*s),drops=vals.slice(1).map((x,i)=>vals[i]-x),big=Math.max(...drops),at=drops.indexOf(big),i=m.r.int(0,4);return {vals,drops,big,at,i};},x=>x.big>0&&x.drops.filter(y=>y===x.big).length===1&&(want?x.i===x.at:x.i!==x.at&&x.drops[x.i]>0));
   return m.choose({ask:`Is this statement true or false? "The greatest drop in the number of ${thing} sold was from ${FULL[DAYS[d.i]]} to ${FULL[DAYS[d.i+1]]}."`,answer:ans,context:ctx,picture:bars(DAYS,d.vals,s,true),
    clue:'Find how much the number goes down from each day to the next. Then find the greatest drop.',start:`Work out the change from ${DAYS[0]} to ${DAYS[1]}, then the next day, and so on.`,steps:[['Find each drop from one day to the next.',d.drops.map((x,i)=>`${DAYS[i]} to ${DAYS[i+1]}: ${x<0?`up ${-x}`:`down ${x}`}`).join('; ')],[`The greatest drop is from ${FULL[DAYS[d.at]]} to ${FULL[DAYS[d.at+1]]}. Compare it with the statement.`,ans]]},[want?'False':'True']);
  }},
 {id:'p4-d1-count-between-bounds',family:'data-graphs:F019',from:[113253],title:'On how many days was the value between two amounts',objective:'Check each reading on a graph against a lower and an upper amount and count those strictly between them.',skillIds:['P4.S.GRAPH.02','P3.S.GRAPH.01'],
  make:m=>{
   const s=m.r.pick([2,5]),line=m.variant(2)===1;
   const d=m.until(()=>{const lo=m.r.int(2,5)*s,hi=lo+m.r.int(3,5)*s,v=DAYS.map(()=>m.r.int(1,12)*s);return {lo,hi,v};},x=>x.v.includes(x.lo)&&x.v.includes(x.hi)&&x.v.filter(y=>y>x.lo&&y<x.hi).length>=1&&x.v.filter(y=>y>x.lo&&y<x.hi).length<=4);
   const inside=d.v.map((y,i)=>y>d.lo&&y<d.hi?i:-1).filter(i=>i>=0),n=inside.length;
   return m.ask({ask:`On how many days did the van travel more than ${d.lo} km but less than ${d.hi} km?`,answer:n,unit:'days',
    context:[`The ${line?'line':'bar'} graph shows how far a delivery van travelled each day.`],picture:bars(DAYS,d.v,s,line),
    clue:`A day counts only if its distance is above ${d.lo} and also below ${d.hi}. A day with exactly ${d.lo} or ${d.hi} does not count.`,start:`Read the distance for each day. Cross out any day that is ${d.lo} km or less, or ${d.hi} km or more.`,
    steps:[['Read the distance for each day.',DAYS.map((x,i)=>`${x} ${d.v[i]}`).join(', ')],[`Keep the days with more than ${d.lo} and less than ${d.hi}.`,inside.map(i=>`${DAYS[i]} ${d.v[i]}`).join(', ')],['Count them.',`${n} days`]],
    slips:[{value:n+d.v.filter(y=>y===d.lo||y===d.hi).length,slip:`a day with exactly ${d.lo} or ${d.hi} km was counted`,say:`${d.lo} km and ${d.hi} km are not between ${d.lo} and ${d.hi}. Do not count them.`}]});
  }},
];
export default define(4,PATTERNS);
