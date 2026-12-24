import {box,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {clock} from './shared-things';

/**
 * How long does it take? The idea: turn the clock from start to end; half a turn is half an hour, a whole turn is 1 hour.
 * What children get wrong: writing 8:60 or 9:75, and forgetting the hour changes when the long hand passes 12.
 */
const two=(n:number)=>String(n).padStart(2,'0');
const say=(h:number,m:number)=>{const t=h*60+m;return `${(Math.floor(t/60)+11)%12+1}:${two(t%60)}`;};
/** Two clocks: when it starts, and when it ends. */
const both=(h:number,m:number,d:number,show=true):Picture=>[...clock('a',42,39,31,h,m),...clock('b',118,39,31,h,m+d),text('s',42,83,`start ${say(h,m)}`,9,'blue'),text('e',118,83,show?`end ${say(h,m+d)}`:'end ?',9,'red'),line('go',74,39,86,39,'grey',{arrow:true,w:1.4})];
const move=(h:number,m:number,d:number):Picture=>[...clock('c',48,45,34,h,m+d),box('lab',123,32,54,22,'pale',say(h,m+d),{size:14,flat:true}),text('p',123,62,`${d} minutes`,10,'blue')];
const lesson:FlowLesson={
 can:'find when something ends, half an hour or 1 hour later',
 beats:[
  {k:'slide',say:'It is 3 o’clock. Move on half an hour.',min:0,max:60,step:5,start:0,goal:30,pic:v=>move(3,0,v),off:v=>v<30?'Not half a turn yet. Go on.':'Too far. Go back to half a turn.',after:'Half a turn is 30 minutes. It is 3:30.',hint:'The long hand goes halfway round, to 6.'},
  {k:'slide',say:'Now move on 1 hour from 7:30.',min:0,max:90,step:5,start:0,goal:60,pic:v=>move(7,30,v),off:v=>v<60?`${v} minutes. A full turn is 60.`:'More than 1 hour. Go back.',after:'One full turn. The long hand is back on 6, the hour moved on.',hint:'Go all the way round once.'},
  {k:'choose',say:'A show starts at 4:00. It lasts 1 hour. When does it end?',pic:both(4,0,0,false),options:[{t:'5:00',ok:true},{t:'4:01',why:'1 hour is a full turn of the long hand.'},{t:'4:30',why:'That is only half an hour.'}],then:both(4,0,60),after:'1 hour on from 4:00 is 5:00.',hint:'The short hand moves on one number.'},
  {k:'choose',story:'Ben says, “8:30 and half an hour is 8:60.”',say:'What should Ben say?',pic:both(8,30,0,false),options:[{t:'9:00',ok:true},{t:'8:60',why:'60 minutes make a new hour. A clock never says 60.'},{t:'8:00',why:'Time goes forward, not back.'}],then:both(8,30,30),after:'The long hand reaches 12, so a new hour begins.',hint:'Where is the long hand after half a turn?'},
  {k:'slide',say:'It is 9:45. Move on half an hour.',min:0,max:60,step:5,start:0,goal:30,pic:v=>move(9,45,v),off:v=>`You moved ${v} minutes. We want 30.`,after:'15 minutes to 10:00, then 15 more. It is 10:15.',hint:'Half a turn of the long hand.'},
  {k:'choose',say:'Lunch starts at 11:30 and lasts 1 hour. It ends at?',pic:both(11,30,0,false),options:[{t:'12:30',ok:true},{t:'11:90',why:'A clock never shows 90. Count on to the next hour.'},{t:'12:00',why:'That is only half an hour.'}],then:both(11,30,60),after:'1 hour on from 11:30 is 12:30.',hint:'The long hand goes once round.'},
  {k:'choose',say:'How long did this take?',pic:both(2,0,30),options:[{t:'Half an hour',ok:true},{t:'1 hour',why:'The long hand only went half way round.'},{t:'6 hours',why:'6 is where the long hand is. It means 30 minutes.'}],after:'From 2:00 to 2:30 is half an hour.',hint:'Look at how far the long hand turned.'},
  {k:'choose',say:'And this one?',pic:both(5,15,60),options:[{t:'1 hour',ok:true},{t:'Half an hour',why:'Look at the short hand. It moved one whole number.'},{t:'No time',why:'The long hand looks the same, but the hour changed.'}],after:'The long hand went all the way round. 1 hour.',hint:'Read both times.'},
  {k:'choose',story:'Siti starts drawing at 1:30. She stops at 2:00.',say:'How long did she draw?',pic:[...both(1,30,30),],options:[{t:'30 minutes',ok:true},{t:'1 hour',why:'From 1:30 to 2:00 is only half a turn.'},{t:'70 minutes',why:'There are 60 minutes in an hour, not 100.'}],after:'Half an hour, or 30 minutes.',hint:'Count in fives from 6 to 12.'},
 ],
 film:{scenes:[
  {say:'Aisha puts a cake in the oven at three o’clock.',pic:[...clock('c',52,45,35,3,0),pic('k','cake',128,46,34)]},
  {say:'It needs half an hour. When should she take it out?',pic:move(3,0,0)},
  {say:'Half an hour is half a turn of the long hand.',pic:move(3,0,0),then:move(3,0,30)},
  {say:'It cools for one hour, from three thirty. When is it ready?',pic:move(3,30,0),ask:{options:['4:30','4:00','3:31'],ok:0,no:{1:'That is just half an hour more.',2:'An hour is a whole turn, not one minute.'}}},
  {say:'A whole turn. Four thirty.',pic:move(3,30,0),then:move(3,30,60)},
  {say:'Her brother comes at five forty five. He stays half an hour.',pic:move(5,45,0)},
  {say:'When does he go?',pic:move(5,45,0),ask:{options:['6:15','5:75'],ok:0,no:{1:'A clock never shows seventy five minutes.'}}},
  {say:'Fifteen minutes to six o’clock, then fifteen more. Six fifteen.',pic:move(5,45,0),then:move(5,45,30)},
  {say:'Remember. Turn the clock on, and watch the hour.',pic:both(5,45,0),then:both(5,45,30)},
 ]},
};
export default lesson;
