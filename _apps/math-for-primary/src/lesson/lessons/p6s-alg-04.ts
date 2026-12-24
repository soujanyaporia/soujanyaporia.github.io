import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bag,group,marble} from './shared-ratio';

/**
 * Put the number in. The idea: swap the letter for its number, and 3n means 3 lots of n, so multiply first.
 * What children get wrong: with x = 5 they read 2x as 25 (side by side) or as 2 + 5.
 */
const say=(t:string,y=80,size=13,fill:'ink'|'orange'|'green'='ink'):Picture=>[text('e',80,y,t,size,fill)];
/** b bags each labelled with x (or its number), then `ones` marbles. */
const mix=(b:number,ones:number,label='x',t='',w=22):Picture=>[...group('g',80,40,b,ones,{w,label}),...(t?say(t,76,13):[])];
/** 3 boxes of y squares and 2 loose squares. */
const shaded=(y:number,on=false):Picture=>[...[0,1,2].flatMap(j=>[box(`f${j}`,30+j*40,38,32,36,'pale','',{flat:true,line:true}),...Array.from({length:y},(_,i)=>box(`s${j}_${i}`,21+j*40+(i%3)*9,27+Math.floor(i/3)*9,8,8,on?'blue':'white',undefined,{flat:true,line:true}))]),...[0,1].map(i=>box(`l${i}`,142,32+i*10,8,8,on?'blue':'white',undefined,{flat:true,line:true}))];
const lesson:FlowLesson={
 can:'work out the value of an expression when you know the letter',
 beats:[
  {k:'slide',say:'3x + 2: slide to fill each bag with 4.',min:1,max:9,start:1,goal:4,pic:v=>mix(3,2,String(v),`3 × ${v} + 2 = ${3*v+2}`),off:v=>`Each bag holds ${v}. We want 4.`,after:'When x is 4, 3x + 2 is 3 × 4 + 2 = 14.',hint:'The number on the bag is x.'},
  {k:'choose',story:'When k = 3, Priya writes 5k + 2 as 53 + 2 = 55.',say:'What went wrong?',pic:[...[0,1,2,3,4].map(i=>bag(`b${i}`,29+i*21,38,18,'3')).flat(),marble('m0',136,44,4),marble('m1',147,44,4),...say('5k + 2, k = 3',76)],options:[{t:'5k means 5 × 3',ok:true},{t:'5k means 5 + 3',why:'5 + 3 would be one bag of 3 and 5 more. How many bags are there?'},{t:'She should add 5 + 3 + 2',why:'5k is 5 lots of k, not 5 added to k.'}],then:[...[0,1,2,3,4].map(i=>bag(`b${i}`,29+i*21,38,18,'3')).flat(),marble('m0',136,44,4),marble('m1',147,44,4),...say('5 × 3 + 2 = 17',76,13,'green')],after:'5 bags of 3 and 2 more: 17, not 55.',hint:'How many bags, and how many in each?'},
  {k:'tap',say:'y = 6. How many squares are 3y + 2? Tap.',pic:[...shaded(6),box('a',36,76,32,15,'white','11',{size:11,line:true}),box('b',80,76,32,15,'white','20',{size:11,line:true}),box('c',124,76,32,15,'white','38',{size:11,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'11 adds 3 and 6 and 2. 3y means 3 boxes of 6.',c:'36 is the digits side by side. Multiply 3 by 6.'},then:[...shaded(6,true),...say('3 × 6 + 2 = 20',76,12,'green')],after:'3 boxes of 6 and 2 more make 20.',hint:'Count the squares in all the boxes, then the 2.'},
  {k:'type',say:'Find 4x + 8 when x = 2.',pic:mix(4,8,'x','',20),answer:'16',wrong:{'50':'4x is 4 × 2, not 42.','14':'4x is 4 × 2, not 4 + 2.','40':'Do 4 × 2 first, then add 8.'},then:mix(4,8,'2','4 × 2 + 8 = 16',20),after:'4 × 2 + 8 = 16.',hint:'Swap x for 2, then multiply first.'},
  {k:'drag',say:'a = 5. Drag each expression worth 15 into the box.',pic:[box('z',80,30,110,40,'pale','',{flat:true,line:true}),text('t',80,58,'worth 15',8),box('p1',22,76,28,15,'yellow','3a',{size:10}),box('p2',60,76,28,15,'yellow','a + 10',{size:8}),box('p3',100,76,28,15,'yellow','2a + 3',{size:8}),box('p4',138,76,28,15,'yellow','20 − a',{size:8})],move:['p1','p2','p3','p4'],into:{z:['p1','p2','p4']},wrong:'Put 5 in place of a in each one, then work it out.',after:'3 × 5, 5 + 10 and 20 − 5 are 15. 2 × 5 + 3 is 13.',hint:'Try a = 5 in each.'},
  {k:'choose',say:'b = 9. What is 40 − 3b?',pic:[text('e',80,52,'40 − 3b',20)],options:[{t:'13',ok:true},{t:'333',why:'40 − 3 first is wrong. 3b is one term: 3 × 9.'},{t:'28',why:'3b is 3 × 9, not 3 + 9.'}],then:[text('e',80,32,'40 − 3b',14),text('f',80,68,'40 − 27 = 13',18,'green')],after:'Multiply first: 3 × 9 = 27, then 40 − 27 = 13.',hint:'Work out 3b on its own first.'},
  {k:'type',say:'Find 2x + 6 when x = 5.',pic:mix(2,6,'x','',30),answer:'16',wrong:{'31':'2x is 2 × 5, not 25.','13':'2x is 2 × 5, not 2 + 5.','256':'Side by side is not multiplying. 2x means 2 × 5.'},then:mix(2,6,'5','2 × 5 + 6 = 16',30),after:'2 × 5 + 6 = 16.',hint:'Fill each bag with 5.'},
  {k:'choose',story:'A taxi fare is 3 + 2k dollars for k km. Mei rides 6 km.',say:'What does she pay?',pic:[{id:'c',k:'pic',n:'car',x:40,y:44,w:44},text('e',114,50,'3 + 2k',18)],options:[{t:'$15',ok:true},{t:'$30',why:'That adds 3 and 2 before multiplying. Only the 2 goes with k.'},{t:'$11',why:'2k is 2 × 6, not 2 + 6.'}],then:[{id:'c',k:'pic',n:'car',x:28,y:44,w:36},text('e',106,50,'3 + 2 × 6 = $15',14,'green')],after:'2 × 6 = 12, then add 3: $15.',hint:'Times before plus.'},
  {k:'type',story:'A stall sells n cups of soya milk and earns 2n − 5 dollars after costs.',say:'What does it earn if n = 40?',pic:[{id:'c',k:'pic',n:'cup',x:40,y:45,w:40},text('e',112,50,'2n − 5',18)],answer:'75',unit:'$',wrong:{'235':'2n is 2 × 40, not 240.','37':'2n is 2 × 40, not 2 + 40.','70':'Double 40 first, then take away 5.'},after:'2 × 40 − 5 = 75.',hint:'Swap n for 40.'},
 ],
 film:{scenes:[
  {say:'Here is a secret code: three x plus one. What is it worth?',pic:mix(3,1,'x','3x + 1')},
  {say:'It depends on x! Today each bag holds two marbles.',pic:mix(3,1,'x','3x + 1'),then:mix(3,1,'2','3x + 1')},
  {say:'Ben writes thirty two plus one. Thirty three!',pic:mix(3,1,'2','3x + 1'),then:mix(3,1,'2','32 + 1 = 33 ?')},
  {say:'Is that right?',pic:mix(3,1,'2','32 + 1 = 33 ?'),ask:{options:['No','Yes'],ok:0,no:{1:'Count the marbles. Three bags of two, and one more. Are there thirty three?'}}},
  {say:'No. Three x means three lots of x. Three times two is six.',pic:mix(3,1,'2','32 + 1 = 33 ?'),then:mix(3,1,'2','3 × 2 + 1')},
  {say:'Then add the loose one. Seven.',pic:mix(3,1,'2','3 × 2 + 1'),then:mix(3,1,'2','3 × 2 + 1 = 7')},
  {say:'Now x is ten. What is three x plus one?',pic:mix(3,1,'10','3x + 1'),ask:{options:['Thirty one','Fourteen','Three hundred and eleven'],ok:0,no:{1:'Three x is three times ten, not three plus ten.',2:'Do not put the digits side by side. Multiply.'}}},
  {say:'Three times ten is thirty, and one more is thirty one.',pic:mix(3,1,'10','3x + 1'),then:mix(3,1,'10','3 × 10 + 1 = 31')},
  {say:'Swap the letter for its number. Multiply before you add.',pic:mix(3,1,'x','3x + 1'),then:mix(3,1,'x','3 × x + 1')},
 ]},
};
export default lesson;
