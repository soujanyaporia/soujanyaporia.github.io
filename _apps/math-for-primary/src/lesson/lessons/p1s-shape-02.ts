import {box,dot,line,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Build with shapes. The idea: small shapes fitted edge to edge, with no gaps and no overlaps, make a new shape.
 * What children get wrong: leaving gaps, overlapping, or saying 2 quarter circles make a whole circle.
 */
type P=[number,number];
const poly=(id:string,x:number,y:number,pts:P[],fill:'sky'|'yellow'|'pink'|'lime'|'orange'):Shape=>({id,k:'poly',x,y,pts,fill,line:true});
const sq=(id:string,x:number,y:number,fill:'sky'|'yellow',s=34):Shape=>box(id,x,y,s,s,fill,undefined,{flat:true,line:true,r:.5});
const half=(id:string,x:number,y:number,side:'L'|'R',fill:'lime'|'pink',r=26):Shape=>({id,k:'pie',x,y,r,from:side==='R'?0:180,to:side==='R'?180:360,fill});
const quarter=(id:string,x:number,y:number,n:number,r=28):Shape=>({id,k:'pie',x,y,r,from:n*90,to:n*90+90,fill:(['orange','yellow','lime','pink'] as const)[n]});
/** A right-angled half of a square: 'a' is bottom left, 'b' is top right. */
const wedge=(id:string,x:number,y:number,k:'a'|'b',s=40):Shape=>k==='a'?poly(id,x,y,[[-s/2,-s/2],[s/2,s/2],[-s/2,s/2]],'yellow'):poly(id,x,y,[[-s/2,-s/2],[s/2,-s/2],[s/2,s/2]],'sky');
const two=(gap:number):Picture=>[sq('a',63-gap/2,45,'sky'),sq('b',97+gap/2,45,'yellow')];
const halves=(gap:number):Picture=>[half('a',80-gap/2,45,'L','lime',30),half('b',80+gap/2,45,'R','pink',30)];
const four=(n:number):Picture=>[{id:'ring',k:'pie',x:80,y:45,r:36,from:0,to:360,fill:'white'},...Array.from({length:n},(_,i)=>quarter(`q${i}`,80,45,i,36)),dot('m',80,45,1.2,'ink')];
const lesson:FlowLesson={
 can:'join shapes to make a new shape',
 beats:[
  {k:'slide',say:'Push the two squares together.',min:0,max:10,start:8,goal:0,pic:v=>two(v*4),off:()=>'There is still a gap. Push them closer.',after:'2 squares side by side make a rectangle.',hint:'Slide until they touch.'},
  {k:'slide',say:'Now join the two half circles.',min:0,max:10,start:7,goal:0,pic:v=>halves(v*4),off:()=>'There is still a gap. Push them closer.',after:'2 half circles make 1 whole circle.',hint:'Flat side to flat side.'},
  {k:'slide',say:'Add quarter circles until the circle is full.',min:1,max:4,start:1,goal:4,pic:v=>four(v),off:v=>`${v} so far. There is still a space.`,after:'4 quarter circles make 1 whole circle.',hint:'Fill every space.'},
  {k:'choose',story:'Jun says, “2 quarter circles make a whole circle.”',say:'What do 2 quarter circles make?',pic:[quarter('q0',40,62,0,36),quarter('q1',120,62,3,36)],options:[{t:'A half circle',ok:true},{t:'A whole circle',why:'Picture them joined. How much of the circle is still empty?'},{t:'A square',why:'Their round edges stay round.'}],then:[{...quarter('q0',80,58,0,36)},{...quarter('q1',80,58,3,36)}],after:'2 quarters make a half circle.',hint:'Join them side by side.'},
  {k:'drag',say:'Make a square. Drag the triangle that fits.',pic:[box('z',80,45,48,48,'pale',undefined,{flat:true,line:true}),wedge('a',80,45,'a'),wedge('b',24,45,'b'),poly('c',136,45,[[-20,-20],[20,-20],[-20,20]],'pink')],move:['b','c'],into:{z:['b']},wrong:'That one overlaps and leaves a gap. Try the other.',then:[wedge('a',80,45,'a',56),wedge('b',80,45,'b',56)],after:'2 triangles fill the square. No gaps, no overlaps.',hint:'Which one fills the empty corner?'},
  {k:'type',say:'How many small squares fill the big square?',pic:[sq('s',30,45,'yellow',32),box('a',104,45,64,64,'pale',undefined,{flat:true,line:true})],answer:'4',wrong:{'2':'2 squares only make a rectangle.','8':'Count only the squares you need to fill it.'},then:[sq('s',30,45,'yellow',32),sq('a',88,29,'sky',32),sq('b',120,29,'yellow',32),sq('c',88,61,'yellow',32),sq('d',120,61,'sky',32)],after:'2 rows of 2 small squares.',hint:'Think of 2 rows.'},
  {k:'choose',say:'Which two shapes make this house?',pic:[sq('a',80,58,'sky',40),poly('r',80,38,[[-20,0],[20,0],[0,-24]],'orange')],options:[{t:'Square and triangle',ok:true},{t:'Two squares',why:'Where would the pointed roof come from?'},{t:'Square and circle',why:'Look at the roof. It has straight sides.'}],after:'A triangle on a square makes a house.',hint:'Look at the roof and the wall.'},
  {k:'choose',say:'Which fit has no gaps and no overlaps?',pic:[sq('a',20,45,'sky',28),sq('b',53,45,'yellow',28),sq('c',104,45,'sky',28),sq('d',132,45,'yellow',28),text('x',36,78,'A',11),text('y',118,78,'B',11)],options:[{t:'B',ok:true},{t:'A',why:'Look between them. Is there a space?'}],after:'Shapes must touch exactly, with no space.',hint:'Look between each pair.'},
  {k:'type',say:'A circle is cut into quarters. How many pieces?',pic:[{id:'c',k:'pie',x:80,y:45,r:36,from:0,to:360,fill:'orange'}],answer:'4',wrong:{'2':'2 pieces would be halves.','3':'Quarters means 4 equal pieces.'},then:[...four(4),line('h',44,45,116,45,'ink',{w:1}),line('v',80,9,80,81,'ink',{w:1})],after:'4 quarter circles.',hint:'Think of a cross through the middle.'},
 ],
 film:{scenes:[
  {say:'Aisha has small tiles. Can they make bigger shapes?',pic:[sq('a',34,45,'sky'),sq('b',126,45,'yellow')]},
  {say:'Push two squares together, side by side.',pic:two(48),then:two(0)},
  {say:'No gap, no overlap. Now it is one rectangle.',pic:two(0),then:[...two(0),text('n',80,78,'rectangle',10)]},
  {say:'What do two more squares on top make?',pic:two(0),ask:{options:['A big square','A circle','A triangle'],ok:0,no:{1:'Squares have straight sides. Nothing gets round.',2:'Count the corners around the outside.'}}},
  {say:'A big square, made of four small ones.',pic:two(0),then:[sq('a',63,59,'sky'),sq('b',97,59,'yellow'),sq('c',63,25,'yellow'),sq('d',97,25,'sky')]},
  {say:'Two half circles join into a whole circle.',pic:halves(40),then:halves(0)},
  {say:'How many quarter circles fill a whole circle?',pic:four(1),ask:{options:['Four','Two','Three'],ok:0,no:{1:'Two quarters only fill half.',2:'Three leave one space empty.'}}},
  {say:'One, two, three, four. A whole circle.',pic:four(1),then:four(4)},
  {say:'Remember. Fit them exactly, with no gaps and no overlaps.',pic:[wedge('a',40,45,'a'),wedge('b',120,45,'b')],then:[wedge('a',80,45,'a',56),wedge('b',80,45,'b',56)]},
 ]},
};
export default lesson;
