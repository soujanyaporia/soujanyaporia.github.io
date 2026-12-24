import {box} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths,tray} from './shared-fractionsb';
import base from './p5s-frac-05';

/**
 * A fraction, many times (foundation). The idea: lots of the same piece only change how many pieces you have.
 * Full wholes are then counted off. What children get wrong: 3 × 2/7 = 6/21.
 */
const LOT:Paint[]=['orange','sky','lime','pink','purple','teal','yellow','grey'];
const lots=(v:number,top:number,den:number,words:string,bars:number):Picture=>[...tray('t',30,den,v*top,{bars,h:26,fill:k=>LOT[Math.floor(k/top)%LOT.length]}),...maths('e',80,68,words,12)];
const lesson:FlowLesson={
 ...base,
 can:'multiply a fraction by a whole number and write it as a mixed number',
 beats:[
  {k:'slide',say:'Each plate has 1/4 of a pie. Slide to 3 plates.',min:0,max:6,start:1,goal:3,pic:v=>lots(v,1,4,`${v} × 1/4`,2),off:v=>v<3?'Not enough plates yet.':'That is more than 3 plates.',then:lots(3,1,4,'3 × 1/4 = 3/4',2),after:'3 lots of 1 quarter is 3 quarters.',hint:'Count the coloured pieces.'},
  {k:'slide',say:'Now lots of 2/5. Fill exactly 2 wholes.',min:1,max:7,start:1,goal:5,pic:v=>lots(v,2,5,`${v} × 2/5`,3),off:v=>v<5?'The second bar is not full yet.':'Now it spills into a third bar.',then:lots(5,2,5,'5 × 2/5 = 10/5 = 2',3),after:'10 fifths make exactly 2 wholes.',hint:'2 wholes hold 10 fifths.'},
  {k:'type',say:'What is 4 × 2/5? Give it as a fraction.',pic:maths('q',80,45,'4 × 2/5 = ?',20),answer:'8/5',wrong:{'8/20':'The pieces are still fifths. Do not multiply the 5.','6/5':'4 lots means times 4, not plus 4.','2/20':'Taking more lots makes the amount bigger.'},then:lots(4,2,5,'4 × 2/5 = 8/5 = 1_3/5',2),after:'8 fifths is 1 whole and 3 fifths.',hint:'4 lots of 2 fifths.'},
  {k:'choose',story:'Devi says 3 × 2/7 = 6/21.',say:'What went wrong?',pic:maths('q',80,45,'3 × 2/7 = 6/21',19),options:[{t:'She multiplied the bottom too',ok:true},{t:'She should add 3 and 2',why:'3 lots means 3 times.'},{t:'The answer must be whole',why:'3 lots of 2 sevenths need not make a whole.'}],then:lots(3,2,7,'3 × 2/7 = 6/7',1),after:'Three lots of 2 sevenths are 6 sevenths.',hint:'Did the pieces change size?'},
  {k:'type',say:'7 × 1/3 is how many thirds?',pic:maths('q',80,45,'7 × 1/3 = ?/3',20),answer:'7',wrong:{'21':'Do not multiply by the 3. It names the piece.','8':'7 lots means 7 times 1, not plus 1.','1':'Each lot is 1 third. There are 7 lots.'},then:lots(7,1,3,'7 × 1/3 = 7/3 = 2_1/3',3),after:'7 thirds make 2 wholes and 1 third.',hint:'Each lot is one third.'},
  {k:'drag',say:'Drag each mixed number to its working.',pic:[...[['5 × 2/3',30],['3 × 3/4',80],['7 × 1/2',130]].flatMap(([t,x],i)=>[...maths(`l${i}`,x as number,13,t as string,10),box(`z${i}`,x as number,39,40,28,'pale','',{flat:true,line:true})]),box('a',30,76,30,19,'yellow','3 1/2',{size:9}),box('b',80,76,30,19,'yellow','3 1/3',{size:9}),box('c',130,76,30,19,'yellow','2 1/4',{size:9})],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Count the pieces first, then see how many wholes they make.',after:'10 thirds is 3 1/3, 9 quarters is 2 1/4 and 7 halves is 3 1/2.',hint:'5 lots of 2 thirds is how many thirds?'},
  {k:'choose',say:'Which is 3 × 5/4?',pic:maths('q',80,45,'3 × 5/4 = ?',20),options:[{t:'3 3/4',ok:true},{t:'15/12',why:'That is only 5/4 again. The bottom stays 4.'},{t:'3 5/4',why:'That is 3 wholes and more. Count 3 lots of 5 quarters.'},{t:'8/4',why:'3 lots means times 3, not plus 3.'}],then:lots(3,5,4,'3 × 5/4 = 15/4 = 3_3/4',4),after:'15 quarters is 3 wholes and 3 quarters.',hint:'3 lots of 5 quarters.'},
  {k:'many',say:'Tap every answer that is exactly 2.',cards:['4 × 1/2','6 × 1/3','8 × 1/2','3 × 2/3','5 × 2/6'],ok:[0,1,3],wrong:{2:'8 halves make 4 wholes.',4:'5 × 2/6 is 10 sixths, less than 2.'},after:'2 is 4 halves, 6 thirds or 12 sixths.',hint:'How many pieces make 2 wholes?'},
  {k:'type',story:'A baker uses 3/8 kg of flour for one loaf of bread.',say:'How many kilograms for 4 loaves? Key in one fraction.',pic:maths('q',80,45,'4 × 3/8 = ?',20),answer:'3/2',wrong:{'12/32':'The eighths stay eighths.','7/8':'4 loaves means times 4, not plus 4.','12':'12 is the number of eighths. How many kilograms is that?'},then:lots(4,3,8,'4 × 3/8 = 12/8 = 1_1/2',2),after:'12 eighths is 1 1/2 kg.',hint:'4 lots of 3 eighths, then count the wholes.'},
  {k:'choose',story:'Siti walks 3/10 km to school. She walks there and back for 5 days.',say:'How far does she walk in all?',options:[{t:'3 km',ok:true},{t:'1 1/2 km',why:'That is one way only for 5 days. She also walks back.'},{t:'3/10 km',why:'That is one trip. There are many trips.'}],pic:maths('q',80,45,'3/10 km each way',16),then:maths('q',80,45,'10 × 3/10 = 30/10 = 3',14),after:'10 trips of 3/10 km make 30 tenths: 3 km.',hint:'How many trips are there in 5 days?'},
 ],
};
export default lesson;
