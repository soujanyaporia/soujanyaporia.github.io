import {bar,box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {clock} from './shared-things';

/**
 * Hours and minutes. The idea: one full turn of the long hand is 60 minutes, and that is 1 hour.
 * What children get wrong: thinking an hour is 100 minutes, so 75 minutes becomes 7 hours 5 minutes, or 2 o'clock plus 75 is 2:75.
 */
/** The clock m minutes after h o'clock, with the minutes counted beside it. */
const run=(h:number,m:number,fives=false):Picture=>[...clock('c',48,45,34,h,m,{fives}),text('n',124,48,String(m),30,'red'),text('w',124,66,'minutes',9)];
const read=(h:number,m:number,words:string):Picture=>[...clock('c',46,45,34,h,m),box('lab',122,45,66,26,'pale',words,{size:12,flat:true})];
/** Minutes as a bar: the first 60 are one hour. */
const hours=(m:number,label=true):Picture=>{const w=136,x=12,u=w/Math.max(m,60);return m>60?[...bar('b',x,40,w,18,[{v:60,t:label?'1 hour':'60',fill:'blue'},{v:m-60,t:label?String(m-60):'?',fill:'orange'}]),brace('br',x,x+u*m,52,`${m} minutes`)]:[box('b0',x+u*m/2,40,u*m,18,'blue',label?'1 hour':'60',{flat:true}),brace('br',x,x+u*m,52,`${m} minutes`)];};
const lesson:FlowLesson={
 can:'change minutes into hours and minutes',
 beats:[
  {k:'slide',say:'Turn the long hand all the way round once.',min:0,max:90,step:5,start:0,goal:60,pic:v=>run(2,v),off:v=>v<60?`${v} minutes. Keep going to the top.`:'That is more than one turn. Go back.',after:'One full turn is 60 minutes. The short hand moved 1 hour.',hint:'Stop when it gets back to 12.'},
  {k:'choose',say:'How many minutes make 1 hour?',pic:clock('c',80,45,35,3,0,{fives:true}),options:[{t:'60',ok:true},{t:'100',why:'Count in fives round the clock. Where do you end?'},{t:'12',why:'There are 12 big steps, each 5 minutes.'}],then:hours(60),after:'1 hour is 60 minutes.',hint:'12 steps of 5.'},
  {k:'slide',say:'Move the clock 75 minutes on from 4 o’clock.',min:0,max:90,step:5,start:0,goal:75,pic:v=>run(4,v),off:v=>`That is ${v} minutes. We want 75.`,after:'75 minutes is 1 full turn and 15 more.',then:read(4,75,'1 h 15 min'),hint:'Go all the way round, then 15 more.'},
  {k:'choose',story:'Ravi says 75 minutes is 7 hours 5 minutes.',say:'What should it be?',pic:hours(75,false),options:[{t:'1 h 15 min',ok:true},{t:'7 h 5 min',why:'7 hours is far longer. First take out 60 minutes.'},{t:'1 h 75 min',why:'You took out 1 hour. Take those 60 away from 75.'}],then:hours(75),after:'75 is 60 and 15 more. 1 hour 15 minutes.',hint:'How many are left after 60?'},
  {k:'type',say:'1 h 20 min is how many minutes?',pic:[...bar('b',12,40,136,18,[{v:60,t:'1 hour',fill:'blue'},{v:20,t:'20 min',fill:'orange'}]),brace('br',12,148,52,'? minutes')],answer:'80',wrong:{'120':'1 hour is 60 minutes, not 100.','21':'Change the hour into minutes first.','90':'Add 60 and 20.'},then:hours(80),after:'60 and 20 make 80 minutes.',hint:'1 hour is 60 minutes.'},
  {k:'drag',say:'Put each time in the right box.',pic:[box('less',42,66,70,40,'pale',undefined,{flat:true,line:true}),box('more',118,66,70,40,'pale',undefined,{flat:true,line:true}),text('l',42,41,'less than 1 h',8),text('m',118,41,'more than 1 h',8),box('a',30,16,34,16,'sky','45 min',{size:8}),box('b',80,16,34,16,'yellow','70 min',{size:8}),box('c',130,16,34,16,'lime','55 min',{size:8})],move:['a','b','c'],into:{less:['a','c'],more:['b']},wrong:'Check each against 60 minutes.',after:'Only 70 minutes is more than 60.',hint:'1 hour is 60 minutes.'},
  {k:'choose',say:'It is 2 o’clock. What is the time 65 minutes later?',pic:clock('c',80,45,35,2,0),options:[{t:'3:05',ok:true},{t:'2:65',why:'A clock never shows 65. 60 minutes make a new hour.'},{t:'8:05',why:'65 is 1 hour and 5 minutes, not 6 hours.'}],then:read(2,65,'3:05'),after:'1 hour takes us to 3, then 5 more minutes.',hint:'Go once round, then 5 more.'},
  {k:'type',say:'100 minutes is 1 hour and how many minutes?',pic:hours(100,false),answer:'40',wrong:{'0':'1 hour is only 60 minutes.','100':'Take one hour of 60 out first.','30':'60 and how much make 100?'},then:hours(100),after:'100 take away 60 is 40.',hint:'Take 60 from 100.'},
 ],
 film:{scenes:[
  {say:'Jun’s swim lesson is sixty minutes long. Is that long?',pic:run(9,0)},
  {say:'Watch the long hand go all the way round, five minutes at a time.',pic:run(9,0,true),then:run(9,30,true)},
  {say:'Back to the top. That was sixty minutes.',pic:run(9,30,true),then:run(9,60,true)},
  {say:'And look at the short hand. It moved from nine to ten. That is one hour.',pic:read(9,0,'9:00'),then:read(9,60,'10:00')},
  {say:'A film is ninety minutes. Is that more than one hour?',pic:hours(90,false).map(s=>s),ask:{options:['Yes','No'],ok:0,no:{1:'One hour is only sixty minutes.'}}},
  {say:'Yes. Take out one hour, and thirty minutes are left.',pic:hours(90,false),then:hours(90)},
  {say:'So how about seventy five minutes?',pic:hours(75,false),ask:{options:['1 hour 15 minutes','7 hours 5 minutes'],ok:0,no:{1:'Seven hours is nearly a whole school day.'}}},
  {say:'One hour, and fifteen minutes more.',pic:hours(75,false),then:hours(75)},
  {say:'Remember. One hour is sixty minutes, not a hundred.',pic:clock('c',80,45,35,1,0),then:clock('c',80,45,35,1,60)},
 ]},
};
export default lesson;
