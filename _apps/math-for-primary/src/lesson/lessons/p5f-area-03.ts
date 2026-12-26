import base from './p4s-area-02';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,cm,dash,edge,poly,text,type Pt} from './shared-area';

/**
 * L-shapes and steps, with P5 numbers. The idea: cut into rectangles and add; missing sides come from the sides facing them.
 * What children get wrong: using a whole side for a cut piece, and multiplying the two outside lengths.
 */
const U=6.4,X=48,Y=15,at=(pts:Pt[],y=Y)=>cm(X,y,U,pts);
/** 10 cm wide, 9 cm tall; a 6 cm by 4 cm corner is missing at the top right. */
const L:Pt[]=[[0,0],[4,0],[4,4],[10,4],[10,9],[0,9]];
const names=(step='',shelf=''):Picture=>[text('t',61,12,'4 cm',8),text('r',115,60,'5 cm',8,'ink',{at:'start'}),text('b',80,82,'10 cm',8),text('l',45,47,'9 cm',8,'ink',{at:'end'}),...(step?[text('s',76,26,step,8,'red',{at:'start'})]:[]),...(shelf?[text('sh',101,37,shelf,8,'red')]:[])];
const shape=(step='',shelf='',lit:number[]=[]):Picture=>[poly('p',at(L),'sky'),...edge('e',at(L),i=>lit.includes(i)?'red':'ink',1.4),...names(step,shelf)];
const cut=(words=false):Picture=>[poly('a',at([[0,0],[4,0],[4,4],[0,4]]).map(([x,y])=>[x,y-3] as Pt),'orange'),poly('b',at([[0,4],[10,4],[10,9],[0,9]]),'sky'),...(words?[text('wa',61,27,'16',11),text('wb',80,60,'50',13)]:[])];
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide the cut down to the inner corner.',min:0,max:9,start:7,goal:4,pic:v=>[poly('p',at(L),'sky'),...edge('e',at(L),'ink',1.4),dash('cut',36,Y+v*U,112,Y+v*U),...names()],off:v=>v<4?'Too high: the bottom piece is still an L.':'Too low: the top piece is still an L.',then:cut(),after:'Cut level with the step, and both pieces are rectangles.',hint:'Find the inner corner.'},
  {k:'type',say:'How long is the inner side marked with a question mark?',pic:[...shape('','?',[2])],answer:'6',unit:'cm',wrong:{'10':'10 cm is the whole bottom. 4 cm of it is the top.','4':'That is the top side. What is left of 10?','14':'Subtract, do not add.'},then:shape('','6 cm',[2]),after:'10 − 4 = 6 cm.',hint:'Compare with the whole bottom.'},
  {k:'type',say:'And the upright inner side?',pic:shape('?','6 cm',[1]),answer:'4',unit:'cm',wrong:{'9':'That is the whole height. Take 5 from it.','5':'That is the right side. What is left of 9?','14':'Subtract, do not add.'},then:shape('4 cm','6 cm',[1]),after:'9 − 5 = 4 cm.',hint:'Compare with the whole left side.'},
  {k:'tap',say:'Tap the piece whose area is 10 × 5.',pic:cut(),hit:['a','b'],ok:['b'],wrong:'That piece is only 4 cm wide and 4 cm tall.',then:cut(true),after:'Bottom 10 × 5 = 50. Top 4 × 4 = 16.',hint:'Which one is 10 cm long?'},
  {k:'type',say:'So what is the area of the whole L?',pic:shape('4 cm','6 cm'),answer:'66',unit:'cm²',wrong:{'90':'10 × 9 counts the missing corner too.','40':'Check each piece: 10 × 5 and 4 × 4.','38':'That is round the edge. Add the two areas.'},then:[...cut(true),text('n',80,85,'50 + 16 = 66 cm²',10)],after:'50 + 16 = 66 cm².',hint:'Add the two pieces.'},
  {k:'choose',say:'Jun works out 90 − 6 × 4. Does he get the same area?',pic:shape('4 cm','6 cm'),options:[{t:'Yes, 66 cm² too',ok:true},{t:'No, he gets 86',why:'6 × 4 is 24. Work it out again.'},{t:'No, he must add the corner',why:'The corner is empty. It comes off.'}],then:[poly('p',at(L),'sky'),poly('c',at([[4,0],[10,0],[10,4],[4,4]]),'pink'),text('k',99,32,'24',11),text('n',80,85,'90 − 24 = 66 cm²',10)],after:'90 − 24 = 66 cm². Two ways, one answer.',hint:'What is the corner’s area?'},
  {k:'type',say:'Walk all round the L. What is the perimeter?',pic:shape('4 cm','6 cm'),answer:'38',unit:'cm',wrong:{'28':'Two inner sides are missing from your walk.','66':'That is the area.','30':'Count all six sides.'},then:[poly('p',at(L),'sky'),...edge('e',at(L),'red',2,true,200),...names('4 cm','6 cm'),text('n',80,88,'4+4+6+5+10+9 = 38',7)],after:'Six sides add to 38 cm, the same as a 10 by 9 rectangle.',hint:'Add six sides.'},
  {k:'drag',say:'Which pieces add up to the area of this shape?',pic:[poly('p',cm(26,18,6,[[0,0],[5,0],[5,3],[9,3],[9,7],[0,7]]),'lime'),text('t',41,14,'5 cm',8),text('q',54,71,'9 cm',8),text('r',83,54,'4 cm',8,'ink',{at:'start'}),text('l',23,42,'7 cm',8,'ink',{at:'end'}),box('z',132,24,48,36,'pale','',{flat:true,line:true}),box('a',121,56,34,12,'yellow','5 × 3',{size:8}),box('b',121,72,34,12,'pink','9 × 4',{size:8}),box('c',121,84,34,11,'sky','9 × 7',{size:8})],move:['a','b','c'],into:{z:['a','b']},wrong:'9 × 7 fills the empty corner too.',then:[poly('p',cm(52,18,6,[[0,0],[5,0],[5,3],[0,3]]),'orange'),poly('s',cm(52,18,6,[[0,3],[9,3],[9,7],[0,7]]),'lime'),text('a1',67,31,'15',11),text('b1',79,51,'36',11),text('n',80,78,'15 + 36 = 51 cm²',10)],after:'5 × 3 = 15 and 9 × 4 = 36, total 51 cm².',hint:'Cut level with the step.'},
  {k:'choose',story:'A 6 cm by 5 cm card has a 2 cm square corner cut off. Aisha says the perimeter is 22 − 8 = 14 cm.',say:'What is the perimeter really?',pic:[poly('p',cm(50,15,10,[[0,0],[4,0],[4,2],[6,2],[6,5],[0,5]]),'teal'),text('a',80,76,'6 cm',9),text('b',47,42,'5 cm',9,'ink',{at:'end'}),text('c',94,28,'2 cm',8,'ink',{at:'start'}),text('d',100,32,'',8)],options:[{t:'Still 22 cm',ok:true},{t:'14 cm',why:'The cut makes two new sides. Were they counted?'},{t:'18 cm',why:'Count the two new sides as well as the lost ones.'}],then:[poly('p',cm(50,15,10,[[0,0],[4,0],[4,2],[6,2],[6,5],[0,5]]),'teal'),...edge('e',cm(50,15,10,[[0,0],[4,0],[4,2],[6,2],[6,5],[0,5]]),'red',2),text('n',80,80,'4 + 2 + 2 + 3 + 6 + 5 = 22 cm',9)],after:'The two new sides replace the two lost bits: still 22 cm.',hint:'Walk round the new edge.'},
  {k:'type',story:'A 12 m square park has a 5 m square pond in one corner.',say:'How many m² are grass?',pic:[poly('p',cm(50,8,5,[[0,0],[12,0],[12,12],[0,12]]),'lime'),poly('w',cm(50,8,5,[[7,0],[12,0],[12,5],[7,5]]),'sky'),text('a',80,77,'12 m',9),text('b',47,41,'12 m',9,'ink',{at:'end'}),text('c',97,23,'5 m',8)],answer:'119',unit:'m²',wrong:{'139':'Take 5 × 5, not 5.','144':'The pond is not grass.','134':'The pond is 5 by 5: 25 m².'},after:'144 − 25 = 119 m².',hint:'Whole square, then take away the pond.'},
 ],
};
export default lesson;
