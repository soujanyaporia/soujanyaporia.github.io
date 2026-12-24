import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,mark,ray,seg,shape,sq,wedge,type P} from './shared-angles';

/**
 * Spot a right angle. The idea: a right angle is a square corner, and a folded paper corner checks it anywhere.
 * What children get wrong: they think a corner must sit flat to be a right angle; a tilted one "is not".
 */
/** A folded paper checker: its point at x,y, its first edge turned to angle a. */
const checker=(id:string,x:number,y:number,a:number,r=30):Picture=>[wedge(id,x,y,r,a,a+90,'yellow')];
/** A corner that opens v degrees from an arm at angle b. */
const corner=(id:string,x:number,y:number,b:number,v:number,len=34,show=true):Picture=>[...(show?[mark(`${id}m`,x,y,9,b,b+v)]:[]),ray(`${id}a`,x,y,len,b),ray(`${id}b`,x,y,len,b+v)];
/** The sliding picture: the checker lies on the still arm. */
const open=(b:number,x:number,y:number)=>(v:number):Picture=>[...checker('c',x,y,b,32),...corner('k',x,y,b,v,60)];
/** Three corners to compare: 70, a turned right angle, and 115. */
const three=(extra:Picture=[]):Picture=>[box('za',29,46,46,66,'pale','',{flat:true}),box('zb',80,46,46,66,'pale','',{flat:true}),box('zc',131,46,46,66,'pale','',{flat:true}),
 ...extra,...corner('a',20,60,0,70,30,false),...corner('b',80,62,45,90,28,false),...corner('c',130,60,0,115,23,false),text('ta',29,88,'A'),text('tb',80,88,'B'),text('tc',131,88,'C')];
const four=(on:boolean):Picture=>[...(on?[...checker('k1',10,54,0,14),...checker('k3',86,50,30,14)]:[]),...corner('a',10,54,0,90,28,false),...corner('b',42,54,0,60,26,false),...corner('c',86,50,30,90,22,false),...corner('d',132,54,0,130,24,false),text('ta',20,70,'A'),text('tb',52,70,'B'),text('tc',86,70,'C'),text('td',134,70,'D')];
const house:P[]=[[45,82],[115,82],[115,42],[80,12],[45,42]];
const win=(on:boolean):Picture=>[...shape('w',[[40,18],[120,18],[120,74],[40,74]],'sky',2),seg('wv',[80,18],[80,74],'ink',1),...(on?[sq('q1',40,74,0),sq('q2',120,74,90),sq('q3',120,18,180),sq('q4',40,18,270)]:[])];
const clockFace=(id:string,x:number,h:number,on=false):Picture=>{const a=90-30*h;return [{id:`${id}f`,k:'pie',x,y:40,r:22,from:0,to:360,fill:'white'},...(on?[sq(`${id}q`,x,40,0,6)]:[]),ray(`${id}m`,x,40,18,90,'red',1.2),ray(`${id}h`,x,40,13,a,'ink',2),{id:`${id}c`,k:'dot',x,y:40,r:1.5,fill:'ink'},text(`${id}t`,x,76,`${h} o’clock`)];};
const flat=(on:boolean):Picture=>[...(on?checker('c',80,46,45,24):[]),...corner('k',80,46,45,90,40,on),text('m',80,70,'Is this one square?')];
const lesson:FlowLesson={
 can:'spot a right angle, even when it is turned',
 beats:[
  {k:'slide',say:'Open the corner until the yellow paper fits exactly.',min:30,max:150,step:10,start:40,goal:90,pic:open(0,64,73),off:v=>v<90?'The lines cut across the paper. Open it more.':'There is a gap beside the paper. Close it a bit.',after:'It fits! A square corner like this is called a right angle.',hint:'No gap, and no line across the paper.'},
  {k:'slide',say:'This corner is tilted. Fit the paper again.',min:30,max:150,step:10,start:130,goal:90,pic:open(30,74,70),off:v=>v<90?'Too narrow for the paper. Open it more.':'You can still see a gap. Close it a bit.',after:'Turned or not, the paper fits. It is still a right angle.',hint:'Watch the edge of the yellow paper.'},
  {k:'tap',say:'Tap the right angle.',pic:three(),hit:['za','zb','zc'],ok:['zb'],wrong:{za:'This one is narrower than the paper corner. Try it in your head.',zc:'This one is wider than a square corner.'},then:three([...checker('k',80,62,45,16),sq('q',80,62,45)]),after:'B is a right angle. It only looks different because it is turned.',hint:'Imagine turning your paper corner to fit each one.'},
  {k:'choose',story:'Mei says, “This is not a right angle. It has no flat line at the bottom.”',say:'What would you tell Mei?',pic:flat(false),options:[{t:'Turn the paper to check it',ok:true},{t:'Mei is right',why:'Turn a book on your desk. Do its corners change shape?'},{t:'Only upright corners count',why:'The corners of a tilted book are still the same corners.'}],then:flat(true),after:'The paper fits, so it is a right angle. No flat line needed.',hint:'Does turning change how wide the corner is?'},
  {k:'many',say:'Which corners are right angles? Tap them all.',pic:four(false),cards:['A','B','C','D'],ok:[0,2],wrong:{1:'B is narrower than a square corner.',3:'D is much wider than a square corner.'},then:four(true),after:'A and C are right angles. C is just tilted.',hint:'Turn your paper corner to fit each one.'},
  {k:'type',say:'How many right angles are inside this window frame?',pic:win(false),answer:'4',wrong:{'2':'Look at the top corners too.','8':'Count only the corners of the big outside frame.','1':'Check every corner, not just one.'},then:win(true),after:'A rectangle has 4 right angles.',hint:'Check each corner of the frame.'},
  {k:'type',say:'How many right angles does this house shape have?',pic:shape('h',house,'yellow'),answer:'2',wrong:{'5':'Five corners, but are they all square?','4':'Look where the roof joins the walls. Is that square?','3':'The roof tip is wider than a square corner.'},then:[...shape('h',house,'yellow'),sq('q1',45,82,0),sq('q2',115,82,90)],after:'Only the 2 bottom corners are square.',hint:'Check the five corners one at a time.'},
  {k:'choose',say:'On which clock do the hands make a right angle?',pic:[...clockFace('a',30,1),...clockFace('b',80,3),...clockFace('c',130,5)],options:[{t:'3 o’clock',ok:true},{t:'1 o’clock',why:'Those hands are close together, narrower than a square corner.'},{t:'5 o’clock',why:'Those hands are wide apart, wider than a square corner.'}],then:[...clockFace('a',30,1),...clockFace('b',80,3,true),...clockFace('c',130,5)],after:'At 3 o’clock the hands make a square corner.',hint:'One hand points up. Which one points straight across?'},
  {k:'choose',story:'Ravi is laying a square floor tile in the corner of his room.',say:'What kind of angle must the room corner be?',pic:[...shape('t',[[50,20],[110,20],[110,75],[50,75]],'pale',1),...shape('s',[[50,49],[76,49],[76,75],[50,75]],'teal'),seg('w1',[50,12],[50,75],'brown',3),seg('w2',[50,75],[118,75],'brown',3)],options:[{t:'A right angle',ok:true},{t:'Narrower than a right angle',why:'The square tile would not go all the way in.'},{t:'Wider than a right angle',why:'There would be a gap between the tile and one wall.'}],after:'A square tile sits snugly only in a right angle.',hint:'A tile has square corners.'},
 ],
 film:{scenes:[
  {say:'Ravi has a round paper. He wants a tool to check corners.',pic:[{id:'p',k:'pie',x:80,y:45,r:34,from:0,to:360,fill:'yellow'}]},
  {say:'He folds it in half.',pic:[{id:'p',k:'pie',x:80,y:45,r:34,from:0,to:360,fill:'yellow'}],then:[{id:'p',k:'pie',x:80,y:28,r:34,from:90,to:270,fill:'yellow'}]},
  {say:'He folds it in half again. Now it has a square corner.',pic:[{id:'p',k:'pie',x:80,y:28,r:34,from:90,to:270,fill:'yellow'}],then:[{id:'p',k:'pie',x:62,y:22,r:48,from:90,to:180,fill:'yellow'},sq('q',62,22,270,8)]},
  {say:'A square corner is called a right angle. Look, the book has one.',pic:[...checker('c',20,70,0,34),...shape('b',[[80,26],[132,26],[132,70],[80,70]],'sky')],then:[...shape('b',[[54,22],[112,22],[112,70],[54,70]],'sky'),...checker('c',54,70,0,28),sq('q',54,70,0)]},
  {say:'The book is tilted now. Is its corner still a right angle?',pic:[...shape('b',[[68,66],at(68,66,50,30),at(...at(68,66,50,30),40,120),at(68,66,40,120)],'sky'),...checker('c',20,70,0,28)],ask:{options:['Yes, still a right angle','No, not any more'],ok:0,no:{1:'The book only turned. Did its corner get wider or narrower?'}}},
  {say:'Yes! Turn the paper too, and it fits perfectly.',pic:[...shape('b',[[68,66],at(68,66,50,30),at(...at(68,66,50,30),40,120),at(68,66,40,120)],'sky'),...checker('c',20,70,0,28)],then:[...shape('b',[[68,66],at(68,66,50,30),at(...at(68,66,50,30),40,120),at(68,66,40,120)],'sky'),...checker('c',68,66,30,28),sq('q',68,66,30)]},
  {say:'Try the tip of this slice. Is it a right angle?',pic:[...corner('k',52,70,0,45,66,false),...checker('c',52,70,0,30)],ask:{options:['Yes','No'],ok:1,no:{0:'Look at the paper and the lines. One line cuts across the paper.'}}},
  {say:'No. The slice tip is narrower than the square corner.',pic:[...checker('c',52,70,0,30),...corner('k',52,70,0,45,66,false)],then:[...checker('c',52,70,0,30),...corner('k',52,70,0,45,66)]},
  {say:'Remember: a right angle is a square corner, whichever way it turns.',pic:[...corner('a',24,66,0,90,28),...corner('b',80,62,45,90,28),...corner('c',140,40,180,90,28)],then:[...checker('k1',24,66,0,14),...checker('k2',80,62,45,14),...checker('k3',140,40,180,14),...corner('a',24,66,0,90,28),...corner('b',80,62,45,90,28),...corner('c',140,40,180,90,28)]},
 ]},
};
export default lesson;
