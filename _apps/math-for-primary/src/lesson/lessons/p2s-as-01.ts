import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {adding,board,of,opened,sum,taking,type Mat} from './shared-numbers';

/**
 * Add and take away to 1000. The idea: a place holds at most 9, so ten ones join into a ten, and a ten opens into ten ones.
 * What children miss: losing the swap, so 436 + 148 becomes 574, or taking the small digit from the big one.
 */
const A=adding(436,148),B=taking(352,128),C=adding(127,5);
/** 127 and v more ones, swapping as soon as there are ten. */
const more=(v:number):Picture=>{const n=127+v;return board(v<3?{h:['h0'],t:['t0','t1'],o:[...opened('z').slice(0,7),...opened('y').slice(0,v)]}:{h:['h0'],t:['t0','t1',[...opened('z').slice(0,7),...opened('y').slice(0,3)]],o:opened('y').slice(3,v)},String(n));};
/** 243 with v ones taken away, opening a ten when the ones run out. */
const less=(v:number):Picture=>{const n=243-v,m:Mat=v<=3?{h:['h0','h1'],t:['t0','t1','t2','t3'],o:opened('z').slice(0,3-v)}:{h:['h0','h1'],t:['t0','t1','t2'],o:[...opened('z').slice(0,3),...opened('t3')].slice(0,13-v)};return board(m,String(n));};
const lesson:FlowLesson={
 can:'add and take away numbers up to 1000, swapping ten ones or one ten',
 beats:[
  {k:'slide',say:'Add 5 ones to 127, one at a time.',min:0,max:5,start:0,goal:5,pic:more,off:v=>`You added ${v}. Keep going to 5.`,after:'Ten ones joined into a new ten. 127 + 5 = 132.',hint:'Slide all the way.'},
  {k:'slide',say:'Now take 8 away from 243.',min:0,max:8,start:0,goal:8,pic:less,off:v=>`You took ${v}. Take 8.`,after:'Not enough ones, so one ten opened into ten ones. 235.',hint:'Slide to 8.'},
  {k:'choose',say:'436 + 148. There are 14 ones. What now?',pic:sum(436,148,'+',A[0]),options:[{t:'Swap 10 ones for a ten',ok:true},{t:'Write 14 under ones',why:'One box holds one digit. What can 10 ones become?'},{t:'Take away 10 ones',why:'Then the total would be too small. Where can they go?'}],then:sum(436,148,'+',A[1]),after:'10 ones become 1 ten. Write 4, and put the new ten on top.',hint:'10 ones make 1 ten.'},
  {k:'choose',story:'Nur adds 436 and 148. She writes 574.',say:'What did she forget?',pic:sum(436,148,'+',A[1]),options:[{t:'The new ten',ok:true},{t:'The hundreds',why:'4 and 1 make 5 hundreds. Her hundreds are right.'},{t:'To take away',why:'The sum says add. Look at the little red 1.'}],then:sum(436,148,'+',A[3]),after:'3 tens, 4 tens and the new ten make 8 tens: 584.',hint:'Look at the little 1 above the tens.'},
  {k:'type',say:'265 + 172. What is the total?',pic:sum(265,172,'+',adding(265,172)[0]),answer:'437',wrong:{'337':'13 tens is 1 hundred and 3 tens. Keep that hundred.','31337':'Each column holds one digit. Swap 10 tens.','443':'Line up ones with ones. Check the ones.'},then:sum(265,172,'+',adding(265,172)[3]),after:'10 tens joined into a hundred: 437.',hint:'6 tens and 7 tens make 13 tens.'},
  {k:'choose',say:'352 − 128. Only 2 ones. What do you do?',pic:sum(352,128,'−',B[0]),options:[{t:'Open a ten',ok:true},{t:'Do 8 take 2',why:'We must take 8 from the top number, not from 128.'},{t:'Write 0',why:'There are more ones hiding in the tens.'}],then:sum(352,128,'−',B[1]),after:'One ten opens into ten ones. Now there are 12 ones.',hint:'Where can more ones come from?'},
  {k:'type',say:'Now finish it. 352 − 128 = ?',pic:sum(352,128,'−',B[1]),answer:'224',wrong:{'234':'One ten was opened. How many tens are left?','226':'That is 8 take 2. Take 8 from 12.'},then:sum(352,128,'−',B[4]),after:'12 take 8 is 4. 4 tens take 2 is 2. 3 take 1 is 2.',hint:'Start at the ones: 12 take 8.'},
  {k:'tap',say:'253 + 182. Tap the top digit where a swap happens.',pic:sum(253,182,'+',adding(253,182)[0]),hit:['ca2','ca1','ca0'],ok:['ca1'],wrong:{ca0:'3 and 2 make 5 ones. No swap there.',ca2:'2 and 1 make 3. But is something coming from the tens?'},then:sum(253,182,'+',adding(253,182)[3]),after:'5 tens and 8 tens make 13 tens. That is a hundred and 3 tens.',hint:'Which column makes ten or more?'},
  {k:'many',say:'Tap every sum that needs a swap.',cards:['34 + 25','46 + 38','127 + 5','253 − 41','60 − 7'],ok:[1,2,4],wrong:{0:'4 and 5 make 9 ones. No swap.',3:'3 ones take 1 is easy. 5 tens take 4 too.'},after:'Ten or more in a place, or not enough to take: swap.',hint:'Look at the ones in each sum.'},
  {k:'type',story:'A stall has 500 satay sticks. It sells 236.',say:'How many sticks are left?',pic:[...board(of(500),'500')],answer:'264',wrong:{'336':'You did 6 take 0. Take 236 from 500, opening blocks.','736':'Sold means they are gone. Take away.','274':'A ten was opened for the ones. Count the tens again.'},then:sum(500,236,'−',taking(500,236).at(-1)!),after:'264 sticks are left.',hint:'Open a hundred, then a ten.'},
  {k:'type',say:'Check it. What is 264 + 236?',pic:sum(264,236,'+',adding(264,236)[0]),answer:'500',wrong:{'490':'The ones make a new ten. Add it.','400':'The tens make a new hundred. Add it.'},then:sum(264,236,'+',adding(264,236)[3]),after:'Back to 500. Adding checks a take away.',hint:'4 and 6 make 10 ones.'},
 ],
 film:{scenes:[
  {say:'Aisha has one hundred and twenty-seven shells. She finds five more.',pic:sum(127,5,'+',C[0])},
  {say:'Count the ones. Seven and five make twelve. Can the ones box hold twelve?',pic:sum(127,5,'+',C[0]),ask:{options:['No, one digit only','Yes, write twelve'],ok:0,no:{1:'If we write twelve there, it reads like one more ten and more. Let’s swap properly.'}}},
  {say:'Ten of the ones join into one new ten. Two ones stay.',pic:sum(127,5,'+',C[0]),then:sum(127,5,'+',C[1])},
  {say:'Now the tens, and then the hundreds. One hundred and thirty-two.',pic:sum(127,5,'+',C[1]),then:sum(127,5,'+',C[3])},
  {say:'Taking away can need the opposite. Three hundred and fifty-two, take one hundred and twenty-eight.',pic:sum(352,128,'−',B[0])},
  {say:'We have two ones but must take eight. What can we do?',pic:sum(352,128,'−',B[0]),ask:{options:['Open a ten into ones','Turn it round to eight take two'],ok:0,no:{1:'Then we take from the number we are removing. The shells are on top.'}}},
  {say:'One ten opens. Now there are twelve ones, and four tens.',pic:sum(352,128,'−',B[0]),then:sum(352,128,'−',B[1])},
  {say:'Take eight ones, two tens and one hundred. Two hundred and twenty-four.',pic:sum(352,128,'−',B[1]),then:sum(352,128,'−',B[4])},
  {say:'Remember: ten ones make a ten, and a ten can open again.',pic:board({o:opened('k')}),then:board({t:['k']},undefined,[text('w',80,50,'10 ones = 1 ten',9)])},
 ]},
};
export default lesson;
