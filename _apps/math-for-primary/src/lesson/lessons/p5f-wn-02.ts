import {box,dot,numberLine,text,axis} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,seq,two} from './shared-bignumbers';

/**
 * Compare and continue to 100 000. The idea: go column by column from the greatest place; a pattern changes one place by the same jump.
 * What children get wrong: judging by the first digit (8,999 beats 12,000), and trusting only one gap.
 */
const line=(a:number,b:number,min:number,max:number,na:string,nb:string):Picture=>{const at=axis(16,144,min,max);return [...numberLine('n',16,144,50,min,max,(max-min)/10,{every:5,show:v=>v.toLocaleString('en-SG')}),dot('a',at(a),50,4,'blue'),text('at',at(a),36,na,9,'blue'),dot('b',at(b),50,4,'orange'),text('bt',at(b),22,nb,9,'orange')];};
const order=(list:string[],put=false):Picture=>[...[0,1,2].map(i=>box(`z${i}`,32+48*i,put?42:62,42,22,'pale','',{flat:true,line:true})),...list.map((t,i)=>box(`c${i}`,32+48*i,put?42:24,38,18,'white',t,{size:10,line:true})),text('s',32,put?66:84,'smallest',8,'grey'),text('b',128,put?66:84,'biggest',8,'grey')];
const hops=(t:number[],g:string,hot:number[]=[])=>seq(t,t.slice(1).map(()=>g),{hot});
const lesson:FlowLesson={
 can:'put numbers up to 100,000 in order and carry on a pattern',
 beats:[
  {k:'slide',say:'Slide the orange dot until it passes the blue one.',min:8000,max:14000,step:1000,start:8000,goal:13000,pic:v=>line(12000,v,8000,14000,'12,000',v.toLocaleString('en-SG')),off:v=>v<=12000?`${v.toLocaleString('en-SG')} is not past 12,000 yet.`:'Go back a little, to 13,000.',after:'Numbers further right are bigger. 13,000 is past 12,000.',hint:'Slide right until just past 12,000.'},
  {k:'choose',story:'Wei Ling says 8,999 is bigger than 12,000, because 8 and 9 are bigger digits.',say:'What did she miss?',pic:two(8999,12000),options:[{t:'12,000 has a ten thousand. 8,999 has none.',ok:true},{t:'She should compare the ones first',why:'Ones are the smallest. They cannot decide.'},{t:'She is right',why:'Look at the first column. What is in it for each number?'}],then:two(8999,12000,[4]),after:'Compare the greatest place first. 1 ten thousand wins.',hint:'Look at the first column.'},
  {k:'tap',say:'38,751 and 48,631. Tap the column that decides.',pic:two(38751,48631),hit:['a4','a3','a2','a1','a0'],ok:['a4'],wrong:'An earlier column already decides it. Start on the left.',then:two(38751,48631,[4]),after:'3 ten thousands against 4. So 48,631 is bigger.',hint:'Start at the biggest place.'},
  {k:'choose',say:'Which sign? 45,799 ☐ 45,812.',pic:two(45799,45812),options:[{t:'<',ok:true},{t:'>',why:'Look at the hundreds: 7 against 8.'},{t:'=',why:'The hundreds differ.'}],then:two(45799,45812,[2]),after:'Ten thousands and thousands match. 7 hundreds is less than 8.',hint:'Find the first column that differs.'},
  {k:'drag',say:'Put them in order, smallest first.',pic:order(['39,220','11,325','12,326']),move:['c0','c1','c2'],into:{z0:['c1'],z1:['c2'],z2:['c0']},wrong:'Compare ten thousands first, then thousands.',then:order(['11,325','12,326','39,220'],true),after:'11,325 then 12,326 then 39,220.',hint:'Which has the fewest thousands?'},
  {k:'type',say:'What comes next?',pic:seq([11818,12818,13818,'?']),answer:'14818',wrong:{'13918':'The jump is 1,000, not 100.','23818':'That adds 10,000.','13819':'Add 1,000.'},then:hops([11818,12818,13818,14818],'+1,000',[3]),after:'The thousands go up by 1 each time.',hint:'Which column changes?'},
  {k:'choose',say:'What is the jump here?',pic:seq([31500,33000,34500]),options:[{t:'add 1,500',ok:true},{t:'add 1,000',why:'31,500 and 1,000 is 32,500, not 33,000.'},{t:'add 500',why:'500 more than 31,500 is 32,000.'}],then:hops([31500,33000,34500],'+1,500'),after:'Check both gaps: each is 1,500.',hint:'33,000 − 31,500.'},
  {k:'type',say:'Now type the next number.',pic:hops([31500,33000,34500],'+1,500'),answer:'36000',wrong:{'35500':'That adds 1,000.','35000':'That adds 500.'},then:hops([31500,33000,34500,36000],'+1,500',[3]),after:'36,000.',hint:'34,500 and 1,500.'},
  {k:'type',say:'This one goes down. What comes next?',pic:seq([60400,60300,60200,'?']),answer:'60100',wrong:{'60300':'The numbers get smaller.','60000':'The jump is 100.','61200':'Take away, do not add.'},then:hops([60400,60300,60200,60100],'−100',[3]),after:'60,100. Each step takes 100 away.',hint:'What do you take away each time?'},
  {k:'many',say:'Tap every number between 39,900 and 40,100.',cards:['39,099','39,990','40,010','40,900','39,899'],ok:[1,2],wrong:{0:'39,099 is below 39,900.',3:'40,900 is above 40,100.',4:'39,899 is 1 below 39,900.'},after:'39,990 and 40,010 sit inside.',hint:'Compare thousands, then hundreds.'},
  {k:'type',story:'A stadium had 27,400 fans, then 27,900, then 28,400. The jumps stay equal.',say:'How many next time?',pic:seq([27400,27900,28400,'?']),answer:'28900',wrong:{'29400':'The jump is 500, not 1,000.','28500':'That adds 100.'},then:hops([27400,27900,28400,28900],'+500',[3]),after:'28,900 fans.',hint:'Each time it grows by 500.'},
 ],
 film:{scenes:[
  {say:'Two friends race up a score board. Who has more points?',pic:[...cards('c',['9,870','12,040'],45,{w:54,h:24,size:14})]},
  {say:'Line the numbers up, place under place.',pic:two(9870,12040)},
  {say:'Nine is a bigger digit than one. Does that mean nine thousand wins?',pic:two(9870,12040),ask:{options:['No','Yes'],ok:0,no:{1:'The nine sits in the thousands column. What sits to the left of it?'}}},
  {say:'No. Only one of them has a ten thousand.',pic:two(9870,12040),then:two(9870,12040,[4])},
  {say:'On a number line the bigger number is further right.',pic:line(9870,12040,8000,14000,'9,870','12,040')},
  {say:'Now a pattern: thirty one thousand five hundred, thirty three thousand, thirty four thousand five hundred.',pic:seq([31500,33000,34500]),then:hops([31500,33000,34500],'+1,500')},
  {say:'What comes next?',pic:hops([31500,33000,34500],'+1,500'),ask:{options:['Thirty six thousand','Thirty five thousand five hundred'],ok:0,no:{1:'That is only a jump of one thousand.'}}},
  {say:'Thirty six thousand. The same jump every time.',pic:seq([31500,33000,34500,'?']),then:hops([31500,33000,34500,36000],'+1,500',[3])},
  {say:'Remember: compare from the left, and check every jump.',pic:two(45799,45812),then:two(45799,45812,[2])},
 ]},
};
export default lesson;
