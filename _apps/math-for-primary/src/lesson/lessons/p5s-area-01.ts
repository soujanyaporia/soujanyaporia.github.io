import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {dash,dot,edge,line,poly,square,text,type Pt} from './shared-area';

/**
 * Base and height. The idea: the height is the straight drop from the opposite corner to the base, meeting it at a right angle.
 * What children get wrong: taking a slanting side as the height, and thinking the base must be at the bottom.
 */
const U=9,X=35,Y=72,P=(x:number,y:number):Pt=>[X+x*U,Y-y*U];
/** Triangle with a base of 10 cm and its top corner `a` cm along, 6 cm up. */
const tri=(a:number,fill:Paint='sky'):Picture=>[poly('t',[P(0,0),P(10,0),P(a,6)],fill),...edge('e',[P(0,0),P(10,0),P(a,6)],'ink',1.4)];
const ends=(a:number):Picture=>[text('A',X-6,Y+3,'A',8),text('B',X+90+6,Y+3,'B',8),text('C',P(a,6)[0],P(a,6)[1]-4,'C',8)];
/** A line from C down to a point f cm along the base, and how long it is. */
const reach=(f:number):Picture=>{const [cx,cy]=P(8,6),[fx,fy]=P(f,0),len=Math.hypot(8-f,6);return [line('r',fx,fy,cx,cy,'red',{w:2}),dot('f',fx,fy,2.4,'red'),text('len',80,87,`from C: ${len===6?'6':len.toFixed(1)} cm`,9,'red'),...(f===8?[square('q',fx,fy,90)]:[])];};
const drop=(a:number,words='6 cm'):Picture=>[dash('h',P(a,6)[0],P(a,6)[1],P(a,0)[0],Y),square('q',P(a,0)[0],Y,a>5?90:0),...(words?[text('hw',P(a,0)[0]+(a>5?-4:4),45,words,9,'red',{at:a>5?'end':'start'})]:[])];
/** The same triangle turned so that another side lies flat. */
const flat=(on:boolean):Picture=>{const pts:Pt[]=on?[[35,70],[125,70],[67.4,26.8]]:[[44,21],[116,75],[44,75]];return [poly('t',pts,'sky'),...edge('e',pts,i=>on&&i===0?'orange':'ink',1.4)];};
/** An obtuse triangle: the drop lands beyond the end of the base. */
const lean=(show:boolean):Picture=>{const A:Pt=[20,72],B:Pt=[80,72],C:Pt=[125,22];return [poly('t',[A,B,C],'sky'),...edge('e',[A,B,C],'ink',1.4),text('bs',50,84,'base',9),...(show?[dash('x',80,72,125,72,'grey'),dash('h',125,22,125,72),square('q',125,72,90),text('hw',129,50,'height',8,'red',{at:'start'})]:[])];};
/** 3 cm along, 4 cm up: a slanting side of exactly 5 cm. */
const K=(x:number,y:number):Pt=>[38+x*12,70-y*12];
const kumar=(height:boolean):Picture=>[poly('t',[K(0,0),K(7,0),K(3,4)],'sky'),...edge('e',[K(0,0),K(7,0),K(3,4)],i=>!height&&i===2?'orange':'ink',1.6),text('b',80,82,'7 cm',9),text('s',48,44,'5 cm',9,'ink',{at:'end'}),dash('h',K(3,4)[0],22,K(3,4)[0],70),square('q',K(3,0)[0],70,0),text('hw',77,58,'4 cm',9,'red',{at:'start'})];
/** 13, 14, 15: the height to the 14 cm side is exactly 12. */
const M=(x:number,y:number):Pt=>[38+x*6,80-y*6];
const big=(label:string):Picture=>[poly('t',[M(0,0),M(14,0),M(5,12)],'yellow'),...edge('e',[M(0,0),M(14,0),M(5,12)],'ink',1.4),dash('h',68,8,68,80),square('q',68,80,0),text('b',92,88,'14 cm',8.5),text('l',48,42,'13 cm',8.5,'ink',{at:'end'}),text('r',102,42,'15 cm',8.5,'ink',{at:'start'}),text('hw',71,62,label,9,'red',{at:'start'})];
const lesson:FlowLesson={
 can:'choose any side of a triangle as the base and point to the height that goes with it',
 beats:[
  {k:'slide',say:'C is joined to the base. Slide to find the shortest line.',min:2,max:10,start:2,goal:8,pic:f=>[...tri(8),...ends(8),...reach(f)],off:f=>f<8?'It still slants. Keep moving along the base.':'You have gone past the shortest line. Come back a little.',after:'The shortest line, 6 cm, meets the base at a right angle. That is the height.',hint:'Watch the number. Stop when it is smallest.'},
  {k:'slide',say:'Now move the top corner. Stand the left side straight up.',min:0,max:8,start:6,goal:0,pic:a=>[...tri(a),...ends(a),dash('h',P(a,6)[0],P(a,6)[1],P(a,0)[0],Y),square('q',P(a,0)[0],Y,a>5?90:0),text('n',80,87,`height 6 cm, left side ${Math.hypot(a,6).toFixed(a?1:0)} cm`,8.5)],off:a=>`The left side still slants: it is ${Math.hypot(a,6).toFixed(1)} cm, longer than the height.`,after:'Only an upright side is as short as the height. A slanting side is longer.',hint:'Move the top until it sits over A.'},
  {k:'choose',story:'Kumar takes the bottom as the base. He says the height is 5 cm.',say:'What is the real height?',pic:kumar(false),options:[{t:'4 cm',ok:true},{t:'5 cm',why:'That side slants. Does it meet the base at a right angle?'},{t:'7 cm',why:'7 cm is the base itself. The height goes up from it.'}],then:kumar(true),after:'The dashed line meets the base at a right angle: 4 cm.',hint:'Look for the right angle mark.'},
  {k:'tap',say:'The base is AB. Tap the line that is its height.',pic:[...tri(4),...ends(4),line('p',...P(4,0),...P(4,6),'red',{w:1.8,dash:true}),line('m',...P(7,0),...P(4,6),'purple',{w:1.8,dash:true}),square('q',P(4,0)[0],Y,0),text('D',P(4,0)[0],Y+10,'D',8),text('E',P(7,0)[0],Y+10,'E',8)],hit:['p','m','e1'],ok:['p'],wrong:{m:'CE slants into the base. It makes no right angle.',e1:'That is a side of the triangle, and it slants.'},then:[...tri(4),...ends(4),...drop(4,'height CD'),text('D',P(4,0)[0],Y+10,'D',8)],after:'CD meets AB at a right angle, so CD is the height.',hint:'Find the square corner.'},
  {k:'choose',say:'This top corner leans past the base. Where is the height?',pic:lean(false),options:[{t:'Straight down, outside the triangle',ok:true},{t:'Along the right hand side',why:'That side slants. The height drops straight down.'},{t:'This triangle has no height',why:'Its top corner is still above the ground. How far above?'}],then:lean(true),after:'Stretch the base line, then drop straight down from the top corner.',hint:'How high is the top corner above the ground?'},
  {k:'tap',say:'Here the height starts at B. Tap its base.',pic:[poly('t',[[30,75],[130,75],[62,15]],'lime'),...edge('e',[[30,75],[130,75],[62,15]],'ink',1.6),dash('h',130,75,52.2,33.5),square('q',52.2,33.5,-28),text('A',24,80,'A',9),text('B',137,80,'B',9),text('C',62,11,'C',9)],hit:['e0','e1','e2'],ok:['e2'],wrong:{e0:'AB is at the bottom, but the dashed line does not meet it at a right angle.',e1:'The height starts at B, and BC touches B. Its base is opposite.'},after:'The base is AC, the side the height meets at a right angle.',hint:'Which side has the square corner?'},
  {k:'type',say:'The base is 14 cm. What is the height, in cm?',pic:big('12 cm'),answer:'12',unit:'cm',wrong:{'13':'13 cm is a slanting side.','15':'15 cm is a slanting side.','14':'14 cm is the base itself.'},after:'12 cm, the line at a right angle to the base.',hint:'Find the dashed line.'},
  {k:'watch',say:'Turn a triangle. Any side can be the base.',pic:flat(false),then:flat(true),after:'The longest side is now the base, and it has its own height.'},
  {k:'type',say:'Sides 6, 8 and 10 cm. With base 8 cm, what is the height?',pic:[...flat(false),square('q',44,75,0),text('a',80,86,'8 cm',9),text('b',40,52,'6 cm',9,'ink',{at:'end'}),text('c',90,44,'10 cm',9,'ink',{at:'start'})],answer:'6',unit:'cm',wrong:{'10':'10 cm slants. It is not at a right angle to the base.','8':'That is the base you chose.'},after:'The 6 cm side stands at a right angle, so it is the height.',hint:'Which side makes a square corner with the base?'},
  {k:'many',say:'Tap every true sentence about a height.',cards:['It meets the base at a right angle','It is always a side','It can fall outside the triangle','It starts at the corner facing the base','It must be drawn upright on the page'],ok:[0,2,3],wrong:{1:'Only in a right-angled triangle is a side also a height.',4:'Turn the page: the base can lie any way.'},after:'A height goes from the facing corner to the base line, at a right angle.',hint:'Think of the leaning triangle and the turned one.'},
  {k:'type',story:'A tent front is 16 m wide. Its sloping sides are 10 m. The middle pole is 6 m.',say:'With the ground as base, what is the height?',pic:[poly('t',[[24,70],[136,70],[80,28]],'orange'),...edge('e',[[24,70],[136,70],[80,28]],'ink',1.4),line('p',80,28,80,70,'brown',{w:2.4}),square('q',80,70,0),text('a',52,44,'10 m',9,'ink',{at:'end'}),text('b',108,44,'10 m',9,'ink',{at:'start'}),text('w',80,82,'16 m',9),text('h',84,60,'6 m',9,'ink',{at:'start'})],answer:'6',unit:'m',wrong:{'10':'The sloping side is longer than the tent is tall.','16':'That is the width of the ground.'},after:'The upright pole meets the ground at a right angle: 6 m.',hint:'How tall is the tent?'},
 ],
 film:{scenes:[
  {say:'How tall is this triangle? Ravi holds his ruler along the slanting side.',pic:[...tri(7),line('r',...P(0,0),...P(7,6),'orange',{w:3})]},
  {say:'It reads nine point two centimetres. Is that really how tall it is?',pic:[...tri(7),line('r',...P(0,0),...P(7,6),'orange',{w:3}),text('n',48,30,'9.2 cm',10,'orange')],ask:{options:['No, it leans','Yes, it is'],ok:0,no:{1:'A leaning ladder is longer than the wall it reaches.'}}}, 
  {say:'No. Height is measured straight up, like the height of a person.',pic:[...tri(7),line('r',...P(0,0),...P(7,6),'orange',{w:3}),text('n',48,30,'9.2 cm',10,'orange')],then:[...tri(7),line('r',...P(7,0),...P(7,6),'red',{w:2.4}),text('n',84,50,'6 cm',10,'red')]},
  {say:'It meets the base at a right angle. That little square says so.',pic:[...tri(7),...drop(7)],then:[...tri(7),...drop(7),text('bw',80,84,'base',10)]},
  {say:'Slide the top corner along. Does the height change?',pic:[...tri(7),...drop(7),text('bw',80,84,'base',10)],ask:{options:['It stays 6 cm','It grows','It shrinks'],ok:0,no:{1:'The sides stretch, but is the corner any higher?',2:'Is the corner any nearer to the base line?'}}},
  {say:'It stays six centimetres. The sides stretch, but the corner is no higher.',pic:[...tri(7),...drop(7),text('bw',80,84,'base',10)],then:[...tri(2),...drop(2),text('bw',80,84,'base',10)]},
  {say:'When the corner leans right past the base, the height drops outside.',pic:lean(false),then:lean(true)},
  {say:'Turn a triangle, and a different side becomes the base.',pic:flat(false),then:flat(true)},
  {say:'Its height comes from the facing corner, at a right angle. Never slanting.',pic:flat(true),then:[...flat(true),dash('h',67.4,26.8,67.4,70),square('q',67.4,70,0),text('hw',71,54,'height',8,'red',{at:'start'}),text('bw',80,82,'base',9,'orange')]},
 ]},
};
export default lesson;
