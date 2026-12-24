import {box,brace,frac,strip,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,frame,maths} from './shared-fractionsb';

/**
 * Fractions as decimals. The idea: a decimal counts tenths and hundredths, so cut the same amount into
 * 10 or 100 equal parts and read it off (or divide the top by the bottom).
 * What children get wrong: they copy the digits, writing 1/4 as 0.14 or 1.4.
 */
/** A hundred square with the first n small squares filled, column by column down each half. */
const order=(c:number,r:number)=>Math.floor(r/5)*25+Math.floor(c/5)*50+(c%5)*5+r%5;
const square=(n:number,fill:Paint='orange'):Picture=>area('h',8,5,80,80,10,10,(c,r)=>order(c,r)<n?fill:'white');
const quarter=frame('q',8,5,40,40);
const beside=(...rows:string[]):Picture=>rows.flatMap((r,i)=>maths(`r${i}`,124,45+(i-(rows.length-1)/2)*28,r,10));
/** The same amount on two bars: b parts above, 10 parts below. */
const match=(a:number,b:number,v:number,label=true):Picture=>[...strip('a',8,24,126,22,b,a),frac('fa',149,24,a,b,9),...strip('t',8,62,126,22,10,v,'sky'),...(label?[frac('ft',149,62,v,10,9)]:[])];
const read=(a:number,b:number,v:number,d:string):Picture=>[...match(a,b,v).filter(s=>s.id[0]==='a'||s.id[0]==='t').map(s=>({...s,y:s.y-7})),frac('fa',149,17,a,b,9),frac('ft',149,55,v,10,9),...maths('m',80,79,`${a}/${b} = ${v}/10 = ${d}`,9)];
const fifths:Picture=[...area('h',8,5,80,80,10,10,c=>c<2?'orange':'white'),...[0,1,2,3,4].flatMap(i=>frame(`f${i}_`,8+16*i,5,16,80))];
const lesson:FlowLesson={
 can:'write a fraction as a decimal',
 beats:[
  {k:'slide',say:'Slide to make the bottom bar match the half.',min:0,max:10,start:0,goal:5,pic:v=>match(1,2,v),off:v=>v<5?'The blue part is still shorter than the orange half.':'The blue part now sticks out past the half.',then:read(1,2,5,'0.5'),after:'1/2 is 5 tenths, and 5 tenths is written 0.5.',hint:'Stop where the two coloured parts end together.'},
  {k:'slide',say:'The square is 1 whole. Fill the framed quarter.',min:0,max:40,start:5,goal:25,pic:v=>[...square(v),...quarter,text('n',124,42,`${v}`,18,'orange'),text('u',124,58,v===1?'hundredth':'hundredths',9)],off:v=>v<25?'Some of the quarter is still white.':'The colour has spilled outside the quarter.',then:[...square(25),...quarter,...beside('1/4 = 25/100','= 0.25')],after:'A quarter is 25 hundredths, so 1/4 = 0.25.',hint:'Each small square is one hundredth.'},
  {k:'choose',story:'Ben writes 1/4 = 0.14.',say:'What would you tell Ben?',pic:[...square(14,'purple'),...quarter,text('n',124,42,'0.14',16,'purple'),text('u',124,58,'is this much',8)],options:[{t:'A quarter is 25 hundredths: 0.25',ok:true},{t:'Ben is right',why:'0.14 is 14 small squares. Does that fill the quarter?'},{t:'It should be 1.4',why:'1.4 is more than one whole square. A quarter is less than one.'}],then:[...square(25),...quarter,...beside('1/4 = 0.25')],after:'The digits 1 and 4 cannot just be copied. 1/4 means 1 ÷ 4.',hint:'Count the white squares left inside the frame.'},
  {k:'type',say:'One strip is 1/5 of the square. How many hundredths?',pic:[...fifths,...beside('1/5 = ?/100')],answer:'20',wrong:{'5':'5 small squares is tiny. The square is shared into 5 big strips.','10':'That is one column. A strip is 2 columns wide.','2':'2 columns are filled. How many small squares is that?'},then:[...fifths,...beside('1/5 = 20/100','= 0.20')],after:'20 hundredths is the same as 2 tenths: 1/5 = 0.2.',hint:'The square has 100 small squares, shared into 5 strips.'},
  {k:'type',say:'Write 3/5 as a decimal.',pic:match(3,5,0,false),answer:'0.6',wrong:{'3.5':'That is more than 3 wholes. 3/5 is less than one.','0.35':'Do not copy the digits. How many tenths are as long as 3 fifths?','0.3':'3 tenths is only half as long as 3 fifths.','0.06':'That is 6 hundredths. We have 6 tenths.'},then:read(3,5,6,'0.6'),after:'1 fifth is 2 tenths, so 3 fifths is 6 tenths: 0.6.',hint:'How many tenths fit in one fifth?'},
  {k:'choose',say:'What is 3/20 as a decimal?',pic:[...area('h',8,5,80,80,4,5,(c,r)=>c===0&&r<3?'orange':'white'),...beside('3/20 = ?/100')],options:[{t:'0.15',ok:true},{t:'0.3',why:'0.3 is 30 hundredths. Each twentieth is only 5 hundredths.'},{t:'3.2',why:'That is more than 3 wholes. 3/20 is a small part of one.'},{t:'0.03',why:'That is 3 hundredths. But one twentieth is bigger than one hundredth.'}],then:[...square(15),...beside('3/20 = 15/100','= 0.15')],after:'Each twentieth is 5 hundredths, so 3 twentieths is 15 hundredths.',hint:'20 fives make 100.'},
  {k:'drag',say:'Drag each fraction to its decimal.',pic:[...[['0.75',30],['0.4',80],['0.5',130]].flatMap(([t,x],i)=>[text(`l${i}`,x as number,12,t as string,11),box(`z${i}`,x as number,33,40,30,'pale','',{flat:true,line:true})]),box('a',40,73,28,20,'yellow','1/2',{size:10}),box('b',80,73,28,20,'yellow','3/4',{size:10}),box('c',120,73,28,20,'yellow','2/5',{size:10})],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Change each one into hundredths first, then compare.',after:'3/4 = 75/100, 2/5 = 40/100 and 1/2 = 50/100.',hint:'How many hundredths is each fraction?'},
  {k:'many',say:'Tap every one that equals 0.5.',cards:['1/2','5/10','1/5','50/100','5/100','4/8'],ok:[0,1,3,5],wrong:{2:'1/5 is 2 tenths. Do not copy the 5.',4:'That is 5 hundredths, a tiny piece.'},after:'Every half is 0.5, however the pieces are cut.',hint:'0.5 is exactly half of one whole.'},
  {k:'type',say:'3/8 will not fit in hundredths. Divide: 3 ÷ 8 = ?',pic:[...strip('a',8,30,144,24,8,3),frac('f',80,66,3,8,12)],answer:'0.375',wrong:{'3.8':'That copies the digits. 3/8 is less than one whole.','0.38':'Nearly. Keep dividing until nothing is left.','0.37':'There is still a remainder. Carry on dividing.','2.666':'That is 8 ÷ 3. Which number goes into which?'},then:[...strip('a',8,30,144,24,8,3),...maths('m',80,66,'3 ÷ 8 = 0.375',13)],after:'3 ÷ 8 = 0.375. Dividing always works.',hint:'Write 3 as 3.000 and divide by 8.'},
  {k:'type',story:'At the hawker centre, a curry puff costs 3/4 of a dollar.',say:'Key in the price in dollars, as a decimal.',pic:[...strip('a',14,28,132,24,4,3),brace('b',14,146,44,'1 dollar'),...maths('m',80,74,'3/4 of $1 = $?',11)],answer:'0.75',wrong:{'3.4':'That is more than $3. The puff costs less than $1.','0.34':'Cut 100 cents into 4 equal parts, then take 3 of them.','0.25':'That is one quarter. The price is three quarters.'},after:'3/4 of a dollar is 75 cents: $0.75.',hint:'One dollar is 100 cents.'},
 ],
 film:{scenes:[
  {say:'A calculator has no fraction bar. So how does it show four fifths?',pic:[...strip('a',8,45,126,26,5,4),frac('fa',149,45,4,5,10)]},
  {say:'It counts in tenths. Cut the same bar into ten equal parts.',pic:match(4,5,0,false),then:match(4,5,8)},
  {say:'Eight tenths are exactly as long. We write zero point eight.',pic:match(4,5,8),then:read(4,5,8,'0.8')},
  {say:'Now one out of twenty five. This square is one whole.',pic:[...square(0),...beside('1/25')],then:[...square(4),...beside('1/25')]},
  {say:'Four small squares are one twenty fifth. So what is the decimal?',pic:[...square(4),...beside('1/25 = 4/100')],ask:{options:['Zero point zero four','Zero point four','Zero point two five'],ok:0,no:{1:'Zero point four is four tenths. That is four whole columns.',2:'That would be twenty five small squares. Count the orange ones.'}}},
  {say:'Four hundredths: zero point zero four. The zero holds the empty tenths place.',pic:[...square(4),...beside('1/25 = 4/100')],then:[...square(4),...beside('1/25 = 4/100','= 0.04')]},
  {say:'What about seven fiftieths?',pic:[...square(0),...beside('7/50 = ?')],ask:{options:['Zero point one four','Zero point seven','Zero point seven five'],ok:0,no:{1:'That copies the seven. Each fiftieth is two hundredths.',2:'Do not put the two numbers together. How many hundredths is one fiftieth?'}}},
  {say:'Each fiftieth is two hundredths, so seven are fourteen hundredths.',pic:[...square(0),...beside('7/50 = ?')],then:[...square(14),...beside('7/50 = 14/100','= 0.14')]},
  {say:'Remember: rename in tenths or hundredths, or divide top by bottom.',pic:maths('m',80,45,'4/5 = 0.8',17),then:[...maths('m',80,27,'4/5 = 8/10 = 0.8',13),...maths('n',80,66,'4 ÷ 5 = 0.8',13)]},
 ]},
};
export default lesson;
