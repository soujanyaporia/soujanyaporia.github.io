import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,box,brace,line,rect,sides,text,tiles} from './shared-area';

/**
 * Find the missing side. The idea: area was side times side, perimeter was two lots of (length + breadth), so undo them.
 * What children get wrong: halving the perimeter and calling that the length, and dividing a square's area by 4.
 */
const pal=['orange','yellow'] as const;
/** `area` squares laid `w` to a row: the rows that are full, and what is left over. */
const lay=(area:number,w:number,u:number,words:string):Picture=>{const n=Math.floor(area/w),left=area%w,x=80-w*u/2,y=8;return [...tiles('t',x,y,u,[...block(w,n),...Array.from({length:left},(_,i)=>[i,n] as [number,number])],i=>Math.floor(i/w)%2?pal[1]:pal[0],12),text('n',80,85,words,9)];};
/** A rectangle of 4 by 1 unit whose outside is a string, with length and breadth named. */
const R=(w:number,h:number,u:number,a:string,b:string,inside=''):Picture=>sides('s',80-w*u/2,38-h*u/2,w*u,h*u,'sky',a,b,inside);
/** The fence of a rectangle pulled straight: two lots of length and breadth. */
const string=(l:number,w:number,u:number,open:boolean,names=true):Picture=>{const x=80-(l+w)*u,y=64,half=(l+w)*u;
 if(!open){const v=u*2,t=45-w*v/2;return [rect('A',80-l*v/2,t,l*v,w*v,'pale'),box('a',80,t,l*v,2.6,'red',undefined,{flat:true}),box('b',80+l*v/2,45,2.6,w*v,'blue',undefined,{flat:true}),box('c',80,t+w*v,l*v,2.6,'red',undefined,{flat:true}),box('d',80-l*v/2,45,2.6,w*v,'blue',undefined,{flat:true})];}
 return [rect('A',80-l*u/2,14,l*u,w*u,'pale'),box('a',x+l*u/2,y,l*u,5,'red',undefined,{flat:true,line:true}),box('b',x+l*u+w*u/2,y,w*u,5,'blue',undefined,{flat:true,line:true}),box('c',x+half+l*u/2,y,l*u,5,'red',undefined,{flat:true,line:true}),box('d',x+half+l*u+w*u/2,y,w*u,5,'blue',undefined,{flat:true,line:true}),...(names?[brace('h',x,x+half-.6,y+6,'one half'),brace('h2',x+half+.6,x+2*half,y+6,'the other half')]:[])];};
const sq=(s:number,u:number,inside:string,side:string):Picture=>sides('q',80-s*u/2,38-s*u/2,s*u,s*u,'lime',side,side,inside);
/** Jun's 32 tiles: a heap on the left, and the first n of them laid in a path 4 wide. */
const laid=(n:number):Picture=>[line('l',97.5,4,97.5,74,'ink',{dash:true,w:.8}),line('r',130.5,4,130.5,74,'ink',{dash:true,w:.8}),...Array.from({length:32},(_,i)=>{const on=i<n,x=on?98+i%4*8+4:30+i%6*8+4,y=on?6+Math.floor(i/4)*8+4:16+Math.floor(i/6)*8+4;return box(`t${i}`,x,y,8,8,on?Math.floor(i/4)%2?'yellow':'orange':'grey',undefined,{flat:true,line:true,r:.4,d:i*25});}),text('w',114,82,'4 wide',9),text('m',55,82,n===32?'32 ÷ 4 = 8 rows':'32 tiles',9)];
const lesson:FlowLesson={
 can:'find a missing side of a rectangle or square from its area or its perimeter',
 beats:[
  {k:'slide',say:'Lay 24 squares. Slide the row width until it fits 3 rows.',min:4,max:12,start:5,goal:8,pic:v=>lay(24,v,11,`${v} in a row`),off:v=>24%v?`With ${v} in a row, the last row is not full.`:`${v} in a row makes ${24/v} rows. We want 3.`,after:'3 rows need 8 each. The missing side is 24 ÷ 3 = 8.',hint:'3 rows share 24 squares fairly.'},
  {k:'slide',say:'Now make a perfect square from 36 squares.',min:3,max:12,start:9,goal:6,pic:v=>{const rows=Math.ceil(36/v),u=Math.min(72/rows,128/v,9);return lay(36,v,u,36%v?`${v} in a row`:`${v} in a row, ${36/v} rows`);},off:v=>36%v?'The last row is short. That is not a rectangle.':`${v} by ${36/v} is a rectangle. A square needs equal sides.`,after:'6 rows of 6. A square’s side is the number that times itself gives 36.',hint:'Rows and squares in a row must match.'},
  {k:'choose',story:'A square has an area of 64 cm². Zack says its side is 64 ÷ 4 = 16 cm.',say:'What is wrong?',pic:sq(8,7,'64 cm²','?'),options:[{t:'A 16 cm side gives too big an area',ok:true},{t:'He should do 64 − 4',why:'Area is rows times squares in a row. What times itself is 64?'},{t:'Nothing. The side is 16',why:'Try it: 16 rows of 16 squares. Is that 64?'}],then:[...tiles('t',52,10,7,block(8,8),i=>Math.floor(i/8)%2?'yellow':'orange',8),text('n',80,81,'8 × 8 = 64, so the side is 8 cm',8)],after:'8 × 8 = 64. Dividing by 4 belongs to perimeter, not area.',hint:'Which number times itself makes 64?'},
  {k:'type',say:'Area 45 cm², breadth 5 cm. What is the length?',pic:R(9,5,9,'?','5 cm','45 cm²'),answer:'9',unit:'cm',wrong:{'40':'You took 5 away. Area is rows times squares in a row.','225':'The area is already known. Undo the times.','50':'Do not add. 5 times what makes 45?'},then:[...tiles('t',39.5,15.5,9,block(9,5),i=>Math.floor(i/9)%2?'yellow':'orange',10),text('n',80,75,'45 ÷ 5 = 9 cm',10)],after:'5 rows share 45 squares, 9 in each row.',hint:'5 times what is 45?'},
  {k:'watch',say:'Now the perimeter. Pull the fence out straight.',pic:string(9,5,4,false),then:string(9,5,4,true),after:'The fence is two equal halves. Each half is one length and one breadth.'},
  {k:'type',say:'Perimeter 22 cm, breadth 4 cm. What is the length?',pic:R(7,4,11,'?','4 cm'),answer:'7',unit:'cm',wrong:{'11':'That is length and breadth together. Take the breadth away.','18':'There are two breadths and two lengths. Halve first.','14':'That is both lengths together. There are two of them.'},then:[...R(7,4,11,'7 cm','4 cm'),text('n',80,85,'22 ÷ 2 = 11, 11 − 4 = 7',9)],after:'Half of 22 is 11. Take away the breadth: 7 cm.',hint:'First find half the perimeter.'},
  {k:'drag',say:'Put the two steps in order to find the length.',pic:[text('t',80,12,'perimeter 30 cm, breadth 6 cm',9),box('z1',52,42,44,20,'pale','',{flat:true,line:true}),box('z2',108,42,44,20,'pale','',{flat:true,line:true}),text('l1',52,62,'step 1',8),text('l2',108,62,'step 2',8),box('a',28,78,36,14,'sky','30 ÷ 2',{size:8}),box('b',80,78,36,14,'yellow','15 − 6',{size:8}),box('c',132,78,36,14,'pink','30 − 6',{size:8})],move:['a','b','c'],into:{z1:['a'],z2:['b']},wrong:'Halve the perimeter first, then take away one breadth.',then:[...R(9,6,7,'9 cm','6 cm'),text('n',80,81,'30 ÷ 2 = 15, 15 − 6 = 9',9)],after:'Halve, then take away: the length is 9 cm.',hint:'Half the fence holds one length and one breadth.'},
  {k:'type',say:'A square has a perimeter of 36 cm. How long is one side?',pic:sq(9,6,'','?'),answer:'9',unit:'cm',wrong:{'6':'6 × 6 = 36 is for area. This is the walk round.','18':'A square has 4 equal sides, not 2.','144':'Undo the four sides: share, do not times.'},then:sq(9,6,'','9 cm'),after:'4 equal sides share 36 cm, 9 cm each.',hint:'How many sides does a square have?'},
  {k:'type',say:'That square has 9 cm sides. What is its area?',pic:sq(9,6,'?','9 cm'),answer:'81',unit:'cm²',wrong:{'36':'That is the perimeter. Area fills the inside.','18':'Do not add two sides. Multiply them.'},then:[...tiles('t',53,11,6,block(9,9),i=>Math.floor(i/9)%2?'yellow':'orange',5),text('n',80,78,'9 × 9 = 81 cm²',9)],after:'9 rows of 9 squares is 81 cm².',hint:'9 rows of 9.'},
  {k:'many',say:'Tap every rectangle with perimeter 20 cm.',cards:['length 7, breadth 3','length 10, breadth 2','length 6, breadth 4','length 5, breadth 4','length 8, breadth 2'],ok:[0,2,4],wrong:{1:'10 and 2 make 12. Half of 20 is only 10.',3:'5 and 4 make 9. Half of 20 is 10.'},after:'Each right pair adds to 10, half of 20.',hint:'Length plus breadth must be half of 20.'},
  {k:'type',story:'A rectangular vegetable bed covers 56 m². It is 7 m wide.',say:'How long is the fence all round it, in metres?',pic:R(8,7,8,'?','7 m','56 m²'),answer:'30',unit:'m',wrong:{'8':'That is the length. Now walk all round.','15':'That is only half way round.','112':'Find the length first, from the area.'},then:[...R(8,7,8,'8 m','7 m','56 m²'),text('n',80,85,'8 + 7 + 8 + 7 = 30 m',9)],after:'Length is 56 ÷ 7 = 8 m. Round it is 30 m.',hint:'Area gives the length first.'},
 ],
 film:{scenes:[
  {say:'Jun has thirty two square tiles and a path that is four tiles wide.',pic:laid(0)},
  {say:'How long will his path be? He lays one row, then the next.',pic:laid(0),then:laid(8)},
  {say:'Four in each row. How many rows will thirty two tiles make?',pic:laid(8),ask:{options:['8','28','36'],ok:0,no:{1:'Taking four away just removes one row. Keep laying rows.',2:'The path uses up tiles. It does not gain any.'}}},
  {say:'Eight rows. Area divided by one side gives the other side.',pic:laid(8),then:laid(32)},
  {say:'Now a fence. It goes all the way round, twenty six metres.',pic:[...string(8,5,4.6,false),text('k',80,82,'26 m all round',10)]},
  {say:'Pull it straight. It is made of two lengths and two breadths.',pic:[...string(8,5,4.6,false),text('k',80,82,'26 m all round',10)],then:[...string(8,5,4.6,true,false),text('k',80,82,'26 m all round',10)]},
  {say:'The breadth is five. Can you tell what half the fence is?',pic:[...string(8,5,4.6,true,false),text('k',80,82,'26 m all round, breadth 5 m',10)],ask:{options:['13','21','26'],ok:0,no:{1:'That takes five from the whole fence. There are two breadths.',2:'That is the whole fence. Half of it is smaller.'}}},
  {say:'Half is thirteen: one length and one breadth. Take away five, and the length is eight.',pic:string(8,5,4.6,true,false),then:[...string(8,5,4.6,true),text('r',80,10,'13 − 5 = 8 m',9)]},
  {say:'Times undoes with divide. All round undoes with halve, then take away.',pic:[text('a',80,32,'area ÷ one side',13,'orange'),text('b',80,62,'perimeter ÷ 2, then take away',10,'blue')]},
 ]},
};
export default lesson;
