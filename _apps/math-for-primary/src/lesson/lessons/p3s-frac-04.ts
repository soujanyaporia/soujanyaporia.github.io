import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {recut,sum} from './shared-fractionsa';

/**
 * The missing number. The idea: the cut that changed the bottom number did the very same thing to the top.
 * What children get wrong: they keep the difference (2/3 = ?/12 → 11).
 */
/** a/b on a bar, cut into k. `hide` puts a box instead of the top or bottom. */
const miss=(a:number,b:number,k:number,hide:'top'|'bot'|'none',want:number=1):Picture=>[...recut('b',14,30,132,28,b,a,k),...sum('m',80,68,[[a,b],'=',[hide==='top'?'?':a*want,hide==='bot'?'?':b*want]],14,24)];
const arrows=(a:number,b:number,k:number):Picture=>[...miss(a,b,k,'none',k),text('t',128,66,`× ${k}`,9,'teal'),text('u',34,66,`× ${k}`,9,'teal')];
const lesson:FlowLesson={
 can:'find a missing top or bottom number in equal fractions',
 beats:[
  {k:'slide',say:'2/3 = ?/12. Cut until there are 12 pieces.',min:1,max:5,start:1,goal:4,pic:k=>miss(2,3,k,'top',4),off:k=>`${3*k} pieces so far. We need 12.`,then:arrows(2,3,4),after:'Bottom × 4, so top × 4. The missing number is 8.',hint:'Each third into how many pieces?'},
  {k:'slide',say:'3/4 = 9/?. Cut until 9 pieces are orange.',min:1,max:5,start:1,goal:3,pic:k=>miss(3,4,k,'bot',3),off:k=>`${3*k} orange pieces. We want 9.`,then:arrows(3,4,3),after:'Top × 3, so bottom × 3: 12.',hint:'3 times what is 9?'},
  {k:'tap',say:'Tap what was done to 5 to get 15.',pic:[...sum('m',80,28,[[2,5],'=',['?',15]],15,26),box('a',40,70,30,22,'yellow','+ 10',{size:11}),box('b',80,70,30,22,'yellow','× 3',{size:11}),box('c',120,70,30,22,'yellow','× 5',{size:11})],hit:['a','b','c'],ok:['b'],wrong:{a:'Adding 10 changes the amount. Think of pieces being cut.',c:'5 times 5 is 25, not 15.'},then:[...recut('b',14,30,132,28,5,2,3),...sum('m',80,68,[[2,5],'=',[6,15]],14,24)],after:'5 × 3 = 15, so 2 × 3 = 6.',hint:'5 times what is 15?'},
  {k:'choose',story:'Ravi fills 3/4 = ?/8 with 7, because 8 is 4 more than 4.',say:'What would you tell Ravi?',pic:[...recut('a',14,28,132,22,4,3),...recut('b',14,62,132,22,8,7,1,'blue'),line('e',113,12,113,78,'red',{dash:true,w:.8})],options:[{t:'He should multiply by 2',ok:true},{t:'Ravi is right',why:'Look at the blue bar. Does 7/8 reach the same place as 3/4?'},{t:'He should write 3',why:'The pieces got smaller. So more of them are coloured.'}],then:[...recut('a',14,28,132,22,4,3),...recut('b',14,62,132,22,8,6,1,'blue'),line('e',113,12,113,78,'red',{dash:true,w:.8})],after:'6/8 ends at the same place as 3/4.',hint:'Cut each quarter in two.'},
  {k:'type',say:'1/5 = 2/?. Find the bottom number.',pic:miss(1,5,1,'bot',2),answer:'10',wrong:{'6':'That adds 1. The top was doubled.','5':'The pieces got cut. There are more now.'},then:arrows(1,5,2),after:'Top × 2, bottom × 2.',hint:'1 became 2.'},
  {k:'type',say:'4/6 = 8/?. Find the bottom number.',pic:miss(4,6,1,'bot',2),answer:'12',wrong:{'10':'That adds 4 to both. Multiply instead.','2':'Bigger top, so a bigger bottom.','3':'The top got bigger, so the bottom must too.'},then:arrows(4,6,2),after:'4 × 2 = 8 and 6 × 2 = 12.',hint:'4 times what is 8?'},
  {k:'type',say:'6/8 = 3/?. It goes down this time.',pic:sum('m',80,45,[[6,8],'=',[3,'?']],18,30),answer:'4',wrong:{'5':'That takes away 3. Divide instead.','16':'The top went from 6 to 3. It was halved.','8':'The top changed, so the bottom must.'},then:[...recut('b',14,30,132,28,4,3),...sum('m',80,68,[[6,8],'=',[3,4]],14,24)],after:'6 ÷ 2 = 3, so 8 ÷ 2 = 4.',hint:'How do you get from 6 to 3?'},
  {k:'choose',say:'4/5 = ?/10',pic:miss(4,5,1,'top',2),options:[{t:'8',ok:true},{t:'9',why:'That added 5. What happened to 5 to make 10?'},{t:'4',why:'Each fifth is now 2 tenths.'}],then:arrows(4,5,2),after:'Both doubled.',hint:'5 was multiplied by 2.'},
  {k:'many',say:'Tap every pair that is equal.',cards:['1/2 = 4/8','2/3 = 5/6','3/5 = 9/15','1/4 = 2/6','5/6 = 10/12'],ok:[0,2,4],wrong:{1:'2 × 2 is 4, so 2/3 is 4/6.',3:'4 × 2 is 8, not 6.'},pic:recut('b',14,45,132,26,2,1,4),after:'Top and bottom must be multiplied by the same number.',hint:'Check what was done to the bottom.'},
  {k:'type',story:'Aisha saves $1 out of every $4 she gets. She gets $12.',say:'1/4 = ?/12. How many dollars does she save?',pic:miss(1,4,1,'top',3),answer:'3',wrong:{'9':'That adds 8. 4 became 12 by multiplying by 3.','1':'The pieces were cut. More are coloured now.','4':'12 ÷ 4 = 3 gives the multiplier.'},then:arrows(1,4,3),after:'So 1 of 4 is the same as 3 of 12.',hint:'4 times what is 12?'},
 ],
 film:{scenes:[
  {say:'A puzzle. Two thirds equals some number of twelfths. Which number?',pic:miss(2,3,1,'top',4)},
  {say:'Ravi guesses eleven, because twelve is nine more than three.',pic:miss(2,3,1,'top',4),then:[...miss(2,3,1,'top',4),text('g',80,11,'Ravi: 11?',8,'red')]},
  {say:'Cut each third into four. Now there are twelve pieces.',pic:miss(2,3,1,'top',4),then:miss(2,3,4,'top',4)},
  {say:'How many of the small pieces are orange?',pic:miss(2,3,4,'top',4),ask:{options:['Eight','Eleven','Four'],ok:0,no:{1:'Count the orange pieces. Eleven is nearly the whole bar.',2:'That is just one third.'}}},
  {say:'Eight. The bottom was multiplied by four, so was the top.',pic:miss(2,3,4,'top',4),then:arrows(2,3,4)},
  {say:'Now a missing bottom. Three quarters equals nine over what?',pic:miss(3,4,1,'bot',3)},
  {say:'What was done to three to make nine?',pic:miss(3,4,1,'bot',3),ask:{options:['Times three','Add six'],ok:0,no:{1:'Adding does not cut pieces. How many times does three go into nine?'}}},
  {say:'Times three. So four times three is twelve.',pic:miss(3,4,1,'bot',3),then:arrows(3,4,3)},
  {say:'Whatever happens to the bottom must happen to the top.',pic:arrows(3,4,3),then:arrows(1,2,5)},
 ]},
};
export default lesson;
