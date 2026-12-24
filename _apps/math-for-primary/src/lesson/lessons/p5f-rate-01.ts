import {box,dot,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-rate-01';
import {card,pbar} from './shared-percent';

/** Foundation twin of p5s-rate-01: the same film, with gentler steps on a bar of equal shares. */
const share=(n:number,total:string,one:string):Picture=>pbar(n,1,{[n]:total,...(one?{1:one}:{})},{0:'0',1:'1',[n]:String(n)});
const lesson:FlowLesson={
 ...base,
 can:'find the price or amount for one',
 beats:[
  {k:'slide',say:'4 tickets cost $24. Slide to the price of 1.',min:1,max:10,start:2,goal:6,pic:v=>[...Array.from({length:4},(_,i)=>[pic(`t${i}`,'ticket',29+i*34,32,28),card(`e${i}`,29+i*34,58,`$${v}`,30,15,'yellow',9)]).flat(),text('tot',80,82,`four tickets: $${4*v}`,10)],off:v=>`At $${v} each, 4 tickets cost $${4*v}. They cost $24.`,after:'$24 shared by 4 tickets is $6 per ticket.',hint:'Four equal prices must make $24.'},
  {k:'tap',say:'3 kg of rice costs $9. Tap the share for 1 kg.',pic:share(3,'$9',''),hit:['b0','bT3'],ok:['b0'],wrong:{bT3:'$9 is the price of all 3 kg.'},then:share(3,'$9','$3'),after:'Each of the 3 equal parts is 1 kg, worth $3.',hint:'One kilogram is one of the equal parts.'},
  {k:'type',say:'5 kg of oranges cost $20. Price per kg?',pic:share(5,'$20','?'),answer:'4',unit:'dollars',wrong:{'20':'$20 is for all 5 kg.','100':'1 kg must cost less than 5 kg.','15':'Share $20 into 5 equal parts.'},then:share(5,'$20','$4'),after:'$20 ÷ 5 = $4, so it is $4 per kg.',hint:'Share $20 into 5 equal parts.'},
  {k:'choose',story:'Zara says, “5 kg cost $20, so 1 kg costs 25 cents.”',say:'What went wrong?',pic:share(5,'$20','?'),options:[{t:'She shared kilograms by dollars',ok:true},{t:'She should multiply 20 by 5',why:'1 kg must cost less than 5 kg.'},{t:'Nothing is wrong',why:'At 25 cents each, would 5 kg cost $20?'}],then:share(5,'$20','$4'),after:'Share the dollars over the kilograms: $20 ÷ 5 = $4.',hint:'Price per kg: the dollars are what we share.'},
  {k:'drag',say:'$8 buys 4 buns. Share the coins fairly.',pic:[...[0,1,2,3].flatMap(i=>[box(`z${i}`,23+i*38,64,34,40,'pale',undefined,{line:true,flat:true}),text(`n${i}`,23+i*38,39,'bun',8)]),...Array.from({length:8},(_,i)=>dot(`c${i}`,27+i*15.2,18,6.4,'yellow','$1'))],move:['c0','c1','c2','c3','c4','c5','c6','c7'],into:{z0:2,z1:2,z2:2,z3:2},wrong:'Every bun costs the same, so every box needs the same number of coins.',after:'$8 shared by 4 buns is $2 per bun.',hint:'Give one coin to each box, then go round again.'},
  {k:'type',say:'A hose gives 30 litres in 6 minutes. Litres per minute?',pic:share(6,'30 L','?'),answer:'5',wrong:{'30':'30 litres takes all 6 minutes.','24':'Share the litres over the minutes.','180':'One minute gives less than 6 minutes.'},then:share(6,'30 L','5 L'),after:'30 ÷ 6 = 5, so it gives 5 litres per minute.',hint:'What comes out in 1 minute?'},
  {k:'tap',say:'Tap the box where each egg costs less.',pic:[card('a',44,32,'6 eggs',58,24,'white',12),card('pa',44,60,'$3',58,24,'yellow',14),card('b',116,32,'10 eggs',58,24,'white',12),card('pb',116,60,'$4',58,24,'yellow',14)],hit:['a','pa','b','pb'],ok:['b','pb'],wrong:'That box costs less to pay, but has fewer eggs. Find the price of one egg.',then:[card('a',44,32,'6 eggs',58,24,'white',12),card('pa',44,60,'50¢ each',58,24,'yellow',11),card('b',116,32,'10 eggs',58,24,'white',12),card('pb',116,60,'40¢ each',58,24,'lime',11)],after:'40 cents per egg beats 50 cents per egg.',hint:'$3 is 300 cents.'},
  {k:'many',say:'Tap every one that is $5 per kg.',cards:['2 kg for $10','5 kg for $5','4 kg for $20','3 kg for $15','10 kg for $2'],ok:[0,2,3],wrong:{1:'$5 for 5 kg is $1 per kg.',4:'$2 for 10 kg is much less than $5 per kg.'},after:'Dollars shared by kilograms gives $5 each time.',hint:'Divide the dollars by the kilograms.'},
  {k:'type',story:'A baker makes 72 buns in 8 minutes.',say:'How many buns per minute?',pic:share(8,'72 buns','?'),answer:'9',wrong:{'72':'That is for all 8 minutes.','64':'Share the buns over the minutes.','8':'8 is the number of minutes.'},then:share(8,'72 buns','9'),after:'72 ÷ 8 = 9, so it is 9 buns per minute.',hint:'Share 72 into 8 equal parts.'},
  {k:'type',story:'A cyclist at East Coast Park rides 800 m in 4 minutes, steadily.',say:'How many metres per minute?',pic:share(4,'800 m','?'),answer:'200',wrong:{'800':'800 m takes all 4 minutes.','3200':'In 1 minute she rides less far.','796':'Share the metres into 4 equal parts.'},then:share(4,'800 m','200 m'),after:'800 ÷ 4 = 200, so she rides 200 m per minute.',hint:'Share 800 into 4 equal parts.'},
 ],
};
export default lesson;
