import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-shape-03';
import {arms,at,lab,mark,shape,sq,ticks,tri,triPic,type P} from './shared-angles';

/**
 * Angle detective, P6 foundation. The idea: one known fact gives a stepping stone, and the stepping stone gives the answer.
 * What children get wrong: they use 180 for a square corner, or stop after the first step.
 */
/** A square corner split by a line v degrees up. */
const split=(v:number,a:string,b:string):Picture=>{const x=44,y=78;return [...arms('s',x,y,[0,90],68),...arms('l',x,y,[v],76),sq('sq',x,y,0,6),mark('m1',x,y,24,0,v,'orange'),lab('t1',x,y,35,v/2,a,8,'orange'),mark('m2',x,y,16,v,90,'purple'),lab('t2',x,y,28,(v+90)/2,b,8,'purple')];};
/** A square with an equal-sided triangle on top. */
const house=(t:string,a='',b=''):Picture=>{const s=40,x=60,y=82,q:P[]=[[x,y],[x+s,y],[x+s,y-s],[x,y-s]],top=at(x,y-s,s,60);return [...shape('q',q,'sky'),...shape('t',[q[3],q[2],top],'yellow'),...ticks('a',q[0],q[1]),...ticks('b',q[1],q[2]),...ticks('c',q[3],q[2]),...ticks('d',q[0],q[3]),...ticks('e',q[3],top),...ticks('f',q[2],top),
 mark('am',x,y-s,11,270,420,'teal'),lab('at',x,y-s,22,165,t,8,'teal'),...(a?[text('sa',x+12,y-s+12,a,7,'ink')]:[]),...(b?[text('tb',x+13,y-s-4,b,7,'ink')]:[])];};
/** Two equal sides with a square corner between, and the base carried on. */
const flag=(a:string,b:string):Picture=>{const q:P[]=[[40,74],[92,74],[40,22]];return [...shape('f',q),sq('sq',40,74,0,7),...ticks('e1',q[0],q[1]),...ticks('e2',q[0],q[2]),...arms('x',92,74,[0],44),mark('im',92,74,10,135,180,'orange'),lab('it',92,74,20,157,a,8,'orange'),mark('om',92,74,13,0,135,'teal'),lab('ot',92,74,24,60,b,8,'teal')];};
const cardsBox=(id:string,x:number,y:number,t:string)=>box(id,x,y,58,12,'white',t,{line:true,size:7});

const lesson:FlowLesson={
 ...base,
 can:'solve angle puzzles in joined shapes, one step at a time',
 beats:[
  {k:'slide',say:'Tilt the line until the top part is 65°.',min:10,max:80,step:5,start:50,goal:25,pic:v=>split(v,`${v}°`,`${90-v}°`),off:v=>`The top part is ${90-v}°. Keep tilting.`,after:'The two parts always share the square corner: 25° + 65° = 90°.',hint:'When the top grows, the bottom shrinks.'},
  {k:'choose',story:'A line splits a square corner into 40° and x. Mei writes x = 140°.',say:'What went wrong?',pic:split(40,'40°','x'),options:[{t:'She used 180°, not 90°',ok:true},{t:'She should add 40°',why:'x is only one part of the corner. It must be smaller than 90°.'},{t:'Nothing is wrong',why:'Is x wider than a square corner in the picture?'}],then:split(40,'40°','50°'),after:'A square corner is 90°, so x = 50°.',hint:'What is the total here?'},
  {k:'drag',say:'Which total does each one use? Drag each card.',pic:[box('z1',42,62,70,46,'pale','',{flat:true,line:true}),box('z2',118,62,70,46,'pale','',{flat:true,line:true}),text('h1',42,37,'90°',10),text('h2',118,37,'180°',10),cardsBox('a',31,7,'square corner'),cardsBox('b',95,7,'straight line'),cardsBox('c',129,20,'triangle')],move:['a','b','c'],into:{z1:['a'],z2:['b','c']},wrong:'A square corner is a quarter turn. A straight line is half a turn.',after:'Square corner 90°. Straight line and triangle 180°.',hint:'Two square corners make a straight line.'},
  {k:'type',say:'Two equal sides and a square corner. Find a.',pic:flag('a','b'),answer:'45',wrong:{'90':'The 90° is the square corner. Share the rest.','135':'a is inside the triangle.'},then:flag('45°','b'),after:'a = (180° − 90°) ÷ 2 = 45°.',hint:'Matching sides give matching angles.'},
  {k:'type',say:'Now use a. Find b, on the straight line.',pic:flag('45°','b'),answer:'135',wrong:{'45':'That is a. b is the other side of the line.','315':'They sit on a straight line, so use 180°.'},then:flag('45°','135°'),after:'b = 180° − 45° = 135°.',hint:'a and b make a straight line.'},
  {k:'type',say:'A square and an equal-sided triangle. Find angle p.',pic:house('p'),answer:'150',wrong:{'90':'That is the square only. Add the triangle corner.','60':'That is the triangle only. Add the square corner.','210':'Take the angle covered by the two shapes.'},then:house('150°','90°','60°'),after:'90° + 60° = 150°.',hint:'What does each shape give at that corner?'},
  {k:'type',say:'Go all the way round. Find the other angle r.',pic:[...house('150°'),mark('rm',60,42,7,60,270,'purple'),lab('rt',60,42,30,130,'r',9,'purple')],answer:'210',wrong:{'30':'r goes the long way round. A full turn is 360°.','150':'150° is already covered.'},then:[...house('150°'),mark('rm',60,42,7,60,270,'purple'),lab('rt',60,42,30,130,'210°',9,'purple')],after:'360° − 150° = 210°.',hint:'The two angles make a full turn.'},
  base.beats[1],
  base.beats[2],
  {k:'type',story:'A sail has angles of 90° and 35°.',say:'Its bottom edge carries on. Find the outside angle y.',pic:(()=>{const p=tri(24,76,90,90,35);return [...triPic(p,['','35°',''],{r:12,size:8}),sq('sq',24,76,0,7),...arms('x',114,76,[0],36),mark('om',114,76,11,0,145,'teal'),lab('ot',114,76,22,60,'y',9,'teal')];})(),answer:'145',wrong:{'55':'55° is the top angle. y is beside the 35°.','35':'35° is inside. y is outside.'},after:'y = 180° − 35° = 145°.',hint:'y and 35° make a straight line.'},
 ],
};
export default lesson;
