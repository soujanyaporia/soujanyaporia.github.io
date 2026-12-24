import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-pct-03';
import {card,pbar} from './shared-percent';

/** Foundation twin of p5s-pct-03: the same film, with the bar of tenths doing the work. */
const tens=(whole:number,on:number,label=true,unit=''):Picture=>{const v=(n:number)=>unit==='$'?`$${n}`:String(n);return pbar(10,on,{0:v(0),10:v(whole),...(label&&on>0&&on<10?{[on]:v(whole*on/10)}:{})},{0:'0%',10:'100%',...(on>0&&on<10?{[on]:`${on*10}%`}:{})});};
const lesson:FlowLesson={
 ...base,
 can:'find a percentage of an amount using 10% and 1%',
 beats:[
  {k:'slide',say:'The bar is 60 sweets. Slide to 10%.',min:0,max:10,start:4,goal:1,pic:v=>tens(60,v),off:v=>`That is ${v*10}%. We want 10%.`,after:'10% of 60 sweets is 6 sweets: one tenth.',hint:'10% is one part out of 10.'},
  {k:'slide',say:'Now find the percentage that is 18 sweets.',min:0,max:10,start:1,goal:3,pic:v=>tens(60,v),off:v=>`That shows ${v*6} sweets. We want 18.`,after:'18 is three lots of 6, so it is 30%.',hint:'Each part is 6 sweets.'},
  {k:'type',say:'Find 20% of 40.',pic:tens(40,2,false),answer:'8',wrong:{'20':'20 is the percentage, not the amount.','4':'That is 10%. You need two of those.'},then:tens(40,2),after:'10% of 40 is 4, so 20% is 8.',hint:'Find 10% first.'},
  {k:'tap',say:'The bar is $80. Tap what 10% of it is worth.',pic:[...pbar(10,1,{0:'$0',10:'$80'},{0:'0%',1:'10%',10:'100%'},{y:32}),card('a',44,70,'$10',34,22,'white',12),card('b',80,70,'$8',34,22,'white',12),card('c',116,70,'$72',34,22,'white',12)],hit:['a','b','c'],ok:['b'],wrong:{a:'Ten lots of $10 make $100. The bar is only $80.',c:'That is the white part, the 90% left over.'},then:tens(80,1,true,'$'),after:'One part out of ten: 10% of $80 is $8.',hint:'Share $80 into ten equal parts.'},
  {k:'type',say:'10% of $80 is $8. What is 5% of $80?',pic:tens(80,1,true,'$'),answer:'4',unit:'dollars',wrong:{'5':'5 is the percentage. Halve the $8.','16':'That is 20%. 5% is smaller than 10%.','40':'That is 50%.'},after:'5% is half of 10%, so it is $4.',hint:'Half of 10%.'},
  {k:'type',say:'Find 25% of 120.',pic:pbar(4,1,{0:'0',4:'120'},{0:'0%',1:'25%',4:'100%'}),answer:'30',wrong:{'25':'25 is the percentage. Cut 120 into quarters.','95':'That takes 25 away from 120.','12':'That is 10%.'},then:pbar(4,1,{0:'0',1:'30',4:'120'},{0:'0%',1:'25%',4:'100%'}),after:'25% is one quarter: 120 ÷ 4 = 30.',hint:'25% is one quarter.'},
  {k:'choose',story:'Ali finds 20% of 40 and writes 20.',say:'What went wrong?',pic:tens(40,2,false),options:[{t:'He wrote the percentage as the amount',ok:true},{t:'He should have added 20 and 40',why:'Adding makes it bigger than the whole. 20% is only a small part.'},{t:'Nothing is wrong',why:'20 is half of 40. Is 20% a half?'}],then:tens(40,2),after:'20% of 40 means 20 out of every 100 of 40: it is 8.',hint:'Look at the coloured part of the bar.'},
  {k:'drag',say:'The whole is 300. Drag each amount into place.',pic:[card('p',30,66,'',40,32,'pale'),card('q',80,66,'',40,32,'pale'),card('r',130,66,'',40,32,'pale'),text('tp',30,44,'1%',11,'blue'),text('tq',80,44,'10%',11,'blue'),text('tr',130,44,'50%',11,'blue'),card('a',30,17,'30',28),card('b',80,17,'150',28),card('c',130,17,'3',28)],move:['a','b','c'],into:{p:['c'],q:['a'],r:['b']},wrong:'1% is 300 shared into 100. 10% is shared into 10.',after:'1% of 300 is 3, 10% is 30 and 50% is 150.',hint:'50% is half.'},
  {k:'many',say:'Tap every one that equals 15.',cards:['10% of 150','50% of 30','25% of 60','15% of 150','5% of 300'],ok:[0,1,2,4],wrong:{3:'15% of 150 is 22.5. 15% of 100 would be 15.'},after:'Each of these comes to 15.',hint:'Find 10%, a half or a quarter.'},
  {k:'type',story:'A hawker has 200 curry puffs. 35% are sold by noon.',say:'How many are sold?',pic:tens(200,0),answer:'70',wrong:{'35':'35 is the percentage. There are 200 puffs.','165':'That takes 35 away from 200.','130':'That is the number left.'},then:pbar(20,7,{0:'0',7:'70',20:'200'},{0:'0%',7:'35%',20:'100%'}),after:'10% is 20, so 30% is 60 and 5% is 10: 70 puffs.',hint:'10% of 200 is 20.'},
 ],
};
export default lesson;
