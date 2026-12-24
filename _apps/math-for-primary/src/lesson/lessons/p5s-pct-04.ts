import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pbar} from './shared-percent';

/**
 * Sales, GST and interest. The idea: find the percentage of the amount you start with, then add it on or take it off.
 * What children get wrong: giving only the percentage part (or all the money) when the other is asked, and using the percentage as dollars.
 */
const cap=(v:number):Picture=>[...pbar(10,10-v,{0:'$0',10:'$60',...(v>1?{[10-v]:`$${60-6*v}`}:{})},{0:'0%',10:'100%'},{y:44,fill:'green'}),text('s',80,82,v?`${v*10}% off: you pay $${60-6*v}`:'no discount yet',9)];
/** A price of 10 tenths with a little more stuck on the end, drawn to scale. */
const plus=(price:number,rate:number,labels=true,word='GST'):Picture=>{const w=112,extra=w*rate/100,x=18;return [box('base',x+w/2,44,w,20,'green',`$${price}`,{flat:true,line:true,size:10,ink:'white'}),box('add',x+w+extra/2,44,extra,20,'orange',undefined,{flat:true,line:true}),text('wd',x+w+extra/2,26,`${rate}% ${word}`,8,'orange'),...(labels?[text('am',x+w+extra/2,68,`$${Number.isInteger(price*rate/100)?price*rate/100:(price*rate/100).toFixed(2)}`,9,'orange')]:[])];};
const tag=(id:string,x:number,t:string,fill:'white'|'yellow'='white')=>card(id,x,30,t,60,28,fill,12);
const lesson:FlowLesson={
 can:'work out sale prices, prices with 9% GST and a year of bank interest',
 beats:[
  {k:'slide',say:'A $60 cap goes on sale. Slide to give 20% off.',min:0,max:9,start:0,goal:2,pic:cap,off:v=>v?`That is ${v*10}% off. We want 20% off.`:'Slide to take some money off.',after:'20% of $60 is $12 off, so you pay $48.',hint:'Each part is 10%, which is $6.'},
  {k:'type',say:'Now the cap has 10% off. What do you pay?',pic:pbar(10,10,{0:'$0',10:'$60'},{0:'0%',10:'100%'},{fill:'green'}),answer:'54',unit:'dollars',wrong:{'6':'That is the money taken off. What is left to pay?','50':'10% of $60 is not $10.','66':'A discount makes the price go down.'},then:cap(1),after:'10% of $60 is $6, and $60 take away $6 is $54.',hint:'First find 10% of $60.'},
  {k:'tap',say:'GST in Singapore is 9%. Tap the GST on this $100 bill.',pic:plus(100,9,false),hit:['base','add'],ok:['add'],wrong:'That is the price of the thing itself. GST is the extra bit.',then:plus(100,9),after:'GST is a tax added on. For every $100, you pay $9 more.',hint:'GST is something extra, stuck on to the price.'},
  {k:'type',say:'A fan costs $200 before 9% GST. What do you pay?',pic:plus(200,9,false),answer:'218',unit:'dollars',wrong:{'209':'9% is $9 for every $100. There are two hundreds.','18':'That is only the GST. You pay for the fan too.','182':'GST is added on, not taken off.'},then:plus(200,9),after:'9% of $200 is $18, so you pay $218.',hint:'1% of $200 is $2.'},
  {k:'drag',say:'Which make you pay more, and which less? Sort them.',pic:[card('m',42,66,'',68,36,'pale'),card('l',118,66,'',68,36,'pale'),text('tm',42,44,'pay more',9,'orange'),text('tl',118,44,'pay less',9,'green'),card('a',30,16,'GST',34),card('b',80,16,'discount',42),card('c',130,16,'sale',34)],move:['a','b','c'],into:{m:['a'],l:['b','c']},wrong:'GST is a tax that is added. A discount or a sale takes money off.',after:'GST is added on. A discount or a sale is taken off.',hint:'What happens to the price in a sale?'},
  {k:'type',say:'You save $300 at 3% a year. How much interest in one year?',pic:pbar(10,10,{0:'$0',10:'$300'},{0:'0%',10:'100%'},{fill:'green'}),answer:'9',unit:'dollars',wrong:{'3':'3% is $3 for each $100. There are three hundreds.','309':'That is all the money in the bank. Just the interest is asked.','90':'That is 30%.'},then:plus(300,3,true,'interest'),after:'Interest is money the bank adds. 1% of $300 is $3, so 3% is $9.',hint:'What is 1% of $300?'},
  {k:'choose',story:'Siti puts $400 in a bank that pays 2% interest a year.',say:'How much is in her account after one year?',pic:[pic('j','jar',80,44,58)],options:[{t:'$408',ok:true},{t:'$8',why:'$8 is the interest only. Her $400 is still in there.'},{t:'$402',why:'2% is $2 for every $100. She has four hundreds.'}],then:plus(400,2,true,'interest'),after:'The interest is $8, so the total is $400 and $8: $408.',hint:'Total means her money and the interest.'},
  {k:'type',story:'A $50 T-shirt has 30% off.',say:'What is the sale price?',pic:[pic('s','shirt',80,44,56)],answer:'35',unit:'dollars',wrong:{'15':'That is the money taken off.','20':'30% is not $30. Find 30% of $50.','65':'Take the discount off, do not add it.'},then:pbar(10,7,{0:'$0',7:'$35',10:'$50'},{0:'0%',7:'70%',10:'100%'},{fill:'green'}),after:'10% of $50 is $5, so 30% is $15. You pay $35.',hint:'Find 10% of $50.'},
  {k:'choose',say:'Same scooter, two shops. Which is cheaper?',pic:[tag('a',44,'$90'),tag('b',116,'$80'),card('c',44,64,'20% off',60,18,'yellow',10),card('d',116,64,'5% off',60,18,'yellow',10)],options:[{t:'$90 with 20% off',ok:true},{t:'$80 with 5% off',why:'Work out both sale prices. The smaller starting price does not always win.'},{t:'They cost the same',why:'Find 20% of $90 and 5% of $80.'}],then:[tag('a',44,'$72','yellow'),tag('b',116,'$76'),card('c',44,64,'$18 off',60,18,'white',10),card('d',116,64,'$4 off',60,18,'white',10)],after:'$72 beats $76. Always work out what you really pay.',hint:'Find each sale price.'},
  {k:'type',story:'A meal costs $300 for a big family, before GST at 9%.',say:'What is the bill with GST?',pic:plus(300,9,false),answer:'327',unit:'dollars',wrong:{'309':'9% of $300 is more than $9.','27':'That is the GST alone. Add the meal.','273':'GST is added on.'},then:plus(300,9),after:'1% of $300 is $3, so GST is $27. The bill is $327.',hint:'Find 1% of $300, then 9 lots.'},
 ],
 film:{scenes:[
  {say:'A sports bag says forty dollars. At the counter it says something else!',pic:[pic('b','bag',44,46,54),card('p',116,44,'$40',48,28,'white',17)],then:[pic('b','bag',44,46,54),card('p',116,44,'$43.60',60,28,'yellow',15)]},
  {say:'The extra is a tax called GST. In Singapore it is nine per cent.',pic:[pic('b','bag',44,46,54),card('p',116,44,'$43.60',60,28,'yellow',15)],then:[card('g',80,44,'GST 9%',84,32,'orange',18)]},
  {say:'Nine per cent of what? Of the price, forty dollars. Is it added or taken off?',pic:plus(40,9,false),ask:{options:['Added on','Taken off'],ok:0,no:{1:'The bill went up from forty dollars, not down.'}}},
  {say:'Added on. One per cent is forty cents, so nine per cent is three dollars sixty.',pic:plus(40,9,false),then:[...plus(40,9,false),text('am',137,68,'$3.60',9,'orange')]},
  {say:'A sale works the other way. A quarter off, or twenty five per cent, comes off.',pic:pbar(4,4,{0:'$0',4:'$40'},{0:'0%',4:'100%'},{fill:'green'}),then:pbar(4,3,{0:'$0',3:'$30',4:'$40'},{0:'0%',3:'75%',4:'100%'},{fill:'green'})},
  {say:'And a bank? Leave one hundred dollars there at two per cent for a year.',pic:plus(100,2,false,'interest'),ask:{options:['102 dollars','98 dollars','2 dollars'],ok:0,no:{1:'The bank pays you, so your money grows.',2:'That is only the interest. Your hundred dollars is still there.'}}},
  {say:'The bank adds interest, so you have one hundred and two dollars.',pic:plus(100,2,false,'interest'),then:plus(100,2,true,'interest')},
  {say:'Remember: find the percentage first. Then add it on, or take it off.',pic:plus(40,9),then:pbar(4,3,{0:'$0',3:'$30',4:'$40'},{0:'0%',3:'75%',4:'100%'},{fill:'green'})},
 ]},
};
export default lesson;
