import {text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {mark,ray,wedge} from './shared-angles';

/**
 * Bigger or smaller than square? The idea: the size of an angle is how wide it opens, checked against a square corner.
 * What children get wrong: they think longer lines make a bigger angle.
 */
const corner=(id:string,x:number,y:number,v:number,len:number,fill:Paint='orange',b=0,r=9):Picture=>[...(r?[mark(`${id}m`,x,y,r,b,b+v,fill)]:[]),ray(`${id}a`,x,y,len,b),ray(`${id}b`,x,y,len,b+v)];
/** A square corner to check against, drawn faintly under the angle. */
const guide=(x:number,y:number,r=26,b=0):Picture=>[wedge('g',x,y,r,b,b+90,'yellow')];
const word=(v:number)=>v<90?'smaller':v>90?'bigger':'a right angle';
const open=(v:number):Picture=>[...guide(52,70,30),...corner('k',52,70,v,54),text('w',112,20,word(v),9,v<90?'blue':v>90?'red':'green')];
const long=(len:number):Picture=>[...corner('k',45,72,40,len,'blue'),text('w',80,14,len<50?'short lines':'long lines',7)];
const two=(on:boolean):Picture=>[...(on?[wedge('ga',10,70,20,0,90,'yellow'),wedge('gb',116,70,20,0,90,'yellow')]:[]),...corner('a',10,70,40,68,'blue'),...corner('b',116,70,120,30,'red'),text('ta',44,86,'A'),text('tb',120,86,'B')];
const sorted=(on:boolean):Picture=>[...(on?[wedge('g1',12,62,14,0,90,'yellow'),wedge('g2',60,62,14,0,90,'yellow'),wedge('g3',96,62,14,20,110,'yellow'),wedge('g4',136,62,14,0,90,'yellow')]:[]),...corner('a',12,62,55,32,'orange',0,0),...corner('b',60,62,135,22,'orange',0,0),...corner('c',96,62,90,30,'orange',20,0),...corner('d',136,62,100,20,'orange',0,0),text('ta',24,78,'A'),text('tb',52,78,'B'),text('tc',96,78,'C'),text('td',134,78,'D')];
const hands=(v:number,on=false):Picture=>[{id:'f',k:'pie',x:80,y:45,r:40,from:0,to:360,fill:'white'},...(on?[wedge('g',80,45,24,0,90,'yellow')]:[]),ray('m',80,45,33,90,'red',1.4),ray('h',80,45,24,90-v,'ink',2.4),{id:'c',k:'dot',x:80,y:45,r:2,fill:'ink'}];
const lesson:FlowLesson={
 can:'say whether an angle is smaller than, equal to or bigger than a right angle',
 beats:[
  {k:'slide',say:'Open the angle until it is bigger than a right angle.',min:30,max:150,step:10,start:50,goal:130,pic:open,off:v=>v<90?'It is still inside the yellow square corner.':v===90?'That is exactly a right angle. Open it more.':'Bigger now. Open it to 3 clear steps past the yellow.',after:'Opening past the square corner makes it bigger than a right angle.',hint:'Push the arm well past the yellow paper.'},
  {k:'slide',say:'Make the lines longer. Does the angle open wider?',min:30,max:90,step:10,start:30,goal:90,pic:long,off:()=>'Stretch the lines as long as they go.',after:'The lines grew, but the opening stayed the same. So the angle did not change.',hint:'Slide all the way to the right.'},
  {k:'choose',story:'Ravi says, “Angle A is bigger, because its lines are longer.”',say:'Which angle is really bigger?',pic:two(false),options:[{t:'B, it opens wider',ok:true},{t:'A, its lines are longer',why:'Think of the last screen. Did longer lines open the angle?'},{t:'They are equal',why:'Look at the gap between the two lines of each one.'}],then:two(true),after:'A is smaller than a right angle. B is bigger than one.',hint:'Look at the opening, not the length.'},
  {k:'many',say:'Tap every angle bigger than a right angle.',pic:sorted(false),cards:['A','B','C','D'],ok:[1,3],wrong:{0:'A fits inside a square corner.',2:'C is turned, but it is exactly a square corner.'},then:sorted(true),after:'B and D open wider than the yellow corner. D has short lines too.',hint:'Fit a square corner inside each one.'},
  {k:'choose',say:'The clock shows 2 o’clock. What is the angle?',pic:hands(60),options:[{t:'Smaller than a right angle',ok:true},{t:'A right angle',why:'A right angle would need the short hand to point at 3.'},{t:'Bigger than a right angle',why:'The short hand has not even reached 3.'}],then:hands(60,true),after:'The hands stop before the square corner does.',hint:'Where would the short hand point for a square corner?'},
  {k:'choose',say:'Now it is 5 o’clock. What is the angle?',pic:hands(150),options:[{t:'Bigger than a right angle',ok:true},{t:'Smaller than a right angle',why:'The short hand has gone well past 3.'},{t:'A right angle',why:'Past 3 means past the square corner.'}],then:hands(150,true),after:'It opens past the square corner.',hint:'Compare it with 3 o’clock.'},
  {k:'slide',say:'Now make a right angle exactly.',min:30,max:150,step:10,start:140,goal:90,pic:open,off:v=>v<90?'Smaller than a right angle. Open it.':'Bigger than a right angle. Close it.',after:'A right angle: not smaller, not bigger.',hint:'Line the arm up with the edge of the yellow paper.'},
  {k:'choose',story:'Siti opens her laptop so the screen leans back, away from her.',say:'What angle does the laptop make?',pic:[mark('m',60,70,12,0,115),ray('a',60,70,56,0,'grey',4),ray('b',60,70,52,115,'blue',4),wedge('g',60,70,0.1,0,90,'none')],options:[{t:'Bigger than a right angle',ok:true},{t:'Smaller than a right angle',why:'A screen leaning back has opened past straight up.'},{t:'A right angle',why:'That would be straight up, with no leaning.'}],then:[wedge('g',60,70,28,0,90,'yellow'),mark('m',60,70,12,0,115),ray('a',60,70,56,0,'grey',4),ray('b',60,70,52,115,'blue',4)],after:'Leaning back goes past the square corner.',hint:'Straight up would be a right angle.'},
 ],
 film:{scenes:[
  {say:'Two angles called Long and Short are having an argument.',pic:[...corner('a',14,62,40,64,'green'),...corner('b',112,62,120,30,'red'),text('ta',42,80,'Long'),text('tb',114,80,'Short')]},
  {say:'Long says, my lines are longer, so my angle is bigger. Is that right?',pic:[...corner('a',14,62,40,64,'green'),...corner('b',112,62,120,30,'red'),text('ta',42,80,'Long'),text('tb',114,80,'Short')],ask:{options:['Yes, longer means bigger','No, look at the opening'],ok:1,no:{0:'Imagine very long scissors, almost shut. Are they open wide?'}}},
  {say:'Look at the opening. Short opens much wider.',pic:[...corner('a',14,62,40,64,'green'),...corner('b',112,62,120,30,'red'),text('ta',42,80,'Long'),text('tb',114,80,'Short')],then:[wedge('ga',14,62,20,0,90,'yellow'),wedge('gb',112,62,20,0,90,'yellow'),...corner('a',14,62,40,64,'green'),...corner('b',112,62,120,30,'red'),text('ta',42,80,'Long'),text('tb',114,80,'Short')]},
  {say:'A square corner helps us check. Inside it means smaller than a right angle.',pic:[...guide(40,72,34),...corner('a',40,72,20,66,'blue')],then:[...guide(40,72,34),...corner('a',40,72,50,56,'blue'),text('w',122,24,'smaller',10,'blue')]},
  {say:'Open wider until it matches. That is a right angle.',pic:[...guide(40,72,34),...corner('a',40,72,50,56,'blue'),text('w',122,24,'smaller',10,'blue')],then:[...guide(40,72,34),...corner('a',40,72,90,56,'green'),text('w',122,24,'right angle',10,'green')]},
  {say:'Open even wider, past the corner. What now?',pic:[...guide(62,72,34),...corner('a',62,72,90,56,'green')],then:[...guide(62,72,34),...corner('a',62,72,140,56,'red')],ask:{options:['Bigger than a right angle','Smaller than a right angle'],ok:0,no:{1:'The arm went past the yellow corner.'}}},
  {say:'Past the square corner means bigger than a right angle.',pic:[...guide(62,72,34),...corner('a',62,72,140,56,'red')],then:[...guide(62,72,34),...corner('a',62,72,140,56,'red'),text('w',122,24,'bigger',10,'red')]},
  {say:'Remember: look at how wide it opens, not how long the lines are.',pic:[...corner('a',30,70,60,60,'blue'),...corner('b',120,70,60,26,'orange')],then:[...corner('a',30,70,60,44,'blue'),...corner('b',106,70,60,44,'orange')]},
 ]},
};
export default lesson;
