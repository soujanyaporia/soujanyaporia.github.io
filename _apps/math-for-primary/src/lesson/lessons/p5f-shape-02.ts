import {dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-shape-02';
import {poly,seg,square,type Pt} from './shared-solids';

/**
 * Draw rectangles and squares, P5 foundation. The idea: two sides you are given fix the other two, and every corner is square.
 * What children get wrong: a slanting side, or facing sides of different lengths.
 */
const C=8;
/** Squared paper dots. at(i,j): i squares right and j up from the bottom left. */
const at=(i:number,j:number):Pt=>[40+i*C,69-j*C];
const paper=():Picture=>{const out:Picture=[];for(let i=0;i<=10;i++)for(let j=0;j<=7;j++)out.push(dot(`p${i}_${j}`,...at(i,j),.8,'grey'));return out;};
const path=(id:string,p:Pt[]):Picture=>p.slice(1).map((q,i)=>seg(id+i,p[i],q,'blue',2));
/** A w by h rectangle starting one square in. */
const rect=(w:number,h:number,label=true):Picture=>[...paper(),poly('r',[at(1,1),at(1+w,1),at(1+w,1+h),at(1,1+h)],'sky'),...square('c1',at(1,1),1,-1,3),...square('c2',at(1+w,1),-1,-1,3),...square('c3',at(1+w,1+h),-1,1,3),...square('c4',at(1,1+h),1,1,3),...(label?[text('lw',at(1+w/2,0)[0],at(0,0)[1]+10,String(w),9),text('lh',at(0,1+h/2)[0]-2,at(0,1+h/2)[1]+3,String(h),9)]:[])];
/** Bottom drawn 7 long and left side 3 high; the right side grows. */
const rise=(v:number):Picture=>[...paper(),...path('s',[at(1,4),at(1,1),at(8,1)]),seg('g',at(8,1),at(8,1+v),'red',2),seg('t',at(1,4),at(8,1+v),'ink',1.6),text('a',at(0,2.5)[0]-2,at(0,2.5)[1]+3,'3',9),text('b',at(9,1+v/2)[0],at(9,1+v/2)[1]+3,String(v),9,'red')];
const given:Picture=[...paper(),...path('s',[at(2,6),at(2,1),at(7,1)]),text('a',at(1,3.5)[0]-2,at(1,3.5)[1]+3,'5',9),text('b',at(4.5,0)[0],at(0,0)[1]+10,'5',9)];
const spot=(id:string,i:number,j:number)=>dot(id,...at(i,j),4.2,'yellow',id);

const lesson:FlowLesson={
 ...base,
 can:'draw a rectangle or square from its side lengths, and check it',
 beats:[
  {k:'slide',say:'Draw the right side so this becomes a rectangle.',min:1,max:6,start:5,goal:3,pic:rise,off:v=>`Right side ${v}, left side 3. The top slopes.`,then:rect(7,3),after:'Right side 3, the same as the left. All corners are square.',hint:'Match the facing side.'},
  base.beats[1],
  {k:'tap',say:'Two sides of a square are drawn. Tap the last corner.',pic:[...given,spot('A',9,6),spot('B',7,6),spot('C',7,4)],hit:['A','B','C'],ok:['B'],wrong:{A:'The top would be 7 long, not 5.',C:'The right side would be only 3 high, not 5.'},then:rect(5,5),after:'5 across and 5 up from the other ends: a square.',hint:'The new sides must be 5 long too.'},
  {k:'choose',say:'You drew an 8 cm side. What comes next?',pic:[...paper(),...path('s',[at(1,1),at(9,1)]),text('t',at(5,0)[0],at(0,0)[1]+10,'8 cm',9)],options:[{t:'A square corner at each end',ok:true},{t:'A second 8 cm line anywhere',why:'It must be straight above, the same distance at both ends.'},{t:'Two slanting sides',why:'Slanting sides do not make square corners.'}],then:[...paper(),...path('s',[at(1,5),at(1,1),at(9,1),at(9,5)]),...square('c1',at(1,1),1,-1,3),...square('c2',at(9,1),-1,-1,3)],after:'Use a set square at each end, then mark equal lengths.',hint:'Every corner of a rectangle is square.'},
  {k:'type',say:'A rectangle is 8 long and 5 wide. Find its perimeter.',pic:rect(8,5),answer:'26',unit:'units',wrong:{'13':'That is two sides. Go all the way round.','40':'40 counts the little squares inside.'},after:'8 + 5 + 8 + 5 = 26.',hint:'Add all four sides.'},
  {k:'type',say:'Draw a square with perimeter 24. How long is each side?',pic:paper(),answer:'6',unit:'units',wrong:{'12':'A square has 4 sides, not 2.','20':'Share 24 into 4 equal sides.'},then:rect(6,6),after:'24 ÷ 4 = 6.',hint:'Four equal sides.'},
  {k:'many',say:'Tap every rectangle with a perimeter of 20.',cards:['6 by 4','7 by 3','5 by 5','8 by 4','9 by 1'],ok:[0,1,2,4],wrong:{3:'8 + 4 + 8 + 4 is 24.'},after:'Length and breadth add to 10, so the perimeter is 20.',hint:'Half of 20 is length plus breadth.'},
  {k:'type',say:'A rectangle covers 48 little squares, 8 in a row. Rows?',pic:[...paper(),...path('s',[at(1,1),at(9,1)])],answer:'6',wrong:{'40':'Share 48 into rows of 8.','8':'8 rows of 8 would be 64.'},then:rect(8,6),after:'48 ÷ 8 = 6 rows.',hint:'How many 8s are in 48?'},
  {k:'choose',story:'Wei draws a 5 cm base and two 3 cm sides that both lean right.',say:'Has he drawn a rectangle?',pic:[...paper(),poly('r',[at(2,1),at(7,1),at(8.5,3.6),at(3.5,3.6)],'sky')],options:[{t:'No, the corners are not square',ok:true},{t:'Yes, facing sides are equal',why:'Put a set square in a corner. Does it fit?'},{t:'Yes, it has four sides',why:'Many shapes have four sides. What about the corners?'}],then:rect(5,3),after:'A rectangle needs equal facing sides and four square corners.',hint:'Check one corner.'},
  {k:'type',story:'A garden bed at East Coast Park is a rectangle, 9 m by 4 m.',say:'How much edging goes all round it?',pic:rect(9,4),answer:'26',unit:'m',wrong:{'13':'That is half way round.','36':'36 is the space inside.'},after:'9 + 4 + 9 + 4 = 26 m.',hint:'Two long sides and two short sides.'},
 ],
};
export default lesson;
