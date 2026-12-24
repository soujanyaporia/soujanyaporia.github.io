import {box,centre,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {INK,mat,of} from './shared-numbers';

/**
 * Compare numbers to 1000. The idea: line the places up; the biggest place that differs settles it.
 * What children miss: comparing first digits from different places, so 98 “beats” 213.
 */
const HEAD:Picture=[text('hh',62,8,'hundreds',7,INK.h),text('ht',112,8,'tens',7,INK.t),text('ho',142,8,'ones',7,INK.o)];
const row=(k:'a'|'b',n:number,y:number,fill:'white'|'yellow'|'grey'):Picture=>{const m=of(n),re=(s:string)=>k+s;return [box('n'+k,17,y+19,28,17,fill,String(n),{size:12,line:true}),...mat({h:m.h?.map(re),t:m.t?.map(x=>re(x as string)),o:m.o?.map(re)},{x:32,y,w:[60,40,26],h:36,u:1.35,cols:['h','t','o'],head:false,back:false}).filter(s=>s.k!=='line')];};
/** Two numbers, place under place. `lit` shades the column that settles it. */
const duel=(a:number,b:number,lit?:0|1|2,win?:'a'|'b'):Picture=>[...(lit===undefined?[]:[box('lit',[62,112,145][lit],49,[60,40,26][lit],76,'sky',undefined,{flat:true,r:3})]),...HEAD,...row('a',a,12,win==='a'?'yellow':'white'),...row('b',b,50,win==='b'?'yellow':'white')];
const two=(a:string,b:string):Picture=>[box('a',42,45,48,30,'sky',a,{size:19}),box('b',118,45,48,30,'lime',b,{size:19})];
const lesson:FlowLesson={
 can:'say which number up to 1000 is greater, and put numbers in order',
 beats:[
  {k:'slide',say:'Slide the bottom number until it beats 299.',min:296,max:302,start:296,goal:300,pic:v=>duel(299,v,v>=300?0:v===299?undefined:2,v>299?'b':'a'),off:v=>v<299?`${v} is still less than 299. Go up.`:v===299?'They are equal. Go one more.':'That wins. Find the very first number that beats 299.',after:'300 wins. 3 hundreds beat 2 hundreds, even with 9 tens and 9 ones.',hint:'One more than 299.'},
  {k:'choose',story:'Ali says 98 is more than 213 because 9 is more than 2.',say:'Which number is really greater?',pic:two('98','213'),options:[{t:'213',ok:true},{t:'98',why:'That 9 is only 9 tens. How many hundreds does 98 have?'},{t:'They are equal',why:'Build them in your head. One has big squares.'}],then:duel(213,98,0,'a'),after:'213 has 2 hundreds. 98 has none. So 213 is greater.',hint:'Compare hundreds first.'},
  {k:'tap',say:'Which place settles it? Tap that column name.',pic:[...duel(352,328),],hit:['hh','ht','ho'],ok:['ht'],wrong:{hh:'Both have 3 hundreds. That is a tie. Look next.',ho:'8 ones beat 2 ones, but tens come before ones.'},then:duel(352,328,1,'a'),after:'Hundreds tie, so the tens decide: 5 tens beat 2 tens.',hint:'Start at hundreds. Move right only on a tie.'},
  {k:'choose',say:'Which sign goes in the box? 461 □ 468',pic:duel(461,468),options:[{t:'<',ok:true},{t:'>',why:'That says 461 is greater. Look at the ones.'},{t:'=',why:'Hundreds and tens match, but the ones do not.'}],then:duel(461,468,2,'b'),after:'461 < 468. It means 461 is less than 468.',hint:'The open side faces the bigger number.'},
  {k:'type',say:'Key in the greater number: 509 or 490?',pic:two('509','490'),answer:'509',wrong:{'490':'9 tens look big, but check the hundreds first.'},then:duel(509,490,0,'a'),after:'5 hundreds beat 4 hundreds.',hint:'Hundreds first.'},
  {k:'drag',say:'Put them in order. Smallest goes first.',pic:[box('a',35,20,32,18,'sky','402',{size:11}),box('b',80,20,32,18,'lime','240',{size:11}),box('c',125,20,32,18,'pink','420',{size:11}),box('z0',35,62,38,24,'pale','',{flat:true,line:true}),box('z1',80,62,38,24,'pale','',{flat:true,line:true}),box('z2',125,62,38,24,'pale','',{flat:true,line:true}),text('s',35,85,'smallest',8),text('g',125,85,'greatest',8)],move:['a','b','c'],into:{z0:['b'],z1:['a'],z2:['c']},wrong:'Look at hundreds first. For a tie, look at tens.',after:'240, 402, 420. 402 and 420 tie on hundreds, so tens decide.',hint:'Which has only 2 hundreds?'},
  {k:'many',say:'Tap every number greater than 600.',cards:['598','601','99','610','600'],ok:[1,3],wrong:{0:'598 has only 5 hundreds.',2:'99 has no hundreds at all.',4:'600 is equal to 600, not greater.'},after:'Greater than 600 means past 600.',hint:'Check the hundreds digit, then the rest.'},
  {k:'choose',say:'Which is the smallest?',pic:[box('a',30,45,38,24,'sky','707',{size:14}),box('b',80,45,38,24,'lime','770',{size:14}),box('c',130,45,38,24,'pink','77',{size:14})],options:[{t:'77',ok:true},{t:'707',why:'707 has 7 hundreds. One of these has none.'},{t:'770',why:'770 is the biggest of the three.'}],after:'77 has no hundreds, so it is smallest.',hint:'Which one has no hundreds?'},
  {k:'type',story:'Jun has 356 stamps. Mei has one more ten than Jun.',say:'How many stamps does Mei have?',pic:centre([...HEAD,...row('a',356,12,'white')]),answer:'366',wrong:{'357':'That is one more one. Mei has one more ten.','456':'That is one more hundred.','346':'That is one ten fewer.'},then:duel(356,366,1,'b'),after:'366. The hundreds tie, and 6 tens beat 5 tens.',hint:'Add 1 to the tens digit.'},
  {k:'choose',story:'Block 245 and Block 254 are void deck neighbours.',say:'Which block number is greater?',pic:two('245','254'),options:[{t:'254',ok:true},{t:'245',why:'Hundreds tie. Which has more tens?'}],then:duel(245,254,1,'b'),after:'Same hundreds, so 5 tens beat 4 tens.',hint:'Compare the tens.'},
 ],
 film:{scenes:[
  {say:'Ravi has ninety-eight marbles. Siti has two hundred and thirteen.',pic:two('98','213')},
  {say:'Ravi says, “I win! My first digit is nine.” Is he right?',pic:two('98','213'),ask:{options:['No, Siti has more','Yes, nine is biggest'],ok:0,no:{1:'That nine stands for nine tens. What does Siti’s two stand for?'}}},
  {say:'Line up the places. Siti has two hundreds. Ravi has none.',pic:duel(213,98),then:duel(213,98,0,'a')},
  {say:'The biggest place decides first.',pic:duel(213,98,0,'a')},
  {say:'Now three hundred and fifty-two, and three hundred and twenty-eight. Hundreds are a tie.',pic:duel(352,328),then:duel(352,328,0)},
  {say:'When the hundreds tie, where do we look next?',pic:duel(352,328,0),ask:{options:['At the tens','At the ones'],ok:0,no:{1:'Ones are the smallest. Which place is bigger than ones?'}}},
  {say:'At the tens. Five tens beat two tens, so three hundred and fifty-two wins.',pic:duel(352,328,0),then:duel(352,328,1,'a')},
  {say:'If the tens tie as well, the ones decide.',pic:duel(461,468,1),then:duel(461,468,2,'b')},
  {say:'Remember: hundreds first, then tens, then ones.',pic:duel(352,328,0),then:duel(352,328,1,'a')},
 ]},
};
export default lesson;
