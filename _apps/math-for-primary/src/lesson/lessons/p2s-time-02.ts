import {bar,box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {clock} from './shared-things';

/**
 * Change hours to minutes. The idea: each hour is a full turn of 60 minutes; add the leftover minutes.
 * What children get wrong: treating an hour as 100 (1 h 20 min becomes 120).
 */
const hm=(m:number)=>`${Math.floor(m/60)} h ${m%60} min`;
const run=(m:number,words=true):Picture=>[...clock('c',44,45,36,12,m),...(words?[text('a',122,36,hm(m),13,'blue'),text('e',122,52,'=',11),text('b',122,68,`${m} min`,13,'red')]:[text('a',122,54,'?',24,'blue')])];
/** Time as a bar: each hour is one 60 block. */
const hours=(h:number,m:number,as:'h'|'min'='min'):Picture=>{const u=136/(h*60+m),x=12;return [...bar('b',x,38,136,20,[...Array.from({length:h},()=>({v:60,t:as==='h'?'1 h':'60',fill:'blue' as const})),...(m?[{v:m,t:String(m),fill:'orange' as const}]:[])]),brace('br',x,x+u*(h*60+m),52,as==='h'?hm(h*60+m):`${h*60+m} minutes`)];};
const lesson:FlowLesson={
 can:'change hours and minutes into minutes',
 beats:[
  {k:'slide',say:'Turn the hand. Make 1 hour and 15 minutes.',min:0,max:135,step:5,start:0,goal:75,pic:v=>run(v),off:v=>`That is ${hm(v)}. We want 1 h 15 min.`,after:'1 hour is 60. Then 15 more makes 75 minutes.',hint:'Go once round, then on to the 3.'},
  {k:'slide',say:'Make 2 full hours.',min:60,max:135,step:5,start:60,goal:120,pic:v=>run(v),off:v=>v<120?`That is ${v} minutes. Keep turning.`:'Past 2 hours. Go back.',after:'2 turns: 60 and 60 is 120 minutes.',hint:'Two full turns.'},
  {k:'choose',story:'Ravi says 1 h 20 min is 120 minutes.',say:'What is it really?',pic:hours(1,20,'h'),options:[{t:'80 minutes',ok:true},{t:'120 minutes',why:'1 hour is 60 minutes, not 100.'},{t:'21 minutes',why:'Change the hour to 60 first.'}],then:hours(1,20),after:'60 and 20 make 80 minutes.',hint:'1 hour is 60 minutes.'},
  {k:'type',say:'1 h 35 min is how many minutes?',pic:hours(1,35,'h'),answer:'95',unit:'min',wrong:{'135':'An hour is 60, not 100.','36':'Change 1 h to 60 minutes.','85':'Add 60 and 35 again.'},then:hours(1,35),after:'60 and 35 make 95.',hint:'60 + 35.'},
  {k:'type',say:'2 h 10 min is how many minutes?',pic:hours(2,10,'h'),answer:'130',unit:'min',wrong:{'210':'An hour is 60, not 100.','70':'There are two hours: 60 and 60.','12':'Change each hour to 60 minutes.'},then:hours(2,10),after:'120 and 10 make 130.',hint:'2 hours are 120.'},
  {k:'drag',say:'Put 90 minutes in hours and minutes.',pic:[box('z',80,64,70,36,'pale','',{flat:true,line:true}),box('p',26,20,42,22,'sky','9 h 0 min',{size:8}),box('q',80,20,42,22,'yellow','1 h 30 min',{size:8}),box('r',134,20,42,22,'lime','1 h 50 min',{size:8})],move:['p','q','r'],into:{z:['q']},wrong:'Take one hour of 60 from 90.',then:hours(1,30),after:'90 is 60 and 30.',hint:'90 take away 60.'},
  {k:'choose',say:'Which is longer?',pic:[box('a',44,45,62,34,'orange','110 min',{size:12}),box('b',116,45,62,34,'sky','2 h',{size:14})],then:[...bar('a',12,30,136*110/120,16,[{v:110,t:'110 min',fill:'orange'}]),...bar('b',12,58,136,16,[{v:60,t:'1 h',fill:'blue'},{v:60,t:'1 h',fill:'blue'}])],options:[{t:'2 hours',ok:true},{t:'110 minutes',why:'2 hours is 120 minutes.'},{t:'Same',why:'2 hours are 120 minutes.'}],after:'120 minutes is more than 110.',hint:'Change 2 h to minutes.'},
  {k:'type',say:'A film is 1 h 45 min long. How many minutes?',pic:clock('c',80,45,40,12,105),answer:'105',unit:'min',wrong:{'145':'An hour is 60 minutes, not 100.','46':'Change the hour into 60.'},then:hours(1,45),after:'60 and 45 make 105 minutes.',hint:'60 + 45.'},
  {k:'choose',say:'Which is the same as 60 minutes?',pic:clock('c',80,45,40,3,0),options:[{t:'1 hour',ok:true},{t:'6 hours',why:'6 hours is a whole school day.'},{t:'100 minutes',why:'60 minutes is not 100 minutes.'}],after:'60 minutes is 1 hour.',hint:'One full turn.'},
 ],
 film:{scenes:[
  {say:'Jun’s film is one hour and twenty minutes. How many minutes is that?',pic:run(0,false),then:run(80,false)},
  {say:'He guesses one hundred and twenty. Is he right?',pic:run(80,false),ask:{options:['No','Yes'],ok:0,no:{1:'That would be true if an hour were one hundred minutes.'}}},
  {say:'One hour is one full turn. That is sixty minutes.',pic:run(0),then:run(60)},
  {say:'Then twenty minutes more.',pic:run(60),then:run(80)},
  {say:'Sixty and twenty make eighty minutes.',pic:hours(1,20,'h'),then:hours(1,20)},
  {say:'So how about two hours?',pic:run(80),ask:{options:['120 minutes','200 minutes'],ok:0,no:{1:'Each hour is sixty, not one hundred.'}}},
  {say:'Two turns. Sixty and sixty is one hundred and twenty.',pic:run(60),then:run(120)},
  {say:'Remember. Each hour is sixty minutes, not a hundred.',pic:hours(2,0,'h'),then:hours(2,0)},
 ]},
};
export default lesson;
