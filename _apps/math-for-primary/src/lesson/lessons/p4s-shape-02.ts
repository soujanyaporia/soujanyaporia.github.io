import {dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,square,ticks,type Pt} from './shared-solids';

/**
 * Draw rectangles and squares. The idea: go straight along the grid for one side, turn a square corner, and make facing sides the same.
 * What children get wrong: a slanting side, or facing sides of different lengths.
 */
const C=9;
/** Squared paper dots. at(i,j): i squares right and j up from the bottom left. */
const at=(i:number,j:number):Pt=>[44+i*C,72-j*C];
const paper=(cols=8,rows=7):Picture=>{const out:Picture=[];for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++)out.push(dot(`p${i}_${j}`,...at(i,j),.8,'grey'));return out;};
const path=(id:string,pts:Pt[],fill:'ink'|'blue'|'red'='blue'):Picture=>pts.slice(1).map((p,i)=>seg(id+i,pts[i],p,fill,2));
const rect=(w:number,h:number):Picture=>[...paper(),poly('r',[at(1,1),at(1+w,1),at(1+w,1+h),at(1,1+h)],'sky'),...square('c1',at(1,1),1,-1,3),...square('c2',at(1+w,1),-1,-1,3),...square('c3',at(1+w,1+h),-1,1,3),...square('c4',at(1,1+h),1,1,3)];
/** Left side 4 high already; the right side grows. */
const right=(v:number):Picture=>[...paper(),...path('s',[at(1,5),at(1,1),at(7,1)]),...path('g',[at(7,1),at(7,1+v)],'red'),...path('t',[at(1,5),at(7,1+v)],'ink'),text('a',at(1,3)[0]-4,at(1,3)[1]+3,'4',9,'ink',{at:'end'}),text('b',at(7,1)[0]+4,at(7,1+v/2)[1]+3,String(v),9,'red',{at:'start'})];
/** The top slides sideways by s squares. */
const lean=(s:number):Picture=>[...paper(10,6),poly('r',[at(2,1),at(7,1),at(7+s,5),at(2+s,5)],'sky'),...(s===0?[...square('c1',at(2,1),1,-1,3),...square('c2',at(7,1),-1,-1,3),...square('c3',at(7,5),-1,1,3),...square('c4',at(2,5),1,1,3)]:[])];
/** Three sides of a square, and three places the last corner could go. */
const corner=(extra:Picture=[]):Picture=>[...paper(),...path('s',[at(2,5),at(2,1),at(6,1)]),...extra];
const spot=(id:string,i:number,j:number,n:string)=>dot(id,...at(i,j),4.4,'yellow',n);
const whole:Picture=[...paper(),poly('r',[at(2,1),at(6,1),at(6,5),at(2,5)],'sky'),...ticks('a',at(2,1),at(6,1)),...ticks('b',at(6,1),at(6,5)),...ticks('c',at(2,5),at(6,5)),...ticks('d',at(2,1),at(2,5))];

const lesson:FlowLesson={
 can:'draw a rectangle or square of any size with square corners',
 beats:[
  {k:'slide',say:'Draw the right side. Make it match the left.',min:1,max:6,start:2,goal:4,pic:right,off:v=>v<4?`Right side ${v}, left side 4. The top slopes down.`:`Right side ${v}, left side 4. The top slopes up.`,after:'Both sides are 4, so the top runs straight across.',hint:'The left side is 4 squares.'},
  {k:'slide',say:'Slide the top until every corner is square.',min:-2,max:3,start:2,goal:0,pic:lean,off:()=>'The sides still lean. Make them go straight up.',after:'Straight up from the bottom gives square corners: a rectangle.',hint:'Each side must follow the dots straight up.'},
  {k:'tap',say:'Tap the dot that finishes a square.',pic:corner([spot('A',6,5,'A'),spot('B',7,5,'B'),spot('C',6,4,'C')]),hit:['A','B','C'],ok:['A'],wrong:{B:'That side would slant, and the top would be 5, not 4.',C:'That would make one side only 3 long.'},then:whole,after:'4 across and 4 up. A square.',hint:'The new sides must be 4 long too.'},
  {k:'choose',story:'Jun drew a shape. Its top and bottom are both 5, but the sides slant.',say:'Is it a rectangle?',pic:lean(2),options:[{t:'No, the corners are not square',ok:true},{t:'Yes, top and bottom match',why:'Matching sides are not enough. Look at the corners.'},{t:'Yes, it has four sides',why:'Many shapes have four sides. What else must a rectangle have?'}],then:lean(0),after:'A rectangle needs square corners as well.',hint:'Check one corner with a book.'},
  {k:'type',say:'Drawing a rectangle: bottom is 6 squares. How long is the top?',pic:[...paper(),...path('s',[at(1,5),at(1,1),at(7,1),at(7,5)])],answer:'6',unit:'squares',wrong:{'4':'That is the side. The top faces the bottom.','8':'Count the gaps along the bottom.'},then:rect(6,4),after:'Facing sides are equal: 6 squares.',hint:'The top faces the bottom.'},
  {k:'type',say:'A square has sides of 5 cm. How much line do you draw?',pic:[poly('r',[[55,15],[105,15],[105,65],[55,65]],'sky'),text('t',80,77,'5 cm',9)],answer:'20',unit:'cm',wrong:{'25':'25 is the space inside. Count the 4 sides.','10':'That is just 2 sides.'},after:'4 sides of 5 cm: 20 cm of line.',hint:'How many sides?'},
  {k:'choose',say:'You drew the bottom line. What comes next?',pic:[...paper(),...path('s',[at(1,1),at(7,1)])],options:[{t:'Square corner, then go straight up',ok:true},{t:'A slanting line',why:'A slant makes a corner that is not square.'},{t:'Another line across',why:'You need the sides before you can close the top.'}],then:[...paper(),...path('s',[at(1,5),at(1,1),at(7,1),at(7,5)]),...square('c1',at(1,1),1,-1,3),...square('c2',at(7,1),-1,-1,3)],after:'Mark equal lengths up both ends, then join the tops.',hint:'Rectangles have square corners.'},
  {k:'many',say:'Tap every rectangle made from exactly 12 little squares.',cards:['6 by 2','4 by 3','6 by 6','12 by 1','5 by 2'],ok:[0,1,3],wrong:{2:'6 by 6 has 36 little squares.',4:'5 by 2 has only 10.'},after:'6 × 2, 4 × 3 and 12 × 1 all make 12.',hint:'Rows times squares in a row.'},
  {k:'type',say:'24 little squares, 6 in a row. How many rows?',pic:[...paper(),...path('s',[at(1,1),at(7,1)])],answer:'4',wrong:{'18':'Share 24 into rows of 6.','6':'6 rows of 6 would be 36.'},then:[...rect(6,4),...[1,2,3].map(k=>seg('h'+k,at(1,1+k),at(7,1+k),'blue',.8)),...[2,3,4,5,6].map(k=>seg('v'+k,at(k,1),at(k,5),'blue',.8))],after:'4 rows of 6 make 24.',hint:'How many 6s are in 24?'},
  {k:'choose',story:'Aisha wants a square picture frame with one side 9 cm.',say:'What must the other three sides be?',pic:[...paper(),...path('s',[at(2,1),at(7,1)]),text('t',...at(4.5,1.6),'9 cm',9)],options:[{t:'9 cm, 9 cm, 9 cm',ok:true},{t:'9 cm and two of any length',why:'In a square, no side may differ.'},{t:'6 cm, 9 cm, 6 cm',why:'That makes a rectangle that is not a square.'}],after:'All four sides 9 cm, all corners square.',hint:'What makes a square?'},
 ],
 film:{scenes:[
  {say:'Ben wants to draw a neat square on dotted paper.',pic:paper(),then:[...paper(),...path('s',[at(2,1),at(6,1)])]},
  {say:'He draws the bottom: four steps along.',pic:[...paper(),...path('s',[at(2,1),at(6,1)])],then:[...paper(),...path('s',[at(2,1),at(6,1)]),text('a',...at(4,1.5),'4',10)]},
  {say:'Then he rushes up, and the side leans.',pic:[...paper(),...path('s',[at(2,1),at(6,1)])],then:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(8,4)],'red')]},
  {say:'Is that a square corner?',pic:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(8,4)],'red')],ask:{options:['No','Yes'],ok:0,no:{1:'Hold the corner of a book there. There is a gap.'}}},
  {say:'No. So go straight up the dots, four steps.',pic:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(8,4)],'red')],then:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)]),...square('c',at(6,1),-1,-1,3)]},
  {say:'Do the same on the other end. Again, four steps up.',pic:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)])],then:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)]),...path('l',[at(2,1),at(2,5)])]},
  {say:'How long will the top line be?',pic:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)]),...path('l',[at(2,1),at(2,5)])],ask:{options:['4 steps','6 steps'],ok:0,no:{1:'The two side ends are as far apart as the bottom.'}}},
  {say:'Four. Join the tops, and there is the square.',pic:[...paper(),...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)]),...path('l',[at(2,1),at(2,5)])],then:[...whole,...path('s',[at(2,1),at(6,1)]),...path('u',[at(6,1),at(6,5)]),...path('l',[at(2,1),at(2,5)]),...path('t',[at(2,5),at(6,5)])]},
  {say:'Remember: straight lines, square corners, facing sides equal.',pic:whole,then:rect(6,4)},
 ]},
};
export default lesson;
