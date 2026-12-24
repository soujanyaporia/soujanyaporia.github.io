import {define,type Pattern} from './define';
import {figure,rect,polar,type FigureItem} from './figure';
import {two,num,plain,NAMES,type Slip} from '../core/kit';

const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const ANGLE='P3.S.ANGLE.02',PERIM='P3.S.AREA.02',AREA='P3.S.AREA.03',TIME='P3.S.TIME.02',REM='P3.S.MD.02',MUL='P3.S.MD.03',DIV='P3.S.MD.04',AS='P3.S.AS.02',MONEY='P3.S.MONEY.01';
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const clock=(h:number,mm:number)=>`${h%12||12}${mm?'.'+String(mm).padStart(2,'0'):''} ${h<12?'a.m.':'p.m.'}`;
const money=(x:number)=>x.toFixed(2);

const PATTERNS:Pattern[]=[
 {id:'p3-order-angles',family:'angles:F001',from:[7706],title:'Put angles in order of size',objective:'Compare the openings of several angles and list them from the largest to the smallest, or the other way round.',skillIds:[ANGLE],
  make:m=>{
   const up=m.variant(2)===1,
    angles=m.until(()=>Array.from({length:4},()=>m.r.int(5,32)*5),a=>{const t=[...a].sort((x,y)=>x-y);return t.every((x,i)=>!i||x-t[i-1]>=20);}),
    lens=angles.map(()=>m.r.int(15,22)/10),items:FigureItem[]=[];
   angles.forEach((th,i)=>{
    const x=i*5,base=90-th/2+m.r.int(-10,10),a=polar([x,0],lens[i],base),b=polar([x,0],lens[i],base+th);
    items.push({k:'line',p:[a,[x,0],b]},{k:'angle',at:[x,0],a,b},{k:'text',at:[x,-.9],t:'ABCD'[i]});
   });
   const order=[0,1,2,3].sort((p,q)=>up?angles[p]-angles[q]:angles[q]-angles[p]),name=(o:number[])=>o.map(i=>'ABCD'[i]).join(', '),rev=[...order].reverse(),
    swap=(o:number[],i:number)=>{const c=[...o];[c[i],c[i+1]]=[c[i+1],c[i]];return c;};
   return m.choose({ask:`List the angles from the ${up?'smallest':'largest'} to the ${up?'largest':'smallest'}.`,answer:name(order),
    picture:figure('Four angles A, B, C and D, drawn side by side. Each is shown by two lines meeting at a point, with a small arc.',items),
    clue:'The size of an angle is how wide it opens. The length of the lines does not matter.',start:`Find the angle that opens ${up?'least':'most'}. Then find the one that opens ${up?'most':'least'}.`,
    steps:[['Look at how wide each angle opens, not at how long the lines are.'],[`The angle that opens ${up?'least':'most'} comes first.`,name([order[0]])],['Order the rest in the same way.',name(order)]],
    slips:[s(name(rev),'the order was the wrong way round',`That list starts with the wrong end. You need the ${up?'smallest':'largest'} first.`)]},[name(rev),name(swap(order,0)),name(swap(order,2))]);
  }},
 {id:'p3-times-as-many-difference',family:'ratio:F007',from:[34374],title:'Times as many, and how many more',objective:'Use the number of times as many and the difference between two amounts to find one amount or both together.',skillIds:[MUL,DIV],
  make:m=>{
   const [A,B]=two(m.r),k=m.r.int(3,6),u=m.r.int(4,19),d=(k-1)*u,v=m.variant(3),noun=m.r.pick(['marbles','stickers','stamps','beads','cards','coins']);
   const ask=['How many '+noun+' does '+A+' have?','How many '+noun+' does '+B+' have?','How many '+noun+' do they have altogether?'][v],ans=[k*u,u,(k+1)*u][v];
   return m.ask({ask,answer:ans,unit:noun,context:[`${A} has ${k} times as many ${noun} as ${B}.`,`${A} has ${d} more ${noun} than ${B}.`],
    picture:undefined,clue:`Let ${B}'s ${noun} be 1 unit. Then ${A}'s are ${k} units. The difference is some units.`,start:`${A} has ${k} units and ${B} has 1 unit. How many units is ${d} ${noun}?`,
    steps:[['Draw 1 unit for '+B+' and '+k+' units for '+A+'.'],['Find the units in the difference.',`${k} − 1 = ${k-1} units`],['Find 1 unit.',`${d} ÷ ${k-1} = ${u}`],...(v===0?[[`${A} has ${k} units.`,`${k} × ${u} = ${k*u}`] as [string,string]]:v===1?[[`${B} has 1 unit.`,`1 unit = ${u}`] as [string,string]]:[[`Together they have ${k+1} units.`,`${k+1} × ${u} = ${(k+1)*u}`] as [string,string]]),],
    slips:[s(d,'the difference was given as the answer',`${d} is how many more ${A} has. First find what 1 unit is.`),s(d/k,'the difference was divided by the number of times',`The difference is ${k-1} units, not ${k}. Divide by ${k-1}.`)]});
  }},
 {id:'p3-equal-perimeter-pair',family:'area-perimeter:F001',from:[18163],title:'Which two figures have the same perimeter?',objective:'Find the perimeter of each rectangle or square from its sides and pick the two that are equal.',skillIds:[PERIM],
  make:m=>{
   const sq=m.variant(2)===1;
   const f=m.until(()=>{
    const half=sq?m.r.int(3,7)*2:m.r.int(8,16),l1=sq?half/2:m.r.int(Math.ceil(half/2)+1,Math.min(14,half-2)),w1=half-l1;
    const l2=m.r.int(Math.ceil(half/2),Math.min(14,half-2)),w2=half-l2;
    const o=[m.r.int(-4,4),m.r.int(-4,4)].map(d=>half+d),mk=(sum:number)=>{const l=m.r.int(Math.ceil(sum/2),Math.min(14,sum-2)),w=sum-l;return [l,w] as [number,number];};
    return {half,r:[[l1,w1],[l2,w2],mk(o[0]),mk(o[1])] as [number,number][],o};
   },x=>x.o.every(v=>v!==x.half&&v>=5)&&x.o[0]!==x.o[1]&&(x.r[0][0]!==x.r[1][0]||x.r[0][1]!==x.r[1][1])&&x.r.every(([l,w])=>l>=2&&w>=2));
   const order=m.r.shuffle([0,1,2,3]),items:FigureItem[]=[];let x0=0;const pos:Record<number,string>={};
   order.forEach((ri,slot)=>{
    const [l,w]=f.r[ri],L=ri===0&&sq?w:l;pos[ri]='ABCD'[slot];
    items.push({k:'poly',p:rect(x0,0,L,w),fill:'a'},{k:'text',at:[x0+L/2,w/2],t:'ABCD'[slot]},{k:'side',a:[x0,0],b:[x0+L,0],t:`${L} cm`,flip:true},{k:'side',a:[x0,0],b:[x0,w],t:`${w} cm`});
    x0+=L+2;
   });
   const pair=(a:number,b:number)=>[pos[a],pos[b]].sort().join(' and '),ans=pair(0,1),all=['A and B','A and C','A and D','B and C','B and D','C and D'].filter(p=>p!==ans);
   const wrong=m.r.shuffle(all).slice(0,3),perim=f.half*2;
   return m.choose({ask:'Which two figures have the same perimeter?',answer:ans,
    picture:figure(`Four ${sq?'rectangles and squares':'rectangles'} A, B, C and D with every side marked in centimetres.`,items),
    clue:'Perimeter is the total length around a figure. A rectangle has two lengths and two widths.',start:'Add the length and the width of each figure. Then double it, or add all four sides.',
    steps:[['Work out the perimeter of each figure.',order.map(ri=>`${pos[ri]}: ${(f.r[ri][0]+f.r[ri][1])*2} cm`).join(', ')],['Two of them are equal.',`${ans}: ${perim} cm`]]},wrong);
  }},
 {id:'p3-tiles-cover-wall',family:'area-perimeter:F014',from:[109598],title:'How many tiles cover the wall?',objective:'Use the sizes of a wall and one tile to find how many identical tiles cover the wall.',skillIds:[AREA],
  make:m=>{
   const b=m.r.pick([10,15,20,25,30]),n=m.r.int(2,4),t=b*m.r.pick([2,3,4]),c=m.r.int(3,8),W=t*c,H=b*n,total=c*n,[P]=two(m.r),v=m.variant(2);
   if(v===0){
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'none'}];
    for(let i=0;i<n;i++)items.push({k:'poly',p:rect(0,i*b,t,b),fill:'a'});
    items.push({k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true,bar:true},{k:'side',a:[W,0],b:[W,H],t:`${H} cm`,flip:true,bar:true},{k:'side',a:[0,H],b:[t,H],t:`${t} cm`,bar:true});
    return m.pair({ask:'(a) What is the breadth of one tile? (b) How many tiles are needed to cover the whole wall?',context:[`${P} covers a rectangular wall with identical rectangular tiles. The tiles are laid in rows with no gaps. The picture shows the first column of tiles only.`],
     picture:figure(`A rectangular wall ${W} cm long and ${H} cm high. One column of ${n} identical tiles is shaded at the left end. Each tile is ${t} cm long.`,items),
     clue:'The tiles in one column fill the height of the wall. Then see how many columns fit along the length.',start:`${n} tiles together are ${H} cm high. Find the height of 1 tile.`,
     steps:[['(a) Divide the height of the wall by the tiles in a column.',`${H} ÷ ${n} = ${b} cm`],['Find how many columns fit along the wall.',`${W} ÷ ${t} = ${c}`],['(b) Multiply columns by tiles in a column.',`${c} × ${n} = ${total}`]]},[b,total],['(a) Breadth (cm)','(b) Number of tiles']);
   }
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'none'},{k:'poly',p:rect(0,0,t,b),fill:'a'},{k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true,bar:true},{k:'side',a:[W,0],b:[W,H],t:`${H} cm`,flip:true,bar:true}];
   return m.ask({ask:'How many tiles are needed to cover the whole wall?',answer:total,unit:'tiles',context:[`${P} covers a rectangular wall, ${W} cm long and ${H} cm high, with identical rectangular tiles. Each tile is ${t} cm long and ${b} cm wide. There are no gaps.`],
    picture:figure(`A rectangular wall ${W} cm long and ${H} cm high. One shaded tile in the corner is ${t} cm long and ${b} cm wide.`,items),
    clue:'Divide the area of the wall by the area of one tile.',start:`Find the area of the wall: ${W} × ${H}. Find the area of one tile: ${t} × ${b}.`,
    steps:[['Area of the wall.',`${W} × ${H} = ${num(W*H)} cm²`],['Area of one tile.',`${t} × ${b} = ${t*b} cm²`],['Divide.',`${num(W*H)} ÷ ${t*b} = ${total}`]],
    slips:[s(W*H,'the area of the wall was given','That is the area of the wall. Divide it by the area of one tile.'),s(W/t+H/b,'the tiles along the length and the width were added','Rows and columns must be multiplied, not added.')]});
  }},
 {id:'p3-timeline-gaps',family:'time:F009',from:[33614],title:'Fill in the gaps on a timeline',objective:'Find the time between neighbouring times on a timeline, in minutes or in hours.',skillIds:[TIME],
  make:m=>{
   const three=m.variant(2)===1,sh=m.r.int(7,11),sm=m.r.int(1,11)*5,eh=sh+m.r.int(2,4),em=m.r.int(1,11)*5,ev=m.r.pick(['piano lesson','film','drawing lesson','football match','swimming lesson']);
   const marks:[number,number][]=three?[[sh,sm],[sh+1,0],[eh,0],[eh,em]]:[[sh,sm],[sh+1,0],[eh,0]];
   const names=marks.map(([h,mm])=>clock(h,mm)),gaps=marks.slice(1).map(([h,mm],i)=>(h*60+mm)-(marks[i][0]*60+marks[i][1])),isH=gaps.map(g=>g%60===0&&g>=60),labels=gaps.map((_,i)=>isH[i]?'? h':'? min'),ans=gaps.map((g,i)=>isH[i]?g/60:g);
   const gap=4,items:FigureItem[]=[{k:'line',p:[[0,0],[gap*(marks.length-1),0]]}];
   marks.forEach((_,i)=>{items.push({k:'dot',at:[i*gap,0]},{k:'text',at:[i*gap,0],t:names[i],dy:18});if(i)items.push({k:'text',at:[(i-.5)*gap,0],t:labels[i-1],dy:-18});});
   const end=clock(marks[marks.length-1][0],marks[marks.length-1][1]),ctx=`A ${ev} started at ${names[0]} and ended at ${end}. The timeline shows its time, with gaps to fill in.`;
   const steps:[string,string][]=gaps.map((g,i)=>isH[i]?[`Count the hours from ${names[i]} to ${names[i+1]}.`,`${g/60} h`]:[`Count the minutes from ${names[i]} to ${names[i+1]}.`,`${g} min`]);
   const spec={context:[ctx],picture:figure(`A timeline with the times ${names.join(', ')} marked from left to right. ${gaps.length} gaps between them are blank boxes: ${labels.join(', ')}.`,items),
    clue:'To find the time between two clock times, count on to the next whole hour first.',start:`From ${names[0]} count on to ${names[1]} to find the first gap.`,steps};
   return three?m.ask({...spec,ask:'Find the missing number in each box, from left to right.',answer:JSON.stringify(ans.map(String)),extra:{structuredResponse:{kind:'number-fields',fields:labels.map((l,i)=>({label:`Box ${i+1}${l.slice(1)}`}))}}}):
    m.pair({ask:'Find the missing number in each box.',...spec},[ans[0],ans[1]],['Box 1 (min)','Box 2 (h)']);
  }},
 {id:'p3-finish-weekday-daily',family:'time:F011',from:[84890],title:'On which day will the job be finished?',objective:'Divide a total by the amount done each day, round up to whole days and count from the starting day of the week.',skillIds:[TIME,REM],
  make:m=>{
   const [P]=two(m.r),rate=m.r.pick([6,8,12,15,20,25]),days=m.r.int(3,6),total=rate*(days-1)+m.r.int(1,rate-1),st=m.r.int(0,6),fin=(st+days-1)%7,v=m.variant(3);
   const [what,verb]=[['a storybook with','reads','pages'],['a poster set with','colours','pictures'],['a pile of','folds','paper cranes']][v],
    story=[`${P} has a book with ${total} pages. ${P} starts reading on ${DAYS[st]} and reads ${rate} pages every day.`,`${P} has ${total} pictures to colour. ${P} starts on ${DAYS[st]} and colours ${rate} pictures every day.`,`${P} wants to fold ${total} paper cranes. ${P} starts on ${DAYS[st]} and folds ${rate} cranes every day.`][v];
   void what;void verb;
   const near=[DAYS[(fin+6)%7],DAYS[(fin+1)%7],DAYS[(fin+2)%7],DAYS[(fin+5)%7]],full=Math.floor(total/rate);
   return m.choose({ask:`On which day will ${P} finish?`,answer:DAYS[fin],context:[story,'The last day may need less than a full day of work.'],
    clue:'Find how many days are needed. If there is some left over, one more day is needed.',start:`Divide ${total} by ${rate}. If there is a remainder, count one more day.`,
    steps:[['Work out the days needed, rounding up.',`${total} ÷ ${rate} = ${full} remainder ${total-full*rate}, so ${days} days`],[`${DAYS[st]} is day 1. Count on ${days-1} more days.`,DAYS[fin]]],
    slips:[s(DAYS[(st+full-1)%7],'the leftover was ignored',`There is some left over after ${full} days, so it needs one more day.`),s(DAYS[(st+days)%7],'counted from the day after the start','The start day counts as day 1.')]},near);
  }},
 {id:'p3-fewest-containers',family:'new:fewest-containers',from:[34526,12333],title:'Smallest number of vans or boxes needed',objective:'Divide a total by what one container holds and round up, because every item must be packed.',skillIds:[REM,DIV],
  make:m=>{
   const c=m.r.pick([6,7,8,9,12]),T=m.until(()=>m.r.int(50,200),x=>x%c!==0),[vh,thing,place,ch]=m.r.pick([['van','people','the zoo','carry up to'],['bus','pupils','the museum','carry up to'],['gift pack','sweets','the party','hold up to'],['box','pencils','the shop','hold up to']]),q=Math.floor(T/c),r=T-q*c,pl=vh==='bus'||vh==='box'?vh+'es':vh+'s';
   const place2=['van','bus'].includes(vh)?`${T} ${thing} need to go to ${place}.`:`There are ${T} ${thing} to be packed.`;
   return m.ask({ask:`What is the smallest number of ${pl} needed for all ${T} ${thing}?`,answer:q+1,unit:pl,context:[`A ${vh} can ${ch} ${c} ${thing}.`,place2],
    clue:'Divide the total by the number one container holds. If something is left over, it needs one more container.',start:`Divide ${T} by ${c}. Look at the remainder.`,
    steps:[['Divide.',`${T} ÷ ${c} = ${q} remainder ${r}`],[`The ${r} left over need one more ${vh}.`,`${q} + 1 = ${q+1}`]],
    slips:[s(q,'the remainder was ignored',`The ${r} left over still need a ${vh}.`),s(Math.ceil(T/c)+1,'one container too many','Count the remainder as just one more container.')]});
  }},
 {id:'p3-dearer-item-and-change',family:'new:cost-and-change',from:[16288],title:'A dearer item, then the change from a note',objective:'Add to find the price of a dearer item, then subtract it from the note to find the change.',skillIds:[MONEY],
  make:m=>{
   const [P]=two(m.r),[i1,i2]=m.r.pick([['shirt','bag'],['book','pencil case'],['toy car','board game'],['cap','pair of shoes']]),d=m.r.int(200,800)*5/100,pr=m.r.int(300,1000)*5/100,dear=pr+d,note=dear<48?50:100,change=note-dear;
   return m.pair({ask:`(a) What is the cost of the ${i2}? (b) ${P} pays with a $${note} note. How much change does ${P} get?`,context:[`A ${i1} costs $${money(pr)}. ${P} buys a ${i2} that costs $${money(d)} more than the ${i1}.`,`${P} pays for the ${i2} only.`],
    clue:'Add to find the dearer price. Subtract the price from the note to find the change.',start:`Add $${money(d)} to $${money(pr)}.`,
    steps:[['(a) Add the extra cost.',`${money(pr)} + ${money(d)} = ${money(dear)}`],['(b) Take the cost away from the note.',`${money(note)} − ${money(dear)} = ${money(change)}`]]},[money(dear),money(change)],[`(a) Cost of the ${i2} ($)`,'(b) Change ($)'],true);
  }},
 {id:'p3-total-part-rest-more',family:'new:rest-more-than-part',from:[32065],title:'How many more of one kind than the other?',objective:'Subtract a part from a total to find the rest, then compare the two kinds.',skillIds:[AS],
  make:m=>{
   const [A,B]=m.r.pick([['ducks','chickens'],['cows','sheep'],['red beads','blue beads'],['boys','girls'],['apples','oranges']]),T=m.r.int(20,45)*100,a=m.until(()=>m.r.int(5,14)*100-m.r.int(0,9)*10,x=>T-2*x>=200),rest=T-a,diff=rest-a,[P]=two(m.r),v=m.variant(2);
   const ctx=[`${A==='boys'?'There are':P+' has'} ${num(T)} ${A} and ${B} altogether. ${num(a)} of them are ${A}. The rest are ${B}.`];
   const steps:[string,string][]=[[`Find the number of ${B}.`,`${num(T)} − ${num(a)} = ${num(rest)}`],['Find how many more.',`${num(rest)} − ${num(a)} = ${num(diff)}`]];
   if(v===0)return m.ask({ask:`How many more ${B} than ${A} are there?`,answer:diff,unit:B,context:ctx,clue:`Find the number of ${B} first. Then compare it with the number of ${A}.`,start:`Take ${num(a)} away from ${num(T)}.`,steps,
    slips:[s(rest,`the number of ${B} was given`,`That is the number of ${B}. Take away the ${A} to find how many more.`),s(T-a-a-a,'the part was taken away twice',`Take away ${A} once to get ${B}. Then compare.`)]});
   return m.pair({ask:`(a) How many ${B} are there? (b) How many more ${B} than ${A} are there?`,context:ctx,clue:'Subtract to find the rest. Then subtract again to compare.',start:`Take ${num(a)} away from ${num(T)}.`,steps},[rest,diff],[`(a) ${B}`,`(b) More ${B}`]);
  }},
 {id:'p3-containers-and-more-container',family:'new:same-and-more-items',from:[108312],title:'Several of one thing and one bigger thing',objective:'Find a bigger item from an amount and the extra it holds, then add everything.',skillIds:[AS,MUL],
  make:m=>{
   const v=m.variant(3),[small,big,u,base,ex]=([['can','bottle','ml',m.r.int(2,9)*50,m.r.int(1,6)*50],['packet','box','g',m.r.int(2,9)*100,m.r.int(1,6)*100],['ribbon','rope','cm',m.r.int(2,9)*20,m.r.int(1,6)*20]] as [string,string,string,number,number][])[v],k=m.r.int(2,3),bigv=base+ex,tot=k*base+bigv;
   const what=['holds','has a mass of','is'][v],more=['more water','more','longer'][v];void more;
   const what2=v===0?`contains ${num(base)} ml of water`:v===1?`has a mass of ${num(base)} g`:`is ${num(base)} cm long`,what3=v===0?`contains ${num(ex)} ml more water than a ${small}`:v===1?`is ${num(ex)} g heavier than a ${small}`:`is ${num(ex)} cm longer than a ${small}`;void what;
   return m.ask({ask:v===0?`How much water do ${k} ${small}s and 1 ${big} contain altogether?`:v===1?`What is the total mass of ${k} ${small}s and 1 ${big}?`:`What is the total length of ${k} ${small}s and 1 ${big}?`,answer:tot,unit:u,context:[`A ${small} ${what2}.`,`A ${big} ${what3}.`],
    clue:'First find the amount for the bigger item. Then add all the items.',start:`Add ${num(ex)} ${u} to ${num(base)} ${u} to find the ${big}.`,
    steps:[[`Find the ${big}.`,`${num(base)} + ${num(ex)} = ${num(bigv)} ${u}`],[`Find ${k} ${small}s.`,`${k} × ${num(base)} = ${num(k*base)} ${u}`],['Add them.',`${num(k*base)} + ${num(bigv)} = ${num(tot)} ${u}`]],
    slips:[s(k*base+ex,`${ex} was added instead of the ${big}`,`The ${big} is ${num(bigv)} ${u}, not just the extra.`),s((k+1)*base,'the extra was left out',`The ${big} is more than a ${small}. Add the extra.`)]});
  }},
 {id:'p3-groups-in-product',family:'new:groups-in-product',from:[105887],title:'How many equal groups are in a product?',objective:'Multiply two numbers to find the product, then divide to find how many equal groups it holds.',skillIds:[MUL,DIV],
  make:m=>{
   const W=['','','twos','threes','fours','fives','sixes','sevens','eights','nines'],g=m.until(()=>[m.r.int(110,450),m.r.int(2,9),m.r.int(2,9)] as [number,number,number],([a,b,n])=>n!==b&&(a*b)%n===0),[a,b,n]=g,P=a*b,ans=P/n;
   return m.ask({ask:`How many ${W[n]} are there altogether in the product of ${a} and ${b}?`,answer:ans,
    clue:'Find the product first. Then see how many groups of the small number fit in it.',start:`Multiply ${a} × ${b}.`,
    steps:[['Find the product.',`${a} × ${b} = ${num(P)}`],[`Divide by ${n} to count the ${W[n]}.`,`${num(P)} ÷ ${n} = ${num(ans)}`]],
    slips:[s(P,'the product was given',`That is the product. Now find how many ${W[n]} are in it.`),s(a/n,'only the first number was divided',`Divide the product of ${a} and ${b}, not just ${a}.`)]});
  }},
 {id:'p3-count-smaller-than-right',family:'new:count-acute-corners',from:[15894],title:'Count the angles smaller than a right angle',objective:'Compare each corner of a figure with a right angle and count the ones that are smaller or larger.',skillIds:[ANGLE],
  make:m=>{
   const n=m.r.pick([3,4,4]),bigger=m.variant(2)===1,R=3,
    f=m.until(()=>{
     const w=Array.from({length:n},()=>m.r.int(1,14)),sw=w.reduce((a,b)=>a+b,0),arcs=w.map(x=>Math.round(30+x*(360-30*n)/sw)),dirs=arcs.map((_,i)=>arcs.slice(0,i).reduce((a,b)=>a+b,0));arcs[n-1]=360-arcs.slice(0,n-1).reduce((a,b)=>a+b,0);
     const pts=dirs.map(d=>polar([0,0],R,d)),ang=pts.map((_,i)=>(360-arcs[(i+n-1)%n]-arcs[i])/2);
     return {pts,ang,arcs};
    },x=>x.arcs.every(a=>a>=30&&a<=300)&&x.ang.every(a=>Math.abs(a-90)>=12)&&(()=>{const c=x.ang.filter(a=>a<90).length;return c>=1&&c<=n-1;})());
   const items:FigureItem[]=[{k:'poly',p:f.pts,fill:'c'}];
   f.pts.forEach((p,i)=>items.push({k:'angle',at:p,a:f.pts[(i+n-1)%n],b:f.pts[(i+1)%n]}));
   const small=f.ang.filter(a=>a<90).length,ans=bigger?n-small:small;
   return m.ask({ask:`How many of the ${n} angles inside the figure are ${bigger?'larger':'smaller'} than a right angle?`,answer:ans,unit:'angles',
    picture:figure(`A figure with ${n} straight sides and ${n} corners. The angle inside each corner is marked with a small arc.`,items),
    clue:'A right angle is the corner of a square. Compare each marked angle with it.',start:'Go round the figure from one corner. Use the corner of a paper to test each angle.',
    steps:[['Compare each marked angle with a right angle, one at a time.'],[`Count the ones that are ${bigger?'larger':'smaller'}.`,`${ans}`]],
    slips:[s(n-ans,`the ${bigger?'smaller':'larger'} angles were counted`,`You counted the other kind. Check the question: ${bigger?'larger':'smaller'} than a right angle.`)]});
  }},
];
void NAMES;void plain;
export default define(3,PATTERNS);
