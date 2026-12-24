import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,box,rect,text,tiles,type Pt} from './shared-area';

/**
 * Area by counting squares. The idea: area is how many equal squares it takes to cover the inside, with no gaps.
 * What children get wrong: counting only the squares round the edge, and counting squares of different sizes as if they matched.
 */
const L:Pt[]=[[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[3,1]];
const R:Pt[]=block(3,2);
const two=(on:boolean):Picture=>[...tiles('a',14,18,14,L,'sky',0),...tiles('b',100,32,14,R,'lime',0),text('na',42,76,on?'7 squares':'shape A',9),text('nb',121,76,on?'6 squares':'shape B',9)];
/** 4 by 3 floor covered one square at a time. */
const cover=(v:number):Picture=>[rect('floor',44,12,72,54,'pale'),...tiles('t',44,12,18,block(4,3).slice(0,v),'orange',0),text('n',80,81,`${v} ${v===1?'square':'squares'}`,11)];
const ring:Pt[]=block(4,3);
const inner=(i:number)=>i===5||i===6;
const edgeOnly=tiles('r',44,14,18,ring,i=>inner(i)?'white':'sky',0);
const PLUS:Pt[]=[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[1,2],[2,2]];
const numbered=(at:Pt[],x:number,y:number,c:number):Picture=>at.map(([i,j],k)=>text(`num${k}`,x+c*(i+.5),y+c*(j+.5)+3,String(k+1),8));
/** The same square card, covered with big squares or small ones. */
const big=(x:number):Picture=>tiles('big',x,14,26,block(2,2),'purple');
const small=(x:number):Picture=>tiles('sm',x,14,13,block(4,4),'yellow',30);
const lesson:FlowLesson={
 can:'find the area of a shape by counting squares, and choose square centimetres or square metres',
 beats:[
  {k:'slide',say:'Slide to cover the whole floor with squares.',min:1,max:12,start:2,goal:12,pic:cover,off:v=>`There is still bare floor. ${v} squares are not enough yet.`,after:'12 squares cover it, with no gaps. Its area is 12 squares.',hint:'Fill one row, then the next.'},
  {k:'tap',say:'Which shape covers more? Tap it.',pic:two(false),hit:['a0','a1','a2','a3','a4','a5','a6','b0','b1','b2','b3','b4','b5'],ok:['a0','a1','a2','a3','a4','a5','a6'],wrong:'Count the squares in each shape, one by one.',then:two(true),after:'Shape A has 7 squares, shape B has 6. A has the bigger area.',hint:'Looking is tricky. Count.'},
  {k:'choose',story:'Ravi counts only the blue squares round the edge. He says the area is 10 squares.',say:'What did he miss?',pic:edgeOnly,options:[{t:'The squares in the middle',ok:true},{t:'Nothing, 10 is right',why:'Look at the middle. Is that part of the shape too?'},{t:'He should count the lines',why:'Lines have no space inside them. Area is about covering.'}],then:[...tiles('r',44,14,18,ring,i=>inner(i)?'orange':'sky',0),...numbered(ring,44,14,18),text('a',80,81,'area 12 squares',9)],after:'Area counts every square inside, the middle ones too. It is 12.',hint:'Does the middle need covering?'},
  {k:'type',say:'Count the squares. What is the area of this shape?',pic:tiles('p',44,14,18,PLUS,'teal',0),answer:'8',wrong:{'10':'Count only the coloured squares, not the empty corners.','12':'That counts the corners too. They are not filled.','6':'Count again. Two squares may be hiding in the middle.'},then:[...tiles('p',44,14,18,PLUS,'teal',0),...numbered(PLUS,44,14,18),text('a',80,81,'area 8 squares',9)],after:'8 squares cover the shape, so its area is 8 squares.',hint:'Count row by row.'},
  {k:'choose',say:'These cards are the same size. Is 16 more than 4?',pic:[...tiles('big',20,14,26,block(2,2),'purple',0),...tiles('sm',88,14,13,block(4,4),'yellow',0),text('n1',46,80,'4 squares',9),text('n2',114,80,'16 squares',9)],options:[{t:'No, the area is the same',ok:true},{t:'Yes, the yellow card is bigger',why:'Lay one card on the other. Does any yellow stick out?'},{t:'No, the purple card is bigger',why:'Lay one card on the other. Does any purple stick out?'}],then:[...tiles('big',54,14,26,block(2,2),'purple',0),...tiles('sm',54,14,13,block(4,4),'purple',20),text('n',80,80,'1 big square is 4 small ones',8)],after:'The squares are different sizes. To compare, use squares of one size.',hint:'Are the squares the same size?'},
  {k:'drag',say:'Drag each one to the unit that fits.',pic:[box('cm',42,66,68,38,'pale','',{flat:true,line:true}),box('m',118,66,68,38,'pale','',{flat:true,line:true}),text('l1',42,54,'cm²',9,'blue'),text('l2',118,54,'m²',9,'blue'),box('s',24,20,34,14,'sky','stamp',{size:8}),box('f',62,20,34,14,'lime','HDB floor',{size:6.5}),box('b',100,20,34,14,'yellow','court',{size:8}),box('c',138,20,34,14,'pink','bus card',{size:7})],move:['s','f','b','c'],into:{cm:['s','c'],m:['f','b']},wrong:'A square cm is as small as a fingertip. A square m is as big as a tabletop.',after:'Small things use cm². Floors and courts use m².',hint:'Could you hold it in one hand?'},
  {k:'choose',say:'Which shape has a different area from the others?',pic:[...tiles('a',8,26,12,block(3,2),'sky',0),...tiles('b',62,20,12,[[0,0],[0,1],[0,2],[1,2],[2,2],[2,1]],'lime',0),...tiles('c',114,26,12,[[0,0],[1,0],[2,0],[1,1],[2,1]],'pink',0),text('ta',26,70,'P',10),text('tb',80,70,'Q',10),text('tc',132,70,'R',10)],options:[{t:'R',ok:true},{t:'P',why:'Count P, then count the other two.'},{t:'Q',why:'Q looks odd, but count its squares.'}],after:'P and Q have 6 squares. R has only 5. Shape can differ, area can match.',hint:'Count each one.'},
  {k:'type',say:'Each square is 1 cm². What is the area?',pic:[...tiles('k',32,8,16,[...block(6,3),...block(3,1,0,3)],'orange',0),text('u',140,32,'1 cm',7,'blue'),text('u2',140,42,'sides',7,'blue')],answer:'21',unit:'cm²',wrong:{'18':'Do not forget the little row at the bottom.','24':'The bottom row is shorter. Count it again.','20':'Count the top rows again: 6, 12, 18.'},after:'6, 12, 18, then 3 more makes 21 cm².',hint:'Count one full row, then count on.'},
  {k:'choose',story:'Siti tiles a tray with square biscuits. She leaves big gaps between them and counts 6.',say:'Is 6 the area in biscuits?',pic:[rect('tray',34,14,96,56,'pale'),...tiles('g',38,18,20,[[0,0],[1.7,0],[3.4,0],[0,1.4],[1.7,1.4],[3.4,1.4]],'brown',0)],options:[{t:'No, gaps are not covered',ok:true},{t:'Yes, there are 6',why:'The tray shows through. Is all of the tray counted?'},{t:'No, it must be 4',why:'Think about the bare parts. Do they need biscuits too?'}],after:'Squares must fit side by side, with no gaps and no overlaps.',hint:'What can you still see of the tray?'},
  {k:'type',story:'Jun is laying square mats on a void deck corner. He has laid the first row of 5.',say:'3 rows like this fill it. What is the area in mats?',pic:[rect('deck',35,12,90,54,'pale'),...tiles('m',35,12,18,block(5,1),'teal'),text('r',80,80,'first row: 5 mats',8)],answer:'15',wrong:{'5':'That is only one row. There are 3 rows.','8':'5 and 3 are not added. Picture 3 rows of 5.','18':'Count one row again. It holds 5 mats.'},then:[rect('deck',35,12,90,54,'pale'),...tiles('m',35,12,18,block(5,3),'teal'),text('r',80,80,'5, 10, 15 mats',9)],after:'3 rows of 5 mats cover it: 15 mats.',hint:'Count in fives.'},
 ],
 film:{scenes:[
  {say:'Two play mats. Which one covers more floor?',pic:[rect('p',8,32,96,24,'sky'),rect('q',112,20,36,48,'lime'),text('tp',56,68,'long mat',8),text('tq',130,80,'tall mat',8)]},
  {say:'Just looking is tricky. One is long, the other is tall.',pic:[rect('p',8,32,96,24,'sky'),rect('q',112,20,36,48,'lime')],then:[rect('p',8,32,96,24,'sky'),rect('q',112,20,36,48,'lime'),box('u',56,12,12,12,'orange',undefined,{flat:true,line:true})]},
  {say:'So we cover them with squares of one size, row by row.',pic:[rect('p',8,32,96,24,'sky'),rect('q',112,20,36,48,'lime')],then:[rect('p',8,32,96,24,'sky'),rect('q',112,20,36,48,'lime'),...tiles('a',8,32,12,block(8,2),'orange')]},
  {say:'The long mat took sixteen squares. Guess how many the tall one takes.',pic:[rect('q',112,20,36,48,'lime'),...tiles('a',8,32,12,block(8,2),'orange',0),text('na',56,70,'16',11)],ask:{options:['More than 16','Less than 16','Exactly 16'],ok:0,no:{1:'It is narrow, but it goes a long way up. Picture the rows.',2:'Maybe it looks that way. Picture four rows of squares on it.'}}},
  {say:'Three in a row, and four rows. Only twelve squares.',pic:[rect('q',112,20,36,48,'lime'),...tiles('a',8,32,12,block(8,2),'orange',0),text('na',56,70,'16',11)],then:[rect('q',112,20,36,48,'lime'),...tiles('a',8,32,12,block(8,2),'orange',0),...tiles('b',112,20,12,block(3,4),'yellow'),text('na',56,70,'16',11),text('nb',130,80,'12',11)]},
  {say:'So the long mat covers more. Its area is bigger.',pic:[...tiles('a',8,32,12,block(8,2),'orange',0),...tiles('b',112,20,12,block(3,4),'yellow',0),text('na',56,70,'16 squares',10),text('nb',130,80,'12 squares',9)]},
  {say:'Area is the number of equal squares that cover a shape, with no gaps.',pic:tiles('a',44,16,18,block(4,3),'orange',0),then:[...tiles('a',44,16,18,block(4,3),'orange',160),text('n',80,82,'area = 12 squares',9)]},
  {say:'What if the squares are not all the same size? Can we still just count?',pic:[...tiles('big',20,18,26,block(2,2),'purple',0),...tiles('sm',88,18,13,block(4,4),'yellow',0)],ask:{options:['No','Yes'],ok:0,no:{1:'One card says four, the other sixteen, yet they are the same size.'}}},
  {say:'No. So everyone uses the same square. This one is one square centimetre.',pic:[...tiles('big',20,18,26,block(2,2),'purple',0),...tiles('sm',88,18,13,block(4,4),'yellow',0)],then:[box('cm',80,38,40,40,'orange',undefined,{flat:true,line:true}),text('w',80,70,'1 cm',9),text('h',47,41,'1 cm',9),text('n',130,41,'1 cm²',11,'orange')]},
  {say:'Cover the inside, count the squares. That is area.',pic:[rect('floor',44,16,72,54,'pale'),...tiles('a',44,16,18,block(4,3).slice(0,4),'orange',0)],then:tiles('a',44,16,18,block(4,3),'orange',120)},
 ]},
};
export default lesson;
void big;
void small;
