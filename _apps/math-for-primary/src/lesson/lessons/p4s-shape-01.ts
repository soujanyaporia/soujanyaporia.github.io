import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,square,ticks,type Pt} from './shared-solids';

/**
 * What makes a square a square? The idea: a square is a rectangle (4 square corners, facing sides equal) whose 4 sides are all equal.
 * What children get wrong: they think a square is not a rectangle, or that 4 equal sides are enough.
 */
interface Look {corners?:boolean;marks?:boolean;w?:string;h?:string;fill?:'sky'|'yellow'}
/** A four-sided shape w by h board units. `lean` pushes the top sideways. */
const shape=(id:string,cx:number,cy:number,w:number,h:number,o:Look={},lean=0):Picture=>{
 const dy=Math.sqrt(Math.max(0,h*h-lean*lean)),a:Pt=[cx-(w+lean)/2,cy+dy/2],b:Pt=[a[0]+w,a[1]],c:Pt=[b[0]+lean,cy-dy/2],d:Pt=[a[0]+lean,cy-dy/2];
 return [poly(id+'p',[a,b,c,d],o.fill??'sky'),
  ...(o.corners&&!lean?[...square(id+'c1',a,1,-1),...square(id+'c2',b,-1,-1),...square(id+'c3',c,-1,1),...square(id+'c4',d,1,1)]:[]),
  ...(o.marks?[...ticks(id+'t1',a,b,w===h?1:2),...ticks(id+'t3',d,c,w===h?1:2),...ticks(id+'t2',b,c,1),...ticks(id+'t4',a,d,1)]:[]),
  ...(o.w?[text(id+'w',cx,a[1]+10,o.w,9)]:[]),...(o.h?[text(id+'h',a[0]-5,cy+3,o.h,9,'ink',{at:'end'})]:[])];};
const U=7;
/** The rectangle that stretches: w and h in cm. */
const stretch=(w:number,h=6,o:Look={corners:true}):Picture=>shape('s',80,40,w*U,h*U,{w:`${w} cm`,h:`${h} cm`,...o});
const cards:Picture=[poly('a',[[9,19],[39,19],[39,49],[9,49]],'sky'),poly('b',[[55,22],[105,22],[105,46],[55,46]],'sky'),poly('c',[[121,47],[145,47],[155,21],[131,21]],'sky'),poly('d',[[52,85],[96,85],[108,65],[64,65]],'sky'),box('A',24,59,14,12,'white','A',{line:true,size:8}),box('B',80,54,14,12,'white','B',{line:true,size:7}),box('C',136,59,14,12,'white','C',{line:true,size:8}),box('D',128,75,14,12,'white','D',{line:true,size:8})];
const row=(split:boolean):Picture=>[...[0,1,2].map(i=>poly('q'+i,[[35+i*30,24],[65+i*30,24],[65+i*30,54],[35+i*30,54]],i%2?'yellow':'sky')),text('t',80,70,'15 cm',9),seg('l',[35,60],[125,60],'ink',.9),seg('l1',[35,57],[35,63]),seg('l2',[125,57],[125,63]),...(split?[0,1,2].map(i=>text('n'+i,50+i*30,42,'5 cm',8)):[])];

const lesson:FlowLesson={
 can:'say what makes a rectangle a square, and use it to find sides',
 beats:[
  {k:'slide',say:'Stretch the rectangle until all four sides match.',min:3,max:12,start:11,goal:6,pic:v=>stretch(v),off:v=>`Width ${v} cm, height 6 cm. They do not match yet.`,after:'All 4 sides are 6 cm now. This rectangle is a square.',hint:'The height stays 6 cm.'},
  {k:'slide',say:'Now make a rectangle 9 cm wide.',min:3,max:12,start:6,goal:9,pic:v=>stretch(v,6,{corners:true,marks:true}),off:v=>`That is ${v} cm wide. We want 9.`,after:'Every corner stays square. Facing sides stay equal. That is a rectangle.',hint:'Drag to the right.'},
  {k:'tap',say:'Tap every shape with four square corners.',pic:cards,hit:['A','B','C','D'],ok:['A','B'],wrong:{C:'Look at its corners. Are they square, or leaning?',D:'Its corners lean. A book corner would not fit them.'},then:[...shape('a',34,38,34,34,{corners:true,marks:true}),...shape('b',112,38,58,28,{corners:true,marks:true}),text('ta',34,74,'square',9),text('tb',112,74,'rectangle',9)],after:'A and B have square corners. Only A has all sides equal too.',hint:'Would the corner of a book fit exactly?'},
  {k:'choose',story:'Siti says, “A square is not a rectangle. It is just a square.”',say:'What would you tell Siti?',pic:shape('s',80,45,50,50,{corners:true,marks:true}),options:[{t:'It is a rectangle too',ok:true},{t:'Siti is right',why:'Check the rectangle rules. Square corners? Facing sides equal?'},{t:'Only if you turn it',why:'Turning a shape does not change its sides or corners.'}],after:'It keeps every rectangle rule, and adds one more: equal sides.',hint:'What are the rules for a rectangle?'},
  {k:'choose',say:'Four equal sides here. Is it a square?',pic:shape('s',80,45,46,46,{marks:true},20),options:[{t:'No, the corners are not square',ok:true},{t:'Yes, the sides are equal',why:'Put the corner of a book in one corner. Does it fit?'},{t:'Yes, turn it and see',why:'Turning it never makes a leaning corner square.'}],then:shape('s',80,45,46,46,{marks:true,corners:true}),after:'A square needs square corners and equal sides. Both.',hint:'Look at the corners.'},
  {k:'type',say:'This square has sides of 8 cm. How far around?',pic:shape('s',80,40,50,50,{corners:true,marks:true,w:'8 cm'}),answer:'32',unit:'cm',wrong:{'16':'That is only 2 sides. A square has 4.','64':'That is the space inside. Walk around the edge.','8':'That is one side only.'},after:'4 sides of 8 cm make 32 cm.',hint:'All four sides are 8 cm.'},
  {k:'type',say:'This is a rectangle. How long is the top side?',pic:shape('s',80,40,84,35,{corners:true,w:'12 cm',h:'5 cm'}),answer:'12',unit:'cm',wrong:{'5':'That matches the short sides. Which side faces the top?','17':'Do not add. The top matches one side exactly.'},after:'Facing sides are equal, so the top is 12 cm.',hint:'Which side is opposite the top?'},
  {k:'many',say:'Tap what is true for every square and every rectangle.',cards:['4 square corners','Facing sides equal','All sides equal','4 straight sides','2 long, 2 short'],ok:[0,1,3],wrong:{2:'A long thin rectangle breaks this.',4:'A square breaks this.'},after:'The square has one extra rule: all sides equal.',hint:'Test each on a square and on a long rectangle.'},
  {k:'type',say:'3 equal squares make this rectangle. How wide is one?',pic:row(false),answer:'5',unit:'cm',wrong:{'15':'That is all three together.','3':'3 is how many squares. How long is each?','45':'Share 15, do not multiply.'},then:row(true),after:'15 ÷ 3 = 5 cm.',hint:'Three equal widths make 15 cm.'},
  {k:'type',story:'Ravi puts two 7 cm square tiles side by side.',say:'How far around the new rectangle?',pic:[...shape('a',59,42,42,42,{corners:true,w:'7 cm'}),...shape('b',101,42,42,42,{corners:true,fill:'yellow',w:'7 cm'})],answer:'42',unit:'cm',wrong:{'56':'The sides that touch are now inside. Do not count them.','28':'That is round one tile.','21':'Go all the way round.'},after:'14 + 7 + 14 + 7 = 42 cm.',hint:'The top is 14 cm long.'},
  {k:'choose',say:'4 square corners, sides 6 cm and 6 cm. Name it.',options:[{t:'Square',ok:true},{t:'Rectangle, not a square',why:'If two touching sides are 6, what are the other two?'},{t:'Cannot tell',why:'Facing sides are equal, so you know all four.'}],pic:shape('s',80,40,48,48,{corners:true,w:'6 cm',h:'6 cm'}),after:'All four sides are 6 cm: a square, and a rectangle too.',hint:'Find the other two sides.'},
 ],
 film:{scenes:[
  {say:'Mei has two boxes for shape cards. One says square. One says rectangle.',pic:[box('a',44,55,56,40,'yellow','square',{size:10,line:true}),box('b',116,55,56,40,'lime','rectangle',{size:10,line:true})],then:[box('a',44,62,56,40,'yellow','square',{size:10,line:true}),box('b',116,62,56,40,'lime','rectangle',{size:10,line:true}),poly('sp',[[68,8],[92,8],[92,32],[68,32]],'sky')]},
  {say:'First, what makes a rectangle? Four square corners.',pic:shape('s',80,45,84,48),then:shape('s',80,45,84,48,{corners:true})},
  {say:'And the sides that face each other are the same length.',pic:shape('s',80,45,84,48,{corners:true}),then:shape('s',80,45,84,48,{corners:true,marks:true})},
  {say:'Now squeeze it narrower, until all four sides match.',pic:shape('s',80,45,84,48,{corners:true,marks:true}),then:shape('s',80,45,48,48,{corners:true,marks:true})},
  {say:'Is this shape still a rectangle?',pic:shape('s',80,45,48,48,{corners:true,marks:true}),ask:{options:['Yes','No'],ok:0,no:{1:'Check the rules. Square corners? Facing sides equal?'}}},
  {say:'Yes! It keeps every rectangle rule. It is a square as well.',pic:shape('s',80,45,48,48,{corners:true,marks:true}),then:[...shape('s',80,38,48,48,{corners:true,marks:true}),text('n',80,82,'square and rectangle',9)]},
  {say:'Now push the top sideways. All four sides are still equal.',pic:shape('s',80,45,48,48,{marks:true,corners:true}),then:shape('s',80,45,48,48,{marks:true},22)},
  {say:'Is it still a square?',pic:shape('s',80,45,48,48,{marks:true},22),ask:{options:['No','Yes'],ok:0,no:{1:'Look at the corners. Are any of them square now?'}}},
  {say:'No. The corners lean. A square needs square corners and equal sides.',pic:shape('s',80,45,48,48,{marks:true},22),then:shape('s',80,45,48,48,{marks:true,corners:true})},
  {say:'Remember: a square is a rectangle with all four sides equal.',pic:shape('s',80,45,84,48,{marks:true,corners:true}),then:shape('s',80,45,48,48,{marks:true,corners:true})},
 ]},
};
export default lesson;
