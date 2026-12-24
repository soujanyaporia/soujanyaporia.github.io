import {box,frac,line,pic,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square} from './shared-decimals';

/**
 * Fractions into decimals. The idea: cut the same shaded part again until there are 10 or 100 equal parts, then it reads as a decimal.
 * What children get wrong: copying the digits, so 3/5 becomes 0.35 and 3/4 becomes 0.34.
 */
/** A bar in fifths (say), each part cut into `v`. */
const recut=(n:number,on:number,v:number):Picture=>{const out=strip('s',14,44,132,26,n*v,on*v,'orange');for(let k=1;k<n;k++)out.push(line(`w${k}`,14+132*k/n,28,14+132*k/n,60,'ink',{w:1.4}));return out;};
const named=(n:number,on:number,v:number):Picture=>[...recut(n,on,v),frac('f',80,74,on*v,n*v,9)];
const hund=(n:number,label='',top='',bottom=''):Picture=>[...square('s',18,7,76,n,100,'orange'),...(label?[text('lab',127,52,label,18,'orange')]:[]),...(top?[frac('f',127,24,top,bottom,11)]:[])];
const times=(n:number,d:number,k:number,N:number|string,D:number|string):Picture=>[frac('a',38,45,n,d,18),line('ar',58,45,100,45,'orange',{arrow:true,w:1.6}),text('x',79,37,`× ${k}`,10,'orange'),text('y',79,59,'both',9,'orange'),frac('b',122,45,N,D,18)];
const cards=(p:Picture):Picture=>[box('za',50,66,44,26,'pale','',{flat:true,line:true}),box('zb',110,66,44,26,'pale','',{flat:true,line:true}),frac('fa',50,36,1,2,10),frac('fb',110,36,1,50,10),...p];
const chip=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,32,17,'yellow',t,{size:10});
const lesson:FlowLesson={
 can:'write a fraction such as 3/20 as a decimal',
 beats:[
  {k:'slide',say:'1 fifth is shaded. Cut each part until there are 10.',min:1,max:4,start:1,goal:2,pic:v=>named(5,1,v),off:v=>`That is ${5*v} parts. We want 10.`,then:[...named(5,1,2),text('d',120,78,'= 0.2',12,'orange')],after:'The same amount is now 2 tenths, so 1/5 = 0.2.',hint:'Cut each fifth into 2.'},
  {k:'slide',say:'Colour 1 quarter of this hundred square.',min:0,max:60,start:10,goal:25,pic:v=>hund(v,String(v)),off:v=>v<25?`That is ${v} tiny squares. A quarter is more.`:`That is ${v}. A quarter is less.`,then:hund(25,'0.25','25','100'),after:'25 out of 100 is one quarter. 1/4 = 25/100 = 0.25.',hint:'Cut 100 into 4 equal shares.'},
  {k:'choose',story:'Siti writes 3/5 = 0.35.',say:'What went wrong?',pic:[...recut(5,3,1),frac('f',80,74,3,5,9)],options:[{t:'She only copied the digits',ok:true},{t:'Nothing, it is right',why:'0.35 is less than half. Look how much of the bar is shaded.'},{t:'It should be 3.5',why:'3.5 is more than 3 whole bars.'}],then:[...named(5,3,2),text('d',120,78,'= 0.6',12,'orange')],after:'3 fifths is 6 tenths. So 3/5 = 0.6.',hint:'Cut each fifth in 2 and count the tenths.'},
  {k:'choose',say:'To turn 7/20 into hundredths, what do we multiply by?',pic:times(7,20,5,'?',100).filter(s=>s.id!=='x'),options:[{t:'5',ok:true},{t:'80',why:'We multiply, not add. 20 times what makes 100?'},{t:'10',why:'20 × 10 is 200, not 100.'}],then:times(7,20,5,35,100),after:'20 × 5 = 100, so do the same to the 7.',hint:'20 times what is 100?'},
  {k:'type',say:'Write 3/20 as a decimal.',pic:[frac('a',80,45,3,20,22)],answer:'0.15',wrong:{'0.3':'3/10 would be 0.3. Here the parts are twentieths.','0.320':'Do not copy the digits. Make the bottom 100.','15':'15 is the top of 15/100. It is less than 1.'},then:times(3,20,5,15,100),after:'3/20 = 15/100 = 0.15.',hint:'Multiply top and bottom by 5.'},
  {k:'type',say:'Write 3/4 as a decimal.',pic:[frac('a',80,45,3,4,22)],answer:'0.75',wrong:{'0.34':'That only copies the digits. Make the bottom 100.','7.5':'3/4 is less than 1 whole.','0.3':'Make the bottom number 100 first.'},then:hund(75,'0.75','75','100'),after:'3 quarters is 75 hundredths.',hint:'4 × 25 = 100.'},
  {k:'drag',say:'Drag each decimal under its fraction.',pic:cards([chip('p',24,12,'0.02'),chip('q',80,12,'0.5'),chip('s',136,12,'0.2')]),move:['p','q','s'],into:{za:['q'],zb:['p']},wrong:'Make each bottom number 100, then read the hundredths.',then:cards([chip('q',50,66,'0.5'),chip('p',110,66,'0.02')]),after:'1/2 is 50/100 = 0.5. 1/50 is 2/100 = 0.02.',hint:'2 × 50 = 100 and 50 × 2 = 100.'},
  {k:'many',say:'Tap every fraction that equals 0.2.',cards:['1/5','2/100','2/10','1/2','20/100'],ok:[0,2,4],wrong:{1:'2 hundredths is 0.02.',3:'1/2 is 5 tenths, 0.5.'},after:'1/5, 2/10 and 20/100 are the same amount.',hint:'0.2 is 2 tenths.'},
  {k:'type',say:'Write 9/25 as a decimal.',pic:[frac('a',80,45,9,25,22)],answer:'0.36',wrong:{'0.9':'9/10 would be 0.9. These are twenty-fifths.','0.925':'Make the bottom 100: 25 × 4.','36':'36 hundredths is less than 1.'},then:times(9,25,4,36,100),after:'25 × 4 = 100, so 9/25 = 36/100 = 0.36.',hint:'Multiply top and bottom by 4.'},
  {k:'type',story:'A bottle holds 1 litre. Ben drinks 4/5 of it.',say:'Write how much he drinks, in litres, as a decimal.',pic:[pic('b','bottle',44,44,50),frac('a',106,45,4,5,22)],answer:'0.8',unit:'litres',wrong:{'4.5':'4/5 is less than 1 litre.','0.45':'That only copies the digits. Make tenths.','0.4':'Each fifth is 2 tenths. He drinks 4 fifths.'},then:named(5,4,2),after:'4/5 = 8/10 = 0.8 litres.',hint:'Each fifth is 2 tenths.'},
 ],
 film:{scenes:[
  {say:'Mei wants three quarters of a dollar. The price board only shows decimals. What should it say?',pic:[pic('g','girl',34,50,40),frac('f',98,45,3,4,20),text('q',132,52,'= $ ?',14)]},
  {say:'Ravi says zero point three four. He just copied the three and the four.',pic:[frac('f',44,45,3,4,20),text('q',106,52,'0.34 ?',22,'red')]},
  {say:'Look at a hundred square. Is thirty-four tiny squares really three quarters?',pic:hund(34,'0.34'),ask:{options:['No, it is too few','Yes, it is'],ok:0,no:{1:'Three quarters is more than half. Has thirty-four reached half?'}}},
  {say:'Not even half! Cut the square into four equal quarters instead.',pic:hund(34,'0.34'),then:hund(25,'0.25','1','4')},
  {say:'One quarter is twenty-five squares. Three quarters is seventy-five.',pic:hund(25,'0.25','1','4'),then:hund(75,'0.75','3','4')},
  {say:'So three quarters is seventy-five hundredths: zero point seven five.',pic:hund(75,'0.75','3','4'),then:hund(75,'0.75','75','100')},
  {say:'The trick is to make the bottom number ten or a hundred.',pic:[frac('a',38,45,3,4,18),frac('b',122,45,'?',100,18)],then:times(3,4,25,75,100)},
  {say:'Now two fifths. What can we make the bottom number?',pic:recut(5,2,1),ask:{options:['Ten','Seven','Fifteen'],ok:0,no:{1:'Decimals use tenths and hundredths, so we want ten or a hundred.',2:'Fifteen is not a place value. Which number is?'}}},
  {say:'Ten! Cut each fifth in two. Now it is four tenths, zero point four.',pic:recut(5,2,1),then:[...named(5,2,2),text('d',120,78,'= 0.4',12,'orange')]},
  {say:'Remember: first make tenths or hundredths, then write the decimal.',pic:[frac('a',24,45,2,5,16),text('e',48,51,'=',14),frac('b',74,45,4,10,16),text('e2',100,51,'=',14),text('c',132,52,'0.4',24,'orange')]},
 ]},
};
export default lesson;
