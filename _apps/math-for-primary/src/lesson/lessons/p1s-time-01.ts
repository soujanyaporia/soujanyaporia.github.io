import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {clock} from './shared-things';

/**
 * Tell the time. The idea: the short hand says which hour we have passed; the long hand counts minutes in fives.
 * What children get wrong: long hand on 5 read as 5 minutes, and at 3:50 reading 4 because the short hand is near it.
 */
const two=(n:number)=>String(n).padStart(2,'0');
const big=(h:number,m:number,fives=false):Picture=>clock('c',80,45,35,h,m,{fives});
const side=(h:number,m:number,label=true,fives=true):Picture=>[...clock('c',48,45,34,h,m,{fives}),...(label?[box('lab',124,45,52,24,'pale',`${h}:${two(m)}`,{size:15,flat:true})]:[])];
/** The short hand alone, between two hour numbers. */
const pair=(a:[number,number],b:[number,number]):Picture=>[...clock('a',42,45,34,...a),...clock('b',118,45,34,...b)];
const lesson:FlowLesson={
 can:'tell the time to 5 minutes',
 beats:[
  {k:'slide',say:'Turn the long hand. Make it 3:20.',min:0,max:55,step:5,start:0,goal:20,pic:v=>side(3,v),off:v=>`It says 3:${two(v)} now. We want 20 minutes.`,after:'At the 4, it is 20 minutes. We count in fives.',hint:'Each big step is 5 minutes.'},
  {k:'slide',say:'Now make it 3:45.',min:0,max:55,step:5,start:5,goal:45,pic:v=>side(3,v),off:v=>`That is 3:${two(v)}. Turn some more.`,after:'On the 9, the long hand shows 45 minutes.',hint:'Count in fives round to 45.'},
  {k:'choose',say:'The long hand is on the 5. How many minutes?',pic:big(1,25),options:[{t:'25',ok:true},{t:'5',why:'Count in fives from the top: 5, 10, 15…'},{t:'50',why:'Fives, not tens. Hop round from 12.'}],then:big(1,25,true),after:'5 lots of 5 minutes make 25. It is 1:25.',hint:'Count in fives.'},
  {k:'slide',say:'Slide time on. Stop at 2:50. Watch the short hand.',min:0,max:60,step:5,start:0,goal:50,pic:v=>side(v<60?2:3,v%60),off:v=>v<50?'Not yet. Go on.':'Too far. Go back.',after:'The short hand is nearly at 3, but it is still 2.',hint:'50 minutes is the long hand on 10.'},
  {k:'choose',story:'Ben says, “It is 4:50.”',say:'What is the real time?',pic:big(3,50),options:[{t:'3:50',ok:true},{t:'4:50',why:'Has the short hand reached 4 yet?'},{t:'10:19',why:'The short hand is the hour. The long one is minutes.'}],then:side(3,50),after:'The short hand has passed 3, but not reached 4.',hint:'Which number did the short hand pass last?'},
  {k:'choose',say:'Which clock shows 7:15?',pic:pair([7,15],[3,35]),options:[{t:'Left',ok:true},{t:'Right',why:'There, the long hand is on 7. That is 35 minutes.'}],after:'Short hand past 7. Long hand on 3 means 15.',hint:'15 minutes: long hand on 3.'},
  {k:'choose',say:'What time is this?',pic:big(9,5),options:[{t:'9:05',ok:true},{t:'1:45',why:'You swapped the hands. The short one is the hour.'},{t:'9:01',why:'At the 1, it is 5 minutes.'}],then:side(9,5),after:'9:05. We write a 0 before the 5.',hint:'The short hand is just past 9.'},
  {k:'choose',story:'Siti eats breakfast in the morning.',say:'Is it am or pm?',pic:[...clock('c',56,45,34,7,30),pic('s','sun',128,30,28),text('t',128,66,'morning',10)],options:[{t:'7:30 am',ok:true},{t:'7:30 pm',why:'pm is after noon. Breakfast is in the morning.'}],after:'am is before noon. pm is after noon.',hint:'am means morning.'},
  {k:'many',say:'Tap every time where the long hand is on 6.',cards:['4:30','6:00','11:30','6:30','5:06'],ok:[0,2,3],wrong:{1:'Here the short hand is on 6. The long hand is on 12.',4:'6 minutes is just past the 1.'},after:'Long hand on 6 is always 30 minutes.',hint:'6 fives are 30.'},
 ],
 film:{scenes:[
  {say:'Mei’s friend comes at three twenty. But how do we read a clock?',pic:[...clock('c',56,45,36,3,20),pic('g','girl',130,48,30)]},
  {say:'The short hand is slow. It tells the hour.',pic:clock('c',80,45,35,2,0,{hourOnly:true}),then:clock('c',80,45,35,3,0,{hourOnly:true})},
  {say:'The long hand goes round. Each big number is five more minutes.',pic:big(3,0,true),then:big(3,20,true)},
  {say:'So the long hand on the four is not four minutes. How many is it?',pic:big(3,20),ask:{options:['20 minutes','4 minutes','40 minutes'],ok:0,no:{1:'Each big step is five minutes.',2:'Each step is five, not ten.'}}},
  {say:'Five, ten, fifteen, twenty. It is three twenty.',pic:big(3,20,true),then:side(3,20)},
  {say:'Watch. The long hand goes on, and the short hand creeps along too.',pic:side(3,20),then:side(3,50)},
  {say:'The short hand is very near four. What time is it?',pic:big(3,50),ask:{options:['Three fifty','Four fifty'],ok:0,no:{1:'Has the short hand got to four yet?'}}},
  {say:'Three fifty. It is not four o’clock until the long hand is at the top.',pic:side(3,50),then:side(4,0)},
  {say:'Remember. Short hand, the hour it passed. Long hand, count in fives.',pic:big(4,0,true),then:big(4,35,true)},
 ]},
};
export default lesson;
