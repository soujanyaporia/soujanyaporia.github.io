import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-pct-04';
import {card,pbar} from './shared-percent';

/** Foundation twin of p5s-pct-04: the same film, with one step at a time on the bar. */
const tens=(price:number,on:number,label=true):Picture=>pbar(10,on,{0:'$0',10:`$${price}`,...(label&&on>1&&on<10?{[on]:`$${price*on/10}`}:{})},{0:'0%',10:'100%',...(on>0&&on<10?{[on]:`${on*10}%`}:{})},{fill:'green'});
const lesson:FlowLesson={
 ...base,
 can:'find a sale price, a price with GST, or money with a year of interest',
 beats:[
  {k:'slide',say:'A game costs $80. Slide to what you pay at 25% off.',min:40,max:80,step:5,start:80,goal:60,pic:v=>[...pbar(16,v/5,{0:'$0',16:'$80',...(v<80?{[v/5]:`$${v}`}:{})},{0:'0%',16:'100%'},{fill:'green'}),text('s',80,80,`you pay $${v}`,10)],off:v=>`At $${v}, you save $${80-v}. 25% of $80 is one quarter of it.`,after:'25% is one quarter: $20 off, so you pay $60.',hint:'A quarter of $80 comes off.'},
  {k:'drag',say:'Does each one make the money go up or down?',pic:[card('m',42,66,'',68,36,'pale'),card('l',118,66,'',68,36,'pale'),text('tm',42,44,'goes up',9,'orange'),text('tl',118,44,'goes down',9,'green'),card('a',30,16,'GST',34),card('b',80,16,'interest',42),card('c',130,16,'discount',42)],move:['a','b','c'],into:{m:['a','b'],l:['c']},wrong:'GST and interest add money. A discount takes it away.',after:'GST and interest add on. A discount takes off.',hint:'Which one is a sale?'},
  {k:'choose',story:'A bag costs $80 with 20% off. Nurul says the sale price is $60.',say:'What went wrong?',pic:tens(80,8,false),options:[{t:'She took $20 off, not 20%',ok:true},{t:'She should have added $20',why:'A discount makes the price go down.'},{t:'Nothing is wrong',why:'20% of $80 is not $20. Find 10% first.'}],then:tens(80,8),after:'20% of $80 is $16, so the sale price is $64.',hint:'What is 20% of $80?'},
  {k:'type',say:'A $200 toy has 9% GST added. What do you pay?',pic:[pic('g','gift',44,44,50),card('p',112,30,'$200',52,24,'white',13),card('g2',112,62,'GST 9%',52,24,'yellow',11)],answer:'218',unit:'$',wrong:{'209':'9% is $9 for every $100.','18':'That is just the GST. Add the price.','182':'GST is added on.'},then:[card('a',80,26,'$100 + $9',80,22,'white',12),card('b',80,62,'$200 + $18',80,22,'yellow',12)],after:'9% of $200 is $18, so you pay $218.',hint:'1% of $200 is $2.'},
  {k:'type',say:'You save $200 at 2% a year. Interest after one year?',pic:[pic('j','jar',80,44,56)],answer:'4',unit:'$',wrong:{'2':'That is the interest on $100 only.','204':'That is all the money. Just the interest is asked.','40':'That is 20%.'},after:'2% is $2 for every $100, so $200 earns $4.',hint:'2% means $2 for each $100.'},
  {k:'type',say:'And how much is in the bank altogether?',pic:[pic('j','jar',44,44,50),card('a',112,30,'put in $200',66,22,'white',10),card('b',112,62,'interest $4',66,22,'yellow',10)],answer:'204',unit:'$',wrong:{'4':'That is only the interest.','202':'The interest is $4.','196':'Interest is added.'},after:'$200 + $4 = $204.',hint:'Your money plus the interest.'},
  {k:'tap',say:'10% off $300. Tap the part you do not pay.',pic:pbar(10,10,{0:'$0',10:'$300'},{0:'0%',10:'100%'},{fill:'green'}),hit:['b0','b4','b9'],ok:['b9'],wrong:'The part taken off is the piece cut from the end of the price.',then:[...pbar(10,9,{0:'$0',10:'$300'},{},{fill:'green'}),text('s',80,74,'you pay $270, not $30',10,'orange')],after:'One tenth, $30, comes off. You pay $270.',hint:'10% is one of the ten parts. Look at the end.'},
  {k:'type',say:'A $300 bicycle has 20% off. Sale price?',pic:tens(300,10),answer:'240',unit:'$',wrong:{'60':'That is the discount. What do you pay?','280':'20% is not $20.','360':'A discount goes down.'},then:tens(300,8),after:'20% of $300 is $60, so you pay $240.',hint:'10% of $300 is $30.'},
  {k:'choose',say:'Which gives more interest in one year?',pic:[card('a',44,45,'$300 at 2%',60,28,'white',11),card('b',116,45,'$200 at 4%',60,28,'white',11)],options:[{t:'$200 at 4%',ok:true},{t:'$300 at 2%',why:'2% of $300 is $6. What is 4% of $200?'},{t:'The same',why:'Work out each one: $2 or $4 for every $100.'}],then:[card('a',44,45,'$6',60,28,'white',14),card('b',116,45,'$8',60,28,'yellow',14)],after:'$8 beats $6. Look at both the money and the rate.',hint:'2% of $300 and 4% of $200.'},
  {k:'type',story:'A meal costs $100 before 9% GST.',say:'What is the bill?',pic:[pic('p','pizza',44,44,50),card('p2',112,30,'$100',52,24,'white',13),card('g2',112,62,'GST 9%',52,24,'yellow',11)],answer:'109',unit:'$',wrong:{'9':'That is only the GST.','91':'GST is added on.','190':'9% of $100 is $9, not $90.'},then:pbar(1,1,{0:'$0',1:'$100'},{},{w:100,x:20,fill:'green'}).concat([text('s',80,74,'$100 + $9 GST = $109',10,'orange')]),after:'9% of $100 is $9, so the bill is $109.',hint:'9% means $9 in every $100.'},
 ],
};
export default lesson;
