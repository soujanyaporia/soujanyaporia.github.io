import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square,sum} from './shared-decimals';
import base from './p4s-dec-05';

/** Decimals in columns, for Primary 5: points in one line, zeros in the gaps. */
const work=(a:string,b:string,op:'+'|'−',ans='',right=false):Picture=>sum(a,b,op,ans,{right,y:24});
const push=(k:number):Picture=>[line('guide',80,6,80,62,k===0?'green':'red',{dash:true,w:.7}),...work('5.4','3.47','+').map(s=>/^b/.test(s.id)?{...s,x:s.x+k*12}:s.id==='op'||s.id==='rule'?{...s,x:s.x-12,...(s.k==='line'?{x2:s.x2}:{})}:s)];
const adding=(v:number):Picture=>[...square('s',16,7,76,18+v,100,i=>i<18?'blue':'orange'),text('a',127,34,'0.18',16,'blue'),text('b',127,56,`+ ${(v/100).toFixed(2)}`,16,'orange')];
const lesson:FlowLesson={...base,
 can:'add and subtract decimals by lining up the points and regrouping',
 beats:[
  {k:'slide',say:'Slide 3.47 until the points line up.',min:0,max:2,start:0,goal:1,pic:v=>push(v-1),off:v=>v<1?'The points are not in one line yet.':'Too far. Go back.',after:'The 4 tenths now sit under the 4 tenths.',hint:'Put the point on the dashed line.'},
  {k:'slide',say:'Add 0.07 to 0.18 on the square.',min:0,max:20,start:2,goal:7,pic:adding,off:v=>`That adds ${(v/100).toFixed(2)}. We want 0.07.`,then:[...square('s',16,7,76,25,100,i=>i<18?'blue':'orange'),text('a',127,48,'0.25',20)],after:'8 and 7 hundredths make 15: 1 more tenth and 5 hundredths. So 0.25.',hint:'7 tiny squares.'},
  {k:'choose',story:'Ben works out 4.5 + 0.38 and gets 0.83.',say:'What went wrong?',pic:work('4.5','0.38','+','0.83',true),options:[{t:'He lined up the last digits',ok:true},{t:'He should take away',why:'The question has a plus sign.'},{t:'He should ignore the point',why:'The point shows what each digit is worth.'}],then:work('4.50','0.38','+','4.88'),after:'Lined up by the point: 4.88.',hint:'Should it be more than 4?'},
  {k:'type',say:'Work out 5.4 + 3.47.',pic:work('5.40','3.47','+'),answer:'8.87',wrong:{'4.01':'Line up the points, not the ends.','8.51':'The 4 is 4 tenths.'},then:work('5.40','3.47','+','8.87'),after:'8.87.',hint:'5.4 is 5.40.'},
  {k:'type',say:'Work out 1.2 − 0.45.',pic:work('1.20','0.45','−'),answer:'0.75',wrong:{'1.25':'Swap when the top digit is too small.','0.33':'1.2 is 1.20, not 0.12.'},then:work('1.20','0.45','−','0.75'),after:'Two swaps give 0.75.',hint:'1.2 is 1.20.'},
  {k:'type',say:'Work out 8 − 2.36.',pic:work('8.00','2.36','−'),answer:'5.64',wrong:{'6.36':'The 36 hundredths come out of one of the ones.','5.74':'Check the tenths after swapping.'},then:work('8.00','2.36','−','5.64'),after:'8 is 8.00, so 5.64.',hint:'Check by adding 2.36.'},
  {k:'tap',say:'Estimate 6.91 − 2.98. Tap the best one.',pic:[text('a',80,26,'6.91 − 2.98',20),box('x',32,62,40,24,'white','10',{size:14,line:true}),box('y',80,62,40,24,'white','4',{size:14,line:true}),box('z',128,62,40,24,'white','0.4',{size:14,line:true})],hit:['x','y','z'],ok:['y'],wrong:{x:'That adds them.',z:'7 take away 3 is much more than 0.4.'},after:'7 − 3 = 4.',hint:'Round each to a whole.'},
  {k:'type',say:'Work out 6.91 − 2.98.',pic:work('6.91','2.98','−'),answer:'3.93',wrong:{'4.07':'Take the bottom digit from the top, after swapping.','4.93':'One of the ones was swapped away.'},then:work('6.91','2.98','−','3.93'),after:'3.93, close to the estimate 4.',hint:'Swap twice.'},
  {k:'type',story:'Aisha saves $12.50. She buys a book for $7.85.',say:'How much money is left, in dollars?',pic:[box('a',44,45,60,36,'lime','$12.50',{size:14}),box('b',116,45,60,36,'sky','$7.85',{size:14})],answer:'4.65',unit:'dollars',wrong:{'5.35':'Swap before you take away.','20.35':'She spends, so take away.'},then:work('12.50','7.85','−','4.65'),after:'$4.65 is left.',hint:'12.50 − 7.85.'},
 ],
};
export default lesson;
