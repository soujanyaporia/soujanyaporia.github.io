import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-shape-01';
import {poly,seg,square,ticks,type Pt} from './shared-solids';

/**
 * What makes a square a square? P5 foundation. The idea: a square keeps every rectangle rule, and adds four equal sides.
 * What children get wrong: they think a square is not a rectangle, or forget that facing sides are equal.
 */
interface Look {corners?:boolean;marks?:boolean;w?:string;h?:string}
/** A rectangle w by h board units, centred at cx,cy. */
const rect=(id:string,cx:number,cy:number,w:number,h:number,o:Look={corners:true}):Picture=>{const a:Pt=[cx-w/2,cy+h/2],b:Pt=[cx+w/2,cy+h/2],c:Pt=[cx+w/2,cy-h/2],d:Pt=[cx-w/2,cy-h/2];
 return [poly(id+'p',[a,b,c,d],'sky'),...(o.corners?[...square(id+'c1',a,1,-1),...square(id+'c2',b,-1,-1),...square(id+'c3',c,-1,1),...square(id+'c4',d,1,1)]:[]),
  ...(o.marks?[...ticks(id+'t1',a,b,w===h?1:2),...ticks(id+'t3',d,c,w===h?1:2),...ticks(id+'t2',b,c),...ticks(id+'t4',a,d)]:[]),
  ...(o.w?[text(id+'w',cx,a[1]+10,o.w,9)]:[]),...(o.h?[text(id+'h',a[0]-5,cy+3,o.h,9,'ink',{at:'end'})]:[])];};
const stretch=(w:number):Picture=>rect('s',80,39,w*7,56,{corners:true,w:`${w} cm`,h:'8 cm'});
/** Two equal squares side by side. */
const two=(a:string,b=''):Picture=>[...rect('a',58,40,44,44,{corners:true,w:a}),...rect('b',102,40,44,44,{corners:true}),...(b?[text('bb',102,72,b,9)]:[])];
/** A square corner split by a given line 35 degrees up from the bottom side. */
const split=(t:string):Picture=>{const x=48,y=78,s=66;return [...rect('s',x+s/2,y-s/2,s,s,{}),seg('l',[x,y],[x+s,y-s*Math.tan(35*Math.PI/180)],'ink',1.4),...square('c',[x+s,y],-1,-1),
 {id:'m1',k:'arc',x,y,r:22,from:0,to:35,fill:'orange',w:1.3},text('t1',x+31,y-6,'35°',8,'orange'),{id:'m2',k:'arc',x,y,r:14,from:35,to:90,fill:'purple',w:1.3},text('t2',x+13,y-21,t,8,'purple')];};

const lesson:FlowLesson={
 ...base,
 can:'use the rules of squares and rectangles to find missing sides and angles',
 beats:[
  {k:'slide',say:'This rectangle is 8 cm tall. Make it a square.',min:4,max:15,start:13,goal:8,pic:stretch,off:v=>`It is ${v} cm by 8 cm. All four sides must match.`,then:rect('s',80,39,56,56,{corners:true,marks:true,w:'8 cm',h:'8 cm'}),after:'A square: four square corners and four sides of 8 cm.',hint:'Width must equal height.'},
  {k:'slide',say:'Still 8 cm tall. Make the perimeter 40 cm.',min:4,max:15,start:8,goal:12,pic:stretch,off:v=>`${v} + 8 + ${v} + 8 = ${2*v+16} cm. We want 40.`,after:'12 + 8 + 12 + 8 = 40. Facing sides are equal.',hint:'Two heights use 16 cm.'},
  base.beats[2],
  base.beats[3],
  {k:'type',say:'This rectangle is 14 cm by 6 cm. Find its perimeter.',pic:rect('s',80,39,98,42,{corners:true,w:'14 cm',h:'6 cm'}),answer:'40',unit:'cm',wrong:{'20':'That is only two sides. There are four.','84':'That is the space inside, not the edge.'},then:rect('s',80,39,98,42,{corners:true,marks:true,w:'14 cm',h:'6 cm'}),after:'14 + 6 + 14 + 6 = 40 cm.',hint:'Facing sides are equal.'},
  {k:'type',say:'A square has a perimeter of 52 cm. Find one side.',pic:rect('s',80,39,56,56,{corners:true,marks:true,w:'? cm'}),answer:'13',unit:'cm',wrong:{'26':'52 ÷ 2 is for two sides. A square has four.','48':'Share 52 between four equal sides.'},then:rect('s',80,39,56,56,{corners:true,marks:true,w:'13 cm'}),after:'52 ÷ 4 = 13 cm.',hint:'Four equal sides.'},
  {k:'choose',say:'A rectangle. Two sides are 9 cm and 4 cm. The other two?',pic:rect('s',80,39,99,44,{corners:true,w:'9 cm',h:'4 cm'}),options:[{t:'9 cm and 4 cm',ok:true},{t:'9 cm and 9 cm',why:'The side facing the 4 cm side is also 4 cm.'},{t:'5 cm and 5 cm',why:'Do not take away. Facing sides match.'}],then:rect('s',80,39,99,44,{corners:true,marks:true,w:'9 cm',h:'4 cm'}),after:'Facing sides of a rectangle are equal.',hint:'Which side does each one face?'},
  {k:'type',say:'A line splits a square corner. Find a.',pic:split('a'),answer:'55',wrong:{'145':'A square corner is 90°, not 180°.','35':'The two parts need not be equal.'},then:split('55°'),after:'90° − 35° = 55°.',hint:'The two parts fill the square corner.'},
  base.beats[7],
  {k:'type',say:'Two equal squares make a rectangle 18 cm long. One side?',pic:two(''),answer:'9',unit:'cm',wrong:{'18':'18 cm covers both squares.','36':'Share 18 between two squares.'},then:two('9 cm','9 cm'),after:'18 ÷ 2 = 9 cm.',hint:'The two squares are the same.'},
  {k:'type',story:'Priya puts two square tiles with 9 cm sides side by side.',say:'What is the perimeter of the new rectangle?',pic:two('9 cm','9 cm'),answer:'54',unit:'cm',wrong:{'72':'The touching sides are inside now. Do not count them.','36':'That is around one tile.','27':'Go all the way round.'},after:'18 + 9 + 18 + 9 = 54 cm.',hint:'The long side is 18 cm.'},
 ],
};
export default lesson;
