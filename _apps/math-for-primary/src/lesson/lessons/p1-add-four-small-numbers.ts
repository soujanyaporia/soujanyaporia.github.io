import {box,brace,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {say,zone} from './shared-early';

/** The idea: join a pair at a time, picking pairs that make ten. What children get wrong: stopping before every number is used, or counting one twice. */
const F:Paint[]=['blue','orange','green','purple'];
const x=(i:number)=>26+i*36;
const cards=(n:number[],y=40,id='c'):Picture=>n.map((v,i)=>box(`${id}${i}`,x(i),y,28,26,F[i],String(v),{size:16}));
/** A tower of ten cubes: a of one colour, the rest of another. */
const ten=(id:string,cx:number,a:number,ca:Paint,cb:Paint):Picture=>Array.from({length:10},(_,i)=>box(`${id}${i}`,cx,80-i*4.7,12,4.4,i<a?ca:cb,undefined,{r:1}));
const pairs=(a:number,b:number,c:number,d:number,towers=false):Picture=>{const y=towers?18:45;return [box('c0',26,y,28,20,'blue',String(a),{size:14}),box('c1',60,y,28,20,'orange',String(b),{size:14}),box('c2',100,y,28,20,'green',String(c),{size:14}),box('c3',134,y,28,20,'purple',String(d),{size:14}),...(towers?[...ten('u',43,a,'blue','orange'),...ten('v',117,c,'green','purple'),text('p',62,62,'10',13),text('q',136,62,'10',13)]:[])];};
const lesson:FlowLesson={
 can:'add four small numbers, pairing the friends of ten first',
 beats:[
  {k:'slide',say:'Build the blue tower up to 10 with orange.',min:0,max:4,start:0,goal:3,pic:v=>[...Array.from({length:7+v},(_,i)=>box(`u${i}`,34,70-i*6.4,18,6,i<7?'blue':'orange',undefined,{r:1})),...say('s',[7,'+',v,'=',7+v],45,13,100)],off:v=>`That makes ${7+v}. We want 10.`,after:'7 and 3 are friends of ten.',hint:'Count up from 7.'},
  {k:'tap',say:'Tap a pair that makes 10.',pic:cards([8,5,2,6]),hit:['c0','c1','c2','c3'],ok:['c0','c2'],wrong:'Which two fill a tower of ten?',then:[...cards([8,5,2,6],26),brace('b',26,98,45,'10')],after:'8 and 2 make 10.',hint:'8 and what make 10?'},
  {k:'choose',say:'8 + 5 + 2 + 6. Then?',pic:[...say('s',[10,'+',5,'+',6],45,17)],options:[{t:'21',ok:true},{t:'15',why:'You left out the 6.'},{t:'16',why:'You left out the 5.'}],then:say('s',[10,'+',11,'=',21],45,17),after:'10, then 5 + 6 = 11, so 21.',hint:'Add 5 and 6 to 10.'},
  {k:'drag',say:'Give 3 and 6 their friends of 10.',pic:[zone('a',44,62,62,42),zone('b',116,62,62,42),box('f',29,62,26,22,'blue','3',{size:13}),box('g',101,62,26,22,'orange','6',{size:13}),box('p0',50,20,26,18,'purple','4',{size:12}),box('p1',80,20,26,18,'green','7',{size:12}),box('p2',110,20,26,18,'sky','8',{size:12})],move:['p0','p1','p2'],into:{a:['p1'],b:['p0']},wrong:'Count up to 10 from the number in the box.',then:[...pairs(3,7,6,4,false),...say('s',[10,'+',10,'=',20],75,17)],after:'10 and 10 make 20.',hint:'3 and what make 10?'},
  {k:'type',say:'4 + 9 + 6 + 1 = ?',pic:say('s',[4,'+',9,'+',6,'+',1],45,17),answer:'20',wrong:{'19':'Did you use the 1?','14':'Add every number, not just some.','10':'There are two tens.'},then:[...say('s',[4,'+',6,'=',10],30,13),...say('t',[9,'+',1,'=',10],52,13),...say('u',[20],76,16)],after:'Two tens: 20.',hint:'Pair 4 with 6.'},
  {k:'choose',story:'Ben adds 5 + 5 + 3 + 2 and says 13.',say:'What did he miss?',pic:cards([5,5,3,2]),options:[{t:'He left out the 2',ok:true},{t:'Nothing',why:'10, then 3, then 2. Is that 13?'},{t:'He added twice',why:'13 is too small for that.'}],then:say('s',[10,'+',3,'+',2,'=',15],45,15),after:'Every number must be counted once.',hint:'Point to each card.'},
  {k:'type',say:'2 + 3 + 4 + 5 = ?',pic:cards([2,3,4,5]),answer:'14',wrong:{'9':'Keep going past 4.','13':'Check your adding: 5, 9, then?','12':'Count all four cards.'},then:say('s',[5,'+',9,'=',14],45,17),after:'2 + 3 = 5, 4 + 5 = 9, and 14.',hint:'Do two pairs.'},
  {k:'many',say:'Tap every one that makes 20.',cards:['9 + 1 + 8 + 2','5 + 5 + 5 + 4','6 + 4 + 7 + 3','7 + 2 + 3 + 5'],ok:[0,2],wrong:{1:'10 and 9 is 19.',3:'That is 17.'},after:'Two tens make 20.',hint:'Look for two pairs of ten.'},
  {k:'type',story:'4 baskets hold 6, 3, 4 and 2 fish.',say:'How many fish?',pic:[box('a',26,45,28,30,'sky','6',{size:16}),box('b',62,45,28,30,'sky','3',{size:16}),box('c',98,45,28,30,'sky','4',{size:16}),box('d',134,45,28,30,'sky','2',{size:16})],answer:'15',wrong:{'13':'Count the 2 as well.','10':'That is 6 and 4. Keep going.'},then:say('s',[10,'+',5,'=',15],45,18),after:'10, plus 3 and 2, is 15.',hint:'6 and 4 make 10.'},
 ],
 film:{scenes:[
  {say:'Four friends each catch some fish. Six, five, four and five.',pic:cards([6,5,4,5])},
  {say:'Aisha adds them one by one. Slow! Is there a faster way?',pic:cards([6,5,4,5]),then:say('s',[6,'+',5,'+',4,'+',5],45,17)},
  {say:'Look for friends of ten. Who goes with six?',pic:say('s',[6,'+',5,'+',4,'+',5],45,17),ask:{options:['4','5'],ok:0,no:{1:'Six and five make eleven. We want ten.'}}},
  {say:'Four! Six and four make ten.',pic:pairs(6,4,5,5),then:pairs(6,4,5,5,true)},
  {say:'And five with five makes another ten.',pic:pairs(6,4,5,5,true)},
  {say:'So how many fish altogether?',pic:pairs(6,4,5,5,true),ask:{options:['20','10'],ok:0,no:{1:'There are two towers of ten, not one.'}}},
  {say:'Twenty! Pair them up, and use every number once.',pic:pairs(6,4,5,5,true),then:[...pairs(6,4,5,5,true),text('z',80,44,'20',16,'red')]},
 ]},
};
export default lesson;
