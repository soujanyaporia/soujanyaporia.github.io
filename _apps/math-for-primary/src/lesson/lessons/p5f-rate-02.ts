import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-rate-02';
import {card,pbar} from './shared-percent';

/** Foundation twin of p5s-rate-02: the same film, with one step at a time. */
const bar=(n:number,on:number,top:Record<number,string>,word:string,bottom?:Record<number,string>):Picture=>[...pbar(n,on,top,bottom??{0:'0',1:'1',[n]:String(n)},{fill:'sky'}),text('w',80,18,word,9,'blue')];
const lesson:FlowLesson={
 ...base,
 can:'use a rate to find a total, or how many there are',
 beats:[
  {k:'slide',say:'One ticket is $4. Slide to buy 5 tickets.',min:0,max:8,start:1,goal:5,pic:v=>bar(8,v,v?{[v]:`$${4*v}`}:{},'tickets',{0:'0',8:'8',...(v>0&&v<8?{[v]:String(v)}:{})}),off:v=>`That is ${v} ${v===1?'ticket':'tickets'}. We want 5.`,after:'5 tickets at $4 each cost $20.',hint:'Each part is one ticket.'},
  {k:'slide',say:'You have $24. Buy as many $4 tickets as you can.',min:0,max:8,start:1,goal:6,pic:v=>bar(8,v,v?{[v]:`$${4*v}`}:{},'tickets',{0:'0',8:'8',...(v>0&&v<8?{[v]:String(v)}:{})}),off:v=>4*v<24?'You still have money left.':`That costs $${4*v}. You only have $24.`,after:'6 lots of $4 make $24, so you get 6 tickets.',hint:'Count up in 4s to 24.'},
  {k:'type',say:'Mangoes cost $6 per kg. What do 3 kg cost?',pic:bar(3,1,{1:'$6',3:'?'},'kg'),answer:'18',unit:'dollars',wrong:{'9':'Each kilogram costs $6. Do not just add.','6':'That is only 1 kg.','2':'3 kg must cost more than 1 kg.'},then:bar(3,3,{1:'$6',3:'$18'},'kg'),after:'3 × $6 = $18.',hint:'Three parts, $6 each.'},
  {k:'choose',story:'Rope is $3 per metre. Kumar has $18 and says he can buy 54 m.',say:'What went wrong?',pic:bar(6,1,{1:'$3',6:'$18'},'metres',{1:'1',6:'?'}),options:[{t:'He should divide, not times',ok:true},{t:'He should add 3 and 18',why:'Adding dollars to a price does not count metres.'},{t:'Nothing is wrong',why:'54 m at $3 each would cost far more than $18.'}],then:bar(6,6,{1:'$3',6:'$18'},'metres'),after:'How many $3 fit in $18? 18 ÷ 3 = 6 metres.',hint:'How many lots of $3 make $18?'},
  {k:'drag',say:'Times or divide? Sort the two questions.',pic:[card('x',42,66,'',70,34,'pale'),card('d',118,66,'',70,34,'pale'),text('tx',42,43,'times',11,'blue'),text('td',118,43,'divide',11,'orange'),card('a',42,16,'4 kg, $5 each',64,18),card('b',118,16,'$20, $5 each',64,18)],move:['a','b'],into:{x:['a'],d:['b']},wrong:'Total missing: times. Number of kilograms missing: divide.',after:'To find a total, times. To find how many, divide.',hint:'Which one asks for the total money?'},
  {k:'type',say:'A printer does 8 pages a minute. Pages in 6 minutes?',pic:bar(6,1,{1:'8',6:'?'},'minutes'),answer:'48',wrong:{'14':'Each minute prints 8 pages.','8':'That is only 1 minute.'},then:bar(6,6,{1:'8',6:'48'},'minutes'),after:'6 × 8 = 48 pages.',hint:'Six lots of 8.'},
  {k:'type',say:'A tap gives 7 litres a minute. Minutes for 42 litres?',pic:bar(6,1,{1:'7 L',6:'42 L'},'minutes',{1:'1',6:'?'}),answer:'6',wrong:{'294':'Count how many 7s fit into 42.','35':'Taking away one minute of water is not enough. Keep going.','49':'The answer is a number of minutes.'},then:bar(6,6,{1:'7 L',6:'42 L'},'minutes'),after:'42 ÷ 7 = 6 minutes.',hint:'How many lots of 7 make 42?'},
  {k:'type',say:'2 boxes hold 12 cakes. How many cakes in 5 boxes?',pic:bar(5,2,{2:'12',5:'?'},'boxes',{1:'1',2:'2',5:'5'}),answer:'30',wrong:{'6':'That is 1 box. Now find 5 boxes.','60':'12 cakes fill 2 boxes, not 1.','15':'3 more boxes does not mean 3 more cakes.'},then:bar(5,5,{1:'6',2:'12',5:'30'},'boxes',{1:'1',2:'2',5:'5'}),after:'1 box holds 6, so 5 boxes hold 30.',hint:'Find 1 box first.'},
  {k:'many',say:'Tap every question you solve by dividing.',cards:['Cost of 8 books at $6','Minutes to fill 40 L at 5 L a minute','Price of 1 egg if 10 cost $3','Pages in 6 minutes at 9 a minute'],ok:[1,2],wrong:{0:'The total is missing, so this one is times.',3:'The total pages are missing, so this one is times.'},after:'Divide when you want the amount for one, or how many.',hint:'Is the total missing, or already given?'},
  {k:'type',story:'One plate of satay has 8 sticks. Siti’s family wants 40 sticks.',say:'How many plates?',pic:bar(5,1,{1:'8',5:'40'},'plates',{1:'1',5:'?'}),answer:'5',wrong:{'320':'Count how many 8s fit into 40.','32':'Share 40 sticks into plates of 8.','48':'The answer is a number of plates.'},then:bar(5,5,{1:'8',5:'40'},'plates'),after:'40 ÷ 8 = 5 plates.',hint:'How many lots of 8 make 40?'},
 ],
};
export default lesson;
