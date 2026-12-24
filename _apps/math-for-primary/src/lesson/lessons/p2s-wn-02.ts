import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {INK,mat,names,of,type Mat} from './shared-numbers';

/**
 * Hundreds, tens and ones. The idea: move a digit one place to the left and it is worth ten times as much.
 * What children miss: they read the digit, not the place, and say the 7 in 372 is worth 7.
 */
const X=[33,90,137];
const card=(i:number,d:string,hot:boolean,id='d'+i):Picture=>[box(id,X[i],79,22,19,hot?(['green','blue','yellow'] as const)[i]:'white',d,{size:14,line:true})];
const top=(m:Mat)=>mat(m,{x:2,y:1,w:[62,52,42],h:66,u:(m.h?.length??0)<=4?2.2:1.6,cols:['h','t','o']});
/** A three digit number with its blocks; `hot` lights one place and keeps only its blocks bright. */
const num=(n:number,hot?:number):Picture=>{const d=String(n).padStart(3,'0');return [...top(of(n)).map(s=>hot===undefined||s.id.startsWith('mat')||s.id.startsWith('head')||s.id.startsWith(['h','t','o'][hot])?s:{...s,o:.18}),...[...d].flatMap((c,i)=>card(i,c,hot===i,'d'+i))];};
/** One digit 7 that moves between the places. */
const seven=(v:number):Picture=>{const i=2-v,m:Mat=v===0?{o:names('o',7)}:v===1?{t:names('t',7)}:{h:names('h',7)};return [...top(m),...card(i,'7',true,'seven'),text('val',v===2?118:30,83,`worth ${7*10**v}`,10,v===2?'green':v===1?'blue':'yellow')];};
const tapped:Picture=[...top({}),...card(0,'2',false),...card(1,'2',false),...card(2,'2',false)];
const lesson:FlowLesson={
 can:'say what each digit in a number up to 1000 is worth',
 beats:[
  {k:'slide',say:'Slide the 7 to the tens, then the hundreds.',min:0,max:2,start:0,goal:2,pic:seven,off:v=>v?'That 7 means 7 tens. Keep going, to the hundreds.':'The 7 is still in the ones place.',after:'The same 7 is worth 7, 70 or 700. The place decides.',hint:'Slide all the way.'},
  {k:'tap',say:'All three digits are 2. Tap the one worth 200.',pic:tapped,hit:['d0','d1','d2'],ok:['d0'],wrong:{d1:'That 2 is in the tens place. It is worth 20.',d2:'That 2 is in the ones place. It is worth just 2.'},then:num(222,0),after:'The 2 in the hundreds place is worth 200.',hint:'Which place holds the big squares?'},
  {k:'choose',story:'Ben says the 7 in 372 is worth 7.',say:'What is the 7 really worth?',pic:num(372),options:[{t:'70',ok:true},{t:'7',why:'Look which column the 7 sits in. Are those single cubes?'},{t:'700',why:'700 would need the 7 in the hundreds column.'}],then:num(372,1),after:'The 7 is in the tens place: 7 tens, or 70.',hint:'Count the long sticks in tens.'},
  {k:'type',say:'How much is the 5 worth in 548?',pic:num(548),answer:'500',wrong:{'5':'The 5 counts hundreds, not single cubes.','50':'The 5 is one more place to the left than tens.','548':'That is the whole number. Just the 5.'},then:num(548,0),after:'5 hundreds are 500.',hint:'Count the squares in hundreds.'},
  {k:'drag',say:'Make 405. Drag each digit to its place.',pic:[...X.map((x,i)=>box('z'+i,x,58,28,30,'pale','',{flat:true,line:true})),...X.map((x,i)=>text('l'+i,x,36,['hundreds','tens','ones'][i],8,INK[(['h','t','o'] as const)[i]])),box('a',33,16,20,20,'sky','5',{size:13}),box('b',90,16,20,20,'sky','4',{size:13}),box('c',137,16,20,20,'sky','0',{size:13})],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Read 405 again: how many hundreds, tens, ones?',then:num(405),after:'4 hundreds, 0 tens, 5 ones. The 0 keeps the tens place.',hint:'The 4 goes in the hundreds.'},
  {k:'type',say:'300 and 60 and 2. What number is that?',pic:[...top(of(362)),text('sum',80,79,'300 + 60 + 2 = ?',13)],then:num(362),answer:'362',wrong:{'300602':'Each number fills its own place. Only 3 digits.','326':'60 is tens. Put the 6 in the middle.'},after:'3 hundreds, 6 tens, 2 ones: 362.',hint:'How many hundreds? How many tens?'},
  {k:'choose',say:'Which number has 8 tens?',options:[{t:'286',ok:true},{t:'862',why:'Here the 8 is in the hundreds place.'},{t:'628',why:'Here the 8 is in the ones place.'}],pic:[text('q',80,52,'8 tens = ?',18)],then:num(286,1),after:'In 286 the 8 sits in the middle: the tens.',hint:'Tens is the middle place.'},
  {k:'many',say:'Tap every number where the 4 is worth 40.',cards:['143','420','944','364','40'],ok:[0,2,4],wrong:{1:'In 420 the 4 is in the hundreds. It is worth 400.',3:'In 364 the 4 is in the ones. It is worth 4.'},after:'Worth 40 means the 4 is in the tens place.',hint:'Look at the second digit from the right.'},
  {k:'type',say:'Take away what the 6 is worth from 364.',pic:num(364),answer:'304',wrong:{'358':'The 6 is in the tens. It is worth more than 6.','34':'The tens place still needs a 0.'},then:num(304),after:'The 6 was worth 60. Now there are 0 tens: 304.',hint:'What is the 6 worth?'},
  {k:'choose',story:'Aisha pays $325 with $100 notes, $10 notes and $1 coins.',say:'How many 10 dollar notes does she use?',pic:[box('price',80,45,96,44,'sky','$325',{size:28,line:true})],options:[{t:'2',ok:true},{t:'3',why:'3 is the hundreds digit. Those are 100 dollar notes.'},{t:'5',why:'5 is the ones digit. Those are 1 dollar coins.'}],after:'325 is 3 hundreds, 2 tens and 5 ones.',hint:'Look at the tens digit.'},
 ],
 film:{scenes:[
  {say:'Meet the digit seven. Here it is in the ones place.',pic:seven(0)},
  {say:'It steps to the left, into the tens place. Now it means seven tens.',pic:seven(0),then:seven(1)},
  {say:'Now it takes one more step left. What will it be worth?',pic:seven(1),ask:{options:['Seven hundred','Seventy','Seven'],ok:0,no:{1:'It has moved past the tens. Which place comes next?',2:'It is still the digit seven, but its place has changed.'}}},
  {say:'Seven hundred! The digit looks the same, but the place made it bigger.',pic:seven(1),then:seven(2)},
  {say:'Now three digits work as a team. This is three hundred and seventy-two.',pic:num(372)},
  {say:'Ben says the seven is worth seven. Is he right?',pic:num(372),ask:{options:['No, it is worth seventy','Yes, seven is seven'],ok:0,no:{1:'Look at the column. Are there seven cubes there, or seven long sticks?'}}},
  {say:'The seven sits in the tens place. It stands for seven sticks of ten: seventy.',pic:num(372),then:num(372,1)},
  {say:'Three hundred, and seventy, and two. Add the worth of each digit.',pic:num(372,0),then:num(372)},
  {say:'So always ask: which place is the digit in?',pic:num(222,0),then:num(222,2)},
 ]},
};
export default lesson;
