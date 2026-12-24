import {define,type Pattern,type Maker} from './define';
import {figure,table,rect,type FigureItem,type Pt} from './figure';
import {NAMES,num,plain} from '../core/kit';

/** Measurement and volume. */
const around=(n:number)=>Number(n.toFixed(6));

/** [object, sensible answer, unreasonable answers] */
type Estimate=[string,string,string[]];
const ESTIMATES:[word:string,list:Estimate[]][]=[
 ['mass',[
  ['an egg','60 g',['6 g','6 kg','60 kg','1 g']],['an apple','150 g',['2 g','15 kg','150 kg','5 g']],['a new pencil','5 g',['500 g','5 kg','50 kg','1 kg']],
  ['a watermelon','4 kg',['4 g','40 g','400 kg','200 kg']],['a Primary 6 pupil','40 kg',['40 g','400 g','4 kg','400 kg']],['a paper clip','1 g',['100 g','1 kg','10 kg','500 g']],
  ['a family car','1500 kg',['15 kg','150 g','1500 g','1 kg']],['a mathematics textbook','400 g',['4 g','40 kg','400 kg','1 g']],['a school bag with books in it','4 kg',['4 g','40 g','400 kg','100 kg']],
  ['a bag of rice from a supermarket shelf','5 kg',['5 g','50 g','500 kg','50 g']]]],
 ['length',[
  ['the length of a new pencil','18 cm',['18 mm','18 m','180 m','1 mm']],['the height of a classroom door','2 m',['20 cm','2 cm','20 m','200 m']],['the length of a school bus','12 m',['12 cm','120 m','1 km','120 cm']],
  ['the thickness of a coin','2 mm',['2 cm','20 cm','2 m','10 cm']],['the length of an ant','5 mm',['5 cm','50 cm','5 m','20 cm']],['the width of an adult’s thumb','2 cm',['2 mm','20 cm','2 m','50 cm']],
  ['the length of a dining table','150 cm',['150 mm','15 m','150 m','5 cm']],['the height of a 10-storey block of flats','30 m',['30 cm','3 m','3 km','300 cm']],['the length of a badminton court','13 m',['13 cm','130 cm','13 km','130 m']],
  ['the length of a teaspoon','13 cm',['13 mm','13 m','130 m','1 mm']]]],
 ['capacity',[
  ['a teaspoon','5 ml',['500 ml','5 ℓ','50 ℓ','1 ℓ']],['a drinking glass','250 ml',['2 ml','25 ℓ','250 ℓ','5 ml']],['a large bottle of cooking oil','2 ℓ',['2 ml','20 ml','200 ℓ','50 ℓ']],
  ['a household bucket','10 ℓ',['10 ml','100 ml','500 ℓ','1000 ℓ']],['a bathtub','200 ℓ',['200 ml','2 ℓ','2 ml','20 ml']],['a can of soft drink','330 ml',['3 ml','33 ℓ','330 ℓ','5 ml']],
  ['a kettle','1.5 ℓ',['15 ml','150 ℓ','5 ml','100 ℓ']],['the petrol tank of a car','50 ℓ',['50 ml','500 ml','1 ℓ','5000 ℓ']],['a small carton of milk','200 ml',['2 ml','20 ℓ','200 ℓ','5 ml']],
  ['a bottle of eye drops','10 ml',['10 ℓ','1 ℓ','100 ℓ','500 ml']]]],
];

/** A container with a marked scale and water in it. */
function beaker(x:number,step:number,parts:number,level:number,name=''):FigureItem[]{
 const top=4*step,y=(v:number)=>v*10/top,items:FigureItem[]=[{k:'poly',p:rect(x,0,8,y(level)),fill:'c',thin:true},{k:'line',p:[[x,11],[x,0],[x+8,0],[x+8,11]]}];
 for(let i=1;i<=4*parts;i++){const v=i*step/parts,major=i%parts===0;items.push({k:'line',p:[[x,y(v)],[x+(major?2:1),y(v)]],thin:true});if(major)items.push({k:'text',at:[x-1.6,y(v)],t:String(v)});}
 items.push({k:'text',at:[x-1.6,11.6],t:'ml'});if(name)items.push({k:'text',at:[x+4,-1.4],t:name});
 return items;
}
const above=(step:number,parts:number,level:number)=>{const small=step/parts,k=Math.round((level%step)/small),low=level-level%step;return `${k} small ${k===1?'mark':'marks'} above ${low?`the ${low} ml mark`:'the bottom'}`;};
function scaleLevel(m:Maker){const step=m.r.pick([100,200,500]),parts=m.r.pick(step===100?[2,4,5]:[4,5]),small=step/parts;let level=0;while(level%step===0)level=m.r.int(1,4*parts-1)*small;return {step,parts,small,level};}

const UNITS:[big:string,small:string,per:number,bigName:string,smallName:string][]=[['m','cm',100,'Metres (m)','Centimetres (cm)'],['km','m',1000,'Kilometres (km)','Metres (m)'],['kg','g',1000,'Kilograms (kg)','Grams (g)'],['ℓ','ml',1000,'Litres (ℓ)','Millilitres (ml)'],['h','min',60,'Hours (h)','Minutes (min)'],['min','s',60,'Minutes (min)','Seconds (s)']];
const SMALL_WORDS:Record<string,string>={cm:'centimetres',m:'metres',g:'grams',ml:'millilitres',min:'minutes',s:'seconds'};
const BIG_WORDS:Record<string,string>={m:'metres',km:'kilometres',kg:'kilograms','ℓ':'litres',h:'hours',min:'minutes'};

const PATTERNS:Pattern[]=[
 {id:'p6-likely-measure',family:'measurement:F005',from:[1702],title:'Choose the most likely measurement',objective:'Pick a sensible mass, length or capacity for an everyday object.',skillIds:['P2.S.MEASURE.04','P3.S.MEASURE.01'],
  make:m=>{
   const [word,list]=ESTIMATES[m.variant(3)],[thing,right,others]=m.r.pick(list),wrong=m.r.shuffle([...new Set(others)]).slice(0,3),unit=right.split(' ')[1];
   const q=word==='length'?`Which of these is most likely ${thing}?`:`Which of these is most likely the ${word} of ${thing}?`;
   const ref=word==='mass'?'A paper clip is about 1 g. A big bottle of water is about 1.5 kg.':word==='length'?'A fingernail is about 1 cm wide. A big step is about 1 m.':'A teaspoon holds about 5 ml. A big bottle of water holds about 1.5 ℓ.';
   return m.choose({ask:q,answer:right,clue:'Compare each choice with something whose size you know well.',start:ref,
    steps:[['Think of a measure that you know.',ref],['Picture the object and compare it with that measure.'],[`Only one choice makes sense, and it is measured in ${unit}.`,right]],
    slips:wrong.map(w=>({value:w,slip:'the size or the unit does not fit',say:`Think about how big ${w} really is. It does not fit ${thing}. Check the unit too.`}))},wrong);
  }},
 {id:'p6-scale-reading',family:'measurement:F008',from:[2540,13826],title:'Read a marked scale',objective:'Work out what each small mark stands for, then read the scale.',skillIds:['P3.S.MEASURE.01','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(4);
   if(v===3){
    const step=m.r.pick([100,200,500]),parts=m.r.pick(step===100?[4,5]:[4,5]),small=step/parts;let level=0;while(level%step===0)level=m.r.int(1,3*parts-1)*small;
    const x=(g:number)=>g*30/(3*step),items:FigureItem[]=[{k:'line',p:[[0,0],[30,0]]}];
    for(let i=0;i<=3*parts;i++){const major=i%parts===0;items.push({k:'line',p:[[x(i*small),0],[x(i*small),major?2.2:1.2]],thin:true});if(major)items.push({k:'text',at:[x(i*small),-1.6],t:String(i*small)});}
    items.push({k:'line',p:[[x(level),6],[x(level),2.4]],arrow:true},{k:'text',at:[15,-4.2],t:'grams (g)'});
    return m.ask({ask:'What mass does the arrow show?',answer:level,unit:'g',context:['The scale of a weighing machine is shown below.'],
     picture:figure(`A straight scale in grams from 0 to ${3*step}, labelled every ${step} g, with ${parts} equal parts between labels. The arrow points ${k(level,step,small)} after the ${level-level%step} g label.`,items),
     clue:'First find what one small space on the scale stands for.',start:`There are ${parts} equal spaces for every ${step} g.`,
     steps:[['Find the value of one small space.',`${step} ÷ ${parts} = ${small} g`],['Count on from the labelled mark before the arrow.',`${level-level%step} + ${(level%step)/small} × ${small} = ${level} g`]],
     slips:[{value:level-level%step+(level%step)/small*10,slip:'each space was taken as 10 g',say:`Each small space is not 10 g. Divide ${step} by ${parts} first.`},{value:(level%step)/small*small,slip:'the labelled mark was forgotten',say:'Add on the labelled mark before the arrow.'}]});
   }
   const a=scaleLevel(m),{step,parts,small}=a,scaleText=`marked every ${step} ml, with ${parts} equal parts between labelled marks`;
   if(v===2){
    let b=a.level;while(b===a.level||b%step===0)b=m.r.int(1,4*parts-1)*small;
    const hi=Math.max(a.level,b),lo=Math.min(a.level,b),diff=(hi-lo)/1000,[A,B]=[a.level,b];
    return m.ask({ask:'What is the difference between the volumes of water in the two beakers? Give your answer in litres.',answer:diff,unit:'ℓ',context:['The figure shows two beakers of water.'],
     picture:figure(`Two beakers ${scaleText}. In beaker A the water is ${above(step,parts,A)}. In beaker B the water is ${above(step,parts,B)}.`,[...beaker(0,step,parts,A,'A'),...beaker(15,step,parts,B,'B')]),
     clue:'Read each beaker first. Then subtract and change the unit.',start:`One small space is ${step} ÷ ${parts} ml.`,
     steps:[['Find the value of one small space.',`${step} ÷ ${parts} = ${small} ml`],['Read beaker A and beaker B.',`A: ${A} ml, B: ${B} ml`],['Subtract the smaller volume from the bigger one.',`${hi} − ${lo} = ${hi-lo} ml`],['Change millilitres to litres.',`${hi-lo} ÷ 1000 = ${plain(diff)} ℓ`]],
     slips:[{value:hi-lo,slip:'the answer was left in millilitres',say:'The question asks for litres. Divide by 1000.'},{value:(hi-lo)/100,slip:'1 ℓ was taken as 100 ml',say:'There are 1000 ml in 1 ℓ.'}]});
   }
   let added=0;const level=a.level;
   if(v===1){const options=Array.from({length:Math.floor(level/small)},(_,i)=>(i+1)*small).filter(x=>x<level&&(level-x)%step!==0);
    if(options.length)added=m.r.pick(options);else added=small/2;}
   const answer=level-added,picture=figure(`A beaker ${scaleText}. The water is ${above(step,parts,level)}.`,beaker(0,step,parts,level));
   const read:[string,string][]=[['Find the value of one small space.',`${step} ÷ ${parts} = ${small} ml`],['Read the water level.',`${level-level%step} + ${(level%step)/small} × ${small} = ${level} ml`]];
   return m.ask({ask:v===1?'How much water was in the beaker at first?':'What is the volume of water in the beaker?',answer,unit:'ml',
    context:[v===1?`${added} ml of water was poured into a beaker. The water then reached the level shown.`:'The figure shows a beaker of water.'],picture,
    clue:'First find what one small space on the scale stands for.',start:`There are ${parts} equal spaces for every ${step} ml.`,
    steps:v===1?[...read,['Take away the water that was poured in.',`${level} − ${added} = ${answer} ml`]]:read,
    slips:v===1?[{value:level,slip:'the reading now was given',say:'That is the volume now. Take away the water that was poured in.'},{value:level+added,slip:'the water was added again',say:'At first there was less water, so subtract.'}]
     :[{value:level-level%step+(level%step)/small*10,slip:'each space was taken as 10 ml',say:`Each small space is not 10 ml. Divide ${step} by ${parts} first.`},{value:level-level%step+step,slip:'the next labelled mark was read',say:'The water is below that mark. Count the small spaces.'}]});
  }},
 {id:'p6-compound-units',family:'measurement:F002',from:[3638,12153],title:'Change between one unit and two units',objective:'Change a measurement between a single small unit and a larger unit with a smaller unit.',skillIds:['P3.S.MEASURE.02','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2),[big,small,per,bigName,smallName]=m.r.pick(UNITS),whole=m.r.int(2,per===100?45:per===60?12:60),rest=per===1000&&m.r.int(0,1)?m.r.int(2,95):m.r.int(2,per-1),total=whole*per+rest;
   const link=`1 ${big} = ${per} ${small}`;
   if(v===0)return m.pair({ask:`Express ${total} ${small} in ${BIG_WORDS[big]} and ${SMALL_WORDS[small]}.`,context:[`Fill in the two boxes: ${total} ${small} = ___ ${big} ___ ${small}.`],
    clue:'Find how many whole large units there are. What is left stays in the small unit.',start:`Use ${link}. How many groups of ${per} are in ${total}?`,
    steps:[['Use the link between the units.',link],[`Divide ${total} by ${per}.`,`${total} ÷ ${per} = ${whole} remainder ${rest}`],['Write the quotient and the remainder with their units.',`${whole} ${big} ${rest} ${small}`]]},[whole,rest],[bigName,smallName]);
   return m.ask({ask:`Express ${whole} ${big} ${rest} ${small} in ${SMALL_WORDS[small]}.`,answer:total,unit:small,
    clue:'Change the large unit into the small unit. Then add the small units already there.',start:`Use ${link}. Start with the ${whole} ${big}.`,
    steps:[['Change the larger unit.',`${whole} × ${per} = ${whole*per} ${small}`],['Add the smaller units.',`${whole*per} + ${rest} = ${total} ${small}`]],
    slips:[{value:`${whole}${rest}`,slip:'the two numbers were written side by side',say:`Multiply ${whole} by ${per} first, then add ${rest}.`},{value:whole*(per===100?1000:100)+rest,slip:'the wrong conversion was used',say:`Remember that ${link}.`},{value:whole*per,slip:'the smaller part was left out',say:`Add the ${rest} ${small} too.`}]});
  }},
 {id:'p6-volume-from-net',family:'volume:F014',from:[3356,70897],title:'Find dimensions from a net or a stack, then volume',objective:'Work out missing lengths from a drawing and use them to find a volume.',skillIds:['P6.S.VOL.01','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){
    const n=m.r.int(2,5),b=m.r.int(2,8),d=m.r.int(3,15),a=n*b,H=a+b,one=a*b*d;
    const items:FigureItem[]=Array.from({length:n},(_,i)=>({k:'poly' as const,p:rect(i*b,0,b,a),fill:'a' as const}));
    items.push({k:'poly',p:rect(0,a,a,b),fill:'b'},{k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true});
    return m.ask({ask:'Find the volume of one cuboid.',answer:one,unit:'cm³',context:[`A solid is made of ${n+1} identical cuboids. In the front view, ${n} cuboids stand upright side by side. The last one lies flat on top and fits across them exactly. Each cuboid is ${d} cm deep from front to back.`],
     picture:figure(`Front view: ${n} identical upright rectangles side by side with one identical rectangle lying across the top. The total height is ${H} cm.`,items),
     clue:'Compare the long side of the flat cuboid with the short sides of the upright ones.',start:`The long side of one cuboid equals ${n} short sides.`,
     steps:[['The long side is as long as the upright cuboids are wide altogether.',`long side = ${n} short sides`],['The height is one long side and one short side.',`${H} ÷ ${n+1} = ${b} cm (short side)`],['Find the long side.',`${n} × ${b} = ${a} cm`],['Find the volume of one cuboid.',`${a} × ${b} × ${d} = ${one} cm³`]],
     slips:[{value:one*(n+1),slip:'the whole solid was found',say:'That is the volume of the whole solid. Find only one cuboid.'},{value:H*b*d,slip:'the total height was used as the long side',say:`${H} cm covers a long side and a short side.`}]});
   }
   const w=m.r.int(4,10),l=m.r.int(w+2,18),h=v===0?m.r.int(4,12):m.r.int(5,10);
   if(v===0){
    const S=2*(l+w),V=h+2*w,vol=l*w*h;
    const items:FigureItem[]=[[0,0,w,h],[w,0,l,h],[w+l,0,w,h],[2*w+l,0,l,h],[w,h,l,w],[w,-w,l,w]].map(([x,y,p,q])=>({k:'poly' as const,p:rect(x,y,p,q),fill:'b' as const}));
    items.push({k:'side',a:[w,h+w],b:[w+l,h+w],t:`${l} cm`,bar:true},{k:'side',a:[0,-w],b:[S,-w],t:`${S} cm`,flip:true,bar:true},{k:'side',a:[0,-w],b:[0,h+w],t:`${V} cm`,bar:true});
    return m.ask({ask:'Find the volume of the cuboid.',answer:vol,unit:'cm³',context:['The figure shows the net of a cuboid.'],
     picture:figure(`A net of a cuboid: a row of four rectangles with one more rectangle above and below the second one. The row is ${S} cm long, the whole net is ${V} cm tall, and the second rectangle is ${l} cm wide.`,items),
     clue:'Match the edges that meet when the net is folded.',start:`The row of four faces is made of ${l} cm, breadth, ${l} cm and breadth.`,
     steps:[['Find the breadth from the row of four faces.',`(${S} − 2 × ${l}) ÷ 2 = ${w} cm`],['Find the height from the tall measurement.',`${V} − 2 × ${w} = ${h} cm`],['Multiply the three dimensions.',`${l} × ${w} × ${h} = ${vol} cm³`]],
     slips:[{value:S*V,slip:'the two long measurements were multiplied',say:'Those are sizes of the flat net. Find length, breadth and height first.'},{value:l*w*V,slip:'the whole height of the net was used',say:'The net height includes two breadths. Take them away.'}]});
   }
   const W=l+2*h,V=w+2*h,d=m.r.int(2,h-2),vol=l*w*(h-d);
   const items:FigureItem[]=[[0,0,l,w],[-h,0,h,w],[l,0,h,w],[0,w,l,h],[0,-h,l,h]].map(([x,y,p,q],i)=>({k:'poly' as const,p:rect(x,y,p,q),fill:i?'c' as const:'b' as const}));
   items.push({k:'side',a:[0,w+h],b:[l,w+h],t:`${l} cm`,bar:true},{k:'side',a:[-h,-h],b:[l+h,-h],t:`${W} cm`,flip:true,bar:true},{k:'side',a:[-h,-h],b:[-h,w+h],t:`${V} cm`,bar:true},{k:'text',at:[l/2,w/2],t:'base'});
   return m.ask({ask:'How much more water is needed to fill the tank to the brim?',answer:vol,unit:'cm³',context:[`The figure shows the net of an open rectangular tank. The tank is folded up and water is poured in to a depth of ${d} cm.`],
    picture:figure(`A net of an open tank: a rectangular base with a rectangle joined to each of its four sides. The net is ${W} cm wide and ${V} cm tall. The base is ${l} cm long.`,items),
    clue:'Find the base and the height of the tank from the net. Then look at the empty part only.',start:`The ${W} cm is made of the base length and two heights.`,
    steps:[['Find the height of the tank.',`(${W} − ${l}) ÷ 2 = ${h} cm`],['Find the breadth of the base.',`${V} − 2 × ${h} = ${w} cm`],['Find the height of the empty part.',`${h} − ${d} = ${h-d} cm`],['Find the volume of the empty part.',`${l} × ${w} × ${h-d} = ${vol} cm³`]],
    slips:[{value:l*w*h,slip:'the whole tank was found',say:'Some water is in the tank already. Find only the empty part.'},{value:l*w*d,slip:'the water already there was found',say:'That is the water in the tank. Find the space above it.'}]});
  }},
 {id:'p6-cubes-in-box',family:'volume:F011',from:[25784,16801],title:'Pack or cut small cubes',objective:'Count how many small cubes fit along each edge of a cuboid.',skillIds:['P6.S.VOL.02','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(3),s=m.r.int(2,v===2?4:6);
   const n=[m.r.int(3,8),m.r.int(3,7),m.r.int(3,6)];
   if(v===0){
    const extra=[m.r.int(1,s-1),m.r.int(0,s-1),m.r.int(0,s-1)],d=n.map((x,i)=>x*s+extra[i]),total=n[0]*n[1]*n[2],byVolume=Math.floor(d[0]*d[1]*d[2]/s**3);
    return m.ask({ask:`What is the greatest number of ${s}-cm cubes that can be put into the box?`,answer:total,unit:'cubes',context:[`A box measures ${d[0]} cm by ${d[1]} cm by ${d[2]} cm. The cubes are not cut or squeezed.`],
     clue:'Work along one edge at a time. Only whole cubes fit.',start:`How many ${s} cm lengths fit into ${d[0]} cm?`,
     steps:[...d.map((x,i):[string,string]=>[['Count along the length.','Count along the breadth.','Count along the height.'][i],`${x} ÷ ${s} = ${n[i]}${extra[i]?` remainder ${extra[i]}`:''}`]),['Multiply the whole numbers of cubes.',`${n[0]} × ${n[1]} × ${n[2]} = ${total}`]],
     slips:[{value:byVolume,slip:'the volumes were divided',say:'A space smaller than a cube cannot be filled. Count whole cubes along each edge.'},{value:n[0]+n[1]+n[2],slip:'the three counts were added',say:'Multiply the three counts to fill the box.'}]});
   }
   const d=n.map(x=>x*s),total=n[0]*n[1]*n[2],inner=(n[0]-2)*(n[1]-2)*(n[2]-2),size=`${d[0]} cm by ${d[1]} cm by ${d[2]} cm`;
   if(v===1){const who=m.r.pick(NAMES);return m.ask({ask:`How many ${s}-cm cubes did ${who} get?`,answer:total,unit:'cubes',context:[`${who} cut a wooden block measuring ${size} into ${s}-cm cubes. No wood was left over.`],
    clue:'Find how many cubes lie along each edge of the block.',start:`Divide ${d[0]} cm by ${s} cm.`,
    steps:[['Count the cubes along each edge.',`${d[0]} ÷ ${s} = ${n[0]}, ${d[1]} ÷ ${s} = ${n[1]}, ${d[2]} ÷ ${s} = ${n[2]}`],['Multiply.',`${n[0]} × ${n[1]} × ${n[2]} = ${total}`]],
    slips:[{value:d[0]*d[1]*d[2]/s,slip:'the volume was divided by the edge only',say:`One cube has a volume of ${s} × ${s} × ${s} cm³.`},{value:n[0]+n[1]+n[2],slip:'the three counts were added',say:'Multiply the three counts.'}]});}
   return m.pair({ask:`(a) How many ${s}-cm cubes were there? (b) How many of these cubes had no paint on any face?`,context:[`A block measuring ${size} was painted on all its faces. It was then cut into ${s}-cm cubes with no wood left over.`],
    clue:'The cubes with no paint are hidden inside. Peel one layer of cubes off every face.',start:`Along the ${d[0]} cm edge there are ${d[0]} ÷ ${s} cubes.`,
    steps:[['Count the cubes along each edge.',`${n[0]}, ${n[1]} and ${n[2]}`],['(a) Multiply.',`${n[0]} × ${n[1]} × ${n[2]} = ${total}`],['Inside, each edge has 2 cubes fewer.',`${n[0]-2}, ${n[1]-2} and ${n[2]-2}`],['(b) Multiply the inside counts.',`${n[0]-2} × ${n[1]-2} × ${n[2]-2} = ${inner}`]]},[total,inner],['(a) Cubes','(b) Cubes with no paint']);
  }},
 {id:'p6-rolling-wheel',family:'measurement:F003',from:[729,7264],title:'Distance covered by a rolling wheel',objective:'Use the circumference to link the turns of a wheel with the distance it rolls.',skillIds:['P6.S.CIRCLE.01'],
  make:m=>{
   const v=m.variant(4),r=7*m.r.int(1,5),C=44*r/7,pi='Take π = 22/7.';
   if(v===2){
    const n=25*m.r.int(2,12),cm=C*n,metres=cm/100;
    return m.ask({ask:'How many complete turns does the wheel make?',answer:n,unit:'turns',context:[`A wheel of radius ${r} cm rolls ${num(metres)} m in a straight line without slipping. ${pi}`],
     clue:'In one turn, the wheel rolls a distance equal to its circumference.',start:`Change ${num(metres)} m into centimetres. Then find the circumference.`,
     steps:[['Change the distance to centimetres.',`${num(metres)} × 100 = ${num(cm)} cm`],['Find the circumference.',`2 × 22/7 × ${r} = ${C} cm`],['Divide the distance by the circumference.',`${num(cm)} ÷ ${C} = ${n}`]],
     slips:[{value:n*2,slip:'only half the circumference was used',say:`The circumference is 2 × 22/7 × ${r} cm.`},{value:metres/C,slip:'the units were not changed',say:'Change metres to centimetres first.'}]});
   }
   if(v===3){
    const gap=r*m.r.int(2,6),a=m.r.int(2,8),b=m.r.int(2,8),ans=gap+C*(a+b);
    return m.ask({ask:'What is the distance between A and B now?',answer:ans,unit:'cm',context:[`Two wheels, each of radius ${r} cm, stand on a straight line with their centres A and B ${gap} cm apart. The left wheel, A, rolls ${a} complete turns to the left. The right wheel, B, rolls ${b} complete turns to the right. ${pi}`],
     picture:figure(`Two equal circles of radius ${r} cm standing on a straight line. Their centres A and B are ${gap} cm apart. Arrows show A moving left and B moving right.`,[
      {k:'line',p:[[-3*r,0],[gap+3*r,0]]},{k:'circle',c:[0,r],r},{k:'circle',c:[gap,r],r},{k:'dot',at:[0,r]},{k:'dot',at:[gap,r]},
      {k:'text',at:[0,r],t:'A',dy:14},{k:'text',at:[gap,r],t:'B',dy:14},{k:'line',p:[[-1.2*r,r],[-2.6*r,r]],arrow:true},{k:'line',p:[[gap+1.2*r,r],[gap+2.6*r,r]],arrow:true},{k:'side',a:[0,0],b:[gap,0],t:`${gap} cm`,flip:true,bar:true}]),
     clue:'Each centre moves as far as its wheel rolls. The wheels move apart.',start:`Find the circumference of a wheel of radius ${r} cm.`,
     steps:[['Find the circumference.',`2 × 22/7 × ${r} = ${C} cm`],['Find the distance the two wheels roll altogether.',`(${a} + ${b}) × ${C} = ${C*(a+b)} cm`],['Add the distance they were apart at first.',`${gap} + ${C*(a+b)} = ${ans} cm`]],
     slips:[{value:C*(a+b),slip:'the first distance was left out',say:`They started ${gap} cm apart. Add that.`},{value:gap+C*a,slip:'only one wheel was moved',say:'Both wheels roll. Add both distances.'}]});
   }
   const n=m.r.int(4,60),d=2*r,dist=C*n,given=v===0?`diameter ${d} cm`:`radius ${r} cm`;
   return m.ask({ask:`How far does the wheel travel?`,answer:dist,unit:'cm',context:[`A wheel of ${given} makes ${n} complete turns along a straight path without slipping. ${pi}`],
    clue:'In one turn, the wheel travels a distance equal to its circumference.',start:v===0?`The circumference is 22/7 × ${d} cm.`:`The circumference is 2 × 22/7 × ${r} cm.`,
    steps:[['Find the circumference.',v===0?`22/7 × ${d} = ${C} cm`:`2 × 22/7 × ${r} = ${C} cm`],['Multiply by the number of turns.',`${C} × ${n} = ${num(dist)} cm`]],
    slips:[{value:v===0?dist*2:dist/2,slip:'radius and diameter were mixed up',say:`The wheel has ${given}. Check which length the formula needs.`},{value:d*n,slip:'π was left out',say:'The distance round the wheel is π times the diameter.'}]});
  }},
 {id:'p6-base-plus-repeats',family:'measurement:F007',from:[4312],title:'Stacked cups and linked rings',objective:'Separate the first length from the equal amount that each extra item adds.',skillIds:['P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(4);
   if(v<2){
    const c=m.r.int(1,3),b=m.r.int(c*3+2,15),p=m.r.int(2,4),q=p+m.r.int(2,4),P=b+(p-1)*c,Q=b+(q-1)*c;
    const cups=(x:number,n:number):FigureItem[]=>Array.from({length:n},(_,i)=>n-1-i).reverse().map(i=>({k:'poly' as const,p:[[x+1.5,i*c],[x+6.5,i*c],[x+8,i*c+b],[x,i*c+b]] as Pt[],fill:'a' as const})).reverse();
    const picture=figure(`Two stacks of identical cups. A stack of ${p} cups is ${P} cm tall. A stack of ${q} cups is ${Q} cm tall.`,[...cups(0,p),...cups(16,q),
     {k:'side',a:[0,0],b:[0,P],t:`${P} cm`,bar:true},{k:'side',a:[24,0],b:[24,Q],t:`${Q} cm`,flip:true,bar:true},{k:'text',at:[4,-2],t:`${p} cups`},{k:'text',at:[20,-2],t:`${q} cups`}]);
    const find:[string,string][]=[['The taller stack has more cups. Find how many more.',`${q} − ${p} = ${q-p}`],['Find the height that each extra cup adds.',`(${Q} − ${P}) ÷ ${q-p} = ${c} cm`],['Take the extra cups away from the shorter stack to get one cup.',`${P} − ${p-1} × ${c} = ${b} cm`]];
    if(v===0)return m.ask({ask:'What is the height of one cup?',answer:b,unit:'cm',context:['Identical cups are stacked as shown.'],picture,
     clue:'Each cup after the first adds the same small height.',start:`Compare the two stacks: ${q} cups and ${p} cups.`,steps:find,
     slips:[{value:P/p,slip:'the height was shared equally among the cups',say:'The cups sit inside one another, so each does not take a full share.'},{value:c,slip:'the height added by one cup was given',say:'That is what each extra cup adds. A whole cup is taller.'}]});
    let extra=0;do extra=m.r.int(4,15);while([p,q,P,Q].includes(extra+1));
    const spare=m.r.int(0,c-1),X=b+extra*c+spare,most=extra+1;
    return m.ask({ask:'What is the greatest number of cups that can be put into the box as one stack?',answer:most,unit:'cups',context:[`Identical cups are stacked as shown. A box is ${X} cm tall inside.`],picture,
     clue:'Find the height of one cup and what each extra cup adds.',start:`First compare the stacks of ${q} cups and ${p} cups.`,
     steps:[...find,['Find the room left above the first cup.',`${X} − ${b} = ${X-b} cm`],['Count the extra cups that fit.',`${X-b} ÷ ${c} = ${extra}${spare?` remainder ${spare}`:''}`],['Add the first cup.',`${extra} + 1 = ${most}`]],
     slips:[{value:extra,slip:'the first cup was not counted',say:'Remember to count the first cup too.'},{value:Math.floor(X/b),slip:'the cups were not stacked inside each other',say:'Stacked cups sit inside one another. Only the first takes its full height.'}]});
   }
   const t=m.r.pick([0.5,1]),D=m.r.int(5,12),inner=D-2*t,n=m.r.int(5,30),L=around(n*inner+2*t);
   const items:FigureItem[]=[0,1,2].flatMap(i=>[{k:'circle' as const,c:[i*inner,0] as Pt,r:D/2},{k:'circle' as const,c:[i*inner,0] as Pt,r:D/2-t}]);
   items.push({k:'side',a:[-D/2,D/2],b:[D/2,D/2],t:`${D} cm`,bar:true});
   const picture=figure(`Three identical rings linked in a straight line and pulled tight. The outer width of one ring is ${D} cm.`,items);
   const context=`Identical rings are linked and pulled tight in a straight chain. Each ring is ${D} cm wide on the outside and its metal is ${plain(t)} cm thick. Three of the rings are shown.`;
   if(v===2)return m.ask({ask:`How long is a chain of ${n} rings?`,answer:L,unit:'cm',context:[context],picture,
    clue:'Inside the chain, each ring adds only its inner width.',start:`One ring has an inner width of ${D} − 2 × ${plain(t)} cm.`,
    steps:[['Find the inner width of a ring.',`${D} − 2 × ${plain(t)} = ${plain(inner)} cm`],['Each ring adds its inner width.',`${n} × ${plain(inner)} = ${plain(n*inner)} cm`],['Add the metal at the two ends.',`${plain(n*inner)} + 2 × ${plain(t)} = ${plain(L)} cm`]],
    slips:[{value:n*D,slip:'the overlaps were ignored',say:'Linked rings overlap, so the chain is shorter than that.'},{value:n*inner,slip:'the two end pieces were left out',say:'Add the thickness of the metal at both ends.'}]});
   return m.ask({ask:'How many rings are in the chain?',answer:n,unit:'rings',context:[context,`The whole chain is ${plain(L)} cm long.`],picture,
    clue:'Take away the two end pieces. What is left is made of inner widths.',start:`One ring has an inner width of ${D} − 2 × ${plain(t)} cm.`,
    steps:[['Find the inner width of a ring.',`${D} − 2 × ${plain(t)} = ${plain(inner)} cm`],['Take away the metal at the two ends.',`${plain(L)} − 2 × ${plain(t)} = ${plain(n*inner)} cm`],['Divide by the inner width.',`${plain(n*inner)} ÷ ${plain(inner)} = ${n}`]],
    slips:[{value:Math.floor(L/D),slip:'the overlaps were ignored',say:'Linked rings overlap, so more rings fit into the length.'},{value:n-1,slip:'one ring was missed',say:'Take the two end pieces away, then divide by the inner width.'}]});
  }},
 {id:'p6-rectangle-arrangements',family:'measurement:F000',from:[7269],title:'Compare two arrangements of equal rectangles',objective:'Use matching lengths in two arrangements to find a missing size.',skillIds:['P6.S.ALG.01','P4.S.AREA.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===1){
    const k=m.r.pick([[2,3],[3,4],[3,5],[4,5],[2,5],[4,7]]),[p,q]=k,s=m.r.int(1,6),a=q*s,b=p*s,T=p*a,H=a+b,flip=m.r.int(0,1);
    const items:FigureItem[]=[...Array.from({length:p},(_,i)=>({k:'poly' as const,p:rect(i*a,flip?0:a,a,b),fill:'b' as const})),...Array.from({length:q},(_,i)=>({k:'poly' as const,p:rect(i*b,flip?b:0,b,a),fill:'b' as const}))];
    items.push({k:'side',a:[0,0],b:[T,0],t:`${T} cm`,flip:true,bar:true},{k:'side',a:[T,0],b:[T,H],t:'?',flip:true,bar:true});
    return m.ask({ask:'What is the height of the large rectangle?',answer:H,unit:'cm',context:[`${p+q} identical small rectangles form a large rectangle, as shown. ${p} of them lie flat in one row and ${q} of them stand upright in the other row.`],
     picture:figure(`A large rectangle ${T} cm wide made of two rows of identical rectangles. One row has ${p} lying flat and the other has ${q} standing upright. Both rows are the full width. The height is not given.`,items),
     clue:'Both rows have the same width as the large rectangle.',start:`${p} long sides make ${T} cm.`,
     steps:[['Find the long side of a small rectangle.',`${T} ÷ ${p} = ${a} cm`],['Find the short side.',`${T} ÷ ${q} = ${b} cm`],['The height is one long side and one short side.',`${a} + ${b} = ${H} cm`]],
     slips:[{value:2*a,slip:'both rows were taken to be the same height',say:'One row is as tall as a short side, the other as tall as a long side.'},{value:a*b,slip:'the area of a small rectangle was found',say:'The question asks for a height, so add two sides.'}]});
   }
   const [p,q]=m.r.pick([[2,3],[2,4],[3,4]]);let a=0,b=0;
   for(;;m.tick()){a=m.r.int(18,48);b=m.r.int(10,a-4);const W=p*a,side=W-q*b;if(W>=60&&W<=150&&side>=5&&side<=30&&b*q>=W*0.7)break;}
   const W=p*a,g2=m.r.int(5,24),H=W+g2,side=W-q*b,g1=H-q*b,x2=W+Math.max(40,W*0.45);
   const items:FigureItem[]=[];
   for(let i=0;i<p;i++)for(let j=0;j<q;j++)items.push({k:'poly',p:rect(i*a,j*b,a,b),fill:'b'});
   for(let i=0;i<q;i++)for(let j=0;j<p;j++)items.push({k:'poly',p:rect(x2+i*b,j*a,b,a),fill:'b'});
   items.push({k:'poly',p:rect(0,0,W,H)},{k:'poly',p:rect(x2,0,W,H)},{k:'side',a:[0,q*b],b:[0,H],t:`${g1} cm`},{k:'side',a:[x2+W,p*a],b:[x2+W,H],t:`${g2} cm`,flip:true},
    {k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true,bar:true},{k:'text',at:[W/2,H],t:'Figure A',dy:16},{k:'text',at:[x2+W/2,H],t:'Figure B',dy:16});
   return m.pair({ask:'(a) In Figure B, how wide is the gap at the side of the boxes? (b) How tall is the cupboard, in metres?',context:[`${p*q} identical boxes are put into a cupboard that is ${W} cm wide. In Figure A they lie flat and fill the width exactly. In Figure B they stand upright.`],
    picture:figure(`Figure A: boxes lying flat in ${p} columns of ${q}, filling the ${W} cm width, with a ${g1} cm gap at the top. Figure B: the same boxes upright in ${q} columns of ${p}, with a ${g2} cm gap at the top and a gap at the side.`,items),
    clue:'The long side of a box can be found from the width in Figure A. Then compare the two heights.',start:`In Figure A, ${p} long sides make ${W} cm.`,
    steps:[['Find the long side of a box.',`${W} ÷ ${p} = ${a} cm`],['Find the cupboard height from Figure B.',`${p} × ${a} + ${g2} = ${H} cm`],['Find the short side from Figure A.',`(${H} − ${g1}) ÷ ${q} = ${b} cm`],['(a) Find the gap at the side.',`${W} − ${q} × ${b} = ${side} cm`],['(b) Change the height to metres.',`${H} ÷ 100 = ${plain(H/100)} m`]]},[side,plain(H/100)],['(a) Gap (cm)','(b) Height (m)'],true);
  }},
 {id:'p6-liquid-balance',family:'volume:F016',from:[7268,14313],title:'Keep track of water in a tank',objective:'Add and take away volumes of water, using 1 ℓ = 1000 cm³.',skillIds:['P6.S.VOL.02','P5.S.VOL.04','P5.S.VOL.05'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){
    let l=0,w=0,h=0,d=0,r=0,t=0;for(;;m.tick()){l=m.r.int(4,8)*10;w=m.r.int(3,6)*10;h=m.r.int(4,8)*10;d=m.r.int(Math.ceil(h/20),h/10-1)*10;r=m.r.int(2,6);t=m.r.int(2,9);if(r*t*1000<l*w*d)break;}
    const full=l*w*h/1000,start=l*w*d/1000,out=r*t,need=full-start+out;
    return m.ask({ask:'How much water is now needed to fill the tank to the brim? Give your answer in litres.',answer:need,unit:'ℓ',context:[`A rectangular tank is ${l} cm long, ${w} cm wide and ${h} cm high. It holds water to a depth of ${d} cm. A tap then drains ${r} ℓ of water each minute for ${t} minutes.`],
     clue:'Find what the tank can hold and what is in it after draining.',start:`Find the capacity of the tank in litres: ${l} × ${w} × ${h} cm³.`,
     steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³ = ${num(full)} ℓ`],['Find the water at first.',`${l} × ${w} × ${d} = ${num(l*w*d)} cm³ = ${num(start)} ℓ`],['Find the water left after draining.',`${num(start)} − ${r} × ${t} = ${num(start-out)} ℓ`],['Find the water needed.',`${num(full)} − ${num(start-out)} = ${num(need)} ℓ`]],
     slips:[{value:full-start,slip:'the drained water was forgotten',say:'The tap took water out, so more is needed.'},{value:start-out,slip:'the water left was given',say:'That is the water in the tank. Take it from the capacity.'}]});
   }
   if(v===1){
    let l=0,w=0,d=0,rise=0;for(;;m.tick()){l=m.r.pick([20,25,40,50]);w=m.r.pick([20,30,40]);d=m.r.int(5,30);rise=m.r.int(5,30);if(l*w*rise%500===0)break;}
    const add=l*w*rise/1000,h=d+rise;
    return m.ask({ask:'What is the height of the tank?',answer:h,unit:'cm',context:[`A rectangular tank has a base ${l} cm long and ${w} cm wide. The water in it is ${d} cm deep. ${plain(add)} ℓ more water will fill the tank to the brim.`],
     clue:'The extra water fills a cuboid with the same base as the tank.',start:`Change ${plain(add)} ℓ to cm³. Then find the base area.`,
     steps:[['Change the extra water to cm³.',`${plain(add)} × 1000 = ${num(add*1000)} cm³`],['Find the base area.',`${l} × ${w} = ${num(l*w)} cm²`],['Find the height of the empty part.',`${num(add*1000)} ÷ ${num(l*w)} = ${rise} cm`],['Add the depth of the water.',`${d} + ${rise} = ${h} cm`]],
     slips:[{value:rise,slip:'only the empty part was found',say:'Add the depth of the water that is already there.'}]});
   }
   if(v===2){
    const s=m.r.pick([10,20,30]),cube=s**3/1000,V=cube+m.r.int(2,40),left=V-cube;
    return m.ask({ask:'How much water is left in the pail? Give your answer in litres.',answer:left,unit:'ℓ',context:[`A pail holds ${V} ℓ of water. Some of this water is used to fill an empty cube-shaped tank of edge ${s} cm to the brim.`],
     clue:'The water that leaves the pail is the volume of the cube.',start:`Find the volume of a cube of edge ${s} cm, then change it to litres.`,
     steps:[['Find the volume of the cube.',`${s} × ${s} × ${s} = ${num(s**3)} cm³`],['Change it to litres.',`${num(s**3)} ÷ 1000 = ${cube} ℓ`],['Take it from the water at first.',`${V} − ${cube} = ${left} ℓ`]],
     slips:[{value:cube,slip:'the water in the tank was given',say:'That is the water poured into the tank. Find what is left.'},{value:V-s*s/100,slip:'the area of one face was used',say:'Use the volume of the cube, which needs three edges.'}]});
   }
   let s=0,d=0,x=0;for(;;m.tick()){s=m.r.pick([10,20,30,40]);d=m.r.int(8,30);x=m.r.int(2,30)*100;if(s*s*d>x+200)break;}
   const all=s*s*d,first=all-x;
   return m.ask({ask:'How much water was in the tank at first? Give your answer in ml.',answer:first,unit:'ml',context:[`A tank with a square base of side ${s} cm had some water in it. After ${num(x)} ml of water was poured in, the water was ${d} cm deep.`],
    clue:'Find the water at the end, then undo the pouring.',start:`Find the volume of water ${d} cm deep on a ${s} cm square base.`,
    steps:[['Find the volume of water at the end.',`${s} × ${s} × ${d} = ${num(all)} cm³ = ${num(all)} ml`],['Take away the water poured in.',`${num(all)} − ${num(x)} = ${num(first)} ml`]],
    slips:[{value:all,slip:'the water at the end was given',say:'Some of that water was poured in later. Take it away.'},{value:all+x,slip:'the poured water was added again',say:'At first there was less water, so subtract.'}]});
  }},
 {id:'p6-fill-to-cuboid',family:'volume:F009',from:[3351,23973],title:'Add cubes to make a cuboid',objective:'Find how many cubes a cuboid needs and subtract the cubes already there.',skillIds:['P6.S.VOL.02','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const s=m.r.int(2,4),n=[m.r.int(3,7),m.r.int(2,5),m.r.int(2,5)],total=n[0]*n[1]*n[2],have=m.r.int(3,total-3),more=total-have,d=n.map(x=>x*s);
    return m.ask({ask:'How many more cubes are needed to fill the box completely?',answer:more,unit:'cubes',context:[`A glass box measures ${d[0]} cm by ${d[1]} cm by ${d[2]} cm inside. There are already ${have} cubes of edge ${s} cm in it.`],
     clue:'Find how many cubes a full box holds.',start:`Along the ${d[0]} cm edge, ${d[0]} ÷ ${s} cubes fit.`,
     steps:[['Count the cubes along each edge.',`${d[0]} ÷ ${s} = ${n[0]}, ${d[1]} ÷ ${s} = ${n[1]}, ${d[2]} ÷ ${s} = ${n[2]}`],['Find the number in a full box.',`${n[0]} × ${n[1]} × ${n[2]} = ${total}`],['Take away the cubes already there.',`${total} − ${have} = ${more}`]],
     slips:[{value:total,slip:'the cubes already there were not taken away',say:`${have} cubes are in the box already.`},{value:d[0]*d[1]*d[2]-have,slip:'the volume was used as the number of cubes',say:`Each cube is ${s} cm long, so more than 1 cm³ of space.`}]});
   }
   const rows=m.r.int(2,3),cols=m.r.int(3,4);let grid:number[][]=[],top=0;
   do{m.tick();grid=Array.from({length:rows},()=>Array.from({length:cols},()=>m.r.int(1,4)));top=Math.max(...grid.flat());}while(top<2||grid.flat().every(x=>x===top));
   const have=grid.flat().reduce((x,y)=>x+y,0),full=rows*cols*top,more=full-have;
   return m.ask({ask:'What is the least number of cubes to add so that the solid becomes a cuboid?',answer:more,unit:'cubes',context:['A solid is built with 1-cm cubes. The table is the top view. Each number shows how many cubes are stacked on that square. No cube may be moved.'],
    picture:table('Cubes in each stack (top view)',['',...Array.from({length:cols},(_,i)=>`Column ${i+1}`)],grid.map((r,i)=>[`Row ${i+1}`,...r])),
    clue:'The smallest cuboid is as tall as the tallest stack.',start:`The solid covers ${rows} rows and ${cols} columns. Find the tallest stack.`,
    steps:[['Find the height of the cuboid from the tallest stack.',`${top} cubes`],['Find the number of cubes in the cuboid.',`${cols} × ${rows} × ${top} = ${full}`],['Count the cubes in the solid.',`${grid.flat().join(' + ')} = ${have}`],['Subtract.',`${full} − ${have} = ${more}`]],
    slips:[{value:full,slip:'the whole cuboid was counted',say:'Some cubes are there already. Take them away.'},{value:have,slip:'the cubes in the solid were counted',say:'Find how many more are needed.'}]});
  }},
 {id:'p6-ruler-lengths',family:'measurement:F012',from:[16766,80842],title:'Measure lengths on a ruler',objective:'Find a length by subtracting the ruler reading at one end from the reading at the other.',skillIds:['P3.S.MEASURE.02','P2.S.MEASURE.01'],
  make:m=>{
   const v=m.variant(3),END=14;let a=0,la=0,b=0,lb=0,answer=0;
   for(;;m.tick()){
    a=m.r.int(2,10)/2;la=m.r.int(5,18)/2;b=m.r.int(2,14)/2;lb=m.r.int(5,18)/2;
    answer=v===0?la:v===1?la+lb:Math.abs(la-lb);
    const shown=v===0?[a,a+la]:[a,a+la,b,b+lb];
    if(shown.some(x=>x>END)||!answer||shown.includes(answer)||(answer>=10&&answer%1===0))continue;
    break;
   }
   const items:FigureItem[]=[{k:'poly',p:rect(-0.5,-2,END+1,2)}];
   for(let i=0;i<=END*2;i++)items.push({k:'line',p:[[i/2,0],[i/2,i%2?-0.35:-0.7]],thin:true});
   for(let i=0;i<=END;i++)items.push({k:'text',at:[i,-1.35],t:String(i)});
   const pencil=(from:number,len:number,y:number,name:string):FigureItem[]=>[{k:'poly',p:[[from,y],[from+len-0.6,y],[from+len,y+0.45],[from+len-0.6,y+0.9],[from,y+0.9]],fill:'b'},{k:'line',p:[[from,0],[from,y]],dash:true,thin:true},{k:'line',p:[[from+len,0],[from+len,y+0.45]],dash:true,thin:true},...(name?[{k:'text' as const,at:[from+len/2,y+1.55] as Pt,t:name}]:[])];
   items.push(...(v?pencil(b,lb,3,'Q'):[]),...pencil(a,la,0.6,v?'P':''));
   const where=(x:number,len:number)=>`from the ${plain(x)} cm mark to the ${plain(x+len)} cm mark`;
   const picture=figure(v?`A ruler from 0 to ${END} cm. Pencil P lies ${where(a,la)}. Pencil Q lies ${where(b,lb)}.`:`A ruler from 0 to ${END} cm. A pencil lies ${where(a,la)}.`,items);
   const P:[string,string]=[v?'Find the length of pencil P.':'Subtract the reading at the left end from the reading at the right end.',`${plain(a+la)} − ${plain(a)} = ${plain(la)} cm`],Q:[string,string]=['Find the length of pencil Q.',`${plain(b+lb)} − ${plain(b)} = ${plain(lb)} cm`];
   return m.ask({ask:v===0?'How long is the pencil?':v===1?'What is the total length of the two pencils?':'How much longer is the longer pencil than the shorter one?',answer,unit:'cm',context:[v?'Two pencils are placed above a ruler marked in centimetres.':'A pencil is placed above a ruler marked in centimetres.'],picture,
    clue:'A pencil does not have to start at 0. Look at both ends.',start:v?`Read where pencil P starts and where it ends.`:`Read the mark at each end of the pencil.`,
    steps:v===0?[['Read both ends of the pencil.',`${plain(a)} cm and ${plain(a+la)} cm`],P]:[P,Q,v===1?['Add the two lengths.',`${plain(la)} + ${plain(lb)} = ${plain(answer)} cm`]:['Subtract the shorter length from the longer one.',`${plain(Math.max(la,lb))} − ${plain(Math.min(la,lb))} = ${plain(answer)} cm`]],
    slips:v===0?[{value:a+la,slip:'the right end was read as the length',say:'The pencil does not start at 0. Subtract the starting mark.'}]:[{value:v===1?a+la+b+lb:Math.abs(a+la-b-lb),slip:'only the right-hand readings were used',say:'Find each length first by subtracting its starting mark.'}]});
  }},
 {id:'p6-mass-of-items',family:'measurement:F013',from:[19569,38508],title:'Mass of a container and equal items',objective:'Link the total mass to the container and the items inside, in matching units.',skillIds:['P6.S.ALG.01','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(3,12),each=m.r.int(3,18)*25,extra=m.r.int(4,30)*25,thing=m.r.pick(['cans','jars','books','tins']),one=thing.slice(0,-1),box=m.r.pick(['box','basket','crate']);
   if(v===0){
    const g=n*each+extra,kg=g/1000;
    return m.ask({ask:'What is the total mass? Give your answer in kilograms.',answer:kg,unit:'kg',context:[`An empty ${box} has a mass of ${extra} g. ${n} identical ${thing}, each of mass ${each} g, are put into it.`],
     clue:'Find the mass of all the items, add the container, then change the unit.',start:`Find the mass of ${n} ${thing}.`,
     steps:[[`Find the mass of the ${thing}.`,`${n} × ${each} = ${num(n*each)} g`],[`Add the mass of the ${box}.`,`${num(n*each)} + ${extra} = ${num(g)} g`],['Change grams to kilograms.',`${num(g)} ÷ 1000 = ${plain(kg)} kg`]],
     slips:[{value:n*each/1000,slip:`the ${box} was left out`,say:`Add the mass of the empty ${box}.`},{value:g,slip:'the answer was left in grams',say:'The question asks for kilograms. Divide by 1000.'}]});
   }
   if(v===1){
    const bottle=m.r.int(8,40)*25,g=extra+bottle+n*each,kg=g/1000;
    return m.ask({ask:`What is the mass of one ${one}?`,answer:each,unit:'g',context:[`A ${box} of mass ${extra} g holds a bottle of mass ${bottle} g and ${n} identical ${thing}. The total mass is ${plain(kg)} kg.`],
     clue:'Take away everything that is not one of the identical items.',start:`Change ${plain(kg)} kg to grams first.`,
     steps:[['Change the total to grams.',`${plain(kg)} × 1000 = ${num(g)} g`],[`Take away the ${box} and the bottle.`,`${num(g)} − ${extra} − ${bottle} = ${num(n*each)} g`],[`Share this among the ${n} ${thing}.`,`${num(n*each)} ÷ ${n} = ${each} g`]],
     slips:[{value:(g-extra)/n,slip:'the bottle was not taken away',say:'Take away the bottle too before you divide.'},{value:(g-bottle)/n,slip:`the ${box} was not taken away`,say:`Take away the ${box} too before you divide.`}]});
   }
   const g=extra+n*each,kg=g/1000;
   return m.ask({ask:`What is the mass of the empty ${box}?`,answer:extra,unit:'g',context:[`A ${box} with ${n} identical ${thing} inside has a mass of ${plain(kg)} kg. Each ${one} has a mass of ${each} g.`],
    clue:'The total is made of the items and the container.',start:`Find the mass of the ${n} ${thing}. Then change ${plain(kg)} kg to grams.`,
    steps:[[`Find the mass of the ${thing}.`,`${n} × ${each} = ${num(n*each)} g`],['Change the total to grams.',`${plain(kg)} × 1000 = ${num(g)} g`],[`Take away the ${thing}.`,`${num(g)} − ${num(n*each)} = ${extra} g`]],
    slips:[{value:n*each,slip:`the mass of the ${thing} was given`,say:`That is the mass of the ${thing}. Take it from the total.`},{value:g-each,slip:'only one item was taken away',say:`There are ${n} ${thing}, so take away all of them.`}]});
  }},
];
function k(level:number,step:number,small:number){const n=(level%step)/small;return `${n} small ${n===1?'space':'spaces'}`;}
export default define(6,PATTERNS);
