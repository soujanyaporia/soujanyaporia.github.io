import {box,dot,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {on,ruler} from './shared-decimals';

/**
 * How exact should it be? The idea: work out one place more than asked, then look at that digit once.
 * What children get wrong: stopping too soon (26 ÷ 7 = 3.7|1 written without looking), or rounding twice: 4.349 to 4.35 to 4.4.
 */
/** A long decimal in boxes. The first `keep` characters are kept; `look` is the digit that decides. */
const long=(t:string,keep=-1,look=false,ans=''):Picture=>[...[...t].map((d,i)=>{const x=80+(i-(t.length-1)/2)*20;return d==='.'?box('g'+i,x,48,7,30,'none','.',{size:26,flat:true}):box('g'+i,x,41,18,32,keep>=0&&i<keep?'sky':look&&i===keep?'yellow':'white',d,{size:20,line:true});}),...(ans?[text('ans',80,80,ans,13,'blue')]:[])];
const near=(v:number,lo:number,hi:number,places:number,label:string,half=true):Picture=>[...ruler('r',lo,hi,places,{y:52,show:'ends'}),...(half?[box('h',80,50,.8,20,'grey',undefined,{flat:true,r:0})]:[]),dot('d',on(v,lo,hi),52,4.6,'orange'),text('v',Math.min(134,Math.max(26,on(v,lo,hi))),22,label,13,'orange')];
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const tag=(id:string,x:number,t:string):Picture[number]=>box(id,x,45,44,30,'white',t,{size:11,line:true});
const lesson:FlowLesson={
 can:'give an answer to exactly the number of places a question asks',
 beats:[
  {k:'slide',say:'26 ÷ 7 = 3.714… Drag the dot there.',min:370,max:380,start:378,goal:371,pic:v=>near(v/100,3.7,3.8,1,(v/100).toFixed(2)),off:v=>`That is ${(v/100).toFixed(2)}. Find 3.71.`,then:near(3.714,3.7,3.8,1,'3.714…'),after:'It is nearer 3.7 than 3.8: to 1 decimal place, 3.7.',hint:'One small step past 3.70.'},
  {k:'tap',say:'Round 25 ÷ 6 to 2 places. Tap the deciding digit.',pic:long('4.1666'),hit:['g0','g2','g3','g4'],ok:['g4'],wrong:{g0:'That is the ones place.',g2:'That is the first place. Keep going right.',g3:'That is the last place we keep. Look just after it.'},then:long('4.1666',4,true),after:'The third place, 6, decides.',hint:'One place further than you need.'},
  {k:'type',say:'So what is 25 ÷ 6 to 2 decimal places?',pic:long('4.1666',4,true),answer:'4.17',wrong:{'4.16':'The next digit is 6, so round up.','4.2':'That is only 1 decimal place.','4.167':'Now round to 2 places.'},then:long('4.1666',4,true,'4.17'),after:'6 is 5 or more, so 4.16 becomes 4.17.',hint:'Is the yellow digit 5 or more?'},
  {k:'type',say:'15 ÷ 4 to 1 decimal place?',pic:q('15 ÷ 4'),answer:'3.8',wrong:{'3.7':'15 ÷ 4 = 3.75. A 5 rounds up.','3.75':'Round it to 1 decimal place.'},then:near(3.75,3.7,3.8,1,'3.75'),after:'3.75 is exactly halfway, so it goes up: 3.8.',hint:'Work out 2 places first.'},
  {k:'choose',story:'Ravi rounds 4.349 to 1 decimal place. He makes 4.35 first, then 4.4.',say:'What went wrong?',pic:long('4.349'),options:[{t:'He rounded twice',ok:true},{t:'He should write 5',why:'We keep 1 decimal place.'},{t:'Nothing, 4.4 is right',why:'Where is 4.349 compared with halfway, 4.35?'}],then:near(4.349,4.3,4.4,1,'4.349'),after:'4.349 is just below halfway, so it is 4.3.',hint:'Only one digit decides.'},
  {k:'type',say:'12 ÷ 9 to 2 decimal places?',pic:q('12 ÷ 9'),answer:'1.33',wrong:{'1.34':'The third place is 3, so do not go up.','1.3':'That is 1 decimal place.','1.333':'Round to 2 places.'},then:long('1.333',4,true,'1.33'),after:'The next digit is 3, so it stays 1.33.',hint:'12 ÷ 9 = 1.333…'},
  {k:'type',say:'30 ÷ 4 to the nearest whole number?',pic:q('30 ÷ 4'),answer:'8',wrong:{'7':'30 ÷ 4 = 7.5. Halfway goes up.','7.5':'We want a whole number.'},then:near(7.5,7,8,0,'7.5'),after:'7.5 goes up to 8.',hint:'Work out 1 decimal place.'},
  {k:'many',say:'Tap every number that is 6.3 to 1 decimal place.',cards:['6.25','6.349','6.35','6.249','6.31'],ok:[0,1,4],wrong:{2:'6.35 is halfway, so it goes to 6.4.',3:'6.249 is below 6.25, so it is 6.2.'},after:'From 6.25 to just under 6.35.',hint:'Look only at the second place.'},
  {k:'tap',say:'$10 is shared by 3. Tap the amount each can be paid.',pic:[tag('a',32,'$3.333'),tag('b',80,'$3.33'),tag('c',128,'$3')],hit:['a','b','c'],ok:['b'],wrong:{a:'Money is written only to the cent. How many places is that?',c:'That leaves too much behind. Money goes to the cent.'},after:'Money is given to 2 decimal places: $3.33.',hint:'Dollars and cents.'},
  {k:'type',story:'A 10 m rope is cut into 7 equal pieces.',say:'How long is each, to 2 decimal places?',pic:[...Array.from({length:7},(_,i)=>box('r'+i,23+i*19,45,19,12,i%2?'orange':'yellow',undefined,{flat:true,line:true})),text('a',80,24,'10 m',14)],answer:'1.43',unit:'m',wrong:{'1.42':'10 ÷ 7 = 1.428… The 8 rounds up.','1.428':'Now round to 2 places.','0.7':'That is 7 ÷ 10. We need 10 ÷ 7.'},then:long('1.428',4,true,'1.43 m'),after:'1.428… rounds to 1.43 m.',hint:'Divide to 3 places.'},
 ],
 film:{scenes:[
  {say:'Jun shares twenty-six by seven on a calculator. The digits fill the whole screen.',pic:[pic('b','boy',24,50,30),text('n',96,52,'3.7142857…',18)]},
  {say:'The question asks for one decimal place. How much of this do we need?',pic:long('3.714'),then:long('3.714',3)},
  {say:'We keep one place. Which digit tells us whether to go up?',pic:long('3.714',3),ask:{options:['The 1, just after','The 4, at the end','The 3, at the front'],ok:0,no:{1:'That one is too far away to matter.',2:'That is the ones digit. We keep it as it is.'}}},
  {say:'The very next digit. It is a one, so we stay at three point seven.',pic:long('3.714',3,true),then:long('3.714',3,true,'3.7')},
  {say:'So always work out one more place than you need.',pic:near(3.714,3.7,3.8,1,'3.714'),then:near(3.7,3.7,3.8,1,'3.7')},
  {say:'Here is a trap: four point three four nine, to one decimal place.',pic:long('4.349',3),ask:{options:['4.3','4.4'],ok:0,no:{1:'Only look at the digit right after the three. What is it?'}}},
  {say:'Four point three. The next digit is four. The nine never gets a turn.',pic:long('4.349',3),then:long('4.349',3,true,'4.3')},
  {say:'It is below halfway on the line, so it cannot go up.',pic:near(4.349,4.3,4.4,1,'4.349'),then:near(4.3,4.3,4.4,1,'4.3')},
  {say:'Remember: one extra place, then round once.',pic:q('one more place'),then:q('one more place','then round once')},
 ]},
};
export default lesson;
