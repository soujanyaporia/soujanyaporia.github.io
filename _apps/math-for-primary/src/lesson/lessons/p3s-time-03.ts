import {box,dot,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {t12,t24} from './shared-data';

/**
 * The 24-hour clock. The idea: the hours of a day keep counting past 12, so after midday, add 12 to the hour.
 * What children get wrong: they add 12 to every time, or forget to add it for the evening.
 */
const X=(hh:number)=>12+136*hh/24;
/** One whole day as a strip: night, morning, afternoon, night. The top row counts to 12 twice, the bottom row runs on to 24. */
const day=(y=58):Picture=>[...[[0,6,'ink'],[6,12,'sky'],[12,19,'yellow'],[19,24,'ink']].map(([a,b,f],i)=>box(`band${i}`,(X(a as number)+X(b as number))/2,y,X(b as number)-X(a as number),10,f as 'ink',undefined,{flat:true,r:.5,o:.75})),
 ...[0,3,6,9,12,15,18,21,24].flatMap(h=>[line(`m${h}`,X(h),y-6,X(h),y+6,'ink',{w:.6}),text(`n${h}`,X(h),y+14,String(h),7.5)])];
const half=(y=58):Picture=>[text('am',X(6),y-9,'am',8,'blue'),text('pm',X(18),y-9,'pm',8,'orange')];
const sun=(h:number,y=58):Picture=>[h>=6&&h<19?pic('sun','sun',X(h),y-22,16):dot('sun',X(h),y-22,6,'pale'),dot('pin',X(h),y,3.4,'red')];
/** Both clocks side by side for one time, in minutes after midnight. */
const both=(t:number,showSecond=true,y=18):Picture=>[box('a',46,y,52,20,'white',`${t12(t)} ${t<720?'am':'pm'}`,{size:10,line:true}),text('to',80,y+4,'→',12),box('b',114,y,46,20,showSecond?'yellow':'pale',showSecond?t24(t):'?',{size:12})];
const show=(h:number):Picture=>[...day(),...sun(h),box('a',44,18,48,18,'white',`${t12(h*60)} ${h<12?'am':'pm'}`,{size:10,line:true}),box('b',116,18,48,18,'yellow',t24(h*60),{size:12}),text('al',44,6,'12-hour',7,'grey'),text('bl',116,6,'24-hour',7,'grey')];
const add=(t:number):Picture=>[...both(t),...day(62),dot('pin',X(t/60),62,3.4,'red'),{id:'h1',k:'hop',x:X(t/60-12),y:54,x2:X(t/60),y2:54,up:12,fill:'orange',arrow:true},text('ht',X(t/60-6),38,'+12 hours',8,'orange')];
const morning=(t:number):Picture=>[...both(t),...day(62),dot('pin',X(t/60),62,3.4,'red'),text('same',80,42,'Morning: the hour stays',8,'blue')];
const lesson:FlowLesson={
 can:'read and write times on the 24-hour clock',
 beats:[
  {k:'slide',say:'Slide the sun through the day. Stop at 1 pm.',min:0,max:23,start:9,goal:13,pic:show,off:h=>h<12?'That is still the morning. Keep going past midday.':h===12?'That is midday. One more hour.':'Go back a little to 1 pm.',after:'The 24-hour clock does not start again after 12. 1 pm is 13:00.',hint:'1 pm is one hour after midday.'},
  {k:'slide',say:'Now stop at 6 pm. Watch the yellow box.',min:0,max:23,start:13,goal:18,pic:show,off:h=>`That is ${t12(h*60)} ${h<12?'am':'pm'}. We want 6 pm.`,then:add(18*60),after:'6 pm is 18:00. It is 6 and 12 more.',hint:'6 pm is in the evening.'},
  {k:'choose',story:'Mei writes 8:15 pm as 8:15 in 24-hour time.',say:'What went wrong?',pic:both(20*60+15,false,45),options:[{t:'She must add 12 to the hour',ok:true},{t:'She must add 12 to the minutes',why:'The minutes count past the hour. They do not change.'},{t:'She should write 08:15',why:'08:15 is in the morning, but 8:15 pm is in the evening.'}],then:add(20*60+15),after:'8 and 12 is 20, so 8:15 pm is 20:15.',hint:'pm is after midday.'},
  {k:'type',say:'3:20 pm. What is the hour in 24-hour time?',pic:both(15*60+20,false,45),answer:'15',unit:':20',wrong:{'3':'3:20 by itself means the morning.','5':'Add 12 hours, not 2.','32':'Add 12 to the hour only. The minutes stay.'},then:add(15*60+20),after:'3 + 12 = 15, so 3:20 pm is 15:20.',hint:'Add 12 to the hour.'},
  {k:'choose',say:'School starts at 7:30 am. Which is right?',pic:both(7*60+30,false,45),options:[{t:'07:30',ok:true},{t:'19:30',why:'19:30 is in the evening. Only pm times get 12 more.'},{t:'73:0',why:'Hours and minutes each need their own two digits.'}],then:morning(7*60+30),after:'Morning times stay the same, with two digits for the hour.',hint:'Is it am or pm?'},
  {k:'drag',say:'Drag each time to morning or evening.',pic:[box('d',44,66,52,34,'yellow','',{flat:true,line:true,o:.5}),box('n',116,66,52,34,'sky','',{flat:true,line:true,o:.5}),pic('su','sun',44,40,14),pic('mn','star',116,40,12),text('dt',44,87,'morning',8),text('nt',116,87,'evening',8),box('p',30,18,30,16,'white','07:00',{line:true,size:9}),box('q',80,18,30,16,'white','19:00',{line:true,size:9}),box('r',130,18,30,16,'white','09:45',{line:true,size:9})],move:['q','p','r'],into:{d:['p','r'],n:['q']},wrong:'Hours under 12 are the morning.',after:'07:00 and 09:45 are morning. 19:00 is 7 pm.',hint:'Which hour is bigger than 12?'},
  {k:'choose',say:'A film starts at 16:45. When is that?',pic:[box('a',80,40,70,30,'ink','16:45',{size:18})],options:[{t:'4:45 pm',ok:true},{t:'6:45 pm',why:'Take away 12 from 16, not 10.'},{t:'4:45 am',why:'16 is more than 12, so it is after midday.'}],then:[box('a',44,38,56,26,'ink','16:45',{size:15}),text('to',84,42,'−12',9,'orange'),box('b',122,38,52,26,'yellow','4:45 pm',{size:12})],after:'16 take away 12 is 4. So 16:45 is 4:45 pm.',hint:'Take 12 from the hour.'},
  {k:'many',say:'Tap every time that is after midday.',cards:['13:10','01:10','11:59','22:00','15:30'],ok:[0,3,4],wrong:{1:'01:10 is just after midnight.',2:'11:59 is one minute before midday.'},after:'Hours from 13 to 23 are all pm.',hint:'Midday is 12:00.'},
  {k:'type',say:'A shop shuts at 9 pm. What hour is that on 24-hour time?',pic:[pic('s','house',50,45,44),box('a',112,45,48,24,'white','9 pm',{size:13,line:true})],answer:'21',unit:':00',wrong:{'9':'9:00 on its own means the morning.','19':'Add 12 to 9, not 10.','22':'Count again: 9 and 12.'},then:add(21*60),after:'9 + 12 = 21, so 9 pm is 21:00.',hint:'Add 12.'},
  {k:'choose',story:'Ravi’s bus leaves at 14:05. It is now 1:50 pm.',say:'Has Ravi missed the bus?',pic:[pic('b','bus',40,45,46),box('a',116,30,46,20,'ink','14:05',{size:12}),box('c',116,62,46,20,'white','1:50 pm',{size:10,line:true})],options:[{t:'No, he has 15 minutes',ok:true},{t:'Yes, 1:50 is after 14:05',why:'14:05 is after midday: it is 2:05 pm.'},{t:'No, he has 1 hour',why:'Change 14:05 to 2:05 pm, then count from 1:50.'}],then:[box('a',116,30,46,20,'ink','2:05 pm',{size:11}),pic('b','bus',40,45,46),box('c',116,62,46,20,'white','1:50 pm',{size:10,line:true})],after:'14:05 is 2:05 pm, and that is 15 minutes away.',hint:'What is 14:05 in pm time?'},
 ],
 film:{scenes:[
  {say:'Siti sets her alarm for seven. It rings at night by mistake!',pic:[pic('g','girl',40,46,40),box('a',108,45,56,30,'ink','7:00',{size:18})]},
  {say:'7 o’clock comes twice a day, once in the morning and once in the evening.',pic:[...day(),...half(),...sun(7)],then:[...day(),...half(),...sun(19)]},
  {say:'The 24-hour clock never repeats. It keeps counting after twelve.',pic:[...day(),...sun(12)],then:[...day(),...sun(16),box('b',80,18,46,18,'yellow','16:00',{size:12})]},
  {say:'So what number is 1 o’clock in the afternoon?',pic:[...day(),...sun(13)],ask:{options:['13','1','11'],ok:0,no:{1:'That number was already used in the night.',2:'Count on from 12: what comes next?'}}},
  {say:'13! It is one more than 12.',pic:[...day(),...sun(13)],then:add(13*60)},
  {say:'For any afternoon or evening time, add 12 to the hour.',pic:both(19*60,false,45),then:add(19*60)},
  {say:'But what about 9 in the morning?',pic:both(9*60,false,45),ask:{options:['09:00','21:00'],ok:0,no:{1:'21:00 is at night. Has midday passed?'}}},
  {say:'Morning stays the same. We just write two digits for the hour.',pic:both(9*60,false,45),then:morning(9*60)},
  {say:'Remember: after midday, add 12 to the hour.',pic:[...day(),...half(),...sun(12)],then:add(17*60)},
 ]},
};
export default lesson;
