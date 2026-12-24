import {box,clock,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {jump,mark,t12,timeline,type Line} from './shared-data';

/**
 * Start, finish, how long. The idea: jump to the next whole hour first, then count on.
 * What children get wrong: they treat the clock like ordinary numbers (9:45 and 30 minutes is “9:75”).
 */
const h=(hh:number,mm=0)=>hh*60+mm;
/** 2:00 to 4:00, ten minutes to a tick. */
const day:Line={from:h(2),to:h(4),y:66,show:[h(2),h(3),h(4)]};
const face=(t:number):Picture=>clock('c',44,29,28,Math.floor(t/60),t%60);
const big=(t:number,label='now'):Picture=>[text('lab',116,18,label,8,'grey'),text('t',116,36,t12(t),18)];
/** The clock and the walker on the line, from the start time. */
const walk=(from:number,t:number,label?:string):Picture=>[...face(t),...big(t,label),...timeline('tl',day),mark('s',day,from,'green'),mark('w',day,t,'red'),...(t>from?[line('run',12+136*(from-day.from)/120,59,12+136*(t-day.from)/120,59,'orange',{w:2.4})]:[])];
const nine:Line={from:h(9),to:h(11),y:62,show:[h(9),h(10),h(11)]};
/** Two jumps: to the next hour, then on. Short jumps next to each other sit at two heights so their words stay apart. */
const two=(o:Line,a:number,mid:number,b:number,x:string,y:string,total=''):Picture=>{const px=(t:number)=>12+136*(t-o.from)/(o.to-o.from),tall=x&&y&&px(b)-px(a)<64,keep=(v:number)=>Math.min(143,Math.max(17,v)),gap=Math.max(0,34-(px(b)-px(a)))/2;const first=jump('j1',o,a,mid,x,tall?12:18).map(q=>tall&&q.id==='j1t'?{...q,x:Math.min(q.x,px(mid)-14)}:q);return [...timeline('tl',o),...first,...jump('j2',o,mid,b,y,tall?26:18,'blue'),mark('a',o,a,'green'),mark('m',o,mid,'ink',2.4),mark('b',o,b,'red'),text('ta',keep(px(a)-gap),19,t12(a),10,'green'),text('tb',keep(px(b)+gap),19,t12(b),10,'red'),...(total?[text('sum',80,86,total,9)]:[])];};
const bus:Line={from:h(1),to:h(3),y:62,show:[h(1),h(2),h(3)]};

const lesson:FlowLesson={
 can:'find when something starts, when it ends and how long it lasts',
 beats:[
  {k:'slide',say:'A show starts at 2:40. Slide to the next whole hour.',min:h(2,40),max:h(3,40),step:5,start:h(2,40),goal:h(3),pic:t=>walk(h(2,40),t),off:t=>t<h(3)?'Not at the hour yet. The long hand must reach 12.':'You went past 3:00. Come back to it.',after:'From 2:40 to 3:00 is 20 minutes.',hint:'The next whole hour is 3:00.'},
  {k:'slide',say:'The show lasts 35 minutes. Slide to when it ends.',min:h(2,40),max:h(3,40),step:5,start:h(2,40),goal:h(3,15),pic:t=>walk(h(2,40),t),off:t=>t===h(3)?'That is only 20 minutes. There are 15 more to go.':`That is ${t-h(2,40)} minutes. The show lasts 35.`,then:two(day,h(2,40),h(3),h(3,15),'20 min','15 min'),after:'20 minutes to 3:00, then 15 more. The show ends at 3:15.',hint:'First jump to 3:00. How many of the 35 are left?'},
  {k:'choose',story:'Ravi says 9:45 and 30 minutes is 9:75.',say:'What should he say?',pic:[...clock('c',80,45,36,9,45)],options:[{t:'10:15',ok:true},{t:'9:75 is fine',why:'The minute hand only counts up to 60. Then a new hour begins.'},{t:'10:75',why:'Only 30 minutes pass. Jump to 10:00 first.'}],then:two(nine,h(9,45),h(10),h(10,15),'15 min','15 min'),after:'15 minutes takes you to 10:00, then 15 more. That is 10:15.',hint:'How far is 9:45 from 10:00?'},
  {k:'type',say:'From 1:50 to 2:20. How many minutes is that?',pic:[...timeline('tl',bus),mark('a',bus,h(1,50),'green'),mark('b',bus,h(2,20),'red'),text('ta',68,42,'1:50',11,'green'),text('tb',104,42,'2:20',11,'red')],answer:'30',unit:'minutes',wrong:{'70':'An hour has 60 minutes, not 100. Jump to 2:00 first.','10':'That only takes you to 2:00. Keep going to 2:20.','20':'You also have the minutes before 2:00.'},then:two(bus,h(1,50),h(2),h(2,20),'10 min','20 min','10 + 20 = 30 minutes'),after:'10 minutes to 2:00, then 20 more. Altogether 30 minutes.',hint:'Stop at 2:00 on the way.'},
  {k:'tap',say:'Recess is 10:40 to 11:05. Which jump is 20 minutes?',pic:[...two({from:h(10),to:h(12),y:62,show:[h(10),h(11),h(12)]},h(10,40),h(11),h(11,5),'',''),box('p',49,32,28,12,'yellow','A',{size:8}),box('q',112,32,28,12,'sky','B',{size:8})],hit:['p','q'],ok:['p'],wrong:'B only goes from 11:00 to 11:05. Count its little marks.',after:'10:40 to 11:00 is 20 minutes. Then 5 more makes 25.',hint:'Which jump starts at 10:40?'},
  {k:'type',say:'Swimming starts at 3:25 and lasts 50 minutes. What minute does it end?',pic:[...clock('c',80,45,36,3,25)],answer:'15',unit:'past 4',wrong:{'75':'Past 60 minutes means a new hour.','25':'That would be a whole hour later, at 4:25.','35':'Jump to 4:00 first. How much of the 50 is left?'},then:two({from:h(3),to:h(5),y:62,show:[h(3),h(4),h(5)]},h(3,25),h(4),h(4,15),'35 min','15 min'),after:'35 minutes to 4:00, then 15 more. It ends at 4:15.',hint:'How many minutes from 3:25 to 4:00?'},
  {k:'choose',story:'A cake baked for 45 minutes and came out at 11:10.',say:'When did it go in?',pic:[pic('p','cake',34,42,40),...clock('c',112,45,34,11,10)],options:[{t:'10:25',ok:true},{t:'11:55',why:'It went in before it came out. Jump backwards.'},{t:'10:35',why:'From 11:10 back to 11:00 is only 10. You still need 35 more.'}],then:two({from:h(10),to:h(12),y:62,show:[h(10),h(11),h(12)]},h(10,25),h(11),h(11,10),'35 min','10 min'),after:'Jump back 10 to 11:00, then 35 more. It went in at 10:25.',hint:'Go back to 11:00 first.'},
  {k:'choose',say:'A class runs from 8:30 to 10:00. How long is it?',pic:[...timeline('tl',{from:h(8),to:h(10),y:58,show:[h(8),h(9),h(10)]}),mark('a',{from:h(8),to:h(10),y:58},h(8,30),'green'),mark('b',{from:h(8),to:h(10),y:58},h(10),'red'),text('ta',46,34,'8:30',12,'green'),text('tb',138,34,'10:00',12,'red')],options:[{t:'1 hour 30 minutes',ok:true},{t:'1 hour 70 minutes',why:'That took 830 from 1000. Clocks do not count in hundreds.'},{t:'2 hours',why:'From 8:00 to 10:00 is 2 hours, but the class starts later.'}],then:two({from:h(8),to:h(10),y:62,show:[h(8),h(9),h(10)]},h(8,30),h(9),h(10),'30 min','1 h'),after:'30 minutes to 9:00, then 1 hour to 10:00.',hint:'Jump to 9:00 first.'},
  {k:'many',say:'Tap every way that ends at 5:00.',cards:['4:35 and 25 min','4:15 and 55 min','3:45 and 1 h 15 min','4:50 and 50 min','4:05 and 55 min'],ok:[0,2,4],wrong:{1:'4:15 and 45 minutes reaches 5:00. 55 goes past.',3:'4:50 is only 10 minutes before 5:00.'},after:'Count how far each start is from 5:00.',hint:'How many minutes from each time to 5:00?'},
  {k:'type',story:'The MRT ride to East Coast takes 40 minutes. Mei gets on at 2:35.',say:'How many minutes past 3 does she arrive?',answer:'15',unit:'past 3',wrong:{'75':'Sixty minutes make the next hour.','25':'That is how long to 3:00. What is left of the 40?','5':'35 and 25 make 60. Then 15 of the 40 are left.'},then:two(day,h(2,35),h(3),h(3,15),'25 min','15 min'),after:'25 minutes to 3:00, then 15 more. She arrives at 3:15.',hint:'Jump to 3:00 first.'},
 ],
 film:{scenes:[
  {say:'Ben’s cartoon starts at 9:45 and runs for half an hour.',pic:[...clock('c',48,45,36,9,45),pic('b','boy',122,44,44)]},
  {say:'Ben adds 45 and 30, and says it ends at nine seventy five!',pic:[...clock('c',48,45,36,9,45),text('t',120,48,'9:75?',22,'red')]},
  {say:'But the long hand never shows 75. After 60, a new hour starts.',pic:clock('c',80,45,38,9,45),then:clock('c',80,45,38,10,0)},
  {say:'So jump to ten o’clock first. That is 15 minutes.',pic:[...timeline('tl',nine),mark('a',nine,h(9,45),'green'),mark('m',nine,h(9,45),'red'),text('ta',63,24,'9:45',10,'green')],then:[...timeline('tl',nine),...jump('j1',nine,h(9,45),h(10),'15 min',18),mark('a',nine,h(9,45),'green'),mark('m',nine,h(10),'red'),text('ta',63,24,'9:45',10,'green')]},
  {say:'Thirty minutes altogether, and 15 are used. Where does Ben finish?',pic:[...timeline('tl',nine),...jump('j1',nine,h(9,45),h(10),'15 min',18),mark('a',nine,h(9,45),'green'),mark('m',nine,h(10),'red')],ask:{options:['10:15','10:30','10:45'],ok:0,no:{1:'That would be 45 minutes after 9:45.',2:'That is a whole hour after 9:45.'}}},
  {say:'15 more takes you to quarter past ten.',pic:[...timeline('tl',nine),...jump('j1',nine,h(9,45),h(10),'15 min',18),mark('a',nine,h(9,45),'green'),mark('m',nine,h(10),'red')],then:two(nine,h(9,45),h(10),h(10,15),'15 min','15 min')},
  {say:'To find how long, do the same. From 9:50 to 10:20?',pic:[...timeline('tl',nine),mark('a',nine,h(9,50),'green'),mark('b',nine,h(10,20),'red'),text('ta',66,30,'9:50',10,'green'),text('tb',100,30,'10:20',10,'red')],ask:{options:['30 minutes','70 minutes'],ok:0,no:{1:'That counts an hour as one hundred minutes.'}}},
  {say:'10 minutes, then 20 minutes. Half an hour.',pic:[...timeline('tl',nine),mark('a',nine,h(9,50),'green'),mark('b',nine,h(10,20),'red'),text('ta',68.7,19,'9:50',10,'green'),text('tb',102.7,19,'10:20',10,'red')],then:two(nine,h(9,50),h(10),h(10,20),'10 min','20 min','10 + 20 = 30 minutes')},
  {say:'Remember: jump to the whole hour, then count on.',pic:[...timeline('tl',nine),text('ta',51.7,19,'9:35',10,'green'),text('tb',91.3,19,'10:10',10,'red')],then:two(nine,h(9,35),h(10),h(10,10),'25 min','10 min')},
 ]},
};
export default lesson;
