import type {FlowLesson} from '../types';
import base,{ride} from './p4s-fact-03';
import {cards} from './shared-bignumbers';

/** Twin of p4s-fact-03: same film, its own numbers. The idea: where two hoppers both land is a common multiple; the first is the smallest. */
const lesson:FlowLesson={
 ...base,
 can:'find the smallest multiple two numbers share',
 beats:[
  {k:'slide',say:'Blue jumps in 2s. Slide until it meets orange.',min:2,max:14,step:2,start:2,goal:6,pic:v=>ride(2,3,18,v,6),off:v=>`Blue is on ${v}. Orange waits on 6.`,after:'6 is in both tables: a common multiple of 2 and 3.',hint:'Orange stops at 3 and 6.'},
  {k:'slide',say:'Both hop on. Slide to their next meeting.',min:7,max:12,start:7,goal:12,pic:v=>ride(2,3,18,v),off:v=>v%2===0?`Only blue lands on ${v}.`:v%3===0?`Only orange lands on ${v}.`:`No one lands on ${v}.`,after:'12 is the next common multiple.',hint:'Look for both at once.'},
  {k:'choose',story:'Siti finds the smallest common multiple of 2 and 8. She multiplies and says 16.',say:'Is she right?',pic:ride(2,8,16,0),options:[{t:'No, 8 comes first',ok:true},{t:'Yes, 2 × 8 = 16',why:'16 is shared, but is something smaller?'},{t:'No, it is 10',why:'10 is 2 add 8.'}],then:ride(2,8,16,8),after:'8 is in the 2s table already.',hint:'Count 8, 16. Is 8 in the 2s?'},
  {k:'type',say:'Smallest common multiple of 2 and 5?',pic:ride(2,5,20,0),answer:'10',wrong:{'7':'7 is 2 add 5.','20':'Something smaller works too.','1':'1 is a factor.'},then:ride(2,5,20,10),after:'10.',hint:'Count in 5s.'},
  {k:'type',say:'Smallest common multiple of 3 and 4?',pic:ride(3,4,24,0),answer:'12',wrong:{'7':'7 is 3 add 4.','24':'It works, but is not the smallest.','1':'1 is a factor.'},then:ride(3,4,24,12),after:'12.',hint:'Count in 4s until it is in the 3s.'},
  {k:'tap',say:'Tap every multiple of 4.',pic:cards('c',[2,4,10,16,28],45,{w:30,h:24,size:12}),hit:['c0','c1','c2','c3','c4'],ok:['c1','c3','c4'],wrong:{c0:'2 is a factor of 4, not a multiple.',c2:'10 is not in the 4s table.'},then:cards('c',[2,4,10,16,28],45,{w:30,h:24,size:12}).map((x,i)=>[1,3,4].includes(i)?{...x,fill:'yellow'} as typeof x:x),after:'Multiples of 4: 4, 8, 12, 16…',hint:'Count in fours.'},
  {k:'type',say:'Smallest common multiple of 2 and 4?',pic:ride(2,4,16,0),answer:'4',wrong:{'8':'4 is in both tables already.','2':'2 is not in the 4s table.'},then:ride(2,4,16,4),after:'4 is in both.',hint:'Try the bigger number.'},
  {k:'choose',say:'Which is a common multiple of 4 and 5?',pic:ride(4,5,40,0),options:[{t:'40',ok:true},{t:'30',why:'30 is not in the 4s table.'},{t:'16',why:'16 is not in the 5s table.'}],then:ride(4,5,40,40),after:'20 and 40 are in both tables.',hint:'It must end in 0 or 5.'},
  {k:'type',say:'Smallest common multiple of 6 and 4?',pic:ride(6,4,24,0),answer:'12',wrong:{'24':'12 is smaller and in both.','10':'10 is 6 add 4.','2':'2 is a factor.'},then:ride(6,4,24,12),after:'12.',hint:'Count in 6s.'},
  {k:'type',story:'One light blinks every 3 seconds, another every 5 seconds. Both blink now.',say:'After how many seconds together again?',pic:ride(3,5,30,0),answer:'15',wrong:{'8':'8 is 3 add 5.','30':'They blink together sooner.'},then:ride(3,5,30,15),after:'At 15 seconds.',hint:'Count in 5s until it is in the 3s.'},
 ],
};
export default lesson;
