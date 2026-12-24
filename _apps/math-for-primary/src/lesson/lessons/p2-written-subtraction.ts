import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {adding,sum,taking} from './shared-numbers';

/**
 * Take away across a zero. The idea: with no tens to open, open a hundred into ten tens first, then one of those tens.
 * What children miss: swapping the digits (7 take 3 instead of 3 take 7), or changing only one column.
 */
const A=taking(403,157),F=taking(305,128),G=taking(602,348);
const run=(a:number,b:number,f:ReturnType<typeof taking>)=>(v:number):Picture=>sum(a,b,'−',f[v]);
const say=(v:number)=>['Slide to open a hundred first.','Now open a ten.','Now take the ones.','Now the tens.','Now the hundreds.'][v];
const lesson:FlowLesson={
 can:'take away across a zero by opening a hundred, then a ten',
 beats:[
  {k:'slide',say:'Slide through 403 − 157, one step at a time.',min:0,max:5,start:0,goal:5,pic:run(403,157,A),off:say,after:'A hundred opened into tens, then a ten into ones. 246.',hint:'Slide all the way.'},
  {k:'tap',say:'602 − 348. Tap the top digit you open first.',pic:sum(602,348,'−',G[0]),hit:['ca2','ca1','ca0'],ok:['ca2'],wrong:{ca1:'There are 0 tens. Nothing to open there.',ca0:'The ones need help. Look further left.'},then:sum(602,348,'−',G[1]),after:'One hundred opens into 10 tens.',hint:'The tens are empty. Look left.'},
  {k:'type',say:'After opening a hundred, how many hundreds are left?',pic:sum(602,348,'−',{...G[1],carry:['','',''],cross:[]}),answer:'5',wrong:{'6':'One of them opened. Count the green squares.','10':'That is the number of tens now.'},then:sum(602,348,'−',G[1]),after:'6 hundreds become 5 hundreds and 10 tens. Still 602.',hint:'6 take 1.'},
  {k:'type',say:'Now open one ten. How many tens stay?',pic:sum(602,348,'−',G[1]),answer:'9',wrong:{'10':'One of the 10 tens opens.','0':'There were 10 tens before this.'},then:sum(602,348,'−',G[2]),after:'9 tens stay, and there are 12 ones.',hint:'10 take 1.'},
  {k:'type',say:'Finish it. What is 602 − 348?',pic:sum(602,348,'−',G[2]),answer:'254',wrong:{'346':'You took the small digit from the big one each time.','264':'Only 9 tens are left, not 10.','354':'Only 5 hundreds are left.'},then:sum(602,348,'−',G[5]),after:'12 − 8 = 4, 9 − 4 = 5, 5 − 3 = 2.',hint:'Ones first: 12 take 8.'},
  {k:'choose',story:'Mei says 403 − 157 is 354.',say:'What did she do?',pic:sum(403,157,'−',A[0]),options:[{t:'She flipped the digits',ok:true},{t:'She added',why:'Adding would give more than 403.'},{t:'She opened twice',why:'Look at her ones: 4. She did 7 take 3.'}],then:sum(403,157,'−',A[5]),after:'She did 7 − 3. But it must be 13 − 7.',hint:'Her ones digit is 4. Which is 7 take 3?'},
  {k:'slide',say:'Your turn. Slide through 700 − 245.',min:0,max:5,start:0,goal:5,pic:run(700,245,taking(700,245)),off:say,after:'7 hundreds became 6 hundreds, 9 tens, 10 ones. 455.',hint:'Slide all the way.'},
  {k:'choose',say:'400 is opened into 3 hundreds, then what?',pic:sum(400,126,'−',taking(400,126)[0]),options:[{t:'9 tens and 10 ones',ok:true},{t:'10 tens and 10 ones',why:'One of the 10 tens opens to make the ones.'},{t:'9 tens and 9 ones',why:'A ten opens into exactly ten ones.'}],then:sum(400,126,'−',taking(400,126)[2]),after:'3 hundreds, 9 tens, 10 ones. Still 400.',hint:'A ten opens into 10 ones.'},
  {k:'type',say:'Check: 274 + 126 = ?',pic:sum(274,126,'+',adding(274,126)[0]),then:sum(274,126,'+',adding(274,126)[3]),answer:'400',wrong:{'390':'The ones make a new ten.','300':'The tens make a new hundred.'},after:'Adding brings you back to 400. So 274 is right.',hint:'Add what is left to what was taken.'},
  {k:'many',say:'Tap every sum that needs a hundred opened.',cards:['506 − 238','586 − 231','700 − 45','648 − 219'],ok:[0,2],wrong:{1:'Every top digit is big enough here.',3:'There are tens to open for the ones.'},after:'With 0 tens and not enough ones, open a hundred first.',hint:'Look for a 0 in the tens place.'},
  {k:'type',story:'There are 205 seats on a ferry. 67 are taken.',say:'How many seats are free?',pic:sum(205,67,'−',taking(205,67)[0]),answer:'138',wrong:{'262':'You flipped 7 and 5, and 6 and 0.','148':'Only 9 tens are left after opening.','272':'Taken seats come away. Take away.'},then:sum(205,67,'−',taking(205,67)[5]),after:'138 seats are still free.',hint:'Open a hundred, then a ten.'},
 ],
 film:{scenes:[
  {say:'A shop has three hundred and five balloons. It sells one hundred and twenty-eight.',pic:sum(305,128,'−',F[0])},
  {say:'Take eight ones. But there are only five.',pic:sum(305,128,'−',F[0]),then:sum(305,128,'−',{...F[0],hot:2})},
  {say:'Let’s open a ten. Look at the tens. What do you see?',pic:sum(305,128,'−',{...F[0],hot:2}),ask:{options:['No tens at all','Five tens','Three tens'],ok:0,no:{1:'The five is in the ones place.',2:'The three counts hundreds.'}}},
  {say:'No tens! So first, one hundred opens into ten tens.',pic:sum(305,128,'−',{...F[0],hot:2}),then:sum(305,128,'−',F[1])},
  {say:'Now one of those tens opens into ten ones.',pic:sum(305,128,'−',F[1]),then:sum(305,128,'−',F[2])},
  {say:'How many ones and tens do we have now?',pic:sum(305,128,'−',F[2]),ask:{options:['Fifteen ones, nine tens','Fifteen ones, ten tens'],ok:0,no:{1:'One ten was opened, so it is no longer a ten.'}}},
  {say:'Now take eight ones. Seven stay.',pic:sum(305,128,'−',F[2]),then:sum(305,128,'−',F[3])},
  {say:'Then two tens, then one hundred. One hundred and seventy-seven left.',pic:sum(305,128,'−',F[4]),then:sum(305,128,'−',F[5])},
  {say:'Remember: a zero in the tens? Open a hundred first, then a ten.',pic:sum(305,128,'−',F[0]),then:sum(305,128,'−',F[2])},
 ]},
};
export default lesson;
