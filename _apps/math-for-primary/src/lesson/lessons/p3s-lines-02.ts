import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,sq,type P} from './shared-angles';

/**
 * Draw parallel and perpendicular lines. The idea: a set square keeps the corner square; equal gaps keep lines parallel.
 * What children get wrong: they join dots at different heights and call it parallel, or draw "upright" by eye.
 */
const floor=(y=74):Picture=>[seg('base',[14,y],[146,y],'ink',2)];
/** A set square standing on the line, its square corner at x. */
const square=(x:number,y=74):Picture=>[poly('ss',[[x,y],[x+34,y],[x,y-60]],'lime'),poly('hole',[[x+6,y-7],[x+19,y-7],[x+6,y-30]],'white'),sq('ssq',x,y,0,5)];
const drawn=(x:number,y=74):Picture=>[seg('new',[x,y],[x,8],'red',2),sq('nq',x,y,90,6)];
const dot=(x:number,y:number):Picture=>[{id:'P',k:'dot',x,y,r:2.4,fill:'red'},text('Pt',x-7,y+2,'P',8,'red')];
const slideSq=(v:number):Picture=>[...floor(),...square(v),...dot(60,22)];
/** A line 3 squares above the base; the right end's height is slid. u is one centimetre. */
const u=10;
const gaps=(h:number,join=true):Picture=>[...floor(),...(join?[seg('two',[36,74-3*u],[122,74-h*u],h===3?'green':'red',2)]:[]),seg('g1',[36,74],[36,74-3*u],'grey',.9,true),seg('g2',[122,74],[122,74-h*u],'grey',.9,true),{id:'d1',k:'dot',x:36,y:74-3*u,r:2.4,fill:'blue'},{id:'d2',k:'dot',x:122,y:74-h*u,r:2.4,fill:'blue'},text('h1',24,62,'3 cm',7),text('h2',137,62,`${h} cm`,7)];
const lines=(a:number,b:number):Picture=>[...floor(),seg('two',[20,74-a*u],[140,74-b*u],'red',2),seg('g1',[36,74],[36,74-a*u-(b-a)*u*16/120],'grey',.9,true),seg('g2',[122,74],[122,74-a*u-(b-a)*u*102/120],'grey',.9,true)];
const tools=(on=''):Picture=>[box('r',28,44,36,44,on==='r'?'yellow':'pale','',{line:true}),box('s',80,44,36,44,on==='s'?'yellow':'pale','',{line:true}),box('c',132,44,36,44,on==='c'?'yellow':'pale','',{line:true}),box('rr',28,44,30,9,'brown'),...[0,1,2,3,4,5].map(i=>seg(`m${i}`,[16+i*5,40],[16+i*5,44],'ink',.6)),poly('t',[[68,58],[94,58],[68,28]],'lime'),{id:'o',k:'dot',x:132,y:44,r:13,fill:'white'},text('tr',28,80,'ruler'),text('ts',80,80,'set square',7),text('tc',132,80,'coin')];
const order=(a:P,b:P,c:P,done=false):Picture=>[...['1','2','3'].map((n,i)=>box(`z${n}`,30+i*50,50,40,24,'pale','',{flat:true,line:true})),...['1','2','3'].map((n,i)=>text(`n${n}`,30+i*50,72,['first','next','last'][i],6.5)),box('lay',...(done?[80,50]:a) as [number,number],38,18,'sky','set square',{size:6.5}),box('rule',...(done?[130,50]:b) as [number,number],38,18,'lime','draw along',{size:6.5}),box('base',...(done?[30,50]:c) as [number,number],38,18,'yellow','first line',{size:6.5})];
const lesson:FlowLesson={
 can:'draw a line parallel or perpendicular to another, using a set square',
 beats:[
  {k:'slide',say:'Slide the set square until its upright edge reaches P.',min:20,max:100,step:10,start:20,goal:60,pic:slideSq,off:v=>v<60?'The edge is left of P. Slide further.':'You went past P. Slide back.',then:[...floor(),...square(60),...drawn(60),...dot(60,22)],after:'Draw along that edge. The line through P is perpendicular.',hint:'P should sit right on the upright edge.'},
  {k:'slide',say:'Now move the second dot so the line is parallel.',min:1,max:6,start:5,goal:3,pic:gaps,off:v=>v>3?'The line climbs away from the base. Lower the dot.':'The line runs down to the base. Raise the dot.',after:'Both dots are 3 cm up. Equal gaps make parallel lines.',hint:'Make the two heights the same.'},
  {k:'choose',story:'Siti marks 3 cm above one end and 5 cm above the other. She joins the dots.',say:'Why is her line not parallel?',pic:gaps(5),options:[{t:'The two gaps differ',ok:true},{t:'The line is too short',why:'Making it longer would not make the gaps match.'},{t:'It should be upright',why:'A parallel line runs beside the base, not up from it.'}],then:gaps(3),after:'Parallel lines need the same gap at both ends.',hint:'Compare 3 cm with 5 cm.'},
  {k:'choose',say:'Which tool helps you draw a square corner?',pic:tools(),options:[{t:'Set square',ok:true},{t:'Ruler on its own',why:'A ruler draws straight lines, but it cannot tell you the angle.'},{t:'Coin',why:'A coin is round. It has no corners.'}],then:tools('s'),after:'A set square has a square corner built in.',hint:'Which one has a square corner?'},
  {k:'drag',say:'Put the steps for a perpendicular line in order.',pic:order([80,16],[132,24],[28,24]),move:['lay','rule','base'],into:{z1:['base'],z2:['lay'],z3:['rule']},wrong:'You need a line first, before the set square has anything to sit on.',then:order([0,0],[0,0],[0,0],true),after:'Line first, then set square on it, then draw along its edge.',hint:'What must the set square rest on?'},
  {k:'choose',say:'Which picture shows the set square used correctly?',pic:[seg('a',[12,66],[70,66],'ink',2),poly('g',[[28,66],[52,66],[28,28]],'lime'),sq('gq',28,66,0,5),seg('b',[92,66],[150,66],'ink',2),poly('h',[[108,66],[130,56],[92,32]],'lime'),text('ta',41,82,'A'),text('tb',121,82,'B')],options:[{t:'A',ok:true},{t:'B',why:'The side is not flat on the line, so the upright edge will lean.'}],after:'One side of the square corner must lie along the line.',hint:'Look for a side resting flat on the line.'},
  {k:'type',say:'The first dot is 4 cm above. How high should the second be?',pic:[...floor(),{id:'d1',k:'dot',x:40,y:34,r:2.4,fill:'blue'},seg('g1',[40,74],[40,34],'grey',.9,true),text('h1',27,56,'4 cm',7),seg('g2',[118,74],[118,34],'grey',.9,true),text('h2',132,56,'? cm',7)],answer:'4',wrong:{'8':'Do not add. The gap must stay as it was.','3':'A smaller height would make the line slope down.','5':'A bigger height would make the line slope up.'},then:[...floor(),seg('two',[20,34],[140,34],'green',2),{id:'d1',k:'dot',x:40,y:34,r:2.4,fill:'blue'},{id:'d2',k:'dot',x:118,y:34,r:2.4,fill:'blue'},seg('g1',[40,74],[40,34],'grey',.9,true),seg('g2',[118,74],[118,34],'grey',.9,true),text('h1',27,56,'4 cm',7),text('h2',132,56,'4 cm',7)],after:'The same height, 4 cm, keeps the two lines parallel.',hint:'What makes two lines keep the same gap?'},
  {k:'choose',story:'Ravi wants a shelf that stays level, parallel to the floor.',say:'What should he measure?',pic:[...floor(82),seg('wall',[20,82],[20,10],'ink',2),box('shelf',76,34,90,5,'brown'),seg('g1',[36,82],[36,37],'grey',.9,true),seg('g2',[116,82],[116,37],'grey',.9,true)],options:[{t:'The height at both ends',ok:true},{t:'The height at one end only',why:'The other end could still droop.'},{t:'The length of the shelf',why:'A long or short shelf can still slope.'}],after:'Equal heights at both ends make the shelf level.',hint:'A parallel line needs two equal gaps.'},
 ],
 film:{scenes:[
  {say:'Mei wants to draw a line straight up from this line, through point P.',pic:[...floor(),...dot(60,22)]},
  {say:'Can she trust her eyes? Her line leans a little.',pic:[...floor(),...dot(60,22)],then:[...floor(),...dot(60,22),seg('new',[72,74],[57,8],'grey',2)]},
  {say:'A set square has a perfect square corner. Rest one side on the line.',pic:[...floor(),...dot(60,22),...square(22)],then:[...floor(),...dot(60,22),...square(30)]},
  {say:'Where should she slide it to?',pic:[...floor(),...dot(60,22),...square(30)],ask:{options:['Until the edge touches P','To the end of the line'],ok:0,no:{1:'The new line must go through P. Where must the edge be?'}}},
  {say:'Slide until the upright edge reaches P. Then draw along it.',pic:[...floor(),...dot(60,22),...square(30)],then:[...floor(),...square(60),...drawn(60),...dot(60,22)]},
  {say:'For a parallel line, keep the same gap. Mark two dots just as high.',pic:[...floor(),...drawn(60),...dot(60,22)],then:gaps(3,false)},
  {say:'She joins these dots. Will this line be parallel?',pic:gaps(5),ask:{options:['No, the heights differ','Yes, it is straight'],ok:0,no:{1:'Straight is not enough. Do the two gaps match?'}}},
  {say:'No. Move the dot until both heights match. Now it is parallel.',pic:gaps(5),then:gaps(3)},
  {say:'Square corner for perpendicular. Equal gaps for parallel.',pic:[...floor(),...drawn(50)],then:[...floor(),...drawn(50),seg('p2',[14,40],[146,40],'blue',2)]},
 ]},
};
export default lesson;
void lines;
