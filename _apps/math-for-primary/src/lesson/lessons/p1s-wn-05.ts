import {axis,box,hop,numberLine,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/** The idea: a pattern is a frog making equal jumps. What children get wrong: after 40, 45, 50 they say 51, counting on by one. */
/** Stones in a row with numbers; the frog sits on the one at `on`. */
const stones=(nums:(number|string)[],on:number,step='',y=56):Picture=>{const g=150/nums.length,x=(i:number)=>5+g*(i+.5);return [...nums.map((n,i)=>box(`s${i}`,x(i),y,g-6,20,n==='?'?'yellow':'sky',String(n),{size:11,r:8})),...(step?nums.slice(1).flatMap((_,i)=>nums[i+1]==='?'&&step!=='?'?[]:hop(`h${i}`,x(i),x(i+1),y-13,step,14)):[]),frog(x(on),y-20)];};
const frog=(x:number,y:number):Picture[number]=>pic('frog','bird',x,step0(y),16);
const step0=(y:number)=>y-6;
const at=axis(12,148,0,20);
const jumps=(v:number):Picture=>[...numberLine('n',12,148,66,0,20,1,{every:5,size:8}),...Array.from({length:3},(_,i)=>hop(`h${i}`,at(i*v),at((i+1)*v),62,'',18+v*2)).flat(),pic('frog','bird',at(3*v),48,13),text('t',80,14,`jumps of ${v}: ${v}, ${v*2}, ${v*3}`,10)];
const lesson:FlowLesson={
 can:'find the jump in a number pattern and say what comes next',
 beats:[
  {k:'slide',say:'Birdie jumps 3 times. Make it land on 15.',min:1,max:6,start:2,goal:5,pic:jumps,off:v=>v<5?`It lands on ${v*3}. Jump longer.`:`It lands on ${v*3}. Jump shorter.`,after:'Every jump is 5: 5, 10, 15.',hint:'Each jump must be the same size.'},
  {k:'choose',say:'Where will Birdie land next?',pic:stones([2,4,6,8,'?'],3),options:[{t:'10',ok:true},{t:'9',why:'That is a jump of 1. How big were the other jumps?'},{t:'12',why:'That jumps over one stone. Count 2 from 8.'}],then:stones([2,4,6,8,10],4,'+2'),after:'Each jump is 2 more. 8 and 2 make 10.',hint:'From 2 to 4 is how many?'},
  {k:'choose',story:'Priya sees 40, 45, 50. She says next is 51.',say:'What would you tell Priya?',pic:stones([40,45,50,'?'],2),options:[{t:'Jump 5 again',ok:true},{t:'51 is right',why:'From 45 to 50 is more than one. Count it on your fingers.'},{t:'Go back to 45',why:'The numbers are getting bigger, not smaller.'}],then:stones([40,45,50,55],3,'+5'),after:'40, 45, 50, 55. Same jump every time.',hint:'Check the jumps you can see.'},
  {k:'type',say:'Big jumps! What comes next?',pic:stones([23,33,43,'?'],2),answer:'53',wrong:{'44':'That is only 1 more. From 33 to 43 is 10.','63':'That is two jumps. Jump once.'},then:stones([23,33,43,53],3,'+10'),after:'The tens go up: 2, 3, 4, 5.',hint:'Watch the first digit.'},
  {k:'type',say:'Now Birdie hops backwards. What is next?',pic:stones([20,18,16,'?'],2),answer:'14',wrong:{'18':'Birdie is going down, not back up.','15':'That is down 1. The jumps are 2.','17':'The numbers are getting smaller.'},then:stones([20,18,16,14],3,'−2'),after:'Each jump takes away 2.',hint:'20 to 18 is 2 less.'},
  {k:'drag',say:'Put each number on its stone.',pic:[...stones([30,35,'','',50],1),box('p',50,82,26,14,'white','45',{size:10,line:true}),box('q',110,82,26,14,'white','40',{size:10,line:true})],move:['p','q'],into:{s2:['q'],s3:['p']},wrong:'Jumps of 5. After 35 comes?',then:stones([30,35,40,45,50],4,'+5'),after:'30, 35, 40, 45, 50. All jumps of 5.',hint:'Count in fives.'},
  {k:'tap',say:'One stone is wrong. Tap it.',pic:stones([10,20,30,35,50],4).filter(s=>s.id!=='frog'),hit:['s0','s1','s2','s3','s4'],ok:['s3'],wrong:'That one fits. Count in tens and listen.',then:stones([10,20,30,40,50],4,'+10'),after:'It should be 40. Every jump is 10.',hint:'Check each jump, one by one.'},
  {k:'many',say:'Tap the patterns that jump by 2.',cards:['1, 3, 5','2, 4, 8','12, 14, 16','5, 10, 15'],ok:[0,2],wrong:{1:'2 to 4 is 2, but 4 to 8 is 4.',3:'These jumps are 5.'},after:'Check every jump, not just the first one.',hint:'Look at both jumps in each card.'},
  {k:'type',say:'Lift buttons: 9, 8, 7, then?',pic:stones([9,8,7,'?'],2),answer:'6',wrong:{'8':'The numbers are going down.','5':'That jumps over one. Just take away 1.'},then:stones([9,8,7,6],3,'−1'),after:'Going down by 1: 9, 8, 7, 6.',hint:'One less each time.'},
 ],
 film:{scenes:[
  {say:'Birdie is on the stones. Hop! Hop! Hop!',pic:stones([5,10,15,20],0),then:stones([5,10,15,20],2)},
  {say:'Look. Five, ten, fifteen. What is Birdie doing each time?',pic:stones([5,10,15,20],2),then:stones([5,10,15,20],2,'+5')},
  {say:'The same jump every time! Now where is the next stone?',pic:stones([10,15,20,'?'],2,'+5'),ask:{options:['25','21','30'],ok:0,no:{1:'That is a tiny jump of one. Birdie jumps five.',2:'That is two big jumps in one go.'}}},
  {say:'Twenty, and five more. Twenty-five!',pic:stones([10,15,20,'?'],2,'+5'),then:stones([10,15,20,25],3,'+5')},
  {say:'Now Birdie turns around. Ten, eight, six.',pic:stones([10,8,6,'?'],0),then:stones([10,8,6,'?'],2)},
  {say:'What number comes next, going this way?',pic:stones([10,8,6,'?'],2),ask:{options:['4','7','5'],ok:0,no:{1:'Seven is bigger than six. Birdie is going down.',2:'That is a jump of one. Check the other jumps.'}}},
  {say:'Four! Two less each time.',pic:stones([10,8,6,'?'],2),then:stones([10,8,6,4],3,'−2')},
  {say:'Find the jump. Check it again. Then hop!',pic:stones([3,6,9,12],0),then:stones([3,6,9,12],3,'+3')},
 ]},
};
export default lesson;
