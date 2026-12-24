import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {chartOf,colX,fmt,heads,row,two} from './shared-bignumbers';

/**
 * Numbers to 100 000. The idea: ten of one place make one of the next, so ten 1,000s make one 10,000.
 * What children get wrong: thinking 9,870 beats 10,250 because it starts with a 9.
 */
const thousands=(n:number,whole=false):Picture=>[...Array.from({length:n},(_,i)=>box(`k${i}`,87-7*n+14*i,36,30,13,'green','1,000',{flat:true,line:true,rot:-90,size:8})),...(whole?[brace('br',11,149,56,'1 ten thousand: 10,000',{size:9,fill:'green'})]:[text('c',80,72,n===1?'1 thousand':`${n} thousands`,10,'green')])];
const build=(digits:number[]):Picture=>[...heads(['10,000','1,000','100','10','1'],40),...[0,1,2,3,4].map(i=>box(`z${i}`,colX(i,5),56,26,22,'pale','',{flat:true,line:true})),...digits.map((d,i)=>box(`c${d}`,colX(i,5),16,18,16,'sky',String(d),{size:11}))];
const built=(n:number):Picture=>chartOf(n);
const lesson:FlowLesson={
 can:'read and compare numbers up to 100,000',
 beats:[
  {k:'slide',say:'Slide to get ten of these thousand blocks.',min:1,max:10,start:3,goal:10,pic:v=>thousands(v),off:v=>`That is ${v} thousands. We want 10.`,then:thousands(10,true),after:'10 thousands make 1 ten thousand.',hint:'Keep sliding until there are 10 blocks.'},
  {k:'slide',say:'Now add ones to 9,997. Watch every column.',min:9997,max:10003,start:9997,goal:10000,pic:v=>chartOf(v),off:v=>v<10000?`This is ${fmt(v)}. Add more ones.`:`That is ${fmt(v)}. Go back a little.`,after:'One more than 9,999 is 10,000. All the nines roll over into a new column.',hint:'Stop just after 9,999.'},
  {k:'choose',story:'Mei says, “9,870 is bigger than 10,250, because 9 is bigger than 1.”',say:'What would you tell Mei?',pic:two(9870,10250),options:[{t:'10,250 has a ten thousand. 9,870 has none.',ok:true},{t:'Mei is right, 9 beats 1',why:'Are the 9 and the 1 in the same column? Look at what each one counts.'},{t:'They are the same size',why:'Look at the first column. One number has something there.'}],then:two(9870,10250,[4]),after:'Compare the greatest place first. 1 ten thousand beats 0 ten thousands.',hint:'Look at the 10,000 column.'},
  {k:'drag',say:'Drag each digit to its column to make 40,625.',pic:build([2,6,0,5,4]),move:['c2','c6','c0','c5','c4'],into:{z0:['c4'],z1:['c0'],z2:['c6'],z3:['c2'],z4:['c5']},wrong:'Say it slowly: forty thousand, six hundred and twenty-five. Which column is empty?',then:built(40625),after:'4 ten thousands, no thousands, 6 hundreds, 2 tens and 5 ones.',hint:'The 0 holds the thousands column open.'},
  {k:'type',say:'How many thousands make 30,000?',pic:[box('a',80,40,90,24,'green','30,000',{size:14})],answer:'30',wrong:{'3':'That is 3 ten thousands. Each one holds 10 thousands.','300':'Count in thousands: 10 thousands only reach 10,000.'},after:'Each 10,000 holds 10 thousands, so 30,000 is 30 thousands.',hint:'How many thousands are in 10,000?'},
  {k:'tap',say:'On the top row, tap the first column from the left that differs.',pic:two(47381,47813),hit:['a4','a3','a2','a1','a0'],ok:['a2'],wrong:{a4:'Both have 4 ten thousands. Move right.',a3:'Both have 7 thousands. Move right.',a1:'They differ here too, but an earlier column already differs.',a0:'Start from the left, at the biggest place.'},then:two(47381,47813,[2]),after:'3 hundreds against 8 hundreds. So 47,813 is bigger.',hint:'Compare one column at a time from the left.'},
  {k:'choose',say:'Which sign goes in the box?',pic:[box('a',36,44,56,22,'sky','38,906',{size:12}),box('s',80,44,18,22,'pale','?',{size:12}),box('b',124,44,56,22,'lime','38,690',{size:12})],options:[{t:'> (is bigger than)',ok:true},{t:'< (is smaller than)',why:'Look at the hundreds. 9 hundreds or 6 hundreds, which is more?'},{t:'= (is equal to)',why:'The digits are in different columns. Check the hundreds.'}],after:'Ten thousands and thousands match. 9 hundreds beat 6 hundreds.',hint:'Find the first column that differs.'},
  {k:'many',say:'Tap every number bigger than 50,000.',cards:['49,999','50,001','8,999','61,000','5,999'],ok:[1,3],wrong:{0:'49,999 has only 4 ten thousands. It is 1 short of 50,000.',2:'8,999 has no ten thousands at all.',4:'5,999 is about six thousand, not sixty thousand.'},after:'Check the ten thousands first.',hint:'You need at least 5 ten thousands.'},
  {k:'type',say:'What number is 1 less than 20,000?',pic:chartOf(20000),answer:'19999',wrong:{'19000':'That takes away 1,000. Take away just 1.','19990':'That takes away 10.','20001':'That is 1 more.'},then:chartOf(19999),after:'Taking 1 from 20,000 breaks a ten thousand. Four nines appear.',hint:'What comes just before 10,000?'},
  {k:'choose',story:'Stall A sold 12,050 bowls of noodles this year. Stall B sold 9,980.',say:'Which stall sold more?',pic:[box('a',44,44,58,30,'yellow','12,050',{size:12}),box('b',116,44,58,30,'orange','9,980',{size:12}),text('ta',44,75,'Stall A',9),text('tb',116,75,'Stall B',9)],options:[{t:'Stall A',ok:true},{t:'Stall B',why:'9,980 has no ten thousands. Stall A has one.'}],then:two(12050,9980,[4]),after:'12,050 has 1 ten thousand, so it is bigger than 9,980.',hint:'Count the digits in each number.'},
  {k:'type',say:'Build it in your head: 7 ten thousands and 3 tens.',pic:[...heads(['10,000','1,000','100','10','1'],28),...row('d',0,5,48).map(s=>({...s,t:''}))],answer:'70030',wrong:{'73':'Each empty column needs a 0.','7030':'Ten thousands is the fifth column from the right.','700030':'That has one column too many.'},then:chartOf(70030),after:'70,030. The zeros keep every digit in its own column.',hint:'Fill the five columns one by one.'},
 ],
 film:{scenes:[
  {say:'Ravi has nine thousand nine hundred and ninety nine points in his game.',pic:chartOf(9999)},
  {say:'He wins one more point. What will the screen show?',pic:chartOf(9999),ask:{options:['Ten thousand','Nine thousand one hundred','Nine thousand and one'],ok:0,no:{1:'Ones fill up first, then tens, then hundreds. Every column is already full.',2:'He has more points now, not fewer.'}}},
  {say:'Every nine rolls over, and a new column appears. Ten thousand!',pic:chartOf(9999),then:chartOf(10000,undefined,[4])},
  {say:'Here is why. Count the thousands. One, two, three.',pic:thousands(3),then:thousands(9)},
  {say:'One more thousand makes ten of them. Ten thousands make one ten thousand.',pic:thousands(9),then:thousands(10,true)},
  {say:'Mei has nine thousand eight hundred and seventy. Jun has ten thousand two hundred and fifty.',pic:two(9870,10250)},
  {say:'Mei starts with a nine. Jun starts with a one. Who has more?',pic:two(9870,10250),ask:{options:['Jun','Mei'],ok:0,no:{1:'Her nine is in the thousands column. What column is Jun’s one in?'}}},
  {say:'Jun! His one is a whole ten thousand. Mei has none.',pic:two(9870,10250),then:two(9870,10250,[4])},
  {say:'Remember: ten thousands make one ten thousand. Compare the biggest place first.',pic:thousands(10,true),then:two(47381,47813,[2])},
 ]},
};
export default lesson;
