import {box,dot,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card} from './shared-percent';

/**
 * How much for each. The idea: a rate is what ONE gets, so share the total equally over the units.
 * What children get wrong: multiplying, or giving the total as the price of one.
 */
/** n things in a row, each with what it costs under it. */
const row=(n:number,name:Pic,each:string,total:string):Picture=>Array.from({length:n},(_,i)=>{const x=80+(i-(n-1)/2)*(132/n),w=Math.min(26,120/n);return [pic(`i${i}`,name,x,34,w),...(each?[card(`e${i}`,x,60,each,Math.min(30,126/n),15,'yellow',n>5?7:9)]:[])];}).flat().concat(total?[text('tot',80,83,total,10)]:[]);
const coins:Picture=Array.from({length:12},(_,i)=>dot(`c${i}`,25+i%6*22,12+Math.floor(i/6)*15,6,'yellow','$1'));
const boxes:Picture=['a','b','c','d'].flatMap((id,i)=>[box(id,23+i*38,67,34,40,'pale',undefined,{line:true,flat:true}),text(`n${id}`,23+i*38,44,'muffin',7.5)]);
const lesson:FlowLesson={
 can:'find the amount for one and say it with “per” or “each”',
 beats:[
  {k:'drag',say:'$12 buys 4 muffins. Share the coins fairly among them.',pic:[...boxes,...coins],move:coins.map(c=>c.id),into:{a:3,b:3,c:3,d:3},wrong:'Each muffin costs the same, so each box needs the same number of coins.',after:'Each muffin gets $3. The price is $3 per muffin.',hint:'Give one coin to each box, then go round again.'},
  {k:'slide',say:'5 pens cost $10. Slide to the price of one.',min:1,max:5,start:5,goal:2,pic:v=>row(5,'pencil',`$${v}`,`all five: $${5*v}`),off:v=>`At $${v} each, five would cost $${5*v}. They cost $10.`,after:'$10 shared by 5 pens is $2 per pen.',hint:'Five equal prices must add to $10.'},
  {k:'type',say:'6 buns cost $18. What is the price of 1 bun?',pic:row(6,'cake','','$18 altogether'),answer:'3',unit:'dollars',wrong:{'18':'$18 is for all six buns.','108':'One bun must cost less than six buns.','12':'Share the $18 into 6 equal parts.'},then:row(6,'cake','$3','$18 ÷ 6 = $3'),after:'$18 shared by 6 buns is $3 per bun.',hint:'Share $18 equally among 6.'},
  {k:'choose',story:'Kumar says, “6 pens cost $18, so one pen costs $108.”',say:'What went wrong?',pic:row(6,'pencil','','6 pens: $18'),options:[{t:'He multiplied, but should share',ok:true},{t:'He should take 6 from 18',why:'Each pen costs the same. We need 6 equal shares.'},{t:'Nothing is wrong',why:'Can one pen cost more than all six together?'}],then:row(6,'pencil','$3','$18 ÷ 6 = $3'),after:'One pen is one share of $18, so it is $3.',hint:'Is one pen dearer or cheaper than six pens?'},
  {k:'type',story:'A tap fills 40 litres in 5 minutes, steadily.',say:'How many litres per minute?',pic:row(5,'bottle','','40 litres in 5 minutes'),answer:'8',wrong:{'40':'40 litres is for all 5 minutes.','200':'One minute gives less water than 5 minutes.','35':'Share the water equally over the minutes.'},then:row(5,'bottle','8 L','40 ÷ 5 = 8'),after:'The rate is 8 litres per minute.',hint:'Share 40 litres over 5 minutes.'},
  {k:'tap',say:'Tap the pack with the cheaper pens.',pic:[card('a',44,32,'3 pens',58,24,'white',12),card('pa',44,60,'$6',58,24,'yellow',14),card('b',116,32,'5 pens',58,24,'white',12),card('pb',116,60,'$9',58,24,'yellow',14)],hit:['a','pa','b','pb'],ok:['b','pb'],wrong:'That pack costs less to pay, but has fewer pens. Find the price of one pen.',then:[card('a',44,32,'3 pens',58,24,'white',12),card('pa',44,60,'$2 each',58,24,'yellow',12),card('b',116,32,'5 pens',58,24,'white',12),card('pb',116,60,'$1.80 each',58,24,'lime',9.5)],after:'$1.80 per pen beats $2 per pen.',hint:'$6 ÷ 3 and $9 ÷ 5.'},
  {k:'many',say:'Tap every bag that costs $4 per kg.',cards:['2 kg for $8','4 kg for $12','5 kg for $20','3 kg for $12','8 kg for $4'],ok:[0,2,3],wrong:{1:'Share $12 over 4 kg. What does 1 kg cost?',4:'That is $4 for 8 kg, so 1 kg is much less than $4.'},after:'$8 ÷ 2, $20 ÷ 5 and $12 ÷ 3 all give $4 per kg.',hint:'Divide the dollars by the kilograms.'},
  {k:'type',story:'A printer prints 56 pages in 7 minutes.',say:'How many pages per minute?',pic:row(7,'book','','56 pages in 7 minutes'),answer:'8',wrong:{'56':'That is the total for 7 minutes.','49':'Share the pages over the minutes.','392':'One minute prints fewer pages than 7 minutes.'},after:'56 ÷ 7 = 8, so it prints 8 pages per minute.',hint:'Share 56 pages over 7 minutes.'},
  {k:'type',story:'Aisha runs 300 m in 60 seconds, at a steady speed.',say:'How many metres does she run per second?',pic:[pic('g','girl',40,44,44),card('d',108,30,'300 m',56,22,'white',12),card('t',108,60,'60 s',56,22,'white',12)],answer:'5',wrong:{'240':'Share the metres over the seconds.','300':'300 m is for all 60 seconds.','60':'That is the number of seconds.'},after:'300 ÷ 60 = 5, so she runs 5 m per second.',hint:'What happens in just 1 second?'},
 ],
 film:{scenes:[
  {say:'Two packs of yoghurt. Four cups for six dollars, or six cups for eight dollars.',pic:[card('a',44,32,'4 cups',58,24,'white',12),card('pa',44,60,'$6',58,24,'yellow',14),card('b',116,32,'6 cups',58,24,'white',12),card('pb',116,60,'$8',58,24,'yellow',14)]},
  {say:'Six dollars is cheaper than eight. But is it the better buy?',pic:[card('a',44,32,'4 cups',58,24,'white',12),card('pa',44,60,'$6',58,24,'yellow',14),card('b',116,32,'6 cups',58,24,'white',12),card('pb',116,60,'$8',58,24,'yellow',14)],then:row(4,'cup','','4 cups: $6')},
  {say:'To compare, find the price of just one. Share six dollars among four cups.',pic:row(4,'cup','','4 cups: $6'),then:row(4,'cup','$1.50','4 cups: $6')},
  {say:'So this pack is one dollar fifty per cup. Per means for each one.',pic:row(4,'cup','$1.50','4 cups: $6'),then:row(4,'cup','$1.50','$1.50 per cup')},
  {say:'Now eight dollars for six cups. How do we find one cup?',pic:row(6,'cup','','6 cups: $8'),ask:{options:['Eight divided by six','Eight times six','Eight take away six'],ok:0,no:{1:'That gives forty eight dollars for one cup. One must cost less than six.',2:'Every cup needs an equal share of the money.'}}},
  {say:'Each cup is about one dollar thirty three. The big pack wins!',pic:row(6,'cup','','6 cups: $8'),then:row(6,'cup','$1.33','about $1.33 each')},
  {say:'Litres per minute, dollars per kilogram: they all tell you about one.',pic:[card('a',80,26,'8 litres per minute',112,22,'sky',11),card('b',80,62,'$4 per kg',112,22,'yellow',11)],then:[card('a',80,26,'1 minute: 8 litres',112,22,'sky',11),card('b',80,62,'1 kg: $4',112,22,'yellow',11)]},
  {say:'So, to find a rate, how do you treat the total?',pic:row(5,'cup','','5 cups: $10'),ask:{options:['Share it equally','Keep it all'],ok:0,no:{1:'The total belongs to all of them. A rate is for just one.'}}},
  {say:'Share it equally. A rate is the amount for one.',pic:row(5,'cup','','5 cups: $10'),then:row(5,'cup','$2','$2 per cup')},
 ]},
};
export default lesson;
