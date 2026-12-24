import {define,type Maker,type Pattern} from './define';
import {figure,polar,type FigureItem,type Pt} from './figure';
import {NAMES,gcd,num,type Slip,type Step} from '../core/kit';

/** Drawing and judging angles, circle area ratios, shared costs and stocks used up round by round. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const words=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const dot=(at:Pt):FigureItem=>({k:'dot',at});
const line=(...p:Pt[]):FigureItem=>({k:'line',p});
const turnBetween=(a:number,b:number)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d;};
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);

/* ---------- draw an angle with a protractor ---------- */
const drawAngle=(m:Maker)=>{
 const v=m.variant(3),left=m.r.int(0,1)===1,baseline=(left?180:0)+m.r.int(-3,3)*5,[A,B,C]=m.r.pick([['A','B','C'],['P','Q','R'],['X','Y','Z'],['D','E','F']]),name=`∠${A}${B}${C}`;
 const x=m.r.int(25,75),y=m.r.int(30,80),more=m.r.int(5,70);
 const size=v===0?m.until(()=>m.r.int(15,165),n=>n!==90):v===1?90+more:180-x-y;
 if(size===90)return drawAngle(m);
 const context=[`The arm ${B}${A} is already drawn. ${B} is the vertex.`,...(v===2?[`A triangle has two angles of ${x}° and ${y}°.`]:[])];
 const ask=v===0?`Use the protractor to draw ${name} = ${size}°.`:v===1?`Draw ${name} so that it is ${more}° bigger than a right angle.`:`Draw ${name} equal to the third angle of the triangle.`;
 const read=`Start at 0° on the arm ${B}${A} and turn until you reach ${size}°. Mark ${C} there and join it to ${B}.`;
 return m.ask({context,ask,answer:size,unit:'°',
  clue:'The centre of the protractor sits on the vertex. Read the scale that starts at 0° on the arm already drawn.',
  start:v===0?`Find the 0° that lies on ${B}${A}. Will your new arm open less than or more than a right angle?`:v===1?'Work out the size first. A right angle is 90°.':'Work out the third angle first. The angles of a triangle add up to 180°.',
  steps:[...(v===1?[['Find the size of the angle.',`90° + ${more}° = ${size}°`] as Step]:v===2?[['Find the third angle.',`180° − ${x}° − ${y}° = ${size}°`] as Step]:[[`The angle is ${size<90?'acute, so the arms open less than a right angle':'obtuse, so the arms open more than a right angle'}.`] as Step]),['Draw it.',read]],
  slips:[s(180-size,'the other scale on the protractor was read',`Start counting from 0° on ${B}${A}, not from the other side.`),...(v===2?[s(x+y,'the two angles were only added','Take that total away from 180°.')]:[])],
  extra:{angleConstruction:{baseline,direction:left?-1:1,vertexLabel:B,baseLabel:A,endLabel:C}}});
};

/* ---------- angles on a dot grid ---------- */
const heading=(v:Pt)=>Math.atan2(v[1],v[0])*180/Math.PI;
const between=(u:Pt,v:Pt)=>turnBetween(heading(u),heading(v));
const plus=(a:Pt,b:Pt):Pt=>[a[0]+b[0],a[1]+b[1]];
const LETTERS=['A','B','C','D'];
function dots(columns:number,rows:number):FigureItem[]{return range(columns*rows).map(i=>dot([i%columns,Math.floor(i/columns)]));}
const STEPS:Pt[]=range(49).map(i=>[i%7-3,Math.floor(i/7)-3] as Pt).filter(([a,b])=>(a||b)&&Math.abs(b)<=2&&Math.abs(a)<=2);
const gridAngle=(m:Maker)=>{
 const v=m.variant(3);
 if(v===0){
  const x=m.until(()=>{const u=m.r.pick([[2,0],[2,1],[1,1],[2,-1],[1,0]] as Pt[]),w=m.r.pick(STEPS),others=m.r.shuffle([...STEPS]);return {u,w,others};},
   ({u,w})=>between(u,w)>=20&&between(u,w)<=160&&u[0]*w[1]-u[1]*w[0]>0);
  const size=between(x.u,x.w),Q:Pt=[2,2],Y:Pt=[9,2],wrong:Pt[]=[];
  for(const d of x.others){if(wrong.length===3)break;const a=between(x.u,d);if(Math.abs(a-size)>14&&a>5&&[x.w,x.u,...wrong].every(o=>turnBetween(heading(o),heading(d))>12))wrong.push(d);}
  const ends=m.r.shuffle([x.w,...wrong]),answer=`Dot ${LETTERS[ends.indexOf(x.w)]}`,P=plus(Q,x.u),R=plus(Q,x.w),X=plus(Y,x.u);
  const picture=figure('A dot grid. On the left, angle PQR is drawn. On the right, only the arm YX is drawn, and four dots near Y are labelled A, B, C and D.',[...dots(12,5),line(P,Q,R),line(Y,X),words(P,'P',8,9),words(Q,'Q',-9,-9),words(R,'R',-9,9),words(Y,'Y',-9,-9),words(X,'X',9,9),...ends.map((d,i)=>words(plus(Y,d),LETTERS[i],0,12))]);
  const step=([a,b]:Pt)=>[a?`${Math.abs(a)} to the ${a>0?'right':'left'}`:'',b?`${Math.abs(b)} ${b>0?'up':'down'}`:''].filter(Boolean).join(' and ');
  return m.choose({context:['∠XYZ is to be made the same size as ∠PQR by joining Y to a point Z.'],ask:'Without using a protractor, decide which dot should be the point Z.',answer,picture,
   clue:'The arm YX goes the same way from Y as the arm QP goes from Q. So the other arm can be copied step by step.',start:'Count the grid steps from Q to R, across and then up or down.',
   steps:[['YX is a copy of QP.'],[`To get from Q to R on the grid, count ${step(x.w)}.`],[`Take the same steps from Y.`,answer]]},LETTERS.map(l=>`Dot ${l}`));
 }
 const kind=v===1?m.r.pick(['a right','an acute','an obtuse']):'a right';
 const x=m.until(()=>{const u=m.r.pick([[2,0],[2,1],[1,1],[1,2],[2,-1],[1,-1],[-2,0],[-2,1],[-1,1]] as Pt[]),ends=m.r.shuffle([...STEPS]);
   const is=(d:Pt)=>{const dp=u[0]*d[0]+u[1]*d[1],a=between(u,d);return kind==='a right'?dp===0:kind==='an acute'?a>10&&a<72:a>108&&a<170;};
   const not=(d:Pt)=>{const a=between(u,d);return kind==='a right'?Math.abs(a-90)>14&&a>10&&a<170:kind==='an acute'?a>=89.9&&a<=179:a<=90.1&&a>10;};
   const good=ends.find(is),bad:Pt[]=[];for(const d of ends){if(bad.length===3)break;if(not(d)&&good&&[good,...bad].every(o=>turnBetween(heading(o),heading(d))>12))bad.push(d);}
   return {u,good,bad};},x=>!!x.good&&x.bad.length===3);
 const B:Pt=[3,3],A=plus(B,x.u),ends=m.r.shuffle([x.good!,...x.bad]);
 const picture=figure('A dot grid with the line segment AB and four dots labelled C, D, E and F.',[...dots(7,7),line(A,B),words(A,'A',9,9),words(B,'B',-9,-9),...ends.map((d,i)=>words(plus(B,d),'CDEF'[i],0,12))]);
 const real=`Dot ${'CDEF'[ends.indexOf(x.good!)]}`;
 return m.choose({context:['AB is drawn on a dot grid.'],ask:`Which dot can be joined to B so that the angle at B, between BA and the new line, is ${kind} angle?`,answer:real,picture,
  clue:'Compare with the corner of a square: a right angle is a square corner, an acute angle is smaller and an obtuse angle is bigger.',start:'Imagine the square corner at B with one side along BA. Which dots lie inside it, on its edge or outside it?',
  steps:[['Picture a square corner at B with one side along BA.'],[`For each dot, see whether the line from B opens less than, exactly or more than that corner.`],[`Only one dot gives ${kind} angle.`,real]]},[...'CDEF'].map(l=>`Dot ${l}`));
};

/* ---------- clock hands on the hour ---------- */
const apart=(h:number)=>Math.min(30*h,360-30*h);
const oclock=(h:number)=>`${h} o’clock`;
const clockHands=(m:Maker)=>{
 const v=m.variant(3),marks:Step=['The 12 hour marks share a full turn equally.','360° ÷ 12 = 30° between one number and the next'];
 const clue='At an o’clock time the minute hand points at 12 and the hour hand points at a number. Count the gaps between them.';
 if(v===0){const h=m.r.int(1,11),size=apart(h),answer=oclock(h),wrong=m.r.shuffle(range(12).map(i=>i+1).filter(k=>k<12&&apart(k)!==size)).slice(0,3);
  return m.choose({ask:`At which of these times is the angle between the hour hand and the minute hand ${size}°? Use the smaller angle.`,answer,clue,start:`Work out how many of the gaps between hour marks make ${size}°.`,
   steps:[marks,['Find the number of gaps needed.',`${size} ÷ 30 = ${size/30}`],[`At this time the hour hand is that many gaps from 12.`,answer]]},wrong.map(oclock));}
 const h=m.r.pick([1,2,3,4,5,7,8,9,10,11]),size=apart(h),other=12-h,low=Math.min(h,other);
 if(v===1)return m.choose({ask:`The clock shows ${oclock(h)}. At which other o’clock time is the smaller angle between the two hands the same size?`,picture:{type:'clock',minutes:h*60},answer:oclock(other),clue,start:'Count the gaps from 12 to the hour hand. Then count the same number of gaps the other way round.',
  steps:[marks,[`The hour hand is ${size/30} gaps from 12.`,`${size/30} × 30° = ${size}°`],['The same number of gaps on the other side of 12.',oclock(other)]]},m.r.shuffle(range(11).map(i=>i+1).filter(k=>k!==other&&k!==h)).slice(0,3).map(oclock));
 const who=m.r.pick(NAMES);
 return m.pair({context:[`${who} looks at a clock at two different o’clock times. Each time, the smaller angle between the hands is ${size}°.`],ask:'Which two hours could these be? Write the smaller hour first.',clue,start:`How many gaps between hour marks make ${size}°?`,
  steps:[marks,['Find the number of gaps.',`${size} ÷ 30 = ${size/30}`],['Count that many gaps from 12, clockwise and then anticlockwise.',`${oclock(low)} and ${oclock(12-low)}`]]},[low,12-low],['Earlier hour','Later hour']);
};

/* ---------- count the angles bigger than a right angle ---------- */
const bigAngles=(m:Maker)=>{
 const v=m.variant(2),n=m.r.int(5,8),reflex=m.r.int(0,n-1);
 const sizes=m.until(()=>range(n).map(i=>i===reflex?5*m.r.int(44,62):m.r.pick([()=>90,()=>5*m.r.int(7,14),()=>5*m.r.int(22,32)])()),a=>a.includes(90)&&a.some(x=>x<90)&&a.some(x=>x>90&&x<180));
 const items:FigureItem[]=sizes.flatMap((size,i)=>{const at:Pt=[(i%4)*10,i<4?0:-10],base=m.r.int(0,71)*5,a=polar(at,3.6,base),b=polar(at,3.6,base+size);
  return [line(a,at,b),{k:'angle' as const,at,a,b,...(size===90?{right:true}:{}),...(size>180?{reflex:true}:{})},words([at[0],at[1]-4.4],`(${i+1})`)];});
 const picture=figure(`${n} angles, numbered 1 to ${n}. Each has an arc or a square corner marking which angle is meant.`,items);
 const count=sizes.filter(x=>v?x>90&&x<180:x>90).length,right=sizes.map((x,i)=>x===90?i+1:0).filter(Boolean),big=sizes.map((x,i)=>(v?x>90&&x<180:x>90)?i+1:0).filter(Boolean);
 return m.ask({context:['Each marked angle is shown by a small arc. A small square marks a right angle.'],ask:v?'How many of the marked angles are obtuse angles?':'How many of the marked angles are bigger than a right angle?',answer:count,picture,
  clue:v?'An obtuse angle is bigger than a right angle but smaller than a straight line.':'Compare each marked angle with a square corner. Check which side of the arms the arc is on.',start:'Go through the angles in order and say “smaller”, “right angle” or “bigger” for each.',
  steps:[[`The square corners are right angles, so they do not count: ${right.join(', ')}.`],...(v?[['An angle whose arc goes round more than a straight line is a reflex angle, not an obtuse angle.',`number ${reflex+1}`] as Step]:[['An arc that goes the long way round marks a reflex angle, which is bigger than a right angle.',`number ${reflex+1}`] as Step]),[`The angles that count are ${big.join(', ')}.`,`${count}`]],
  slips:[s(v?count+1:count-1,v?'the reflex angle was counted as obtuse':'the reflex angle was left out',v?'One arc goes more than half a turn. That angle is reflex, not obtuse.':'Look for the arc that goes the long way round. That angle is bigger too.'),s(count+right.length,'the right angles were counted','A right angle is not bigger than a right angle.')]});
};

/* ---------- copy an angle by extending its arms ---------- */
const extendArms=(m:Maker)=>{
 const v=m.variant(3),base=m.r.int(0,71)*5,x=v===0?5*m.r.int(8,26):m.r.int(28,152),O:Pt=[0,0],P=polar(O,5,base),Q=polar(O,5,base+x),R=polar(O,5,base+180),S=polar(O,5,base+x+180);
 const out=(at:Pt,t:string)=>words(at,t,Math.round(at[0]*3),Math.round(at[1]*3));
 const given=[line(P,O,Q),dot(O),out(P,'P'),out(Q,'Q'),words(O,'O',Math.round(-9*Math.cos((base+x/2)*Math.PI/180)),Math.round(-9*Math.sin((base+x/2)*Math.PI/180)))];
 if(v===0){
  const spare=m.until(()=>m.r.shuffle(range(72).map(i=>i*5)).slice(0,2),d=>d.every(a=>[base,base+x,base+180,base+x+180].every(o=>turnBetween(a,o)>=28))&&turnBetween(d[0],d[1])>=28);
  const ends=m.r.shuffle([R,S,...spare.map(a=>polar(O,5,a))]),pairName=(i:number,j:number)=>`${LETTERS[Math.min(i,j)]} and ${LETTERS[Math.max(i,j)]}`,i=ends.indexOf(R),j=ends.indexOf(S),answer=pairName(i,j);
  const rest=range(4).filter(k=>k!==i&&k!==j),wrong=m.r.shuffle([pairName(i,rest[0]),pairName(j,rest[1]),pairName(rest[0],rest[1]),pairName(i,rest[1]),pairName(j,rest[0])]).slice(0,3);
  return m.choose({context:['The arms PO and QO are each extended in a straight line past O.'],ask:'Which two dots do the extended arms pass through?',answer,picture:figure('Angle POQ at O, with four dots labelled A, B, C and D around O.',[...given,...ends.flatMap((at,k)=>[dot(at),out(at,LETTERS[k])])]),
   clue:'A straight line carries on in exactly the same direction. Lay a ruler along one arm and look past O.',start:'Follow the line from P through O and keep going. Which dot do you reach?',
   steps:[['Extend PO past O with a ruler.',`it reaches ${LETTERS[i]}`],['Extend QO past O.',`it reaches ${LETTERS[j]}`],['The new angle is vertically opposite ∠POQ, so it is the same size.',answer]]},wrong);
 }
 const picture=figure(`Angle POQ of ${x} degrees at O.`,[...given,{k:'angle',at:O,a:P,b:Q,t:`${x}°`}]),context=[`∠POQ = ${x}°.`,'PO is extended past O to the point R. QO is extended past O to the point S.'];
 const same=v===1,answer=same?x:180-x;
 return m.ask({context,ask:`Without measuring, find ∠${same?'ROS':'ROQ'}.`,answer,unit:'°',picture,
  clue:same?'When two straight lines cross, the angles facing each other are equal.':'Angles on a straight line add up to 180°.',start:same?'Sketch both extended lines. Which angle faces ∠POQ across the point O?':'R, O and P lie on one straight line. Which angle sits next to ∠ROQ on that line?',
  steps:same?[['PR and QS are straight lines that cross at O.'],['∠ROS is vertically opposite ∠POQ, so they are equal.',`${x}°`]]:[['ROP is a straight line.'],['∠ROQ and ∠POQ make up the straight angle.',`180° − ${x}° = ${answer}°`]],
  slips:[s(same?180-x:x,same?'angles on a line were used instead':'the angle was taken as vertically opposite',same?'∠ROS faces ∠POQ across O, so no subtraction is needed.':'∠ROQ is next to ∠POQ on a straight line, not facing it.'),s(360-x,'the rest of the full turn was found','That is all the rest of the turn. Look for the single angle named.')]});
};

/* ---------- circle areas from a ratio of diameters ---------- */
const circles=(m:Maker)=>{
 const v=m.variant(3);
 if(v===0){
  const {k,a,b}=m.until(()=>({k:m.r.int(1,3),a:m.r.int(1,6),b:m.r.int(2,13)}),x=>gcd(x.a,x.b)===1&&x.a/x.b<=(x.k===1?.8:x.k===2?.5:.45)&&x.a/x.b>=.15);
  const R=b,r=a,at:Pt[]=k===1?[[0,r-R]]:k===2?[[r-R,0],[R-r,0]]:[90,210,330].map(d=>polar([0,0],R-r,d));
  const picture=figure(`${k===1?'One small shaded circle':`${k} identical small shaded circles`} inside a big circle.`,[{k:'circle',c:[0,0],r:R},...at.map(c=>({k:'circle' as const,c,r,fill:'shade' as const}))]);
  const top=k*a*a,rest=b*b-top,g=gcd(top,rest);
  return m.pair({context:[`${k===1?'A small circle lies':`${k} identical small circles lie`} inside a big circle${k>1?' without overlapping':''}. The diameter of ${k===1?'the small circle':'each small circle'} and the diameter of the big circle are in the ratio ${a} : ${b}.`],ask:'Find the ratio of the shaded area to the unshaded area. Give it in its simplest form.',picture,
   clue:'The area of a circle grows with the square of its diameter, and π cancels out of the ratio.',start:`Treat the diameters as ${a} units and ${b} units. Compare ${a} × ${a} with ${b} × ${b}.`,
   steps:[['The areas are in the ratio of the diameters multiplied by themselves.',`small : big = ${a*a} : ${b*b}`],...(k>1?[[`Shaded area of ${k} small circles.`,`${k} × ${a*a} = ${top} parts`] as Step]:[]),['The unshaded part is the big circle without the shaded part.',`${b*b} − ${top} = ${rest} parts`],['Simplify.',`${top/g} : ${rest/g}`]]},[top/g,rest/g],['Shaded (first term)','Unshaded (second term)']);
 }
 const three=m.until(()=>m.r.shuffle(range(8).map(i=>i+2)).slice(0,3).sort((a,b)=>a-b),([a,b,c])=>gcd(gcd(a,b),c)===1),unit=m.r.int(2,9);
 if(v===1){const [i,j]=m.r.shuffle([0,1,2]).slice(0,2),L=['A','B','C'],given=three[i]*unit,ans=three[j]*unit,sq=three.map(x=>x*x);
  let x=0;const picture=figure('Three circles A, B and C of different sizes.',three.flatMap((r,k)=>{x+=r;const c:Pt=[x,r];x+=r+1.5;return [{k:'circle' as const,c,r,fill:'c' as const},words([c[0],0],L[k],0,-13)];}));
  return m.ask({context:[`The areas of circles A, B and C are in the ratio ${sq.join(' : ')}.`,`The radius of circle ${L[i]} is ${given} cm.`],ask:`What is the radius of circle ${L[j]}?`,answer:ans,unit:'cm',picture,
   clue:'An area ratio comes from the radius ratio multiplied by itself. Work backwards by finding which number times itself gives each term.',start:`Which number times itself gives ${sq[0]}? Do the same for the other two terms.`,
   steps:[['Find the radius ratio by taking the square root of each term.',`${three.join(' : ')}`],[`Find one part using circle ${L[i]}.`,`${given} ÷ ${three[i]} = ${unit} cm`],[`Circle ${L[j]}.`,`${three[j]} × ${unit} = ${ans} cm`]],
   slips:[s(given*sq[j]/sq[i],'the area ratio was used for the radii','The radii are not in the same ratio as the areas. Take square roots first.')]});}
 const [a,b]=m.until(()=>[m.r.int(1,6),m.r.int(3,9)],([a,b])=>a<b&&gcd(a,b)===1),one=m.r.int(2,12),small=a*a*one,big=b*b*one;
 const picture=figure('A small circle inside a big circle.',[{k:'circle',c:[0,0],r:b},{k:'circle',c:[0,a-b],r:a,fill:'shade'}]);
 return m.ask({context:[`The diameters of the small circle and the big circle are in the ratio ${a} : ${b}.`,`The area of the big circle is ${num(big)} cm².`],ask:'What is the area of the part of the big circle that is not shaded?',answer:big-small,unit:'cm²',picture,
  clue:'Turn the diameter ratio into an area ratio first. Then share the big area into that many parts.',start:`The big circle has ${b} × ${b} parts of area.`,
  steps:[['Find the area ratio.',`small : big = ${a*a} : ${b*b}`],['Find one part.',`${num(big)} ÷ ${b*b} = ${one} cm²`],['The unshaded area.',`(${b*b} − ${a*a}) × ${one} = ${num(big-small)} cm²`]],
  slips:[s(small,'the shaded area was found','That is the small circle. Take it away from the big circle.'),s(big-big*a/b,'the diameter ratio was used for the areas','Areas are not in the same ratio as diameters. Multiply each term by itself.')]});
};

/* ---------- settle up after unequal paying ---------- */
const settle=(m:Maker)=>{
 const v=m.variant(3),people=m.r.int(3,5),quarter=m.r.int(0,1)===1,k=quarter?4:2,[low,high,group]=m.until(()=>[m.r.int(1,5),m.r.int(1,5),names(m,people)] as const,x=>x[0]!==x[1]&&gcd(x[0],x[1])===1);
 const [debtor,first,second]=group,t=m.r.int(1,8),share=k*(low+high)*t,back=high*(k-1)*t,other=low*(k-1)*t,cost=people*share,item=m.r.pick(['a present','a board game','a party cake','a tent']);
 const list=group.slice(0,-1).join(', ')+' and '+group[group.length-1],unpaid=(low+high)*(k-1)*t;
 const context=[`${list} agree to share the cost of ${item} equally.`,`${debtor} can pay only ${quarter?'a quarter':'half'} of a full share. ${first} and ${second} pay the rest of ${debtor}’s share, and the amounts they add are in the ratio ${low} : ${high}.`,`Later, ${debtor} gives ${second} $${back}, which is exactly the extra that ${second} paid.`];
 const clue=`Draw ${debtor}’s share as equal parts. The part that was not paid is what ${first} and ${second} cover.`,start=`The $${back} given to ${second} matches ${second}’s number in the ratio. Find one part first.`;
 const steps:Step[]=[['Find one part of the ratio.',`$${back} ÷ ${high} = $${back/high}`],[`The unpaid amount is ${low+high} parts.`,`${low+high} × $${back/high} = $${unpaid}`]];
 const toShare:Step[]=[[`That unpaid amount is ${quarter?'3 quarters':'half'} of one share. So one full share is`,quarter?`$${unpaid} ÷ 3 × 4 = $${share}`:`$${unpaid} × 2 = $${share}`]];
 if(v===0)return m.ask({context,ask:`How much did ${item.replace(/^a /,'the ')} cost?`,answer:cost,unit:'dollars',clue,start,steps:[...steps,...toShare,[`Multiply by the number of friends.`,`${people} × $${share} = $${cost}`]],
  slips:[s(people*unpaid,'the unpaid amount was taken as a full share',`The $${unpaid} is only the part ${debtor} did not pay.`),s(share,'only one share was found',`That is one share. There are ${people} friends.`)]});
 if(v===1)return m.ask({context,ask:`How much must ${debtor} give ${first} to pay back the extra that ${first} paid?`,answer:other,unit:'dollars',clue,start,
  steps:[['Find one part of the ratio.',`$${back} ÷ ${high} = $${back/high}`],[`${first} added ${low} parts.`,`${low} × $${back/high} = $${other}`]],
  slips:[s(back,'the same amount was given again',`${first} and ${second} did not add equal amounts.`),s(unpaid,'the whole unpaid amount was given',`Only ${first}’s part is needed.`)]});
 return m.ask({context,ask:`How much did ${first} pay at the start?`,answer:share+other,unit:'dollars',clue,start,steps:[...steps,...toShare,[`${first} paid a full share and then ${low} parts more.`,`$${share} + $${other} = $${share+other}`]],
  slips:[s(other,'only the extra was given',`${first} also paid a full share of their own.`),s(share,'only one share was given',`${first} paid extra for ${debtor} too.`)]});
};

/* ---------- take out the same numbers each time ---------- */
const rounds=(m:Maker)=>{
 const v=m.variant(3),[one,two,box,verb]=m.r.pick([['sketch books','diaries','A carton holds','takes out'],['red marbles','blue marbles','A bag holds','takes out'],['apples','oranges','A crate holds','takes out'],['pencils','erasers','A drawer holds','takes out']]),name=m.r.pick(NAMES);
 if(v===1){const x=m.until(()=>({a:m.r.int(2,7),b:m.r.int(2,5),p:m.r.int(2,9),q:m.r.int(2,6),t:m.r.int(2,9)}),x=>x.a>x.b&&gcd(x.a,x.b)===1&&x.a*x.q>x.p*x.b&&x.p!==x.q);
  const {a,b,p,q,t}=x,n=b*t,A=a*q*t,B=b*q*t,left=A-p*n;
  return m.ask({context:[`${box} ${one} and ${two} in the ratio ${a} : ${b}.`,`Each time, ${name} ${verb} ${p} ${one} and ${q} ${two}. When there are no ${two} left, there are ${left} ${one} left.`],ask:`How many ${one} were there at first?`,answer:A,unit:one,
   clue:`${two[0].toUpperCase()+two.slice(1)} run out, so the number of times is the number of ${two} at first divided by ${q}. Choose units that make this easy.`,start:`Suppose ${name} does this ${b} times. How many of each would there have been, and how many ${one} would be left?`,
   steps:[[`Try a small case where things are taken out ${b} times. ${two[0].toUpperCase()+two.slice(1)}: ${b} × ${q} = ${b*q}.`],[`The ratio ${a} : ${b} then gives this many ${one}.`,`${a} × ${q} = ${a*q}`],[`${one[0].toUpperCase()+one.slice(1)} left in the small case.`,`${a*q} − ${b} × ${p} = ${a*q-b*p}`],['Find how many small cases fit.',`${left} ÷ ${a*q-b*p} = ${t}`],[`${one[0].toUpperCase()+one.slice(1)} at first.`,`${t} × ${a*q} = ${A}`]],
   slips:[s(B,`the number of ${two} was found`,`That is the number of ${two}.`),s(A-left,`only the ${one} taken out were counted`,`Add the ${left} that are left.`)]});}
 const x=m.until(()=>({times:m.r.int(2,4),p:m.r.int(2,11),q:m.r.int(2,6),n:m.r.int(5,24),spare:v===2?m.r.int(2,6):0}),x=>x.times*x.q>x.p&&x.p!==x.q);
 const {times,p,q,n,spare}=x,B=q*n+spare,A=times*B,left=A-p*n,gain=times*q-p;
 const context=[`${box} ${one} and ${two}. There are ${times} times as many ${one} as ${two}.`,`Each time, ${name} ${verb} ${p} ${one} and ${q} ${two}. ${v===2?`After doing this a number of times, there are ${left} ${one} and ${spare} ${two} left.`:`When there are no ${two} left, there are ${left} ${one} left.`}`];
 const clue=`Compare with taking out ${one} in matching groups: ${times} ${one} for every 1 of the ${two}. See how far behind that each turn falls.`;
 const behind:Step=[`To keep up, ${name} would need to take ${times} × ${q} = ${times*q} ${one} each time, but takes only ${p}. Each time, this many extra ${one} build up.`,`${times*q} − ${p} = ${gain}`];
 if(v===2)return m.ask({context,ask:`How many times did ${name} take things out?`,answer:n,unit:'times',clue,start:`Find how many ${one} would match the ${spare} ${two} left.`,
  steps:[behind,[`The ${spare} ${two} left would be matched by this many ${one}.`,`${spare} × ${times} = ${spare*times}`],[`The other ${one} left built up over the turns.`,`${left} − ${spare*times} = ${left-spare*times}`],['Find the number of times.',`${left-spare*times} ÷ ${gain} = ${n}`]],
  slips:[s(left/gain,`the ${two} left over were ignored`,`Some of the ${left} ${one} match the ${two} that are still there.`),s(left-spare*times,'the last division was left out',`Divide by the ${gain} extra ${one} that build up each time.`)]});
 return m.pair({context,ask:`(a) How many ${two} were taken out? (b) How many ${one} and ${two} were there altogether at first?`,clue,start:`Each time, work out how many of the ${one} stay behind compared with a ${times} to 1 match.`,
  steps:[behind,['Find the number of times.',`${left} ÷ ${gain} = ${n}`],[`(a) ${two[0].toUpperCase()+two.slice(1)} taken out.`,`${n} × ${q} = ${B}`],['(b) Both kinds at first.',`${B} × ${times+1} = ${A+B}`]]},[B,A+B],[`(a) ${two[0].toUpperCase()+two.slice(1)}`,'(b) Total at first']);
};

const P=(id:string,family:string,from:number[],title:string,objective:string,skillIds:string[],make:(m:Maker)=>ReturnType<Maker['ask']>):Pattern=>({id:`p6-mx1-${id}`,family,from,title,objective,skillIds,make});
const PATTERNS:Pattern[]=[
 P('draw-angle','read:p6-019',[31374,74200],'Draw an angle with a protractor','Draw an angle of a given size from an arm that is already there.',['P4.S.ANGLE.03','P4.S.ANGLE.02'],drawAngle),
 P('settle','read:p6-024',[50961,51001],'Paying back after sharing a cost unequally','Use a ratio of extra payments to find a share and the cost.',['P6.S.RATIO.03','P6.S.RATIO.05'],settle),
 P('circle-ratio','read:p6-023',[10396,100746],'Circle areas from a ratio of sizes','Link the ratio of circle diameters to the ratio of their areas, both ways.',['P6.S.CIRCLE.01','P6.S.RATIO.02'],circles),
 P('rounds','read:p6-046',[88608,17807],'Take out the same numbers until one runs out','Find how many times two kinds are removed from what is left behind.',['P6.S.RATIO.05','P6.S.RATIO.04'],rounds),
 P('grid-angle','read:p6-073',[49407,33002],'Copy or make an angle on a dot grid','Use grid steps and square corners to copy or classify an angle.',['P3.S.ANGLE.02','P4.S.ANGLE.01'],gridAngle),
 P('clock-hands','read:p6-096',[4491],'Clock hands at an exact hour','Link each hour mark to 30° to find the angle between the hands.',['P5.S.ANGLE.02'],clockHands),
 P('big-angles','read:p6-097',[28398],'Count the angles bigger than a right angle','Compare marked angles with a right angle, including reflex ones.',['P3.S.ANGLE.02'],bigAngles),
 P('extend-arms','read:p6-098',[23433],'Equal angles by extending the arms','Use straight lines that cross to copy an angle without measuring.',['P5.S.ANGLE.03','P5.S.ANGLE.01'],extendArms),
];
export default define(6,PATTERNS);
