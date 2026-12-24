import {box,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {flip,poly,seg,type Pt} from './shared-solids';

/**
 * Finish the mirror picture. The idea: every point has a partner the same number of squares from the mirror, straight across, on the other side.
 * What children get wrong: they slide the shape across instead of flipping it.
 */
const C=10;
/** at(i,j): i squares right of the mirror (negative is left), j rows down. */
const at=(i:number,j:number):Pt=>[80+i*C,8+j*C];
const paper:Picture=[...Array.from({length:13},(_,i)=>seg('v'+i,at(i-6,0),at(i-6,7),'pale',.6)),...Array.from({length:8},(_,j)=>seg('h'+j,at(-6,j),at(6,j),'pale',.6))];
const mirror:Picture=[seg('m',[80,3],[80,83],'red',1.6)];
const grid=(more:Picture=[]):Picture=>[...paper,...mirror,...more];
/** Half a rocket, on the left of the mirror. */
const HALF:Pt[]=[at(0,0),at(-2,2),at(-2,5),at(-4,7),at(0,6)];
const other=HALF.map(([x,y])=>[160-x,y] as Pt),slid=HALF.map(([x,y])=>[x+40,y] as Pt);
const half=(more:Picture=[]):Picture=>grid([poly('half',HALF,'sky'),...more]);
const turning=(v:number):Picture=>half([poly('copy',flip(HALF,[80,3],[80,83],v,.1),'orange',{o:.85})]);
const full:Picture=turning(180),wrong:Picture=half([poly('copy',slid,'orange')]);
const cell=(id:string,i:number,j:number,fill:'blue'|'orange'|'pink'|'lime'='blue',t?:string)=>box(id,at(i,j)[0]+C/2,at(i,j)[1]+C/2,C,C,fill,t,{flat:true,size:7});
/** A blue dot 4 left of the mirror and an orange one v right. */
const pair=(v:number):Picture=>grid([dot('b',...at(-4,3),3.6,'blue'),dot('o',...at(v,3),3.6,'orange'),line('lb',at(-4,3)[0],at(-4,3)[1]-7,80,at(-4,3)[1]-7,'blue',{w:1,arrow:false}),text('tb',...at(-2,1.8),'4',10,'blue'),line('lo',80,at(v,3)[1]+7,at(v,3)[0],at(v,3)[1]+7,'orange',{w:1}),text('to',...at(v/2,4.8),String(v),10,'orange')]);

const lesson:FlowLesson={
 can:'finish a mirror picture by counting squares from the mirror line',
 beats:[
  {k:'slide',say:'Slide the orange dot to mirror the blue one.',min:1,max:6,start:1,goal:4,pic:pair,off:v=>v<4?`${v} from the mirror. The blue dot is 4 away.`:`${v} is too far. The blue dot is 4 away.`,after:'4 squares on one side, 4 on the other, same row.',hint:'Count from the red line.'},
  {k:'slide',say:'Now flip the half rocket over the mirror.',min:0,max:180,step:15,start:0,goal:180,pic:turning,off:()=>'Flip it all the way over.',after:'Each corner lands as far from the mirror as before.',hint:'Slide to the end.'},
  {k:'tap',say:'Tap the mirror partner of the blue square.',pic:grid([cell('blue',-3,2),cell('A',2,2,'lime','A'),cell('B',1,2,'pink','B'),cell('C',2,4,'orange','C')]),hit:['A','B','C'],ok:['A'],wrong:{B:'Count the squares between each one and the mirror.',C:'A partner sits straight across, on the same row.'},then:grid([cell('blue',-3,2),cell('A',2,2,'orange')]),after:'Both have 2 squares between them and the mirror.',hint:'Count the gap to the mirror.'},
  {k:'choose',story:'Aisha copies the blue shape like this.',say:'What did she do wrong?',pic:wrong,options:[{t:'She slid it, not flipped it',ok:true},{t:'She used the wrong colour',why:'Colour does not matter. Look at the shape.'},{t:'Nothing, it matches',why:'Fold along the red line in your head. Do the halves meet?'}],then:full,after:'A mirror turns the shape back to front.',hint:'Imagine folding along the red line.'},
  {k:'drag',say:'Drag the orange dot to the partner of the blue dot.',pic:grid([dot('blue',...at(-5,5),3.4,'blue'),...([['z1',5,5],['z2',1,5],['z3',5,2]] as const).map(([id,i,j])=>box(id,...at(i,j),9,9,'pale','',{line:true,r:4.5})),dot('p',...at(2,1),4,'orange')]),move:['p'],into:{z1:['p']},wrong:'Count how far the blue dot is from the mirror, and keep its row.',after:'5 left becomes 5 right, on the same row.',hint:'The blue dot is 5 from the mirror.'},
  {k:'type',say:'This point is 3 left of the mirror. How far right is its partner?',pic:grid([dot('b',...at(-3,3),3.6,'blue')]),answer:'3',unit:'right',wrong:{'6':'6 is the distance between the two. How far from the mirror?','0':'Then it would sit on the mirror.'},then:grid([dot('b',...at(-3,3),3.6,'blue'),dot('o',...at(3,3),3.6,'orange')]),after:'3 squares to the right of the mirror.',hint:'Same distance, other side.'},
  {k:'type',say:'How many squares from the blue dot to its partner?',pic:grid([dot('b',...at(-5,2),3.6,'blue')]),answer:'10',wrong:{'5':'That only takes you to the mirror. Keep going.'},then:grid([dot('b',...at(-5,2),3.6,'blue'),dot('o',...at(5,2),3.6,'orange'),line('l',at(-5,2)[0],at(-5,2)[1]+6,at(5,2)[0],at(5,2)[1]+6,'ink',{w:1}),text('t1',...at(-2.5,3.6),'5',10),text('t2',...at(2.5,3.6),'5',10)]),after:'5 to the mirror and 5 more: 10.',hint:'To the mirror, then the same again.'},
  {k:'choose',say:'The mirror lies flat now. Where is the partner?',pic:[seg('m',[30,45],[130,45],'red',1.6),...Array.from({length:7},(_,i)=>seg('h'+i,[40,15+i*10],[120,15+i*10],'pale',.6)),dot('b',60,25,3.6,'blue'),dot('A',60,65,4.4,'yellow','A'),dot('B',100,25,4.4,'yellow','B'),dot('C',60,55,4.4,'yellow','C')],options:[{t:'A',ok:true},{t:'B',why:'B is beside the dot, on the same side of the mirror.'},{t:'C',why:'C is closer to the mirror than the blue dot.'}],after:'2 squares above becomes 2 squares below.',hint:'Cross the mirror, and keep the same distance.'},
  {k:'many',say:'A dot is 2 left of the mirror, row 3. Choose true facts.',cards:['Partner is 2 right','Partner is in row 3','Partner is 4 from the dot','Partner is in row 2','Partner is left too'],ok:[0,1,2],wrong:{3:'The partner keeps the same row.',4:'A partner is on the other side.'},after:'Other side, same row, same distance: 4 apart.',hint:'Flip it over the line.'},
  {k:'choose',story:'Jun is finishing a tile. One corner is on the mirror line.',say:'Where does that corner’s partner go?',pic:half(),options:[{t:'It stays where it is',ok:true},{t:'One square to the right',why:'It is 0 squares from the mirror. How far must its partner be?'},{t:'To the far edge',why:'A partner is as far as the point itself.'}],then:full,after:'A point on the mirror is its own partner.',hint:'How far is it from the mirror?'},
 ],
 film:{scenes:[
  {say:'Ravi drew half a rocket. He wants the other half to match.',pic:half()},
  {say:'He copies it and pushes it across.',pic:half([poly('copy',HALF,'orange')]),then:wrong},
  {say:'Does that look like one whole rocket?',pic:wrong,ask:{options:['No','Yes'],ok:0,no:{1:'The fins should point outwards on both sides.'}}},
  {say:'No. A mirror does not slide. It flips.',pic:wrong,then:half([poly('copy',HALF,'orange',{o:.85})])},
  {say:'Watch the half flip over the red line.',pic:turning(0),then:turning(180)},
  {say:'This corner is four squares left of the line.',pic:half([dot('b',...at(-4,7),3,'blue')]),then:half([dot('b',...at(-4,7),3,'blue'),line('l',at(-4,7)[0],at(-4,7)[1],80,at(-4,7)[1],'ink',{w:1.4}),text('n',...at(-2,7.9),'4',10)])},
  {say:'Where is its partner?',pic:half([dot('b',...at(-4,7),3,'blue')]),ask:{options:['4 right','2 right'],ok:0,no:{1:'A partner is just as far from the mirror as the point.'}}},
  {say:'Four squares right. Do that for every corner, then join them.',pic:half([dot('b',...at(-4,7),3,'blue'),...other.map((p,i)=>dot('o'+i,...p,2.6,'orange'))]),then:[...full,...other.map((p,i)=>dot('o'+i,...p,2.6,'orange'))]},
  {say:'Remember: same distance, same row, other side.',pic:pair(4),then:full},
 ]},
};
export default lesson;
