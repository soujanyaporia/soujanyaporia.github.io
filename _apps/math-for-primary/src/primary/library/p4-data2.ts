import {define,type Pattern} from './define';
import {figure,table,rect,type FigureItem} from './figure';
import {NAMES,num} from '../core/kit';

/** Primary 4 data: types found by reading papers that no one had read before. */
const DAYS5=['Mon','Tue','Wed','Thu','Fri'],DAYS4=['Mon','Tue','Wed','Thu'];
const FULLDAY:Record<string,string>={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const same=(a:number[],b:number[])=>a.length===b.length&&a.every((x,i)=>x===b[i]);

/** Four small line graphs in a 2 by 2 block, each titled "Graph k". Values are in steps of `u`, drawn on a 0 to 10u scale.
 *  Coordinates are in screen-sized units because the figure's labels do not shrink. */
function lineOptions(label:string,options:number[][],u:number,xl:string[]){
 const items:FigureItem[]=[],W=116,H=46,n=options[0].length;
 options.forEach((vals,k)=>{
  const ox=(k%2)*160,oy=(1-Math.floor(k/2))*104;
  items.push({k:'text',at:[ox+W/2,oy+H+16],t:`Graph ${k+1}`,big:true});
  for(let j=1;j<=10;j++)items.push({k:'line',p:[[ox,oy+j*H/10],[ox+W,oy+j*H/10]],thin:true});
  items.push({k:'line',p:[[ox,oy+H],[ox,oy],[ox+W,oy]]});
  for(let j=0;j<=10;j+=5)items.push({k:'text',at:[ox-19,oy+j*H/10],t:String(j*u)});
  xl.forEach((t,i)=>items.push({k:'text',at:[ox+i*W/(n-1),oy-12],t}));
  items.push({k:'line',p:vals.map((v,i)=>[ox+i*W/(n-1),oy+v*H/10] as [number,number])});
  vals.forEach((v,i)=>items.push({k:'dot',at:[ox+i*W/(n-1),oy+v*H/10]}));
 });
 return figure(label,items);
}
const BARH=[14,26,38];
/** Two see-saws on top, four small bar graphs of three children below. Each graph is a list of names from the shortest bar to the tallest. */
function seesawFigure(label:string,beams:[string,string,boolean][],options:string[][]){
 const items:FigureItem[]=[],H=BARH[2],pitch=46,w=3*pitch;
 beams.forEach(([a,b,leftHeavy],j)=>{
  const ox=j*130+60,yl=leftHeavy?2:28,yr=leftHeavy?28:2;
  items.push({k:'poly',p:[[ox-7,0],[ox+7,0],[ox,16]],fill:'b'},{k:'line',p:[[ox-36,yl],[ox+36,yr]]},{k:'text',at:[ox-36,yl+14],t:a},{k:'text',at:[ox+36,yr+14],t:b});
 });
 options.forEach((order,k)=>{
  const ox=(k%2)*(w+20)-8,oy=-44-H-Math.floor(k/2)*(H+52);
  items.push({k:'text',at:[ox+w/2,oy+H+12],t:`Graph ${k+1}`,big:true},{k:'line',p:[[ox,oy+H],[ox,oy],[ox+w,oy]],thin:true});
  order.forEach((nm,i)=>items.push({k:'poly',p:rect(ox+12+i*pitch,oy,22,BARH[i]),fill:'a'},{k:'text',at:[ox+23+i*pitch,oy-13],t:nm}));
 });
 return figure(label,items);
}
/** Three see-saws only, for asking who is heaviest or lightest. */
function seesawRow(label:string,beams:[string,string,boolean][]){
 const items:FigureItem[]=[];
 beams.forEach(([a,b,leftHeavy],j)=>{
  const ox=j*130,yl=leftHeavy?2:28,yr=leftHeavy?28:2;
  items.push({k:'poly',p:[[ox-7,0],[ox+7,0],[ox,16]],fill:'b'},{k:'line',p:[[ox-36,yl],[ox+36,yr]]},{k:'text',at:[ox-36,yl+14],t:a},{k:'text',at:[ox+36,yr+14],t:b});
 });
 return figure(label,items);
}
const KIDS=NAMES.filter(n=>n!=='Daniel');

const PATTERNS:Pattern[]=[
 {id:'p4-d2-frequency-total',family:'read:p4-004',from:[17653,116011],title:'Total from how many pupils have each number',objective:'Multiply each value by how many have it and add the products, or work backwards from a total to a missing number.',skillIds:['P4.S.GRAPH.04','P4.S.GRAPH.01'],
  make:m=>{
   const th=m.r.pick([
    {thing:'pets',who:'pupils',per:'pupil',each:'has',ctx:'Each pupil in a class was asked how many pets they have at home.',ask:'How many pets do the pupils have altogether?',tot:(t:number)=>`Altogether, the pupils have ${t} pets.`,q:(k:number)=>`How many pupils have ${k} pets?`},
    {thing:'books',who:'children',per:'child',each:'borrowed',ctx:'Each child in a reading group borrowed some books from the library last week.',ask:'How many books did the children borrow altogether?',tot:(t:number)=>`Altogether, the children borrowed ${t} books.`,q:(k:number)=>`How many children borrowed ${k} books?`},
    {thing:'stickers',who:'pupils',per:'pupil',each:'got',ctx:'Each pupil in a class was given some stickers for good work.',ask:'How many stickers were given out altogether?',tot:(t:number)=>`Altogether, the pupils got ${t} stickers.`,q:(k:number)=>`How many pupils got ${k} stickers?`}]);
   const start=m.r.int(0,1),labels=[0,1,2,3,4].map(i=>String(start+i)),key=`Under each bar is the number of ${th.thing} each ${th.per} ${th.each}. The height of the bar is the number of ${th.who}.`;
   if(m.variant(2)===0){
    const s=m.r.pick([1,2]),f=m.until(()=>labels.map(()=>m.r.int(1,8)*s),x=>new Set(x).size>=4),prod=f.map((x,i)=>Number(labels[i])*x),total=sum(prod);
    return m.ask({ask:th.ask,answer:total,unit:th.thing,context:[`${th.ctx} The bar graph shows the answers.`,key],picture:bars(labels,f,s),
     clue:`A bar with height 5 over the label 3 means 5 ${th.who} each have 3. Find how many ${th.thing} that group has, for every bar. Then add.`,start:`For each bar, multiply the label by the height of the bar.`,
     steps:[[`Multiply the label by the height of the bar for each bar.`,labels.map((l,i)=>`${l} × ${f[i]} = ${prod[i]}`).join('; ')],['Add the products.',`${prod.join(' + ')} = ${num(total)}`]],
     slips:[{value:sum(f),slip:`the heights of the bars were added`,say:`The heights tell how many ${th.who} there are, not how many ${th.thing}. Multiply each height by its label first.`},{value:sum(labels.map(Number)),slip:'the labels were added',say:`Each bar stands for several ${th.who}. Multiply each label by the height of its bar.`}]});
   }
   const k=m.r.int(2,4),f=labels.map(()=>m.r.int(2,12)),prod=f.map((x,i)=>Number(labels[i])*x),total=sum(prod);
   const at=labels.indexOf(String(k)),ans=f[at],rest=prod[at],shown=total-rest;
   const row=f.map((x,i)=>i===at?'?':String(x));
   return m.ask({ask:th.q(k),answer:ans,unit:th.who,context:[`${th.ctx} The table shows how many ${th.who} had each number. The number of ${th.who} with ${k} ${th.thing} is not shown.`,th.tot(total)],
    picture:table(`A table of the number of ${th.thing} and the number of ${th.who}; the entry for ${k} ${th.thing} is shown as ?`,[`Number of ${th.thing}`,...labels],[[`Number of ${th.who}`,...row]]),
    clue:`First find the ${th.thing} that belong to the ${th.who} whose numbers are shown. What is left of the total belongs to the missing group.`,start:`For each number that is shown, multiply the number of ${th.thing} by the number of ${th.who}.`,
    steps:[[`Find the ${th.thing} of the groups that are shown.`,labels.map((l,i)=>i===at?'':`${l} × ${f[i]} = ${prod[i]}`).filter(Boolean).join('; ')],['Take them away from the total.',`${num(total)} − ${num(shown)} = ${num(rest)}`],[`Each of the missing ${th.who} has ${k}, so divide.`,`${num(rest)} ÷ ${k} = ${ans}`]],
    slips:[{value:rest,slip:`the ${th.thing} of the missing group were not shared among them`,say:`That is the number of ${th.thing} that the missing group has. Each one has ${k}, so divide.`}]});
  }},
 {id:'p4-d2-which-line-graph',family:'read:p4-005',from:[9421,59104],title:'Which line graph shows the information',objective:'Work out the value for each time or day from a list or from the changes, then pick the line graph that matches every point.',skillIds:['P4.S.GRAPH.02','P4.S.GRAPH.04'],
  make:m=>{
   const hours=m.variant(2)===1,u=m.r.pick(hours?[10,20]:[10,20,50]),xl=hours?['8','9','10','11','12']:['M','Tu','W','Th','F'];
   let base:number[],ctx:string[],steps:[string,string][],clue:string,start:string;
   const thing=m.r.pick(['customers at a drinks stall','visitors to a library','cups of tea sold at a school fair']);
   if(!hours){
    base=m.until(()=>[0,1,2,3,4].map(()=>m.r.int(2,9)),x=>new Set(x).size>=3&&Math.max(...x)-Math.min(...x)>=3);
    ctx=[`The table shows the number of ${thing} from Monday to Friday.`,DAYS5.map((d,i)=>`${FULLDAY[d]}: ${base[i]*u}`).join(', ')+'.','In the graphs, M is Monday, Tu is Tuesday, W is Wednesday, Th is Thursday and F is Friday.'];
    steps=[['Read the number for each day, then check each graph one day at a time.',DAYS5.map((d,i)=>`${d} ${base[i]*u}`).join(', ')]];
    clue='Read each number in the table. Then check the points of each graph one by one. A graph with a single wrong point is not the answer.';start=`Find the point for ${FULLDAY.Mon} on every graph. Does it match ${base[0]*u}?`;
   }else{
    const unit=m.r.pick(['ℓ']),first=m.r.int(2,6);
    const ch=m.until(()=>[0,0,0,0].map(()=>m.r.int(-3,3)),x=>{let v=first;const all=[v];for(const d of x){v+=d;all.push(v);}return all.every(a=>a>=1&&a<=9)&&new Set(all).size>=3&&x.includes(0)&&x.some(d=>d>0)&&x.some(d=>d<0);});
    base=[first];for(const d of ch)base.push(base[base.length-1]+d);
    ctx=[`A tank had ${first*u} ${unit} of water at 8 a.m. After that, the amount of water changed every hour. The graphs show the amount from 8 a.m. to 12 noon.`,ch.map((d,i)=>`${9+i} a.m.: ${d>0?`up by ${d*u}`:d<0?`down by ${-d*u}`:'no change'}`).join('; ').replace('12 a.m.','12 noon')+'.'];
    steps=[['Start with the amount at 8 a.m. and change it each hour.',base.map((v,i)=>`${8+i} → ${v*u}`).join(', ').replace('12 →','12 noon →')]];
    clue='Work out the amount of water at each hour by adding or taking away the change. Then check the points of each graph one by one.';start=`The tank had ${first*u} ${unit} at 8 a.m. Work out the amount at 9 a.m. and at the hours after.`;
   }
   const pool:number[][]=[];const add=(a:number[])=>{if(!same(a,base)&&a.every(x=>x>=1&&x<=9)&&!pool.some(p=>same(p,a)))pool.push(a);};
   for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const a=[...base];[a[i],a[j]]=[a[j],a[i]];add(a);}
   for(let i=0;i<5;i++)for(const d of [-2,-1,1,2]){const a=[...base];a[i]+=d;add(a);}
   add([...base].reverse());
   const wrong=m.r.shuffle(pool).slice(0,3),right=m.r.int(0,3),opts=[...wrong];opts.splice(right,0,base);
   const names=opts.map((_,i)=>`Graph ${i+1}`),label=`Four line graphs, each on a scale from 0 to ${10*u}, with points ${hours?'at 8, 9, 10, 11 and 12 o’clock':'for Monday (M), Tuesday (Tu), Wednesday (W), Thursday (Th) and Friday (F)'}. ${opts.map((o,i)=>`Graph ${i+1}: ${o.map(v=>v*u).join(', ')}.`).join(' ')}`;
   return m.choose({ask:'Which graph shows the information correctly?',answer:names[right],context:ctx,picture:lineOptions(label,opts,u,xl),clue,start,
    steps:[...steps,['Check the points of each graph. Only one graph matches at every point.',`${names[right]}`]]},names.filter((_,i)=>i!==right),4);
  }},
 {id:'p4-d2-two-series-table',family:'read:p4-007',from:[94741,34932],title:'Compare two rows of a table, one category at a time',objective:'Read two numbers for each category and find where one is greater, where they are equal, the biggest gap or the biggest total.',skillIds:['P4.S.GRAPH.04','P4.S.GRAPH.01'],
  make:m=>{
   const kind=m.variant(5),th=m.r.pick([
    {cats:DAYS4,cat:'day',a:'Chocolate cakes',b:'Mango cakes',intro:'The table shows how many chocolate cakes and how many mango cakes a shop sold on four days.',more:(x:string,y:string)=>`On which day were more ${y.toLowerCase()} sold than ${x.toLowerCase()}?`,same:'On which day were the same number of chocolate cakes and mango cakes sold?',most:'On which day were the most cakes sold altogether?',gap:'On which day was the difference between the numbers of chocolate cakes and mango cakes sold the greatest?',twice:(x:string,y:string)=>`On which day were twice as many ${y.toLowerCase()} sold as ${x.toLowerCase()}?`,head:'Number sold'},
    {cats:['Bubble tea','Fruit juice','Milk','Soft drink'],cat:'drink',a:'Boys',b:'Girls',intro:'The table shows how many boys and how many girls chose each kind of drink.',more:(x:string,y:string)=>`Which drink did more ${y.toLowerCase()} than ${x.toLowerCase()} choose?`,same:'Which drink was chosen by the same number of boys and girls?',most:'Which drink was chosen by the most pupils altogether?',gap:'For which drink was the difference between the numbers of boys and girls the greatest?',twice:(x:string,y:string)=>`Which drink was chosen by twice as many ${y.toLowerCase()} as ${x.toLowerCase()}?`,head:'Kind of drink'}]);
   const sw=m.r.int(0,1)===1,[X,Y]=sw?[th.b,th.a]:[th.a,th.b],n=4;
   const d=m.until(()=>{const a=Array.from({length:n},()=>m.r.int(2,12)*5),b=Array.from({length:n},()=>m.r.int(2,12)*5);
    return {a,b};},x=>{
     const A=x.a,B=x.b,cnt=(f:(i:number)=>boolean)=>A.filter((_,i)=>f(i)).length;
     if(kind===0)return cnt(i=>B[i]>A[i])===1;
     if(kind===1){const t=A.map((v,i)=>v+B[i]),mx=Math.max(...t);return t.filter(v=>v===mx).length===1;}
     if(kind===2)return cnt(i=>A[i]===B[i])===1;
     if(kind===3){const g=A.map((v,i)=>Math.abs(v-B[i])),mx=Math.max(...g);return g.filter(v=>v===mx).length===1&&mx>=15;}
     return cnt(i=>B[i]===2*A[i])===1;});
   // rows: first row is X, second is Y
   const rowX=d.a,rowY=d.b;
   const cats=th.cats;
   let idx:number,ask:string,steps:[string,string][],clue:string,start:string;
   if(kind===0){idx=rowX.findIndex((v,i)=>rowY[i]>v);ask=th.more(X,Y);clue=`Compare the two numbers for each ${th.cat}. Look for the one where the second row is greater than the first.`;start=`Go along the table one ${th.cat} at a time. Compare the ${Y.toLowerCase()} with the ${X.toLowerCase()}.`;steps=[[`Compare ${Y.toLowerCase()} with ${X.toLowerCase()} for each ${th.cat}.`,cats.map((c,i)=>`${c}: ${Y.toLowerCase()} ${rowY[i]}, ${X.toLowerCase()} ${rowX[i]}`).join('; ')],[`Only one ${th.cat} has more ${Y.toLowerCase()}.`,cats[idx]]];}
   else if(kind===1){const t=rowX.map((v,i)=>v+rowY[i]);idx=t.indexOf(Math.max(...t));ask=th.most;clue=`Add the two numbers for each ${th.cat}. Then find the greatest total.`;start=`Add the two numbers for ${cats[0]}. Do the same for the other ${th.cat}s.`;steps=[[`Add the two numbers for each ${th.cat}.`,cats.map((c,i)=>`${c}: ${rowX[i]} + ${rowY[i]} = ${t[i]}`).join('; ')],['Pick the greatest total.',cats[idx]]];}
   else if(kind===2){idx=rowX.findIndex((v,i)=>v===rowY[i]);ask=th.same;clue='Look for the column where the two numbers are exactly the same.';start=`Compare the two numbers for each ${th.cat}.`;steps=[[`Compare the two numbers for each ${th.cat}.`,cats.map((c,i)=>`${c}: ${X.toLowerCase()} ${rowX[i]}, ${Y.toLowerCase()} ${rowY[i]}`).join('; ')],['Only one pair is equal.',cats[idx]]];}
   else if(kind===3){const g=rowX.map((v,i)=>Math.abs(v-rowY[i]));idx=g.indexOf(Math.max(...g));ask=th.gap;clue='Take the smaller number from the greater one for each category. Then find the biggest difference.';start=`Find the difference between the two numbers for ${cats[0]}. Do the same for the others.`;steps=[[`Find the difference for each ${th.cat}.`,cats.map((c,i)=>`${c}: ${Math.max(rowX[i],rowY[i])} − ${Math.min(rowX[i],rowY[i])} = ${g[i]}`).join('; ')],['Pick the greatest difference.',cats[idx]]];}
   else{idx=rowY.findIndex((v,i)=>v===2*rowX[i]);ask=th.twice(X,Y);clue=`Double the number in the first row for each ${th.cat}. See which one matches the number in the second row.`;start=`Double the ${X.toLowerCase()} for ${cats[0]}. Is it equal to the ${Y.toLowerCase()}?`;steps=[[`Double the ${X.toLowerCase()} and compare with the ${Y.toLowerCase()}.`,cats.map((c,i)=>`${c}: 2 × ${rowX[i]} = ${2*rowX[i]}, ${Y.toLowerCase()} ${rowY[i]}`).join('; ')],['Only one matches.',cats[idx]]];}
   return m.choose({ask,answer:cats[idx],context:[th.intro],picture:table(`${th.head} for ${cats.join(', ')}: first row ${X}, second row ${Y}`,[th.head,...cats],[[X,...rowX],[Y,...rowY]]),clue,start,steps},cats.filter((_,i)=>i!==idx),4);
  }},
 {id:'p4-d2-flat-line',family:'read:p4-038',from:[12610,12615],title:'The flat part of a line graph',objective:'Find where a line graph is flat, meaning nothing changes, and use it to find a period of rest or the change between two times.',skillIds:['P4.S.GRAPH.02'],
  make:m=>{
   const times=['0800','0900','1000','1100','1200','1300'],v=m.variant(3),fuel=m.r.int(0,1)===0,s=m.r.pick([5,10]);
   // The rest is on the way: the line rises again after the flat part.
   const len=v===1?1:m.r.int(1,2),at=m.r.int(1,4-len),nm=m.r.pick(NAMES);
   const g=m.until(()=>times.slice(1).map((_,i)=>i>=at&&i<at+len?0:m.r.int(1,3)),x=>{const total=sum(x);return total<=10&&(!fuel||total<=8);});
   const vals:number[]=[];if(fuel){let t=sum(g)+m.r.int(1,2);vals.push(t);for(const d of g){t-=d;vals.push(t);}}else{let t=0;vals.push(0);for(const d of g){t+=d;vals.push(t);}}
   const val=vals.map(x=>x*s),flat=g.map((d,i)=>d===0?i:-1).filter(i=>i>=0);
   const ctx=fuel?['A car was filled with petrol and driven. It used petrol only while it was moving.',`The line graph shows the amount of petrol in the tank from ${times[0]} to ${times[5]}.`]:[`${nm} cycled from home and stopped to rest on the way.`,`The line graph shows how far ${nm} was from home from ${times[0]} to ${times[5]}.`];
   const unit=fuel?'ℓ':'km',pic=bars(times,val,s,true);
   if(v===0){
    const i=m.r.int(0,flat[0]),j=m.r.int(flat[flat.length-1]+1,5),ans=Math.abs(val[i]-val[j]);
    return m.ask({ask:fuel?`How much petrol was used from ${times[i]} to ${times[j]}?`:`How far did ${nm} cycle from ${times[i]} to ${times[j]}?`,answer:ans,unit,context:ctx,picture:pic,
     clue:'Read the graph at the two times. Take the smaller reading away from the greater one. A flat part of the line changes nothing.',start:`Read the graph at ${times[i]} and at ${times[j]}.`,
     steps:[[`Read the graph at ${times[i]} and at ${times[j]}.`,`${val[i]} ${unit} and ${val[j]} ${unit}`],[fuel?'The petrol used is the amount that went down.':'The distance cycled is the amount that went up.',`${Math.max(val[i],val[j])} − ${Math.min(val[i],val[j])} = ${ans} ${unit}`]],
     slips:[{value:val[i],slip:'the reading at the first time was given',say:'That is the reading at the first time. Take the two readings away from each other.'},{value:val[j],slip:'the reading at the second time was given',say:'That is the reading at the second time. Take the two readings away from each other.'}]});
   }
   if(v===1){
    const f=flat[0],intervals=times.slice(0,5).map((t,i)=>`${t} to ${times[i+1]}`),rightOne=intervals[f];
    return m.choose({ask:fuel?'During which hour was the car not moving?':`During which hour was ${nm} resting?`,answer:rightOne,context:ctx,picture:pic,
     clue:'When nothing is happening, the amount does not change, so the line is flat.',start:'Look for the part of the line that stays level from one hour to the next.',
     steps:[['Find the part where the line is flat.',`The line stays at ${val[f]} ${unit}`],['Read the two times at the ends of that part.',rightOne]]},intervals.filter((_,i)=>i!==f),4);
   }
   const ans=flat.length*60;
   return m.ask({ask:fuel?'For how many minutes was the car not moving?':`For how many minutes was ${nm} resting?`,answer:ans,unit:'minutes',context:ctx,picture:pic,
    clue:'The line is flat when nothing changes. Each step along the bottom is one hour.',start:'Find the flat part of the line. How many hours is it from its start to its end?',
    steps:[['Find the part where the line is flat and count the hours.',`${flat.length} ${flat.length===1?'hour':'hours'}`],['Change hours to minutes.',`${flat.length} × 60 = ${ans} minutes`]],
    slips:[{value:flat.length,slip:'hours were given',say:'That is the number of hours. The question asks for minutes. 1 hour = 60 minutes.'}]});
  }},
 {id:'p4-d2-seesaw-order-graph',family:'read:p4-039',from:[115382,115384],title:'Masses from see-saws, then the graph',objective:'Use see-saw pictures to put children in order of mass, then choose the bar graph whose bars follow that order or name the heaviest or lightest child.',skillIds:['P4.S.GRAPH.01','P3.S.GRAPH.01'],
  make:m=>{
   const four=m.variant(2)===1,k=four?4:3,kids=m.r.shuffle(KIDS).slice(0,k),light:string[]=[...kids]; // light[0] lightest ... light[k-1] heaviest
   const pairs=Array.from({length:k-1},(_,i)=>[light[i],light[i+1]] as [string,string]);
   const beams=m.r.shuffle(pairs).map(([lo,hi])=>{const heavyLeft=m.r.int(0,1)===0;return (heavyLeft?[hi,lo,true]:[lo,hi,false]) as [string,string,boolean];});
   const seeLabel=`${beams.length} see-saws. ${beams.map(([a,b,lh],i)=>`See-saw ${i+1}: ${a} on the left and ${b} on the right; the ${lh?'left':'right'} end is lower.`).join(' ')}`;
   const stepsT:[string,string][]=pairs.map(([lo,hi])=>[`The lower end is heavier, so ${hi} is heavier than ${lo}.`,`${lo} < ${hi}`]);
   const intro=`${four?'Four':'Three'} children compared how heavy they were on see-saws.`;
   if(four){
    const heavy=m.r.int(0,1)===0,ans=heavy?light[k-1]:light[0];
    return m.choose({ask:heavy?'Who is the heaviest of the four children?':'Who is the lightest of the four children?',answer:ans,context:[intro],picture:seesawRow(seeLabel,beams),
     clue:'On a see-saw, the heavier child is on the lower end. Put all the comparisons together to get one order.',start:'Look at each see-saw and write down who is heavier. Then join the facts into one list from lightest to heaviest.',
     steps:[...stepsT,['Join them into one order from lightest to heaviest.',light.join(' < ')],[heavy?'The heaviest is at the end of the list.':'The lightest is at the start of the list.',ans]]},light.filter(x=>x!==ans),4);
   }
   const perms=(a:string[]):string[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
   const all=perms(light).filter(p=>!same(p.map(x=>light.indexOf(x)),light.map((_,i)=>i)));
   const wrong=m.r.shuffle(all).slice(0,3),right=m.r.int(0,3),opts=[...wrong];opts.splice(right,0,light);
   const names=opts.map((_,i)=>`Graph ${i+1}`),label=`${seeLabel} Four bar graphs. ${opts.map((o,i)=>`Graph ${i+1} has bars for ${o.join(', ')} in that order, from the shortest bar to the tallest.`).join(' ')}`;
   return m.choose({ask:'Which graph best shows the masses of the children?',answer:names[right],context:[intro],picture:seesawFigure(label,beams,opts),
    clue:'On a see-saw, the heavier child is on the lower end. Put all the comparisons together to get one order. A taller bar means a heavier child.',start:'Look at each see-saw and write down who is heavier. Then join the facts into one list from lightest to heaviest.',
    steps:[...stepsT,['Join them into one order from lightest to heaviest.',light.join(' < ')],['Pick the graph whose bars rise in that order.',names[right]]]},names.filter((_,i)=>i!==right),4);
  }},
 {id:'p4-d2-running-height',family:'read:p4-083',from:[18766],title:'Height at the end of a week from a graph of growth',objective:'Use a bar graph of how much a plant grew each week, with one known height, to find its height at another time.',skillIds:['P4.S.GRAPH.01','P3.S.GRAPH.01'],
  make:m=>{
   const s=m.r.pick([2,5]),weeks=['Week 1','Week 2','Week 3','Week 4'],inc=m.until(()=>weeks.map(()=>m.r.int(1,5)*s),x=>new Set(x).size>=3),h0=m.r.int(2,15),v=m.variant(3);
   const k=m.r.int(1,3),upTo=(n:number)=>h0+sum(inc.slice(0,n)),thing=m.r.pick(['plant','seedling','sunflower']);
   const base=`A ${thing} was measured at the start of Week 1. The bar graph shows how much its height went up in each week, not its height.`;
   if(v===0){
    const F=upTo(4),ans=upTo(k);
    return m.ask({ask:`How tall was the ${thing} at the end of Week ${k}?`,answer:ans,unit:'cm',context:[base,`At the end of Week 4 the ${thing} was ${F} cm tall.`],picture:bars(weeks,inc,s),
     clue:'The bars show how much it grew. Take away the growth of the later weeks from the height at the end of Week 4.',start:`Read how much the ${thing} grew after Week ${k}, up to the end of Week 4.`,
     steps:[[`Add the growth in the weeks after Week ${k}.`,k===3?`${inc[3]} cm`:`${inc.slice(k).join(' + ')} = ${sum(inc.slice(k))} cm`],['Take it away from the height at the end of Week 4.',`${F} − ${sum(inc.slice(k))} = ${ans} cm`]],
     slips:[{value:inc[k-1],slip:'the bar was read as the height',say:`That is how much it grew in Week ${k}. The graph does not show the height itself.`},{value:F-sum(inc.slice(0,k)),slip:'the early weeks were taken away instead of the later ones',say:`To go back from the end of Week 4 to the end of Week ${k}, take away the growth in Weeks ${k+1} to 4.`}]});
   }
   if(v===1){
    const F=upTo(4);
    return m.ask({ask:`How tall was the ${thing} at the start of Week 1?`,answer:h0,unit:'cm',context:[base,`At the end of Week 4 the ${thing} was ${F} cm tall.`],picture:bars(weeks,inc,s),
     clue:'Its height at the end is its first height plus all the growth. Take all the growth away from the final height.',start:'Add up the growth in all 4 weeks.',
     steps:[['Add the growth in all 4 weeks.',`${inc.join(' + ')} = ${sum(inc)} cm`],['Take it away from the height at the end of Week 4.',`${F} − ${sum(inc)} = ${h0} cm`]],
     slips:[{value:sum(inc),slip:'the total growth was given',say:'That is only how much it grew. Take it away from the height at the end of Week 4.'}]});
   }
   const ans=upTo(k+1);
   return m.ask({ask:`How tall was the ${thing} at the end of Week ${k+1}?`,answer:ans,unit:'cm',context:[base,`At the start of Week 1 the ${thing} was ${h0} cm tall.`],picture:bars(weeks,inc,s),
    clue:'Start with the first height. Add the growth of each week, one week at a time, up to the week asked.',start:`Add the growth in Week 1 to Week ${k+1} together.`,
    steps:[[`Add the growth from Week 1 to Week ${k+1}.`,`${inc.slice(0,k+1).join(' + ')} = ${sum(inc.slice(0,k+1))} cm`],['Add it to the first height.',`${h0} + ${sum(inc.slice(0,k+1))} = ${ans} cm`]],
    slips:[{value:sum(inc.slice(0,k+1)),slip:'the first height was left out',say:`The ${thing} was already ${h0} cm tall at the start. Add that too.`},{value:inc[k],slip:'the bar was read as the height',say:'The bar shows only the growth in that week.'}]});
  }},
 {id:'p4-d2-in-both-groups',family:'read:p4-084',from:[113658],title:'Pupils who joined both clubs',objective:'When every pupil is in at least one of two groups, add the two group sizes and take away the total to find how many are in both.',skillIds:['P4.S.GRAPH.04','P3.S.AS.01'],
  make:m=>{
   const pair=m.r.pick([['Chess','Art'],['Swimming','Badminton'],['Choir','Drama'],['Robotics','Reading']]),[A,B]=m.r.int(0,1)?[pair[1],pair[0]]:pair,cls=m.r.pick(['4A','4B','4C','4D']);
   const oa=m.r.int(4,15),ob=m.r.int(4,15),both=m.r.int(3,12),N=oa+ob+both,a=oa+both,b=ob+both,v=m.variant(3);
   const intro=`There are ${N} pupils in Primary ${cls}. Every pupil joined at least one of the two clubs.`;
   const pic=(x:string,y:string)=>table('The number of pupils who joined each club',['Club','Number of pupils'],[[`${A} club`,x],[`${B} club`,y]]);
   if(v===0)return m.ask({ask:`How many pupils joined both clubs?`,answer:both,unit:'pupils',context:[intro,'The table shows how many pupils joined each club.'],picture:pic(String(a),String(b)),
    clue:'Add the two club numbers. A pupil who joined both clubs has been counted twice, so the total is more than the number of pupils.',start:`Add ${a} and ${b}. Compare with ${N}.`,
    steps:[['Add the two club numbers.',`${a} + ${b} = ${a+b}`],['The extra is the pupils counted twice.',`${a+b} − ${N} = ${both}`]],
    slips:[{value:a+b,slip:'the two club numbers were added only',say:'Pupils in both clubs were counted twice. Compare the sum with the number of pupils.'},{value:Math.abs(a-b),slip:'the two club numbers were subtracted',say:'Add the two club numbers, then take away the number of pupils.'}]});
   if(v===1)return m.ask({ask:`How many pupils joined only the ${A} club?`,answer:oa,unit:'pupils',context:[intro,'The table shows how many pupils joined each club.'],picture:pic(String(a),String(b)),
    clue:'First find how many joined both clubs. Then take them away from the number in the club.',start:`Add ${a} and ${b}, then compare with ${N} to find how many were counted twice.`,
    steps:[['Find the pupils in both clubs.',`${a} + ${b} − ${N} = ${both}`],[`Take them away from the ${A} club.`,`${a} − ${both} = ${oa}`]],
    slips:[{value:both,slip:'the number in both clubs was given',say:`That is the number who joined both. Take it away from the ${A} club number.`},{value:a,slip:`the whole ${A} club was given`,say:`The ${A} club includes the pupils who also joined the other club. Take them away.`}]});
   return m.ask({ask:`How many pupils joined the ${A} club?`,answer:a,unit:'pupils',context:[intro,`${both} pupils joined both clubs. The number who joined the ${A} club is not shown in the table.`],picture:pic('?',String(b)),
    clue:`Pupils who joined only the ${B} club are not in the ${A} club. Everyone else is.`,start:`Find how many pupils joined only the ${B} club.`,
    steps:[[`Take the pupils who joined both away from the ${B} club.`,`${b} − ${both} = ${ob}`],[`All the other pupils joined the ${A} club.`,`${N} − ${ob} = ${a}`]],
    slips:[{value:N-b,slip:`the pupils in both clubs were forgotten`,say:`Some pupils joined both clubs, so they are in the ${A} club too. Add them back.`},{value:oa,slip:`only those in the ${A} club alone were given`,say:`The ${A} club also has the pupils who joined both clubs.`}]});
  }},
 {id:'p4-d2-smudged-table-total',family:'read:p4-085',from:[8583],title:'A smudged table and a clue about the total',objective:'Use a clue about the total number, such as its smallest or greatest possible value, to find an entry that cannot be read.',skillIds:['P4.S.GRAPH.04','P4.S.WN.02'],
  make:m=>{
   const kind=m.variant(4),cols=m.r.shuffle(['Yellow','Green','Blue','Red','Purple','Orange']).slice(0,4),asked=cols[3];
   const L=m.r.int(8,12)*10;let T:number,cond:string,steps:string;
   const M=m.r.pick([6,7,8,9]);
   if(kind===0){T=L+2;cond=`The total number of pupils is an even number greater than ${L}. It is the smallest number that fits.`;steps=`The smallest even number greater than ${L} is ${T}.`;}
   else if(kind===1){T=L-1;cond=`The total number of pupils is an odd number less than ${L}. It is the greatest number that fits.`;steps=`The greatest odd number less than ${L} is ${T}.`;}
   else if(kind===2){T=(Math.floor(L/M)+1)*M;cond=`The total number of pupils is a multiple of ${M} that is greater than ${L}. It is the smallest number that fits.`;steps=`The smallest multiple of ${M} greater than ${L} is ${T}.`;}
   else{const k=Math.ceil((L-20)/M);T=k*M;const lo=T-m.r.int(1,M-2),hi=T+m.r.int(1,M-2);cond=`The total number of pupils is a multiple of ${M} between ${lo} and ${hi}.`;steps=`The only multiple of ${M} between ${lo} and ${hi} is ${T}.`;}
   const x=m.r.int(5,Math.min(30,T-40)),K=T-x,e=m.until(()=>{const a=m.r.int(10,45),b=m.r.int(10,45);return [a,b,K-a-b];},y=>y[2]>=10&&y[2]<=45&&new Set(y).size===3);
   return m.ask({ask:`How many pupils like ${asked.toLowerCase()}?`,answer:x,unit:'pupils',context:['The table shows the colours that some pupils like. Ink has smudged two numbers: the number for '+asked.toLowerCase()+' and the total.',cond],
    picture:table(`A table of colours and the number of pupils who like them; the numbers for ${asked} and for the total are smudged`,['Colour','Number of pupils'],[[cols[0],e[0]],[cols[1],e[1]],[cols[2],e[2]],[asked,'smudged'],['Total','smudged']]),
    clue:'Use the clue to find the total number of pupils. Then take away the numbers that you can read.',start:'First find the total. Which numbers fit the clue?',
    steps:[['Use the clue to find the total.',steps],['Add the numbers that can be read.',`${e.join(' + ')} = ${K}`],[`Take them away from the total.`,`${T} − ${K} = ${x}`]],
    slips:[{value:K,slip:'the sum of the numbers shown was given',say:`That is the number of pupils who like the other colours. Take it away from the total.`},{value:T,slip:'the total was given',say:`That is the total. Take away the pupils who like the other colours.`}]});
  }},
 {id:'p4-d2-equal-money-three',family:'read:p4-086',from:[113847],title:'Three children share their money equally',objective:'Add three amounts read from a bar graph, share the total equally, and find how much the child with the most gives away.',skillIds:['P4.S.GRAPH.01','P4.S.MD.03'],
  make:m=>{
   const names=m.r.shuffle(NAMES).slice(0,3),su=m.r.pick([2,5,10]),S=m.r.int(4,8),v=m.variant(3);
   const d=m.until(()=>{const b=m.r.int(1,S-1),c=m.r.int(1,S-1),a=3*S-b-c;return {a,b,c};},x=>x.b!==x.c&&x.a<=14&&x.a>S+1);
   const units=m.r.shuffle([d.a,d.b,d.c]),vals=units.map(x=>x*su),hi=units.indexOf(d.a),lo=m.r.pick([0,1,2].filter(i=>i!==hi)),share=S*su,gap=d.a*su-share;
   const tail=`${names[hi]} gives some money to the other two children so that all three have the same amount.`;
   const base='The bar graph shows how much money each of three children has.';
   const pic=bars(names,vals,su);
   if(v===0)return m.ask({ask:`How much money does ${names[hi]} give away altogether?`,answer:gap,unit:'dollars',context:[base,tail],picture:pic,
    clue:'Find the total, then share it equally among the three children. The one with the most gives away the extra.',start:'Add the three amounts.',
    steps:[['Add the three amounts.',`${vals.join(' + ')} = ${sum(vals)}`],['Share the total equally among 3.',`${sum(vals)} ÷ 3 = ${share}`],[`${names[hi]} keeps this much and gives away the rest.`,`${vals[hi]} − ${share} = ${gap}`]],
    slips:[{value:share,slip:'the equal share was given',say:`That is how much each child has in the end. ${names[hi]} gives away the extra.`},{value:vals[hi]-Math.min(...vals),slip:'the gap to the child with the least was given',say:'Find the amount all three will have in the end. Then see how much more than this the child gives away.'}]});
   if(v===1){const need=share-vals[lo];return m.ask({ask:`How much money does ${names[hi]} give to ${names[lo]}?`,answer:need,unit:'dollars',context:[base,tail],picture:pic,
    clue:`Find how much each child will have in the end. Then find how much more ${names[lo]} needs to reach it.`,start:'Add the three amounts and share the total equally.',
    steps:[['Add the three amounts.',`${vals.join(' + ')} = ${sum(vals)}`],['Share the total equally among 3.',`${sum(vals)} ÷ 3 = ${share}`],[`${names[lo]} needs the difference.`,`${share} − ${vals[lo]} = ${need}`]],
    slips:[{value:gap,slip:`the amount given to both children was given`,say:`That is the total ${names[hi]} gives away. The question asks only about ${names[lo]}.`},{value:share,slip:'the equal share was given',say:`That is how much ${names[lo]} will have in the end. Find how much more ${names[lo]} needs.`}]});}
   return m.ask({ask:'How much money does each child have in the end?',answer:share,unit:'dollars',context:[base,tail],picture:pic,
    clue:'The three children end with equal amounts, and the total does not change.',start:'Add the three amounts.',
    steps:[['Add the three amounts.',`${vals.join(' + ')} = ${sum(vals)}`],['Share the total equally among 3.',`${sum(vals)} ÷ 3 = ${share}`]],
    slips:[{value:sum(vals),slip:'the total was given',say:'That is the money of all three children. Share it equally among the 3 children.'},{value:Math.max(...vals),slip:'the greatest amount was given',say:'The child with the most gives some away, so each child ends with less than that.'}]});
  }},
];
export default define(4,PATTERNS);
