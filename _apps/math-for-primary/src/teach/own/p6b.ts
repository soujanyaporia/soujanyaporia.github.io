import type {FigureItem,Pt} from '../../primary/library/figure';
import {polar} from '../../primary/library/figure';
import type {Tool} from '../model';
import {f,draw,list,box,hand,type OwnLessons} from './types';

const bal=(a:number,b:number,c:number,xValue:number):Tool=>({kind:'balance',left:{x:a,n:b},right:{x:0,n:c},xValue});

/** A cuboid seen from the front, the right and the top. */
const cuboid=(l:number,b:number,h:number,labels:[string,string,string],more:FigureItem[]=[]):FigureItem[]=>{const d=b*.5;return [
 {k:'poly',p:box(0,0,l,h),fill:'c'},{k:'poly',p:[[0,h],[d,h+d],[l+d,h+d],[l,h]],fill:'a'},{k:'poly',p:[[l,0],[l+d,d],[l+d,h+d],[l,h]],fill:'b'},
 {k:'side',a:[0,0],b:[l,0],t:labels[0],flip:true},{k:'side',a:[l,0],b:[l+d,d],t:labels[1],flip:true},{k:'side',a:[0,0],b:[0,h],t:labels[2]},...more];};

/* A square with an equilateral triangle outside it, and the line AE. */
const A:Pt=[0,0],B:Pt=[6,0],C:Pt=[6,6],D:Pt=[0,6],E:Pt=[6+3*Math.sqrt(3),3];
const joined=(more:FigureItem[]=[]):FigureItem[]=>[{k:'poly',p:[A,B,C,D],fill:'c'},{k:'poly',p:[B,E,C],fill:'b'},{k:'line',p:[A,E]},
 {k:'text',at:A,t:'A',dx:-12,dy:-10},{k:'text',at:B,t:'B',dy:-18},{k:'text',at:C,t:'C',dy:16},{k:'text',at:D,t:'D',dx:-12,dy:10},{k:'text',at:E,t:'E',dx:16},...more];
const marks:FigureItem[]=[{k:'equal',a:A,b:B},{k:'equal',a:B,b:C},{k:'equal',a:B,b:E},{k:'equal',a:C,b:E},{k:'equal',a:C,b:D},{k:'equal',a:D,b:A}];

/* A rhombus with an equilateral triangle outside it, and the line AE. */
const R1:Pt=[0,0],R2:Pt=[6,0],R3=polar(R2,6,110),R4=polar(R1,6,110),R5=polar(R2,6,50);
const kite:Tool=draw('Rhombus ABCD with equilateral triangle BEC on side BC. Angle ABC is 70 degrees. A line joins A to E.',[{k:'poly',p:[R1,R2,R3,R4],fill:'a'},{k:'poly',p:[R2,R5,R3],fill:'b'},{k:'line',p:[R1,R5]},
 {k:'angle',at:R2,a:R1,b:R3,t:'70°'},{k:'text',at:R1,t:'A',dx:-12,dy:-10},{k:'text',at:R2,t:'B',dy:-18},{k:'text',at:R3,t:'C',dy:16},{k:'text',at:R4,t:'D',dx:-12,dy:10},{k:'text',at:R5,t:'E',dx:16}]);

/* An equilateral triangle inside a square. */
const G:Pt=[6-3*Math.sqrt(3),3];
const inside:Tool=draw('Square ABCD with equilateral triangle BEC inside it, on side BC. A line joins A to E.',[{k:'poly',p:[A,B,C,D],fill:'c'},{k:'poly',p:[B,C,G],fill:'b'},{k:'line',p:[A,G]},
 {k:'text',at:A,t:'A',dx:-12,dy:-10},{k:'text',at:B,t:'B',dx:12,dy:-10},{k:'text',at:C,t:'C',dx:12,dy:10},{k:'text',at:D,t:'D',dx:-12,dy:10},{k:'text',at:G,t:'E',dx:-16,dy:6}]);

/* Circle pictures. */
const ring=(more:FigureItem[]):FigureItem[]=>[{k:'circle',c:[0,0],r:21,fill:'c'},{k:'dot',at:[0,0]},...more];
const slices=():FigureItem[]=>{const r=21,w=2*r*Math.sin(Math.PI/16),h=r*Math.cos(Math.PI/16);return Array.from({length:8},(_,i):FigureItem[]=>[
 {k:'sector',c:[i*w,0],r,from:78.75,to:101.25,fill:'c'},{k:'sector',c:[i*w+w/2,h],r,from:258.75,to:281.25,fill:'b'}]).flat();};
const semi=(r:number,more:FigureItem[]):FigureItem[]=>[{k:'sector',c:[0,0],r,from:0,to:180,fill:'c'},{k:'dot',at:[0,0]},...more];
const quarter=(r:number,more:FigureItem[]):FigureItem[]=>[{k:'sector',c:[0,0],r,from:0,to:90,fill:'a'},...more];

/* A rectangle with a half circle cut out of its right side. */
const bite=(more:FigureItem[]=[]):Tool=>draw('A rectangle 20 cm long and 14 cm wide. A semicircle of diameter 14 cm is cut out of one short side.',[{k:'outline',start:[0,0],to:[{p:[20,0]},{p:[20,14],r:7,cw:true},{p:[0,14]}],fill:'c'},
 {k:'side',a:[0,0],b:[20,0],t:'20 cm',flip:true},{k:'side',a:[0,0],b:[0,14],t:'14 cm'},{k:'line',p:[[20,0],[20,14]],dash:true},...more]);

/** Columns of blocks, one for each name. */
const columns=(label:string,names:string[],values:number[],level?:number):Tool=>draw(label,[
 ...values.flatMap((v,i):FigureItem[]=>{const x=i*3;return [...Array.from({length:v},(_,k):FigureItem=>({k:'poly',p:box(x,k,2,1),fill:'c',thin:true})),{k:'line',p:[[x,0],[x+2,0]]},{k:'text',at:[x+1,0],t:names[i],dy:-16},{k:'text',at:[x+1,v],t:String(v),dy:14}];}),
 ...(level===undefined?[]:[{k:'line',p:[[-.5,level],[values.length*3-.5,level]],dash:true} as FigureItem])]);

/* Hands-on models for `play`. */
const slide=(min:number,max:number,step:number,value:number,unit?:string):Tool=>hand({mode:'slide',min,max,step,value,...(unit?{unit}:{})});
const sort=(bins:string[],cards:string[],at?:number[]):Tool=>hand({mode:'sort',bins,cards,at:at??cards.map(()=>null)});
const grid=(w:number,h:number,on:number[],fixed?:number[]):Tool=>hand({mode:'grid',w,h,on,...(fixed?{fixed}:{})});
const slices12=(shaded:number):Tool=>hand({mode:'cut',shape:'circle',parts:12,shaded,lockParts:true});
/** Squares that stand on the bottom of a grid, one column for each height. */
const towers=(w:number,h:number,heights:number[],from=0):number[]=>heights.flatMap((v,c)=>Array.from({length:v},(_,k)=>(h-1-k)*w+c+from));
/** Every shaded square, the given ones too. */
const shaded=(t:Tool):number[]|null=>t.kind==='hands'&&t.mode==='grid'?[...t.on,...(t.fixed??[])]:null;
const level=(w:number,each:number)=>(t:Tool)=>{const on=shaded(t);return !!on&&Array.from({length:w},(_,c)=>on.filter(i=>i%w===c).length).every(n=>n===each);};
/** One solid rectangle of the given sides, either way round. */
const rectangle=(w:number,a:number,b:number)=>(t:Tool)=>{const on=shaded(t);if(!on||on.length!==a*b)return false;const xs=on.map(i=>i%w),ys=on.map(i=>Math.floor(i/w)),x=Math.max(...xs)-Math.min(...xs)+1,y=Math.max(...ys)-Math.min(...ys)+1;return x===a&&y===b||x===b&&y===a;};
/** 3 full rows of 6 and 2 more. */
const boxesOfSix=(t:Tool)=>{const on=shaded(t);if(!on)return false;return [0,1,2,3].map(r=>on.filter(i=>Math.floor(i/8)===r).length).sort((a,b)=>b-a).join()==='6,6,6,2';};
/* A 4 by 3 rectangle of squares, and the squares on its sides that are not corners. */
const slab=[7,8,9,10,13,14,15,16,19,20,21,22],sides=[8,9,13,16,20,21];
const notched=(t:Tool)=>{const on=shaded(t);return !!on&&on.length===11&&on.every(i=>slab.includes(i))&&sides.some(i=>!on.includes(i));};

const lessons:OwnLessons={
'p6s-alg-04':{
  play:[
   {ask:'Each row is a box holding y squares, and y is 6. Shade 3y + 2: 3 boxes and 2 loose squares.',tool:grid(8,4,[]),done:grid(8,4,[0,1,2,3,4,5,8,9,10,11,12,13,16,17,18,19,20,21,24,25]),goal:boxesOfSix,yes:'3y means 3 boxes of 6, which is 18. The 2 loose squares make 20. It never meant the digits 3 and 6 side by side.',hint:'Fill 3 rows with 6 squares each. Put the 2 loose squares on the next row.'},
   {ask:'Now a is 5. Which expressions are worth 15?',tool:sort(['Worth 15','Not 15'],['3a','a + 10','2a + 3','4a − 5','a + 3']),done:sort(['Worth 15','Not 15'],['3a','a + 10','2a + 3','4a − 5','a + 3'],[0,0,1,0,1]),yes:'3a, a + 10 and 4a − 5 all make 15 when a is 5. Different expressions can have the same value for one number.',hint:'Put 5 where the a is. A number next to a means multiply.'},
   {ask:'b is 9. Drag the marker to the value of 40 − 3b.',tool:slide(0,40,1,40),done:slide(0,40,1,13),yes:'3b is 3 times 9, which is 27. Taking 27 from 40 leaves 13. Multiply first, then subtract.',hint:'Work out what 3b is worth first. Then go back that far from 40.'}],
 outcome:'work out the value of an expression when you are told what the letter stands for',
 warm:{link:'An expression mixes multiplying and adding. You already know which to do first.',ask:'What is 4 × 7 + 3?',answer:'31',clue:'Multiply before you add.',then:'4 × 7 = 28, then 28 + 3 = 31.'},
 predict:{ask:'Each box holds y pens. There are 4 boxes and 3 loose pens. If y is 5, what does 4y mean?',right:'4 groups of 5',wrong:'The number 45',why:'4y means 4 times y. With y as 5, that is 4 × 5 = 20, not the digits 4 and 5 side by side.',look:'A number next to a letter means multiply. Put the value where the letter is, then calculate.',goal:'put a value into an expression and work it out'},
 guide:{title:'Swap the letter for its number',setup:'4 boxes each hold y pens. There are 3 more pens. How many pens are there when y = 5?',frames:[
  f('Here are 4 boxes and 3 loose pens. Each box holds y pens, so we write 4 y plus 3.',list(['Box','Box','Box','Box','Loose'],[['y','y','y','y',3]],'4 boxes and 3 loose pens'),'4y + 3'),
  f('Now we are told that y is 5. Put 5 in every box. 4 y means 4 times 5. It does not mean 45.',list(['Box','Box','Box','Box','Loose'],[[5,5,5,5,3]],'Each box holds 5 pens'),'4 × 5 + 3'),
  f('Multiply first. The 4 boxes hold 20 pens.',{kind:'groups',groups:4,size:5},'4 × 5 = 20'),
  f('Then add the 3 loose pens. There are 23 pens altogether.',{kind:'bar',whole:23,parts:[20,3],labels:['in boxes','loose']},'20 + 3 = 23')]},
 together:{problem:'Find the value of 30 − 2m when m = 8.',steps:[
  {text:'Write the expression again with 8 in place of m. 2m means 2 times m, so we write the times sign.',math:'30 − 2 × 8'},
  {text:'Multiplying comes before taking away.',ask:{prompt:'What is 2 × 8?',answer:'16',hint:'Two groups of 8.',wrong:{'28':'28 is the digits side by side. 2m means 2 times 8.','10':'2m means 2 times m, not 2 plus m.'}}},
  {text:'So 2m is worth 16. Only now do we take it from 30.',ask:{prompt:'What is the value of 30 − 2m?',answer:'14',hint:'Start at 30 and take away the value of 2m.',wrong:{'224':'You took 2 from 30 first. Multiply before you take away.'}}},
  {text:'The value is 14. We put the number in, multiplied, then subtracted.',math:'30 − 16 = 14'}]},
 trap:{story:'Priya finds the value of 5k + 2 when k = 3. She writes 53 + 2 = 55. What went wrong?',right:'She put the 3 beside the 5 instead of multiplying 5 by 3.',wrong:[['She should have added 5, 3 and 2.','5k is not 5 plus k. It means 5 lots of k.'],['She should have added 3 and 2 first.','Multiplying comes before adding, so 5k is worked out first.']],clue:'What does a number written next to a letter tell you to do?',fix:'5k + 2 = 5 × 3 + 2 = 15 + 2 = 17.'},
 explain:{ask:'Explain to a younger child how to find the value of 4y + 3 when y = 5.',say:['4y means 4 groups of y.','I swap y for 5, so I get 4 times 5, which is 20.','Then I add the 3 and get 23.'],tool:{kind:'groups',groups:4,size:5}},
},
'p6s-alg-05':{
  play:[
   {ask:'Each x box hides the same number. Take 1 counter off the left side only, then look at the scale.',tool:bal(2,3,11,4),done:bal(2,2,11,4),goal:(t)=>t.kind==='balance'&&t.left.n===2&&t.right.n===11,yes:'The scale tips. The two sides were equal, and now one has less than the other.',hint:'Press the button that takes from the left only, just once.'},
   {ask:'Get 1 x box alone on the left, and keep the scale level all the way.',tool:bal(2,3,11,4),done:bal(1,0,4,4),goal:(t)=>t.kind==='balance'&&t.left.x===1&&t.left.n===0&&t.right.x===0&&t.right.n===4,yes:'Take 3 from both sides, then split both sides into 2 groups. 1 box balances 4 counters, so x = 4.',hint:'Clear the loose counters from both sides first. Then split. If the scale has tipped, press Check twice to see the way.'},
   {ask:'A new scale shows 3x + 4 = 19. What is 1 box worth? Get it alone and level.',tool:bal(3,4,19,5),done:bal(1,0,5,5),goal:(t)=>t.kind==='balance'&&t.left.x===1&&t.left.n===0&&t.right.x===0&&t.right.n===5,yes:'First 3x = 15, then x = 5. Undo the adding first, then undo the times.',hint:'Which counters are not in a box? Remove them from both sides, then share.'}],
 outcome:'solve an equation such as 4x + 3 = 19 and check your answer',
 warm:{link:'Solving an equation means finding a hidden number. Start with one step.',ask:'□ × 3 = 24. What number does □ stand for?',answer:'8',clue:'Think of division, the opposite of multiplying.',then:'24 ÷ 3 = 8.'},
 predict:{ask:'4 bags and 3 counters balance 19 counters. What can we do first and keep it level?',right:'Take 3 counters from both sides',wrong:'Take 3 counters from the bags side only',why:'A balance stays level only when both sides lose the same amount. Taking from one side tips it.',look:'Whatever you do to one side, do to the other. First remove the loose number, then share.',goal:'solve an equation step by step'},
 guide:{title:'Keep the balance level',setup:'4x + 3 = 19. What is x?',frames:[
  f('4 bags and 3 loose counters balance 19 counters. Each bag holds x counters. We want to find x.',bal(4,3,19,4),'4x + 3 = 19'),
  f('First get the bags on their own. Take 3 counters from both sides. The scale stays level.',bal(4,0,16,4),'4x = 16'),
  f('Now 4 equal bags balance 16 counters. Share both sides into 4 equal groups. One bag balances 4 counters.',bal(1,0,4,4),'x = 16 ÷ 4 = 4'),
  f('Check in the first equation. 4 bags of 4 make 16, and 3 more make 19. Both sides match.',bal(4,3,19,4),'4 × 4 + 3 = 19')]},
 together:{problem:'Solve 3x + 5 = 26.',tool:bal(3,5,26,7),steps:[
  {text:'The 5 loose counters are in the way, so take 5 from both sides first.',math:'3x + 5 − 5 = 26 − 5',tool:bal(3,5,26,7)},
  {text:'Both sides have lost 5 counters.',tool:bal(3,0,21,7),math:'3x = 21'},
  {text:'3 equal bags balance the counters that are left.',ask:{prompt:'What is x?',answer:'7',hint:'Share the counters on the right into 3 equal groups.',wrong:{'18':'3x means 3 times x. Divide by 3, do not take away 3.','63':'Undo “times 3” by dividing, not multiplying.'}}},
  {text:'So x is 7. Now test it in the first equation.',math:'3 × 7 + 5',ask:{prompt:'What does the left side come to?',answer:'26',hint:'Multiply 3 by 7, then add 5.',wrong:{'15':'3 × 7 means 3 lots of 7, not 3 plus 7. Then add 5.','36':'Multiply before you add. Do 3 × 7 first.'}}},
  {text:'It matches the right side, so x = 7 is correct.',math:'3 × 7 + 5 = 26'}]},
 trap:{story:'Arun solves 2x + 7 = 19. He writes 2x = 19 + 7 = 26, so x = 13. What went wrong?',right:'He added 7 to the right side but removed it from the left.',wrong:[['He should have divided 19 by 7.','7 is added to 2x, so we undo it by taking 7 away.'],['He should not have divided 26 by 2.','Dividing by 2 is right. Look at the step before it.']],clue:'Put 13 back into the first equation. Then look at what happened to each side.',fix:'Take 7 from both sides: 2x = 12, so x = 6. Check: 2 × 6 + 7 = 19.'},
 explain:{ask:'Use the balance to explain to a friend how to solve 4x + 3 = 19.',say:['I take 3 from both sides, so 4 bags balance 16.','Then I share both sides into 4 groups.','One bag is 4, and 4 times 4 plus 3 is 19.'],tool:bal(4,3,19,4)},
},
'p6s-vol-01':{
  play:[
   {ask:'This bar is 24 cm³ of cubes in a cuboid 3 cm high. Cut it into its layers and shade 1 layer.',tool:hand({mode:'cut',shape:'bar',parts:1,shaded:0}),done:hand({mode:'cut',shape:'bar',parts:3,shaded:1}),yes:'3 cm high means 3 equal layers. Each layer has 24 ÷ 3 = 8 cubes, so the base area is 8 cm².',hint:'Each layer is 1 cm thick. How many layers fit in 3 cm?'},
   {ask:'One layer of another cuboid has 20 cubes. It is 5 cm long. Shade its base.',tool:grid(8,6,[]),done:grid(8,6,[0,1,2,3,4,8,9,10,11,12,16,17,18,19,20,24,25,26,27,28]),goal:rectangle(8,5,4),yes:'The base needs 4 rows of 5. So the breadth is 20 ÷ 5 = 4 cm. You found an edge from an area.',hint:'Shade rows of 5 squares, one under another, until there are 20.'},
   {ask:'A cuboid holds 72 cm³. It is 6 cm long and 4 cm wide. Drag the marker to its height.',tool:slide(0,12,1,0,'cm'),done:slide(0,12,1,3,'cm'),yes:'One layer is 6 × 4 = 24 cubes. 72 cubes make 3 layers, so the height is 3 cm.',hint:'How many cubes cover the base once? How many of those layers make 72?'}],
 outcome:'find a missing edge or base area of a cuboid when you know its volume',
 warm:{link:'Volume comes from multiplying three edges. Go forwards once before going backwards.',ask:'A cuboid is 5 cm long, 3 cm wide and 2 cm high. What is its volume in cm³?',answer:'30',clue:'Multiply length, breadth and height.',then:'5 × 3 × 2 = 30 cm³.'},
 predict:{ask:'This cuboid holds 84 cm³ and is 3 cm high. How can we find the area of its base?',right:'Share the 84 into 3 equal layers',wrong:'Multiply 84 by 3',why:'The volume is made of 3 equal layers, so one layer is 84 ÷ 3. Multiplying would make it far bigger than the whole cuboid.',look:'Volume is three edges multiplied. Divide the volume by what you already know.',goal:'find a missing part of a cuboid from its volume'},
 guide:{title:'Undo the multiplying',setup:'A cuboid has volume 84 cm³, height 3 cm and length 7 cm. Find its base area and breadth.',frames:[
  f('This cuboid holds 84 one-centimetre cubes. It is 3 centimetres high and 7 centimetres long.',draw('A cuboid 7 cm long, 3 cm high, breadth unknown, volume 84 cm cubed.',cuboid(7,4,3,['7 cm','?','3 cm']))),
  f('3 centimetres high means 3 equal layers. Divide 84 by 3. Each layer has 28 cubes, so the base area is 28 square centimetres.',{kind:'bar',whole:84,parts:[28,28,28],labels:['layer 1','layer 2','layer 3']},'84 ÷ 3 = 28 cm²'),
  f('Now look down on one layer. Its rows are 7 cubes long. 28 cubes make 4 rows.',{kind:'array',rows:4,cols:7},'28 ÷ 7 = 4'),
  f('The breadth is 4 centimetres. Check by multiplying all three edges. We get 84 again.',draw('A cuboid 7 cm long, 4 cm wide and 3 cm high.',cuboid(7,4,3,['7 cm','4 cm','3 cm'])),'7 × 4 × 3 = 84')]},
 together:{problem:'A cuboid has volume 90 cm³. It is 6 cm long and 3 cm wide. Find its height.',tool:draw('A cuboid 6 cm long and 3 cm wide with unknown height.',cuboid(6,3,5,['6 cm','3 cm','?'])),steps:[
  {text:'We know the length and breadth, so first find how many cubes fit in one layer on the base.',math:'6 × 3 = 18',tool:{kind:'array',rows:3,cols:6}},
  {text:'Every layer holds 18 cubes, and all the layers together hold 90.',ask:{prompt:'How many layers are there?',answer:'5',hint:'How many 18s are in 90?',wrong:{'15':'You divided by the length only. Divide by the whole layer of 18.','72':'Layers are equal groups, so divide, do not take away.'}}},
  {text:'Each layer is 1 cm thick, so 5 layers make a height of 5 cm. A second cuboid also holds 90 cm³, but it is only 3 cm high.'},
  {text:'Its length and breadth are both hidden, yet we can still find its base.',ask:{prompt:'What is the base area of the second cuboid in cm²?',answer:'30',hint:'3 cm high means 3 equal layers.',wrong:{'270':'The layers share the volume, so divide by 3.','87':'Layers are equal groups, so divide, do not take away.'}}},
  {text:'Its base area is 30 cm², because 3 layers of 30 make 90.',math:'30 × 3 = 90'}]},
 trap:{story:'Mei Ling knows a cuboid has volume 96 cm³ and height 4 cm. She says the base area is 96 × 4 = 384 cm². What went wrong?',right:'She multiplied, but she needed to split the volume into 4 layers.',wrong:[['She should have taken 4 from 96.','The layers are equal groups. We share by dividing, not subtracting.'],['She should have divided 96 by 3.','There is no 3 here. The height tells us the number of layers.']],clue:'Can one layer hold more cubes than the whole cuboid?',fix:'Base area = 96 ÷ 4 = 24 cm². Check: 24 × 4 = 96.'},
 explain:{ask:'Explain to a friend how to find a missing edge when you know the volume.',say:['Volume is length times breadth times height.','I multiply the two edges I know to get one face.','Then I divide the volume by that area.'],tool:draw('A cuboid 7 cm by 4 cm by 3 cm.',cuboid(7,4,3,['7 cm','4 cm','3 cm']))},
},
'p6s-vol-02':{
  play:[
   {ask:'Water in a tank has a base area of 20 cm². Drag to the volume when the water is 3 cm high.',tool:slide(0,200,20,0,'cm³'),done:slide(0,200,20,60,'cm³'),yes:'Each 1 cm of height adds another 20 cm³. So the volume is base area × height: 20 × 3 = 60.',hint:'Each step on the line is one more layer of water.'},
   {ask:'24 cm³ of water must stand 4 cm high. Shade a base that does this.',tool:grid(6,4,[]),done:grid(6,4,[0,1,2,6,7,8]),goal:(t)=>shaded(t)?.length===6,yes:'The base area is 6 cm², because 6 × 4 = 24. Volume ÷ height gives the base area.',hint:'4 equal layers share the 24 cubes. How many squares does 1 layer cover?'},
   {ask:'4 tanks each get 600 cm³ of water. Order them by how high the water stands.',tool:hand({mode:'order',cards:['Base 100 cm²','Base 50 cm²','Base 200 cm²','Base 150 cm²'],ends:['Lowest water','Highest water']}),done:hand({mode:'order',cards:['Base 200 cm²','Base 150 cm²','Base 100 cm²','Base 50 cm²'],ends:['Lowest water','Highest water']}),yes:'The heights are 3, 4, 6 and 12 cm. With the same water, a bigger base means a lower height.',hint:'Think how much one 1 cm layer holds in each tank.'}],
 outcome:'use volume = base area × height to find whichever one of the three is missing',
 warm:{link:'A base is a rectangle. Work back from its area first.',ask:'A rectangle has area 24 cm² and length 6 cm. What is its breadth in cm?',answer:'4',clue:'6 times what makes 24?',then:'24 ÷ 6 = 4 cm.'},
 predict:{ask:'The same water is poured into a tank with a smaller base. What happens to the water height?',right:'It gets higher',wrong:'It stays the same',why:'The amount of water has not changed. Each layer is now smaller, so more layers are needed.',look:'Picture layers on the base. Volume equals one base area times the height.',goal:'link volume, base area and height'},
 guide:{title:'Layers on a base',setup:'2400 cm³ of water is in a tank with a base 20 cm by 15 cm. How high is the water?',frames:[
  f('This tank has a base 20 centimetres by 15 centimetres. It holds 2400 cubic centimetres of water.',draw('A tank with base 20 cm by 15 cm and water of unknown height.',cuboid(20,15,8,['20 cm','15 cm','?']))),
  f('First find the base area. 20 times 15 is 300 square centimetres. So each layer 1 centimetre high holds 300 cubic centimetres.',draw('The base, a rectangle 20 cm by 15 cm, with area 300 square cm.',[{k:'poly',p:box(0,0,20,15),fill:'a'},{k:'text',at:[10,7.5],t:'300 cm²'},{k:'side',a:[0,0],b:[20,0],t:'20 cm',flip:true},{k:'side',a:[0,0],b:[0,15],t:'15 cm'}]),'20 × 15 = 300 cm²'),
  f('How many layers of 300 make 2400? There are 8, so the water is 8 centimetres high.',draw('Eight layers stacked, each holding 300 cubic cm.',[...Array.from({length:8},(_,i):FigureItem[]=>[{k:'poly',p:box(0,i*2,14,2),fill:i%2?'a':'c'},{k:'text',at:[7,i*2+1],t:'300 cm³'}]).flat(),{k:'side',a:[0,0],b:[0,16],t:'8 cm'}]),'2400 ÷ 300 = 8 cm'),
  f('Pour it into a tank with base area 200 square centimetres. The volume stays 2400, so the water rises to 12 centimetres.',list(['Base area','Height','Volume'],[['300 cm²','8 cm','2400 cm³'],['200 cm²','12 cm','2400 cm³']],'Same water, different bases'),'2400 ÷ 200 = 12 cm')]},
 together:{problem:'A cuboid has volume 1440 cm³ and a base 16 cm by 10 cm. Find its height.',tool:draw('A cuboid with base 16 cm by 10 cm and unknown height.',cuboid(16,10,9,['16 cm','10 cm','?'])),steps:[
  {text:'Find the base area first, because it tells us how much one 1 cm layer holds.',math:'16 × 10 = 160 cm²'},
  {text:'The whole cuboid is made of equal layers of 160 cm³.',ask:{prompt:'What is the height?',answer:'9',unit:'cm',hint:'Divide the volume by the base area.',wrong:{'90':'You divided by 16 only. Divide by the whole base area, 160.','144':'You divided by 10 only. Divide by the whole base area, 160.'}}},
  {text:'The height is 9 cm. Now keep the height and make the volume 1800 cm³.'},
  {text:'This time the base area is the missing one.',ask:{prompt:'A cuboid has volume 1800 cm³ and height 9 cm. What is its base area in cm²?',answer:'200',hint:'Share the volume among 9 layers.',wrong:{'16200':'The 9 layers share the volume, so divide.','1791':'Layers are equal groups, so divide, do not take away.'}}},
  {text:'Each of the 9 layers holds 200 cm³, so the base area is 200 cm².',math:'200 × 9 = 1800'}]},
 trap:{story:'Hafiz finds the height of a cuboid with volume 360 cm³ and base 12 cm by 5 cm. He says 360 ÷ 12 = 30 cm. What went wrong?',right:'He divided by one edge instead of the base area.',wrong:[['He should have multiplied 360 by 12.','The height is one part of the volume, so we divide.'],['He should have added 12 and 5 first.','A base area comes from multiplying its two edges.']],clue:'What does one whole layer of this cuboid hold?',fix:'Base area = 12 × 5 = 60 cm². Height = 360 ÷ 60 = 6 cm.'},
 explain:{ask:'Explain to a friend why the water is higher in the tank with the smaller base.',say:['Volume is base area times height.','The water stays the same amount.','A smaller base holds less in each layer, so there must be more layers.'],tool:list(['Base area','Height','Volume'],[['300 cm²','8 cm','2400 cm³'],['200 cm²','12 cm','2400 cm³']],'Same water, different bases')},
},
'p6s-vol-03':{
  play:[
   {ask:'Use exactly 36 small squares to shade one big square.',tool:grid(8,7,[]),done:grid(8,7,[0,1,2,3,4,5,8,9,10,11,12,13,16,17,18,19,20,21,24,25,26,27,28,29,32,33,34,35,36,37,40,41,42,43,44,45]),goal:rectangle(8,6,6),yes:'Each side is 6, because 6 × 6 = 36. 6 is the square root of 36.',hint:'A square has as many rows as it has squares in each row.'},
   {ask:'A cube holds 343 cm³. Test numbers and drag the marker to its edge.',tool:slide(0,12,1,0,'cm'),done:slide(0,12,1,7,'cm'),yes:'7 × 7 × 7 = 343. The edge is the number used 3 times, called the cube root.',hint:'Try 5 used 3 times. Is that too small or too big?'},
   {ask:'Which numbers can be the area of a square, and which the volume of a cube? Use whole-number edges.',tool:sort(['Square area','Cube volume'],['49','8','81','27','100','1000']),done:sort(['Square area','Cube volume'],['49','8','81','27','100','1000'],[0,1,0,1,0,1]),yes:'49, 81 and 100 are one number used twice. 8, 27 and 1000 are one number used 3 times.',hint:'For each card, look for a number times itself. If there is none, try using a number 3 times.'}],
 outcome:'find the edge of a square from its area, and of a cube from its volume',
 warm:{link:'You will work backwards from an area. First go forwards.',ask:'What is the area of a square with side 9 cm, in cm²?',answer:'81',clue:'A square has two equal edges to multiply.',then:'9 × 9 = 81 cm².'},
 predict:{ask:'A square has area 25 cm². Which side length fits?',right:'5 cm, because 5 × 5 = 25',wrong:'12.5 cm, because 25 ÷ 2 = 12.5',why:'The two sides are multiplied, not added. 12.5 × 12.5 is far bigger than 25.',look:'For a square, find a number used twice. For a cube, find a number used three times. Then multiply to check.',goal:'work back from area or volume to an edge'},
 together:{problem:'A cube has volume 125 cm³. Find its edge, then the area of one face.',tool:draw('A cube with volume 125 cm cubed and unknown edge.',cuboid(5,5,5,['?','?','?'])),steps:[
  {text:'All three edges are equal, so we need one number used three times. Try 4 first.',math:'4 × 4 × 4 = 64'},
  {text:'64 is too small, so the edge is longer than 4 cm.',ask:{prompt:'What is the edge of the cube?',answer:'5',unit:'cm',hint:'Try the next whole number, three times.',wrong:{'25':'25 is the area of one face. We need one edge.'}}},
  {text:'The edge is the cube root of 125. Every face is a square with that edge.',ask:{prompt:'What is the area of one face in cm²?',answer:'25',hint:'Multiply two edges.',wrong:{'10':'That is 5 plus 5. Area multiplies the two edges.','150':'That is all 6 faces. We want only one.'}}},
  {text:'The face is 25 cm². Five such layers fill the cube.',math:'25 × 5 = 125'}]},
 trap:{story:'Jun says a cube with volume 216 cm³ has an edge of 72 cm, because 216 ÷ 3 = 72. What went wrong?',right:'He shared by 3, but the edge is used three times in a multiplication.',wrong:[['He should have divided 216 by 6.','6 is the number of faces. It does not undo multiplying three edges.'],['He should have multiplied 216 by 3.','An edge is much shorter than the volume number, so this goes the wrong way.']],clue:'Try building a cube with his edge. How much would it hold?',fix:'6 × 6 × 6 = 216, so the edge is 6 cm.'},
 explain:{ask:'Explain to a friend the difference between a square root and a cube root.',say:['A square root is the side of a square, used twice to make the area.','A cube root is the edge of a cube, used three times to make the volume.','5 is the square root of 25, and 4 is the cube root of 64.'],tool:draw('A cube with every edge 4 cm.',cuboid(4,4,4,['4 cm','4 cm','4 cm']))},
},
'p6s-shape-01':{
  play:[
   {ask:'Each slice is 30°. A square corner and an equilateral triangle corner sit side by side. Shade both.',tool:slices12(0),done:slices12(5),yes:'90° + 60° = 150°, which is 5 slices. A straight line needs 6 slices, so this is not straight.',hint:'A square corner is 90° and each corner of an equilateral triangle is 60°. Count in 30s.'},
   {ask:'Now the 60° triangle corner is inside the square corner. Shade the part of the square corner left over.',tool:slices12(0),done:slices12(1),yes:'90° − 60° = 30°. Inside a corner you take away, and outside you add.',hint:'Start with the 3 slices of a square corner. How many does the triangle cover?'},
   {ask:'These facts help you hunt for angles. Sort them.',tool:sort(['True','False'],['Square: 4 equal sides','Rhombus: every angle is 90°','Rhombus: 4 equal sides','Trapezium: 1 pair of parallel sides','Equilateral triangle: each angle 60°']),done:sort(['True','False'],['Square: 4 equal sides','Rhombus: every angle is 90°','Rhombus: 4 equal sides','Trapezium: 1 pair of parallel sides','Equilateral triangle: each angle 60°'],[0,1,0,0,0]),yes:'A rhombus has 4 equal sides, but its angles need not be 90°. Use only what the shape really promises.',hint:'Picture a rhombus that leans over. Look at its corners and its sides.'}],
 outcome:'find an unknown angle where two shapes are joined, using their equal sides and angles',
 warm:{link:'Joined shapes often hide a triangle. Recall its angle sum.',ask:'Two angles of a triangle are 70° and 60°. What is the third angle in degrees?',answer:'50',clue:'All three angles make 180°.',then:'180 − 70 − 60 = 50°.'},
 predict:{ask:'ABCD is a square and BEC is an equilateral triangle. How big is angle ABE altogether?',right:'90° + 60°',wrong:'180°, because it looks almost straight',why:'Angle ABE is made of a square corner and a triangle corner. They make 150°, so it is not a straight line.',look:'Find each angle inside its own shape. Then look for equal sides that join into a new triangle.',goal:'find angles in joined shapes'},
 guide:{title:'Two shapes, one hidden triangle',setup:'ABCD is a square. BEC is an equilateral triangle. Find angle BAE.',frames:[
  f('ABCD is a square. BEC is an equilateral triangle. The line A E is already drawn. We want angle B A E.',draw('A square joined to an equilateral triangle, with a line from A to E.',joined())),
  f('At corner B, two angles meet. The square gives 90 degrees and the triangle gives 60 degrees.',draw('Angle ABC is 90 degrees and angle CBE is 60 degrees.',joined([{k:'angle',at:B,a:A,b:C,right:true},{k:'angle',at:B,a:C,b:E,t:'60°'}])),'90° + 60° = 150°'),
  f('Both shapes share side B C. So A B equals B C, and B C equals B E. That makes A B equal to B E.',draw('All the sides of the square and triangle are equal.',joined(marks)),'AB = BE'),
  f('So triangle A B E is isosceles. Its two base angles are equal and share the other 30 degrees.',draw('Triangle ABE has 150 degrees at B and two equal angles at A and E.',joined([...marks,{k:'angle',at:B,a:A,b:E,t:'150°',far:22}])),'180° − 150° = 30°'),
  f('Half of 30 degrees is 15. So angle B A E is 15 degrees.',draw('Angle BAE is 15 degrees.',joined([...marks,{k:'angle',at:A,a:B,b:E,t:'15°',far:88}])),'30° ÷ 2 = 15°')]},
 together:{problem:'ABCD is a rhombus and BEC is an equilateral triangle. Angle ABC = 70°. Find angle BAE.',tool:kite,steps:[
  {text:'Join the two angles at B. The triangle gives 60° because all its angles are equal.',math:'70° + 60° = 130°',tool:kite},
  {text:'A rhombus has four equal sides, and it shares side BC with the triangle. So AB = BE.',tool:kite},
  {text:'Triangle ABE has two equal sides, so its angles at A and E match.',ask:{prompt:'What is angle BAE in degrees?',answer:'25',hint:'Take angle B from 180°, then split what is left into two equal angles.',wrong:{'50':'That is both equal angles together. Halve it.','65':'Use all of angle ABE, both the rhombus part and the triangle part.'}}},
  {text:'Each base angle is 25°. A rhombus also has parallel sides, so angle DAB and angle ABC make 180°.',ask:{prompt:'What is angle DAE in degrees?',answer:'85',hint:'Find angle DAB first. Then take away angle BAE.',wrong:{'45':'You started from angle ABC. Angle DAB is the one next to it, 110°.','135':'Angle BAE is part of angle DAB, so take it away.'}}},
  {text:'Angle DAB is 110°, and taking away 25° leaves 85°.',math:'110° − 25° = 85°'}]},
 trap:{story:'Kavya sees equilateral triangle BEC drawn inside square ABCD. She says angle ABE = 90° + 60° = 150°. What went wrong?',tool:inside,right:'The triangle is inside the corner, so 60° must be taken from 90°.',wrong:[['An equilateral triangle has angles of 90°.','All three of its angles are equal and make 180°, so each is 60°.'],['The angle at B in the square is 180°.','Each corner of a square is 90°.']],clue:'Is angle ABE bigger or smaller than the square corner in the picture?',fix:'Angle ABE = 90° − 60° = 30°.'},
 explain:{ask:'Explain to a friend why triangle ABE is isosceles.',say:['AB and BC are sides of the same square.','BC and BE are sides of the same equilateral triangle.','So AB equals BE, and the angles opposite them are equal.'],tool:draw('A square joined to an equilateral triangle with equal sides marked.',joined(marks))},
},
'p6s-circle-01':{
  play:[
   {ask:'A wheel 7 cm across rolls one full turn. It travels 22/7 times its width. Drag to the distance.',tool:slide(0,50,1,0,'cm'),done:slide(0,50,1,22,'cm'),yes:'The wheel rolls 22 cm. That is a bit more than 3 widths of 7 cm.',hint:'To find 22/7 of 7, divide by 7 first. Then multiply by 22.'},
   {ask:'Now the wheel is twice as wide, 14 cm across. How far does one turn take it?',tool:slide(0,50,1,22,'cm'),done:slide(0,50,1,44,'cm'),yes:'Twice the diameter gives twice the distance, 44 cm. The distance round is always π × diameter.',hint:'Use the same 22/7, now with 14.'},
   {ask:'A circle has radius 10 cm. Use π = 3.14. What does each calculation find?',tool:sort(['Distance round','Space inside','Neither'],['3.14 × 20','3.14 × 10 × 10','2 × 3.14 × 10','3.14 × 20 × 20']),done:sort(['Distance round','Space inside','Neither'],['3.14 × 20','3.14 × 10 × 10','2 × 3.14 × 10','3.14 × 20 × 20'],[0,1,0,2]),yes:'The edge is π × diameter, or 2 × π × radius. The inside is π × radius × radius. Using the diameter twice is wrong.',hint:'The diameter is 20 and the radius is 10. Which one belongs in each rule?'}],
 outcome:'find the circumference and the area of a circle from its radius or diameter',
 warm:{link:'Circle sums often multiply by 22/7. Practise that first.',ask:'What is 22/7 × 14?',answer:'44',clue:'Divide 14 by 7 first.',then:'14 ÷ 7 = 2, and 2 × 22 = 44.'},
 predict:{ask:'Wrap a string once round this circle. About how many diameters long is the string?',right:'A bit more than 3',wrong:'Exactly 2',why:'Going straight across twice is shorter than going round the curve. The string is about 3.14 diameters long.',look:'Check if you are given the radius or the diameter. Then ask: the edge or the inside?',goal:'find the edge and the inside of a circle'},
 guide:{title:'Round the edge, then the inside',setup:'A round table top has radius 21 cm. Find its circumference and area. Use π = 22/7.',frames:[
  f('The radius goes from the centre to the edge. It is 21 centimetres. The diameter goes right across, so it is 42 centimetres.',draw('A circle with radius 21 cm and diameter 42 cm.',ring([{k:'line',p:[[-21,0],[21,0]]},{k:'line',p:[[0,0],[0,21]]},{k:'side',a:[0,0],b:[0,21],t:'21 cm'},{k:'text',at:[0,-7],t:'diameter 42 cm'}]))),
  f('The distance round is the circumference. It is pi times the diameter. That is 22 sevenths of 42, which is 132 centimetres.',draw('A string 132 cm long, a bit more than 3 diameters of 42 cm.',[{k:'line',p:[[0,0],[132,0]]},...[0,42,84,126,132].map((x):FigureItem=>({k:'line',p:[[x,-4],[x,4]]})),...[21,63,105].map((x):FigureItem=>({k:'text',at:[x,0],t:'42 cm',dy:18})),{k:'text',at:[66,0],t:'132 cm altogether',dy:-24}]),'22/7 × 42 = 132 cm'),
  f('For the inside, cut the circle into thin slices. Turn them up and down. They make a shape very like a rectangle.',draw('Sixteen slices of a circle placed to look like a rectangle.',slices())),
  f('Its long side is half the circumference, 66 centimetres. Its height is the radius, 21 centimetres. So the area is 1386 square centimetres.',draw('A rectangle 66 cm long and 21 cm high.',[{k:'poly',p:box(0,0,66,21),fill:'c'},{k:'side',a:[0,0],b:[66,0],t:'66 cm',flip:true},{k:'side',a:[0,0],b:[0,21],t:'21 cm'}]),'66 × 21 = 1386 cm²'),
  f('That is pi times radius times radius. Use the radius for area, not the diameter.',list(['Want','Rule','Answer'],[['edge','π × diameter','132 cm'],['inside','π × radius × radius','1386 cm²']],'Two different questions'),'22/7 × 21 × 21 = 1386 cm²')]},
 together:{problem:'A wheel has diameter 70 cm. Find its circumference and the area of its face. Use π = 22/7.',tool:draw('A circle with diameter 70 cm.',[{k:'circle',c:[0,0],r:35,fill:'c'},{k:'line',p:[[-35,0],[35,0]]},{k:'text',at:[0,7],t:'70 cm'}]),steps:[
  {text:'We are given the diameter. Halve it now, because area needs the radius.',math:'70 ÷ 2 = 35 cm'},
  {text:'For the distance round, multiply pi by the diameter.',math:'22/7 × 70',ask:{prompt:'What is the circumference in cm?',answer:'220',hint:'Divide 70 by 7, then multiply by 22.',wrong:{'110':'That uses the radius once. Round the edge is pi times the diameter.'}}},
  {text:'The edge is 220 cm. The inside is pi times radius times radius.',math:'22/7 × 35 × 35',ask:{prompt:'What is the area in cm²?',answer:'3850',hint:'Divide one 35 by 7 first.',wrong:{'15400':'You used the diameter. Area uses the radius, 35.','220':'That is the distance round, not the inside.'}}},
  {text:'The area is 3850 cm². Edge is measured in cm and inside in cm².',math:'22 × 5 × 35 = 3850'}]},
 trap:{story:'Siti finds the area of a circle with diameter 14 cm. She writes 22/7 × 14 × 14 = 616 cm². What went wrong?',right:'She used the diameter where the radius is needed.',wrong:[['She should have used 22/7 × 14.','That gives the distance round, not the area.'],['She should have added 14 and 14.','Area of a circle multiplies the radius by itself.']],clue:'Which length runs from the centre to the edge here?',fix:'Radius = 7 cm. Area = 22/7 × 7 × 7 = 154 cm².'},
 explain:{ask:'Use the slices to explain to a friend why the area is pi times radius times radius.',say:['The slices make a shape like a rectangle.','Its length is half the circumference, which is pi times the radius.','Its height is the radius, so I multiply them.'],tool:draw('Sixteen slices of a circle placed to look like a rectangle.',slices())},
},
'p6s-circle-02':{
  play:[
   {ask:'Shade a quarter circle. Then trace round the shaded shape with your finger.',tool:hand({mode:'cut',shape:'circle',parts:4,shaded:0,lockParts:true}),done:hand({mode:'cut',shape:'circle',parts:4,shaded:1,lockParts:true}),yes:'Your finger goes along 1 curve and 2 straight sides. Each straight side is a radius.',hint:'1 quarter is 1 of the 4 equal pieces.'},
   {ask:'Which fact belongs to which shape?',tool:sort(['Semicircle','Quarter circle'],['Curve is half the full circle','Curve is a quarter of it','1 straight side: a diameter','2 straight sides: 2 radii','Area is circle ÷ 2','Area is circle ÷ 4']),done:sort(['Semicircle','Quarter circle'],['Curve is half the full circle','Curve is a quarter of it','1 straight side: a diameter','2 straight sides: 2 radii','Area is circle ÷ 2','Area is circle ÷ 4'],[0,1,0,1,0,1]),yes:'A semicircle has half the curve and a diameter. A quarter circle has a quarter of the curve and 2 radii.',hint:'Picture half a pizza and then a quarter of a pizza.'},
   {ask:'A quarter circle has radius 42 cm. Use π = 22/7. Drag to its whole perimeter.',tool:slide(0,200,1,0,'cm'),done:slide(0,200,1,150,'cm'),yes:'The curve is 66 cm and the 2 radii are 84 cm. The whole way round is 150 cm.',hint:'Find a quarter of the full circumference. Then walk the straight sides too.'}],
 outcome:'find the area and the whole perimeter of a semicircle or a quarter circle',
 warm:{link:'A half circle starts from a whole circle.',ask:'What is the area in cm² of a circle with radius 7 cm? Use π = 22/7.',answer:'154',clue:'Multiply pi by the radius, then by the radius again.',then:'22/7 × 7 × 7 = 154 cm².'},
 predict:{ask:'An ant walks all the way round this half circle. Which parts does it walk on?',right:'The curve and the straight side',wrong:'Only the curve',why:'Perimeter means the whole way round. Without the straight side the shape is not closed.',look:'Trace the whole edge with your finger. Count every curve and every straight side.',goal:'find the area and perimeter of parts of a circle'},
 guide:{title:'The curve is not the whole edge',setup:'A semicircle has radius 14 cm. Find its area and perimeter. Use π = 22/7.',frames:[
  f('This is half a circle with radius 14 centimetres. Its edge has a curve and a straight side.',draw('A semicircle of radius 14 cm.',semi(14,[{k:'side',a:[0,0],b:[14,0],t:'14 cm',flip:true}]))),
  f('The area is half of the whole circle. The whole circle is 616 square centimetres, so the half is 308.',draw('A semicircle of area 308 square cm, half of a circle.',semi(14,[{k:'arc',c:[0,0],r:14,from:180,to:360,dash:true},{k:'text',at:[0,7],t:'308 cm²'},{k:'text',at:[0,-7],t:'other half'}])),'616 ÷ 2 = 308 cm²'),
  f('The curve is half the circumference, 44 centimetres. The straight side is a diameter, 28 centimetres. Walk both: 72 centimetres.',draw('The curve is 44 cm and the straight side is 28 cm.',semi(14,[{k:'side',a:[-14,0],b:[14,0],t:'28 cm',flip:true},{k:'text',at:[0,17],t:'44 cm'}])),'44 + 28 = 72 cm'),
  f('A quarter circle with the same radius has a quarter of the curve, 22 centimetres. Add 2 radii to get 50 centimetres.',draw('A quarter circle with curve 22 cm and two sides of 14 cm.',quarter(14,[{k:'side',a:[0,0],b:[14,0],t:'14 cm',flip:true},{k:'side',a:[0,0],b:[0,14],t:'14 cm'},{k:'text',at:[13,12],t:'22 cm'}])),'22 + 14 + 14 = 50 cm')]},
 together:{problem:'A quarter circle has radius 28 cm. Find its perimeter and area. Use π = 22/7.',tool:draw('A quarter circle of radius 28 cm.',quarter(28,[{k:'side',a:[0,0],b:[28,0],t:'28 cm',flip:true}])),steps:[
  {text:'Start with the curve. It is one quarter of the whole circumference.',math:'22/7 × 56 ÷ 4 = 44 cm'},
  {text:'The edge is closed by two straight sides, and each is a radius.',ask:{prompt:'What is the whole perimeter in cm?',answer:'100',hint:'Add the curve and both straight sides.',wrong:{'44':'That is only the curve. Add the two straight sides.','72':'There are two straight sides, not one.'}}},
  {text:'The perimeter is 100 cm. For area, take a quarter of the whole circle.',math:'22/7 × 28 × 28 = 2464',ask:{prompt:'What is the area of the quarter circle in cm²?',answer:'616',hint:'Split the whole circle into 4 equal parts.',wrong:{'1232':'That is half a circle. A quarter means divide by 4.'}}},
  {text:'The area is 616 cm². Straight sides add to the perimeter, not to the area.',math:'2464 ÷ 4 = 616'}]},
 trap:{story:'Ethan finds the perimeter of a semicircle with radius 35 cm. He writes 22/7 × 70 ÷ 2 = 110 cm. What went wrong?',right:'He left out the straight side.',wrong:[['He should not have halved.','A semicircle has only half of the circle’s curve.'],['He should have used 35 × 35.','Radius times radius is for area, not for distance round.']],clue:'Trace the shape. Do you get back to the start on the curve alone?',fix:'110 + 70 = 180 cm.'},
 explain:{ask:'Explain to a friend why the perimeter of a semicircle is more than half the circumference.',say:['Half the circumference is only the curve.','The shape also has a straight side, which is the diameter.','I add both to go all the way round.'],tool:draw('A semicircle of radius 14 cm.',semi(14,[{k:'side',a:[-14,0],b:[14,0],t:'28 cm',flip:true},{k:'text',at:[0,17],t:'44 cm'}]))},
},
'p6s-circle-03':{
  play:[
   {ask:'A half circle sits on top of a rectangle. Which lines do you walk along to go round the outside?',tool:sort(['Outside edge','Inside'],['Curve on top','Left side','Right side','Bottom side','Dashed joining line']),done:sort(['Outside edge','Inside'],['Curve on top','Left side','Right side','Bottom side','Dashed joining line'],[0,0,0,0,1]),yes:'The dashed line is inside the shape. It helps you split the area, but it is not part of the perimeter.',hint:'Draw the shape in the air. Which line do you never touch?'},
   {ask:'Take away 1 square so that the area gets smaller but the outside edge gets longer.',tool:grid(6,5,slab),done:grid(6,5,slab.filter(i=>i!==8)),goal:notched,yes:'The area fell from 12 to 11, but the perimeter grew from 14 to 16. A cut can add edge.',hint:'Try a square on a side, not at a corner. Count the edges before and after.'},
   {ask:'To find the area of each new shape, do you add the curved part or take it away?',tool:sort(['Add it','Take it away'],['Half circle stuck on top','Half circle cut from a side','Quarter circle joined on','Circle punched out']),done:sort(['Add it','Take it away'],['Half circle stuck on top','Half circle cut from a side','Quarter circle joined on','Circle punched out'],[0,1,0,1]),yes:'Pieces joined on are added. Pieces cut out are taken away.',hint:'Ask if the shape has more paper or less paper than before.'}],
 outcome:'find the area and outer perimeter of a shape made from rectangles and parts of circles',
 warm:{link:'Curved shapes are built from pieces you know. Recall one piece.',ask:'What is the perimeter in cm of a semicircle with radius 7 cm? Use π = 22/7.',answer:'36',clue:'Add the curve and the straight side.',then:'22 + 14 = 36 cm.'},
 predict:{ask:'A semicircle sits on a rectangle. Is the dashed joining line part of the perimeter?',right:'No, it is inside the shape',wrong:'Yes, every line counts',why:'Perimeter is the walk round the outside. You never walk along a line inside the shape.',look:'For area, add or take away the pieces. For perimeter, trace only the outside edge.',goal:'split a curved shape into pieces I know'},
 together:{problem:'A semicircle of diameter 14 cm is cut out of a 20 cm by 14 cm rectangle. Find the area and perimeter left. Use π = 22/7.',tool:bite(),steps:[
  {text:'The piece is cut away, so find the whole rectangle and the semicircle, then take away.',math:'20 × 14 = 280; 22/7 × 7 × 7 ÷ 2 = 77',tool:bite()},
  {text:'The rectangle was 280 cm² and the missing half circle is 77 cm².',ask:{prompt:'What area is left in cm²?',answer:'203',hint:'The half circle has gone.',wrong:{'357':'The half circle was cut out, so take it away.','126':'A semicircle is half a circle. Do not take away the whole circle.'}}},
  {text:'Now walk round the outside. It has two sides of 20 cm, one of 14 cm and the curve.',math:'22/7 × 14 ÷ 2 = 22'},
  {text:'The dashed line has gone, so the curve takes its place.',ask:{prompt:'What is the perimeter in cm?',answer:'76',hint:'Add the four parts of the outside edge.',wrong:{'90':'You counted the dashed line. It is not an edge any more.','54':'There are two sides of 20 cm.'}}},
  {text:'The perimeter is 76 cm. Cutting a piece out made the area smaller, but the curve still counts as edge.',math:'20 + 20 + 14 + 22 = 76'}]},
 trap:{story:'Nur adds a semicircle of diameter 28 cm to a 28 cm by 10 cm rectangle. She writes perimeter = 44 + 10 + 28 + 10 + 28 = 120 cm. What went wrong?',right:'She counted the joining line inside the shape.',wrong:[['She should have used 88 cm for the curve.','88 cm is a whole circle. This shape has only half of one.'],['She should have counted only one side of 10 cm.','Both short sides are on the outside, so both count.']],clue:'Trace the outside with your finger. Which length do you never touch?',fix:'44 + 10 + 28 + 10 = 92 cm.'},
 explain:{ask:'Explain to a friend why a cut-out changes area and perimeter in different ways.',say:['Cutting out a piece takes area away.','The perimeter follows the new curved edge.','The straight line that was removed is not counted.'],tool:bite()},
},
'p6s-avg-01':{
  play:[
   {ask:'The 2 towers show stickers. Move squares until both towers are the same height.',tool:grid(2,6,towers(2,6,[4,2])),done:grid(2,6,towers(2,6,[3,3])),goal:level(2,3),yes:'Moving 1 square gives 3 and 3. The total is still 6, shared equally. That 3 is the average.',hint:'Tap the top square of the tall tower, then add one to the short tower.'},
   {ask:'Now there are 3 towers, and 1 is empty. Make all 3 level without changing the total.',tool:grid(3,6,towers(3,6,[6,3,0])),done:grid(3,6,towers(3,6,[3,3,3])),goal:level(3,3),yes:'9 squares shared over 3 towers give 3 each. The empty tower gets a share too.',hint:'Count all the shaded squares first. Share them among all 3 columns.'},
   {ask:'Scores are 10, 4, 7 and 3. Drag the marker to the average score.',tool:slide(0,12,1,0),done:slide(0,12,1,6),yes:'The total is 24, and 24 shared over 4 scores is 6.',hint:'Add all the scores. Then share the total among them.'}],
 outcome:'find an average by sharing the total equally, counting every value',
 warm:{link:'An average uses adding, then sharing. Practise the sharing.',ask:'$84 is shared equally among 6 children. How many dollars does each child get?',answer:'14',clue:'Divide the money by the number of children.',then:'84 ÷ 6 = 14.'},
 predict:{ask:'Goals scored in 4 matches were 8, 4, 0 and 4. Shared equally, how many matches get goals?',right:'All 4 matches',wrong:'Only the 3 matches with goals',why:'The match with 0 goals was still played. Leaving it out would make the average too big.',look:'Add all the values. Divide by how many values there are, including any zero.',goal:'find a fair average'},
 guide:{title:'Level the columns',setup:'A team scored 8, 4, 0 and 4 goals. What is the average number of goals in a match?',frames:[
  f('The team played 4 matches. It scored 8, 4, 0 and 4 goals.',columns('Goals in four matches: 8, 4, 0 and 4.',['M1','M2','M3','M4'],[8,4,0,4])),
  f('First find the total. There are 16 goals altogether.',{kind:'bar',whole:16,parts:[8,4,4],labels:['M1','M2','M4']},'8 + 4 + 0 + 4 = 16'),
  f('Now share the 16 goals equally over all 4 matches. Match 3 counts too, even with 0 goals. Each gets 4.',columns('Four level columns of 4 goals each.',['M1','M2','M3','M4'],[4,4,4,4],4),'16 ÷ 4 = 4'),
  f('The average is 4 goals. The tall column gave away 4, and the empty one gained 4. The total is still 16.',columns('The first scores with a dashed line at the average of 4.',['M1','M2','M3','M4'],[8,4,0,4],4),'average = 4')]},
 together:{problem:'Ravi read 12, 7, 11 and 10 pages on four days. Find the average.',tool:columns('Pages read on four days: 12, 7, 11 and 10.',['Mon','Tue','Wed','Thu'],[12,7,11,10]),steps:[
  {text:'Find the total first, because the average shares all the pages out again.',math:'12 + 7 + 11 + 10 = 40'},
  {text:'The 40 pages are now to be shared equally over the days.',ask:{prompt:'What is the average number of pages a day?',answer:'10',hint:'Count the days, then share the total.',wrong:{'40':'That is the total. Now share it among the days.'}}},
  {text:'The average is 10. On Friday Ravi reads 0 pages, and we include Friday too.',ask:{prompt:'What is the average over the five days?',answer:'8',hint:'The total stays the same, but there are now five days.',wrong:{'10':'Friday counts as a day, even with no pages.'}}},
  {text:'The same 40 pages shared over 5 days give 8 pages a day.',math:'40 ÷ 5 = 8'}]},
 trap:{story:'Chloe scored 9, 0 and 6 points in three games. She says her average is 15 ÷ 2 = 7.5. What went wrong?',right:'She left the game with 0 points out of the count.',wrong:[['She should have divided by 15.','15 is the total. We divide it by the number of games.'],['Her average should be the middle score, 6.','An average shares the total equally. It is not just a middle score.']],clue:'How many games did she play?',fix:'(9 + 0 + 6) ÷ 3 = 5 points.'},
 explain:{ask:'Explain to a friend what an average of 4 goals means.',say:['It is what each match would get if all the goals were shared equally.','I add to get the total, then divide by the number of matches.','A match with 0 goals still counts.'],tool:columns('Goals 8, 4, 0, 4 with the average line at 4.',['M1','M2','M3','M4'],[8,4,0,4],4)},
},
'p6s-avg-02':{
  play:[
   {ask:'3 towers must have an average of 4. Build 3 level towers that show this.',tool:grid(3,6,[]),done:grid(3,6,towers(3,6,[4,4,4])),goal:level(3,4),yes:'You needed 3 × 4 = 12 squares. An average and a count give you the total.',hint:'An average of 4 means each tower would have 4 if shared equally.'},
   {ask:'2 towers are fixed at 2 and 5. Build the third so the average is still 4.',tool:grid(3,6,[],towers(3,6,[2,5])),done:grid(3,6,towers(3,6,[5],2),towers(3,6,[2,5])),goal:(t)=>shaded(t)?.length===12&&shaded(t)!.filter(i=>i%3===2).length===5,yes:'The total must be 12. The first 2 towers hold 7, so the third holds 5.',hint:'What must the 3 towers add up to?'},
   {ask:'5 numbers have an average of 7. Four of them are 4, 9, 5 and 8. Drag to the fifth.',tool:slide(0,20,1,0),done:slide(0,20,1,9),yes:'The total is 5 × 7 = 35. The four numbers make 26, so the fifth is 9.',hint:'Find the total of all 5 first. Then see what the four leave over.'}],
 outcome:'use an average to find a total, a missing value or the number of items',
 warm:{link:'You know how to find an average. Next you will work backwards.',ask:'What is the average of 4 and 8?',answer:'6',clue:'Add them, then share between the two.',then:'(4 + 8) ÷ 2 = 6.'},
 predict:{ask:'4 parcels have an average mass of 6 kg. What can we find straight away?',right:'Their total mass',wrong:'The mass of each parcel',why:'The average shares the total equally, so 4 sixes give the total. The real parcels may all be different.',look:'Turn an average into a total first: average times number of items.',goal:'work backwards from an average'},
 guide:{title:'Average back to total',setup:'4 parcels have an average mass of 6 kg. Three are 5 kg, 4 kg and 8 kg. Find the fourth.',frames:[
  f('The average of 4 parcels is 6 kilograms. That is as if every parcel were 6 kilograms.',columns('Four level columns of 6 kg.',['A','B','C','D'],[6,6,6,6],6)),
  f('So the total is 4 sixes. The parcels weigh 24 kilograms altogether.',{kind:'bar',whole:24,parts:[6,6,6,6]},'4 × 6 = 24 kg'),
  f('Three real parcels are 5, 4 and 8 kilograms. They make 17 of the 24 kilograms.',{kind:'bar',whole:24,parts:[5,4,8,7],labels:['A','B','C','D ?']},'5 + 4 + 8 = 17'),
  f('The fourth parcel is what is left, 7 kilograms. It need not equal the average.',columns('Parcels of 5, 4, 8 and 7 kg with the average line at 6.',['A','B','C','D'],[5,4,8,7],6),'24 − 17 = 7 kg')]},
 together:{problem:'The average of 5 test scores is 14. Four scores are 12, 15, 11 and 15. Find the fifth.',steps:[
  {text:'Turn the average back into the total, because the missing score is part of it.',math:'5 × 14 = 70'},
  {text:'The four known scores add up to 53, which is part of the 70.',ask:{prompt:'What is the fifth score?',answer:'17',hint:'Take the four known scores from the total.',wrong:{'53':'That is the sum of the four scores you know. Find what is left of the total.'}}},
  {text:'Now a new group: the scores total 96 and their average is 16.',ask:{prompt:'How many scores are there?',answer:'6',hint:'How many shares of 16 fit into 96?',wrong:{'80':'Each score counts as 16 here, so divide instead of taking away.'}}},
  {text:'Six shares of 16 make the total of 96.',math:'96 ÷ 16 = 6'}]},
 trap:{story:'The average of 3 numbers is 8. Two of them are 5 and 9. Daniel says the third is 8, the same as the average. What went wrong?',right:'He did not find the total of all three numbers first.',wrong:[['The third number is 8 − 5 = 3.','An average is not a total, so we cannot take numbers straight from it.'],['The third number is 5 + 9 + 8 = 22.','The average is not one of the numbers to add on.']],clue:'What must all three numbers add up to?',fix:'Total = 3 × 8 = 24. Third number = 24 − 5 − 9 = 10.'},
 explain:{ask:'Explain to a friend how to find the fourth parcel from the average.',say:['I multiply the average by the number of parcels to get the total.','Then I take away the masses I know.','What is left is the missing parcel.'],tool:{kind:'bar',whole:24,parts:[5,4,8,7],labels:['A','B','C','D']}},
},
};
export default lessons;
