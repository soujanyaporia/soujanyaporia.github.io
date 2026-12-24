import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,hundred,pbar} from './shared-percent';

/**
 * Find 1% or 10% first. The idea: share the whole amount over the hundred square, so each square has its share.
 * What children get wrong: giving the percentage as the answer, or taking it away from the amount.
 */
const fmt=(n:number)=>Math.round(n*100)/100;
/** 300 seats shared over 100 squares. */
const seats=(v:number,note=true):Picture=>[...hundred(v,{fill:'red'}),text('a',124,22,'300 seats',9),text('p',124,46,`${v}%`,18,'red'),...(note?[text('s',124,66,`= ${fmt(3*v)} seats`,10)]:[])];
const tens=(whole:number,on:number,label=true):Picture=>pbar(10,on,{0:'0',10:String(whole),...(label&&on>0&&on<10?{[on]:String(fmt(whole*on/10))}:{})},{0:'0%',10:'100%',...(on>0&&on<10?{[on]:`${on*10}%`}:{})});
const lesson:FlowLesson={
 can:'find any percentage of an amount by finding 1% or 10% first',
 beats:[
  {k:'slide',say:'300 seats share 100 squares. Slide to colour 1%.',min:0,max:30,start:10,goal:1,pic:v=>seats(v),off:v=>`That is ${v}%. Colour just one square.`,after:'Each square gets 3 seats. So 1% of 300 is 3.',hint:'1% is one square.'},
  {k:'slide',say:'Now find 15% of the 300 seats.',min:0,max:40,start:1,goal:15,pic:v=>seats(v),off:v=>`That is ${v}%. We want 15%.`,after:'15 squares with 3 seats each: 15% of 300 is 45.',hint:'Each square is 3 seats.'},
  {k:'type',say:'What is 1% of 700 beads?',pic:[...hundred(1,{fill:'red'}),text('a',124,48,'700 beads',10)],answer:'7',wrong:{'1':'1 is the percentage. Share 700 over 100 squares.','70':'70 is 10%. One square is ten times smaller.'},then:[...hundred(1,{fill:'red'}),text('a',124,40,'1% = 7',12,'red'),text('s',124,60,'700 ÷ 100',9)],after:'700 shared over 100 squares gives 7 each.',hint:'Share 700 into 100 equal parts.'},
  {k:'type',say:'1% of 200 is 2. What is 7% of 200?',pic:[...hundred(7,{fill:'red'}),text('a',124,48,'200 in all',10)],answer:'14',wrong:{'7':'7 is the number of squares. Each square holds 2.','140':'That is 70%. Only 7 squares are coloured.','193':'That takes 7 away from 200.'},then:[...hundred(7,{fill:'red'}),text('a',124,40,'7% = 14',13,'red'),text('s',124,60,'7 × 2',9)],after:'7 lots of 2 make 14.',hint:'7 squares, 2 in each.'},
  {k:'type',say:'10% of 90 is 9. What is 30% of 90?',pic:tens(90,3,false),answer:'27',wrong:{'30':'30 is the percentage, not the amount.','60':'That takes 30 away from 90.','3':'3 is the number of tenths. Each tenth is 9.'},then:tens(90,3),after:'Three tenths of 90: three lots of 9 make 27.',hint:'How many lots of 10% is 30%?'},
  {k:'choose',story:'Jun finds 20% of 150. He writes 130.',say:'What went wrong?',pic:tens(150,2,false),options:[{t:'He took 20 away from 150',ok:true},{t:'He should write 20',why:'20 is the percentage. The amount is 20 out of every 100 of 150.'},{t:'Nothing is wrong',why:'130 is most of the bar. Is 20% most of the bar?'}],then:tens(150,2),after:'10% of 150 is 15, so 20% is 30.',hint:'How big is 20% on the bar?'},
  {k:'drag',say:'The whole is 400. Drag each amount to its percentage.',pic:[card('p',30,66,'',40,32,'pale'),card('q',80,66,'',40,32,'pale'),card('r',130,66,'',40,32,'pale'),text('tp',30,44,'1%',11,'red'),text('tq',80,44,'10%',11,'red'),text('tr',130,44,'7%',11,'red'),card('a',30,17,'40',28),card('b',80,17,'28',28),card('c',130,17,'4',28)],move:['a','b','c'],into:{p:['c'],q:['a'],r:['b']},wrong:'Start with 1%: share 400 into 100 parts.',after:'1% of 400 is 4. So 7% is 28, and 10% is 40.',hint:'400 ÷ 100 gives 1%.'},
  {k:'many',say:'Tap every one that equals 12.',cards:['10% of 120','1% of 1,200','12% of 100','12% of 50','20% of 60'],ok:[0,1,2,4],wrong:{3:'50 is half of 100, so 12% of it is only half of 12.'},after:'Different percentages of different amounts can give the same answer.',hint:'Find 1% or 10% of each amount first.'},
  {k:'type',story:'A school has 600 pupils. 45% of them walk to school.',say:'How many pupils walk?',pic:tens(600,0),answer:'270',wrong:{'45':'45 is the percentage. There are 600 pupils.','240':'That is 40%. There is 5% more.','555':'That takes 45 away from 600.','330':'That is the number who do not walk.'},then:pbar(20,9,{0:'0',9:'270',20:'600'},{0:'0%',9:'45%',20:'100%'}),after:'40% is 240 and 5% is 30, so 270 pupils walk.',hint:'10% of 600 is 60.'},
 ],
 film:{scenes:[
  {say:'A theatre has four hundred seats. Thirteen per cent are saved for guests.',pic:[pic('g','girl',30,48,40),card('s',108,30,'400 seats',60,22,'white',12),card('p',108,62,'13% saved',66,22,'yellow',11)]},
  {say:'Thirteen seats? Think of the hundred square.',pic:[card('s',80,28,'400 seats',60,22,'white',12),card('p',80,62,'13% saved',66,22,'yellow',11)],then:[...hundred(0),text('a',124,48,'400 seats',10)]},
  {say:'Four hundred seats share the hundred squares. How many seats sit in one square?',pic:[...hundred(0),text('a',124,48,'400 seats',10)],ask:{options:['4','1','40'],ok:0,no:{1:'That would only use one hundred seats.',2:'Forty in every square would be four thousand seats.'}}},
  {say:'Four! So one per cent of four hundred is four seats.',pic:[...hundred(0),text('a',124,48,'400 seats',10)],then:[...hundred(1),text('a',124,48,'1% = 4',14,'orange')]},
  {say:'Now thirteen per cent: thirteen squares. How many seats?',pic:[...hundred(13),text('a',124,48,'1% = 4',14,'orange')],ask:{options:['52','13','17'],ok:0,no:{1:'Thirteen squares, and each one holds four.',2:'Each of the thirteen squares holds four, so multiply.'}}},
  {say:'Thirteen lots of four is fifty two seats.',pic:[...hundred(13),text('a',124,48,'1% = 4',14,'orange')],then:[...hundred(13),text('a',124,40,'13% = 52',14,'orange'),text('s',124,60,'13 × 4',9)]},
  {say:'For thirty per cent, ten per cent is quicker: forty seats, then three lots.',pic:pbar(10,1,{0:'0',1:'40',10:'400'},{0:'0%',1:'10%',10:'100%'}),then:pbar(10,3,{0:'0',3:'120',10:'400'},{0:'0%',3:'30%',10:'100%'})},
  {say:'Remember: find one per cent or ten per cent, then multiply.',pic:[...hundred(1),box('m',124,48,48,20,'white','1% first',{size:11,line:true})],then:[...hundred(10),box('m',124,48,48,20,'white','10% first',{size:10,line:true})]},
 ]},
};
export default lesson;
