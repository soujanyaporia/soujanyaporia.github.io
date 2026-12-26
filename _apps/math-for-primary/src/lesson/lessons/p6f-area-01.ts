import base from './p5s-area-01';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,dash,edge,line,poly,square,text,type Pt} from './shared-area';

/**
 * Base and height, with P6 numbers. The idea: each base has its own height, drawn from the facing corner at a right angle.
 * What children get wrong: using a slanting side as the height, and pairing a height with the wrong base.
 */
/** A triangle from three points, outlined. */
const tri=(p:Pt[],fill:'sky'|'lime'|'yellow'|'orange'='sky'):Picture=>[poly('t',p,fill),...edge('e',p,'ink',1.4)];
/** 6, 8, 10: the right angle is at C, and the drop to the long side is exactly 4.8. */
const k=9.6,R:Pt[]=[[32,72],[128,72],[32+3.6*k,72-4.8*k]];
const right=(extra:Picture):Picture=>[...tri(R),square('c',R[2][0],R[2][1],233),text('a',47,45,'6 cm',9,'ink',{at:'end'}),text('b',103,43,'8 cm',9,'ink',{at:'start'}),text('c2',80,83,'10 cm',9),...extra];
const drop=(word='4.8 cm'):Picture=>[dash('h',R[2][0],R[2][1],R[2][0],72),square('q',R[2][0],72,0),text('hw',R[2][0]+4,56,word,9,'red',{at:'start'})];
const obtuse=(show:boolean,h='8 m',b='5 m'):Picture=>{const A:Pt=[30,76],B:Pt=[65,76],C:Pt=[107,20];return [...tri([A,B,C],'lime'),text('bs',47,87,b,9),dash('x',65,76,107,76,'grey'),dash('h',107,20,107,76),square('q',107,76,90),...(show?[text('hw',111,52,h,9,'red',{at:'start'})]:[])];};
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide the foot along until the line meets the base squarely.',min:0,max:10,step:0.5,start:8,goal:3.5,pic:f=>{const C:Pt=[32+3.5*k,72-4.5*k],fx=32+f*k,len=Math.hypot(3.5-f,4.5);return [...tri([[32,72],[128,72],C]),line('r',fx,72,C[0],C[1],'red',{w:2}),...(f===3.5?[square('q',fx,72,0)]:[]),text('n',80,85,`${f===3.5?'4.5':len.toFixed(2)} cm long`,9,'red')];},off:()=>'The line still leans. Watch for the shortest length.',after:'The height is 4.5 cm, shorter than any slanting line.',hint:'Stop when the length is smallest.'},
  {k:'choose',story:'Devi uses the 8 cm bottom as base. A slant side is 5 cm, a dashed line 3 cm.',say:'What should the height be?',pic:[...tri([[32,62],[128,62],[80,26]],'yellow'),dash('h',80,26,80,62),square('q',80,62,0),text('a',80,73,'8 cm',9),text('s',52,38,'5 cm',9,'ink',{at:'end'}),text('hw',84,50,'3 cm',9,'red',{at:'start'})],options:[{t:'3 cm',ok:true},{t:'5 cm',why:'That side slants. It does not meet the base squarely.'},{t:'8 cm',why:'8 cm is the base itself.'}],after:'3 cm meets the base at a right angle.',hint:'Find the square corner.'},
  {k:'tap',say:'The base is the 10 cm side. Tap its height.',pic:[...right([dash('h',R[2][0],R[2][1],R[2][0],72)]),square('q',R[2][0],72,0)],hit:['e2','e1','h'],ok:['h'],wrong:{e2:'That 6 cm side meets the 10 cm side on a slant.',e1:'The 8 cm side slants against the 10 cm base.'},then:right(drop('height')),after:'The dashed line is the height for the 10 cm base.',hint:'It must make a square corner with the 10 cm side.'},
  {k:'type',say:'Now take 8 cm as the base. What is its height?',pic:right([]),answer:'6',unit:'cm',wrong:{'10':'10 cm slants against the 8 cm side.','8':'That is the base.'},after:'The right angle is between 6 and 8, so 6 is the height.',hint:'Which side is square to the 8 cm side?'},
  {k:'drag',say:'Drag each height to the base it belongs to.',pic:[...tri([[46,54],[118,54],[72,18]]),square('c',72,18,233),text('l',52,32,'6 cm',8,'ink',{at:'end'}),text('rr',100,32,'8 cm',8,'ink',{at:'start'}),text('m',82,62,'10 cm',8),box('z1',26,78,38,18,'pale','',{flat:true,line:true}),box('z2',70,78,38,18,'pale','',{flat:true,line:true}),text('t1',26,73,'base 6',7.5),text('t2',70,73,'base 8',7.5),box('p',112,72,24,12,'yellow','6 cm',{size:8}),box('q',141,72,24,12,'pink','8 cm',{size:8}),box('u',126,85,24,9,'sky','10 cm',{size:7})],move:['p','q','u'],into:{z1:['q'],z2:['p']},wrong:'The right angle is between the 6 and 8 sides. They serve each other.',after:'Base 6 has height 8, and base 8 has height 6.',hint:'Which side is square to the base?'},
  {k:'choose',say:'Take 10 cm as base. Which height is right?',pic:right(drop('?')),options:[{t:'4.8 cm',ok:true},{t:'6 cm',why:'6 cm slants against the 10 cm side. It is longer than the height.'},{t:'8 cm',why:'8 cm slants too. The height is shorter than both.'}],then:right(drop()),after:'The height is shorter than both slanting sides: 4.8 cm.',hint:'The height is shorter than the slanting sides.'},
  {k:'type',say:'The corner leans out. Which length is the height, in m?',pic:[...obtuse(true).map(s=>s.id==='hw'&&s.k==='text'?{...s,fill:'ink' as const}:s),text('s',87,58,'10 m',8,'ink',{at:'start'})],answer:'8',unit:'m',wrong:{'5':'5 m is the base.','10':'10 m is a slanting side.'},after:'The drop outside the triangle, 8 m, is the height.',hint:'Find the right angle.'},
  {k:'many',say:'Tap every true sentence.',cards:['Each side has its own height','A height meets its base at 90°','The height is always inside','The longest side has the shortest height','A slant side can be the height of its own base'],ok:[0,1,3],wrong:{2:'A leaning triangle drops its height outside.',4:'A slanting side is not square to that base.'},after:'Three bases, three heights. Long base, short height.',hint:'Think of the 6, 8, 10 triangle.'},
  {k:'type',story:'A ramp makes a triangle. Ground 12 m, sloping plank 13 m, upright post 5 m.',say:'With the ground as base, what is the height?',pic:[...tri([[32,70],[128,70],[128,30]],'orange'),square('q',128,70,90),text('g',80,83,'12 m',9),text('p',132,53,'5 m',9,'ink',{at:'start'}),text('s',76,44,'13 m',9,'ink',{at:'end'})],answer:'5',unit:'m',wrong:{'13':'The plank slopes. It is not the height.','12':'12 m is the base.'},after:'The post is square to the ground: 5 m.',hint:'Which line meets the ground squarely?'},
  {k:'watch',say:'One triangle, turned: a new base and a new height.',pic:right(drop()),then:[...tri([[44,75],[116,75],[44,21]]),square('q',44,75,0),text('a',80,86,'8 cm',9),text('b',40,52,'6 cm',9,'ink',{at:'end'})],after:'Now 8 is the base and 6 is the height.'},
 ],
};
export default lesson;
