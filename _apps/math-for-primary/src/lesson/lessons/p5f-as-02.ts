import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {chartOf,THREE,work} from './shared-bignumbers';

/**
 * Quick sums in your head. The idea: adding tens moves only the tens digit (unless ten of them roll over).
 * What children get wrong: changing the wrong column, so 527 + 40 becomes 531.
 */
const num=(v:number,hot:number[]=[],note=''):Picture=>[...chartOf(v,THREE,hot,40),...(note?[text('note',80,78,note,11,'blue')]:[])];
const lesson:FlowLesson={
 can:'add and take away ones, tens and hundreds in your head',
 beats:[
  {k:'slide',say:'Slide to add tens to 352. Watch one digit.',min:352,max:382,step:10,start:352,goal:372,pic:v=>num(v,v>352?[1]:[],v>352?`352 + ${v-352}`:'352'),off:v=>`That added ${v-352}. We want 20 more.`,after:'Only the tens digit changed: 5 became 7.',hint:'Add 2 tens.'},
  {k:'slide',say:'Now add 300 to 352.',min:352,max:852,step:100,start:352,goal:652,pic:v=>num(v,v>352?[2]:[],v>352?`352 + ${v-352}`:'352'),off:v=>`That added ${v-352}. We want 300.`,after:'Only the hundreds digit changed: 3 became 6.',hint:'3 jumps of 100.'},
  {k:'choose',story:'Ryan works out 527 + 40 in his head and says 531.',say:'What went wrong?',pic:num(527),options:[{t:'He added 4 ones, not 4 tens',ok:true},{t:'He changed the hundreds',why:'The hundreds are still 5.'},{t:'Nothing is wrong',why:'40 is much more than 4. Which digit should move?'}],then:num(567,[1],'527 + 40 = 567'),after:'40 is 4 tens, so the tens digit goes from 2 to 6.',hint:'What is 40 made of?'},
  {k:'tap',say:'224 + 20. Tap the column that changes.',pic:num(224),hit:['d2','d1','d0'],ok:['d1'],wrong:{d2:'20 has no hundreds.',d0:'20 has no ones.'},then:num(244,[1],'224 + 20 = 244'),after:'Just the tens: 224 + 20 = 244.',hint:'20 is how many tens?'},
  {k:'type',say:'What is 232 + 200?',pic:num(232),answer:'432',wrong:{'252':'200 is 2 hundreds, not 2 tens.','234':'200 is hundreds, not ones.'},then:num(432,[2],'232 + 200 = 432'),after:'Only the hundreds changed.',hint:'Add 2 to the hundreds.'},
  {k:'type',say:'What is 225 − 1?',pic:num(225),answer:'224',wrong:{'215':'1 is one, not one ten.','226':'This is take away.'},then:num(224,[0],'225 − 1 = 224'),after:'Only the ones changed.',hint:'Take 1 from the ones.'},
  {k:'choose',say:'Which sum changes only the hundreds digit?',pic:num(618),options:[{t:'618 − 300',ok:true},{t:'618 − 30',why:'30 is tens.'},{t:'618 − 3',why:'3 is ones.'}],then:num(318,[2],'618 − 300 = 318'),after:'300 is 3 hundreds, so only that column moves.',hint:'Think hundreds.'},
  {k:'choose',say:'270 + 50. Which columns change?',pic:num(270),options:[{t:'Tens and hundreds',ok:true},{t:'Tens only',why:'7 tens and 5 tens is 12 tens. Can 12 sit in one box?'},{t:'Ones only',why:'50 has no ones.'}],then:num(320,[2,1],'270 + 50 = 320'),after:'12 tens are 1 hundred and 2 tens.',hint:'What is 7 + 5 tens?'},
  {k:'type',say:'What is 463 − 80?',pic:num(463),answer:'383',wrong:{'423':'That takes only 40.','455':'80 is tens, not ones.','463':'Something must change.'},then:num(383,[2,1],'463 − 80 = 383'),after:'Take 100, give back 20: 383.',hint:'Break a hundred into tens.'},
  {k:'type',say:'What is 231 + 10?',pic:num(231),answer:'241',wrong:{'232':'10 is one ten.','331':'That adds 100.'},then:num(241,[1],'231 + 10 = 241'),after:'241.',hint:'One more ten.'},
  {k:'many',say:'Tap every sum where only the tens digit changes.',cards:['413 + 50','413 + 90','768 − 40','768 − 4','229 + 10'],ok:[0,2,4],wrong:{1:'1 ten and 9 tens make 10 tens, so the hundreds change too.',3:'4 changes the ones.'},after:'No carrying, so only the tens move.',hint:'Do the tens stay under 10?'},
  {k:'type',story:'Nurul has $345 saved. She spends $100 on a bicycle repair.',say:'How much is left?',pic:num(345),answer:'245',unit:'$',wrong:{'335':'$100 is one hundred, not one ten.','445':'She spends it.'},then:num(245,[2],'345 − 100 = 245'),after:'Only the hundreds changed: $245.',hint:'Take 1 from the hundreds.'},
 ],
 film:{scenes:[
  {say:'Jun has three hundred and fifty two marbles. He gets thirty more.',pic:num(352)},
  {say:'Thirty is three tens. Which digit will change?',pic:num(352),ask:{options:['The tens','The ones','The hundreds'],ok:0,no:{1:'Thirty has no ones in it.',2:'Thirty is less than one hundred.'}}},
  {say:'Only the tens. Five becomes eight.',pic:num(352),then:num(382,[1],'352 + 30 = 382')},
  {say:'Now he gets two hundred more. Only the hundreds move.',pic:num(382),then:num(582,[2],'382 + 200 = 582')},
  {say:'Then he loses one. Only the ones move.',pic:num(582),then:num(581,[0],'582 − 1 = 581')},
  {say:'What about adding forty to five hundred and eighty one?',pic:num(581),ask:{options:['Tens and hundreds change','Only the tens change'],ok:0,no:{1:'Eight tens and four tens make twelve tens. Too many for one column.'}}},
  {say:'Twelve tens make one hundred and two tens. So six hundred and twenty one.',pic:num(581),then:num(621,[2,1],'581 + 40 = 621')},
  {say:'Remember: change the place you add to, and watch for a roll over.',pic:num(621),then:work(['ones · tens · hundreds','change only that place'],11)},
 ]},
};
export default lesson;
