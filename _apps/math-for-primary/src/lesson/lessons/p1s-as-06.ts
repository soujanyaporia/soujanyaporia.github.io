import {box,dot,text} from '../../stage/kit';
import type {Picture,Paint} from '../../stage/types';
import type {FlowLesson} from '../types';
import {say,zone} from './shared-early';

/** The idea: add two first, then the third; every group is counted once. What children get wrong: stopping after two groups. */
const C:Paint[]=['blue','orange','green'];
/** Three baskets of balls; `join` puts the first two together. */
const three=(a:number,b:number,c:number,join=0):Picture=>{const n=[a,b,c],xs=[28,80,132];return [...n.flatMap((k,g)=>{const x=join&&g<2?(g===0?40:66):xs[g];return Array.from({length:k},(_,i)=>dot(`g${g}_${i}`,x-6+(i%2)*12+(join&&g<2?0:0),18+Math.floor(i/2)*11,5,C[g]));}),...(join?[box('ring',53,40,54,60,'pale','',{flat:true,o:.01}),text('t1',53,76,String(a+b),14,'blue'),text('t2',132,76,String(c),14,'green')]:n.map((k,g)=>text(`t${g+1}`,xs[g],76,String(k),14,C[g])))];};
const total=(a:number,b:number,c:number,parts:(string|number)[]):Picture=>three(a,b,c,1).filter(s=>!s.id.startsWith('t')).concat(say('s',parts,80,11));
const lesson:FlowLesson={
 can:'add three small numbers, two at a time',
 beats:[
  {k:'slide',say:'Slide the first two groups together.',min:0,max:5,start:0,goal:5,pic:v=>[...three(3,2,4).filter(s=>v<5||(s.id!=='t1'&&s.id!=='t2')).map(s=>s.id.startsWith('g0_')?{...s,x:s.x+v*2.6}:s.id.startsWith('g1_')?{...s,x:s.x-v*2.6}:s),...(v===5?[text('t1',54,76,'5',14,'blue')]:[])],off:()=>'Push them right together.',after:'3 and 2 make 5. Now only one more group.',hint:'Slide to the end.'},
  {k:'choose',say:'Now add the last group. 5 + 4 =',pic:three(3,2,4,1),options:[{t:'9',ok:true},{t:'5',why:'Do not stop! The green group is still waiting.'},{t:'54',why:'We join the groups, not the digits.'}],then:total(3,2,4,[5,'+',4,'=',9]),after:'Two first, then the third. 9 in all.',hint:'Count on 4 from 5.'},
  {k:'choose',story:'Zara adds 4 + 3 + 5 and says 7.',say:'What happened?',pic:three(4,3,5),options:[{t:'She forgot the last group',ok:true},{t:'7 is right',why:'Count every ball. Are there only 7?'},{t:'She took away',why:'All the signs are plus.'}],then:total(4,3,5,[7,'+',5,'=',12]),after:'4 + 3 = 7, and 7 + 5 = 12.',hint:'There are three groups.'},
  {k:'tap',say:'Tap two numbers that make 10.',pic:[box('p',28,40,36,30,'blue','6',{size:18}),box('q',80,40,36,30,'orange','4',{size:18}),box('r',132,40,36,30,'green','7',{size:18}),text('pl',54,45,'+',14),text('pm',106,45,'+',14)],hit:['p','q','r'],ok:['p','q'],wrong:'Which pair fills a box of ten?',then:[...say('s',['6','+','4','+','7'],34,13),...say('u',[10,'+',7,'=',17],66,13)],after:'10 and 7 make 17. Making 10 is easy.',hint:'6 and what make 10?'},
  {k:'type',say:'8 + 2 + 5 = ?',pic:say('s',['8','+','2','+','5'],45,18),answer:'15',wrong:{'10':'Keep going. Add the 5 too.','13':'8 + 5 misses the 2.'},then:[...say('s',['8','+','2','+','5'],30,15),...say('u',[10,'+',5,'=',15],66,15)],after:'8 + 2 = 10, then 15.',hint:'8 and 2 make 10.'},
  {k:'drag',say:'Put the two that make 10 in the box.',pic:[zone('z',80,66,100,38),...[0,1,2].map(i=>box(`p${i}`,36+i*44,22,32,22,C[i],String([7,1,3][i]),{size:14}))],move:['p0','p1','p2'],into:{z:['p0','p2']},wrong:'Which two fill a box of ten?',then:[...say('s',[7,'+',1,'+',3],30,15),...say('u',[10,'+',1,'=',11],66,15)],after:'7 and 3 make 10. Then 1 more: 11.',hint:'7 and what make 10?'},
  {k:'type',say:'1 + 9 + 6 = ?',pic:say('s',['1','+','9','+','6'],45,18),answer:'16',wrong:{'10':'That is only 1 + 9. Add 6.','7':'Add the 9 too.'},then:[...say('s',['1','+','9','+','6'],30,15),...say('u',[10,'+',6,'=',16],66,15)],after:'1 and 9 make 10. Then 16.',hint:'Find the friends of 10.'},
  {k:'many',say:'Tap every sum that makes 12.',cards:['3 + 4 + 5','6 + 6 + 1','2 + 8 + 2','5 + 5 + 3'],ok:[0,2],wrong:{1:'6 + 6 + 1 is 13.',3:'5 + 5 + 3 is 13.'},after:'3 + 4 + 5 and 2 + 8 + 2 are both 12.',hint:'Add two, then the third.'},
  {k:'type',story:'Mei picks 7 red, 3 yellow and 4 pink flowers.',say:'How many flowers?',pic:Array.from({length:14},(_,i)=>dot(`f${i}`,20+(i%7)*20,30+Math.floor(i/7)*30,7.5,i<7?'red':i<10?'yellow':'pink')),answer:'14',wrong:{'10':'That is red and yellow. Add the pink ones.','11':'Count all three colours.'},then:say('s',[10,'+',4,'=',14],45,18),after:'7 + 3 = 10, and 4 more is 14.',hint:'7 and 3 make 10.'},
 ],
 film:{scenes:[
  {say:'Ravi, Siti and Jun each have some balls. They want to count them all.',pic:three(3,2,4)},
  {say:'First, Ravi and Siti put theirs together.',pic:three(3,2,4),then:three(3,2,4,1)},
  {say:'Five. But is that all of them?',pic:three(3,2,4,1),ask:{options:['No, Jun too','Yes'],ok:0,no:{1:'Look at the green balls. They are still waiting.'}}},
  {say:'Jun joins in. Five and four make nine!',pic:three(3,2,4,1),then:total(3,2,4,[5,'+',4,'=',9])},
  {say:'Next game. Six, five and four. A clever trick is coming.',pic:say('s',[6,'+',5,'+',4],45,18)},
  {say:'Which two numbers make a friendly ten?',pic:say('s',[6,'+',5,'+',4],45,18),ask:{options:['6 and 4','6 and 5'],ok:0,no:{1:'Six and five make eleven. Try the other pair.'}}},
  {say:'Six and four make ten. Then five more makes fifteen. Easy!',pic:say('s',[6,'+',5,'+',4],45,18),then:[...say('s',[6,'+',5,'+',4],30,15),...say('u',[10,'+',5,'=',15],66,15)]},
  {say:'Add two, then add the last one. Never leave a group behind.',pic:three(3,2,4),then:total(3,2,4,[9])},
 ]},
};
export default lesson;
