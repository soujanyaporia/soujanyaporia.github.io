import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pbar} from './shared-percent';

/**
 * Find the whole from a part. The idea: the part is some per cent of the bar; shrink it to 1% (or 10%), then build 100%.
 * What children get wrong: taking the percentage of the part, as if the part were the whole.
 */
/** Ten tenths: `on` of them known, with the amounts and percentages at the marks given. */
const ten=(on:number,top:Record<number,string>,more:Record<number,string>={}):Picture=>pbar(10,on,top,{0:'0%',10:'100%',...(on>0&&on<10?{[on]:`${on*10}%`}:{}),...more});
/** 20% of a chocolate bar is 4 squares. */
const choc=(v:number):Picture=>[...pbar(10,v,{[v]:`${v*2}`},{0:'0%',...(v<10?{10:'100%'}:{}),[v]:`${v*10}%`},{fill:'brown'}),text('s',80,82,v===2?'20% is 4 squares':`${v*10}% is ${v*2} squares`,9)];
const lesson:FlowLesson={
 can:'find the whole amount when you know one percentage of it',
 beats:[
  {k:'slide',say:'4 squares are 20% of a chocolate bar. Build it all.',min:1,max:10,start:2,goal:10,pic:choc,off:v=>`That is ${v*10}% of the bar. The whole bar is 100%.`,after:'20% is 4 squares, so 100% is five lots of 4: 20 squares.',hint:'Slide until you reach 100%.'},
  {k:'type',say:'10% of Ben’s stickers is 7. How many stickers altogether?',pic:ten(1,{1:'7',10:'?'}),answer:'70',wrong:{'0.7':'That finds 10% of 7. 7 is the small part, not the whole.','17':'The whole is ten equal parts of 7.','700':'10% is one tenth, so there are ten parts.'},then:ten(10,{1:'7',10:'70'}),after:'Ten tenths make the whole: 10 × 7 = 70.',hint:'How many lots of 10% make 100%?'},
  {k:'slide',say:'30% is 24. Slide until one 10% part fits.',min:2,max:12,start:3,goal:8,pic:v=>ten(3,{1:String(v),3:String(3*v),10:'?'},{1:'10%'}),off:v=>`Three parts of ${v} make ${3*v}. They must make 24.`,after:'30% is three parts making 24, so each 10% is 8.',hint:'Three equal parts make 24.'},
  {k:'type',say:'So if 10% is 8, what is the whole?',pic:ten(3,{1:'8',3:'24',10:'?'}),answer:'80',wrong:{'32':'The whole has ten parts, not four.','240':'Use 10%, which is 8.'},then:ten(10,{3:'24',10:'80'}),after:'10 × 8 = 80. So 24 is 30% of 80.',hint:'Ten parts of 8.'},
  {k:'choose',story:'15% of a number is 36. Siti works out 15% of 36 and gets 5.4.',say:'What went wrong?',pic:pbar(20,3,{3:'36',20:'?'},{0:'0%',3:'15%',20:'100%'}),options:[{t:'36 is only the 15% part',ok:true},{t:'She should add 15 to 36',why:'15 is a percentage. It cannot be added to an amount.'},{t:'Nothing is wrong',why:'The whole must be bigger than the part. Is 5.4 bigger than 36?'}],then:pbar(20,20,{3:'36',20:'240'},{0:'0%',3:'15%',20:'100%'}),after:'36 is 15%, so 5% is 12 and 100% is 240.',hint:'Should the whole be bigger or smaller than 36?'},
  {k:'drag',say:'Each part is 6. Drag each whole to its percentage.',pic:[card('p',30,66,'',42,32,'pale'),card('q',80,66,'',42,32,'pale'),card('r',130,66,'',42,32,'pale'),text('tp',30,44,'10% is 6',9,'orange'),text('tq',80,44,'20% is 6',9,'orange'),text('tr',130,44,'50% is 6',9,'orange'),card('a',30,17,'30',28),card('b',80,17,'12',28),card('c',130,17,'60',28)],move:['a','b','c'],into:{p:['c'],q:['a'],r:['b']},wrong:'How many of that part make 100%? Ten 10%s, five 20%s, two 50%s.',after:'The same 6 can be part of very different wholes.',hint:'How many of each percentage fit into 100%?'},
  {k:'type',say:'35% of the seats is 70 seats. How many seats?',pic:pbar(20,7,{7:'70',20:'?'},{0:'0%',7:'35%',20:'100%'}),answer:'200',wrong:{'24.5':'That takes 35% of 70. The 70 is the part.','135':'Find 5% first: 35% is seven lots of 5%.','105':'Adding 35 to 70 mixes a percentage with seats.'},then:pbar(20,20,{1:'10',7:'70',20:'200'},{0:'0%',1:'5%',7:'35%',20:'100%'}),after:'5% is 10, so 100% is 20 × 10 = 200.',hint:'35% is seven lots of 5%.'},
  {k:'choose',story:'After 20% off, Aisha pays $64 for a racket.',say:'What was the price before the sale?',pic:pbar(5,4,{4:'$64',5:'?'},{0:'0%',4:'80%',5:'100%'},{fill:'green'}),options:[{t:'$80',ok:true},{t:'$76.80',why:'That adds 20% of $64. The 20% was taken from the old price.'},{t:'$84',why:'$20 is not the same as 20%.'}],then:pbar(5,5,{1:'$16',4:'$64',5:'$80'},{0:'0%',1:'20%',4:'80%',5:'100%'},{fill:'green'}),after:'$64 is 80%, so 20% is $16 and 100% is $80.',hint:'What percentage of the old price is $64?'},
  {k:'many',say:'Tap every one where the whole is 50.',cards:['10% is 5','20% is 10','25% is 25','50% is 25','5% is 5'],ok:[0,1,3],wrong:{2:'If 25% is 25, the whole is four of them: 100.',4:'If 5% is 5, the whole is twenty of them: 100.'},after:'Find how many of the part make 100%.',hint:'10 lots of 10%, 5 lots of 20%, 2 lots of 50%.'},
  {k:'type',story:'The 9% GST on a bill comes to $18.',say:'What was the bill before GST?',pic:[...pbar(20,0,{},{},{y:52}),text('a',80,30,'9% of the bill = $18',11,'orange')],answer:'200',unit:'dollars',wrong:{'1.62':'That takes 9% of $18. The $18 is the 9%.','162':'Find 1% first: $18 shared into 9.','218':'That is the bill with GST. Before GST is asked.'},after:'1% is $2, so 100% is $200.',hint:'What is 1% if 9% is $18?'},
 ],
 film:{scenes:[
  {say:'A jar lost its label. All we know: thirty per cent of the sweets is twelve sweets.',pic:[pic('j','jar',44,46,56),card('p',116,44,'30% is 12',60,28,'white',12)]},
  {say:'How many sweets are in the whole jar?',pic:ten(0,{10:'?'}),then:ten(3,{3:'12',10:'?'})},
  {say:'Careful. Should the whole be more than twelve, or less?',pic:ten(3,{3:'12',10:'?'}),ask:{options:['More than 12','Less than 12'],ok:0,no:{1:'Twelve is only a part of the jar. The whole holds more.'}}},
  {say:'More! Twelve fills three parts, so each ten per cent is four.',pic:ten(3,{3:'12',10:'?'}),then:ten(3,{1:'4',3:'12',10:'?'},{1:'10%'})},
  {say:'And the whole bar has ten of those parts. So how many sweets?',pic:ten(3,{1:'4',3:'12',10:'?'},{1:'10%'}),ask:{options:['40','16','120'],ok:0,no:{1:'Count the parts. The bar has ten, each worth four.',2:'Each part is four, not twelve.'}}},
  {say:'Ten parts of four make forty sweets in the jar.',pic:ten(3,{1:'4',3:'12',10:'?'},{1:'10%'}),then:ten(10,{3:'12',10:'40'})},
  {say:'Sometimes go all the way down to one per cent, then times one hundred.',pic:[card('a',80,20,'7% is 21',70,20,'white',11),card('b',80,46,'1% is ?',70,20,'white',11),card('c',80,72,'100% is ?',70,20,'white',11)],then:[card('a',80,20,'7% is 21',70,20,'white',11),card('b',80,46,'1% is 3',70,20,'yellow',11),card('c',80,72,'100% is 300',70,20,'orange',11)]},
  {say:'Remember: shrink the part to one per cent, then build one hundred per cent.',pic:ten(3,{3:'12'}),then:ten(10,{3:'12',10:'40'})},
 ]},
};
export default lesson;
