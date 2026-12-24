import {blocks,box,brace,centre,dots,pics,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Tens and ones. The idea: ten ones make one ten, and where a digit sits says which it counts.
 * What children miss: in 47 the 4 is forty, not four; and 47 is not the same as 74.
 */
const num=(t:number,o:number,hot:'t'|'o'|''=''):Picture=>[box('dt',112,38,21,30,hot==='t'?'blue':'white',String(t),{size:17}),box('do',136,38,21,30,hot==='o'?'yellow':'white',String(o),{size:17}),text('lt',112,65,'tens',7,'blue'),text('lo',136,65,'ones',7,'yellow')];
const made=(t:number,o:number):Picture=>[...blocks('b',26,74,0,t,o,5.6),...num(t,o)];
const cards=(a:string,b:string):Picture=>[box('zt',58,58,38,38,'pale','',{flat:true,line:true}),box('zo',102,58,38,38,'pale','',{flat:true,line:true}),text('zl',58,34,'tens',7,'blue'),text('zm',102,34,'ones',7,'yellow'),box('p',22,18,22,24,'sky',a,{size:14}),box('q',138,18,22,24,'lime',b,{size:14})];
const lesson:FlowLesson={
 can:'say how many tens and ones are in any number up to 100',
 beats:[
  {k:'slide',say:'Slide to get 10 cubes. See what happens!',min:1,max:14,start:3,goal:10,pic:v=>[box('mat',80,45,130,78,'pale','',{flat:true}),...blocks('b',48,76,0,v<10?0:1,v%10,6.2),text('n',108,54,String(v),28)],off:v=>`That is ${v}. We want 10.`,after:'10 ones click together. They make 1 ten.',hint:'Keep going until the number says 10.'},
  {k:'slide',say:'Make 24. Watch the tens and the ones.',min:10,max:39,start:12,goal:24,pic:v=>made(Math.floor(v/10),v%10),off:v=>v<24?`That is ${v}. Go up a little.`:`That is ${v}. Go back a little.`,after:'24 is 2 tens and 4 ones.',hint:'You need 2 long sticks and 4 cubes.'},
  {k:'tap',say:'This is 32. Tap all the tens.',pic:centre(blocks('b',0,68,0,3,2,6.4)),hit:['bt0','bt1','bt2','bo0','bo1'],ok:['bt0','bt1','bt2'],wrong:'That little cube is only 1. Tap the long sticks.',then:[...blocks('b',26,74,0,3,2,5.6),...num(3,2,'t')],after:'3 long sticks. The 3 in 32 means 3 tens.',hint:'A ten is a long stick of 10 cubes.'},
  {k:'choose',say:'What number is this?',pic:centre(blocks('b',0,68,0,4,7,6.4)),options:[{t:'47',ok:true},{t:'74',why:'Count the long sticks first. There are 4, not 7.'},{t:'11',why:'You counted every piece as 1. A long stick is 10.'}],then:made(4,7),after:'4 tens and 7 ones. We write 47.',hint:'Count the sticks, then the cubes.'},
  {k:'drag',say:'Make 53. Drag each card to its place.',pic:cards('3','5'),move:['p','q'],into:{zt:['q'],zo:['p']},wrong:'That says 35. In 53, how many tens are there?',then:made(5,3),after:'5 in the tens place, 3 in the ones place.',hint:'53 has 5 tens.'},
  {k:'choose',say:'In 61, how much is the 6 worth?',pic:[box('dt',58,40,34,46,'blue','6',{size:28}),box('do',100,40,34,46,'white','1',{size:28}),text('lt',58,79,'tens',9,'blue'),text('lo',100,79,'ones',9,'yellow')],options:[{t:'60',ok:true},{t:'6',why:'It is 6 tens, not 6 ones. Count 10, 20, 30…'},{t:'61',why:'That is the whole number. Look at just the 6.'}],then:made(6,1),after:'6 tens are 60.',hint:'Count the sticks in tens: 10, 20, 30…'},
  {k:'type',say:'8 tens and 5 ones. What number is it?',pic:centre(blocks('b',0,68,0,8,5,6.4)),answer:'85',wrong:{'58':'Tens come first. There are 8 tens.','13':'You added 8 and 5. But each stick is 10.','805':'80 and 5 make 85. The 5 sits where the 0 was.'},then:made(8,5),after:'8 tens are 80, and 5 more is 85.',hint:'8 tens are 80.'},
  {k:'type',say:'And 3 tens with no ones?',pic:centre(blocks('b',0,68,0,3,0,6.4)),answer:'30',wrong:{'3':'3 sticks, but each stick is 10.','13':'Count in tens: 10, 20, 30.'},then:made(3,0),after:'30. The 0 says: no ones here.',hint:'Count the sticks in tens.'},
  {k:'many',say:'Tap every number with 4 tens.',cards:['42','14','40','49','54'],ok:[0,2,3],wrong:{1:'In 14, the 4 is in the ones place.',4:'54 has 5 tens. Its 4 is in the ones place.'},after:'The 4 is on the left, in the tens place.',hint:'Look at the digit on the left.'},
  {k:'choose',story:'Eggs come in boxes of 10. Aunty Siti needs 36 eggs.',say:'What should she buy?',pic:[box('crate',80,42,116,56,'brown','',{r:4}),...pics('e','egg',10,{x:36,y:30,cols:5,gap:22,w:18}),text('tag',80,82,'1 box: 10 eggs',9)],options:[{t:'3 boxes and 6 eggs',ok:true},{t:'6 boxes and 3 eggs',why:'6 boxes is 60 eggs. That is far too many.'},{t:'36 boxes',why:'Each box has 10 eggs already.'}],after:'3 tens and 6 ones. The same as 36.',hint:'How many tens are in 36?'},
 ],
 film:{scenes:[
  {say:'Look at all these berries! How many are there?',pic:dots('d',23,{x:24,y:26,cols:9,gap:14,r:5.6,fill:'purple'})},
  {say:'Counting one by one is slow. Let’s put them in tens.',pic:dots('d',23,{x:24,y:26,cols:9,gap:14,r:5.6,fill:'purple'}),then:dots('d',23,{x:18,y:32,cols:10,gap:12,r:5.2,fill:i=>i<10?'blue':i<20?'teal':'yellow'})},
  {say:'One ten. Two tens. And three left over.',pic:dots('d',23,{x:18,y:32,cols:10,gap:12,r:5.2,fill:i=>i<10?'blue':i<20?'teal':'yellow'}),then:[...dots('d',23,{x:18,y:32,cols:10,gap:12,r:5.2,fill:i=>i<10?'blue':i<20?'teal':'yellow'}),text('a',146,35.5,'10',10,'blue'),text('b',146,47.5,'20',10,'teal'),text('c',72,59.5,'3 more',9,'yellow')]},
  {say:'So, how many berries is that?',pic:[...dots('d',23,{x:18,y:32,cols:10,gap:12,r:5.2,fill:i=>i<10?'blue':i<20?'teal':'yellow'}),text('q',80,80,'2 tens and 3 ones',10)],ask:{options:['23','32','5'],ok:0,no:{1:'That would be 3 tens. How many full rows of ten can you see?',2:'You added 2 and 3. But each full row is ten berries.'}}},
  {say:'Twenty-three! Two tens, and three ones.',pic:[...blocks('b',34,72,0,2,3,5.6),text('n',112,56,'23',30)]},
  {say:'When we write it, the tens go on the left, and the ones go on the right.',pic:[...blocks('b',26,74,0,2,3,5.6),text('n',112,56,'23',30)],then:made(2,3)},
  {say:'What if we swap the digits? Is thirty-two the same as twenty-three?',pic:made(2,3),ask:{options:['No, it is more','Yes, the same'],ok:0,no:{1:'The digits are the same, but the 3 is now counting tens.'}}},
  {say:'It is more. Now there are three tens, and only two ones.',pic:made(2,3),then:made(3,2)},
  {say:'The place tells you what a digit is worth. That is the secret of every number.',pic:[...blocks('b',26,74,0,3,2,5.6),...num(3,2,'t')],then:[...blocks('b',26,74,0,3,2,5.6),...num(3,2,'t'),brace('br',26,47,76,'',{fill:'blue'}),text('tb',37,87.5,'30',7.5,'blue'),text('two',54,84,'2',7.5,'yellow')]},
 ]},
};
export default lesson;
