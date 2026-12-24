import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {along,box,dash,dome,line,path,rect,round,sector,stroll,text,type Pt} from './shared-area';

/**
 * Shapes with curves. The idea: cut it into a rectangle and half circles; add or take away areas, but walk only the outside.
 * What children get wrong: counting the joining line in the perimeter.
 */
/** A rectangle w by h (in board units) with its top left corner at x,y, and a half circle stuck on top, lifted by `up`. */
const arch=(x:number,y:number,w:number,h:number,across:string,tall:string,up=0):Picture=>[rect('R',x,y,w,h,'sky'),...dome('H',x+w/2,y-up,w/2,'yellow'),dash('J',x,y,x+w,y,'red',1.2),text('wa',x+w/2,y+h+10,across,9),text('wu',x-4,y+h/2+3,tall,9,'ink',{at:'end'})];
/** The same rectangle with the half circle bitten out of its top. */
const bite=(x:number,y:number,w:number,h:number,across:string,tall:string):Picture=>[rect('R',x,y,w,h,'sky'),sector('H',x+w/2,y,w/2,90,270,'white'),dash('J',x,y,x+w,y,'grey',1),text('wa',x+w/2,y+h+10,across,9),text('wu',x-4,y+h/2+3,tall,9,'ink',{at:'end'})];
/** The outside of a shape in thick red. */
const outline=(pts:Pt[]):Picture=>pts.map((p,i)=>{const q=pts[(i+1)%pts.length];return line(`e${i}`,p[0],p[1],q[0],q[1],'red',{w:2.2});});
const archWay=(x:number,y:number,w:number,h:number,a=22,b=14,c=7):Pt[]=>path(round(x+w/2,y,w/2,-90,90,a),along([x+w,y],[x+w,y+h],c),along([x+w,y+h],[x,y+h],b),along([x,y+h],[x,y],c));
const biteWay=(x:number,y:number,w:number,h:number):Pt[]=>path(round(x+w/2,y,w/2,270,90,22),along([x+w,y],[x+w,y+h],14),along([x+w,y+h],[x,y+h],14),along([x,y+h],[x,y],14));
const W14=archWay(62,46,56,28);
const walked=(n:number,words:string):Picture=>[...arch(62,46,56,28,'14 cm','7 cm'),...stroll('a',W14,n),text('n',136,30,words,10)];
/** A half circle on the right hand end of a rectangle, each line a strip that can be tapped. */
const side:Picture=[rect('R',30,19,64,52,'sky'),sector('H',94,45,26,0,180,'yellow'),box('join',94,45,5,52,'purple',undefined,{flat:true}),box('left',30,45,5,52,'purple',undefined,{flat:true}),box('top',62,19,56,5,'purple',undefined,{flat:true}),box('foot',62,71,56,5,'purple',undefined,{flat:true})];
/** A running track: a rectangle with a half circle at each end. */
const track=(apart:number):Picture=>[rect('R',40,21,80,48,'lime'),sector('L',40-apart,45,24,180,360,'orange'),sector('H',120+apart,45,24,0,180,'orange'),line('t',40,21,120,21,'red',{w:2.2}),line('b',40,69,120,69,'red',{w:2.2}),dash('j1',40,21,40,69,'grey',1),dash('j2',120,21,120,69,'grey',1),line('k',66,23,66,67,'ink',{w:.8}),text('a',80,81,'100 m',9),text('u',82,48,'42 m',9)];
/** The window of the film: 10 cm wide, 8 cm of glass under a half circle. */
const win=(up=0):Picture=>arch(58,42,50,36,'10 cm','8 cm',up);
const sum=(t:string,u=''):Shape[]=>[text('s1',135,40,t,7.5),...(u?[text('s2',135,55,u,7.5)]:[])];

const lesson:FlowLesson={
 can:'find the area and the outer perimeter of a shape made from rectangles and parts of circles',
 beats:[
  {k:'slide',say:'Walk the ant round the outside of this shape.',min:0,max:50,start:0,goal:50,pic:v=>walked(v,`${v} cm`),off:()=>'The ant is not home yet. Keep to the outside edge.',then:walked(50,'50 cm'),after:'The ant never walked the dashed line. It is inside the shape.',hint:'Walk until the ant is back where it began.'},
  {k:'tap',say:'Tap the line that is NOT part of the outside edge.',pic:side,hit:['join','left','top','foot'],ok:['join'],wrong:'An ant walking round the outside would step on that line.',after:'Where two parts join, the line is inside. Do not count it.',hint:'Which line has colour on both sides?'},
  {k:'choose',say:'How would you find the area of this shape?',pic:arch(62,44,56,30,'14 cm','8 cm'),options:[{t:'Rectangle add half circle',ok:true},{t:'Rectangle take away half circle',why:'The half circle is stuck on. Does the shape get bigger or smaller?'},{t:'Rectangle add a whole circle',why:'Look at the yellow part. Is it a whole circle?'}],then:arch(62,44,56,30,'14 cm','8 cm',10),after:'Split it into parts you know, then add them.',hint:'What two shapes can you see?'},
  {k:'type',say:'Find the total area. Use π = 22/7.',pic:arch(62,35,48,42,'14 cm','14 cm'),answer:'273',unit:'cm²',wrong:{'196':'That is the rectangle only. The yellow part counts too.','350':'You added a whole circle. Only half of one is there.','504':'14 cm is the diameter of the half circle. Use the radius.','77':'That is the half circle only. Add the rectangle.'},then:[...arch(62,35,48,42,'14 cm','14 cm',9),text('h1',136,24,'77 cm²',9),text('r1',136,66,'196 cm²',9)],after:'196 + 77 = 273 cm².',hint:'Rectangle 14 × 14, then half of π × 7 × 7.'},
  {k:'type',say:'Find the outer perimeter. Use π = 22/7.',pic:arch(48,48,68,17,'28 cm','7 cm'),answer:'86',unit:'cm',wrong:{'114':'You counted the dashed line. It is inside.','72':'Count the two short sides of the rectangle too.','58':'Walk the bottom as well as the curve and the sides.'},then:[...arch(48,48,68,17,'28 cm','7 cm'),...outline(archWay(48,48,68,17)),text('s1',136,45,'44+7+28+7',8)],after:'44 + 7 + 28 + 7 = 86 cm. The dashed line stays out.',hint:'Curve, side, bottom, side.'},
  {k:'choose',story:'Nur’s shape: 28 cm by 10 cm with a half circle on top. She writes 44 + 10 + 28 + 10 + 28.',say:'What went wrong?',pic:arch(60,46,60,24,'28 cm','10 cm'),options:[{t:'She counted the joining line',ok:true},{t:'The curve should be 88 cm',why:'88 cm is all round a whole circle. Here there is only half.'},{t:'She should multiply the sides',why:'Times gives area. Perimeter adds the edges.'}],then:[...arch(60,46,60,24,'28 cm','10 cm'),...outline(archWay(60,46,60,24))],after:'Only the outside: 44 + 10 + 28 + 10 = 92 cm.',hint:'Count her 28s. How many are on the outside?'},
  {k:'drag',say:'Give each part its working for the area.',pic:[...arch(58,40,42,16,'42 cm','14 cm'),box('z1',132,20,48,17,'pale','',{flat:true,line:true}),box('z2',132,48,48,17,'pale','',{flat:true,line:true}),line('l1',80,28,108,20,'grey',{w:.8}),line('l2',100,48,108,48,'grey',{w:.8}),box('a',30,80,46,13,'sky','42 × 14',{size:7}),box('b',80,80,46,13,'yellow','π×21×21÷2',{size:7}),box('c',130,80,46,13,'pink','π×42×42÷2',{size:7})],move:['a','b','c'],into:{z1:['b'],z2:['a']},wrong:'The top box is for the half circle: use its radius, half of 42.',after:'The rectangle is length × breadth. The half circle uses radius 21.',hint:'42 cm is the diameter of the half circle.'},
  {k:'type',say:'Now work out that total area. Use π = 22/7.',pic:arch(58,44,60,20,'42 cm','14 cm'),answer:'1281',unit:'cm²',wrong:{'1974':'You added a whole circle. Halve it.','3360':'42 cm is the diameter. The radius is 21 cm.','588':'That is the rectangle. Add the half circle.','693':'That is the half circle. Add the rectangle.'},after:'588 + 693 = 1281 cm².',hint:'42 × 14, plus half of π × 21 × 21.'},
  {k:'choose',say:'The half circle is now bitten out. What stays the same?',pic:[rect('R1',14,40,56,34,'sky'),...dome('H1',42,40,28,'yellow'),rect('R2',92,40,56,34,'sky'),sector('H2',120,40,28,90,270,'white'),text('a1',42,85,'stuck on',8),text('a2',120,85,'bitten out',8)],options:[{t:'The outer perimeter',ok:true},{t:'The area',why:'One gained a half circle and one lost it.'},{t:'Both of them',why:'Look at how much is coloured in each.'}],then:[rect('R1',14,40,56,34,'sky'),...dome('H1',42,40,28,'yellow'),rect('R2',92,40,56,34,'sky'),sector('H2',120,40,28,90,270,'white'),...outline(archWay(14,40,56,34)),...outline(biteWay(92,40,56,34)).map(s=>({...s,id:'z'+s.id})),text('a1',42,85,'stuck on',8),text('a2',120,85,'bitten out',8)],after:'The same curve and three sides. Only the area changes.',hint:'Trace round each one.'},
  {k:'type',say:'A half circle is cut out. Find the area left.',story:'Use π = 22/7.',pic:bite(62,22,52,52,'14 cm','14 cm'),answer:'119',unit:'cm²',wrong:{'273':'This part was cut away. Should the area grow?','42':'You took away a whole circle. Only half is missing.','196':'That is before the bite. Take the half circle away.'},after:'196 − 77 = 119 cm².',hint:'Square first, then take away half a circle.'},
  {k:'choose',say:'What is the outer perimeter of the bitten shape?',story:'Use π = 22/7.',pic:bite(62,22,52,52,'14 cm','14 cm'),options:[{t:'64 cm',ok:true},{t:'78 cm',why:'You counted the top line. That edge was cut away.'},{t:'42 cm',why:'Those are the straight sides. The curve is an edge too.'}],then:[...bite(62,22,52,52,'14 cm','14 cm'),...outline(biteWay(62,22,52,52))],after:'22 cm of curve and three sides of 14 cm: 64 cm.',hint:'Walk round what is left.'},
  {k:'type',say:'How far is one lap of this running track?',story:'Each end is a half circle. Use π = 22/7.',pic:track(0),answer:'332',unit:'m',wrong:{'266':'There is a curved end on the left and on the right.','416':'The dashed lines are inside the track. Do not run them.','200':'Those are the straight parts. Now run the two curved ends.'},then:track(8),after:'Two half circles make one circle: 132 m. Add 100 + 100 = 332 m.',hint:'Put the two ends together.'},
 ],
 film:{scenes:[
  {say:'Mei’s window has a rounded top. She wants glass for it, and a frame.',pic:win()},
  {say:'It looks new. Can you see two shapes you already know?',pic:win(),ask:{options:['A rectangle and half a circle','A triangle and a circle'],ok:0,no:{1:'Look for corners at the bottom and a curve at the top.'}}},
  {say:'A rectangle, and half a circle. Pull them apart.',pic:win(),then:win(10)},
  {say:'Glass fills the inside. The rectangle is ten times eight, which is eighty.',pic:win(10),then:[...win(10),...sum('10 × 8','= 80 cm²')]},
  {say:'Half a circle of radius five is thirty nine point two five. Add them together.',pic:[...win(10),...sum('80 cm²')],then:[...win(),...sum('80 + 39.25','= 119.25 cm²')]},
  {say:'Now the frame, round the outside. Does it go along the dashed line?',pic:win(),ask:{options:['Yes','No'],ok:1,no:{0:'The dashed line has glass above and below it. Is that an edge?'}}},
  {say:'No. It goes over the curve, down, along and up.',pic:[...win(),...stroll('a',archWay(58,42,50,36,16,10,8),0)],then:[...win(),...stroll('a',archWay(58,42,50,36,16,10,8),42)]},
  {say:'The curve is fifteen point seven. With eight, ten and eight, that is forty one point seven.',pic:[...win(),...outline(archWay(58,42,50,36))],then:[...win(),...outline(archWay(58,42,50,36)),...sum('15.7+8+10+8','= 41.7 cm')]},
  {say:'Remember. Split the shape for area. Walk only the outside for perimeter.',pic:win(),then:[...win(),...outline(archWay(58,42,50,36))]},
 ]},
};
export default lesson;
