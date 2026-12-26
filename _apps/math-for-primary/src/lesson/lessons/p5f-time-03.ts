import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-time-03';
import {t12,t24} from './shared-data';

/**
 * The 24-hour clock, in timetables. The idea: after midday, add 12 to the hour; coming back, take 12 away.
 * What children get wrong: they add 12 to morning times too.
 */
const X=(t:number)=>12+136*t/1440;
const day=(t:number):Picture=>[...[[0,6,'ink'],[6,12,'sky'],[12,19,'yellow'],[19,24,'ink']].map(([a,b,f],i)=>box(`band${i}`,(X((a as number)*60)+X((b as number)*60))/2,58,X((b as number)*60)-X((a as number)*60),10,f as 'ink',undefined,{flat:true,r:.5,o:.75})),
 ...[0,6,12,18,24].map(n=>text(`n${n}`,X(n*60),73,String(n),8)),{id:'pin',k:'dot',x:X(t),y:58,r:3.6,fill:'red'},
 box('a',44,26,54,20,'white',`${t12(t)} ${t<720?'am':'pm'}`,{size:10,line:true}),box('b',116,26,48,20,'yellow',t24(t),{size:13}),text('al',44,11,'12-hour',8,'grey'),text('bl',116,11,'24-hour',8,'grey')];
const card=(a:string,ask=true,b='?'):Picture=>[box('a',42,45,58,24,'white',a,{size:11,line:true}),text('to',80,49,'→',13),box('b',118,45,52,24,ask&&b==='?'?'pale':'yellow',b,{size:b.length>5?10:14})];
/** A train board. */
const board=(hot=-1,extra:string[]=[]):Picture=>[box('bg',80,45,132,80,'ink',undefined,{flat:true,r:4}),text('h',80,17,'Departures',10,'white'),...['09:20','13:05','17:25','21:40'].flatMap((t,i)=>[box(`r${i}`,62,30+i*15,56,12,i===hot?'orange':'white',t,{size:9,flat:true}),text(`e${i}`,122,34+i*15,extra[i]??'',9,'white')])];
const lesson:FlowLesson={
 film:base.film,
 can:'change between 12-hour and 24-hour time and read a timetable',
 beats:[
  {k:'slide',say:'Slide through the day. Stop at 2:30 pm.',min:0,max:1410,step:30,start:480,goal:870,pic:day,off:t=>`That is ${t12(t)} ${t<720?'am':'pm'}. We want 2:30 pm.`,after:'2:30 pm is 14:30. The hour is 2 + 12.',hint:'2:30 pm is after midday.'},
  {k:'slide',say:'Now stop at 10:00 at night.',min:0,max:1410,step:30,start:870,goal:1320,pic:day,off:t=>`The yellow box says ${t24(t)}. 10 pm is 10 more than 12.`,after:'10 pm is 22:00.',hint:'10 + 12 = 22.'},
  {k:'choose',story:'Faris writes 3:15 am as 15:15.',say:'What went wrong?',pic:card('3:15 am',false,'15:15'),options:[{t:'He added 12 to a morning time',ok:true},{t:'He should add 12 to the minutes',why:'Minutes never change between the two clocks.'},{t:'He should write 3:15',why:'24-hour time uses two digits for the hour.'}],then:card('3:15 am',false,'03:15'),after:'Morning times keep their hour: 03:15.',hint:'Is it before or after midday?'},
  {k:'type',say:'7:45 pm in 24-hour time. What is the hour?',pic:card('7:45 pm'),answer:'19',unit:':45',wrong:{'7':'7:45 alone means the morning.','17':'Add 12, not 10.','9':'Add the whole 12 to 7.'},then:card('7:45 pm',false,'19:45'),after:'7 + 12 = 19, so 19:45.',hint:'pm adds 12.'},
  {k:'type',say:'17:25 on the 12-hour clock. What is the hour?',pic:card('17:25'),answer:'5',unit:':25 pm',wrong:{'7':'Take 12 away, not 10.','17':'The 12-hour clock stops at 12.','29':'Going back, take away 12.'},then:card('17:25',false,'5:25 pm'),after:'17 − 12 = 5, so 5:25 pm.',hint:'Take 12 away.'},
  {k:'tap',say:'Mei must leave after 2 pm but before 6 pm. Tap the train.',pic:board(),hit:['r0','r1','r2','r3'],ok:['r2'],wrong:{r0:'09:20 is in the morning.',r1:'13:05 is 1:05 pm, before 2 pm.',r3:'21:40 is 9:40 pm, too late.'},then:board(2,['','','5:25 pm','']),after:'17:25 is 5:25 pm, between 2 pm and 6 pm.',hint:'2 pm is 14:00 and 6 pm is 18:00.'},
  {k:'drag',say:'Drag each time to before midday or after midday.',pic:[box('am',44,64,54,36,'sky','',{flat:true,line:true,o:.6}),box('pm',116,64,54,36,'yellow','',{flat:true,line:true,o:.6}),text('at',44,87,'before',8),text('pt',116,87,'after',8),box('p',30,18,32,16,'white','05:10',{line:true,size:9}),box('q',80,18,32,16,'white','16:14',{line:true,size:9}),box('r',130,18,32,16,'white','11:40',{line:true,size:9})],move:['q','p','r'],into:{am:['p','r'],pm:['q']},wrong:'Hours below 12 come before midday.',after:'05:10 and 11:40 are morning. 16:14 is 4:14 pm.',hint:'Is the hour 12 or more?'},
  {k:'many',say:'Tap every pair that shows the same time.',cards:['4:09 pm = 16:09','8:00 am = 20:00','11:30 pm = 23:30','1:31 pm = 13:31','9:15 am = 21:15'],ok:[0,2,3],wrong:{1:'20:00 is 8 pm.',4:'21:15 is 9:15 at night.'},after:'Only pm times get 12 more.',hint:'Check am or pm first.'},
  {k:'type',story:'The 13:05 train takes 35 minutes.',say:'When does it arrive, on the 12-hour clock? Key in the hour.',pic:board(1),answer:'1',unit:':40 pm',wrong:{'13':'On the 12-hour clock, take away 12.','3':'13 − 12 is the hour.'},then:board(1,['','1:40 pm','','']),after:'13:05 and 35 minutes is 13:40, which is 1:40 pm.',hint:'Add the minutes, then take 12.'},
  {k:'choose',story:'Jun starts a game at 19:30 and must stop at 20:15.',say:'How long can he play?',pic:[pic('b','boy',34,45,38),text('t',102,50,'19:30 → 20:15',12)],options:[{t:'45 minutes',ok:true},{t:'85 minutes',why:'That takes 1930 from 2015. An hour has 60 minutes.'},{t:'15 minutes',why:'There are 30 minutes before 20:00 too.'}],after:'30 minutes to 20:00, then 15 more.',hint:'Jump to 20:00.'},
 ],
};
export default lesson;
