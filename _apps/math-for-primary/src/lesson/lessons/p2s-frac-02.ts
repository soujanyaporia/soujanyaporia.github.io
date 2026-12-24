import {box,line,strip,text,frac,pic} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {pick} from './shared-fractionsa';

/**
 * Read and write fractions. The idea: the bottom number counts every equal part, the top counts the ones we want.
 * What children get wrong: they write coloured over white (3/5 for 3 of 8), or swap top and bottom.
 */
const bar=(n:number,on:number,y=28,h=24):Picture=>strip('s',14,y,132,h,n,on,'green');
const named=(n:number,on:number):Picture=>[...bar(n,on),frac('f',80,66,on,n,14)];
/** A bar with two empty number places under it. */
const slots=(top='',bottom=''):Picture=>[...bar(8,3,16,18),box('t',80,42,20,17,top?'yellow':'pale',top,{size:11,flat:true,line:true}),line('l',66,54,94,54,'ink',{w:1.4}),box('b',80,66,20,17,bottom?'yellow':'pale',bottom,{size:11,flat:true,line:true})];
const lesson:FlowLesson={
 can:'read and write a fraction with the right top and bottom numbers',
 beats:[
  {k:'slide',say:'Slide to colour 3 of the 5 parts.',min:0,max:5,start:0,goal:3,pic:v=>named(5,v),off:v=>`That is ${v} coloured. We want 3.`,after:'3 out of 5 parts. We write 3 over 5.',hint:'Count the green parts.'},
  {k:'slide',say:'One part is green. Cut the bar into 6 equal parts.',min:2,max:10,start:2,goal:6,pic:v=>named(v,1),off:v=>`That is ${v} parts. We need 6.`,after:'The bottom number is 6. It counts all the parts.',hint:'Watch the bottom number as you slide.'},
  {k:'drag',say:'3 of 8 parts are green. Drag the numbers into place.',pic:[...slots(),box('n3',34,54,20,17,'yellow','3',{size:11}),box('n8',126,54,20,17,'yellow','8',{size:11}),box('n5',126,76,20,17,'yellow','5',{size:11})],move:['n3','n8','n5'],into:{t:['n3'],b:['n8']},wrong:'Top: how many are green. Bottom: how many parts altogether.',then:slots('3','8'),after:'Three eighths. 3 green parts out of 8 parts.',hint:'Count all the parts for the bottom.'},
  {k:'choose',story:'Jun sees 3 green parts and 5 white parts. He writes 3 over 5.',say:'What would you tell Jun?',pic:bar(8,3,45),options:[{t:'Count all 8 parts for the bottom',ok:true},{t:'Jun is right',why:'How many parts is the whole bar cut into?'},{t:'He should write 5 over 3',why:'Count all the parts. Green ones are parts too.'}],then:[...bar(8,3,28),frac('f',80,66,3,8,14)],after:'The bottom number counts green and white together.',hint:'How many parts are there altogether?'},
  {k:'type',say:'7 parts. 4 are green. Key in the top number.',pic:bar(7,4,45),answer:'4',wrong:{'3':'3 are white. The top counts the green ones.','7':'7 is all the parts. That goes at the bottom.'},then:named(7,4),after:'4 over 7. We say four sevenths.',hint:'Count the green parts.'},
  {k:'choose',say:'How do we say this fraction?',pic:[frac('f',40,45,3,4,22),...bar(4,3,45,20).map(s=>({...s,x:66+s.x*.55,w:(s as {w:number}).w*.55}))],options:[{t:'three quarters',ok:true},{t:'four thirds',why:'Start with the top number: 3.'},{t:'three fours',why:'4 equal parts have a special name.'}],after:'3 over 4 is three quarters.',hint:'Say the top first. Then the size of the parts.'},
  {k:'tap',say:'Tap the picture that shows 2 over 3.',pic:[...strip('a',34,18,112,18,3,1,'green'),...strip('b',34,45,112,18,3,2,'green'),...strip('c',34,72,112,18,5,2,'green'),pick('A',17,18),pick('B',17,45),pick('C',17,72)],hit:['A','B','C'],ok:['B'],wrong:{A:'Here only 1 of the 3 parts is green.',C:'2 are green, but how many parts are there?'},after:'2 green parts out of 3 parts.',hint:'3 parts altogether, 2 of them green.'},
  {k:'many',say:'Tap every card that is true for 5 over 6.',pic:[frac('f',80,45,5,6,26)],cards:['five sixths','six fifths','6 equal parts altogether','5 of the parts are wanted','5 parts altogether'],ok:[0,2,3],wrong:{1:'Read the top number first.',4:'The bottom number counts all the parts.'},after:'6 parts altogether, 5 wanted: five sixths.',hint:'Top: wanted. Bottom: altogether.'},
  {k:'type',story:'Aisha has a tray of 9 curry puffs. 2 have egg.',say:'What fraction have egg? Key it in.',pic:Array.from({length:9},(_,i)=>box(`p${i}`,48+i%3*32,19+Math.floor(i/3)*26,28,22,i<2?'yellow':'brown',i<2?'egg':'',{size:8,r:9})),answer:'2/9',wrong:{'2/7':'7 have no egg. The bottom counts all the puffs.','9/2':'Top and bottom have swapped places.','7/9':'That is the ones with no egg.'},after:'2 out of 9 puffs: two ninths.',hint:'How many puffs altogether? How many with egg?'},
 ],
 film:{scenes:[
  {say:'Look at this bar. How can we say how much is green?',pic:bar(4,3,44)},
  {say:'First, count all the equal parts. One, two, three, four.',pic:bar(4,3,44),then:[...bar(4,3),text('n',80,66,'4 parts altogether',10)]},
  {say:'That number goes at the bottom.',pic:[...bar(4,3),line('l',68,62,92,62,'ink',{w:1.4})],then:[...bar(4,3),line('l',68,62,92,62,'ink',{w:1.4}),text('b',80,76,'4',13)]},
  {say:'Now count the green parts. What goes on top?',pic:[...bar(4,3),line('l',68,62,92,62,'ink',{w:1.4}),text('b',80,76,'4',13)],ask:{options:['3','1','4'],ok:0,no:{1:'That is the white part. Count the green ones.',2:'4 is all the parts. How many are green?'}}},
  {say:'Three! We read it as three quarters.',pic:[...bar(4,3),line('l',68,62,92,62,'ink',{w:1.4}),text('b',80,76,'4',13)],then:[...bar(4,3),line('l',68,62,92,62,'ink',{w:1.4}),text('t',80,56,'3',13,'green'),text('b',80,76,'4',13)]},
  {say:'Mei cuts a new bar into five parts, and colours two.',pic:bar(5,0,44),then:bar(5,2,44)},
  {say:'What fraction is green now?',pic:bar(5,2,44),ask:{options:['two fifths','two thirds','five halves'],ok:0,no:{1:'Three are white, but the bottom counts all five parts.',2:'The top is the green parts. The bottom is all the parts.'}}},
  {say:'Two fifths. Bottom: all the parts. Top: the ones you want.',pic:bar(5,2,44),then:[...named(5,2),pic('g','girl',128,68,20)]},
 ]},
};
export default lesson;
