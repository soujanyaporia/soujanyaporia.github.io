import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Hours and minutes. The idea: every time 60 minutes pile up, they become 1 hour; the rest stay as minutes.
 * What children get wrong: they use 100 minutes for an hour, so 77 min becomes 1.77 h or 2 h 5 min becomes 205.
 */
const U=132/180,L=14;
/** Up to three hours laid end to end, filled with `m` minutes. */
const hours=(m:number,note=true,y=46,words?:string):Picture=>[...[0,1,2].map(i=>box(`h${i}`,L+U*(60*i+30),y,60*U,20,'white',undefined,{flat:true,line:true,r:1})),
 ...[0,1,2].flatMap(i=>{const v=Math.max(0,Math.min(60,m-60*i));return v?[box(`f${i}`,L+U*(60*i+v/2),y,v*U,20,v===60?'green':'orange',v===60?'1 h':v*U>=32?`${v} min`:String(v),{flat:true,line:true,size:v*U<12?6.5:9})]:[];}),
 ...[0,1,2,3].map(i=>text(`n${i}`,L+U*60*i,y+20,String(60*i),8,'grey')),
 ...(note?[text('t',80,y-20,words??`${m} minutes`,13)]:[])];
const named=(m:number,y=46):Picture=>hours(m,true,y,m<60?`${m} minutes`:`${m} min = ${Math.floor(m/60)} h ${m%60} min`);
const total=(h:number,m:number):Picture=>[...hours(h*60+m,false,44),brace('br',L,L+U*(h*60+m),69,`${h*60+m} min`,{size:10}),text('t',80,22,`${h} h ${m} min`,13)];
const given=(h:number,m:number):Picture=>[...hours(h*60+m,false,44),text('t',80,22,`${h} h ${m} min`,13)];
/** Empty hour blocks with the time written above: the child does the sharing out. */
const ask=(t:string):Picture=>[...hours(0,false),text('t',80,26,t,13)];
const lesson:FlowLesson={
 can:'change between minutes, and hours and minutes',
 beats:[
  {k:'slide',say:'Slide to fill the first hour exactly.',min:0,max:180,step:5,start:20,goal:60,pic:v=>hours(v),off:v=>v<60?`${v} minutes. The first block is not full.`:`${v} minutes spills into the next hour. Go back.`,after:'60 minutes fill one block. That is 1 hour.',hint:'Stop where the first block ends.'},
  {k:'slide',say:'Now show 1 hour and 40 minutes.',min:0,max:180,step:5,start:0,goal:100,pic:v=>hours(v),off:v=>v===140?'100 minutes make an hour? Count 60 for the hour, then 40.':`That is ${Math.floor(v/60)} h ${v%60} min.`,then:total(1,40),after:'1 h 40 min is 60 + 40 = 100 minutes.',hint:'One full block, then 40 more.'},
  {k:'choose',story:'Nina says 2 h 5 min is 205 minutes.',say:'What went wrong?',pic:given(2,5),options:[{t:'Each hour is 60 minutes, not 100',ok:true},{t:'She should multiply 2 by 5',why:'The 5 is extra minutes. Add them after changing the hours.'},{t:'She should write 25 minutes',why:'2 hours alone are already more than 25 minutes.'}],then:total(2,5),after:'60 + 60 + 5 = 125 minutes.',hint:'How long is each green block?'},
  {k:'type',say:'How many minutes is 2 h 45 min?',pic:given(2,45),answer:'165',unit:'min',wrong:{'245':'An hour is 60 minutes, not 100.','105':'There are two hours, not one.','120':'Add the 45 extra minutes too.'},then:total(2,45),after:'2 × 60 = 120, then 120 + 45 = 165.',hint:'Change the hours first.'},
  {k:'type',say:'77 minutes is 1 hour and how many minutes?',pic:ask('77 min'),answer:'17',unit:'min',wrong:{'77':'Take out the 60 that makes the hour.','23':'23 is 100 − 77. An hour has 60 minutes, not 100.'},then:named(77),after:'77 − 60 = 17, so it is 1 h 17 min.',hint:'Take one whole hour out.'},
  {k:'choose',say:'A show lasts 145 minutes. How long is that?',pic:ask('145 min'),options:[{t:'2 h 25 min',ok:true},{t:'1 h 45 min',why:'That gives an hour 100 minutes.'},{t:'2 h 45 min',why:'Two hours are 120 minutes. What is left of 145?'}],then:named(145),after:'145 is 60 + 60 + 25, so 2 h 25 min.',hint:'How many sixties fit in 145?'},
  {k:'drag',say:'Drag the longer time into the box.',pic:[box('z',80,30,60,26,'pale','',{flat:true,line:true}),text('lab',80,54,'longer',9,'grey'),box('a',40,74,52,20,'yellow','1 h 30 min',{size:9}),box('b',120,74,52,20,'sky','95 min',{size:9})],move:['a','b'],into:{z:['b']},wrong:'1 h 30 min is 90 minutes. Compare with 95.',after:'1 h 30 min is 90 minutes, so 95 minutes is longer.',hint:'Change both into minutes.'},
  {k:'many',say:'Tap every time equal to 3 hours.',cards:['180 min','300 min','2 h 60 min','1 h 120 min','2 h 100 min'],ok:[0,2,3],wrong:{1:'300 minutes uses 100 for each hour.',4:'2 h is 120 minutes. Add 100 and you get 220, not 180.'},after:'3 hours is 3 × 60 = 180 minutes.',hint:'Turn each into minutes.'},
  {k:'type',story:'Aisha revises for 45 minutes, then 50 minutes.',say:'Altogether that is 1 hour and how many minutes?',pic:[...hours(45,false)],answer:'35',unit:'min',wrong:{'95':'Take the 60 minutes that make one hour out of 95.','5':'Add 45 and 50 first. Then take 60 away.'},then:named(95),after:'45 + 50 = 95 minutes, which is 1 h 35 min.',hint:'Add, then take out an hour.'},
  {k:'type',story:'A drive takes 1 h 50 min. A train takes 85 minutes.',say:'How many minutes longer is the drive?',pic:[box('d',80,30,100,18,'blue','drive 1 h 50 min',{flat:true,line:true,size:9}),box('e',80,58,100,18,'orange','train 85 min',{flat:true,line:true,size:9})],answer:'25',unit:'min',wrong:{'65':'1 h 50 min is 110 minutes, not 150.','195':'Longer means take away.','35':'Check: 60 + 50 = 110. Then 110 − 85.'},then:[box('d',68,28,110,16,'blue','drive 110 min',{flat:true,line:true,size:9}),box('e',55.5,52,85,16,'orange','train 85 min',{flat:true,line:true,size:9}),brace('br',98,123,62,'25 min')],after:'110 − 85 = 25 minutes longer.',hint:'Change the drive into minutes first.'},
 ],
 film:{scenes:[
  {say:'A film is 135 minutes long. Is that more than two hours?',pic:[text('t',80,52,'135 min',30)]},
  {say:'Let us pour the minutes into hour blocks. Each block holds 60.',pic:hours(0),then:hours(60)},
  {say:'When a block is full, it becomes one hour.',pic:hours(60),then:hours(120)},
  {say:'15 minutes are left. So how long is the film?',pic:hours(135),ask:{options:['2 hours 15 minutes','1 hour 35 minutes','13 hours 5 minutes'],ok:0,no:{1:'That would be if an hour held one hundred minutes.',2:'Count the full blocks, not the digits.'}}},
  {say:'2 hours and 15 minutes.',pic:hours(135),then:named(135)},
  {say:'Go back the other way. What is 1 hour 20 minutes, in minutes?',pic:given(1,20),ask:{options:['80 minutes','120 minutes'],ok:0,no:{1:'120 minutes is already two full blocks.'}}},
  {say:'60 and 20 more make 80 minutes.',pic:given(1,20),then:total(1,20)},
  {say:'Remember: 60 minutes make one hour, not 100.',pic:hours(30,false),then:hours(60,true,46,'60 min = 1 h')},
 ]},
};
export default lesson;
