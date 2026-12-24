import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {along,box,circle,dash,dome,line,path,round,sector,square,stroll,text} from './shared-area';

/**
 * Half and quarter circles. The idea: take that part of the circle, then walk all the way round what is left.
 * What children get wrong: the perimeter stops at the curve and the straight sides are forgotten.
 */
const HR=42,HY=66,QR=62,QX=49,QY=72;
/** A half circle with its width or radius named underneath. */
const half=(label:string,x=80,y=HY,r=HR,id='h'):Picture=>[...dome(`${id}s`,x,y,r,'sky'),text(`${id}t`,x,y+11,label,9)];
/** A quarter circle, the right angle at the bottom left, both straight sides named. */
const quarter=(r:string,x=QX,y=QY,R=QR,id='q'):Picture=>[sector(`${id}s`,x,y,R,0,90,'lime'),square(`${id}c`,x,y,0),text(`${id}a`,x+R/2,y+11,r,9),text(`${id}b`,x-3,y-R/2+3,r,9,'ink',{at:'end'})];
/** The ant's way round each, one step for each centimetre: the curve, then the straight sides. */
const halfWay=path(round(80,HY,HR,-90,90,22),along([80+HR,HY],[80-HR,HY],14));
const quarterWay=path(along([QX,QY],[QX,QY-QR],14),round(QX,QY,QR,0,90,22),along([QX+QR,QY],[QX,QY],14));
const walked=(n:number,words:string):Picture=>[...half('14 cm'),...stroll('a',halfWay,n),text('n',80,14,words,10)];
const walkedQ=(n:number,words:string):Picture=>[...quarter('14 cm'),...stroll('a',quarterWay,n),text('n',128,28,words,10)];
/** The edge of a half circle in two colours: curve and straight side. */
const edged=(label:string,curveWords='',x=80,y=HY,r=HR):Picture=>{const p=round(x,y,r,-90,90,24);return [...half(label,x,y,r),...p.slice(0,-1).map((a,i)=>line(`e${i}`,a[0],a[1],p[i+1][0],p[i+1][1],'red',{w:2.4})),line('base',x-r,y,x+r,y,'purple',{w:2.4}),...(curveWords?[text('cw',x,y-r-5,curveWords,9,'red')]:[])];};
const edgedQ=(r:string,curveWords:string):Picture=>{const p=round(QX,QY,QR,0,90,16);return [...quarter(r),...p.slice(0,-1).map((a,i)=>line(`e${i}`,a[0],a[1],p[i+1][0],p[i+1][1],'red',{w:2.4})),line('s1',QX,QY,QX,QY-QR,'purple',{w:2.4}),line('s2',QX,QY,QX+QR,QY,'purple',{w:2.4}),text('cw',124,30,curveWords,9,'red')];};
/** A whole circle, or its two halves pulled apart. */
const two=(apart:number):Picture=>[...dome('t',80,45-apart,32,'sky'),sector('b',80,45+apart,32,90,270,'yellow'),...(apart?[line('lt',48,45-apart,112,45-apart,'purple',{w:2.6}),line('lb',48,45+apart,112,45+apart,'purple',{w:2.6})]:[])];
/** A whole circle with only some quarters coloured. */
const fill=(n:number,words:string,x=56):Picture=>[...[0,1,2,3].map(i=>sector(`f${i}`,x,45,36,i*90,i*90+90,i<n?'orange':'pale')),text('fn',x+66,48,words,10)];

const lesson:FlowLesson={
 can:'find the area and the whole perimeter of a half circle or a quarter circle',
 beats:[
  {k:'slide',say:'Walk the ant all the way round this half circle.',min:0,max:36,start:0,goal:36,pic:v=>walked(v,`walked ${v} cm`),off:v=>v<22?'Keep going along the curve.':v===22?'The curve is done, but the ant is not home.':'Nearly home. Walk the rest of the straight side.',then:walked(36,'22 + 14 = 36 cm'),after:'The perimeter is the curve and the straight side together.',hint:'The ant must get back to where it began.'},
  {k:'slide',say:'Now a quarter circle. Walk the ant home again.',min:0,max:50,start:0,goal:50,pic:v=>walkedQ(v,`${v} cm`),off:v=>v<36?'Keep going. There is a curve and another side.':'One straight side still to walk.',then:walkedQ(50,'14+22+14'),after:'Two straight sides and one curve: 14 + 22 + 14 = 50 cm.',hint:'Walk until the ant is back in the corner.'},
  {k:'choose',story:'A half circle has radius 35 cm. Ethan writes: perimeter = 22/7 × 70 ÷ 2 = 110 cm.',say:'What went wrong?',pic:edged('70 cm'),options:[{t:'He left out the straight side',ok:true},{t:'He should not have halved',why:'A half circle has only half of the curve. Halving was right for that.'},{t:'He should use 35, not 70',why:'π times the diameter gives the whole circle. 70 is the diameter.'}],after:'110 cm is only the curve. Add 70 cm: the perimeter is 180 cm.',hint:'Walk round it with your finger.'},
  {k:'type',say:'What is the perimeter of this half circle?',story:'Use π = 22/7.',pic:half('28 cm'),answer:'72',unit:'cm',wrong:{'44':'That is only the curve. How does the ant get home?','58':'The straight side goes right across, the whole diameter.','116':'The curve is only half of the circle. Halve it, then add.'},then:edged('28 cm','44 cm'),after:'Curve 44 cm, straight side 28 cm: 72 cm altogether.',hint:'Half of π × 28, then the straight side.'},
  {k:'type',say:'This quarter circle has radius 21 cm. Perimeter?',story:'Use π = 22/7.',pic:quarter('21 cm'),answer:'75',unit:'cm',wrong:{'33':'That is the curve alone. Count the straight sides.','54':'Count the straight sides again. There is more than one.','174':'The curve is a quarter of the whole circle, not all of it.'},then:edgedQ('21 cm','33 cm'),after:'33 cm of curve and two sides of 21 cm make 75 cm.',hint:'A quarter of the circle, then 2 radii.'},
  {k:'choose',say:'Cut a circle in half. Do the two perimeters add to the circle’s?',pic:two(0),options:[{t:'No, they add up to more',ok:true},{t:'Yes, exactly the same',why:'Think of the cut. Does each half get a new edge?'},{t:'No, they add up to less',why:'No curve is lost. Is anything new made by cutting?'}],then:two(9),after:'The cut makes two new straight sides, one on each half.',hint:'What new edges appear when you cut?'},
  {k:'drag',say:'Put each fact with its shape.',pic:[...dome('hp',42,28,22,'sky'),sector('qp',108,30,26,0,90,'lime'),box('z1',40,52,66,30,'pale','',{flat:true,line:true}),box('z2',120,52,66,30,'pale','',{flat:true,line:true}),box('a',21,80,38,13,'yellow','area ÷ 2',{size:6.5}),box('b',60.5,80,38,13,'pink','area ÷ 4',{size:6.5}),box('c',100,80,38,13,'orange','+ 2 radii',{size:6.5}),box('d',139.5,80,38,13,'teal','+ diameter',{size:6.5})],move:['a','b','c','d'],into:{z1:['a','d'],z2:['b','c']},wrong:'Count how many make a whole circle, then look at the straight sides.',after:'Half: ÷ 2, add the diameter. Quarter: ÷ 4, add 2 radii.',hint:'2 halves or 4 quarters make a circle.'},
  {k:'type',say:'A half circle has radius 21 cm. What is its area?',story:'Use π = 22/7.',pic:half('42 cm'),answer:'693',unit:'cm²',wrong:{'1386':'That is the whole circle. How much of it do you have?','66':'That is the length of the curve. Area uses radius times radius.','2772':'42 cm is the diameter. Use the radius.'},after:'Half of 22/7 × 21 × 21 = 693 cm². No straight sides are added to area.',hint:'Find the whole circle, then halve.'},
  {k:'type',say:'A quarter circle has radius 7 cm. What is its area?',story:'Use π = 22/7.',pic:quarter('7 cm'),answer:'38.5',unit:'cm²',wrong:{'154':'That is the whole circle. You have one quarter of it.','77':'That is half a circle. This is a quarter.','11':'That is the curve. Area uses radius times radius.'},then:fill(1,'154 ÷ 4'),after:'154 ÷ 4 = 38.5 cm².',hint:'Whole circle first, then ÷ 4.'},
  {k:'type',say:'Now all round: a quarter circle of radius 7 cm.',story:'Use π = 22/7.',pic:quarter('7 cm'),answer:'25',unit:'cm',wrong:{'11':'That is the curve. Walk the two sides too.','18':'There are two straight sides, not one.','58':'The curve is a quarter of 44 cm, not all of it.'},then:edgedQ('7 cm','11 cm'),after:'11 + 7 + 7 = 25 cm.',hint:'Curve, then two radii.'},
  {k:'type',say:'Aisha frames all the edges of this window. How long?',story:'Use π = 22/7.',pic:half('42 cm'),answer:'108',unit:'cm',wrong:{'66':'The bottom of the window needs a frame too.','87':'The bottom is the whole width of the window.','693':'That is the glass inside. A frame goes round.'},then:edged('42 cm','66 cm'),after:'66 cm of curve and 42 cm along the bottom: 108 cm.',hint:'Curve plus the bottom.'},
  {k:'type',say:'Grass fills a quarter circle of radius 14 m. What area?',story:'Use π = 22/7.',pic:quarter('14 m'),answer:'154',unit:'m²',wrong:{'616':'That is a whole circle of grass. You have a quarter.','50':'That is how far round it is. Grass covers the inside.','22':'That is the curve. Area uses radius times radius.'},after:'616 ÷ 4 = 154 m².',hint:'π × 14 × 14, then ÷ 4.'},
 ],
 film:{scenes:[
  {say:'A round roti prata is cut in half. Here is one half.',pic:[circle('o',80,45,34,'yellow')],then:[...dome('t',80,62,42,'yellow')]},
  {say:'An ant walks along the whole curve. Is it back where it started?',pic:[...half('20 cm'),...stroll('a',halfWay,0)],then:[...half('20 cm'),...stroll('a',halfWay,22)],ask:{options:['Yes','Not yet'],ok:1,no:{0:'Look where the ant is now, and where it began.'}}},
  {say:'Not yet. It still has to walk the straight side.',pic:[...half('20 cm'),...stroll('a',halfWay,22)],then:[...half('20 cm'),...stroll('a',halfWay,36)]},
  {say:'The curve is half of three point one four times twenty. That is thirty one point four.',pic:edged('20 cm'),then:edged('20 cm','31.4 cm')},
  {say:'Add the straight side, twenty. The perimeter is fifty one point four centimetres.',pic:edged('20 cm','31.4 cm'),then:edged('20 cm','31.4 + 20 = 51.4 cm')},
  {say:'Now a quarter circle. How many straight sides does it have?',pic:quarter('10 cm'),ask:{options:['None','One','Two'],ok:2,no:{0:'Look at the corner. Are all the edges curved?',1:'Look at the bottom, then look at the left side.'}}},
  {say:'Two straight sides, each one a radius of ten centimetres.',pic:quarter('10 cm'),then:edgedQ('10 cm','')},
  {say:'The curve is fifteen point seven. With ten and ten, that makes thirty five point seven.',pic:edgedQ('10 cm','15.7 cm'),then:[...edgedQ('10 cm','15.7 cm'),text('sum',136,52,'= 35.7 cm',9)]},
  {say:'For area, just take the part. One quarter of three hundred and fourteen.',pic:fill(4,'314 cm²'),then:fill(1,'314 ÷ 4')},
  {say:'Remember. Around means the curve and every straight side.',pic:[...half('',44,62,34,'u'),...quarter('',100,66,48,'v'),dash('m',86,8,86,80,'grey',.8)]},
 ]},
};
export default lesson;
