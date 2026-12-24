import {define,type Maker,type Pattern} from './define';
import {figure,polar,rect,type FigureItem,type Pt} from './figure';
import {NAMES,two} from '../core/kit';

const LETTERS=['A','B','C','D'];

// ---------- small shapes ----------
type Kind='circle'|'square'|'triangle'|'diamond';
interface Token {kind:Kind;dark:boolean;small:boolean}
function token(t:Token,x:number):FigureItem{
 const s=t.small?2:4,fill=t.dark?'shade' as const:'paper' as const;
 if(t.kind==='circle')return {k:'circle',c:[x,0],r:s,fill};
 const p:Pt[]=t.kind==='square'?rect(x-s,-s,2*s,2*s):t.kind==='triangle'?[[x-s,-s],[x+s,-s],[x,s]]:[[x-s,0],[x,-s],[x+s,0],[x,s]];
 return {k:'poly',p,fill};
}

// ---------- clocks ----------
const hhmm=(t:number)=>`${Math.floor(t/60)%12||12}.${String(t%60).padStart(2,'0')}`;
const hourPlace=(t:number)=>{const h=Math.floor(t/60)%12||12;return t%60?`between ${h} and ${h%12+1}`:`at ${h}`;};
function clock(c:Pt,t:number,hands:{hour?:boolean;minute?:boolean}={hour:true,minute:true}):FigureItem[]{
 const R=10,m=t%60,mDir=90-m*6,hDir=90-(t%720)/2;
 const items:FigureItem[]=[{k:'circle',c,r:R},{k:'dot',at:c},
  ...Array.from({length:12},(_,i):FigureItem=>({k:'text',at:polar(c,R*.8,60-i*30),t:String(i+1)}))];
 if(hands.minute)items.push({k:'line',p:[c,polar(c,R*.67,mDir)],arrow:true});
 if(hands.hour)items.push({k:'poly',p:[polar(c,.8,hDir+90),polar(c,R*.42,hDir),polar(c,.8,hDir-90)],fill:'shade'});
 return items;
}
const handWords=(t:number)=>`the long hand points at ${(t%60)/5||12} and the short hand is ${hourPlace(t)}`;
/** Four clocks, two by two, lettered. */
function clockChoices(times:number[]){
 const at:Pt[]=[[0,26],[32,26],[0,0],[32,0]];
 return figure(times.map((t,i)=>`Clock ${LETTERS[i]}: ${handWords(t)}.`).join(' '),
  times.flatMap((t,i)=>[...clock(at[i],t),{k:'text' as const,at:[at[i][0]-13,at[i][1]+9] as Pt,t:LETTERS[i],big:true}]),'The short thick hand is the hour hand. The long arrow is the minute hand.');
}
function clockQuestion(m:Maker,target:number,context:string[],ask:string,steps:[string,string?][],clue:string,start:string){
 const h=Math.floor(target/60)%12,min=target%60,swap=(min/5)*60+(h*5)%60;
 const wrong=[...new Set([(target+60)%720,(target+660)%720,(target+30)%720,swap%720,(target+15)%720])].filter(t=>t!==target);
 const times=m.r.shuffle([target,...m.r.shuffle(wrong).slice(0,3)]),answer=LETTERS[times.indexOf(target)];
 return m.choose({ask,answer,context,picture:clockChoices(times),clue,start,steps:[...steps,[`Clock ${answer} shows ${hhmm(target)}.`]],
  slips:LETTERS.filter(l=>l!==answer).map(l=>({value:l,slip:'the hands show another time',say:`Clock ${l} shows ${hhmm(times[LETTERS.indexOf(l)])}. Check both hands.`}))},LETTERS.filter(l=>l!==answer));
}

// ---------- jugs and beakers ----------
/** A container with marks. `top` marks in all, a number every `every` marks, `per` litres for each mark. */
function scaleJug(per:number,every:number,top:number,level:number,low=0):FigureItem[]{
 const H=4,W=14,items:FigureItem[]=[];
 if(low)items.push({k:'poly',p:rect(0,0,W,low*H),fill:'b'});
 items.push({k:'poly',p:rect(0,low*H,W,(level-low)*H),fill:'c'},{k:'line',p:[[0,top*H+2],[0,0],[W,0],[W,top*H+2]]});
 for(let i=1;i<=top;i++)items.push({k:'line',p:[[W-(i%every?3:5),i*H],[W,i*H]],thin:true});
 for(let i=0;i<=top;i+=every)items.push({k:'text',at:[W+4,i*H],t:`${i*per} ℓ`});
 return items;
}

const PATTERNS:Pattern[]=[
 {id:'p2-pattern-gap',family:'patterns:F003',from:[6489],title:'Find the missing shape in a repeating pattern',objective:'Find the part that repeats and use it to fill a gap.',skillIds:['P2.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3),kinds=m.r.shuffle<Kind>(['circle','square','triangle','diamond']);
   const t=(kind:Kind,dark=false,small=false):Token=>({kind,dark,small});
   const unit:Token[]=v===0?m.r.pick([[0,1,2],[0,0,1],[0,1,1],[0,1,2,3],[0,0,1,2]]).map(i=>t(kinds[i])):
    v===1?m.r.pick([[t(kinds[0]),t(kinds[0],true),t(kinds[1])],[t(kinds[0],true),t(kinds[1]),t(kinds[1],true)],[t(kinds[0]),t(kinds[1],true),t(kinds[0],true),t(kinds[1])]]):
    m.r.pick([[t(kinds[0]),t(kinds[0],false,true),t(kinds[1])],[t(kinds[0],false,true),t(kinds[1]),t(kinds[1],false,true)],[t(kinds[0]),t(kinds[1],false,true),t(kinds[0],false,true),t(kinds[1])]]);
   const L=unit.length,n=L===3?m.r.pick([9,10,11]):m.r.pick([11,12]),gap=m.r.int(L,n-2),row=Array.from({length:n},(_,i)=>unit[i%L]);
   const word=(x:Token)=>v===0?x.kind:v===1?`${x.dark?'shaded':'white'} ${x.kind}`:`${x.small?'small':'big'} ${x.kind}`;
   const answer=word(unit[gap%L]);
   const pool=v===0?kinds.map(k=>word(t(k))):kinds.slice(0,2).flatMap(k=>v===1?[word(t(k)),word(t(k,true))]:[word(t(k)),word(t(k,false,true))]);
   return m.choose({ask:'Which shape is missing?',answer,context:['The shapes follow a repeating pattern.'],
    picture:figure(`A row of shapes: ${row.map((x,i)=>i===gap?'missing':word(x)).join(', ')}.`,row.map((x,i):FigureItem=>i===gap?{k:'text',at:[i*10,0],t:'?',big:true}:token(x,i*10))),
    clue:'Find the group of shapes that comes again and again.',start:`Start from the first shape. Say the shapes aloud until they begin again.`,
    steps:[['Find the part that repeats.',unit.map(word).join(', ')],['Say this part again and again up to the gap.'],[`The missing shape is the ${answer}.`]],
    slips:[{value:word(row[gap-1]),slip:'the shape before the gap was copied',say:'That is the shape just before the gap. Find the repeating group first.'},{value:word(row[gap+1]),slip:'the shape after the gap was copied',say:'That is the shape just after the gap. Find the repeating group first.'}]},m.r.shuffle(pool.filter(w=>w!==answer)));
  }},
 {id:'p2-pattern-figure',family:'patterns:F004',from:[8368],title:'Find the missing picture in a pattern',objective:'Work out how pictures change and choose the missing one.',skillIds:['P2.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(2),gap=m.r.int(1,4);
   const step=v===0?m.r.pick([1,3]):m.r.pick([1,1,2]),first=v===0?m.r.int(0,3):m.r.int(1,step===2?2:4);
   const value=(i:number)=>v===0?(first+i*step)%4:first+i*step;
   // Corners go clockwise from the top left.
   const corner:Pt[]=[[0,5],[5,5],[5,0],[0,0]];
   const names=['top left','top right','bottom right','bottom left'];
   const draw=(x:number,y:number,n:number):FigureItem[]=>[{k:'poly',p:rect(x,y,10,10)},...(v===0?[{k:'poly' as const,p:rect(x+corner[n][0],y+corner[n][1],5,5),fill:'shade' as const}]:Array.from({length:n},(_,i):FigureItem=>({k:'dot',at:[x+2+(i%4)*2,y+8-Math.floor(i/4)*3]})))];
   const say=(n:number)=>v===0?`${names[n]} shaded`:`${n} ${n===1?'dot':'dots'}`;
   const right=value(gap),others=v===0?[0,1,2,3].filter(n=>n!==right):[right-1,right+1,right+2,right-2].filter(n=>n>0).slice(0,3);
   const options=m.r.shuffle([right,...others]),answer=LETTERS[options.indexOf(right)];
   const items:FigureItem[]=[];
   for(let i=0;i<5;i++)items.push(...(i===gap?[{k:'poly' as const,p:rect(i*12,18,10,10),dash:true},{k:'text' as const,at:[i*12+5,23] as Pt,t:'?',big:true}]:draw(i*12,18,value(i))));
   options.forEach((n,i)=>items.push(...draw(6+i*13,0,n),{k:'text',at:[11+i*13,-3],t:LETTERS[i]}));
   return m.choose({ask:'Which picture goes in the empty box?',answer,context:['The pictures in the top row follow a pattern.'],
    picture:figure(`Top row: ${Array.from({length:5},(_,i)=>i===gap?'empty box':say(value(i))).join(', ')}. Choices: ${options.map((n,i)=>`${LETTERS[i]} is ${say(n)}`).join(', ')}.`,items),
    clue:'Look at what changes from one picture to the next.',start:v===0?'Watch the shaded square. See which way it moves.':'Count the dots in each picture.',
    steps:[[v===0?`The shaded square moves one corner ${step===1?'clockwise':'anticlockwise'} each time.`:`There ${step===1?'is 1 more dot':'are 2 more dots'} each time.`],[`The empty box needs: ${say(right)}.`],[`That is picture ${answer}.`]]},LETTERS.filter(l=>l!==answer));
  }},
 {id:'p2-clock-both-hands',family:'time:F005',from:[32705],title:'Choose the clock that shows a time',objective:'Match a time to the places of both clock hands.',skillIds:['P2.S.TIME.01'],
  make:m=>{
   const target=(m.r.int(1,12)*60+5*m.r.int(1,11))%720,name=m.r.pick(NAMES),what=m.r.pick(['starts homework','has lunch','goes to the park','starts to read','has a swimming lesson']);
   return clockQuestion(m,target,[`${name} ${what} at ${hhmm(target)}.`],`Which clock shows ${hhmm(target)}?`,
    [['The long hand shows the minutes.',`${target%60} minutes means it points at ${target%60/5}.`],['The short hand shows the hour.',`It is ${hourPlace(target)}.`]],
    'The short hand shows the hour. The long hand shows the minutes.',`Look for the long hand first. Count in fives to ${target%60}.`);
  }},
 {id:'p2-clock-missing-hand',family:'time:F005',from:[14881],title:'Where should the missing hand point?',objective:'Say where a missing clock hand should point for a given time.',skillIds:['P2.S.TIME.01'],
  make:m=>{
   const v=m.variant(2),h=m.r.int(1,12),min=5*m.r.int(1,v===0?11:9),t=(h*60+min)%720;
   const answer=v===0?hourPlace(t):String(min/5);
   const wrong=v===0?[`at ${h}`,`between ${(h+10)%12+1} and ${h}`,`between ${h%12+1} and ${(h+1)%12+1}`,`at ${h%12+1}`]:[String(h),String((min/5)%12+1),String((min/5+10)%12+1),String(min)];
   return m.choose({ask:v===0?'Where should the hour hand point?':'Which number should the minute hand point to?',answer,
    context:[`The clock must show ${hhmm(t)}. The ${v===0?'hour':'minute'} hand is missing.`],
    picture:figure(v===0?`A clock with only the long minute hand. It points at ${min/5}.`:`A clock with only the short hour hand. It is ${hourPlace(t)}.`,clock([0,0],t,v===0?{minute:true}:{hour:true}),v===0?'Only the long minute hand is drawn.':'Only the short hour hand is drawn.'),
    clue:v===0?'The hour hand moves slowly towards the next number as the minutes pass.':'Each number on the clock stands for 5 more minutes.',start:v===0?`The hour is ${h}. Some minutes have passed after ${h} o'clock.`:`Count in fives from the 12 until you reach ${min} minutes.`,
    steps:v===0?[[`${hhmm(t)} is after ${h} o'clock.`],[`So the hour hand has gone past ${h}. It has not reached ${h%12+1}.`],[`It points ${answer}.`]]:[[`${hhmm(t)} has ${min} minutes.`],['Each number is 5 minutes.',`${min} ÷ 5 = ${min/5}`]],
    slips:v===0?[{value:`at ${h}`,slip:'the hour hand was put exactly on the hour',say:`It is after ${h} o'clock, so the hour hand has moved past ${h}.`}]:[{value:String(min),slip:'the minutes were used as the clock number',say:'The clock numbers go up to 12. Count in fives.'}]},wrong);
  }},
 {id:'p2-clock-later',family:'time:F005',from:[32705],title:'Choose the clock after some time has passed',objective:'Move a clock forward by hours or half an hour.',skillIds:['P2.S.TIME.01'],
  make:m=>{
   const v=m.variant(2),start=m.r.int(1,12)*60+5*m.r.int(0,11),add=v===0?60*m.r.int(2,5):30,target=(start+add)%720;
   const gone=v===0?`${add/60} hours`:'30 minutes';
   return clockQuestion(m,target,[`The time now is ${hhmm(start)}.`],`Which clock shows the time ${gone} later?`,
    [[v===0?'Only the hour changes.':'Count on 30 minutes.',`${gone} after ${hhmm(start)} is ${hhmm(target)}.`]],
    v===0?'After whole hours, the minute hand is back in the same place.':'Half an hour moves the long hand half way round the clock.',`Start at ${hhmm(start)}. Count on ${gone}.`);
  }},
 {id:'p2-volume-scale',family:'volume:F007',from:[4000],title:'Read the water level on a scale',objective:'Find the value of each mark and read a volume in litres.',skillIds:['P2.S.MEASURE.03'],
  make:m=>{
   const per=m.r.pick([1,2,5,10]),every=m.r.pick([2,5].filter(e=>per*e<=20)),top=every*(every===2?4:2),level=m.r.pick(Array.from({length:top},(_,i)=>i+1).filter(i=>i%every)),vol=level*per,below=level-level%every;
   return m.ask({ask:'How much water is in the tank?',answer:vol,unit:'ℓ',context:['A tank has a scale on its side.'],
    picture:figure(`A tank with a scale in litres. A number is written at every ${every} marks: ${Array.from({length:top/every+1},(_,i)=>i*every*per).join(', ')}. The water reaches mark number ${level%every} above ${below*per} ℓ.`,scaleJug(per,every,top,level)),
    clue:'First find how many litres one small step stands for.',start:`There are ${every} steps from 0 ℓ to ${every*per} ℓ.`,
    steps:[['Find the value of one step.',`${every*per} ÷ ${every} = ${per} ℓ`],[`The water is ${level%every} ${level%every===1?'step':'steps'} above ${below*per} ℓ.`,`${below*per} + ${level%every*per} = ${vol} ℓ`]],
    slips:[{value:below*per+level%every,slip:'each step was counted as 1 litre',say:`Each step is ${per} ℓ, not 1 ℓ.`},{value:below*per,slip:'only the number below was read',say:'The water is above that number. Count the extra steps.'}]});
  }},
 {id:'p2-volume-layer',family:'volume:F007',from:[4000],title:'Find the volume of one layer on a scale',objective:'Read two levels on a scale and subtract them.',skillIds:['P2.S.MEASURE.03'],
  make:m=>{
   const per=m.r.pick([1,2,5]),top=10,low=m.r.int(1,4),level=low+m.r.pick([3,5].filter(d=>low+d<=top));
   return m.ask({ask:'How many litres of the blue liquid are there?',answer:(level-low)*per,unit:'ℓ',context:['A tank holds a yellow liquid at the bottom. A blue liquid floats on top.'],
    picture:figure(`A tank with a scale in litres. A number is written at every 2 steps. Every step is ${per} ℓ. The yellow liquid fills from 0 up to step ${low}. The blue liquid fills from step ${low} up to step ${level}.`,scaleJug(per,2,top,level,low)),
    clue:'Read the top and the bottom of the blue part. Then subtract.',start:'Find the number at the top of the blue part first.',
    steps:[['Read the top of the blue liquid.',`${level*per} ℓ`],['Read the bottom of the blue liquid.',`${low*per} ℓ`],['Subtract.',`${level*per} − ${low*per} = ${(level-low)*per} ℓ`]],
    slips:[{value:level*per,slip:'the top reading was given',say:'That includes the yellow liquid. Take it away.'},{value:low*per,slip:'the yellow liquid was given',say:'That is the yellow liquid. The question asks for the blue one.'}]});
  }},
 {id:'p2-volume-one-container',family:'volume:F007',from:[49631],title:'Find the volume of one container from a picture',objective:'Share a total volume equally to find one container.',skillIds:['P2.S.MD.02','P2.S.MEASURE.03'],
  make:m=>{
   const k=m.r.pick([2,3,4,5]),each=m.r.pick([2,3,4,5,10]),total=k*each,what=m.r.pick(['cans','pots','pails','tubs']),one=what.slice(0,-1);
   const items:FigureItem[]=[];for(let i=0;i<k;i++)items.push({k:'poly',p:rect(i*12,0,9,14),fill:'c'},{k:'line',p:[[i*12+2,14],[i*12+2,17],[i*12+7,17],[i*12+7,14]]});
   items.push({k:'side',a:[0,0],b:[(k-1)*12+9,0],t:`${total} ℓ altogether`,flip:true,bar:true});
   return m.ask({ask:`What is the volume of water in one ${one}?`,answer:each,unit:'ℓ',context:[`All the ${what} hold the same amount of water.`],
    picture:figure(`${k} ${what} of the same size in a row. Together they hold ${total} ℓ.`,items),
    clue:'The containers are the same, so share the water equally.',start:`Count the ${what}. Share ${total} ℓ among them.`,
    steps:[[`There are ${k} ${what}.`],['Divide the total by the number of containers.',`${total} ÷ ${k} = ${each} ℓ`]],
    slips:[{value:total-k,slip:'the number of containers was subtracted',say:'Share the water equally. Divide.'},{value:total,slip:'the total was given',say:`That is for all the ${what}. Find just one.`}]});
  }},
 {id:'p2-groups-sentence',family:'four-operations:F015',from:[36180,18980],title:'Choose the number sentence for equal groups',objective:'Match a picture of equal groups to multiplication or division.',skillIds:['P2.S.MD.02','P2.S.MD.03'],
  make:m=>{
   const v=m.variant(3),g=m.r.pick([2,3,4,5]),each=m.r.pick([2,3,4,5].filter(n=>n!==g)),total=g*each;
   const items:FigureItem[]=[];
   for(let i=0;i<g;i++){const x=(i%3)*(each*4+6),y=-Math.floor(i/3)*12;items.push({k:'poly',p:rect(x,y,each*4+2,6),dash:true});for(let j=0;j<each;j++)items.push({k:'circle',c:[x+3+j*4,y+3],r:1.5,fill:'b'});}
   const answer=v===0?`${g} × ${each} = ${total}`:v===1?`${total} ÷ ${g} = ${each}`:`${total} ÷ ${each} = ${g}`;
   const wrong=v===0?[`${g} + ${each} = ${g+each}`,`${g} × ${total} = ${g*total}`,`${total} × ${each} = ${total*each}`]:v===1?[`${total} ÷ ${each} = ${g}`,`${total} − ${g} = ${total-g}`,`${total} + ${g} = ${total+g}`]:[`${total} ÷ ${g} = ${each}`,`${total} − ${each} = ${total-each}`,`${total} + ${each} = ${total+each}`];
   const thing=m.r.pick(['buns','oranges','eggs','marbles','sweets']);
   const context=v===0?[`Each circle stands for one of the ${thing}. Each dashed box is one group.`]:v===1?[`${total} ${thing} are shared equally into ${g} boxes.`]:[`${total} ${thing} are packed with ${each} in each box.`];
      const ask=v===0?`Which number sentence finds the total number of ${thing}?`:v===1?'Which number sentence finds the number in each box?':'Which number sentence finds the number of boxes?';
   return m.choose({ask,answer,context,picture:figure(`${g} dashed boxes, each with ${each} circles in it.`,items),
    clue:v===0?'Equal groups can be written with the times sign.':'Sharing and grouping are written with the divide sign.',start:`Count the boxes. Then count the circles in one box.`,
    steps:[[`There are ${g} groups. Each group has ${each}.`],[v===0?'Multiply the number of groups by the number in each group.':v===1?'Divide the total by the number of boxes.':'Divide the total by the number in each box.'],[`The number sentence is ${answer}.`]]},wrong);
  }},
 {id:'p2-volume-compare',family:'volume:F005',from:[4898],title:'Compare water in beakers of the same size',objective:'Compare and order amounts of water by looking at the levels.',skillIds:['P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(4),levels=m.r.shuffle([1,2,3,4,5,6,7,8]).slice(0,4),order=[0,1,2,3].sort((a,b)=>levels[a]-levels[b]);
   const items:FigureItem[]=[];
   levels.forEach((h,i)=>{const x=i*16;items.push({k:'poly',p:rect(x,0,11,h*3),fill:'c'},{k:'line',p:[[x,28],[x,0],[x+11,0],[x+11,28]]},{k:'text',at:[x+5.5,-5],t:LETTERS[i]});for(let j=1;j<=8;j++)items.push({k:'line',p:[[x,j*3],[x+2,j*3]],thin:true});});
   const picture=figure(`Four beakers of the same size, each with 8 equal steps. Water levels: ${levels.map((h,i)=>`${LETTERS[i]} is at step ${h}`).join(', ')}.`,items);
   const list=(a:number[])=>a.map(i=>LETTERS[i]).join(', ');
   if(v<2){
    const down=v===0,right=list(down?[...order].reverse():order),o=down?[...order].reverse():order;
    const wrong=[list([...o].reverse()),list([o[1],o[0],o[2],o[3]]),list([o[0],o[1],o[3],o[2]]),list([o[0],o[2],o[1],o[3]])];
    return m.choose({ask:`Arrange the beakers from the ${down?'most':'least'} water to the ${down?'least':'most'} water.`,answer:right,context:['Look at the four beakers.'],picture,
     clue:'The beakers are the same size, so a higher level means more water.',start:`Find the beaker with the ${down?'highest':'lowest'} water first.`,
     steps:[['Compare the heights of the water.'],[`Start with the ${down?'highest':'lowest'} level and go ${down?'down':'up'}.`],[`The order is ${right}.`]],
     slips:[{value:wrong[0],slip:'the order was the wrong way round',say:`That goes the other way. Start with the ${down?'most':'least'} water.`}]},wrong);
   }
   let answer:number,ask:string,context:string,start:string,why:string;
   if(v===2){answer=order[0];ask='Which beaker has the least water?';context='Look at the four beakers.';start='Look for the lowest water.';why='has the lowest water level';}
   else{const ref=order[2];answer=order[3];ask=`Which beaker has more water than beaker ${LETTERS[ref]}?`;context='Look at the four beakers.';start=`Put your finger on the water level of beaker ${LETTERS[ref]}.`;why=`has water higher than beaker ${LETTERS[ref]}`;}
   return m.choose({ask,answer:LETTERS[answer],context:[context],picture,clue:'The beakers are the same size, so a higher level means more water.',start,
    steps:[['Compare the heights of the water.'],[`Beaker ${LETTERS[answer]} ${why}.`]]},LETTERS.filter(l=>l!==LETTERS[answer]));
  }},
 {id:'p2-partition-shapes',family:'geometry-shapes:F001',from:[14583,18990],title:'Choose the lines that cut a figure into shapes',objective:'Split a figure into named shapes with straight lines.',skillIds:['P1.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(3),turn=m.r.int(0,3),u=m.r.int(4,9);
   const spin=(p:Pt):Pt=>turn===0?p:turn===1?[-p[1],p[0]]:turn===2?[-p[0],-p[1]]:[p[1],-p[0]];
   type Cut=[Pt,Pt][];
   let edge:FigureItem[],right:Cut,wrong:Cut[],ask:string,span:number,made:string,start:string;
   const L=(a:Pt,b:Pt):FigureItem=>({k:'line',p:[spin(a),spin(b)]});
   if(v===0){
    edge=[{k:'circle',c:[0,0],r:u}];span=2*u;
    right=[[[-u,0],[u,0]],[[0,-u],[0,u]]];
    const h=u*.8,w=u*.6;
    wrong=[[[[-w,h],[w,h]],[[-u,0],[u,0]],[[-w,-h],[w,-h]]],[[[-w,-h],[-w,h]],[[w,-h],[w,h]]],[[[-u,0],[u,0]]],[[[-u,0],[u,0]],[[-w,h],[w,h]]]];
    ask='Which picture shows the circle cut into 4 quarter circles?';made='4 quarter circles';start='A quarter circle has a square corner at the middle of the circle.';
   }else if(v===1){
    const a=u,w=a+2*u+m.r.int(0,3),P:Pt[]=[[0,0],[w,0],[w,a],[0,a]];edge=P.map((p,i)=>L(p,P[(i+1)%4]));span=w;
    right=[[[a,0],[a,a]],[[a,0],[w,a]],[[a,a],[w,0]]];
    wrong=[[[[a,0],[a,a]],[[a,0],[w,a]]],[[[0,0],[w,a]],[[0,a],[w,0]]],[[[a,0],[a,a]],[[w-a,0],[w-a,a]]],[[[0,0],[a,a]],[[a,0],[a,a]],[[a,0],[w,a]]]];
    ask='Which picture shows the rectangle cut into 1 square and 4 triangles?';made='1 square and 4 triangles';start='Make the square at one end first. Then look at the part left over.';
   }else{
    // A square, a triangle on top and a semicircle at the side.
    const s=2*u,roof:Pt=[u,s+u+1];span=3*u;
    edge=[L([0,0],[s,0]),L([0,0],[0,s]),L([0,s],roof),L(roof,[s,s]),{k:'arc',c:spin([s,u]),r:u,from:-90+turn*90,to:90+turn*90}];
    right=[[[0,s],[s,s]],[[s,0],[s,s]]];
    wrong=[[[[0,s],[s,s]]],[[[s,0],[s,s]]],[[[0,0],[s,s]],[[0,s],[s,s]]],[[[0,u],[s,u]],[[s,0],[s,s]]]];
    ask='Which picture shows the figure cut into a square, a triangle and a semicircle?';made='a square, a triangle and a semicircle';start='Find the pointed part and the round part. Cut each one off.';
   }
   const options=m.r.shuffle([right,...m.r.shuffle(wrong).slice(0,2)]),answer=LETTERS[options.indexOf(right)];
   const items:FigureItem[]=[];const gap=span*1.45+2;
   const shift=(it:FigureItem,x:number):FigureItem=>it.k==='line'?{...it,p:it.p.map(p=>[p[0]+x,p[1]] as Pt)}:it.k==='circle'||it.k==='arc'?{...it,c:[it.c[0]+x,it.c[1]] as Pt}:it;
   // Centre every drawing in its own place, however it is turned.
   const corners:Pt[]=v===0?[[-u,-u],[u,u]]:v===1?[[0,0],[Math.max(...right.flat().map(p=>p[0])),u]]:[[0,0],[3*u,3*u+1]];
   const spun=corners.map(spin),cx=(spun[0][0]+spun[1][0])/2,low=Math.min(spun[0][1],spun[1][1]);
   options.forEach((cut,i)=>{const x=i*gap-cx;items.push(...edge.map(e=>shift(e,x)),...cut.map(([a,b])=>shift(L(a,b),x)),{k:'text',at:[i*gap,low-span*.2-1],t:LETTERS[i]});});
   return m.choose({ask,answer,context:['Straight lines are drawn on three copies of the same figure.'],
    picture:figure(`Three copies of a figure, A, B and C, each with different straight lines drawn inside it. ${options.map((c,i)=>`${LETTERS[i]} has ${c.length} ${c.length===1?'line':'lines'}`).join(', ')}.`,items),
    clue:'Look at each small part inside the figure. Name its shape.',start,
    steps:[['Count the parts in each picture and name their shapes.'],[`Only picture ${answer} gives ${made}.`]]},LETTERS.slice(0,3).filter(l=>l!==answer));
  }},
 {id:'p2-volume-difference',family:'volume:F006',from:[6292,71182],title:'Volumes that differ by some litres',objective:'Find a larger volume from a difference and then use it.',skillIds:['P2.S.AS.01','P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),a=m.r.int(12,60),x=m.r.int(3,20),b=a+x,y=m.r.int(2,a+x-5),what=m.r.pick(['tank','barrel','drum','tub']),W=what[0].toUpperCase()+what.slice(1);
   const context=[`${W} A has ${a} ℓ of water.`,`${W} B has ${x} ℓ more water than ${W} A.`,...(v===2?[`${W} C has ${y} ℓ less water than ${W} B.`]:[])];
   if(v===0)return m.ask({ask:`How much water is in ${W} B?`,answer:b,unit:'ℓ',context,clue:'“More than” tells you that B has the bigger amount.',start:`Begin with the ${a} ℓ in ${W} A and add the extra.`,
    steps:[[`${W} B has more, so add.`,`${a} + ${x} = ${b} ℓ`],[`${W} B has ${b} ℓ.`]],slips:[{value:a-x,slip:'the extra was subtracted',say:`${W} B has more water, so add.`}]});
   if(v===1)return m.ask({ask:`How much water is in the two ${what}s altogether?`,answer:a+b,unit:'ℓ',context,clue:'Find the unknown amount first. Then add the two amounts.',start:`First find the water in ${W} B from ${a} and ${x}.`,
    steps:[[`Find ${W} B.`,`${a} + ${x} = ${b} ℓ`],['Add both amounts.',`${a} + ${b} = ${a+b} ℓ`]],slips:[{value:b,slip:'only B was found',say:`That is ${W} B. Now add ${W} A.`},{value:a+x+x,slip:'the extra was added twice',say:`Find ${W} B first. Then add ${W} A.`}]});
   const c=b-y,hi=Math.max(a,c),lo=Math.min(a,c);
   return m.ask({ask:`How much water is in ${W} B and ${W} C altogether?`,answer:b+c,unit:'ℓ',context,clue:'Work one tank at a time: B first, then C.',start:`Find ${W} B from ${a} and ${x}. Then take ${y} away for ${W} C.`,
    steps:[[`Find ${W} B.`,`${a} + ${x} = ${b} ℓ`],[`Find ${W} C.`,`${b} − ${y} = ${c} ℓ`],['Add B and C.',`${b} + ${c} = ${b+c} ℓ`]],slips:[{value:c,slip:'only C was found',say:`Now add ${W} B to it.`},{value:hi+lo,slip:'A was added instead of B',say:'Add the water in B and C.'}]});
  }},
 {id:'p2-graph-draw-rows',family:'data-graphs:F006',from:[66447,16247],title:'How many symbols to draw in a picture graph',objective:'Use clues and the key to work out a missing row of a picture graph.',skillIds:['P2.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),key=m.r.pick([2,3,4,5,10]),[ref,other,third]=m.r.shuffle(['stamps','coins','shells','cards','stickers','badges']).slice(0,3),name=m.r.pick(NAMES);
   const n=m.r.int(3,v===2?4:6),d=m.r.int(1,2),want=v===0?n-d:v===1?n+d:2*n,shown=m.r.int(2,8);
   const rows:[string,number|null][]=[[ref,n],[other,null],v===1?[third,null]:[third,shown]];
   const items:FigureItem[]=[];
   rows.forEach(([label,c],i)=>{const y=-i*8;items.push({k:'text',at:[-9,y],t:label});if(c===null)items.push({k:'text',at:[2,y],t:'?',big:true});else for(let j=0;j<c;j++)items.push({k:'circle',c:[2+j*5,y],r:1.8,fill:'b'});items.push({k:'line',p:[[-18,y-4],[50,y-4]],thin:true});});
   items.push({k:'line',p:[[-18,4],[50,4]],thin:true},{k:'line',p:[[-1,4],[-1,-20]],thin:true});
   const clueText=v===0?`${name} has ${d*key} fewer ${other} than ${ref}.`:v===1?`${name} has ${d*key} more ${other} than ${ref}. ${name} has as many ${third} as ${other}.`:`${name} has 2 times as many ${other} as ${ref}.`;
   const ask=v===1?`How many circles must be drawn for ${other} and ${third} altogether?`:`How many circles must be drawn for ${other}?`;
   const res=v===1?2*want:want;
   const steps:[string,string?][]=v===2?[[`Find the number of ${ref}.`,`${n} × ${key} = ${n*key}`],[`Find the number of ${other}.`,`2 × ${n*key} = ${2*n*key}`],['Change it into circles.',`${2*n*key} ÷ ${key} = ${want}`]]:
    [[`Find the number of ${ref}.`,`${n} × ${key} = ${n*key}`],[`Find the number of ${other}.`,`${n*key} ${v===0?'−':'+'} ${d*key} = ${want*key}`],['Change it into circles.',`${want*key} ÷ ${key} = ${want}`],...(v===1?[[`The ${third} row is the same, so draw both rows.`,`${want} + ${want} = ${res}`] as [string,string]]:[])];
   return m.ask({ask,answer:res,context:[`Each circle stands for ${key} things.`,clueText],
    picture:figure(`A picture graph. ${ref}: ${n} circles. ${other}: not drawn yet. ${third}: ${v===1?'not drawn yet':`${shown} circles`}.`,items,`Each circle stands for ${key} things.`),
    clue:'Use the key to change circles into things, and things back into circles.',start:`Find the number of ${ref}: count its circles and use ${key} for each.`,steps,
    slips:[{value:res*key,slip:'the number of things was given',say:'That is the number of things. Change it into circles.'},{value:n,slip:'the first row was copied',say:'Read the clue again. The new row is different.'}]});
  }},
 {id:'p2-missing-digit',family:'other:F001',from:[12795],title:'Find the digit hidden by a box',objective:'Find one digit that makes a sum true in both places.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const v=m.variant(2);
   let show:string,d:number,check:string,a:number,b:number,c:number;
   if(v===0){
    do{m.tick();d=m.r.int(1,9);a=m.r.int(1,7);b=m.r.int(1,9);c=10*a+d+10*d+b;}while(c>99||d===a||d===b);
    show=`${a}■ + ■${b} = ${c}`;check=`${10*a+d} + ${10*d+b} = ${c}`;
   }else{
    do{m.tick();d=m.r.int(1,9);a=m.r.int(3,9);b=m.r.int(1,9);c=10*a+b-11*d;}while(c<1||d===a);
    show=`${a}${b} − ■■ = ${c}`;check=`${10*a+b} − ${11*d} = ${c}`;
   }
   return m.ask({ask:'The two boxes hide the same digit. What is the digit?',answer:d,show,
    clue:v===0?'Think about the tens and the ones together.':'First find the number that was taken away.',start:v===0?'Try a digit in both boxes. Then add and see if it works.':`Work out what must be taken from ${10*a+b} to leave ${c}.`,
    steps:v===0?[['Put the same digit in both boxes and test it.',check],[`The digit is ${d}.`]]:[['Find the number taken away.',`${10*a+b} − ${c} = ${11*d}`],[`Both of its digits are ${d}.`,check]]});
  }},
 {id:'p2-volume-before-after',family:'volume:F002',from:[16536,57463],title:'Water poured out and then poured in',objective:'Track the water through two changes.',skillIds:['P2.S.AS.01','P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   if(v===0){const a=m.r.int(30,90),x=m.r.int(5,a-10),y=m.r.int(5,30),left=a-x;
    return m.ask({ask:'How much water is in the tank in the end?',answer:left+y,unit:'ℓ',context:[`A tank has ${a} ℓ of water at first.`,`${name} uses ${x} ℓ.`,`Then ${name} pours in ${y} ℓ.`],
     clue:'Follow the story in order. Water used goes down. Water poured in goes up.',start:`Start with ${a} ℓ and take away ${x} ℓ.`,
     steps:[['Take away the water used.',`${a} − ${x} = ${left} ℓ`],['Add the water poured in.',`${left} + ${y} = ${left+y} ℓ`]],slips:[{value:a-x-y,slip:'both amounts were taken away',say:'The last amount is poured in, so add it.'},{value:left,slip:'the last step was missed',say:`Now add the ${y} ℓ poured in.`}]});}
   const k=v===1?m.r.pick([2,3,4,5]):2,each=m.r.pick([2,3,4,5,10]),other=m.r.int(3,9),total=v===1?k*each:each+other,used=m.r.int(2,total-2);
   const context=v===1?[`${name} buys ${k} bottles of juice.`,`Each bottle holds ${each} ℓ.`,`The family drinks ${used} ℓ.`]:[`One pail has ${each} ℓ of water.`,`Another pail has ${other} ℓ of water.`,`${name} uses ${used} ℓ of the water.`];
   return m.ask({ask:v===1?'How much juice is left?':'How much water is left?',answer:total-used,unit:'ℓ',context,clue:'Find how much there is at first. Then take away.',start:v===1?`Count ${k} bottles of ${each} ℓ each.`:`Put ${each} ℓ and ${other} ℓ together first.`,
    steps:[['Find the amount at first.',v===1?`${k} × ${each} = ${total} ℓ`:`${each} + ${other} = ${total} ℓ`],['Take away what was used.',`${total} − ${used} = ${total-used} ℓ`]],
    slips:[{value:total,slip:'nothing was taken away',say:'Some was used. Take it away.'},{value:total+used,slip:'the used amount was added',say:'Used means gone. Subtract it.'}]});
  }},
 {id:'p2-volume-scaled',family:'volume:F004',from:[75616,6278],title:'Volumes that are so many times as much',objective:'Multiply a known volume to find another volume.',skillIds:['P2.S.MD.01','P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),each=m.r.pick([2,3,4,5,10]),k=m.r.pick([2,3,4,5]);
   if(v===0){const total=each+each*k;
    return m.ask({ask:'How much water is in the pot and the tub altogether?',answer:total,unit:'ℓ',context:[`A pot has ${each} ℓ of water.`,`A tub has ${k} times as much water as the pot.`],
     clue:'Find the bigger amount by multiplying. Then add both.',start:`The tub has ${k} groups of ${each} ℓ.`,
     steps:[['Find the water in the tub.',`${k} × ${each} = ${k*each} ℓ`],['Add the pot.',`${k*each} + ${each} = ${total} ℓ`]],slips:[{value:k*each,slip:'only the tub was found',say:'Add the water in the pot too.'},{value:each+k,slip:'the times number was added',say:`${k} times means ${k} groups of ${each} ℓ.`}]});}
   if(v===1){const half=m.r.int(3,45);
    return m.ask({ask:'How much water can the tank hold when it is full?',answer:2*half,unit:'ℓ',context:[`A tank is half full.`,`It has ${half} ℓ of water in it.`],
     picture:figure(`A tank filled to half of its height with ${half} ℓ of water.`,[{k:'poly',p:rect(0,0,20,10),fill:'c'},{k:'line',p:[[0,20],[0,0],[20,0],[20,20],[0,20]]},{k:'line',p:[[0,10],[20,10]],dash:true},{k:'text',at:[10,5],t:`${half} ℓ`}]),
     clue:'A full tank is two halves.',start:`One half holds ${half} ℓ. Think of the other half.`,
     steps:[['The empty half holds the same amount.',`${half} ℓ`],['Add the two halves.',`${half} + ${half} = ${2*half} ℓ`]],slips:[{value:half,slip:'only half was given',say:'That is only half the tank. A full tank has two halves.'}]});}
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,8,8),fill:'c'},{k:'text',at:[4,-4],t:`${each} ℓ`}];
   for(let i=0;i<k;i++)items.push({k:'poly',p:rect(16+i*9,0,8,8),fill:'c'});
   items.push({k:'side',a:[16,0],b:[16+k*9-1,0],t:'bucket',flip:true,bar:true});
   return m.ask({ask:'How much water can the bucket hold?',answer:k*each,unit:'ℓ',context:[`One jug holds ${each} ℓ of water.`,`The bucket holds as much as ${k} of these jugs.`],
    picture:figure(`One jug of ${each} ℓ, and ${k} jugs of the same size which together fill a bucket.`,items),
    clue:'Each jug adds the same amount, so multiply.',start:`Count in groups of ${each} ℓ, once for each jug.`,
    steps:[[`The bucket takes ${k} jugs.`],['Multiply.',`${k} × ${each} = ${k*each} ℓ`]],slips:[{value:k+each,slip:'the numbers were added',say:`It is ${k} groups of ${each} ℓ. Multiply.`}]});
  }},
 {id:'p2-volume-equivalent',family:'volume:F011',from:[46975,79859],title:'Use one container to measure another',objective:'Follow “holds as much as” facts to find a volume.',skillIds:['P2.S.MD.01','P2.S.MD.02','P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),a=m.r.pick([2,3,4,5]),b=m.r.pick([2,3,4,5]),small=m.r.pick([2,3,4,5].filter(s=>a*b*s<=100));
   if(v===0){
    return m.ask({ask:'How much water can the tank hold?',answer:a*b*small,unit:'ℓ',context:[`A bucket holds ${small} ℓ of water.`,`A tub holds as much as ${a} buckets.`,`A tank holds as much as ${b} tubs.`],
     clue:'Find the tub first. Then use it to find the tank.',start:`One tub is ${a} buckets of ${small} ℓ each.`,
     steps:[['Find the water in the tub.',`${a} × ${small} = ${a*small} ℓ`],['Find the water in the tank.',`${b} × ${a*small} = ${a*b*small} ℓ`]],slips:[{value:a*small,slip:'only the tub was found',say:`That is one tub. The tank holds ${b} tubs.`}]});
   }
   if(v===1){const big=a*b*small,parts=b;
    return m.ask({ask:'How much water can one bucket hold?',answer:small,unit:'ℓ',context:[`A big drum holds ${big} ℓ of water.`,`It fills ${a} tubs of the same size.`,`Each tub fills ${parts} buckets of the same size.`],
     clue:'Find one tub first. Then find one bucket.',start:`Share ${big} ℓ equally among ${a} tubs.`,
     steps:[['Find one tub.',`${big} ÷ ${a} = ${big/a} ℓ`],['Find one bucket.',`${big/a} ÷ ${parts} = ${small} ℓ`]],slips:[{value:big/a,slip:'only one tub was found',say:'That is one tub. Now share it among the buckets.'}]});}
   const jug=a*small,pot=b*small;
   const row=(y:number,n:number,word:string):FigureItem[]=>[{k:'poly',p:rect(0,y,10,8),fill:'b'},{k:'text',at:[5,y+4],t:word},{k:'text',at:[14,y+4],t:'=',big:true},...Array.from({length:n},(_,i):FigureItem=>({k:'poly',p:rect(18+i*8,y,6,6),fill:'c'}))];
   return m.ask({ask:'How much water can the jug and the pot hold altogether?',answer:jug+pot,unit:'ℓ',context:[`Each bottle holds ${small} ℓ.`],
    picture:figure(`The jug holds as much as ${a} bottles. The pot holds as much as ${b} bottles.`,[...row(14,a,'jug'),...row(0,b,'pot')]),
    clue:'Change each container into bottles, then into litres.',start:`Count the bottles for the jug and for the pot. Each bottle is ${small} ℓ.`,
    steps:[['Find the jug.',`${a} × ${small} = ${jug} ℓ`],['Find the pot.',`${b} × ${small} = ${pot} ℓ`],['Add them.',`${jug} + ${pot} = ${jug+pot} ℓ`]],
    slips:[{value:a+b,slip:'the bottles were counted, not the litres',say:`That is the number of bottles. Each bottle holds ${small} ℓ.`},{value:jug,slip:'only the jug was found',say:'Add the pot as well.'}]});
  }},
 {id:'p2-volume-top-up',family:'volume:F010',from:[49615,56213],title:'How much more is needed to fill up',objective:'Find how much more is needed to reach a target.',skillIds:['P2.S.MD.02','P2.S.AS.01','P2.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){const per=m.r.pick([2,3,4,5]),have=m.r.int(1,4),more=m.r.int(2,5),need=(have+more)*per,ans=more;
    return m.ask({ask:'How many more bottles does Mei need?',answer:ans,unit:'bottles',context:[`One bottle can fill ${per} glasses.`,`Mei has ${have} ${have===1?'bottle':'bottles'}.`,`Mei wants to fill ${need} glasses.`],
     clue:'Find how many bottles are needed in all. Then take away the ones she has.',start:`Put ${need} glasses into groups of ${per}.`,
     steps:[['Find the bottles needed.',`${need} ÷ ${per} = ${need/per}`],['Take away the bottles she has.',`${need/per} − ${have} = ${ans}`]],slips:[{value:need/per,slip:'all the bottles were given',say:'She has some already. Take them away.'},{value:need-have,slip:'glasses and bottles were mixed up',say:'First change the glasses into bottles.'}]});}
   const per=m.r.pick([2,5,10]),top=10,level=m.r.int(2,7),now=level*per,target=(level+m.r.pick([3,5,7].filter(d=>level+d<=top)))*per;
   return m.ask({ask:`How much more water is needed to make ${target} ℓ?`,answer:target-now,unit:'ℓ',context:['A tank has some water in it.'],
    picture:figure(`A tank with a scale in litres. A number is written at every 2 steps. Every step is ${per} ℓ. The water reaches step ${level}.`,scaleJug(per,2,top,level)),
    clue:'Read what is there now. Then find the gap to the target.',start:`Read the water level first. Then count up to ${target} ℓ.`,
    steps:[['Read the water now.',`${now} ℓ`],['Take it from the target.',`${target} − ${now} = ${target-now} ℓ`]],slips:[{value:now,slip:'the water in the tank was given',say:'That is what is there now. Find how much more is needed.'},{value:target+now,slip:'the amounts were added',say:'Find the gap. Subtract.'}]});
  }},
 {id:'p2-missing-boxes',family:'other:F000',from:[19327,18985],title:'Fill in the two missing numbers',objective:'Use one number sentence to help solve the next.',skillIds:['P2.S.AS.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(2);
   let x:number,y:number,show:string,steps:[string,string][],start:string;
   if(v===0){const a=m.r.int(120,480),b=m.r.int(105,400),c=m.r.int(20,a+b-20);x=a+b;y=x-c;
    show=`${a} + ${b} = □,   □ − △ = ${c}`;
    steps=[['Add to find the number in the square.',`${a} + ${b} = ${x}`],['Find what was taken away.',`${x} − ${c} = ${y}`]];start=`Work out ${a} + ${b} first.`;
   }else{const p=m.r.pick([2,3,4,5,10]),q=m.r.int(2,10),r=m.r.pick([2,3,4,5,10]);x=p*q;y=x*r;
    show=`□ ÷ ${p} = ${q},   □ × ${r} = △`;
    steps=[['Multiply to find the number in the square.',`${q} × ${p} = ${x}`],['Use that number in the next sentence.',`${x} × ${r} = ${y}`]];start=`What number, shared into ${p} groups, gives ${q} in each?`;
   }
   return m.pair({ask:'(a) What number goes in the square? (b) What number goes in the triangle?',context:['The same shape stands for the same number.'],show,
    clue:'Solve the sentence with only one unknown first.',start,steps},[x,y],['(a) Square','(b) Triangle']);
  }},
 {id:'p2-rate-weekdays',family:'rate:F000',from:[7216,48062],title:'Total over days of the week',objective:'Count the days and multiply by the amount each day.',skillIds:['P2.S.MD.01'],
  make:m=>{
   const v=m.variant(2),r=m.r.pick([2,3,4,5,10]),name=m.r.pick(NAMES),what=m.r.pick([['reads','pages','read'],['saves','coins','saved'],['folds','paper cranes','folded'],['does','sums','done']]);
   const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
   if(v===0){const i=m.r.int(0,4),j=m.r.int(i+2,6),n=j-i+1,total=n*r;
    return m.ask({ask:`How many ${what[1]} are ${what[2]} in all?`,answer:total,context:[`${name} ${what[0]} ${r} ${what[1]} each day.`,`${name}'s first day is ${days[i]}.`,`${name}'s last day is ${days[j]}.`],
     clue:'Count the days first. Count the first day and the last day.',start:`Say the days from ${days[i]} to ${days[j]} on your fingers.`,
     steps:[['Count the days.',days.slice(i,j+1).join(', ')],[`That is ${n} days.`,`${n} × ${r} = ${total}`]],slips:[{value:(n-1)*r,slip:'one day was left out',say:`Count ${days[i]} and ${days[j]} too.`},{value:r,slip:'only one day was counted',say:'That is for one day. Count all the days.'}]});}
   const total=7*r;
   return m.ask({ask:`How many ${what[1]} are ${what[2]} in 1 week?`,answer:total,context:[`${name} ${what[0]} ${r} ${what[1]} every day.`],
    clue:'One week has 7 days.',start:`Count ${r} once for each day of the week.`,
    steps:[['A week has this many days.','7'],['Multiply.',`${r} × 7 = ${total}`]],slips:[{value:5*r,slip:'only school days were counted',say:'A full week has 7 days.'},{value:r+7,slip:'the numbers were added',say:'Each day has the same amount. Multiply.'}]});
  }},
 {id:'p2-lines-and-curves',family:'new:lines-curves',from:[69044],title:'Count the straight lines and curves',objective:'Tell straight lines from curves in a figure.',skillIds:['P1.S.SHAPE.02'],
  make:m=>{
   const n=m.r.int(4,8),curves=m.r.int(1,n-1),which=m.r.shuffle(Array.from({length:n},(_,i)=>i)).slice(0,curves),tilt=m.r.int(0,35);
   const P=Array.from({length:n},(_,i)=>polar([0,0],10,tilt+i*360/n));
   const items:FigureItem[]=P.map((a,i):FigureItem=>{
    const b=P[(i+1)%n];if(!which.includes(i))return {k:'line',p:[a,b]};
    const half=Math.hypot(b[0]-a[0],b[1]-a[1])/2,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,face=Math.atan2(cy,cx)*180/Math.PI;
    return {k:'arc',c:[cx,cy],r:half,from:face-90,to:face+90};
   });
   return m.pair({ask:'(a) How many straight lines does the figure have? (b) How many curves does it have?',context:['Look at the outline of the figure.'],
    picture:figure(`A closed figure. Going round it, the sides are: ${items.map(i=>i.k==='line'?'straight':'curved').join(', ')}.`,items),
    clue:'A straight line does not bend. A curve bends.',start:'Start at one corner. Go round the figure and count each side once.',
    steps:[['(a) Count the straight sides.',`${n-curves}`],['(b) Count the curved sides.',`${curves}`]]},[n-curves,curves],['(a) Straight lines','(b) Curves']);
  }},
 {id:'p2-count-shapes',family:'new:count-shapes',from:[17540,58638],title:'Count the shapes in a picture',objective:'Recognise triangles, circles and squares that are turned or resized.',skillIds:['P1.S.SHAPE.01'],
  make:m=>{
   const tri=m.r.int(2,6),round=m.r.int(2,5),sq=m.r.int(1,4),[a]=two(m.r);
   const all=m.r.shuffle([...Array(tri).fill('t'),...Array(round).fill('c'),...Array(sq).fill('s')] as string[]);
   const items=all.map((kind,i):FigureItem=>{
    const c:Pt=[(i%5)*10,-Math.floor(i/5)*10],size=m.r.pick([2.5,3.2,4]),turn=m.r.int(0,11)*10,fill=m.r.pick(['a','b','c','d'] as const);
    return kind==='c'?{k:'circle',c,r:size*.9,fill}:{k:'poly',p:kind==='t'?[0,1,2].map(j=>polar(c,size*1.15,90+turn+j*120)):[0,1,2,3].map(j=>polar(c,size,turn+j*90)),fill};
   });
   return m.pair({ask:'(a) How many triangles are there? (b) How many circles are there?',context:[`${a} cut out some shapes from coloured paper.`],
    picture:figure(`${all.length} separate shapes: ${all.map(k=>k==='t'?'triangle':k==='c'?'circle':'square').join(', ')}.`,items),
    clue:'A shape keeps its name when it is turned or made bigger.',start:'Count one kind of shape at a time. A triangle has 3 sides.',
    steps:[['(a) Count the shapes with 3 sides.',`${tri}`],['(b) Count the round shapes.',`${round}`]]},[tri,round],['(a) Triangles','(b) Circles']);
  }},
];
export default define(2,PATTERNS);
