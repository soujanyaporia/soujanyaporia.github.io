import {f,draw,box,hand,type OwnLessons} from './types';
import type {FigureItem,Pt} from '../../primary/library/figure';
import type {PlayRound,Tool} from '../model';

type Grid={mode:'grid';w:number;h:number;on:number[];fixed?:number[]};
type Sort={mode:'sort';bins:string[];cards:string[];at:(number|null)[]};
/** A sorting round: every card starts in the tray. */
const sort=(ask:string,bins:string[],cards:[string,number][],yes:string,hint:string):PlayRound=>{
 const t:Sort={mode:'sort',bins,cards:cards.map(c=>c[0]),at:cards.map(()=>null)};
 return {ask,tool:hand(t),done:hand({...t,at:cards.map(c=>c[1])}),yes,hint};
};
const slide=(min:number,max:number,step:number,value:number,unit:string,ticks:number)=>hand({mode:'slide',min,max,step,value,unit,ticks});
const clock=(minutes:number)=>hand({mode:'clock',minutes,step:5});
const grid=(w:number,h:number,on:number[]=[],fixed?:number[])=>hand({mode:'grid',w,h,on,...(fixed?{fixed}:{})} as Grid&{mode:'grid'});
const cells=(t:Tool):number[]|null=>t.kind==='hands'&&t.mode==='grid'?t.on:null;
/** Length of the outside edge of the shaded squares, counted in square sides. */
const edge=(on:number[],w:number)=>{const s=new Set(on);return on.reduce((n,i)=>n+[i%w>0?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w].filter(k=>!s.has(k)).length,0);};
/** Are the shaded squares one piece, joined side to side? */
const joined=(on:number[],w:number)=>{const s=new Set(on),seen=new Set(on.slice(0,1)),todo=on.slice(0,1);while(todo.length){const i=todo.pop()!;for(const k of [i%w>0?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w])if(s.has(k)&&!seen.has(k)){seen.add(k);todo.push(k);}}return seen.size===on.length;};
const sameCells=(a:number[],b:number[])=>a.length===b.length&&b.every(i=>a.includes(i));
/** A filled block of squares, `rows` high and `cols` wide, from the top-left square (r, c) of a grid `w` wide. */
const block=(w:number,r:number,c:number,rows:number,cols:number)=>Array.from({length:rows*cols},(_,i)=>(r+Math.floor(i/cols))*w+c+i%cols);
/** Is the shading one solid rectangle with this area? */
const isRect=(on:number[],w:number,area:number)=>{if(on.length!==area)return false;const x=on.map(i=>i%w),y=on.map(i=>Math.floor(i/w));return (Math.max(...x)-Math.min(...x)+1)*(Math.max(...y)-Math.min(...y)+1)===area;};
const opening=(a:number):Tool=>({kind:'geometry',mode:'angle',a,b:0,editable:true,showProtractor:false});
const bars=(labels:string[],values:number[],scale:number,caption:string):Tool=>({kind:'diagram',picture:{type:'bars',labels,values,scale},caption});

/** A strip of parts with the total written above. Widths follow the values, but a small part stays wide enough to read. */
const strip=(total:string,parts:[number,string][]):Tool=>{
 const sum=parts.reduce((n,p)=>n+p[0],0),widths=parts.map(p=>Math.max(7,30*p[0]/sum));
 let x=0;
 return draw(`A strip in parts: ${parts.map(p=>p[1]).join(', ')}.`,[...parts.flatMap(([,t],i):FigureItem[]=>{const w=widths[i],at=x;x+=w;return [{k:'poly',p:box(at,0,w,6),fill:i%2?'b':'c'},{k:'text',at:[at+w/2,3],t}];}),{k:'text',at:[widths.reduce((a,b)=>a+b,0)/2,8.5],t:total,big:true}]);
};
/** Squares of side 1, given as [column, row] counted from the bottom left. */
const tiles=(list:Pt[],fill:'a'|'b'|'c'='c'):FigureItem[]=>list.map(([x,y]):FigureItem=>({k:'poly',p:box(x,y,1,1),fill}));
const rows=(counts:number[]):Pt[]=>counts.flatMap((n,r)=>Array.from({length:n},(_,c):Pt=>[c,counts.length-1-r]));
/** A time line. Points are [minutes, label]; jumps say what is written above each gap. */
const times=(label:string,points:[number,string][],jumps:string[]=[]):Tool=>{
 const a=points[0][0],span=points[points.length-1][0]-a,x=(m:number)=>(m-a)*40/span;
 return draw(label,[{k:'line',p:[[0,0],[40,0]]},...points.flatMap(([m,t],i):FigureItem[]=>[{k:'dot',at:[x(m),0]},{k:'text',at:[x(m),i&&x(m)-x(points[i-1][0])<8?-6:-3],t}]),...jumps.map((t,i):FigureItem=>({k:'text',at:[(x(points[i][0])+x(points[i+1][0]))/2,3],t}))]);
};
/** An L shape: a W by H rectangle with a w by h corner cut from the top right. `t` writes the six sides, starting at the bottom and going anticlockwise. */
const ell=(W:number,H:number,w:number,h:number,t:string[],label:string):Tool=>{
 const p:Pt[]=[[0,0],[W,0],[W,H-h],[W-w,H-h],[W-w,H],[0,H]];
 return draw(label,[{k:'poly',p,fill:'a'},...p.flatMap((a,i):FigureItem[]=>t[i]?[{k:'side',a,b:p[(i+1)%6],t:t[i],flip:true}]:[])]);
};
/** An angle at the origin with arms of length `len`, opened `deg` degrees, the first arm pointing to `turn` degrees. */
const wedge=(deg:number,len:number,x=0,turn=0,square=false):FigureItem[]=>{
 const end=(d:number):Pt=>[x+len*Math.cos(d*Math.PI/180),len*Math.sin(d*Math.PI/180)],o:Pt=[x,0],a=end(turn),b=end(turn+deg);
 return [{k:'line',p:[a,o,b]},{k:'angle',at:o,a,b,...(square?{right:true}:{})}];
};
const seg=(a:Pt,b:Pt,dash=false):FigureItem=>({k:'line',p:[a,b],...(dash?{dash}:{})});
const par=(a:Pt,b:Pt):FigureItem=>({k:'parallel',a,b});
const corner=(at:Pt,a:Pt,b:Pt):FigureItem=>({k:'angle',at,a,b,right:true});

const lessons:OwnLessons={
 'p3s-measure-01':{
  outcome:'choose km or ml for the job, and change litres and ml, or km and m',
  warm:{link:'Kilo means a thousand. Make sure 1000 feels easy first.',ask:'How many hundreds make 1000?',answer:'10',clue:'Count in hundreds until you reach 1000.',then:'100, 200, and so on up to 1000. That is 10 hundreds.'},
  play:[
   sort('Which unit would you use? Sort the cards.',['kilometres (km)','millilitres (ml)'],[['a train ride across town',0],['a spoon of medicine',1],['a drive to another city',0],['drops for sore eyes',1]],'Kilometres are for long distances. Millilitres are for small amounts of liquid.','Ask first: is it a distance to travel, or an amount of liquid?'),
   {ask:'1 litre is 1000 ml. Slide the marker to show 2 litres in ml.',tool:slide(0,3000,100,0,'ml',3),done:slide(0,3000,100,2000,'ml',3),yes:'Each litre is another 1000 ml, so 2 litres are 2000 ml.',hint:'The first big mark is 1 litre. Where is the second litre?'},
   {ask:'A bus goes 2 km and then 400 m more. Slide to show the whole trip in metres.',tool:slide(0,3000,100,0,'m',3),done:slide(0,3000,100,2400,'m',3),yes:'2 km are 2000 m. Add 400 m to get 2400 m.',hint:'Go to 2 km first. Then count on the extra metres in hundreds.'}],
  predict:{ask:'A jug holds 1400 ml. Is that more or less than 1 litre?',right:'More than 1 litre',wrong:'Less than 1 litre',why:'1 litre is 1000 ml, and 1400 ml is 400 ml past it. A small unit can make a big number.',look:'Remember that 1 km is 1000 m and 1 litre is 1000 ml. Take out the thousands first.',goal:'use kilometres and millilitres'},
  together:{problem:'Change 2300 ml into litres and ml. Then change 1700 m into km and m.',tool:strip('2300 ml',[[2300,'? litres and ? ml']]),steps:[
   {text:'1 litre is 1000 ml, so take out 1000 ml at a time. Each time is 1 litre.',math:'1 ℓ = 1000 ml'},
   {text:'Look for the whole thousands in 2300.',ask:{prompt:'How many whole litres are there?',answer:'2',unit:'litres',hint:'Count the thousands.',wrong:{'23':'That counts hundreds. One litre is ten hundreds.'}}},
   {text:'2 litres use 2000 ml. Some is still left over.',tool:strip('2300 ml',[[2000,'2 litres'],[300,'? ml']]),ask:{prompt:'How many ml are left over?',answer:'300',unit:'ml',hint:'Take 2000 away from 2300.',wrong:{'3':'The 3 is in the hundreds place, so it is worth more than 3 ml.','1300':'That takes away only 1 litre. There is another whole litre inside.'}}},
   {text:'So 2300 ml is 2 litres 300 ml.',math:'2300 ml = 2 ℓ 300 ml'},
   {text:'Metres work the same way, because 1 km is 1000 m.',tool:strip('1700 m',[[1700,'? km and ? m']]),ask:{prompt:'Which is the same as 1700 m?',answer:'1 km 700 m',choices:['1 km 700 m','17 km','1 km 70 m'],hint:'Take out 1000 m for the 1 km. Count what is left.',wrong:{'17 km':'That counts hundreds as kilometres. 1 km is ten hundreds.','1 km 70 m':'The 7 is in the hundreds place, so 700 m are left.'}}}]},
  trap:{story:'Mei changes 3200 ml into litres and ml. She writes 32 litres. What went wrong?',right:'She counted hundreds as litres, but 1 litre is 1000 ml',wrong:[['She should write 3200 litres','That would be thousands of big bottles. ml are much smaller than litres.'],['ml cannot be changed into litres','They can. Both measure liquid, and 1000 ml make 1 litre.']],clue:'How many ml make 1 litre? How many of those fit into 3200?',fix:'There are 3 thousands in 3200, so it is 3 litres 200 ml.'},
  explain:{ask:'Explain to a friend how to change 2400 m into km and m.',say:['1 km is 1000 m.','2400 m has 2 thousands, so that is 2 km.','400 m are left, so it is 2 km 400 m.'],tool:strip('2400 m',[[1000,'1 km'],[1000,'1 km'],[400,'400 m']])}},

 'p3s-measure-02':{
  outcome:'write a measurement with two units, such as 3 m 8 cm, using one unit, and back again',
  warm:{link:'You will use the link between metres and centimetres.',ask:'How many centimetres make 1 metre?',answer:'100',clue:'Think of a metre ruler. It is marked in centimetres all the way along.',then:'1 m is 100 cm.'},
  play:[
   {ask:'A shelf is 1 m 40 cm long. Slide to show its length in cm.',tool:slide(0,300,5,0,'cm',3),done:slide(0,300,5,140,'cm',3),yes:'The 1 m is 100 cm. The 40 cm comes on top, so the shelf is 140 cm.',hint:'Go to 1 metre first. Then move on 40 more.'},
   sort('Which cards are the same length? Sort them.',['105 cm','150 cm'],[['1 m 5 cm',0],['1 m 50 cm',1],['5 cm more than 1 m',0],['50 cm more than 1 m',1]],'1 m 5 cm is 105 cm, but 1 m 50 cm is 150 cm. 5 cm and 50 cm are not the same.','Change the 1 m into 100 cm. Then add only the centimetres on the card.'),
   {ask:'A bag of rice has a mass of 2 kg 50 g. Build that many grams.',tool:hand({mode:'blocks',places:[1000,100,10,1],counts:[0,0,0,0]}),done:hand({mode:'blocks',places:[1000,100,10,1],counts:[2,0,5,0]}),yes:'2 kg are 2 thousands of grams, and 50 g are 5 tens. The hundreds stay empty: 2050 g.',hint:'Each kilogram is 1000 g. Then ask how many tens are in 50.'}],
  predict:{ask:'Which is the same as 1 m 7 cm?',right:'107 cm',wrong:'17 cm',why:'The 1 m is worth 100 cm, so we add 100 and 7. 17 cm is shorter than even 1 m.',look:'Change the big unit into small ones first. Then add the small ones that are left.',goal:'use two units together'},
  guide:{title:'Big units first, then add',setup:'A ribbon is 3 m 8 cm long. How many centimetres is that?',frames:[
   f('The ribbon has 3 whole metres and 8 centimetres more. We want to say all of it in centimetres.',strip('? cm',[[100,'1 m'],[100,'1 m'],[100,'1 m'],[8,'8 cm']])),
   f('Each metre is 100 centimetres. So 3 metres are 300 centimetres.',strip('300 cm',[[100,'100 cm'],[100,'100 cm'],[100,'100 cm']]),'3 m = 300 cm'),
   f('Now add the 8 centimetres. The ribbon is 308 centimetres. The 0 shows that there are no tens. It is not 38.',strip('308 cm',[[300,'300 cm'],[8,'8 cm']]),'300 cm + 8 cm = 308 cm'),
   f('Now go back with 425 centimetres. Take out the whole hundreds. That is 4 metres, with 25 centimetres left.',strip('425 cm',[[400,'4 m'],[25,'25 cm']]),'425 cm = 4 m 25 cm')]},
  together:{problem:'A box has a mass of 4 kg 35 g. How many grams is that? Then turn 2600 g back into kg and g.',tool:strip('? g',[[4000,'4 kg'],[600,'35 g']]),steps:[
   {text:'Change the big unit first, because kg and g cannot be added as they are. 1 kg is 1000 g.',math:'1 kg = 1000 g'},
   {text:'There are 4 whole kilograms.',ask:{prompt:'How many grams are in 4 kg?',answer:'4000',unit:'g',hint:'Take 1000 g four times.',wrong:{'400':'That uses 100 for each kilogram. A kilogram is 1000 g.'}}},
   {text:'4 kg are 4000 g. The box has 35 g more.',ask:{prompt:'What is the whole mass in grams?',answer:'4035',unit:'g',hint:'Add the 35 g to the grams from the kilograms.',wrong:{'435':'The hundreds place has gone. 4 kg is four thousand grams.','4350':'That counts 35 g as 350 g.'}}},
   {text:'The box is 4035 g. There are no hundreds, so a 0 holds that place.',math:'4000 g + 35 g = 4035 g'},
   {text:'Now go back the other way. A second box is 2600 g. Take out the whole thousands as kilograms.',tool:strip('2600 g',[[2600,'? kg and ? g']]),ask:{prompt:'Which is the same as 2600 g?',answer:'2 kg 600 g',choices:['2 kg 600 g','26 kg','2 kg 60 g'],hint:'How many thousands are there? What is left?',wrong:{'26 kg':'That counts hundreds as kilograms. 1 kg is ten hundreds.','2 kg 60 g':'The 6 is in the hundreds place, so 600 g are left.'}}}]},
  trap:{story:'Ravi says a path of 2 km 40 m is 240 m long. What went wrong?',right:'He pushed the digits together instead of changing 2 km into 2000 m',wrong:[['He should take 40 away from 2000','The 40 m is extra path, so it is added on.'],['1 km is 100 m, so he should get 140 m','1 km is 1000 m. It is 1 m that is 100 cm.']],clue:'How long is just the 2 km part, in metres? Is his answer longer than that?',fix:'2 km are 2000 m. Add 40 m: the path is 2040 m.'},
  explain:{ask:'Explain to a friend why 3 m 8 cm is 308 cm and not 38 cm.',say:['3 m are 300 cm.','Add the 8 cm to get 308 cm.','38 cm is shorter than 1 m, so it cannot be right.'],tool:strip('308 cm',[[300,'3 m'],[8,'8 cm']])}},

 'p3s-measure-03':{
  outcome:'change between km and m, m and cm, kg and g, and litres and ml',
  warm:{link:'Changing units uses thousands. Count in them first.',ask:'What is 1000 + 1000 + 1000?',answer:'3000',clue:'Think of 1 thousand and 1 thousand and 1 thousand.',then:'3 thousands make 3000.'},
  play:[
   {ask:'1 km is 1000 m. Slide to show 4 km in metres.',tool:slide(0,5000,500,0,'m',5),done:slide(0,5000,500,4000,'m',5),yes:'4 km are 4000 m. The same distance has a bigger number when the unit is smaller.',hint:'Each big step is 1 km. Count the steps as you slide.'},
   {ask:'Put these lengths in order, shortest first.',tool:hand({mode:'order',cards:['2 m','90 cm','150 cm','1 m'],ends:['shortest','longest']}),done:hand({mode:'order',cards:['90 cm','1 m','150 cm','2 m'],ends:['shortest','longest']}),yes:'Think of all of them in cm: 90, 100, 150, 200. The number alone does not tell you, the unit matters too.',hint:'Change every card into centimetres before you compare.'},
   {ask:'A parcel is 4600 g. How many of those grams make whole kilograms? Slide to that number.',tool:slide(0,5000,100,0,'g',5),done:slide(0,5000,100,4000,'g',5),yes:'4 whole kilograms use 4000 g. That leaves 600 g, so 4600 g is 4 kg 600 g.',hint:'Each whole kilogram is one big step. Do not go past the parcel.'}],
  predict:{ask:'You change 5 kg into grams. Does the number get bigger or smaller?',right:'Bigger, as grams are small',wrong:'Smaller, as grams are small',why:'Each kilogram is made of 1000 grams. It takes many small units to make the same mass.',look:'Ask how many small units make one big one: 100 cm in 1 m, but 1000 m in 1 km, g in 1 kg and ml in 1 litre.',goal:'change from one unit to another'},
  guide:{title:'How many small ones in one big one?',setup:'How do we change 3 m, 3 kg and 3200 ml into other units?',frames:[
   f('Metres to centimetres: 1 metre holds 100 centimetres. So 3 metres hold 100, 3 times.',strip('300 cm',[[100,'1 m'],[100,'1 m'],[100,'1 m']]),'3 m = 300 cm'),
   f('Kilograms to grams is different. 1 kilogram holds 1000 grams. So 3 kilograms are 3000 grams.',strip('3000 g',[[1000,'1 kg'],[1000,'1 kg'],[1000,'1 kg']]),'3 kg = 3000 g'),
   f('Kilometres and litres also go in thousands. 1 kilometre is 1000 metres. 1 litre is 1000 millilitres. Only metres and centimetres here use 100.',draw('How many small units make one big unit.',[...['1 m = 100 cm','1 km = 1000 m','1 kg = 1000 g','1 ℓ = 1000 ml'].flatMap((t,i):FigureItem[]=>[{k:'poly',p:box(0,-i*3.4,18,2.8),fill:i?'c':'b'},{k:'text',at:[9,-i*3.4+1.4],t}])])),
   f('To go back to the big unit, take out whole groups. 3200 millilitres have 3 groups of 1000, so that is 3 litres 200 millilitres.',strip('3200 ml',[[1000,'1 ℓ'],[1000,'1 ℓ'],[1000,'1 ℓ'],[200,'200 ml']]),'3200 ml = 3 ℓ 200 ml')]},
  together:{problem:'A jog is 6 km 40 m long. A rope is 250 cm long. Change both.',tool:strip('? m',[[6000,'6 km'],[900,'40 m']]),steps:[
   {text:'Start with the jog. 1 km is 1000 m, so 6 km are 6000 m.',math:'6 km = 6000 m'},
   {text:'There are 40 m more.',ask:{prompt:'How many metres is the whole jog?',answer:'6040',unit:'m',hint:'Add the extra metres to the metres from the kilometres.',wrong:{'640':'6 km is six thousand metres, not six hundred.','6400':'That counts 40 m as 400 m.'}}},
   {text:'Now the rope. It is in cm, and 100 cm make 1 m.',tool:strip('250 cm',[[250,'? m and ? cm']]),ask:{prompt:'How many whole metres are in 250 cm?',answer:'2',unit:'m',hint:'Count the hundreds.',wrong:{'25':'That counts tens. 1 m is ten tens.'}}},
   {text:'2 m use 200 cm, and 50 cm are left. So the rope is 2 m 50 cm.',math:'250 cm = 2 m 50 cm'}]},
  trap:{story:'Siti changes 5 km into metres. She writes 500 m. What went wrong?',right:'She used 100, but 1 km is 1000 m',wrong:[['She should divide 5 by 100','Metres are smaller than kilometres, so we need more of them, not fewer.'],['She should write 5 m','5 m is a few steps. 5 km is a long walk.']],clue:'How many metres make just 1 km?',fix:'1 km is 1000 m, so 5 km are 5000 m.'},
  explain:{ask:'Tell a friend how to change 3 kg 200 g into grams.',say:['1 kg is 1000 g, so 3 kg are 3000 g.','Then add the 200 g.','That makes 3200 g.'],tool:strip('3200 g',[[3000,'3 kg'],[200,'200 g']])}},

 'p3s-time-01':{
  outcome:'change minutes and seconds into seconds, and back again',
  warm:{link:'You will add sixties in this lesson.',ask:'What is 60 + 60 + 60?',answer:'180',clue:'Think of 6 tens, three times.',then:'18 tens make 180.'},
  play:[
   {ask:'1 minute is 60 seconds. Slide to show 2 minutes.',tool:slide(0,180,5,0,'seconds',3),done:slide(0,180,5,120,'seconds',3),yes:'Each minute is another 60 seconds, so 2 minutes are 120 seconds.',hint:'The first big mark is 1 minute. Go to the next one.'},
   sort('Which times are longer than 1 minute? Sort them.',['less than 1 minute','more than 1 minute'],[['45 seconds',0],['90 seconds',1],['59 seconds',0],['65 seconds',1],['1 min 2 s',1]],'The turning point is 60 seconds. 59 seconds is not yet a minute, and 65 seconds is past it.','Compare each card with 60 seconds, not with 100.'),
   {ask:'A song lasts 1 minute 35 seconds. Slide to show it in seconds.',tool:slide(0,180,5,0,'seconds',3),done:slide(0,180,5,95,'seconds',3),yes:'60 seconds and 35 more make 95 seconds.',hint:'Go to 1 minute first. Then count on in fives.'}],
  predict:{ask:'How many seconds are in 1 minute?',right:'60',wrong:'100',why:'Time goes in sixties, not hundreds. The second hand takes 60 small steps to go once round a clock.',look:'Change the minutes into seconds first, 60 for each minute. Then add the other seconds.',goal:'use seconds'},
  guide:{title:'Sixty for each minute',setup:'A kettle takes 3 min 20 s to boil. How many seconds is that?',frames:[
   f('The time has 3 whole minutes and 20 seconds more.',strip('? s',[[60,'1 min'],[60,'1 min'],[60,'1 min'],[20,'20 s']])),
   f('Each minute is 60 seconds, not 100. So 3 minutes are 180 seconds.',strip('180 s',[[60,'60 s'],[60,'60 s'],[60,'60 s']]),'60 + 60 + 60 = 180'),
   f('Now add the extra 20 seconds. The kettle takes 200 seconds.',strip('200 s',[[180,'180 s'],[20,'20 s']]),'180 s + 20 s = 200 s'),
   f('Now go back with 130 seconds. Take out 60 twice. That is 2 minutes, with 10 seconds left.',strip('130 s',[[60,'1 min'],[60,'1 min'],[10,'10 s']]),'130 s = 2 min 10 s')]},
  together:{problem:'Ben runs for 4 min 8 s. How many seconds is that?',tool:strip('? s',[[60,'1 min'],[60,'1 min'],[60,'1 min'],[60,'1 min'],[8,'8 s']]),steps:[
   {text:'Change the minutes first, because we can only add seconds to seconds. Each minute is 60 s.',math:'1 min = 60 s'},
   {text:'There are 4 minutes.',ask:{prompt:'How many seconds are in 4 minutes?',answer:'240',unit:'seconds',hint:'Add 60 four times.',wrong:{'400':'That uses 100 seconds for a minute. A minute is 60 seconds.','64':'That adds 4 and 60. We need 60 four times.'}}},
   {text:'The minutes give 240 s. Ben also ran 8 s more.',ask:{prompt:'How many seconds did Ben run altogether?',answer:'248',unit:'seconds',hint:'Add the extra seconds.',wrong:{'320':'That counts 8 s as 80 s.','48':'The 4 minutes are not 40 seconds.'}}},
   {text:'Ben ran for 248 seconds.',math:'240 s + 8 s = 248 s'}]},
  trap:{story:'Priya says 2 min 15 s is 215 seconds. What went wrong?',right:'She gave each minute 100 seconds instead of 60',wrong:[['She forgot to add the 15 seconds','Her answer ends in 15, so she did add them. Check the minutes.'],['She should add 2 and 15','That treats 2 minutes like 2 seconds.']],clue:'How many seconds are 2 minutes?',fix:'2 minutes are 120 seconds. Add 15: it is 135 seconds.'},
  explain:{ask:'Explain to a friend how to change 3 min 20 s into seconds.',say:['Each minute is 60 seconds.','3 minutes are 180 seconds.','Add 20 seconds to get 200 seconds.'],tool:strip('200 s',[[60,'1 min'],[60,'1 min'],[60,'1 min'],[20,'20 s']])}},

 'p3s-time-02':{
  outcome:'find when something starts, when it ends, or how long it lasts',
  warm:{link:'You will jump to the next whole hour. Practise finding what is left to 60.',ask:'What is 60 − 45?',answer:'15',clue:'Count on from 45 until you reach 60.',then:'45 and 15 make 60.'},
  play:[
   {ask:'A show starts at 2:40 and lasts 35 minutes. Turn the hands to the finish time.',tool:clock(160),done:clock(195),yes:'20 minutes reach 3:00, and 15 more reach 3:15.',hint:'Go to 3 o’clock first. How many of the 35 minutes are left?'},
   {ask:'A cake baked for 45 minutes and came out at 11:10. When did it go in?',tool:clock(670),done:clock(625),yes:'Go back from the finish: 10 minutes to 11:00, then 35 more to 10:25.',hint:'The cake went in earlier, so turn the hands backwards.'},
   {ask:'A bus leaves at 4:35 and arrives at 5:20. Slide to show how many minutes it took.',tool:slide(0,90,5,0,'minutes',6),done:slide(0,90,5,45,'minutes',6),yes:'25 minutes take you to 5:00, then 20 more to 5:20. That is 45 minutes.',hint:'Count from 4:35 to 5:00 first. Then add the minutes after 5:00.'}],
  predict:{ask:'From 1:50 to 2:10, how long is it?',right:'20 minutes',wrong:'60 minutes',why:'10 minutes reach 2:00 and 10 more reach 2:10. An hour has 60 minutes, not 100, so jump to the whole hour and count.',look:'Draw a time line. Jump to a whole hour first, then count the rest. Go backwards to find a start.',goal:'find start times, end times and how long'},
  guide:{title:'Jump to the whole hour',setup:'Football starts at 3:50 and ends at 5:15. How long does it last?',frames:[
   f('Mark the start and the end on a time line. We count the time in between.',times('A time line from 3:50 to 5:15.',[[0,'3:50'],[85,'5:15']],['?'])),
   f('First jump to the next whole hour. From 3:50 to 4:00 is 10 minutes.',times('10 minutes from 3:50 to 4:00.',[[0,'3:50'],[10,'4:00'],[85,'5:15']],['10 min','?'])),
   f('Then jump 1 hour to 5:00, and 15 minutes to 5:15.',times('Jumps of 10 minutes, 1 hour and 15 minutes.',[[0,'3:50'],[10,'4:00'],[70,'5:00'],[85,'5:15']],['10 min','1 h','15 min'])),
   f('Add the jumps. 10 and 60 and 15 make 85. Football lasts 85 minutes, or 1 hour 25 minutes.',times('The jumps add to 85 minutes.',[[0,'3:50'],[10,'4:00'],[70,'5:00'],[85,'5:15']],['10','60','15']),'10 + 60 + 15 = 85'),
   f('To find a start, walk the line backwards. From 5:15, go back 85 minutes and you land on 3:50.',times('Going back 85 minutes from 5:15 reaches 3:50.',[[0,'3:50'],[85,'5:15']],['back 85 min']))]},
  together:{problem:'A class visit starts at 10:25 and ends at 12:10. How many minutes is it? Then find when lunch ends.',tool:times('A time line from 10:25 to 12:10.',[[0,'10:25'],[105,'12:10']],['?']),steps:[
   {text:'Jump to the next whole hour first, so the other jumps are easy. From 10:25 to 11:00 is 35 minutes.',tool:times('35 minutes from 10:25 to 11:00.',[[0,'10:25'],[35,'11:00'],[105,'12:10']],['35 min','?'])},
   {text:'Next jump from 11:00 to 12:00.',ask:{prompt:'How many minutes is that jump?',answer:'60',unit:'minutes',hint:'It is one whole hour.',wrong:{'100':'An hour is 60 minutes, not 100.','1':'That is 1 hour. Give it in minutes.'}}},
   {text:'There are 10 more minutes, from 12:00 to 12:10.',tool:times('Jumps of 35, 60 and 10 minutes.',[[0,'10:25'],[35,'11:00'],[95,'12:00'],[105,'12:10']],['35','60','10']),ask:{prompt:'How many minutes is the whole visit?',answer:'105',unit:'minutes',hint:'Add all three jumps.',wrong:{'185':'Clock times cannot be taken away like other numbers. Add your jumps.','45':'The 1 hour jump is missing.'}}},
   {text:'The visit is 105 minutes. That is 1 hour 45 minutes.',math:'35 + 60 + 10 = 105'},
   {text:'Lunch starts at 12:10 and lasts 55 minutes. Jump 50 minutes to 1:00 first.',tool:times('A jump of 50 minutes from 12:10 to 1:00.',[[0,'12:10'],[50,'1:00'],[75,'?']],['50 min','? min']),ask:{prompt:'When does lunch end?',answer:'1:05',choices:['1:05','12:65','12:55'],hint:'How many of the 55 minutes are left after 1:00?',wrong:{'12:65':'There is no 65 minutes on a clock. After 60 minutes a new hour starts.','12:55':'That is only 45 minutes after 12:10. 55 is how long lunch lasts, not the finish.'}}}]},
  trap:{story:'Ravi says 1:50 to 2:20 is 70 minutes, as 220 take away 150 is 70. What went wrong?',right:'An hour has 60 minutes, but he took the times away as if it had 100',wrong:[['He should have added the two times','Adding two clock times does not give the time between them.'],['The answer is 1 hour 70 minutes','1:50 to 2:20 is less than one hour. Jump to 2:00 and see.']],clue:'Jump from 1:50 to 2:00, then on to 2:20.',fix:'10 minutes to 2:00 and 20 more minutes make 30 minutes.'},
  explain:{ask:'Explain to a friend how to find the time from 3:50 to 5:15.',say:['Jump 10 minutes to 4:00.','Jump 1 hour to 5:00, then 15 minutes to 5:15.','That is 85 minutes altogether.'],tool:times('Jumps of 10, 60 and 15 minutes.',[[0,'3:50'],[10,'4:00'],[70,'5:00'],[85,'5:15']],['10','60','15'])}},

 'p3s-time-03':{
  outcome:'write a time in 24-hour time, and say it again with am or pm',
  warm:{link:'You will add 12 to some hours in this lesson.',ask:'What is 12 + 7?',answer:'19',clue:'Start at 12 and count on 7.',then:'12 and 7 make 19.'},
  play:[
   {ask:'This line is one day, in hours from midnight. Noon is 12. Slide to 3 pm.',tool:slide(0,24,1,0,'hours',24),done:slide(0,24,1,15,'hours',24),yes:'3 pm is 3 hours after noon: 12 and 3 make 15. We write 15:00.',hint:'Go to noon first. Then count 3 more hours.'},
   {ask:'Put these times in order, from early to late in one day.',tool:hand({mode:'order',cards:['20:00','1 pm','8:15 am','12:30'],ends:['early','late']}),done:hand({mode:'order',cards:['8:15 am','12:30','1 pm','20:00'],ends:['early','late']}),yes:'1 pm is 13:00, so it comes after 12:30. The time 20:00 is 8 in the evening.',hint:'12:30 is just after noon. Which cards come before noon, and which after 13:00?'},
   sort('These are 24-hour times. Which are before noon?',['before noon (am)','after noon (pm)'],[['06:45',0],['18:45',1],['09:10',0],['21:10',1],['11:55',0],['13:05',1]],'Hours from 00 to 11 are in the morning. Hours from 13 to 23 are after noon.','Look at the two digits before the colon and compare them with 12.')],
  predict:{ask:'A clock shows 17:00. Is it morning or evening?',right:'Evening, it is 5 pm',wrong:'Evening, it is 7 pm',why:'Count on from noon at 12: 17 is 5 hours later. Take away 12, not 10.',look:'Times in the morning keep their hour. From 1 pm to 11 pm, add 12 to the hour.',goal:'read and write the 24-hour clock'},
  guide:{title:'Keep counting after noon',setup:'Dinner is at 6:20 pm. How do we write it in 24-hour time?',frames:[
   f('A 24-hour clock counts from midnight. Midnight is 00:00 and noon is 12:00.',times('One day from 00:00 to 24:00 with noon in the middle.',[[0,'00:00'],[720,'12:00'],[1440,'24:00']],['morning','after noon'])),
   f('In the morning the hour stays the same. We just use two digits. 7:05 am is written 07:05.',times('7:05 am is 07:05, before noon.',[[0,'00:00'],[425,'07:05'],[720,'12:00'],[1440,'24:00']])),
   f('After noon we keep counting on. 6:20 pm is 6 hours after noon, and 12 and 6 make 18. Dinner is at 18:20.',times('6:20 pm is 18:20, after noon.',[[0,'00:00'],[720,'12:00'],[1100,'18:20'],[1440,'24:00']]),'12 + 6 = 18'),
   f('To go back, take 12 away from the hour. 16:35 is 4:35 pm. The minutes never change.',times('16:35 is 4:35 pm.',[[0,'00:00'],[720,'12:00'],[995,'16:35'],[1440,'24:00']]),'16 − 12 = 4')]},
  together:{problem:'Lights go off at 9:40 pm. Write this in 24-hour time. Then read an alarm set for 19:15.',tool:times('One day with noon in the middle.',[[0,'00:00'],[720,'12:00'],[1440,'24:00']]),steps:[
   {text:'Check am or pm first, because only pm hours change. This is pm, so it is after noon.'},
   {text:'The clock says 9 hours and 40 minutes after noon.',ask:{prompt:'What is the hour in 24-hour time?',answer:'21',hint:'Count on 9 hours from 12.',wrong:{'9':'09 means 9 in the morning. Add the 12 hours before noon.','19':'That adds 10. Noon is at 12.'}}},
   {text:'The minutes stay the same.',ask:{prompt:'Which is the 24-hour time?',answer:'21:40',choices:['21:40','09:40','21:52'],hint:'Put the new hour in front of the same minutes.',wrong:{'09:40':'That is 9:40 in the morning.','21:52':'Only the hour gets 12 more. The minutes stay.'}}},
   {text:'9:40 pm is 21:40.',math:'9 + 12 = 21'},
   {text:'Now go back the other way. An alarm is set for 19:15, which is after noon.',ask:{prompt:'What time is that with am or pm?',answer:'7:15 pm',choices:['7:15 pm','9:15 pm','7:15 am'],hint:'Take away the 12 hours before noon.',wrong:{'9:15 pm':'That takes away 10. Noon is at 12.','7:15 am':'19 is past 12, so it is after noon.'}}}]},
  trap:{story:'Mei writes 8:15 pm as 8:15 in 24-hour time. What went wrong?',right:'8:15 means the morning, so she must add 12 to the hour',wrong:[['She should add 12 to the minutes','The minutes count past the hour. They stay the same.'],['She should write 08:15','08:15 is still the morning. Her time is in the evening.']],clue:'Would 8:15 on a 24-hour clock be before or after noon?',fix:'12 and 8 make 20, so 8:15 pm is 20:15.'},
  explain:{ask:'Tell a friend how to change 6:20 pm into 24-hour time, and back.',say:['It is after noon, so add 12 to 6.','That gives 18:20.','To go back, take 12 away from 18 and write pm.'],tool:times('6:20 pm is 18:20.',[[0,'00:00'],[720,'12:00'],[1100,'18:20'],[1440,'24:00']])}},

 'p3s-area-01':{
  outcome:'find the area of a shape by counting squares, and choose cm² or m²',
  warm:{link:'Counting squares in rows uses your times tables.',ask:'What is 3 × 6?',answer:'18',clue:'Count in sixes, three times.',then:'3 × 6 = 18.'},
  play:[
   {ask:'Shade any shape that covers 7 squares.',tool:grid(5,4),done:grid(5,4,[0,1,2,5,6,7,10]),goal:t=>cells(t)?.length===7,yes:'Your shape covers 7 squares, so its area is 7 square units.',hint:'Count the squares as you shade. Stop at the right number.'},
   {ask:'Now make a shape with area 8 that is one joined piece but not a rectangle.',tool:grid(5,4),done:grid(5,4,[0,1,2,5,6,7,10,11]),goal:t=>{const on=cells(t);return !!on&&on.length===8&&joined(on,5)&&!isRect(on,5,8);},yes:'Shapes can look very different and still have the same area. Only the number of squares counts.',hint:'Join 8 squares side to side, and give the shape a step or a bump.'},
   sort('Which unit fits? Sort the things by how we measure their area.',['square cm (cm²)','square m (m²)'],[['a stamp',0],['a classroom floor',1],['a book cover',0],['a playground',1]],'A cm² is about the size of a fingernail. An m² is big enough for a child to sit in.','Would small squares the size of a fingernail be handy, or far too many?')],
  predict:{ask:'What does the area of a shape tell you?',right:'How much surface it covers',wrong:'How far it is round the edge',why:'Area is the space inside, counted in squares. The distance round the edge is the perimeter.',look:'Count every square inside the shape, row by row, including the middle ones.',goal:'measure area in square units'},
  guide:{title:'Count the squares inside',setup:'What is the area of a shape made of rows of 4, 3 and 2 small squares?',frames:[
   f('This small square has sides of 1 centimetre. It covers 1 square centimetre.',draw('One square with every side 1 cm.',[...tiles([[0,0]]),{k:'side',a:[0,0],b:[1,0],t:'1 cm',flip:true},{k:'side',a:[1,0],b:[1,1],t:'1 cm',flip:true}]),'1 cm²'),
   f('Cover the whole shape with these squares. Leave no gaps and do not let them overlap.',draw('A shape covered by rows of 4, 3 and 2 squares.',tiles(rows([4,3,2])))),
   f('Count row by row, so that none is missed. 4 and 3 and 2 make 9. The area is 9 square centimetres.',draw('Rows of 4, 3 and 2 squares, 9 in all.',[...tiles(rows([4,3,2])),...[4,3,2].map((n,i):FigureItem=>({k:'text',at:[4.8,2.5-i],t:String(n)}))]),'4 + 3 + 2 = 9 cm²'),
   f('Move the squares into a new shape. It still covers 9 square centimetres. For a floor, we use squares with sides of 1 metre.',draw('A square of 3 rows of 3 squares, also 9 squares.',tiles(rows([3,3,3]),'a')),'9 cm²')]},
  together:{problem:'Find the area of this shape. Each square is 1 cm².',tool:draw('A shape made of rows of 5, 5 and 3 squares.',tiles(rows([5,5,3]))),steps:[
   {text:'Go row by row, so that no square is counted twice. The top row has 5 squares.',math:'row 1: 5'},
   {text:'The second row is the same as the first.',ask:{prompt:'How many squares are in the top two rows?',answer:'10',hint:'Add 5 and 5.',wrong:{'7':'That adds the number of rows to one row. Add both rows of squares.'}}},
   {text:'The bottom row is shorter.',ask:{prompt:'What is the area of the whole shape?',answer:'13',unit:'cm²',hint:'Add the squares in the last row to the first two rows.',wrong:{'15':'The bottom row has 3 squares, not 5.'}}},
   {text:'The area is 13 cm². The unit says that we counted squares.',math:'5 + 5 + 3 = 13 cm²'},
   {text:'For a big surface, such as the floor of a hall, we choose a bigger square.',ask:{prompt:'Which unit fits the floor of a hall?',answer:'m²',choices:['m²','cm²'],hint:'Would you count squares the size of a fingernail, or big squares?',wrong:{'cm²':'There would be far too many tiny squares to count. Use squares with 1 m sides.'}}}]},
  trap:{story:'Ali finds the area of this shape. He counts only the squares on the outside ring and says 10 cm². What went wrong?',tool:draw('A rectangle of 3 rows of 4 squares.',tiles(rows([4,4,4]))),right:'He left out the squares in the middle, which are covered too',wrong:[['He should count the sides of the squares','Counting sides goes round the edge. Area counts squares.'],['He should write 10 cm, without the small 2','The unit cm measures length. His count is also missing something.']],clue:'Is every square of the shape in his count?',fix:'There are 3 rows of 4 squares. The area is 12 cm².'},
  explain:{ask:'Explain to a younger child what an area of 9 cm² means.',say:['It is the space inside the shape.','9 squares, each with sides of 1 cm, cover it.','There are no gaps and no overlaps.'],tool:draw('9 squares of 1 cm each.',tiles(rows([4,3,2])))}},

 'p3s-area-02':{
  outcome:'find the perimeter of a shape with square corners, even when some side lengths are missing',
  warm:{link:'Going round a shape means adding its sides.',ask:'What is 7 + 3 + 7 + 3?',answer:'20',clue:'Add 7 and 3 first. Then think of that twice.',then:'10 and 10 make 20.'},
  play:[
   {ask:'Shade 3 squares in one straight row. Then count the sides round the outside.',tool:grid(5,4),done:grid(5,4,[6,7,8]),goal:t=>{const on=cells(t);return !!on&&isRect(on,5,3)&&new Set(on.map(i=>Math.floor(i/5))).size===1;},yes:'The path round has 8 sides: 3 on top, 3 below and 1 at each end. The inside lines do not count.',hint:'Pick 3 squares next to each other, going across.'},
   {ask:'Now make a shape of 4 squares with a perimeter of only 8.',tool:grid(5,4),done:grid(5,4,[6,7,11,12]),goal:t=>{const on=cells(t);return !!on&&on.length===4&&joined(on,5)&&edge(on,5)===8;},yes:'A 2 by 2 square has 4 squares but a perimeter of 8. Squares packed close hide more of their sides.',hint:'Try squares that touch each other on more sides than a long row does.'},
   {ask:'This rectangle has perimeter 14. Rub out 1 square so the perimeter stays 14.',tool:grid(6,4,block(6,0,1,3,4)),done:grid(6,4,block(6,0,1,3,4).filter(i=>i!==4)),goal:t=>{const on=cells(t),all=block(6,0,1,3,4);return !!on&&on.length===11&&on.every(i=>all.includes(i))&&edge(on,6)===14;},yes:'Take a corner square: 2 outside sides go, and 2 new ones appear. The perimeter stays 14.',hint:'Think about which square already has 2 sides on the outside.'}],
  predict:{ask:'An L shape has six sides. Which ones belong to its perimeter?',right:'All six sides',wrong:'Only the four longest',why:'The perimeter is the whole walk round the outside. A short side is still part of the walk.',look:'Find any missing length first. Then walk round from one corner and add every side once.',goal:'find the perimeter of shapes'},
  guide:{title:'Find the missing sides, then walk round',setup:'An L-shaped garden has a corner cut out. How long is the fence round it?',frames:[
   f('The garden is 8 metres along the bottom and 5 metres up the left. Two sides have no length written.',ell(8,5,3,2,['8 m','?','3 m','2 m','?','5 m'],'An L shape with sides 8, unknown, 3, 2, unknown and 5 metres.')),
   f('The top and the short flat side together match the bottom. So the top is 8 take away 3, which is 5 metres.',ell(8,5,3,2,['8 m','?','3 m','2 m','5 m','5 m'],'The top side is 5 metres.'),'8 − 3 = 5 m'),
   f('The two upright sides on the right match the left side. So the missing one is 5 take away 2, which is 3 metres.',ell(8,5,3,2,['8 m','3 m','3 m','2 m','5 m','5 m'],'The right side is 3 metres.'),'5 − 2 = 3 m'),
   f('Now walk round and add every side once. The fence is 26 metres long.',ell(8,5,3,2,['8 m','3 m','3 m','2 m','5 m','5 m'],'All six sides of the L shape.'),'8 + 3 + 3 + 2 + 5 + 5 = 26 m')]},
  together:{problem:'Find the perimeter of this L-shaped card.',tool:ell(9,6,4,2,['9 cm','?','4 cm','2 cm','?','6 cm'],'An L shape with sides 9, unknown, 4, 2, unknown and 6 centimetres.'),steps:[
   {text:'We cannot add until we know every side. Start with the top: it is the bottom without the 4 cm part.',math:'9 − 4 = 5 cm',tool:ell(9,6,4,2,['9 cm','?','4 cm','2 cm','5 cm','6 cm'],'The top side is 5 centimetres.')},
   {text:'Now the upright side on the right.',ask:{prompt:'How long is it?',answer:'4',unit:'cm',hint:'It and the 2 cm side together are as tall as the left side.',wrong:{'8':'The two upright sides make 6 cm together, so this one is shorter than 6 cm.','6':'The cut makes the right side shorter than the left side.'}}},
   {text:'All six sides are known now.',tool:ell(9,6,4,2,['9 cm','4 cm','4 cm','2 cm','5 cm','6 cm'],'All six sides of the L shape.'),ask:{prompt:'What is the perimeter?',answer:'30',unit:'cm',hint:'Start at the bottom and add the six sides in order.',wrong:{'21':'That adds only the four lengths given at the start.','54':'That multiplies 9 by 6. Perimeter adds the sides.'}}},
   {text:'The perimeter is 30 cm. A 9 cm by 6 cm rectangle also goes 30 cm round.',math:'9 + 4 + 4 + 2 + 5 + 6 = 30 cm'}]},
  trap:{story:'Siti adds 7, 2, 3 and 5 for this shape and says 17 cm. What went wrong?',tool:ell(7,5,2,3,['7 cm','','2 cm','3 cm','','5 cm'],'An L shape with four sides labelled and two not labelled.'),right:'She left out the two sides that have no label',wrong:[['She should multiply the numbers','Perimeter is a walk round the edge, so we add.'],['She should not add the short sides','Every outside side is part of the walk, short or long.']],clue:'Count the sides of the shape. Count the numbers she added.',fix:'The missing sides are 2 cm and 5 cm. 7 + 2 + 2 + 3 + 5 + 5 = 24 cm.'},
  explain:{ask:'Explain to a friend how to find the perimeter of an L shape with two sides missing.',say:['The flat sides at the top add up to the bottom side.','The upright sides on the right add up to the left side.','Then I add all six sides.'],tool:ell(8,5,3,2,['8 m','3 m','3 m','2 m','5 m','5 m'],'All six sides of the L shape.')}},

 'p3s-area-03':{
  outcome:'find the area of a rectangle or square by multiplying its length and breadth',
  warm:{link:'Area of a rectangle uses your times tables.',ask:'What is 6 × 7?',answer:'42',clue:'Start from 5 sevens and add one more seven.',then:'35 and 7 make 42.'},
  play:[
   {ask:'Shade a rectangle with 3 rows of 5 squares.',tool:grid(7,6),done:grid(7,6,block(7,0,0,3,5)),goal:t=>{const on=cells(t);return !!on&&isRect(on,7,15)&&new Set(on.map(i=>Math.floor(i/7))).size===3;},yes:'3 rows of 5 make 15 squares. You can multiply instead of counting one by one.',hint:'Shade one row of 5 first. Make the same row again underneath.'},
   {ask:'Shade a square shape with an area of 16 squares.',tool:grid(7,6),done:grid(7,6,block(7,0,0,4,4)),goal:t=>{const on=cells(t);return !!on&&isRect(on,7,16)&&new Set(on.map(i=>i%7)).size===4;},yes:'A square has the same number in each row as it has rows: 4 rows of 4 make 16.',hint:'Which number of rows, with the same number in each row, makes 16?'},
   {ask:'Make a rectangle with area 18 that is exactly 3 rows tall.',tool:grid(7,6),done:grid(7,6,block(7,0,0,3,6)),goal:t=>{const on=cells(t);return !!on&&isRect(on,7,18)&&new Set(on.map(i=>Math.floor(i/7))).size===3;},yes:'3 rows of 6 make 18. If you know the area and the rows, you know how long each row is.',hint:'Share the 18 squares equally among 3 rows.'}],
  predict:{ask:'A rectangle has 4 rows of 6 squares. How can we find its area quickly?',right:'4 × 6',wrong:'4 + 6',why:'There are 4 equal rows with 6 squares each. Adding 4 and 6 gives only 10, which would not even fill two rows.',look:'Picture the squares. The length tells how many are in a row. The breadth tells how many rows.',goal:'find the area of rectangles and squares'},
  guide:{title:'Rows of squares',setup:'What is the area of a rectangle 8 cm long and 6 cm wide?',frames:[
   f('The rectangle is 8 centimetres long. So 8 squares of 1 square centimetre fit along one row.',draw('A row of 8 squares along the bottom of an 8 cm by 6 cm rectangle.',[{k:'poly',p:box(0,0,8,6)},...tiles(Array.from({length:8},(_,c):Pt=>[c,0])),{k:'side',a:[0,0],b:[8,0],t:'8 cm',flip:true},{k:'side',a:[8,0],b:[8,6],t:'6 cm',flip:true}])),
   f('It is 6 centimetres wide, so 6 rows fit. Every row has 8 squares.',draw('6 rows of 8 squares.',tiles(rows([8,8,8,8,8,8])))),
   f('6 rows of 8 make 48. The area is 48 square centimetres. We multiplied the two sides.',draw('An 8 cm by 6 cm rectangle filled with squares.',[...tiles(rows([8,8,8,8,8,8])),{k:'side',a:[0,0],b:[8,0],t:'8 cm',flip:true},{k:'side',a:[8,0],b:[8,6],t:'6 cm',flip:true}]),'8 × 6 = 48 cm²'),
   f('A square is the same, with equal sides. A square with 5 centimetre sides has area 25 square centimetres.',draw('A square with sides of 5 cm, filled with 25 small squares.',[...tiles(rows([5,5,5,5,5])),{k:'side',a:[0,0],b:[5,0],t:'5 cm',flip:true}]),'5 × 5 = 25 cm²')]},
  together:{problem:'A tray is 9 cm long and 4 cm wide. What is its area?',tool:draw('A rectangle 9 cm by 4 cm.',[{k:'poly',p:box(0,0,9,4),fill:'b'},{k:'side',a:[0,0],b:[9,0],t:'9 cm',flip:true},{k:'side',a:[9,0],b:[9,4],t:'4 cm',flip:true}]),steps:[
   {text:'Think of 1 cm squares on the tray. The 9 cm side means 9 squares fit in one row.',math:'1 row: 9 squares'},
   {text:'Now use the other side to find the number of rows.',ask:{prompt:'How many rows of squares are there?',answer:'4',hint:'Which side goes up?',wrong:{'9':'9 is the number of squares in one row.'}}},
   {text:'Each of the rows has 9 squares.',tool:draw('Rows of 9 squares filling the tray.',tiles(rows([9,9,9,9]))),ask:{prompt:'What is the area?',answer:'36',unit:'cm²',hint:'Multiply the rows by the squares in a row.',wrong:{'13':'That adds the two sides. We need equal rows.','26':'That is the distance round the tray. Area counts squares inside.'}}},
   {text:'The area is 36 cm².',math:'9 × 4 = 36 cm²'}]},
  trap:{story:'Wei says a 7 cm by 3 cm card has an area of 20 cm². What went wrong?',tool:draw('A rectangle 7 cm by 3 cm.',[{k:'poly',p:box(0,0,7,3),fill:'c'},{k:'side',a:[0,0],b:[7,0],t:'7 cm',flip:true},{k:'side',a:[7,0],b:[7,3],t:'3 cm',flip:true}]),right:'He went round the edge, which gives the perimeter',wrong:[['He should add 7 and 3','That is only half way round. Area needs rows of squares.'],['A card has no area','Every flat surface has an area. Count the squares that cover it.']],clue:'How many squares fit in one row, and how many rows are there?',fix:'3 rows of 7 squares: the area is 21 cm².'},
  explain:{ask:'Explain to a friend why we multiply to find the area of a rectangle.',say:['The squares sit in equal rows.','The length tells how many squares are in a row.','The breadth tells how many rows, so we multiply.'],tool:{kind:'array',rows:4,cols:6}}},

 'p3s-angle-01':{
  outcome:'find right angles, even when they are turned',
  warm:{link:'Angles are found at corners.',ask:'How many corners does a triangle have?',answer:'3',clue:'Trace a triangle with your finger and stop at each turn.',then:'A triangle has 3 corners.'},
  play:[
   {ask:'Turn the hands to 3 o’clock. Look at the corner they make.',tool:clock(60),done:clock(180),yes:'At 3 o’clock the hands make a square corner, like the corner of a book. We call it a right angle.',hint:'Use the hour button. Stop when the short hand points at 3.'},
   {ask:'Find another o’clock time, not 3 o’clock, with a right angle.',tool:clock(180),done:clock(540),yes:'At 9 o’clock the hands also make a right angle. It opens to the other side, but it is the same size.',hint:'Look on the other side of the clock face.'},
   sort('Which corners are right angles? Sort them.',['right angle','not a right angle'],[['corner of a sheet of paper',0],['tip of a thin cake slice',1],['corner of the letter L',0],['point of the letter V',1],['corner of a square tile',0]],'Right angles all have the same square shape. Sharp points are narrower.','Imagine pushing the corner of a book into it. Does it fit exactly?')],
  predict:{ask:'A square corner is turned so that it points upwards. Is it still a right angle?',right:'Yes, it is the same opening',wrong:'No, it must have a flat bottom',why:'Turning a corner does not change how wide it opens. A right angle can point any way.',look:'Test the corner with a square corner, such as folded paper. Turn the paper to fit.',goal:'spot right angles'},
  guide:{title:'Use a square corner to test',setup:'How can we tell if an angle is a right angle?',frames:[
   f('Fold a piece of paper, then fold the straight edge onto itself. The corner you make is a right angle.',draw('A folded paper corner: two straight edges with a square mark.',[{k:'poly',p:[[0,0],[6,0],[5,3],[3,5],[0,6]],fill:'b'},corner([0,0],[6,0],[0,6])])),
   f('Put your paper corner on an angle. Here both edges lie exactly along the lines, so it is a right angle.',draw('A right angle marked with a small square.',wedge(90,6,0,0,true))),
   f('Here the second line leans away from the paper edge. The opening is not a square corner.',draw('An angle of 60 degrees with a dashed line where a square corner would be.',[...wedge(60,6),seg([0,0],[0,6],true)])),
   f('This corner is turned, but the paper still fits when you turn it too. It is a right angle.',draw('A turned right angle.',wedge(90,6,0,45,true)))]},
  together:{problem:'Which of angles P, Q and R are right angles?',tool:draw('Angle P opens less than a square corner. Angle Q is a turned square corner. Angle R opens more than a square corner.',[...wedge(50,6,0),{k:'text',at:[2,-2],t:'P'},...wedge(90,5,14,45),{k:'text',at:[14,-2],t:'Q'},...wedge(125,5,26),{k:'text',at:[26,-2],t:'R'}]),steps:[
   {text:'Test each one with a square corner. For P, the second line is inside the paper corner, so P is too narrow.'},
   {text:'Q is turned. Turn your paper until one edge lies on one line.',ask:{prompt:'The other edge lies on the other line. What is Q?',answer:'a right angle',choices:['a right angle','not a right angle'],hint:'Turning does not matter. Does the paper corner fit exactly?',wrong:{'not a right angle':'It looks different only because it is turned. The paper fits it exactly.'}}},
   {text:'Now test R. The second line leans far past the paper edge.',ask:{prompt:'What is R?',answer:'not a right angle',choices:['a right angle','not a right angle'],hint:'Does the paper corner fill the opening exactly?',wrong:{'a right angle':'The paper corner leaves a gap. R opens wider.'}}},
   {text:'Only Q is a right angle.'}]},
  trap:{story:'Mei says this is not a right angle because it has no flat bottom line. What went wrong?',tool:draw('A right angle turned to point upwards.',wedge(90,6,0,45)),right:'A right angle stays a right angle when it is turned',wrong:[['A right angle must open to the right','The word right does not mean a side. It means a square corner.'],['Its lines are too long','Line length does not change the opening.']],clue:'What happens if you turn the page?',fix:'Turn the paper corner to fit. It matches, so it is a right angle.'},
  explain:{ask:'Explain to a friend how to check for a right angle.',say:['I use a square corner, like folded paper.','I turn it so one edge lies on one line.','If the other edge lies on the other line, it is a right angle.'],tool:draw('A right angle.',wedge(90,6,0,0,true))}},

 'p3s-angle-02':{
  outcome:'say whether an angle is smaller than, equal to or greater than a right angle',
  warm:{link:'You can spot a square corner. It is the angle to compare with.',ask:'What do we call the angle at the corner of a square?',answer:'a right angle',choices:['a right angle','a straight line','a curve'],clue:'Think of the corner of a book.',then:'A square corner is a right angle.'},
  play:[
   {ask:'This is a square corner. Open it much wider.',tool:opening(90),done:opening(140),goal:t=>t.kind==='geometry'&&t.a>=105,yes:'This angle opens more than a square corner, so it is greater than a right angle.',hint:'Move the slider so that the two lines spread further apart.'},
   {ask:'Start from a square corner again. Close it until it is smaller.',tool:opening(90),done:opening(40),goal:t=>t.kind==='geometry'&&t.a>=10&&t.a<=80,yes:'The lines are closer together, so the angle is smaller than a right angle.',hint:'Bring the lines nearer to each other, but leave a gap.'},
   sort('Compare the angle between the clock hands with a right angle.',['smaller','a right angle','greater'],[['1 o’clock',0],['3 o’clock',1],['5 o’clock',2],['2 o’clock',0],['9 o’clock',1],['4 o’clock',2]],'3 and 9 o’clock make square corners. 1 and 2 are narrower, 4 and 5 are wider.','Picture each clock. Compare the gap between the hands with the gap at 3 o’clock.')],
  predict:{ask:'Two angles have the same opening, but one has longer lines. Which is bigger?',right:'Neither, they are equal',wrong:'The one with longer lines',why:'An angle is how far the lines turn apart at the corner. Longer lines do not turn any further.',look:'Look only at the corner. Imagine a square corner there and see if the second line is inside it or past it.',goal:'compare angles with a right angle'},
  guide:{title:'Look at the opening, not the length',setup:'Is each angle smaller or greater than a right angle?',frames:[
   f('The dashed line shows where a square corner would be. Compare each angle with it.',draw('A square corner with a dashed upright line.',[seg([0,0],[7,0]),seg([0,0],[0,7],true),corner([0,0],[7,0],[0,7])])),
   f('This line stays inside the square corner. The angle is smaller than a right angle, even though its lines are long.',draw('A long-armed angle of 50 degrees inside a square corner.',[...wedge(50,9),seg([0,0],[0,7],true)])),
   f('This line goes past the dashed line. The angle is greater than a right angle, even though its lines are short.',draw('A short-armed angle of 130 degrees, past the square corner.',[...wedge(130,4),seg([0,0],[0,7],true)])),
   f('So the short one is the bigger angle. Only the opening at the corner counts.',draw('A small angle with long lines beside a large angle with short lines.',[...wedge(50,9),...wedge(130,4,16)]))]},
  together:{problem:'Compare angles X and Y with a right angle.',tool:draw('Angle X has long arms and opens 40 degrees. Angle Y has short arms and opens 120 degrees.',[...wedge(40,9),{k:'text',at:[3,-2],t:'X'},...wedge(120,4,16),{k:'text',at:[16,-2],t:'Y'}]),steps:[
   {text:'Imagine a square corner on X. The top line of X is inside it, so X is smaller than a right angle.'},
   {text:'Now do the same for Y. Y leans back past the square corner.',ask:{prompt:'What is angle Y?',answer:'greater than a right angle',choices:['smaller than a right angle','a right angle','greater than a right angle'],hint:'Is its second line inside the square corner or past it?',wrong:{'smaller than a right angle':'Its lines are short, but its opening is wide.'}}},
   {text:'Compare X and Y with each other.',ask:{prompt:'Which angle is bigger?',answer:'Y',choices:['X','Y'],hint:'Think about which one opens wider, not which has longer lines.',wrong:{'X':'X has longer lines, but it opens less than a square corner.'}}},
   {text:'Y is the bigger angle, because it opens wider.'}]},
  trap:{story:'Kumar says angle A is bigger than angle B because its lines are longer. What went wrong?',tool:draw('Angle A has long arms and a small opening. Angle B has short arms and a wide opening.',[...wedge(35,10),{k:'text',at:[3,-2],t:'A'},...wedge(110,4,17),{k:'text',at:[17,-2],t:'B'}]),right:'He measured the lines, but an angle is the opening at the corner',wrong:[['A is bigger because it points to the right','Where an angle points does not change its size.'],['Angles with long lines cannot be compared','They can. Compare how wide each one opens.']],clue:'Put a square corner on each angle.',fix:'A is smaller than a right angle and B is greater, so B is bigger.'},
  explain:{ask:'Explain to a friend how to tell if an angle is greater than a right angle.',say:['I put a square corner at the corner of the angle.','I line up one edge with one line.','If the other line is past the square corner, the angle is greater.'],tool:draw('An angle past a square corner.',[...wedge(130,6),seg([0,0],[0,6],true)])}},

 'p3s-lines-01':{
  outcome:'tell whether two lines are parallel, perpendicular or neither',
  warm:{link:'Some lines meet in a square corner. You know its name.',ask:'What is the angle at the corner of a square tile called?',answer:'a right angle',choices:['a right angle','a small angle','a straight line'],clue:'It is the same as the corner of a book.',then:'It is a right angle.'},
  play:[
   sort('Look at each pair of lines. Which group does it belong to?',['never meet, same gap','meet at a square corner'],[['two rails of a straight track',0],['two arms of a plus sign +',1],['two ruled lines on writing paper',0],['top and side edges of a book',1]],'Lines that keep the same gap are called parallel. Lines that meet at a square corner are perpendicular.','Do the two lines ever touch? If they do, look at the corner.'),
   sort('Look at the two strokes of each sign.',['parallel','perpendicular','neither'],[['the sign =',0],['the letter L',1],['the letter V',2],['the letter T',1],['the letter X',2]],'V and X cross or meet, but not at a square corner, so they are neither.','Write each sign in the air. Are the strokes side by side, at a square corner, or slanting?'),
   sort('Think about a ladder standing straight in front of you.',['parallel','perpendicular'],[['the two long side poles',0],['a rung and a side pole',1],['the top rung and the next rung',0],['the bottom rung and the other side pole',1]],'Rungs are parallel to each other and perpendicular to the side poles.','Draw the ladder in the air. Which parts go the same way?')],
  predict:{ask:'Two lines do not touch in the picture, but they get closer and closer. Are they parallel?',right:'No, they would meet if made longer',wrong:'Yes, because they do not touch',why:'Parallel lines keep the same gap for ever. If the gap shrinks, the lines will meet.',look:'Check the gap at two places. For crossing lines, test the corner with a square corner.',goal:'recognise parallel and perpendicular lines'},
  guide:{title:'Check the gap, then the corner',setup:'Which pairs of lines are parallel, and which are perpendicular?',frames:[
   f('These two lines are the same distance apart here and here. They will never meet. They are parallel.',draw('Two parallel lines with equal gaps marked in two places.',[seg([0,0],[12,0]),seg([0,4],[12,4]),par([0,0],[12,0]),par([0,4],[12,4]),seg([3,0],[3,4],true),seg([9,0],[9,4],true),{k:'text',at:[3,2],t:'4',dx:14},{k:'text',at:[9,2],t:'4',dx:14}])),
   f('These two do not touch yet. But the gap gets smaller, so they would meet. They are not parallel.',draw('Two lines with a gap of 4 at one end and 2 at the other.',[seg([0,0],[12,0]),seg([0,4],[12,2]),seg([0,0],[0,4],true),seg([12,0],[12,2],true),{k:'text',at:[0,2],t:'4',dx:-14},{k:'text',at:[12,1],t:'2',dx:14}])),
   f('These two lines meet at a square corner. They are perpendicular, even when the whole picture is tilted.',draw('A tilted pair of lines that cross at a right angle.',[seg([-4,-3],[4,3]),seg([-3,4],[3,-4]),corner([0,0],[4,3],[-3,4])])),
   f('A rectangle has both. Opposite sides are parallel. Sides that meet at a corner are perpendicular.',draw('A rectangle with parallel marks on the top and bottom and a square mark in a corner.',[{k:'poly',p:box(0,0,10,6),fill:'c'},par([0,0],[10,0]),par([0,6],[10,6]),corner([0,0],[10,0],[0,6])]))]},
  together:{problem:'Look at lines AB, CD and EF. How are they related?',tool:draw('AB and CD are parallel level lines. EF stands upright and crosses both at square corners.',[seg([0,0],[12,0]),seg([0,5],[12,5]),seg([6,-2],[6,7]),corner([6,0],[12,0],[6,7]),{k:'text',at:[0,0],t:'A',dx:-12},{k:'text',at:[12,0],t:'B',dx:12},{k:'text',at:[0,5],t:'C',dx:-12},{k:'text',at:[12,5],t:'D',dx:12},{k:'text',at:[6,7],t:'E',dy:-10},{k:'text',at:[6,-2],t:'F',dy:14}]),steps:[
   {text:'Look for a square mark first, because it shows a right angle. EF meets AB at one, so they are perpendicular.'},
   {text:'Now look at AB and CD. The gap between them is the same all the way.',ask:{prompt:'What are AB and CD?',answer:'parallel',choices:['parallel','perpendicular','neither'],hint:'Would they ever meet if made longer?',wrong:{'perpendicular':'Perpendicular lines meet at a square corner. These never meet.'}}},
   {text:'EF also crosses CD, going the same way as before.',ask:{prompt:'What are EF and CD?',answer:'perpendicular',choices:['parallel','perpendicular','neither'],hint:'Look at the corner where they cross.',wrong:{'parallel':'They cross, so they are not parallel.','neither':'The corner there is square, just like the one on AB.'}}},
   {text:'A line that is perpendicular to one of two parallel lines is perpendicular to the other too.'}]},
  trap:{story:'Ali says these two lines are parallel because they do not touch. What went wrong?',tool:draw('Two lines that do not touch but come closer to each other.',[seg([0,0],[12,1.5]),seg([0,6],[12,3.5])]),right:'The gap gets smaller, so longer lines would meet',wrong:[['Parallel lines must be level','Parallel lines can slant in any direction. Check the gap.'],['They are perpendicular','Perpendicular lines meet at a square corner. These do not.']],clue:'Compare the gap at the left end with the gap at the right end.',fix:'The gap changes, so the lines are not parallel.'},
  explain:{ask:'Explain to a friend the difference between parallel and perpendicular.',say:['Parallel lines keep the same gap and never meet.','Perpendicular lines meet at a square corner.'],tool:draw('Parallel lines beside perpendicular lines.',[seg([0,0],[8,0]),seg([0,4],[8,4]),par([0,0],[8,0]),par([0,4],[8,4]),seg([12,0],[20,0]),seg([16,0],[16,6]),corner([16,0],[20,0],[16,6])])}},

 'p3s-lines-02':{
  outcome:'draw a line that is parallel or perpendicular to another line',
  warm:{link:'Before you draw them, know which is which.',ask:'What are lines that never meet and keep the same gap called?',answer:'parallel',choices:['parallel','perpendicular','crossing'],clue:'Think of the two rails of a train track.',then:'They are parallel lines.'},
  play:[
   {ask:'The dark squares make a line. Shade a whole line parallel to it.',tool:grid(7,6,[],block(7,4,0,1,7)),done:grid(7,6,block(7,1,0,1,7),block(7,4,0,1,7)),goal:t=>{const on=cells(t);return !!on&&[0,1,2,3,5].some(r=>sameCells(on,block(7,r,0,1,7)));},yes:'Your line goes the same way, and the gap is the same from end to end.',hint:'Every square of your line must be the same number of squares from the dark line.'},
   {ask:'Now shade a line that meets the dark line at a square corner, right to the top.',tool:grid(7,6,[],block(7,5,0,1,7)),done:grid(7,6,block(7,0,2,5,1),block(7,5,0,1,7)),goal:t=>{const on=cells(t);return !!on&&[0,1,2,3,4,5,6].some(c=>sameCells(on,block(7,0,c,5,1)));},yes:'A line going straight up from a level line is perpendicular to it.',hint:'Stay in one column all the way from the top down to the dark line.'},
   {ask:'This line slants. Shade 5 squares to make a parallel line beside it.',tool:grid(7,5,[],[0,8,16,24,32]),done:grid(7,5,[2,10,18,26,34],[0,8,16,24,32]),goal:t=>{const on=cells(t);return !!on&&[1,2].some(k=>sameCells(on,[0,8,16,24,32].map(i=>i+k)));},yes:'Parallel lines can slant. Each row has the same gap between your square and the dark one.',hint:'In every row, count the same number of squares to the right of the dark one.'}],
  predict:{ask:'You mark one dot 3 cm above a line. Where should the next dot go to draw a parallel line?',right:'3 cm above, further along',wrong:'Anywhere above the line',why:'Both dots must be the same distance from the line. Otherwise the new line slopes and would meet it.',look:'For parallel, keep the same gap in two places. For perpendicular, make a square corner.',goal:'draw parallel and perpendicular lines'},
  guide:{title:'Square corner first',setup:'How do we draw lines perpendicular and parallel to line AB?',frames:[
   f('Lay one short edge of a set square along line AB. A set square has a right angle at its corner.',draw('A set square resting on line AB.',[seg([0,0],[14,0]),{k:'poly',p:[[4,0],[9,0],[4,6]],fill:'b'},corner([4,0],[9,0],[4,6]),{k:'text',at:[0,0],t:'A',dx:-12},{k:'text',at:[14,0],t:'B',dx:12}])),
   f('Draw along the other short edge. The new line is perpendicular to AB.',draw('A line drawn upright from AB at a square corner.',[seg([0,0],[14,0]),seg([4,0],[4,6]),corner([4,0],[14,0],[4,6])])),
   f('For a parallel line, draw two perpendiculars. Mark a dot 3 centimetres up on each one.',draw('Two upright dashed lines from AB, each with a dot 3 centimetres up.',[seg([0,0],[14,0]),seg([4,0],[4,6],true),seg([11,0],[11,6],true),{k:'dot',at:[4,3]},{k:'dot',at:[11,3]},{k:'text',at:[4,1.5],t:'3 cm',dx:-24},{k:'text',at:[11,1.5],t:'3 cm',dx:24},corner([4,0],[14,0],[4,6]),corner([11,0],[14,0],[11,6])])),
   f('Join the dots with a ruler. The gap is 3 centimetres at both places, so the lines are parallel.',draw('A new line 3 centimetres above AB and parallel to it.',[seg([0,0],[14,0]),seg([0,3],[14,3]),par([0,0],[14,0]),par([0,3],[14,3]),seg([4,0],[4,3],true),seg([11,0],[11,3],true),{k:'text',at:[4,1.5],t:'3 cm',dx:-24},{k:'text',at:[11,1.5],t:'3 cm',dx:24}]))]},
  together:{problem:'Draw a line through point P that is parallel to line AB.',tool:draw('Line AB with point P, 2 cm above it.',[seg([0,0],[14,0]),{k:'dot',at:[4,4]},{k:'text',at:[4,4],t:'P',dy:-12},seg([4,0],[4,4],true),{k:'text',at:[4,2],t:'2 cm',dx:-24}]),steps:[
   {text:'First find how far P is from AB. Measure straight down at a square corner. It is 2 cm.',math:'gap = 2 cm'},
   {text:'Now choose another place on AB and draw a perpendicular there.',ask:{prompt:'How many cm up should the new dot be?',answer:'2',unit:'cm',hint:'The gap must not change.',wrong:{'4':'That is twice as far as P. The new line would slope.'}}},
   {text:'Mark the dot at that height.',tool:draw('A second dot the same distance above AB.',[seg([0,0],[14,0]),{k:'dot',at:[4,4]},{k:'dot',at:[11,4]},{k:'text',at:[4,4],t:'P',dy:-12},seg([4,0],[4,4],true),seg([11,0],[11,4],true)]),ask:{prompt:'What do you do next?',answer:'join P to the new dot',choices:['join P to the new dot','join P to point A'],hint:'Which two points are the same distance from AB?',wrong:{'join P to point A':'A is on line AB, so that line would meet AB.'}}},
   {text:'The line through both dots is parallel to AB.',tool:draw('A line through both dots parallel to AB.',[seg([0,0],[14,0]),seg([0,4],[14,4]),par([0,0],[14,0]),par([0,4],[14,4]),{k:'dot',at:[4,4]},{k:'text',at:[4,4],t:'P',dy:-12}])}]},
  trap:{story:'Priya draws a dot 3 cm above one end of a line and 5 cm above the other. She joins them. What went wrong?',tool:draw('A line with dots 3 cm and 5 cm above it, joined by a sloping line.',[seg([0,0],[12,0]),seg([1,3],[11,5]),seg([1,0],[1,3],true),seg([11,0],[11,5],true),{k:'text',at:[1,1.5],t:'3 cm',dx:-24},{k:'text',at:[11,2.5],t:'5 cm',dx:24}]),right:'The two dots are not the same distance from the line',wrong:[['She should use a longer ruler','A longer ruler keeps the same slope. Check the two heights.'],['Parallel lines must touch','Parallel lines never meet.']],clue:'What must be true about the gap at both ends?',fix:'Mark both dots 3 cm above the line, then join them.'},
  explain:{ask:'Explain to a friend how to draw a line parallel to another with a ruler and set square.',say:['Use the set square to draw two square corners on the line.','Mark the same height on both.','Join the two marks with a ruler.'],tool:draw('Two parallel lines with two equal upright gaps.',[seg([0,0],[14,0]),seg([0,3],[14,3]),seg([4,0],[4,3],true),seg([11,0],[11,3],true),corner([4,0],[14,0],[4,3]),corner([11,0],[14,0],[11,3])])}},

 'p3s-graph-01':{
  outcome:'read a bar graph with any scale, and find totals and differences from it',
  warm:{link:'Graph scales count in equal steps.',ask:'5, 10, 15, … What comes next?',answer:'20',clue:'Each number is five more than the one before.',then:'15 and 5 more make 20.'},
  play:[
   {ask:'Each square stands for 2 apples. In the left column, build a bar from the bottom to show 8 apples.',tool:grid(3,6),done:grid(3,6,[6,9,12,15]),yes:'4 squares show 8 apples, because each square is worth 2.',hint:'Start at the bottom. Count in twos as you shade.'},
   {ask:'Now each square stands for 5. In the middle column, build a bar to show 20.',tool:grid(3,6),done:grid(3,6,[7,10,13,16]),yes:'This bar is also 4 squares tall, but it shows 20. The scale decides what a bar is worth.',hint:'Start at the bottom and count in fives.'},
   {ask:'Each square stands for 10. The left bar shows 50 votes for cats. Dogs got 20 fewer. Build the dog bar in the middle.',tool:grid(3,6,[],[3,6,9,12,15]),done:grid(3,6,[10,13,16],[3,6,9,12,15]),yes:'Dogs got 30 votes: 3 squares. The bar is 2 squares shorter, and 2 tens are 20.',hint:'Work out the dog votes first. Then count in tens from the bottom of the middle column.'}],
  predict:{ask:'On a graph, the scale counts 0, 5, 10, 15. A bar is 3 steps tall. What does it show?',right:'15',wrong:'3',why:'Each step stands for 5, so 3 steps stand for 15. Counting steps alone forgets the scale.',look:'Read the numbers on the side first. Find what one step is worth, then read the top of each bar.',goal:'read bar graphs with different scales'},
  guide:{title:'Scale first, bars second',setup:'This graph shows the books 4 classes read. How many more did Blue read than Red?',frames:[
   f('Look at the side numbers first. They go 0, 5, 10. So each step stands for 5 books.',bars(['Red','Blue','Green','Gold'],[15,30,10,25],5,'Books read by four classes'),'1 step = 5 books'),
   f('Follow the top of each bar across to the side. Red read 15 books and Blue read 30.',bars(['Red','Blue','Green','Gold'],[15,30,10,25],5,'Books read by four classes'),'Red 15, Blue 30'),
   f('How many more means the gap between the bars. 30 take away 15 is 15 books.',bars(['Red','Blue'],[15,30],5,'Red and Blue side by side'),'30 − 15 = 15'),
   f('For the total, add all four bars. 15, 30, 10 and 25 make 80 books.',bars(['Red','Blue','Green','Gold'],[15,30,10,25],5,'Books read by four classes'),'15 + 30 + 10 + 25 = 80')]},
  together:{problem:'The graph shows fruit sold at a stall. Find the difference and the total.',tool:bars(['Pear','Kiwi','Plum'],[12,28,20],4,'Fruit sold at a stall'),steps:[
   {text:'Read the side numbers first: 0, 4, 8, 12. So each step is 4 fruit.',math:'1 step = 4'},
   {text:'Find the tallest bar and the shortest bar.',ask:{prompt:'How many more kiwis than pears were sold?',answer:'16',hint:'Read both tops on the side, then take away.',wrong:{'4':'That is the number of steps between them. Each step is 4.','40':'That adds the two. How many more means take away.'}}},
   {text:'Now use every bar.',ask:{prompt:'How many fruit were sold altogether?',answer:'60',hint:'Add the values of the three bars.',wrong:{'15':'That counts the steps. Each step is 4 fruit.','40':'One bar is missing from your total.'}}},
   {text:'There were 60 fruit, and 16 more kiwis than pears.',math:'12 + 28 + 20 = 60'}]},
  trap:{story:'Jun says 4 children chose football, because its bar is 4 steps tall. What went wrong?',tool:bars(['Football','Swim','Run'],[20,15,10],5,'Favourite sports'),right:'He counted steps and forgot that each step is 5 children',wrong:[['He should count the bars','There are 3 bars, one for each sport. That does not tell how many chose one.'],['He should add all the bars','The question is only about football. Look at the side numbers.']],clue:'What number is on the side, level with the top of the football bar?',fix:'The top is level with 20, so 20 children chose football.'},
  explain:{ask:'Explain to a friend how to read a bar on a graph.',say:['First I find what one step on the side is worth.','Then I look straight across from the top of the bar.','I read the number there, not the number of steps.'],tool:bars(['Football','Swim','Run'],[20,15,10],5,'Favourite sports')}},
};
export default lessons;
