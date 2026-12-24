import {box,dot,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {boxed,on,ruler,square} from './shared-decimals';
import base from './p4s-dec-02';

/** Which decimal is bigger, for Primary 5. Compare from the left, one place at a time. */
const two=(a:number,b:number,ta:string,tb:string,mid=''):Picture=>[...square('a',18,6,56,a,100),...square('b',86,6,56,b,100,'orange'),text('ta',46,78,ta,13,'blue'),text('tb',114,78,tb,13,'orange'),...(mid?[text('mid',80,40,mid,14)]:[])];
const chip=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,34,18,'yellow',t,{size:11});
const slots=(p:Picture):Picture=>[...[35,80,125].map((x,i)=>box('z'+i,x,62,40,24,'pale','',{flat:true,line:true})),text('lo',35,86,'biggest',8),text('hi',125,86,'smallest',8),...p];
const lesson:FlowLesson={...base,
 can:'compare and order decimals by place value',
 beats:[
  {k:'slide',say:'Colour the second square to show 0.62.',min:30,max:80,start:40,goal:62,pic:v=>two(7*10,v,'0.7',(v/100).toFixed(2)),off:v=>`That is ${(v/100).toFixed(2)}. We want 0.62.`,then:two(70,62,'0.7','0.62','>'),after:'0.7 covers more than 0.62, though 0.62 has more digits.',hint:'6 strips and 2 tiny squares.'},
  {k:'choose',story:'Ravi says 0.129 is bigger than 0.2, because 129 is bigger than 2.',say:'What should he compare first?',pic:[text('a',42,54,'0.129',24,'blue'),text('b',122,54,'0.2',24,'orange')],options:[{t:'The tenths',ok:true},{t:'The thousandths',why:'That is the smallest place. Start at the left.'},{t:'The number of digits',why:'More digits does not mean bigger.'}],then:[...ruler('r',0,.3,2,{show:[0,10]}),dot('p',on(.129,0,.3),48,4,'blue'),dot('s',on(.2,0,.3),48,4,'orange'),text('x',on(.129,0,.3),28,'0.129',10,'blue'),text('y',on(.2,0,.3),28,'0.2',10,'orange')],after:'1 tenth is less than 2 tenths, so 0.129 < 0.2.',hint:'Compare the first place after the point.'},
  {k:'tap',say:'Compare 5.374 and 5.369. Tap the deciding digit of 5.374.',pic:boxed('5.374'),hit:['g0','g2','g3','g4'],ok:['g3'],wrong:{g0:'Both have 5 ones.',g2:'Both have 3 tenths.',g4:'Something decides before we reach the last place.'},then:boxed('5.374',3),after:'Hundredths: 7 beats 6, so 5.374 is bigger.',hint:'Compare from the left.'},
  {k:'choose',say:'Which is the smallest?',pic:[chip('p',35,45,'0.9'),chip('q',80,45,'0.89'),chip('s',125,45,'0.098')],options:[{t:'0.098',ok:true},{t:'0.9',why:'9 tenths is the most here.'},{t:'0.89',why:'8 tenths. One of these has no tenths.'}],after:'0.098 has 0 tenths.',hint:'Look at the tenths.'},
  {k:'drag',say:'Order them, biggest first.',pic:slots([chip('p',35,22,'3.06'),chip('q',80,22,'3.6'),chip('s',125,22,'3.56')]),move:['p','q','s'],into:{z0:['q'],z1:['s'],z2:['p']},wrong:'Compare the tenths: 0, 6 and 5.',then:slots([chip('q',35,62,'3.60'),chip('s',80,62,'3.56'),chip('p',125,62,'3.06'),text('ttl',80,24,'biggest first',11,'blue')]),after:'3.6, then 3.56, then 3.06.',hint:'Write each with 2 places.'},
  {k:'many',say:'Tap every number between 1.4 and 1.5.',cards:['1.45','1.05','1.409','1.54','1.499'],ok:[0,2,4],wrong:{1:'1.05 has 0 tenths.',3:'1.54 has 5 tenths and more.'},after:'They all start 1.4.',hint:'They need 4 tenths.'},
  {k:'type',say:'Largest digit for the box: 2.7□ < 2.76.',pic:[text('n',80,52,'2.7□ < 2.76',26)],answer:'5',wrong:{'6':'Then they would be equal.','9':'2.79 is bigger than 2.76.'},then:[text('n',80,52,'2.75 < 2.76',26)],after:'The box must be less than 6.',hint:'Compare hundredths.'},
  {k:'choose',story:'Three runners finish 100 m: Mei 15.4 s, Aisha 15.09 s, Siti 15.38 s.',say:'Who won? The smallest time wins.',pic:[pic('a','girl',34,38,24),pic('b','girl',80,38,24),pic('c','girl',126,38,24),text('ta',34,70,'15.4',11),text('tb',80,70,'15.09',11),text('tc',126,70,'15.38',11)],options:[{t:'Aisha',ok:true},{t:'Mei',why:'15.4 is 15.40, the longest time.'},{t:'Siti',why:'15.38 has 3 tenths. Someone has 0 tenths.'}],after:'15.09 is the smallest, so Aisha was fastest.',hint:'Smallest time wins.'},
  {k:'type',say:'Key in the biggest: 4.08, 4.8, 4.75.',pic:[chip('p',35,45,'4.08'),chip('q',80,45,'4.8'),chip('s',125,45,'4.75')],answer:'4.8',wrong:{'4.75':'4.8 is 4.80. Is 80 more than 75?','4.08':'It has no tenths.'},after:'8 tenths is the most.',hint:'Compare the tenths.'},
 ],
};
export default lesson;
