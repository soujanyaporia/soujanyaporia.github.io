import {box,frac,line,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square} from './shared-decimals';
import base from './p4s-dec-03';

/** Fractions into decimals, for Primary 5. Make the bottom number 10 or 100 first. */
const recut=(n:number,on:number,v:number):Picture=>{const out=strip('s',14,44,132,26,n*v,on*v,'orange');for(let k=1;k<n;k++)out.push(line(`w${k}`,14+132*k/n,28,14+132*k/n,60,'ink',{w:1.4}));return out;};
const hund=(n:number,label=''):Picture=>[...square('s',18,7,76,n,100,'orange'),...(label?[text('lab',127,52,label,18,'orange')]:[])];
const times=(n:number,d:number,k:number|string,N:number|string,D:number|string):Picture=>[frac('a',38,45,n,d,18),line('ar',58,45,100,45,'orange',{arrow:true,w:1.6}),text('x',79,37,`× ${k}`,10,'orange'),frac('b',122,45,N,D,18)];
const one=(n:number,d:number):Picture=>[frac('a',80,45,n,d,22)];
const chip=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,32,17,'yellow',t,{size:10});
const cards=(p:Picture):Picture=>[box('za',50,66,44,26,'pale','',{flat:true,line:true}),box('zb',110,66,44,26,'pale','',{flat:true,line:true}),frac('fa',50,36,1,4,10),frac('fb',110,36,1,25,10),...p];
const lesson:FlowLesson={...base,
 can:'write fractions as decimals by first making tenths or hundredths',
 beats:[
  {k:'slide',say:'Cut each fifth until there are 10 parts.',min:1,max:4,start:1,goal:2,pic:v=>recut(5,3,v),off:v=>`That is ${5*v} parts. We want 10.`,then:[...recut(5,3,2),text('d',80,76,'6/10 = 0.6',13,'orange')],after:'3/5 = 6/10 = 0.6.',hint:'Cut each part in 2.'},
  {k:'slide',say:'Colour 3 quarters of the hundred square.',min:30,max:90,start:40,goal:75,pic:v=>hund(v,String(v)),off:v=>`That is ${v} hundredths. Work out 100 ÷ 4 × 3.`,then:hund(75,'0.75'),after:'3/4 = 75/100 = 0.75.',hint:'One quarter is 25.'},
  {k:'choose',say:'7/50: multiply top and bottom by what?',pic:[frac('a',38,45,7,50,18),frac('b',122,45,'?',100,18)],options:[{t:'2',ok:true},{t:'50',why:'50 × 50 is 2500, not 100.'},{t:'5',why:'50 × 5 is 250.'}],then:times(7,50,2,14,100),after:'50 × 2 = 100.',hint:'50 times what is 100?'},
  {k:'type',say:'Write 7/20 as a decimal.',pic:one(7,20),answer:'0.35',wrong:{'0.720':'Do not copy the digits.','0.72':'Do not copy the digits.','0.7':'These are twentieths, not tenths.'},then:times(7,20,5,35,100),after:'35/100 = 0.35.',hint:'20 × 5 = 100.'},
  {k:'type',say:'Write 11/25 as a decimal.',pic:one(11,25),answer:'0.44',wrong:{'0.11':'The bottom is 25, not 100.','1.125':'It is less than 1.'},then:times(11,25,4,44,100),after:'44/100 = 0.44.',hint:'25 × 4 = 100.'},
  {k:'drag',say:'Drag each decimal under its fraction.',pic:cards([chip('p',24,12,'0.04'),chip('q',80,12,'0.25'),chip('s',136,12,'0.4')]),move:['p','q','s'],into:{za:['q'],zb:['p']},wrong:'Make each bottom number 100.',then:cards([chip('q',50,66,'0.25'),chip('p',110,66,'0.04')]),after:'1/4 = 25/100. 1/25 = 4/100.',hint:'4 × 25 = 100.'},
  {k:'choose',story:'Ben writes 1/8 of a metre of wire as 0.18 m.',say:'How can you tell he is wrong?',pic:one(1,8),options:[{t:'1/8 is less than 1/5, which is 0.2',ok:false,why:'True, but 0.18 is also less than 0.2. Try 8 × 0.18.'},{t:'8 lots of 0.18 is more than 1',ok:true},{t:'Decimals cannot show eighths',why:'They can: it needs three places.'}],after:'8 × 0.18 = 1.44, not 1. So 1/8 is not 0.18.',hint:'8 eighths should make 1.'},
  {k:'type',say:'Write 2 and 3/5 as a decimal.',pic:[text('w',50,59,'2',46),frac('a',104,45,3,5,28)],answer:'2.6',wrong:{'2.35':'3/5 is 6/10.','0.6':'Keep the 2 wholes.','2.3':'3/5 is not 3/10.'},then:[text('n',80,62,'2.6',52,'orange')],after:'2 wholes and 6 tenths: 2.6.',hint:'3/5 = 6/10.'},
  {k:'many',say:'Tap every fraction that equals 0.6.',cards:['3/5','6/100','30/50','6/10','1/6'],ok:[0,2,3],wrong:{1:'6 hundredths is 0.06.',4:'1/6 is much smaller.'},after:'All are 6 tenths.',hint:'Make tenths.'},
 ],
};
export default lesson;
