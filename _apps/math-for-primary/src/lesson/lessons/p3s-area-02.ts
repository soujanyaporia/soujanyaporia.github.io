import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,cm,dot,edge,line,poly,text,tiles,walk,type Pt} from './shared-area';

/**
 * Perimeter. The idea: perimeter is the distance walked all the way round the edge, back to the start.
 * What children get wrong: adding only two sides, counting the space inside, and leaving out sides that have no number.
 */
const R:Pt[]=[[0,0],[5,0],[5,3],[0,3]];
const garden=(x:number,y:number,u:number,pts:Pt[],fill:'lime'|'sky'|'yellow'='lime'):Picture=>[poly('g',cm(x,y,u,pts),fill),...edge('e',cm(x,y,u,pts),'grey',1)];
/** The 5 cm by 3 cm garden with 1 cm marks, and the ant n cm along. */
const G=(n:number,count=true,lag=0):Picture=>[...tiles('c',40,8,16,block(5,3),'lime',0),...walk('w',40,8,16,R,n,lag),text('t',80,66,'5 cm',8),text('s',30,35,'3 cm',8,'ink',{at:'end'}),...(count?[text('n',80,82,`${n} cm walked`,10,'red')]:[])];
const sides=(x:number,y:number,u:number,w:number,h:number,a:string,b:string,c='',d=''):Picture=>[...garden(x,y,u,[[0,0],[w,0],[w,h],[0,h]]),text('a',x+w*u/2,y-3,a,9),text('b',x+w*u+4,y+h*u/2+3,b,9,'ink',{at:'start'}),...(c?[text('c',x+w*u/2,y+h*u+10,c,9)]:[]),...(d?[text('d',x-4,y+h*u/2+3,d,9,'ink',{at:'end'})]:[])];
/** An L: 7 wide, 5 tall, with a 4 by 2 corner cut out of the top right. */
const L:Pt[]=[[0,0],[3,0],[3,2],[7,2],[7,5],[0,5]];
const Lsides=(top:string,step:string,shelf:string,right:string,lit=-1):Picture=>[poly('g',cm(38,14,12,L),'sky'),...edge('e',cm(38,14,12,L),i=>i===lit?'red':'ink',1.6),text('t',56,11,top,9),text('st',77,27,step,9,'ink',{at:'start'}),text('sh',107,35,shelf,9),text('r',126,59,right,9,'ink',{at:'start'}),text('b',80,85,'7 cm',9),text('l',34,47,'5 cm',9,'ink',{at:'end'})];
/** The cut corner pushed out: the step slides right and the shelf slides up, and neither changes length. */
const pushed=(on:boolean):Picture=>{const u=12,c=cm(38,14,u,[[0,0],[3,0],on?[7,0]:[3,2],[7,2],[7,5],[0,5]]),side=(id:string,a:Pt,b:Pt,fill:'ink'|'red'|'orange'='ink')=>{const [p,q]=cm(38,14,u,[a,b]);return line(id,p[0],p[1],q[0],q[1],fill,{w:2});};
 return [poly('g',c,'sky'),side('top',[0,0],[3,0]),side('right',[7,2],[7,5]),side('low',[7,5],[0,5]),side('left',[0,5],[0,0]),side('step',on?[7,0]:[3,0],on?[7,2]:[3,2],'orange'),side('shelf',on?[3,0]:[3,2],on?[7,0]:[7,2],'red'),text('b',80,85,'7 cm',9),text('l',34,47,'5 cm',9,'ink',{at:'end'}),...(on?[text('n',80,10,'same length round: 24 cm',8)]:[])];};
const lesson:FlowLesson={
 can:'find the perimeter of a shape with square corners, even when some side lengths are missing',
 beats:[
  {k:'slide',say:'Slide the ant all the way round the garden.',min:0,max:16,start:0,goal:16,pic:v=>G(v),off:v=>`The ant has walked ${v} cm. It is not home yet.`,after:'Round once is 16 cm. That distance is the perimeter.',hint:'Keep going until the ant is back at the start.'},
  {k:'tap',say:'A fence goes round the edge. Tap every line it follows.',pic:[...tiles('c',44,14,24,block(3,2),'lime',0),...edge('o',cm(44,14,24,[[0,0],[3,0],[3,2],[0,2]]),'grey',2.6),...edge('i',[[44,38],[116,38]],'grey',2.6,false),...edge('j',[[68,14],[68,62]],'grey',2.6,false),text('n',80,80,'tap the fence lines',8)],hit:['o0','o1','o2','o3','i0','j0'],ok:['o0','o1','o2','o3'],wrong:'That line runs through the inside. A fence only goes round the outside.',then:[...tiles('c',44,14,24,block(3,2),'lime',0),...edge('o',cm(44,14,24,[[0,0],[3,0],[3,2],[0,2]]),'red',2.6),text('n',80,80,'the perimeter',9,'red')],after:'Perimeter goes round the outside edge only, never through the middle.',hint:'Where would you walk without stepping inside?'},
  {k:'choose',story:'Siti adds 5 cm and 3 cm. She says the perimeter is 8 cm.',say:'What did the ant still have to walk?',pic:G(8,false),options:[{t:'The other two sides',ok:true},{t:'Nothing, she is right',why:'Look at the ant. Is it back where it started?'},{t:'All the squares inside',why:'Squares inside are area. The ant stays on the edge.'}],then:G(16,true,60),after:'A rectangle has 4 sides: 5 + 3 + 5 + 3 = 16 cm.',hint:'How many sides does the garden have?'},
  {k:'type',say:'What is the perimeter of this sand pit, in metres?',pic:sides(38,18,12,7,4,'7 m','4 m'),answer:'22',unit:'m',wrong:{'11':'That is only half way round. Two more sides to walk.','28':'That counts squares inside. Walk round the edge instead.','18':'Add each side once: two long ones and two short ones.'},then:sides(38,18,12,7,4,'7 m','4 m','7 m','4 m'),after:'7 + 4 + 7 + 4 = 22 m. Opposite sides are equal.',hint:'The sides with no numbers match the ones opposite.'},
  {k:'slide',say:'Every side of a square matches. Make the perimeter 24 cm.',min:2,max:8,start:2,goal:6,pic:v=>[poly('g',cm(80-v*3.5,34-v*3.5,7,[[0,0],[v,0],[v,v],[0,v]]),'yellow'),...edge('e',cm(80-v*3.5,34-v*3.5,7,[[0,0],[v,0],[v,v],[0,v]]),'red',2),text('s',80,70,`each side ${v} cm`,8),text('p',80,81,`round: ${4*v} cm`,9,'red')],off:v=>`Four sides of ${v} cm make ${4*v} cm. We want 24.`,after:'4 sides of 6 cm make 24 cm.',hint:'What number, four times, makes 24?'},
  {k:'choose',say:'One side of this L has no number. How long is it?',pic:Lsides('3 cm','?','4 cm','3 cm',1),options:[{t:'2 cm',ok:true},{t:'3 cm',why:'The left side is 5 cm. The right side takes 3 of it.'},{t:'5 cm',why:'5 cm is the whole height. This step is only part of it.'}],then:Lsides('3 cm','2 cm','4 cm','3 cm',1),after:'The short side and the right side add to 5 cm, so it is 2 cm.',hint:'Compare with the whole left side, 5 cm.'},
  {k:'type',say:'Now walk round the whole L. What is the perimeter?',pic:Lsides('3 cm','2 cm','4 cm','3 cm'),answer:'24',unit:'cm',wrong:{'12':'You added only the long outside sides. Walk all six sides.','22':'One short side is missing. Count six sides.','26':'Add again, one side at a time.'},after:'7 + 5 + 3 + 2 + 4 + 3 = 24 cm.',hint:'Start at one corner and add every side once.'},
  {k:'watch',say:'Push the corner out. Does the walk get longer?',pic:pushed(false),then:pushed(true),after:'The two inner sides slide out. The perimeter stays 24 cm, like a 7 by 5 rectangle.'},
  {k:'many',say:'Tap every rectangle with a perimeter of 12 cm.',cards:['5 cm by 1 cm','4 cm by 2 cm','3 cm by 3 cm','6 cm by 2 cm','4 cm by 3 cm'],ok:[0,1,2],wrong:{3:'6 + 2 is already 8, so all round is 16.',4:'4 × 3 is 12 squares inside. Now walk round it.'},after:'Length plus breadth must be 6, so all round is 12.',hint:'All round is length, breadth, length, breadth.'},
  {k:'choose',say:'Both use 4 squares. Which one has the longer walk round?',pic:[...tiles('a',30,26,18,block(2,2),'sky',0),...tiles('b',80,35,18,block(4,1),'pink',0),text('p',48,78,'P',11),text('q',116,78,'Q',11)],options:[{t:'Q, the long strip',ok:true},{t:'P, the square',why:'Walk round P: count each outside side once.'},{t:'The same, both have 4 squares',why:'Same area. Count the sides round the outside of each.'}],then:[...tiles('a',30,26,18,block(2,2),'sky',0),...tiles('b',80,35,18,block(4,1),'pink',0),...edge('pa',cm(30,26,18,[[0,0],[2,0],[2,2],[0,2]]),'red',2),...edge('qb',cm(80,35,18,[[0,0],[4,0],[4,1],[0,1]]),'red',2),text('p',48,78,'8 cm',10,'red'),text('q',116,78,'10 cm',10,'red')],after:'Same area, different perimeter. P walks 8 cm, Q walks 10 cm.',hint:'Each square side is 1 cm.'},
  {k:'type',story:'Ben jogs round a void deck court, 20 m long and 10 m wide.',say:'He goes round 2 times. How far does he jog?',pic:[...sides(40,20,4,20,10,'20 m','10 m'),dot('ben',40,60,3,'ink')],answer:'120',unit:'m',wrong:{'60':'That is once round. He goes twice.','400':'That multiplies the sides. He runs along the edge.','30':'That is only two sides of the court.'},after:'Once round is 60 m. Twice round is 120 m.',hint:'First find one lap.'},
 ],
 film:{scenes:[
  {say:'An ant wants to walk all round this garden and get home again.',pic:G(0,false)},
  {say:'First along the top. Five centimetres.',pic:G(0),then:G(5,true,120)},
  {say:'Then down the side. Three more.',pic:G(5),then:G(8,true,120)},
  {say:'The ant is half way. How far will the whole walk be?',pic:G(8),ask:{options:['16 cm','8 cm','15 cm'],ok:0,no:{1:'It has two more sides to go.',2:'Fifteen is the number of squares inside. The ant walks the edge.'}}},
  {say:'Sixteen centimetres. That whole walk is called the perimeter.',pic:G(8),then:G(16,true,120)},
  {say:'Here is an L shape. One side has no number.',pic:Lsides('3 cm','?','4 cm','3 cm',1)},
  {say:'The missing side and the three centimetre side together match the left side.',pic:Lsides('3 cm','?','4 cm','3 cm',1),then:Lsides('3 cm','2 cm','4 cm','3 cm',1)},
  {say:'Now push that corner out. What happens to the walk round?',pic:pushed(false),ask:{options:['Stays the same','Gets shorter','Gets longer'],ok:0,no:{1:'The sides only move. Does any of them shrink?',2:'The sides only move. Does any of them stretch?'}}},
  {say:'It stays the same. The sides just slide to new places.',pic:pushed(false),then:pushed(true)},
  {say:'Perimeter is the walk all round the edge. Count every side once.',pic:G(0,false),then:G(16,false,70)},
 ]},
};
export default lesson;
