import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {clock} from './shared-things';

/**
 * Time to the minute. The idea: between the big numbers are small marks, one minute each; count in fives, then in ones.
 * What children get wrong: reading the number the long hand points to as the minutes, and taking the hour the short hand is nearest.
 */
const two=(n:number)=>String(n).padStart(2,'0');
const big=(h:number,m:number,fives=false):Picture=>clock('c',80,45,fives?36:42,h,m,{fives});
const side=(h:number,m:number,label=true):Picture=>[...clock('c',48,45,38,h,m),...(label?[box('lab',124,45,52,24,'pale',`${h}:${two(m)}`,{size:15,flat:true})]:[])];
const pair=(a:[number,number],b:[number,number]):Picture=>[...clock('a',41,45,37,...a),...clock('b',119,45,37,...b)];
const lesson:FlowLesson={
 can:'tell the time to the exact minute',
 beats:[
  {k:'slide',say:'Move the long hand one small mark at a time. Make 7 minutes.',min:0,max:15,start:0,goal:7,pic:v=>side(2,v),off:v=>`That is ${v} minutes. We want 7.`,after:'Each small mark is 1 minute. 5 and 2 more is 7.',hint:'Go past the 1, then 2 more.'},
  {k:'slide',say:'Now show 4:38.',min:25,max:50,start:30,goal:38,pic:v=>side(4,v),off:v=>`That is 4:${two(v)}. We want 4:38.`,after:'The 7 is 35 minutes, then 3 small marks.',hint:'35 is at the 7. Count 3 more.'},
  {k:'choose',say:'How many minutes past?',pic:big(9,23),options:[{t:'23',ok:true},{t:'4',why:'The number 4 stands for 20 minutes.'},{t:'43',why:'The hand is 3 marks past the 4.'}],then:big(9,23,true),after:'4 is 20 minutes, and 3 more make 23.',hint:'Count in fives to 20, then ones.'},
  {k:'choose',story:'Lila reads this clock as 5:04.',say:'What is the real time?',pic:big(5,20),options:[{t:'5:20',ok:true},{t:'5:04',why:'The long hand on 4 means 4 fives.'},{t:'4:25',why:'The short hand is the hour. It is just past 5.'}],then:big(5,20,true),after:'On the 4 means 20 minutes.',hint:'4 lots of 5.'},
  {k:'choose',say:'Which clock shows 6:52?',pic:pair([6,52],[7,52]),options:[{t:'Left',ok:true},{t:'Right',why:'There the short hand is nearly at 8. That is 7:52.'}],after:'At 6:52, the short hand is close to 7, but it is still 6.',hint:'Which hour has the short hand passed?'},
  {k:'type',say:'The long hand shows how many minutes past?',pic:big(1,47),answer:'47',wrong:{'9':'9 is 45 minutes. Then 2 more.','45':'Count the 2 small marks too.','92':'Count the small marks on from 45.'},then:big(1,47,true),after:'45 and 2 more make 47.',hint:'The 9 is 45.'},
  {k:'drag',say:'Put the right time under the clock.',pic:[...clock('c',80,37,31,10,8),box('z',80,79,40,18,'pale','',{flat:true,line:true}),box('p',24,30,34,20,'sky','10:08',{size:10}),box('q',136,30,34,20,'yellow','10:40',{size:10}),box('r',136,60,34,20,'lime','8:50',{size:10})],move:['p','q','r'],into:{z:['p']},wrong:'The long hand is just past the 1. How many minutes is that?',after:'1 is 5 minutes, and 3 more make 8.',hint:'The long hand is 3 marks past the 1.'},
  {k:'choose',story:'School ends at 1:36 in the afternoon.',say:'How do we write it?',pic:[...clock('c',56,45,38,1,36),pic('s','sun',128,30,28),text('t',128,66,'afternoon',9)],options:[{t:'1:36 pm',ok:true},{t:'1:36 am',why:'am is before noon. Afternoon is after noon.'},{t:'7:08 pm',why:'You swapped the hands. The long one shows the minutes.'}],after:'pm means after noon.',hint:'Afternoon is after noon.'},
 ],
 film:{scenes:[
  {say:'Siti’s bus comes at a funny time. Not five past, or ten past.',pic:[...clock('c',56,45,38,7,23),pic('b','bus',128,46,36)]},
  {say:'Look close. There are small marks between the numbers.',pic:big(7,20,true),then:big(7,21,true)},
  {say:'Each small mark is one minute.',pic:big(7,21,true),then:big(7,22,true)},
  {say:'So how many minutes is this?',pic:big(7,23),ask:{options:['23','4','43'],ok:0,no:{1:'The four means twenty minutes.',2:'Count the small marks past the four.'}}},
  {say:'Twenty at the four, then one, two, three. Twenty three.',pic:big(7,20,true),then:big(7,23,true)},
  {say:'The bus comes at seven twenty three.',pic:big(7,23),then:side(7,23)},
  {say:'Now what time is this? Look hard at the short hand.',pic:big(7,54),ask:{options:['7:54','8:54'],ok:0,no:{1:'The short hand has not reached eight yet.'}}},
  {say:'Seven fifty four. It is nearly eight, but not yet.',pic:big(7,54),then:big(8,0)},
  {say:'Remember. Count in fives, then count the small marks.',pic:big(3,0,true),then:big(3,17,true)},
 ]},
};
export default lesson;
