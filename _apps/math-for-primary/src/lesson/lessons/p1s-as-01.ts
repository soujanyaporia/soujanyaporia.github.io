import {axis,box,hop,numberLine,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {row,say,zone} from './shared-early';

/** The idea: adding joins two groups; hold the bigger number and count on. What children get wrong: 9 + 3 = 11, counting the 9 as the first step. */
const groups=(a:number,b:number,gap=0):Picture=>[...Array.from({length:a},(_,i)=>pic(`r${i}`,'apple',16+i%4*14-gap,28+Math.floor(i/4)*15,13)),...Array.from({length:b},(_,i)=>pic(`g${i}`,'orange',102+i%4*14+gap,28+Math.floor(i/4)*15,13))];
const joined=(a:number,b:number):Picture=>Array.from({length:a+b},(_,i)=>{const top=i<a,k=top?i:i-a;return pic(top?`r${k}`:`g${k}`,top?'apple':'orange',80+(k-((top?a:b)-1)/2)*17,top?28:48,15);});
const line=(a:number,v:number,min=5,max=15):Picture=>{const at=axis(12,148,min,max);return [...numberLine('n',12,148,58,min,max,1,{size:8}),box('s',at(a),29,18,15,'blue',String(a),{size:10}),...Array.from({length:v},(_,i)=>hop(`h${i}`,at(a+i),at(a+i+1),54,'',14)).flat(),...(v?[text('e',at(a+v),82,'▲',7,'orange')]:[])];};
const lesson:FlowLesson={
 can:'add two groups by counting on from the bigger one',
 beats:[
  {k:'slide',say:'Slide to push the fruit together.',min:0,max:10,start:0,goal:10,pic:v=>[...groups(5,3,-v*1.4),...say('s',v===10?['5','+','3','=','8']:['5','+','3'],76)],off:()=>'Push them all the way together.',after:'5 and 3 join to make 8.',hint:'Slide to the end.'},
  {k:'choose',say:'How many fruit altogether?',pic:groups(6,2),options:[{t:'8',ok:true},{t:'6',why:'Those are only the apples. The oranges join too.'},{t:'4',why:'We are joining, so there will be more, not fewer.'}],then:[...joined(6,2),...say('s',['6','+','2','=','8'],70)],after:'Start at 6, then say 7, 8.',hint:'Keep 6 in your head. Count the oranges.'},
  {k:'slide',say:'Start at 9. Add 3 jumps.',min:0,max:5,start:0,goal:3,pic:v=>line(9,v),off:v=>`That is ${v} jumps. We need 3.`,after:'Jump to 10, 11, 12. So 9 + 3 = 12.',hint:'The first jump lands on 10.'},
  {k:'choose',story:'Kai adds 9 + 3. He counts, “9, 10, 11.” He says 11.',say:'What went wrong?',pic:line(9,2),options:[{t:'He counted 9 as a jump',ok:true},{t:'Nothing, it is 11',why:'Count the jumps in the picture. Are there 3?'},{t:'He should take away',why:'We are joining groups, so the number grows.'}],then:line(9,3),after:'Start at 9. The first jump says 10.',hint:'9 is where we stand, not a jump.'},
  {k:'choose',say:'2 + 8. Which is quicker?',pic:[...row('a',2,32,{x:40,fill:'red'}),...row('b',8,56,{x:80,fill:'orange',gap:13})],options:[{t:'Start at 8, count 2',ok:true},{t:'Start at 2, count 8',why:'That works, but it is 8 jumps. Can you do fewer?'},{t:'Start at 1',why:'You already know there are 8. No need to start over.'}],then:[...row('a',2,56,{x:138,fill:'red',gap:13}),...row('b',8,56,{x:65,fill:'orange',gap:13}),...say('s',['8','+','2','=','10'],28)],after:'Start big: 8, then 9, 10.',hint:'Which group is bigger?'},
  {k:'type',say:'12 birds sit. 4 more come. How many?',pic:[...Array.from({length:12},(_,i)=>pic(`r${i}`,'bird',16+i%6*15,30+Math.floor(i/6)*18,13)),...Array.from({length:4},(_,i)=>pic(`g${i}`,'bird',126+i%2*17,30+Math.floor(i/2)*18,13))],answer:'16',wrong:{'15':'Do not count 12 as a jump. Say 13 first.','8':'More birds came, so the answer is bigger than 12.','12':'4 more birds joined. Count on.'},then:say('s',['12','+','4','=','16'],50,18),after:'12, then 13, 14, 15, 16.',hint:'Count on 4 from 12.'},
  {k:'drag',say:'Drag beads over until there are 7.',pic:[zone('z',104,46,92,48),...row('a',4,38,{x:94,fill:'blue',gap:17,r:7}),...[0,1,2,3,4].map(i=>({id:`p${i}`,k:'dot' as const,x:12+i%2*18,y:24+Math.floor(i/2)*22,r:7,fill:'pink' as const}))],move:['p0','p1','p2','p3','p4'],into:{z:3},wrong:'4 are in already. Count on to 7.',then:[...row('a',7,45,{fill:i=>i<4?'blue':'pink',gap:19,r:7}),...say('s',['4','+','3','=','7'],74)],after:'4 and 3 more make 7.',hint:'Say 5, 6, 7 as you drop.'},
  {k:'type',say:'3 + 14 = ?',pic:line(14,0,10,20),answer:'17',wrong:{'16':'Count 3 jumps: 15, 16, 17.','11':'We are adding, so go forward.'},then:line(14,3,10,20),after:'Start at 14, the bigger one. 15, 16, 17.',hint:'Start at 14 and jump 3.'},
  {k:'many',say:'Tap everything that makes 10.',cards:['6 + 4','5 + 3','8 + 2','7 + 4'],ok:[0,2],wrong:{1:'5 and 3 make 8.',3:'7 and 4 make 11, one too many.'},after:'6 and 4, and also 8 and 2.',hint:'Start big and count on.'},
 ],
 film:{scenes:[
  {say:'Aisha has six apples. Her grandma brings three oranges.',pic:[...groups(6,0),pic('k','girl',130,46,30)],then:[...groups(6,3),pic('k','girl',80,70,26)]},
  {say:'She puts all the fruit together. How many now?',pic:groups(6,3),then:joined(6,3)},
  {say:'We know there are six apples. So hold six, and count on.',pic:joined(6,3),then:[...joined(6,3),text('a',63,68,'7',11,'orange'),text('c',80,68,'8',11,'orange'),text('e',97,68,'9',11,'orange'),text('b',140,32,'6',12,'red')]},
  {say:'Next, two add nine. Where should we start counting?',pic:say('s',['2','+','9'],50,22),ask:{options:['At 9','At 2'],ok:0,no:{1:'That means nine little jumps. There is a shorter way.'}}},
  {say:'At nine! Then just two jumps: ten, eleven.',pic:line(9,0),then:line(9,2)},
  {say:'Now eight and three. Which number do we land on?',pic:line(8,0),ask:{options:['11','10'],ok:0,no:{1:'Do not count eight itself. The first jump lands on nine.'}}},
  {say:'Nine, ten, eleven. Three jumps.',pic:line(8,0),then:line(8,3)},
  {say:'Join the groups. Start big. Count on!',pic:groups(8,3),then:[...joined(8,3),...say('s',['8','+','3','=','11'],76)]},
 ]},
};
export default lesson;
