import {box,brace,dot,text,bar} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {work} from './shared-bignumbers';

/**
 * Give one, change two. The idea: moving 1 takes from one side and adds to the other, so the gap moves by 2.
 * What children get wrong: saying the gap changes by the number moved (counting only one side).
 */
const who=(a:number,b:number,v:number,na='Mei',nb='Ben'):Picture=>{const x=38,g=7.8,top=a-v,bot=b+v,out:Picture=[text('na',18,29,na,10,'blue'),text('nb',18,57,nb,10,'orange')];for(let i=0;i<a;i++){const moved=i>=top;out.push(dot(`a${i}`,x+g*(moved?b+(a-1-i):i),moved?54:26,3.3,'blue'));}for(let i=0;i<b;i++)out.push(dot(`b${i}`,x+g*i,54,3.3,'orange'));const gap=Math.abs(top-bot);out.push(text('g',80,80,gap?`${top>bot?na:nb} has ${gap} more`:'they have the same',11,gap?'ink':'green'));return out;};
/** Unit bars: the top is twice the bottom at first. */
const bars=(t:string,b:string,gap?:string):Picture=>[text('lt',22,31,'Top',10,'blue'),text('lb',22,57,'Bottom',10,'orange'),...bar('t',44,28,102,16,[{v:1,t,fill:'sky'},{v:1,t,fill:'sky'}]),...bar('u',44,54,51,16,[{v:1,t:b,fill:'yellow'}]),...(gap?[brace('br',95,146,64,gap,{fill:'red',size:9})]:[])];
const move=(n:number,gap:number):Picture=>[box('t',44,38,56,30,'sky','top',{size:12}),box('b',116,38,56,30,'yellow','bottom',{size:12}),text('m',80,16,`${n} move across →`,10),text('g',80,74,`now top has ${gap||'?'} more`,10,'blue')];
const lesson:FlowLesson={
 can:'work back from a new gap to the starting amounts',
 beats:[
  {k:'slide',say:'Mei gives Ben marbles. Make them have the same.',min:0,max:5,start:0,goal:3,pic:v=>who(10,4,v),off:v=>v<3?`Mei still has ${6-2*v} more. Give some more.`:`Now Ben has ${2*v-6} more. Give some back.`,after:'Mei gave 3, but the gap of 6 closed. Each one she gave closed 2.',hint:'Watch the gap number as you slide.'},
  {k:'slide',say:'Now slide until Mei has just 2 more.',min:0,max:5,start:0,goal:3,pic:v=>who(12,4,v),off:v=>`The gap is ${Math.abs(8-2*v)}. We want 2.`,after:'The gap went 8, 6, 4, 2. It drops by 2 each time.',hint:'Each marble moves the gap by 2.'},
  {k:'choose',say:'Mei gives Ben 1 marble. The gap gets smaller by…',pic:who(12,4,0),options:[{t:'2',ok:true},{t:'1',why:'Mei loses 1, and Ben also gains 1. Both changes count.'},{t:'4',why:'Only one marble moved. Count what happens to each row.'}],then:who(12,4,1),after:'Mei has 1 fewer and Ben has 1 more: the gap shrinks by 2.',hint:'Look at both rows.'},
  {k:'choose',story:'Jun says, “5 marbles move, so the gap shrinks by 5.”',say:'What is wrong?',pic:who(12,2,5),options:[{t:'It shrinks by 10, since both sides change',ok:true},{t:'It shrinks by 7',why:'Think: 5 go from the top, and 5 arrive at the bottom.'},{t:'Jun is right',why:'Mei loses 5. What happens to Ben as well?'}],then:who(12,2,0),after:'Before the move the gap was 10. Now it is 0.',hint:'Undo the move and compare gaps.'},
  {k:'type',say:'Top has 20 more. 6 beads move down. New gap?',pic:move(6,0),answer:'8',wrong:{'14':'Both sides change, so take away 6 twice.','32':'Moving down makes the gap smaller.','26':'Top loses beads, so the gap shrinks.'},then:move(6,8),after:'20 take away 2 lots of 6 is 8.',hint:'The gap changes by 2 × 6.'},
  {k:'type',say:'Now backwards. After 6 move, the gap is 8.',pic:move(6,8),answer:'20',wrong:{'14':'Put back 2 lots of 6, not just 6.','2':'Going backwards the gap was bigger.'},then:work(['gap before = 8 + 6 + 6','= 20']),after:'Undo the move: add 2 lots of 6 back.',hint:'Before the move the gap was bigger.'},
  {k:'tap',say:'Top has twice the bottom. Tap the part that is the gap.',pic:bars('1 unit','1 unit'),hit:['t0','t1','u0'],ok:['t1'],wrong:'That part has a partner on the other row. The gap is what sticks out.',then:bars('1 unit','1 unit','gap = 1 unit'),after:'When top is twice the bottom, the gap equals the bottom.',hint:'Which part has nothing under it?'},
  {k:'type',story:'Top has twice as many beads as bottom. 13 move down. Then top has 13 more.',say:'What was the gap at first?',pic:bars('?','?','gap'),answer:'39',wrong:{'26':'That is only 2 lots of 13. Add the gap left after.','13':'That is the gap after. Undo the move.'},then:bars('39','39','13 + 13 + 13'),after:'13 left, plus 13 twice: the gap was 39.',hint:'Add 2 lots of 13 back onto 13.'},
  {k:'type',say:'So how many beads were in the top at first?',pic:bars('39','39','gap = 39'),answer:'78',wrong:{'39':'That is one unit. The top has 2 units.','52':'The top is 2 units of 39.'},then:work(['top = 2 units','2 × 39 = 78']),after:'1 unit is 39, so the top had 78.',hint:'The top is 2 units.'},
  {k:'type',story:'Again top is twice bottom. 10 beads move down. Top then has 26 more.',say:'How many were in the top at first?',pic:bars('?','?','gap'),answer:'92',wrong:{'46':'That is the gap, or 1 unit. The top is 2 units.','52':'Find the first gap: 26 + 10 + 10.','72':'Put back 10 twice, not once.'},then:bars('46','46','26 + 10 + 10 = 46'),after:'Gap 46 is one unit. Top is 2 × 46 = 92.',hint:'First find the gap before the move.'},
  {k:'choose',story:'Top had twice as many as bottom. 13 moved down, and top still had 13 more. Hafiz says bottom had 26.',say:'Why is that wrong?',pic:bars('?','?','gap'),options:[{t:'Bottom equals the first gap, and that was 39',ok:true},{t:'He should divide by 2',why:'Dividing does not undo the move. What did the gap look like before?'},{t:'Nothing is wrong',why:'Check it: with 26 on the bottom and 52 on top, is the new gap 13?'}],then:bars('39','39','gap = 39'),after:'Find the gap before the move first. Then use the “twice” clue.',hint:'Test 52 and 26 by moving 13.'},
 ],
 film:{scenes:[
  {say:'Siti has nine stickers. Ravi has three. Siti has six more.',pic:who(9,3,0,'Siti','Ravi')},
  {say:'Siti gives Ravi one sticker. How many more does she have now?',pic:who(9,3,0,'Siti','Ravi'),ask:{options:['Four more','Five more'],ok:0,no:{1:'She lost one, and something happened to Ravi too.'}}},
  {say:'Four more. She went down one and he went up one.',pic:who(9,3,0,'Siti','Ravi'),then:who(9,3,1,'Siti','Ravi')},
  {say:'Give two more, and the gap shrinks by four. Now they are equal.',pic:who(9,3,1,'Siti','Ravi'),then:who(9,3,3,'Siti','Ravi')},
  {say:'So if Siti gives five away, how much does the gap change?',pic:who(12,2,0,'Siti','Ravi'),ask:{options:['Ten','Five'],ok:0,no:{1:'Five leave her side, and five arrive on his. Count both.'}}},
  {say:'By ten! Twice the number she gave.',pic:who(12,2,0,'Siti','Ravi'),then:who(12,2,5,'Siti','Ravi')},
  {say:'To go back in time, add that change back on.',pic:move(5,4),then:work(['gap before = 4 + 5 + 5','= 14'])},
  {say:'Remember: give one, and the gap changes by two.',pic:who(9,3,0,'Siti','Ravi'),then:who(9,3,1,'Siti','Ravi')},
 ]},
};
export default lesson;
