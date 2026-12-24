import {define,type Maker,type Pattern} from './define';
import {figure,polar,table,type FigureItem,type Pt} from './figure';
import {fraction,gcd,num,time,two,type Slip} from '../core/kit';

/** More P5 question types, in the order of the brief. */
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const distinct=(m:Maker,n:number,lo:number,hi:number)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>lo+i)).slice(0,n);
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const clock=(t:number)=>`${time(t)} ${t%1440<720?'a.m.':'p.m.'}`;
const DAY_NAMES=['Monday','Tuesday','Wednesday','Thursday','Friday'];

/* ---------- angle figures ---------- */
type Points=Record<string,Pt>;
function draw(label:string,P:Points,lines:string[],marks:FigureItem[]){
 const all=Object.values(P),cx=sum(all.map(p=>p[0]))/all.length,cy=sum(all.map(p=>p[1]))/all.length;
 return figure(label,[...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,
  ...Object.entries(P).map(([t,at])=>{const d=Math.hypot(at[0]-cx,at[1]-cy)||1;return {k:'text' as const,at,t,dx:15*(at[0]-cx)/d,dy:t==='E'?-15:15*(at[1]-cy)/d};})]);
}
const mark=(P:Points,name:string,t='?'):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],t});
const cot=(d:number)=>1/Math.tan(d*Math.PI/180);
const parallel=(P:Points,line:string):FigureItem=>({k:'parallel',a:P[line[0]],b:P[line[1]]});

/* ---------- square grids ---------- */
const add=(a:Pt,b:Pt,k=1):Pt=>[a[0]+k*b[0],a[1]+k*b[1]];
const apart=(pts:Pt[])=>pts.every((p,i)=>pts.every((q,j)=>i===j||Math.hypot(p[0]-q[0],p[1]-q[1])>=1.9));
function grid(label:string,given:[string,Pt][],lines:string,choices:[string,Pt][]){
 const all=[...given,...choices].map(x=>x[1]),x0=Math.min(...all.map(p=>p[0]))-1,y0=Math.min(...all.map(p=>p[1]))-1,x1=Math.max(...all.map(p=>p[0]))+1,y1=Math.max(...all.map(p=>p[1]))+1;
 const items:FigureItem[]=[];
 for(let x=x0;x<=x1;x++)items.push({k:'line',p:[[x,y0],[x,y1]],thin:true,dash:true});
 for(let y=y0;y<=y1;y++)items.push({k:'line',p:[[x0,y],[x1,y]],thin:true,dash:true});
 const at=Object.fromEntries(given);
 items.push({k:'line',p:[...lines].map(n=>at[n])});
 for(const [t,p] of [...given,...choices])items.push({k:'dot',at:p},{k:'text',at:p,t,dx:10,dy:10});
 return figure(label,items);
}
const where=(list:[string,Pt][],ref:Pt)=>list.map(([t,p])=>`${t} is ${p[0]-ref[0]===0?'level across':`${Math.abs(p[0]-ref[0])} ${p[0]>ref[0]?'right':'left'}`} and ${p[1]-ref[1]===0?'level up and down':`${Math.abs(p[1]-ref[1])} ${p[1]>ref[1]?'up':'down'}`}`).join('; ');

const PATTERNS:Pattern[]=[
 {id:'p5-trapezium-angles',family:'angles:F019',from:[63181,11089],title:'Angles in a trapezium',objective:'Use the parallel sides of a trapezium to find an unknown angle.',skillIds:['P5.S.SHAPE.02','P5.S.SHAPE.03'],
  make:m=>{
   const v=m.variant(3),h=6,first='ABCD is a trapezium. AB is parallel to DC.';
   if(v===0){const d=m.r.int(50,80),c=m.until(()=>m.r.int(48,80),x=>x!==d),atA=m.r.int(0,1)===0,g=atA?d:c,x=180-g;
    const P:Points={D:[0,0],C:[14,0],A:[h*cot(d),h],B:[14-h*cot(c),h]},gn=atA?'ADC':'BCD',an=atA?'DAB':'ABC';
    return m.ask({ask:`Find the size of ∠${an}.`,answer:x,unit:'°',context:[first,`∠${gn} = ${g}°.`],picture:draw(`Trapezium ABCD with AB at the top parallel to DC at the bottom. Angle ${gn} is ${g} degrees.`,P,['ABCDA'],[parallel(P,'AB'),parallel(P,'DC'),mark(P,gn,`${g}°`),mark(P,an)]),
     clue:'Between parallel sides, the two angles on the same slanting side add up to 180°.',start:`∠${an} and ∠${gn} are on the same side of the trapezium.`,
     steps:[[`AB is parallel to DC, so ∠${an} + ∠${gn} = 180°.`],['Subtract the given angle.',`180° − ${g}° = ${x}°`]],slips:[s(g,'the angles were taken to be equal','These two angles are not equal. Together they make 180°.'),s(360-g,'360° was used','The two angles on one slanting side add up to 180°, not 360°.')]});}
   if(v===1){const {y,e,z}=m.until(()=>({e:m.r.int(28,42),y:m.r.int(30,45),z:m.r.int(60,95)}),q=>q.e+q.y<=82&&180-q.z-q.e>=45&&180-q.z-q.e<=80);
    const d=e+y,a=180-d,c=180-z-e,bx=h*cot(e),P:Points={D:[0,0],A:[h*cot(d),h],B:[bx,h],C:[bx+h*cot(c),0]};
    return m.ask({ask:'Find ∠BCD.',answer:c,unit:'°',context:[first,'BD is a straight line.',`∠DAB = ${a}°, ∠ADB = ${y}° and ∠DBC = ${z}°.`],picture:draw(`Trapezium ABCD with AB parallel to DC and the line BD. Angle DAB is ${a} degrees, angle ADB is ${y} degrees and angle DBC is ${z} degrees.`,P,['ABCDA','BD'],[parallel(P,'AB'),parallel(P,'DC'),mark(P,'DAB',`${a}°`),mark(P,'ADB',`${y}°`),mark(P,'DBC',`${z}°`),mark(P,'BCD')]),
     clue:'Find the angle at B in triangle ABD. The parallel sides carry it to the bottom.',start:`In triangle ABD you already know ${a}° and ${y}°.`,
     steps:[['Find ∠ABD.',`180° − ${a}° − ${y}° = ${e}°`],['AB is parallel to DC, so ∠BDC is equal to ∠ABD.',`∠BDC = ${e}°`],['Use triangle BCD.',`180° − ${z}° − ${e}° = ${c}°`]],slips:[s(e,'only the first angle was found','That is ∠ABD. Carry it to ∠BDC and then use triangle BCD.'),s(180-z-y,'∠ADB was used in triangle BCD','∠ADB is not in triangle BCD. Find ∠BDC first.')]});}
   const q=m.until(()=>{const d=m.r.int(55,75),f=m.r.int(30,70),c=m.r.int(60,80),th=(180+d+f)*Math.PI/180;return {d,f,c,ex:h*cot(d)-h/Math.sin(th)*Math.cos(th)};},q=>180-q.d-q.f>=30&&q.ex>3&&q.ex<11);
   const x=180-q.d-q.f,P:Points={D:[0,0],C:[14,0],A:[h*cot(q.d),h],B:[14-h*cot(q.c),h],E:[q.ex,0]};
   return m.ask({ask:'Find ∠BAE.',answer:x,unit:'°',context:[first,'DEC is a straight line.',`∠ADE = ${q.d}° and ∠DAE = ${q.f}°.`],picture:draw(`Trapezium ABCD with AB parallel to DC. E lies on DC and is joined to A. Angle ADE is ${q.d} degrees and angle DAE is ${q.f} degrees.`,P,['ABCDA','AE'],[parallel(P,'AB'),parallel(P,'DC'),mark(P,'ADE',`${q.d}°`),mark(P,'DAE',`${q.f}°`),mark(P,'BAE')]),
    clue:'The whole angle at A and the angle at D add up to 180°.',start:`Find the whole angle DAB from ∠ADE = ${q.d}°.`,
    steps:[['AB is parallel to DC, so find ∠DAB.',`180° − ${q.d}° = ${180-q.d}°`],['Take away ∠DAE.',`${180-q.d}° − ${q.f}° = ${x}°`]],slips:[s(180-q.d,'the whole angle was given','That is all of ∠DAB. Take away ∠DAE.'),s(180-q.f,'the wrong angle was taken from 180°',`Start with the angle at D, which is ${q.d}°.`)]});
  }},
 {id:'p5-complete-trapezium',family:'geometry-shapes:F004',from:[330,25913],title:'Finish a trapezium on a grid',objective:'Choose the fourth corner so that the sides are parallel and have the stated lengths.',skillIds:['P5.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(3);
   const q=m.until(()=>{
    const k=v===2?m.r.pick([2,3]):2+(v===1?m.r.int(0,1):0);
    const u:Pt=v<2?[m.r.int(2,3),0]:m.r.pick([[2,1],[2,-1],[3,1],[3,-1]] as Pt[]);
    const A:Pt=[0,0],B=add(A,u),down:Pt=v===1?[0,-m.r.int(3,5)]:[m.r.int(1,3),-m.r.int(3,5)],C=add(B,down),D=add(C,u,-k);
    const n:Pt=[-u[1],u[0]],unit:Pt=Math.abs(n[0])>Math.abs(n[1])?[Math.sign(n[0]),0]:[0,Math.sign(n[1])];
    const wrong=[add(C,u,-1),add(C,u,-(k+1)),add(D,unit,2),add(D,unit,-2)];
    return {k,A,B,C,D,wrong:m.r.shuffle(wrong).slice(0,3)};
   },q=>apart([q.A,q.B,q.C,q.D,...q.wrong]));
   const letters=['P','Q','R','S'],pts=m.r.shuffle([q.D,...q.wrong]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.indexOf(q.D)];
   const times=q.k===2?'twice':'3 times',run=q.B[0]-q.A[0],rise=q.B[1]-q.A[1],sq=(n:number)=>`${n} square${n===1?'':'s'}`,go=(x:number,y:number)=>`${sq(Math.abs(x))} ${x>0?'right':'left'}${y?` and ${sq(Math.abs(y))} ${y>0?'up':'down'}`:''}`;
   return m.choose({ask:'Which point should be D?',answer:ans,context:['AB and BC are two sides of a trapezium ABCD.',`AB is parallel to DC. DC is ${times} as long as AB.`,...(v===1?['∠ABC = 90°.']:[])],
    picture:grid(`A square grid with lines AB and BC and four points P, Q, R and S. From A, ${where([['B',q.B],['C',q.C],...list],q.A)}.`,[['A',q.A],['B',q.B],['C',q.C]],'ABC',list),
    clue:'DC runs in the same direction as AB. Count squares along AB first.',start:`Going from A to B is ${go(run,rise)}. Going from C to D goes the opposite way.`,
    steps:[[`Going from B to A, count the squares.`,go(-run,-rise)],[`DC is ${times} as long, so go the same way from C, ${times} as far.`,go(-run*q.k,-rise*q.k)],['The point there is D.',ans]]},letters);
  }},
 {id:'p5-constant-use',family:'fractions:F047',from:[33211],title:'Using the same amount each day',objective:'Work out the whole amount when the same amount is used every day.',skillIds:['P5.S.FRAC.01','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r);
   const q=m.until(()=>{const b=m.r.int(5,15),d1=m.r.int(2,5),each=m.r.int(1,2),d2=m.r.int(2,7);return {b,d1,each,d2,a:b-each*d1,rest:b-each*(d1+d2)};},q=>q.a>0&&q.rest>0&&gcd(q.a,q.b)===1);
   const {b,d1,each,d2,a,rest}=q,per=v===0?m.r.int(5,40)*2:v===1?m.r.int(2,9):m.r.int(2,8)*5,total=b*per,left=rest*per,F=`${a}/${b}`;
   const t=[{had:`${who} was given some money.`,used:'spent',noun:'money',end:`had $${num(left)} left`,ask:`How much money did ${who} have at first?`,unit:'$'},
    {had:'A tank was filled with some water.',used:'used',noun:'water',end:`had ${num(left)} ℓ left`,ask:'How much water was in the tank at first?',unit:'ℓ'},
    {had:'A farmer bought some animal feed.',used:'used',noun:'feed',end:`had ${num(left)} kg left`,ask:'How many kilograms of feed did the farmer buy?',unit:'kg'}][v];
   const subj=v===0?who:v===1?'The family':'The farmer',tail=v===0?'':v===1?' in the tank':'';
   return m.ask({ask:t.ask,answer:total,unit:t.unit,context:[t.had,`${subj} ${t.used} the same amount each day. After ${d1} days, ${F} of the ${t.noun} was left.`,`${subj} carried on in the same way for another ${d2} days. Then ${v===1?'there were':v===0?`${who} had`:'the farmer had'} ${v===1?`${num(left)} ℓ left${tail}`:t.end.slice(4)}.`],
    clue:`Cut the whole amount into ${b} equal units. Find how many units are used in one day.`,start:`In ${d1} days, ${b} − ${a} = ${b-a} units were used.`,
    steps:[['Find the units used in one day.',`${b-a} ÷ ${d1} = ${each}`],[`Find the units left after ${d1+d2} days.`,`${b} − ${each} × ${d1+d2} = ${rest}`],['Find one unit.',`${left} ÷ ${rest} = ${per}`],['Find the whole amount.',`${b} × ${per} = ${total}`]],
    slips:[s(Math.round(left*b/a),'the fraction after the first days was used',`${F} was left after ${d1} days only. The last amount is after ${d1+d2} days.`),s(per*(b-rest),'the amount used was found','That is the amount used. The question asks for the amount at first.')]});
  }},
 {id:'p5-hours-and-minutes',family:'time:F001',from:[11722,52905],title:'Change between hours and minutes',objective:'Convert between hours and minutes, including fractions of an hour.',skillIds:['P2.S.TIME.02'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){const w=m.r.int(1,4),[n,d]=m.r.pick([[1,2],[1,4],[3,4],[1,3],[2,3],[1,5],[2,5],[1,6],[5,6],[3,10],[5,12],[7,12]]),part=60/d*n,total=60*w+part,H=`${w} ${n}/${d} h`;
    const story=m.r.pick([`A bus journey lasts ${H}.`,`A concert lasts ${H}.`,`A baker works for ${H}.`,`A hike takes ${H}.`]);
    return m.ask({ask:v?`How many minutes is that?`:`How many minutes are there in ${H}?`,answer:total,unit:'minutes',context:v?[story]:[],
     clue:'1 hour is 60 minutes. Change the whole hours and the fraction separately.',start:`Find the minutes in ${w} h, then in ${n}/${d} h.`,
     steps:[['Change the whole hours.',`${w} × 60 = ${60*w}`],[`Find ${n}/${d} of 60 minutes.`,`60 ÷ ${d} × ${n} = ${part}`],['Add.',`${60*w} + ${part} = ${total}`]],slips:[s(100*w+part,'100 minutes was used for 1 hour','1 hour has 60 minutes, not 100.'),s(part,'the whole hours were left out','Add the minutes in the whole hours too.')]});}
   const h=m.r.int(1,5),min=m.r.int(2,58),total=60*h+min;
   return m.pair({ask:`(a) How many whole hours are there in ${total} minutes? (b) How many minutes are left over?`,clue:'Take out one group of 60 minutes for each hour.',start:`See how many 60s fit into ${total}.`,
    steps:[['Divide by 60.',`${total} ÷ 60 = ${h} remainder ${min}`],[`So ${total} minutes is ${h} h ${min} min.`]],slips:[]},[h,min],['(a) Hours','(b) Minutes']);
  }},
 {id:'p5-graph-takings',family:'data-graphs:F000',from:[69399],title:'Money collected from a graph',objective:'Read amounts from a graph and use prices to work out money.',skillIds:['P4.S.GRAPH.02','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(3),thing=m.r.pick(['cups of sugar cane juice','curry puffs','bowls of porridge','boxes of kueh']);
   if(v<2){const vals=distinct(m,5,2,14).map(x=>x*10),price=m.r.pick([0.8,1.2,1.5,2.5,3]),[i,j]=distinct(m,2,0,4).sort((x,y)=>vals[y]-vals[x]),days=['Mon','Tue','Wed','Thu','Fri'],line=m.r.int(0,1)===1;
    const [first,second]=i<j?[i,j]:[j,i],n=v?vals[i]-vals[j]:vals[i]+vals[j],ans=Number((n*price).toFixed(2)),P=`$${price.toFixed(2)}`;
    return m.ask({ask:v?`How much more money did the stall collect on ${DAY_NAMES[i]} than on ${DAY_NAMES[j]}?`:`How much money did the stall collect on ${DAY_NAMES[first]} and ${DAY_NAMES[second]} altogether?`,answer:ans,unit:'dollars',context:[`The graph shows the number of ${thing} a stall sold.`,`Each one cost ${P}.`],picture:bars(days,vals,20,line),
     clue:v?'Find how many more were sold first.':'Find how many were sold on both days first.',start:`Read the graph at ${DAY_NAMES[i]} and ${DAY_NAMES[j]}.`,
     steps:[[v?'Find the difference in the number sold.':'Add the numbers sold.',`${vals[i]} ${v?'−':'+'} ${vals[j]} = ${n}`],['Multiply by the price.',`${n} × ${P} = $${ans.toFixed(2)}`]],
     slips:[s(n,'the price was not used','That is a number of items. Multiply by the price.'),s(Number(((v?vals[i]+vals[j]:Math.abs(vals[i]-vals[j]))*price).toFixed(2)),'the wrong operation was used',v?'“How much more” needs a subtraction.':'“Altogether” needs an addition.')]});}
   const names=['Curry puffs','Buns','Tarts','Cakes'],q=m.until(()=>{const vals=distinct(m,4,2,12).map(x=>x*10),prices=names.map(()=>m.r.pick([1,2,3,4,5])),takes=vals.map((x,i)=>x*prices[i]);return {vals,prices,takes};},q=>new Set(q.takes).size===4&&q.takes.indexOf(Math.max(...q.takes))!==q.vals.indexOf(Math.max(...q.vals)));
   const best=Math.max(...q.takes),who=names[q.takes.indexOf(best)];
   return m.choose({ask:'Which food collected the most money?',answer:who,context:['The graph shows the number of items a bakery sold.',`Prices for one item: ${names.map((n,i)=>`${n} $${q.prices[i]}`).join(', ')}.`],picture:bars(names,q.vals,20),
    clue:'The food sold the most does not always collect the most money.',start:'Multiply each number sold by its own price.',
    steps:[['Find the money for each food.',names.map((n,i)=>`${n}: ${q.vals[i]} × ${q.prices[i]} = ${q.takes[i]}`).join(', ')],[`The largest is $${best}.`,who]],slips:[s(names[q.vals.indexOf(Math.max(...q.vals))],'the food sold the most was chosen','Selling the most items does not mean the most money. Multiply by the prices.')]},names);
  }},
 {id:'p5-later-growing-term',family:'patterns:F007',from:[57511,47453],title:'Find a later number when the jumps grow',objective:'Follow jumps that grow by equal amounts to find a later number in a pattern.',skillIds:['P4.S.WN.05','P5.S.WN.03'],
  make:m=>{
   const a=m.r.int(1,20),d=m.r.int(2,6),k=m.r.int(1,4),n=m.r.int(8,11),terms=[a];
   for(let i=1;i<n;i++)terms.push(terms[i-1]+d+k*(i-1));
   const shown=terms.slice(0,5),ans=terms[n-1],jumps=terms.slice(1).map((x,i)=>x-terms[i]);
   return m.ask({ask:`What is the ${n}th number in this pattern?`,answer:ans,show:`${shown.join(', ')}, …`,
    clue:'Look at how much the pattern jumps each time. The jumps change in a regular way.',start:`The first jumps are ${jumps.slice(0,4).join(', ')}.`,
    steps:[['Each jump is this much bigger than the one before.',`${jumps[1]} − ${jumps[0]} = ${k}`],[`Write all ${n-1} jumps.`,jumps.join(', ')],['Add the jumps to the first number.',`${a} + ${jumps.join(' + ')} = ${ans}`]],
    slips:[s(a+d*(n-1),'the jumps were kept the same','The jumps do not stay the same. Each one is bigger than the last.'),s(terms[n-2],`the ${n-1}th number was given`,`Count again. You need the ${n}th number.`),s(ans+jumps[n-2]+k,'one jump too many',`From the 1st to the ${n}th number there are ${n-1} jumps.`)]});
  }},
 {id:'p5-qualifying-score',family:'data-graphs:F003',from:[345,72727],title:'Lowest score needed to go through',objective:'Use a percentage and a score table to find the cut-off score.',skillIds:['P5.S.PCT.03','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(2),N=m.r.pick([80,120,160,200,240]),pct=m.r.pick([20,30,40]),cut=N*pct/100;
   const split=(total:number,parts:number)=>{const cuts=distinct(m,parts-1,1,total-1).sort((a,b)=>a-b),edges=[0,...cuts,total];return edges.slice(1).map((e,i)=>e-edges[i]);};
   if(v===0){const j=m.r.int(2,3),low=split(cut,j),high=split(N-cut,6-j),counts=[...low,...high],base=m.r.int(3,12),scores=counts.map((_,i)=>base+i),ans=scores[j];
    return m.ask({ask:'What is the lowest score of a pupil who went on to the next round?',answer:ans,context:[`${N} pupils took a quiz. The pupils with the lowest scores did not go on to the next round.`,`${pct}% of the pupils did not go on.`],picture:table('Quiz scores',['Score','Number of pupils'],scores.map((x,i)=>[x,counts[i]])),
     clue:'Change the percentage to a number of pupils. Then count up from the lowest score.',start:`Find ${pct}% of ${N}.`,
     steps:[['Find the number who did not go on.',`${pct}/100 × ${N} = ${cut}`],['Add from the lowest score until you reach that number.',`${low.join(' + ')} = ${cut}`],[`These pupils scored up to ${scores[j-1]}. The next score is ${ans}.`]],
     slips:[s(ans-1,'the highest score that did not go on',`${ans-1} belongs to a pupil who did not go on. Take the next score.`),s(cut,'a number of pupils was given','That is the number of pupils who did not go on. The question asks for a score.')]});}
   const k=2,top=split(cut,k),rest=split(N-cut,5-k),counts=[...rest,...top],bands=['1–10','11–20','21–30','31–40','41–50'],ans=(5-k)*10+1;
   return m.ask({ask:'What is the smallest score that a pupil who went on could have?',answer:ans,context:[`${N} pupils took a test. Only the top ${pct}% of the pupils went on to the next round.`,'All scores are whole numbers.'],picture:table('Test scores',['Score','Number of pupils'],bands.map((b,i)=>[b,counts[i]])),
    clue:'Change the percentage to a number of pupils. Then count down from the highest scores.',start:`Find ${pct}% of ${N}.`,
    steps:[['Find the number who went on.',`${pct}/100 × ${N} = ${cut}`],['Add from the highest group until you reach that number.',`${[...top].reverse().join(' + ')} = ${cut}`],[`The lowest group counted is ${bands[5-k]}, so the smallest score is ${ans}.`]],
    slips:[s(ans-1,'the top of the group below',`${ans-1} is in a group that did not go on.`),s(ans+9,'the top of the group was given',`Take the smallest score in the group, not the largest.`)]});
  }},
 {id:'p5-complete-triangle',family:'geometry-shapes:F006',from:[10671,86048],title:'Finish a triangle on a grid',objective:'Choose the third corner from a right angle and a side length.',skillIds:['P5.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3),k=[1,2,0.5][v];
   const q=m.until(()=>{
    const u:Pt=v===2?m.r.pick([[4,0],[6,0],[4,2],[4,-2]] as Pt[]):m.r.pick([[3,0],[4,0],[3,1],[3,-1],[3,2],[3,-2]] as Pt[]);
    const A:Pt=[0,0],B=add(A,u),n:Pt=[-u[1],u[0]],from=v===0?A:B,C=add(from,n,k);
    const wrong=[add(from,n,-k),add(from,n,k===1?2:1),add(add(from,n,k),u,v===0?1:-1),add(add(from,n,k),u,v===0?-1:1)];
    return {A,B,C,wrong:m.r.shuffle(wrong).slice(0,3)};
   },q=>apart([q.A,q.B,q.C,...q.wrong]));
   const name=v===0?'E':'C',letters=['P','Q','R','S'],pts=m.r.shuffle([q.C,...q.wrong]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.indexOf(q.C)];
   const facts=v===0?['AB is one side of triangle ABE.','AB = AE and ∠BAE = 90°.']:['AB is one side of triangle ABC.',`∠ABC = 90°. ${v===1?'BC is twice as long as AB.':'AB is twice as long as BC.'}`];
   const u:Pt=[q.B[0]-q.A[0],q.B[1]-q.A[1]],sq=(x:number)=>`${Math.abs(x)} square${Math.abs(x)===1?'':'s'}`,move=(p:Pt)=>[p[0]?`${sq(p[0])} ${p[0]>0?'right':'left'}`:'',p[1]?`${sq(p[1])} ${p[1]>0?'up':'down'}`:''].filter(Boolean).join(' and '),n:Pt=[-u[1]*k,u[0]*k];
   return m.choose({ask:`Which point should be ${name}?`,answer:ans,context:[...facts,`${name} is above the line AB.`],
    picture:grid(`A square grid with the line AB and four points P, Q, R and S. From A, ${where([['B',q.B],...list],q.A)}.`,[['A',q.A],['B',q.B]],'AB',list),
    clue:'A right angle on a grid: swap the numbers of squares across and up, and turn one of them round.',start:`From A to B is ${move(u)}.`,
    steps:[[`Turn AB through a right angle at ${v===0?'A':'B'}, going upwards.`],[v===0?'Keep the same length.':v===1?'Make it twice as long.':'Make it half as long.',`From ${v===0?'A':'B'}: ${move(n)}`],['The point there is the third corner.',ans]]},letters);
  }},
 {id:'p5-trapezium-isosceles',family:'angles:F014',from:[51805,92809],title:'Trapezium with an isosceles triangle',objective:'Use an isosceles triangle and parallel sides together to find an angle.',skillIds:['P5.S.SHAPE.01','P5.S.SHAPE.03'],
  make:m=>{
   const v=m.variant(3),c=m.r.int(46,68),a=m.until(()=>m.r.int(92,125),x=>180-x-c>=15&&180-x>c+8),h=7,w=2*h*cot(c),t=180-2*c;
   const P:Points={D:[0,0],C:[w,0],B:[w/2,h],A:[h*cot(180-a),h]};
   const facts=['ABCD is a trapezium. AB is parallel to DC.','BD = BC.'],base=[parallel(P,'AB'),parallel(P,'DC'),{k:'equal' as const,a:P.B,b:P.D},{k:'equal' as const,a:P.B,b:P.C}];
   const pic=(extra:string,marks:FigureItem[])=>draw(`Trapezium ABCD with AB parallel to DC and the line BD, which is equal to BC. ${extra}`,P,['ABCDA','BD'],[...base,...marks]);
   if(v===0){const x=180-a-c;return m.ask({ask:'Find ∠ADB.',answer:x,unit:'°',context:[...facts,`∠BCD = ${c}° and ∠DAB = ${a}°.`],picture:pic(`Angle BCD is ${c} degrees and angle DAB is ${a} degrees.`,[mark(P,'BCD',`${c}°`),mark(P,'DAB',`${a}°`),mark(P,'ADB')]),
     clue:'The equal sides give equal base angles. The parallel sides carry the angle to the top.',start:`BD = BC, so ∠BDC = ∠BCD = ${c}°.`,
     steps:[['Find ∠BDC.',`∠BDC = ${c}°`],['AB is parallel to DC, so ∠ABD = ∠BDC.',`∠ABD = ${c}°`],['Use triangle ABD.',`180° − ${a}° − ${c}° = ${x}°`]],slips:[s(180-a,'the whole angle at D was given','That is ∠ADC. Take away ∠BDC.'),s(c,'the base angle was given','That is ∠BDC. Now find ∠ADB.')]});}
   if(v===1)return m.ask({ask:'Find ∠ABD.',answer:c,unit:'°',context:[...facts,`∠DBC = ${t}°.`],picture:pic(`Angle DBC is ${t} degrees.`,[mark(P,'DBC',`${t}°`),mark(P,'ABD')]),
    clue:'Find the base angles of the isosceles triangle first.',start:`The base angles of triangle BCD add up to 180° − ${t}°.`,
    steps:[['Find ∠BDC.',`(180° − ${t}°) ÷ 2 = ${c}°`],['AB is parallel to DC, so ∠ABD = ∠BDC.',`∠ABD = ${c}°`]],slips:[s(180-t,'the base angles were not shared','That is the two base angles together. Divide by 2.'),s(180-c,'the angle was taken from 180°','∠ABD and ∠BDC are equal. They do not add up to 180°.')]});
   return m.ask({ask:'Find ∠DBC.',answer:t,unit:'°',context:[...facts,`∠ABD = ${c}°.`],picture:pic(`Angle ABD is ${c} degrees.`,[mark(P,'ABD',`${c}°`),mark(P,'DBC')]),
    clue:'The parallel sides carry the angle into the isosceles triangle.',start:`∠BDC is equal to ∠ABD, which is ${c}°.`,
    steps:[['AB is parallel to DC.',`∠BDC = ${c}°`],['BD = BC, so ∠BCD = ∠BDC.',`∠BCD = ${c}°`],['Find the third angle.',`180° − ${c}° − ${c}° = ${t}°`]],slips:[s(180-c,'one angle was taken from 180°','Take both base angles away from 180°.'),s(c,'the given angle was copied','∠DBC is the angle between the two equal sides. Find it with the angle sum.')]});
  }},
 {id:'p5-graph-remainder',family:'data-graphs:F013',from:[21750,57485],title:'What is left after adding up a graph',objective:'Add values from a graph and take them away from a total.',skillIds:['P4.S.GRAPH.01','P5.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r);
   if(v===0){const labels=['Food','Drinks','Transport','Books'],q=m.until(()=>{const vals=distinct(m,4,1,8),total=m.r.pick([20,24,30,36,40]);return {vals,total};},q=>sum(q.vals)<q.total);
    const spent=sum(q.vals),left=q.total-spent,ans=fraction(left,q.total);
    return m.ask({ask:`What fraction of the money did ${who} save? Give the simplest form.`,answer:ans,context:[`${who} had $${q.total}. The graph shows how much was spent, in dollars.`,'The rest of the money was saved.'],picture:bars(labels,q.vals,1),extra:{requireSimplified:true},
     clue:'Find the money saved, then write it over all the money.',start:'Add the four amounts in the graph.',
     steps:[['Add the money spent.',`${q.vals.join(' + ')} = ${spent}`],['Find the money saved.',`${q.total} − ${spent} = ${left}`],['Write it as a fraction of the total.',ans===`${left}/${q.total}`?ans:`${left}/${q.total} = ${ans}`]],slips:[s(fraction(spent,q.total),'the fraction spent was given','That is the fraction spent. Find the fraction saved.'),s(fraction(left,spent),'the money spent was used as the whole',`The whole is all the money, $${q.total}.`)]});}
   const days=['Mon','Tue','Wed','Thu','Fri'],vals=distinct(m,5,2,12).map(x=>x*5);
   if(v===1){const end=m.r.int(2,3),used=sum(vals.slice(0,end+1)),total=Math.ceil((sum(vals)+m.r.int(10,60))/10)*10,left=total-used;
    return m.ask({ask:`How many books were unsold at the end of ${DAY_NAMES[end]}?`,answer:left,context:[`A shop had ${total} books on Monday morning. The graph shows the number sold each day.`],picture:bars(days,vals,10),
     clue:`Add only the days up to ${DAY_NAMES[end]}.`,start:`Read the bars from Monday to ${DAY_NAMES[end]}.`,
     steps:[['Add the books sold.',`${vals.slice(0,end+1).join(' + ')} = ${used}`],['Take them away from the books at first.',`${total} − ${used} = ${left}`]],slips:[s(used,'the number sold was given','That is the number sold. Take it from the number at first.'),s(total-sum(vals),'all five days were used',`Stop at ${DAY_NAMES[end]}.`)]});}
   const labels=['Soccer','Swimming','Chess','Art'],other=m.r.int(6,30),total=sum(vals.slice(0,4))+other,used=total-other;
   return m.ask({ask:'How many pupils did not choose any of these four activities?',answer:other,context:[`${total} pupils each chose one activity. The graph shows how many chose four of the activities.`,'The rest chose something else.'],picture:bars(labels,vals.slice(0,4),10),
    clue:'Take the four groups away from all the pupils.',start:'Add the four bars.',
    steps:[['Add the pupils in the graph.',`${vals.slice(0,4).join(' + ')} = ${used}`],['Subtract from the total.',`${total} − ${used} = ${other}`]],slips:[s(used,'the pupils in the graph were given','That is the number who chose these four. Take it from the total.')]});
  }},
 {id:'p5-at-least',family:'data-graphs:F016',from:[45408],title:'How many have at least a number',objective:'Choose the right bars for “at least” or “more than” and add them.',skillIds:['P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),t=m.r.pick([['books','households','read','books in a month'],['pets','families','have','pets'],['goals','players','scored','goals'],['siblings','pupils','have','siblings']]),vals=distinct(m,6,1,14).map(x=>x*5),k=m.r.int(2,4);
   const lo=v===1?k+1:k,pick=v===2?vals.slice(0,k):vals.slice(lo),ans=sum(pick),word=v===0?`at least ${k}`:v===1?`more than ${k}`:`fewer than ${k}`;
   return m.ask({ask:`How many ${t[1]} ${t[2]} ${word} ${t[3]}?`,answer:ans,context:[`Each bar shows the number of ${t[1]} for one number of ${t[0]}, from 0 to 5.`],picture:bars(['0','1','2','3','4','5'],vals,10),
    clue:v===0?'“At least” includes that number and every bigger one.':v===1?'“More than” does not include that number.':'“Fewer than” does not include that number.',start:`Decide which bars fit “${word}”.`,
    steps:[['Choose the bars.',v===2?`0 to ${k-1}`:`${lo} to 5`],[`Add the number of ${t[1]}.`,`${pick.join(' + ')} = ${ans}`]],
    slips:[s(v===2?ans+vals[k]:v===1?ans+vals[k]:ans-vals[k],`the bar for ${k} was treated wrongly`,v===0?`“At least ${k}” includes ${k}.`:`Do not count the bar for ${k}.`),s(vals[k],'only one bar was read','Add every bar that fits, not just one.')]});
  }},
 {id:'p5-savings-and-spending',family:'data-graphs:F010',from:[11091,49341],title:'Spending worked out from savings',objective:'Use a fixed salary and a savings graph to compare spending.',skillIds:['P4.S.GRAPH.02','P5.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r),months=['Jan','Feb','Mar','Apr','May'],full=['January','February','March','April','May'],pay=m.r.pick([2400,3000,3600]),vals=distinct(m,5,2,11).map(x=>x*200),i=m.r.int(0,4),x=vals[i];
   const context=[`${who} earns $${num(pay)} each month, spends some and saves the rest.`,'The graph shows the money saved each month, in dollars.'],picture=bars(months,vals,400,true);
   if(v===0){const least=vals.indexOf(Math.min(...vals));return m.choose({ask:`In which month did ${who} spend the most?`,answer:full[least],context,picture,clue:'The same salary comes in each month. Less saved means more spent.',start:'Look for the month with the lowest point.',
     steps:[['The salary is the same each month, so the smallest saving gives the biggest spending.'],['Find the lowest point on the graph.',full[least]]],slips:[s(full[vals.indexOf(Math.max(...vals))],'the month with the most savings','That month has the most savings, so the least spending.')]},[full[vals.indexOf(Math.max(...vals))],...full]);}
   if(v===1)return m.ask({ask:`How much did ${who} spend in ${full[i]}?`,answer:pay-x,unit:'$',context,picture,clue:'Money spent is the salary minus the money saved.',start:`Read the savings for ${full[i]}.`,
     steps:[['Read the graph.',`$${x} saved`],['Take the savings away from the salary.',`${pay} − ${x} = ${pay-x}`]],slips:[s(x,'the savings were given','That is the money saved. Subtract it from the salary.')]});
   const ans=fraction(x,pay);
   return m.ask({ask:`What fraction of the salary did ${who} save in ${full[i]}? Give the simplest form.`,answer:ans,context,picture,extra:{requireSimplified:true},clue:'Put the money saved over the whole salary, then simplify.',start:`Read the savings for ${full[i]}.`,
    steps:[['Read the graph.',`$${x} saved`],['Write the fraction and simplify.',`${x}/${pay} = ${ans}`]],slips:[s(fraction(pay-x,pay),'the fraction spent was given','That is the fraction spent. Use the money saved.'),s(fraction(x,pay-x),'savings were compared with spending','The whole is the salary.')]});
  }},
 {id:'p5-number-table-rows',family:'patterns:F013',from:[85456],title:'Numbers arranged in rows',objective:'Find the pattern in a table of numbers and use it for a later row.',skillIds:['P4.S.WN.05','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3),c=m.r.int(3,4),heads=['A','B','C','D'].slice(0,c),row=(r:number)=>{const x=Array.from({length:c},(_,i)=>(r-1)*c+i+1);return r%2?x:x.reverse();};
   const picture=table('Numbers in rows',['Row',...heads.map(h=>`Column ${h}`)],[1,2,3,4].map(r=>[r,...row(r)])),context=['The numbers in the table carry on in the same way.'];
   const clue=`Each row has ${c} numbers, so the last number used in a row is ${c} times the row number. The order turns round in every other row.`;
   if(v===0){const n=m.r.int(9,20),x=row(n);
    return m.ask({ask:`Fill in Row ${n}.`,answer:JSON.stringify(x.map(String)),context,picture,clue,start:`Find the biggest number in Row ${n}.`,
     steps:[['Find the last number used in this row.',`${n} × ${c} = ${n*c}`],[`Row ${n} is an ${n%2?'odd':'even'} row, so it goes ${n%2?'from A to':'back to A from'} ${heads[c-1]}.`,x.join(', ')]],slips:[],
     extra:{structuredResponse:{kind:'number-fields',fields:heads.map(h=>({label:`Column ${h}`}))}}});}
   if(v===1){const N=m.r.int(50,150),r=Math.ceil(N/c);
    return m.ask({ask:`In which row will you find the number ${N}?`,answer:r,context,picture,clue,start:`Divide ${N} by ${c}.`,
     steps:[['Divide by the number in each row.',`${N} ÷ ${c} = ${Math.floor(N/c)} remainder ${N%c}`],[N%c?'A remainder means it is in the next row.':'There is no remainder, so it ends that row.',`Row ${r}`]],
     slips:[s(Math.floor(N/c),'the remainder was forgotten','The numbers left over go into one more row.'),s(r+1,'one row too many','Check the last number of the row before.')]});}
   const n=m.r.int(10,30),x=row(n),total=sum(x);
   return m.ask({ask:`What is the sum of the numbers in Row ${n}?`,answer:total,context,picture,clue,start:`Find the biggest number in Row ${n}.`,
    steps:[['Find the biggest number.',`${n} × ${c} = ${n*c}`],['Add the numbers in the row.',`${[...x].sort((a,b)=>a-b).join(' + ')} = ${total}`]],slips:[s(n*c,'only the last number was given','Add all the numbers in the row.'),s(total-c*c,'the row before was used',`Check that you are using Row ${n}.`)]});
  }},
 {id:'p5-ferry-time-zone',family:'time:F002',from:[11749],title:'Ferry times to a place with another clock',objective:'Add journey times and allow for a place whose clock is one hour behind.',skillIds:['P3.S.TIME.03','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),boats=['Ferry A','Ferry B','Ferry C','Ferry D'],place=m.r.pick(['Coral Island','Palm Island','Pearl Island']);
   const q=m.until(()=>{
    const dep=boats.map(()=>m.r.int(96,186)*5),dur=boats.map(()=>m.r.int(14,26)*5),arr=dep.map((d,i)=>d+dur[i]-60);
    const days=boats.map(()=>distinct(m,3,0,4).sort((a,b)=>a-b)),day=m.r.int(0,4),meet=m.r.int(110,200)*5;
    const run=boats.map((_,i)=>i).filter(i=>days[i].includes(day));
    return {dep,dur,arr,days,day,meet,run};
   },q=>new Set(q.arr).size===4&&(v===0||(v===1?q.arr.filter(a=>a>=q.meet).length>=2&&q.arr.some(a=>a<q.meet):q.run.length>=3&&new Set(q.run.map(i=>Math.abs(q.arr[i]-q.meet))).size===q.run.length&&q.run.length<4)));
   const short=DAY_NAMES.map(d=>d.slice(0,3)),dtext=(n:number)=>n<60?`${n} min`:`${Math.floor(n/60)} h${n%60?` ${n%60} min`:''}`;
   const picture=table(`Ferries from Singapore to ${place}`,['Ferry','Leaves (Singapore time)','Journey',...(v===2?['Sails on']:[])],boats.map((b,i)=>[b,clock(q.dep[i]),dtext(q.dur[i]),...(v===2?[q.days[i].map(d=>short[d]).join(', ')]:[])]));
   const context=[`The clocks on ${place} are 1 hour behind the clocks in Singapore.`];
   if(v===0){const i=m.r.int(0,3),ans=clock(q.arr[i]);
    return m.choose({ask:`Mrs Lim takes ${boats[i]}. What is the time on ${place} when she arrives?`,answer:ans,context,picture,clue:'Find the Singapore time of arrival first. Then move back 1 hour.',start:`${boats[i]} leaves at ${clock(q.dep[i])} and the journey takes ${dtext(q.dur[i])}`,
     steps:[['Find the arrival in Singapore time.',`${clock(q.dep[i])} + ${dtext(q.dur[i])} = ${clock(q.arr[i]+60)}`],['Take away 1 hour for the island.',ans]],
     slips:[s(clock(q.arr[i]+60),'Singapore time was given','That is the time in Singapore. The island is 1 hour behind.'),s(clock(q.arr[i]+120),'an hour was added','Behind means an earlier time. Take 1 hour away.')]},[clock(q.arr[i]+60),clock(q.arr[i]+120),clock(q.arr[i]-60)]);}
   const usable=v===1?[0,1,2,3].filter(i=>q.arr[i]>=q.meet):q.run;
   const best=usable.reduce((a,b)=>Math.abs(q.arr[b]-q.meet)<Math.abs(q.arr[a]-q.meet)?b:a);
   const list=(v===1?[0,1,2,3]:q.run).map(i=>`${boats[i]}: ${clock(q.arr[i])}`).join(', ');
   return m.choose({ask:v===1?`Mr Tan wants to arrive at or after ${clock(q.meet)} island time, and wait as little as possible after that time. Which ferry should he take?`:`Mr Tan is going on ${DAY_NAMES[q.day]}. Which ferry that sails that day arrives closest to ${clock(q.meet)} island time?`,
    answer:boats[best],context,picture,clue:'Change every ferry into an arrival time on the island before comparing.',start:v===1?'For each ferry, add the journey time and take away 1 hour.':`First pick the ferries that sail on ${DAY_NAMES[q.day]}.`,
    steps:[['Find the arrival times on the island.',list],[v===1?`From ${clock(q.meet)} onwards, choose the earliest arrival.`:`The time wanted is ${clock(q.meet)}, so choose the nearest arrival.`,boats[best]]]},boats);
  }},
 {id:'p5-odd-seat-rows',family:'patterns:F004',from:[11752],title:'Odd seat numbers in growing rows',objective:'Use the number of seats in each row to find odd seat numbers.',skillIds:['P4.S.WN.05','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3),first=m.r.int(1,3),n=m.r.int(7,13),sizes=(r:number)=>Array.from({length:r},(_,i)=>first+i),upto=(r:number)=>sum(sizes(r));
   const rows=[1,2,3,4].map(r=>[r,Array.from({length:first+r-1},(_,i)=>2*(upto(r-1)+i)+1).join(', ')]);
   const picture=table('Theatre seats',['Row','Seat numbers'],rows),context=['The seats have odd numbers in order. Each row has 1 more seat than the row before it.'];
   const clue='Count how many seats there are up to a row. For example, the 5th odd number is 2 × 5 − 1.';
   const list=sizes(n).join(' + '),total=upto(n),before=upto(n-1);
   if(v===0)return m.ask({ask:`What is the greatest seat number in Row ${n}?`,answer:2*total-1,context,picture,clue,start:`Count the seats in Rows 1 to ${n}.`,
     steps:[['Add the seats in the rows.',`${list} = ${total}`],[`The last seat has the ${total}th odd number.`,`2 × ${total} − 1 = ${2*total-1}`]],slips:[s(total,'the number of seats was given','That is how many seats there are. Find the odd number for it.'),s(2*total,'an even number was given','Seat numbers are odd. Take away 1.')]});
   if(v===2)return m.ask({ask:`What is the smallest seat number in Row ${n}?`,answer:2*before+1,context,picture,clue,start:`Count the seats in the rows before Row ${n}.`,
     steps:[['Add the seats before this row.',`${sizes(n-1).join(' + ')} = ${before}`],['The next odd number starts the row.',`2 × ${before} + 1 = ${2*before+1}`]],slips:[s(2*before-1,'the last seat of the row before','That seat is in the row before. Go to the next odd number.'),s(2*total-1,'the greatest number was given','That is the last seat. Find the first seat.')]});
   const k=before+m.r.int(1,first+n-1),seat=2*k-1;
   return m.ask({ask:`Which row is seat number ${seat} in?`,answer:n,context,picture,clue,start:`Find which odd number ${seat} is: add 1 and halve it.`,
    steps:[['Find its place in the list of seats.',`(${seat} + 1) ÷ 2 = ${k}`],[`Rows 1 to ${n-1} hold ${before} seats. Rows 1 to ${n} hold ${total} seats.`],[`Seat ${k} is in this row.`,`Row ${n}`]],slips:[s(n-1,'the row before was given',`Rows 1 to ${n-1} are already full before this seat.`),s(n+1,'one row too many','Add the seats row by row and stop as soon as you pass the seat.')]});
  }},
 {id:'p5-postage-charges',family:'new:postage-charge',from:[45129],title:'Postage from a price table',objective:'Read a table of charges and add the extra charge for every further step.',skillIds:['P4.S.GRAPH.01','P5.S.RATE.02'],
  make:m=>{
   const a=m.r.int(6,12)/10,b=a+m.r.int(3,6)/10,c=m.r.int(2,6)/10,extra=m.r.int(2,6),w=100+50*(extra-1)+m.r.pick([10,20,30,40,50]),cost=Number((b+extra*c).toFixed(2)),$=(x:number)=>`$${x.toFixed(2)}`;
   return m.ask({ask:`How much does it cost to send a parcel of mass ${w} g?`,answer:cost,unit:'dollars',context:['A part of an extra 50 g is charged as a full 50 g.'],
    picture:table('Postage charges',['Mass','Charge'],[['Not more than 50 g',$(a)],['More than 50 g but not more than 100 g',$(b)],['Each extra 50 g or part of it, above 100 g',$(c)]]),
    clue:'Pay for the first 100 g, then count the extra lots of 50 g.',start:`Find how much heavier than 100 g the parcel is.`,
    steps:[['Find the extra mass.',`${w} − 100 = ${w-100} g`],['Count the lots of 50 g, rounding up.',`${extra} lots`],['Add the extra charge to the charge for 100 g.',`${$(b)} + ${extra} × ${$(c)} = ${$(cost)}`]],
    slips:[s(Number((b+(extra-1)*c).toFixed(2)),'the part of 50 g was left out','A part of 50 g is charged as a full 50 g.'),s(Number((extra*c).toFixed(2)),'the first 100 g was left out','Add the charge for the first 100 g.'),s(Number((a+b+extra*c).toFixed(2)),'both first charges were added',`${$(b)} already covers the whole of the first 100 g.`)]});
  }},
 {id:'p5-two-kinds-of-notes',family:'new:two-note-values',from:[38126],title:'Two kinds of notes',objective:'Group notes into equal sets to find how many there are of each kind.',skillIds:['P4.S.MD.03','P5.S.WN.03'],
  make:m=>{
   const [a,b]=m.r.pick([[2,5],[2,10],[5,10]]),k=m.r.int(2,4),g=m.r.int(3,12),set=a*k+b,total=set*g,askA=m.variant(2)===0,[who]=two(m.r),ans=askA?k*g:g;
   return m.ask({ask:`How many $${askA?a:b} notes does ${who} have?`,answer:ans,context:[`${who} has only $${a} notes and $${b} notes.`,`There are ${k===2?'twice':`${k} times`} as many $${a} notes as $${b} notes. The notes are worth $${total} altogether.`],
    clue:`Make sets, each with 1 note of $${b} and ${k} notes of $${a}.`,start:'Find the value of one set.',
    steps:[['Find the value of one set.',`${k} × $${a} + $${b} = $${set}`],['Find the number of sets.',`${total} ÷ ${set} = ${g}`],[`Find the $${askA?a:b} notes.`,askA?`${g} × ${k} = ${ans}`:`${g} × 1 = ${ans}`]],
    slips:[s(askA?g:k*g,'the other kind of note was counted',`That is the number of $${askA?b:a} notes.`),s(Math.floor(total/(a+b)),'one note of each was taken as a set',`Each set needs ${k} notes of $${a}.`)]});
  }},
 {id:'p5-equilateral-isosceles',family:'new:equilateral-isosceles-angle',from:[53883],title:'Equilateral and isosceles triangles joined',objective:'Use the angles of two special triangles to find an angle.',skillIds:['P5.S.SHAPE.01','P5.S.SHAPE.03'],
  make:m=>{
   const v=m.variant(2),t=m.until(()=>2*m.r.int(20,65),x=>x!==60&&x!==100),half=(180-t)/2,x=60+half,A:Pt=[5,0],C:Pt=[0,0],B:Pt=polar(C,5,-60),D:Pt=[2.5,2.5*cot(t/2)];
   const P:Points={A,B,C,D};
   const facts=['ABC is an equilateral triangle.','ACD is an isosceles triangle with AD = CD.'];
   const equals:FigureItem[]=[{k:'equal',a:P.A,b:P.B},{k:'equal',a:P.B,b:P.C},{k:'equal',a:P.C,b:P.A},{k:'equal',a:P.D,b:P.A,n:2},{k:'equal',a:P.D,b:P.C,n:2}];
   const pic=(extra:string,marks:FigureItem[])=>draw(`Equilateral triangle ABC with an isosceles triangle ACD on side AC, where AD equals CD. ${extra}`,P,['ABCA','CDA'],[...equals,...marks]);
   if(v===0)return m.ask({ask:'Find ∠BAD.',answer:x,unit:'°',context:[...facts,`∠ADC = ${t}°.`],picture:pic(`Angle ADC is ${t} degrees.`,[mark(P,'ADC',`${t}°`),mark(P,'BAD')]),
    clue:'∠BAD is made of one angle from each triangle.',start:`Find ∠DAC from triangle ACD, which has ${t}° at D.`,
    steps:[['Find ∠DAC.',`(180° − ${t}°) ÷ 2 = ${half}°`],['Every angle of the equilateral triangle is 60°.',`∠CAB = 60°`],['Add the two angles.',`${half}° + 60° = ${x}°`]],slips:[s(half,'only one part of the angle','That is ∠DAC. Add ∠CAB.'),s(60+180-t,'the base angles were not shared','Share the two base angles of triangle ACD equally.')]});
   return m.ask({ask:'Find ∠ADC.',answer:t,unit:'°',context:[...facts,`∠BAD = ${x}°.`],picture:pic(`Angle BAD is ${x} degrees.`,[mark(P,'BAD',`${x}°`),mark(P,'ADC')]),
    clue:'Take the equilateral angle out of ∠BAD first.',start:`∠CAB is 60°, so find ∠DAC from ${x}°.`,
    steps:[['Find ∠DAC.',`${x}° − 60° = ${half}°`],['∠DCA is the same as ∠DAC. Find the third angle.',`180° − ${half}° − ${half}° = ${t}°`]],slips:[s(half,'only ∠DAC was found','That is ∠DAC. Now find the angle at D.'),s(180-half,'only one base angle was taken away','Take both base angles away from 180°.')]});
  }},
 {id:'p5-share-as-mixed',family:'new:share-as-mixed',from:[50538],title:'Sharing that gives a mixed number',objective:'Write the result of a division as a mixed number.',skillIds:['P5.S.FRAC.01','P5.S.FRAC.02'],
  make:m=>{
   const {n,k}=m.until(()=>({n:m.r.int(5,29),k:m.r.int(3,9)}),q=>q.n>q.k&&gcd(q.n,q.k)===1),w=Math.floor(n/k),r=n%k,ans=`${w} ${r}/${k}`;
   const t=m.r.pick([[`${n} pizzas are shared equally among ${k} children.`,'How many pizzas does each child get?'],[`${n} ℓ of juice is poured equally into ${k} jugs.`,'How many litres are in each jug?'],[`A ${n} m ribbon is cut into ${k} equal pieces.`,'How many metres long is each piece?'],[`${n} kg of rice is packed equally into ${k} bags.`,'How many kilograms are in each bag?']]);
   return m.ask({ask:`${t[1]} Give your answer as a mixed number.`,answer:ans,context:[t[0]],extra:{requireMixed:true},
    clue:'Sharing equally is a division. A division can be written as a fraction.',start:`Write ${n} ÷ ${k} as a fraction.`,
    steps:[['Write the division as a fraction.',`${n} ÷ ${k} = ${n}/${k}`],['Take out the wholes.',`${n}/${k} = ${ans}`]],slips:[s(`${k}/${n}`,'the fraction was upside down','The amount being shared goes on top.'),s(String(w),'the remainder was dropped','Share the left-over part too.')]});
  }},
 {id:'p5-times-then-half',family:'new:number-from-multiple',from:[95120],title:'Find the number, then use it',objective:'Undo a multiplication or division to find a number, then halve or double it.',skillIds:['P4.S.MD.01','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(2),t=m.r.int(3,9);
   if(v===0){const half=m.r.int(11,60),n=2*half,prod=t*n;
    return m.ask({ask:'What is half of the number?',answer:half,context:[`${t} times a number is ${prod}.`],clue:'Work backwards. Division undoes multiplication.',start:`Divide ${prod} by ${t} to find the number.`,
     steps:[['Find the number.',`${prod} ÷ ${t} = ${n}`],['Halve it.',`${n} ÷ 2 = ${half}`]],slips:[s(n,'the number itself was given','That is the number. The question asks for half of it.'),s(prod/2,`half of ${prod} was taken`,`First find the number. It is not ${prod}.`)]});}
   const q=m.r.int(12,60),n=t*q;
   return m.ask({ask:'What is twice the number?',answer:2*n,context:[`A number divided by ${t} is ${q}.`],clue:'Work backwards. Multiplication undoes division.',start:`Multiply ${q} by ${t} to find the number.`,
    steps:[['Find the number.',`${q} × ${t} = ${n}`],['Double it.',`${n} × 2 = ${2*n}`]],slips:[s(n,'the number itself was given','That is the number. Double it.'),s(2*q,`${q} was doubled`,'First find the number.')]});
  }},
];
export default define(5,PATTERNS);
