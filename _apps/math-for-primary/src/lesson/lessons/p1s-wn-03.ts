import {box,centre,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {made,zone} from './shared-early';

/** The idea: a number name is said in two parts, tens then ones, and each part has one place. What children get wrong: forty-five written as 405, and fifteen mixed up with fifty. */
const ONES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const name=(n:number)=>n===100?'one hundred':n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
/** Blocks on the left, the digits and the word on the right. */
const show=(n:number):Picture=>[...made('b',Math.floor(n/10),n%10,42,74,5),text('n',119,42,String(n),28),text('w',119,66,name(n),n===100?9:10,'blue')];
const pair=(a:number,b:number):Picture=>[...made('a',Math.floor(a/10),a%10,40,62,4.4),...made('b',Math.floor(b/10),b%10,118,62,4.4),text('wa',40,78,name(a),10,'blue'),text('wb',118,78,name(b),10,'orange')];
const tags=(a:string,b:string,c:string):Picture=>[box('x',30,70,36,24,'white',a,{size:15,line:true}),box('y',80,70,36,24,'white',b,{size:15,line:true}),box('z',130,70,36,24,'white',c,{size:15,line:true})];
const lesson:FlowLesson={
 can:'read a number word and write its digits',
 beats:[
  {k:'slide',say:'Slide to make forty-five.',min:40,max:49,start:40,goal:45,pic:show,off:v=>`That says ${name(v)}. Find forty-five.`,after:'Forty is 4 tens. Five is 5 ones. 45.',hint:'Watch the word as you slide.'},
  {k:'slide',say:'Now make sixty-two.',min:20,max:99,start:30,goal:62,pic:show,off:v=>`That is ${name(v)}. Try again.`,after:'Sixty-two: 6 tens, then 2 ones.',hint:'Sixty means 6 sticks.'},
  {k:'choose',story:'Siti hears “forty-five”. She writes 405.',say:'What should Siti write?',pic:[box('p',98,45,72,36,'white','405',{size:22,line:true}),pic('g','girl',32,46,30)],options:[{t:'45',ok:true},{t:'405',why:'405 is much too big. The 4 tens and 5 ones share two places.'},{t:'54',why:'54 is fifty-four. Which part do you hear first?'}],then:show(45),after:'We do not write 40 and then 5. Just 45.',hint:'4 tens and 5 ones.'},
  {k:'tap',say:'Tap fifteen.',pic:[...made('a',1,5,38,66,5),...made('b',5,0,116,66,5),box('p',38,45,52,62,'pale','',{flat:true,o:.01}),box('q',116,45,52,62,'pale','',{flat:true,o:.01}),text('ta',38,82,'15',11),text('tb',116,82,'50',11)],hit:['p','q'],ok:['p'],wrong:'That is 5 sticks: fifty. Fifteen ends in “teen”.',then:pair(15,50),after:'Fifteen is 1 ten and 5. Fifty is 5 tens.',hint:'Fifteen has just one stick.'},
  {k:'drag',say:'Put each number under its words.',pic:[text('wa',42,16,'thirteen',11,'blue'),text('wb',118,16,'thirty',11,'orange'),zone('a',42,37,44,26),zone('b',118,37,44,26),box('p',60,74,30,20,'white','30',{size:13,line:true}),box('q',100,74,30,20,'white','13',{size:13,line:true})],move:['p','q'],into:{a:['q'],b:['p']},wrong:'Thirteen is a little number. Thirty is three tens.',then:[...made('a',1,3,42,68,4.4),...made('b',3,0,118,68,4.4),text('wa',42,16,'thirteen',11,'blue'),text('wb',118,16,'thirty',11,'orange'),text('ta',42,82,'13',11),text('tb',118,82,'30',11)],after:'Teen means ten and some. Ty means tens.',hint:'Thirty has 3 sticks.'},
  {k:'choose',say:'Which words say this number?',pic:centre(made('b',7,8,80,70,6)),options:[{t:'seventy-eight',ok:true},{t:'eighty-seven',why:'Count the long sticks. Say the tens first.'},{t:'seventeen',why:'Seventeen is just 1 stick and 7 cubes.'}],then:show(78),after:'7 tens, 8 ones: seventy-eight.',hint:'Count the sticks first.'},
  {k:'type',say:'Write ninety-seven in digits.',pic:[text('w',80,52,'ninety-seven',19,'blue')],answer:'97',wrong:{'907':'Ninety and seven fit into just two places.','79':'Ninety comes first. It is 9 tens.','9':'Do not forget the seven.'},then:show(97),after:'9 tens and 7 ones. 97.',hint:'Ninety is 9 tens.'},
  {k:'type',say:'Write eighty in digits.',pic:[text('w',80,52,'eighty',22,'blue')],answer:'80',wrong:{'8':'That is eight. Eighty is 8 tens.','18':'That is eighteen. It has only 1 ten.'},then:show(80),after:'80. The 0 says there are no ones.',hint:'Ty means tens.'},
  {k:'many',say:'Tap every card with 2 tens.',cards:['twelve','twenty','twenty-six','two','thirty-two'],ok:[1,2],wrong:{0:'Twelve has 1 ten and 2 ones.',3:'Two has no tens at all.',4:'Thirty-two has 3 tens.'},after:'Twenty and twenty-six start with 2 tens.',hint:'Listen for “twenty”.'},
  {k:'drag',say:'Bus fifty-three! Drag the right bus number.',pic:[pic('bus','bus',80,28,52),zone('s',80,26,30,16),...tags('35','503','53')],move:['x','y','z'],into:{s:['z']},wrong:'Fifty-three: 5 tens first, then 3.',then:[pic('bus','bus',80,40,70),box('z',80,38,36,20,'yellow','53',{size:14}),text('w',80,82,'fifty-three',12,'blue')],after:'Fifty-three is 53. All aboard!',hint:'Which starts with 5 and has two digits?'},
 ],
 film:{scenes:[
  {say:'Ravi is waiting for bus forty-five. Here comes a bus!',pic:[pic('bus','bus',104,38,62),pic('b','boy',34,56,36),text('w',80,82,'forty-five',11,'blue')]},
  {say:'But what does forty-five look like? Let us build it.',pic:[pic('b','boy',30,58,28),text('w',96,48,'forty-five',13,'blue')],then:[...made('b',4,0,104,68,5),pic('b','boy',30,58,28),text('w',80,82,'forty-five',11,'blue')]},
  {say:'Forty is four tens. Then five is five ones.',pic:[...made('b',4,0,62,68,5),text('w',80,82,'forty-five',11,'blue')],then:[...made('b',4,5,62,68,5),text('w',80,82,'forty-five',11,'blue')]},
  {say:'How do we write it in digits?',pic:[...made('b',4,5,62,68,5),text('w',80,82,'forty-five',11,'blue')],ask:{options:['45','405','54'],ok:0,no:{1:'That needs three places. Forty-five only needs two.',2:'That starts with five tens. We heard forty first.'}}},
  {say:'Four for the tens, five for the ones. Forty-five!',pic:[...made('b',4,5,62,68,5),text('w',80,82,'forty-five',11,'blue')],then:show(45)},
  {say:'Listen now. Fourteen and forty sound almost the same.',pic:[text('wa',40,48,'fourteen',13,'blue'),text('wb',118,48,'forty',13,'orange')],then:pair(14,40)},
  {say:'Which one has four tens?',pic:[text('wa',40,48,'fourteen',13,'blue'),text('wb',118,48,'forty',13,'orange')],ask:{options:['Forty','Fourteen'],ok:0,no:{1:'Fourteen is four and a ten. Only one ten.'}}},
  {say:'Forty! The end of the word tells us. Teen is small. Ty is tens.',pic:[text('wa',40,48,'fourteen',13,'blue'),text('wb',118,48,'forty',13,'orange')],then:pair(14,40)},
 ]},
};
export default lesson;
