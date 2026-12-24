import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {adding,sum,taking} from './shared-numbers';

/**
 * Add and subtract to 10 000. The idea: the same swap works at every place; ten of one place is one of the place on its left.
 * What children miss: losing the carried 1, or not reducing the place they opened.
 */
const A=adding(2547,1386),B=taking(4082,1314),F=adding(1936,2865),G=taking(3205,1478);
const run=(a:number,b:number,op:'+'|'−',f:typeof A)=>(v:number):Picture=>sum(a,b,op,f[v]);
const lesson:FlowLesson={
 can:'add and subtract four-digit numbers in columns, swapping when you need to',
 beats:[
  {k:'slide',say:'Slide through 2547 + 1386, one column at a time.',min:0,max:4,start:0,goal:4,pic:run(2547,1386,'+',A),off:v=>v<1?'Start with the ones.':'Keep going to the thousands.',after:'Ten ones made a ten, ten tens made a hundred. 3933.',hint:'Slide all the way.'},
  {k:'choose',story:'Ali works out 2547 + 1386 and writes 3823.',say:'What did he do?',pic:sum(2547,1386,'+',A[0]),options:[{t:'Forgot the carried 1s',ok:true},{t:'Started at the ones',why:'That is the right place to start.'},{t:'Took away',why:'His answer is bigger than 2547, so he added.'}],then:sum(2547,1386,'+',A[4]),after:'With both carried 1s, it is 3933.',hint:'Check the tens and the hundreds.'},
  {k:'tap',say:'4082 − 1314. Tap the first top digit that needs opening.',pic:sum(4082,1314,'−',B[0]),hit:['ca3','ca2','ca1','ca0'],ok:['ca0'],wrong:{ca1:'The ones come first. Can 2 give away 4?',ca2:'Start on the right, with the ones.',ca3:'Start on the right, with the ones.'},then:sum(4082,1314,'−',B[1]),after:'2 cannot give 4, so a ten opens into 10 ones.',hint:'Start at the ones.'},
  {k:'slide',say:'Slide to finish 4082 − 1314.',min:1,max:B.length-1,start:1,goal:B.length-1,pic:run(4082,1314,'−',B),off:()=>'Keep going to the thousands.',after:'0 hundreds cannot give 3, so a thousand opened too. 2768.',hint:'Slide to the end.'},
  {k:'type',say:'1936 + 2865 = ?',pic:sum(1936,2865,'+',F[0]),answer:'4801',wrong:{'3791':'Do not forget the carried 1s.','4791':'The ones send a ten along. Add it.','4701':'The tens send a hundred along. Add it.'},then:sum(1936,2865,'+',F[4]),after:'Three swaps: ones, tens and hundreds.',hint:'Start with 6 + 5.'},
  {k:'choose',say:'7581 − 2115. Which place must be opened?',pic:sum(7581,2115,'−',taking(7581,2115)[0]),options:[{t:'A ten',ok:true},{t:'A hundred',why:'8 tens are enough for 1 ten. Check the ones.'},{t:'Nothing',why:'Look at the ones: 1 take 5.'}],then:sum(7581,2115,'−',taking(7581,2115).at(-1)!),after:'1 cannot give 5, so open a ten. 5466.',hint:'Which top digit is too small?'},
  {k:'type',say:'Open a hundred. 5 hundreds become how many?',pic:sum(3520,1240,'−',taking(3520,1240)[0]),answer:'4',wrong:{'6':'Opening takes one away.','12':'That is the number of tens now.'},then:sum(3520,1240,'−',taking(3520,1240)[2]),after:'5 hundreds become 4 hundreds and 10 more tens.',hint:'One of the 5 hundreds opens.'},
  {k:'many',say:'Tap every sum that needs a swap in the ones.',cards:['2347 + 1256','5621 + 1243','4003 − 1278','6789 − 1234','1505 + 2495'],ok:[0,2,4],wrong:{1:'1 + 3 is just 4.',3:'9 take 4 is easy.'},after:'Ten or more, or not enough, means a swap.',hint:'Look only at the last digits.'},
  {k:'type',story:'A library has 3205 books. 1478 are borrowed.',say:'How many are on the shelves?',pic:sum(3205,1478,'−',G[0]),answer:'1727',wrong:{'2273':'You took the small digit from the big one.','1737':'Only 9 tens are left after opening a ten.','4683':'Borrowed books are gone. Take away.'},then:sum(3205,1478,'−',G.at(-1)!),after:'1727 books. Check: 1727 + 1478 = 3205.',hint:'Start with the ones.'},
  {k:'type',say:'Check it: 1727 + 1478 = ?',pic:sum(1727,1478,'+',adding(1727,1478)[0]),answer:'3205',wrong:{'2195':'Add the carried 1s to every column.','3195':'The ones make a new ten. Add it.'},then:sum(1727,1478,'+',adding(1727,1478)[4]),after:'Back to 3205. Adding checks a subtraction.',hint:'7 + 8 = 15.'},
 ],
 film:{scenes:[
  {say:'A stadium sold two thousand, five hundred and forty-seven tickets. Then one thousand, three hundred and eighty-six more.',pic:sum(2547,1386,'+',A[0])},
  {say:'Start with the ones. Seven and six make thirteen.',pic:sum(2547,1386,'+',A[0]),then:sum(2547,1386,'+',A[1])},
  {say:'Now the tens. Four, eight and one make thirteen tens. What happens?',pic:sum(2547,1386,'+',A[1]),ask:{options:['Ten tens become a hundred','Write thirteen under tens'],ok:0,no:{1:'One box holds only one digit.'}}},
  {say:'Ten tens join into a hundred. Three tens stay.',pic:sum(2547,1386,'+',A[1]),then:sum(2547,1386,'+',A[2])},
  {say:'Hundreds, then thousands. Three thousand, nine hundred and thirty-three.',pic:sum(2547,1386,'+',A[2]),then:sum(2547,1386,'+',A[4])},
  {say:'Taking away opens blocks instead. Watch four thousand and eighty-two, take one thousand, three hundred and fourteen.',pic:sum(4082,1314,'−',B[0]),then:sum(4082,1314,'−',B[2])},
  {say:'Now take three hundreds. But there are none. Which block do we open?',pic:sum(4082,1314,'−',B[3]),ask:{options:['A thousand','A ten','A one'],ok:0,no:{1:'A ten is smaller than a hundred. Look to the left.',2:'A one cannot make hundreds. Look to the left.'}}},
  {say:'A thousand opens into ten hundreds. Then take away. Two thousand, seven hundred and sixty-eight.',pic:sum(4082,1314,'−',B[4]),then:sum(4082,1314,'−',B.at(-1)!)},
  {say:'Remember: ten on the right is one on the left, both ways.',pic:sum(2547,1386,'+',A[4]),then:sum(4082,1314,'−',B.at(-1)!)},
 ]},
};
export default lesson;
