import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {INK,board,of} from './shared-numbers';

/**
 * Quick sums in your head. The idea: adding ones, tens or hundreds changes only that place (when it does not spill over).
 * What children miss: changing the wrong place, so 452 + 30 becomes 752.
 */
const X=[33,90,137];
/** The number as three digit cards under its blocks; `hot` is the place being changed. */
const num=(n:number,hot=-1,note=''):Picture=>{const d=String(n);return [...board(of(n),'').filter(s=>s.id!=='n'),...[...d].map((c,i)=>box('d'+i,X[i],81,22,15,i===hot?INK[(['h','t','o'] as const)[i]]:'white',c,{size:12,line:true})),...(note?[text('note',62,84,note,9,'orange')]:[])];};
const lesson:FlowLesson={
 can:'add or take away ones, tens or hundreds from a number in your head',
 beats:[
  {k:'slide',say:'Slide to add 200. Which pile changes?',min:0,max:200,step:100,start:0,goal:200,pic:v=>num(435+v,v?0:-1,v?`+${v}`:''),off:v=>v?'One more hundred to go.':'Slide to add.',after:'435 + 200 = 635. Only the hundreds changed.',hint:'Slide all the way.'},
  {k:'slide',say:'Now slide to take away 40.',min:0,max:40,step:10,start:0,goal:40,pic:v=>num(758-v,v?1:-1,v?`−${v}`:''),off:v=>`You took ${v}. Take 40.`,after:'758 − 40 = 718. Only the tens changed.',hint:'Slide all the way.'},
  {k:'tap',say:'523 + 30. Tap the digit that changes.',pic:num(523),hit:['d0','d1','d2'],ok:['d1'],wrong:{d0:'30 is 3 tens, not 3 hundreds.',d2:'30 has no ones. Which place is the 3?'},then:num(553,1,'+30'),after:'Only the tens change: 2 tens become 5 tens.',hint:'30 is how many tens?'},
  {k:'choose',story:'Tom works out 452 + 30 and says 752.',say:'What did he do?',pic:num(452),options:[{t:'Added to the wrong place',ok:true},{t:'Took away',why:'752 is bigger than 452.'},{t:'Forgot the ones',why:'His ones are still 2. Look at his hundreds.'}],then:num(482,1,'+30'),after:'30 is 3 tens. So 452 + 30 = 482.',hint:'Which of his digits changed?'},
  {k:'type',say:'525 − 2 = ?',pic:num(525),answer:'523',wrong:{'505':'That takes away 2 tens.','325':'That takes away 2 hundreds.'},then:num(523,2,'−2'),after:'Only the ones change.',hint:'Which place has ones?'},
  {k:'type',say:'642 − 10 = ?',pic:num(642),answer:'632',wrong:{'641':'That takes only 1 one.','542':'That takes a hundred.'},then:num(632,1,'−10'),after:'One ten fewer: 632.',hint:'Take away one long stick.'},
  {k:'type',say:'234 + 500 = ?',pic:num(234),answer:'734',wrong:{'284':'500 is 5 hundreds, not 5 tens.','239':'500 is 5 hundreds, not 5 ones.'},then:num(734,0,'+500'),after:'2 hundreds and 5 hundreds make 7.',hint:'Add to the hundreds.'},
  {k:'choose',say:'Which makes the tens digit change by 4?',pic:num(351),options:[{t:'+40',ok:true},{t:'+4',why:'+4 changes the ones.'},{t:'+400',why:'+400 changes the hundreds.'}],then:num(391,1,'+40'),after:'40 is 4 tens.',hint:'4 tens is which number?'},
  {k:'many',say:'Tap every sum that makes 467.',cards:['460 + 7','417 + 50','267 + 200','367 + 10','497 − 30'],ok:[0,1,2,4],wrong:{3:'367 + 10 is 377. The hundreds stay 3.'},after:'Change just the place you need.',hint:'Work out which digit moves.'},
  {k:'type',story:'A library has 318 books on a shelf. 200 more arrive.',say:'How many books now?',pic:num(318),answer:'518',wrong:{'338':'200 is 2 hundreds, not 2 tens.','320':'200 is 2 hundreds, not 2 ones.','118':'More books arrive, so add.'},then:num(518,0,'+200'),after:'518 books.',hint:'Which place grows?'},
 ],
 film:{scenes:[
  {say:'Jun has four hundred and fifty-two beads. He gets thirty more.',pic:num(452)},
  {say:'Thirty is three tens. So which pile grows?',pic:num(452),ask:{options:['The tens','The hundreds','The ones'],ok:0,no:{1:'Thirty is much less than three hundred.',2:'Thirty is more than just three ones.'}}},
  {say:'Three more long sticks join the tens. Four hundred and eighty-two.',pic:num(452),then:num(482,1,'+30')},
  {say:'The hundreds and the ones did not move at all.',pic:num(482,1),then:num(482)},
  {say:'Now take away two hundred. Only the hundreds change.',pic:num(482),then:num(282,0,'−200')},
  {say:'What is two hundred and eighty-two take away one?',pic:num(282),ask:{options:['281','272','182'],ok:0,no:{1:'That takes away a ten.',2:'That takes away a hundred.'}}},
  {say:'Two hundred and eighty-one. Only one tiny cube left the ones.',pic:num(282),then:num(281,2,'−1')},
  {say:'Remember: find the place, and change only that one.',pic:num(281),then:num(381,0,'+100')},
 ]},
};
export default lesson;
