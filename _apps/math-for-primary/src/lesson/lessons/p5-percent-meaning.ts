import {grid,pic,strip,text,frac} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,hundred,pbar,pickSquare} from './shared-percent';

/**
 * What percent means. The idea: per cent is "out of 100", so every score can be put on the same square of 100.
 * What children get wrong: reading the digits (0.4 as 4%), and comparing raw scores out of different wholes.
 */
const sq=(n:number,label:string,more:Picture=[]):Picture=>[...hundred(n),text('big',124,44,label,20,'orange'),...more];
const live=(v:number):Picture=>sq(v,`${v}%`,[text('sub',124,62,`${v} out of 100`,8)]);
const twin=(a:number,b:number,l:string,r:string):Picture=>[...hundred(a,{x:14,y:8,c:6,id:'l'}),...hundred(b,{x:86,y:8,c:6,id:'r',fill:'blue'}),text('lt',44,80,l,9),text('rt',116,80,r,9)];
const scores:Picture=[pic('m','boy',38,32,26),pic('s','girl',122,32,26),card('a',38,64,'18 out of 25',48),card('b',122,64,'70 out of 100',52)];
const lesson:FlowLesson={
 can:'say what a percentage means and use it to compare fairly',
 beats:[
  {k:'slide',say:'Slide until 35 out of the 100 squares are coloured.',min:0,max:100,start:0,goal:35,pic:live,off:v=>`That is ${v} out of 100. We want 35.`,after:'35 out of 100 has a short name: 35 per cent, written 35%.',hint:'One full column is 10 squares.'},
  {k:'slide',say:'Now colour exactly half of the square. Watch the percentage.',min:0,max:100,start:10,goal:50,pic:live,off:v=>v<50?'More squares are white than coloured. Keep going.':'That is past halfway.',after:'Half is 50 out of 100. So one half is 50%.',hint:'Half means 5 columns out of 10.'},
  {k:'choose',say:'3 out of 5 parts are coloured. What percentage is that?',pic:strip('s',20,45,120,34,5,3),options:[{t:'60%',ok:true},{t:'3%',why:'3% is only 3 tiny squares out of 100. Look how much is coloured.'},{t:'35%',why:'The digits 3 and 5 are not the percentage. How many out of 100 is each part?'}],then:sq(60,'60%',[text('sub',124,62,'3 out of 5',8)]),after:'Each fifth is 20 squares, so 3 fifths is 60 out of 100.',hint:'Cut 100 squares into 5 equal parts first.'},
  {k:'type',say:'Ravi got 9 out of 20. What percentage is that?',pic:strip('s',14,45,132,30,20,9),answer:'45',unit:'%',wrong:{'9':'That is out of 20. Make the whole 100 first.','90':'20 goes into 100 five times, not ten times.','11':'That is the number he missed. Make the whole 100 first.'},then:pbar(20,9,{0:'0',9:'9',20:'20'},{0:'0%',9:'45%',20:'100%'}),after:'20 marks become 100 when we times by 5. So 9 becomes 45.',hint:'20 times what makes 100?'},
  {k:'tap',say:'Which square shows 0.6? Tap it.',pic:pickSquare(60,6),hit:['a','b'],ok:['a'],wrong:'That one has 6 squares out of 100. That is 6 hundredths, not 6 tenths.',then:twin(60,6,'0.6 = 60%','0.06 = 6%'),after:'0.6 is 6 tenths, which is 60 hundredths. So 0.6 is 60%.',hint:'0.6 means 6 tenths. One tenth is a whole column.'},
  {k:'choose',story:'Mei says, “0.3 is the same as 3%.”',say:'What would you tell her?',pic:[pic('g','girl',34,45,40),text('q',104,50,'0.3 = 3% ?',18)],options:[{t:'0.3 is 30%',ok:true},{t:'Mei is right',why:'3% is 3 small squares. 0.3 is 3 whole columns. Are they the same?'},{t:'0.3 is 0.3%',why:'0.3% is less than one square. 0.3 is much more than that.'}],then:twin(30,3,'0.3 = 30%','3%'),after:'3 tenths is 30 hundredths, so 0.3 is 30%.',hint:'How many squares are in 3 columns?'},
  {k:'type',say:'Write 0.45 as a percentage.',pic:[text('n',80,54,'0.45',30)],answer:'45',unit:'%',wrong:{'4.5':'0.45 is 45 hundredths. How many squares is that?','450':'450 out of 100 would be more than the whole square.'},then:sq(45,'45%',[text('sub',124,62,'0.45',8)]),after:'0.45 is 45 hundredths, so it is 45%.',hint:'How many hundredths are in 0.45?'},
  {k:'choose',say:'Who did better? Aisha 21 out of 25, Ben 80%.',pic:[pic('g','girl',34,32,28),pic('b','boy',126,32,28),card('a',34,66,'21 out of 25',48),card('c',126,66,'80 out of 100',52)],options:[{t:'Aisha',ok:true},{t:'Ben',why:'80 is more than 21, but the tests are different sizes. Make both out of 100.'},{t:'They are equal',why:'Make Aisha’s test out of 100. Is it 80?'}],then:twin(84,80,'Aisha 84%','Ben 80%'),after:'21 out of 25 is 84 out of 100. Aisha scored a little more.',hint:'25 times 4 is 100. Do the same to 21.'},
  {k:'many',say:'Tap every card that means the same as 25%.',cards:['1/4','25/100','0.25','2.5','1/25'],ok:[0,1,2],wrong:{3:'2.5 is two and a half wholes. That is far more than one square.',4:'1 out of 25 is 4 out of 100.'},after:'One quarter, 25 hundredths and 0.25 are all 25%.',hint:'25% is 25 squares out of 100.'},
  {k:'type',story:'At a hawker stall, 14 of the 50 customers asked for extra chilli.',say:'What percentage asked for extra chilli?',pic:[...strip('s',14,48,132,26,50,14)],answer:'28',unit:'%',wrong:{'14':'That is out of 50. What would it be out of 100?','7':'Halving goes the wrong way. 50 needs to grow to 100.','72':'That is the customers who did not ask.'},after:'14 out of 50 is 28 out of 100, which is 28%.',hint:'50 doubled is 100.'},
 ],
 film:{scenes:[
  {say:'Ben got eighteen marks. Siti got seventy marks. So Siti did better. Or did she?',pic:scores},
  {say:'Look again. Ben’s quiz had only twenty five marks. Siti’s had one hundred.',pic:scores,then:[...grid('p',20,30,6,5,5,(c,r)=>c*5+4-r<18?'orange':'white'),...grid('q',78,15,6,10,10,c=>c<7?'blue':'white'),text('lt',35,73,'Ben: 18 of 25',8),text('rt',108,85,'Siti: 70 of 100',8)]},
  {say:'To be fair, stretch Ben’s quiz to one hundred marks. What does his eighteen become?',pic:[card('a',80,28,'18 out of 25',56),card('c',80,62,'? out of 100',56,17,'yellow')],ask:{options:['72','18','93'],ok:0,no:{1:'The whole quiz grows, so his marks must grow with it.',2:'That adds seventy five. Every group of twenty five must be scored the same way.'}}},
  {say:'Four lots of twenty five make one hundred, so four lots of eighteen. Seventy two!',pic:[card('a',80,28,'18 out of 25',56),card('c',80,62,'? out of 100',56,17,'yellow')],then:twin(72,70,'Ben 72','Siti 70')},
  {say:'Out of one hundred has its own name: per cent. Ben scored seventy two per cent.',pic:twin(72,70,'Ben 72','Siti 70'),then:sq(72,'72%')},
  {say:'So one little square is one per cent, and the whole square is one hundred per cent.',pic:sq(1,'1%'),then:sq(100,'100%')},
  {say:'Now a tricky one. Nought point four of the square. How many squares is that?',pic:sq(0,'0.4'),ask:{options:['40 squares','4 squares'],ok:0,no:{1:'Four squares are four hundredths. Nought point four is four tenths.'}}},
  {say:'Four tenths is four whole columns. That is forty squares, or forty per cent.',pic:sq(0,'0.4'),then:sq(40,'40%',[frac('f',124,66,4,10,8)])},
  {say:'Remember: per cent means out of one hundred.',pic:sq(40,'40%'),then:sq(100,'out of 100').map(s=>s.id==='big'?{...s,size:11}:s)},
 ]},
};
export default lesson;
