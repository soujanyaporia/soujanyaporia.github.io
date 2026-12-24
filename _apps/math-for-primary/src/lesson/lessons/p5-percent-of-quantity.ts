import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pbar} from './shared-percent';

/**
 * A percentage of an amount. The idea: the whole amount is 100%, cut it into tenths, and build what you need.
 * What children get wrong: giving the percentage as the answer, and taking two discounts from the same whole.
 */
/** A bar of ten tenths over a real amount, with the coloured end labelled. */
const tens=(whole:number,on:number,money=true):Picture=>{const d=(v:number)=>`${money?'$':''}${v}`,mid=on>1&&on<9;return pbar(10,on,{0:d(0),10:d(whole),...(mid||on===1||on===9?{[on]:d(whole*on/10)}:{})},{0:'0%',10:'100%',...(on>0&&on<10?{[on]:`${on*10}%`}:{})});};
const q=(whole:string,part:string,on:number):Picture=>pbar(20,on,{0:'0',[on]:part,20:whole},{...(on>2?{0:'0%'}:{}),[on]:`${on*5}%`,20:'100%'});
const lesson:FlowLesson={
 can:'find a percentage of an amount by starting with 10% or 1%',
 beats:[
  {k:'slide',say:'The whole bar is $60. Slide to colour 10%.',min:0,max:10,start:5,goal:1,pic:v=>tens(60,v),off:v=>`That is ${v*10}%. Colour just 10%.`,after:'10% is one of the 10 equal parts. One tenth of $60 is $6.',hint:'10% is the same as one tenth.'},
  {k:'slide',say:'Now colour 30% of the $60.',min:0,max:10,start:1,goal:3,pic:v=>tens(60,v),off:v=>`That is $${v*6}, which is ${v*10}%.`,after:'30% is three lots of 10%: three lots of $6 make $18.',hint:'Each part is 10%.'},
  {k:'type',say:'Find 40% of 90 beads.',pic:pbar(10,4,{0:'0',10:'90'},{0:'0%',4:'40%',10:'100%'}),answer:'36',wrong:{'40':'40 is the percentage, not the number of beads.','9':'That is 10% of 90. You need four of those.','50':'That takes 40 away from 90. Find one tenth first.'},then:tens(90,4,false),after:'10% of 90 is 9, so 40% is 4 lots of 9, which is 36.',hint:'What is 10% of 90?'},
  {k:'choose',story:'Ben says, “25% of 80 is 25.”',say:'What is 25% of 80?',pic:q('80','?',5),options:[{t:'20',ok:true},{t:'25',why:'25 is out of 100. This whole is only 80.'},{t:'55',why:'That is what is left after taking 25 away from 80.'}],then:q('80','20',5),after:'25% is one quarter, and one quarter of 80 is 20.',hint:'How many lots of 25% make the whole bar?'},
  {k:'type',say:'10% of 80 is 8. So what is 5% of 80?',pic:q('80','?',1),answer:'4',wrong:{'5':'5 is the percentage. 5% is half of 10%.','16':'That is 20%. 5% is smaller than 10%.','40':'That is 50% of 80.'},then:q('80','4',1),after:'5% is half of 10%, so it is half of 8.',hint:'5% is half as much as 10%.'},
  {k:'drag',say:'Drag blocks into the box to build 35%.',pic:[card('z',80,66,'',150,30,'pale'),card('a',17,22,'10%',26),card('b',45,22,'10%',26),card('c',73,22,'50%',26),card('d',101,22,'10%',26),card('e',129,22,'5%',26),text('t',80,44,'35% goes here',8)],move:['a','b','c','d','e'],into:{z:['a','b','d','e']},wrong:'Add up what is in the box. It must make exactly 35%.',then:pbar(20,7,{0:'0',20:'whole'},{0:'0%',7:'35%',20:'100%'}),after:'10% and 10% and 10% and 5% make 35%.',hint:'Three tens and one five.'},
  {k:'type',say:'Find 35% of $40.',pic:q('$40','?',7),answer:'14',unit:'dollars',wrong:{'35':'35 is the percentage. The whole is only $40.','12':'That is 30%. There is 5% more.','26':'That is what is left. Find the coloured part.'},then:q('$40','$14',7),after:'30% is $12 and 5% is $2, so 35% is $14.',hint:'10% of $40 is $4. 5% is half of that.'},
  {k:'choose',story:'A $100 jacket has 50% off. Then the shop takes another 50% off the new price.',say:'What do you pay now?',pic:pbar(4,4,{0:'$0',4:'$100'},{0:'0%',4:'100%'}),options:[{t:'$25',ok:true},{t:'Nothing, it is free',why:'The second 50% is half of the new price, not half of $100.'},{t:'$50',why:'That is after the first discount only.'}],then:pbar(4,1,{0:'$0',1:'$25',2:'$50',4:'$100'},{0:'0%',4:'100%'}),after:'Half of $100 is $50. Half of $50 is $25. The whole changed.',hint:'What is the price after the first discount?'},
  {k:'type',story:'A $40 shirt has 20% off.',say:'What is the sale price?',pic:[pic('s','shirt',80,44,56)],answer:'32',unit:'dollars',wrong:{'8':'That is the money taken off. What do you still pay?','20':'20 is the percentage, not the dollars taken off.','48':'A discount makes the price go down.'},then:pbar(10,8,{0:'$0',8:'$32',10:'$40'},{0:'0%',8:'80%',10:'100%'}),after:'20% of $40 is $8 off, so you pay $32.',hint:'Find 10% of $40 first.'},
  {k:'type',say:'Find 75% of 240 pages.',pic:pbar(4,3,{0:'0',4:'240'},{0:'0%',3:'75%',4:'100%'}),answer:'180',wrong:{'75':'75 is the percentage. There are 240 pages.','60':'That is one quarter. You need three of them.','165':'That takes 75 away from 240.'},then:pbar(4,3,{0:'0',1:'60',3:'180',4:'240'},{0:'0%',1:'25%',3:'75%',4:'100%'}),after:'25% of 240 is 60, so 75% is 3 lots of 60.',hint:'75% is three quarters.'},
 ],
 film:{scenes:[
  {say:'Jun wants a seventy dollar pair of roller blades. Today there is thirty per cent off!',pic:[pic('b','boy',34,48,44),card('p',112,36,'$70',56,26,'white',16),card('o',112,68,'30% off',56,20,'yellow',11)]},
  {say:'Does that mean thirty dollars off?',pic:[card('p',80,30,'$70',56,26,'white',16),card('o',80,64,'30% off',56,20,'yellow',11)],ask:{options:['No','Yes'],ok:0,no:{1:'Thirty per cent means thirty out of every hundred. These cost less than a hundred.'}}},
  {say:'The whole price, seventy dollars, is one hundred per cent.',pic:pbar(10,0,{0:'$0',10:'$70'},{0:'0%',10:'100%'}),then:pbar(10,10,{0:'$0',10:'$70'},{0:'0%',10:'100%'})},
  {say:'Cut it into ten equal parts. Each part is ten per cent: seven dollars.',pic:pbar(10,10,{0:'$0',10:'$70'},{0:'0%',10:'100%'}),then:tens(70,1)},
  {say:'So how much is thirty per cent?',pic:tens(70,1),ask:{options:['21 dollars','30 dollars','7 dollars'],ok:0,no:{1:'Each part is seven dollars. Count three parts.',2:'That is only one part.'}}},
  {say:'Three parts of seven dollars make twenty one dollars off.',pic:tens(70,1),then:tens(70,3)},
  {say:'Jun pays the rest: seven parts, which is forty nine dollars.',pic:tens(70,3),then:pbar(10,7,{0:'$0',7:'$49',10:'$70'},{0:'0%',7:'70%',10:'100%'},{fill:'green'})},
  {say:'Remember: find ten per cent first, then build what you need.',pic:tens(70,1),then:tens(70,3)},
 ]},
};
export default lesson;
