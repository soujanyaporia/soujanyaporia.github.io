import {box,dot,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {on,ruler,square} from './shared-decimals';

/**
 * Which decimal is bigger? The idea: line the digits up by place and compare from the left, tenths first.
 * What children get wrong: 0.35 > 0.4 "because 35 is more than 4".
 */
const two=(a:number,b:number,ta:string,tb:string,mid=''):Picture=>[...square('a',18,6,56,a,100),...square('b',86,6,56,b,100,'orange'),text('ta',46,78,ta,13,'blue'),text('tb',114,78,tb,13,'orange'),...(mid?[text('mid',80,40,mid,14)]:[])];
/** Two numbers one above the other, digit under digit. */
const lined=(a:string,b:string,hot=-1,zero=false):Picture=>{const n=Math.max(a.length,b.length),x=(i:number)=>80+(i-(n-1)/2)*22,row=(id:string,s:string,y:number)=>[...s.padEnd(n,zero?'0':' ')].map((d,i)=>d==='.'?text(`${id}${i}`,x(i),y+6,'.',22):box(`${id}${i}`,x(i),y,19,24,i===hot?'yellow':'white',d.trim(),{size:17,line:true,flat:true,ink:i>=s.length?'grey':'ink'}));return [...row('a',a,30),...row('b',b,60)];};
const slots=(p:Picture,under=true):Picture=>[...[35,80,125].map((x,i)=>box('z'+i,x,62,38,24,'pale','',{flat:true,line:true})),...(under?[text('lo',35,86,'smallest',8),text('hi',125,86,'biggest',8)]:[]),...p];
const chip=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,30,18,'yellow',t,{size:11});
const lesson:FlowLesson={
 can:'tell which decimal is bigger, even when it looks shorter',
 beats:[
  {k:'slide',say:'The first square shows 0.4. Colour 0.35 on the second.',min:0,max:60,start:10,goal:35,pic:v=>two(40,v,'0.4',(v/100).toFixed(2)),off:v=>`That is ${(v/100).toFixed(2)}. We want 0.35.`,then:two(40,35,'0.4','0.35','>'),after:'0.4 colours more than 0.35, even though 0.35 looks longer.',hint:'3 full strips and 5 tiny squares.'},
  {k:'slide',say:'Now colour until the second square matches 0.4.',min:30,max:50,start:35,goal:40,pic:v=>two(40,v,'0.4',(v/100).toFixed(2)),off:v=>v<40?'Not quite a match yet. Colour more.':'Too much now. Colour less.',then:two(40,40,'0.4','0.40','='),after:'0.4 and 0.40 are the same. A 0 at the end changes nothing.',hint:'Make 4 full strips.'},
  {k:'choose',story:'Jun says, “0.35 is bigger than 0.4, because 35 is bigger than 4.”',say:'Which digit should Jun look at first?',pic:lined('0.35','0.4'),options:[{t:'The tenths digit',ok:true},{t:'The last digit',why:'The last digit is worth the least. Start with the biggest place.'},{t:'How many digits',why:'More digits does not mean more. You saw it on the squares.'}],then:lined('0.35','0.4',2),after:'Tenths first: 3 tenths is less than 4 tenths, so 0.35 < 0.4.',hint:'Start at the left.'},
  {k:'tap',say:'Which place decides? Tap a digit in that column.',pic:lined('4.72','4.68'),hit:['a0','a2','a3','b0','b2','b3'],ok:['a2','b2'],wrong:{a0:'Both have 4 ones. That does not decide it.',b0:'Both have 4 ones. That does not decide it.',a3:'Look further left first.',b3:'Look further left first.'},then:lined('4.72','4.68',2),after:'Ones match. Tenths: 7 beats 6. So 4.72 is bigger.',hint:'Go from the left until the digits differ.'},
  {k:'choose',say:'Which is bigger?',pic:lined('2.09','2.1'),options:[{t:'2.1',ok:true},{t:'2.09',why:'Compare the tenths: 0 tenths against 1 tenth.'},{t:'They are equal',why:'2.1 is 2.10. Is 10 hundredths the same as 9 hundredths?'}],then:lined('2.09','2.10',2),after:'1 tenth beats 0 tenths, so 2.1 is bigger than 2.09.',hint:'Compare the first place after the point.'},
  {k:'many',say:'Tap every number bigger than 0.5.',cards:['0.48','0.6','0.51','0.499','0.50'],ok:[1,2],wrong:{0:'4 tenths is less than 5 tenths.',3:'Look at the tenths first: only 4.',4:'0.50 is exactly 0.5, not bigger.'},after:'Only tenths of 5 or more can reach past 0.5.',hint:'Look at the tenths digit first.'},
  {k:'drag',say:'Put them in order, smallest first.',pic:slots([chip('p',35,22,'0.7'),chip('q',80,22,'0.65'),chip('s',125,22,'0.07')]),move:['p','q','s'],into:{z0:['s'],z1:['q'],z2:['p']},wrong:'Compare tenths first: 7, 6 and 0.',then:[...ruler('r',0,1,1,{y:52,show:'all'}),dot('a',on(.07,0,1),45,4,'blue'),dot('b',on(.65,0,1),45,4,'orange'),dot('c',on(.7,0,1),45,4,'red'),text('ta',on(.07,0,1),30,'0.07',9,'blue'),text('tb',on(.65,0,1),18,'0.65',9,'orange'),text('tc',on(.7,0,1),34,'0.7',9,'red')],after:'On the line, further right means bigger: 0.07, then 0.65, then 0.7.',hint:'0.07 has no tenths at all.'},
  {k:'choose',say:'Which is the biggest?',pic:[chip('p',35,45,'1.3'),chip('q',80,45,'1.25'),chip('s',125,45,'1.09')],options:[{t:'1.3',ok:true},{t:'1.25',why:'Both have 1 one. Now compare the tenths.'},{t:'1.09',why:'Its tenths digit is 0.'}],after:'The ones are all 1, and 3 tenths is the most.',hint:'Compare the tenths.'},
  {k:'choose',say:'Which is the smallest?',pic:[chip('p',35,45,'3.2'),chip('q',80,45,'3.02'),chip('s',125,45,'3.19')],options:[{t:'3.02',ok:true},{t:'3.2',why:'3.2 has 2 tenths. One of these has fewer.'},{t:'3.19',why:'3.19 has 1 tenth. One of these has none.'}],after:'3.02 has 0 tenths, so it is the smallest.',hint:'Look for the fewest tenths.'},
  {k:'type',say:'Which digit can go in the box to make this true? Largest one.',pic:[text('n',80,52,'0.4□ < 0.46',26)],answer:'5',wrong:{'6':'Then both would be 0.46, which is not smaller.','9':'0.49 is more than 0.46.','0':'0 works, but a bigger digit also works.'},then:[text('n',80,52,'0.45 < 0.46',26)],after:'The tenths match, so the hundredths digit must be less than 6.',hint:'The tenths are both 4.'},
  {k:'choose',story:'At sports day, Ben jumps 1.45 m, Aisha jumps 1.5 m and Ravi jumps 1.05 m.',say:'Who jumped farthest?',pic:[pic('a','boy',34,38,24),pic('b','girl',80,38,24),pic('c','boy',126,38,24),text('ta',34,70,'1.45',11),text('tb',80,70,'1.5',11),text('tc',126,70,'1.05',11)],options:[{t:'Aisha',ok:true},{t:'Ben',why:'1.45 has 4 tenths. 1.5 has 5 tenths.'},{t:'Ravi',why:'1.05 has no tenths at all.'}],then:lined('1.45','1.50',2),after:'1.5 is 1.50, which is more than 1.45.',hint:'Give each number two decimal places.'},
 ],
 film:{scenes:[
  {say:'Mei and Jun each have a ribbon. Whose is longer?',pic:[box('a',69,32,100,12,'blue',undefined,{flat:true}),box('b',62.75,62,87.5,12,'orange',undefined,{flat:true}),text('na',9,35,'Mei',8),text('nb',9,65,'Jun',8),text('ta',136,35,'0.4 m',9,'blue'),text('tb',124,65,'0.35 m',9,'orange')]},
  {say:'Jun says his is longer, because thirty-five is more than four. Do you agree?',pic:[text('a',42,54,'0.4',30,'blue'),text('b',114,54,'0.35',30,'orange')],ask:{options:['No','Yes'],ok:0,no:{1:'Look at the ribbons again. Which one reached further?'}}},
  {say:'Cut a square into a hundred tiny parts. Zero point four fills four whole strips.',pic:two(0,0,'0.4','0.35'),then:two(40,0,'0.4','0.35')},
  {say:'Zero point three five fills only three strips and half of the next one.',pic:two(40,0,'0.4','0.35'),then:two(40,35,'0.4','0.35')},
  {say:'Zero point four is bigger. A longer number is not always a bigger one.',pic:two(40,35,'0.4','0.35'),then:two(40,35,'0.4','0.35','>')},
  {say:'Without squares, line the digits up, point under point.',pic:[text('a',42,54,'0.4',30,'blue'),text('b',114,54,'0.35',30,'orange')],then:lined('0.4','0.35')},
  {say:'You can put a zero on the end of zero point four. Does that change it?',pic:lined('0.4','0.35'),ask:{options:['No, it is the same','Yes, it gets bigger'],ok:0,no:{1:'Forty tiny squares or four strips: they cover the same amount.'}}},
  {say:'Same amount. Now compare from the left: ones match, then tenths: four beats three.',pic:lined('0.40','0.35'),then:lined('0.40','0.35',2)},
  {say:'Now two point zero nine and two point one. Which is bigger?',pic:lined('2.09','2.1'),ask:{options:['2.1','2.09'],ok:0,no:{1:'Look at the tenths. One number has none at all.'}}},
  {say:'Two point one. Start at the left, and stop at the first place that is different.',pic:lined('2.09','2.1'),then:lined('2.09','2.10',2)},
 ]},
};
export default lesson;
