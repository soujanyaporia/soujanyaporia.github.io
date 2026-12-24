import {box,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {frame,say} from './shared-early';

/** The idea: a few facts (doubles, friends of ten) unlock their families. What children get wrong: counting every fact from the start again. */
const one=(a:number,b:number,parts:(string|number)[]):Picture=>[...frame('f',42,10,15,a+b,i=>i<a?'blue':'orange'),...say('s',parts,66,14)];
/** Two rows of dots for doubles. */
const dbl=(n:number,extra=0,parts:(string|number)[]=[]):Picture=>[...Array.from({length:n+extra},(_,i)=>({id:`a${i}`,k:'dot' as const,x:80-n*6+i*12,y:22,r:5,fill:i<n?'blue' as Paint:'red' as Paint})),...Array.from({length:n},(_,i)=>({id:`b${i}`,k:'dot' as const,x:80-n*6+i*12,y:38,r:5,fill:'orange' as Paint})),...say('s',parts,70,14)];
const fam=(a:number,b:number,n:number):Picture=>[...say('p',[a,'+',b,'=',n],16,12,80),...say('q',[b,'+',a,'=',n],36,12,80),...say('r',[n,'−',a,'=',b],56,12,80),...say('t',[n,'−',b,'=',a],76,12,80)];
const lesson:FlowLesson={
 can:'use one fact you know to find its whole family',
 beats:[
  {k:'slide',say:'Fill the ten. How many orange?',min:0,max:6,start:0,goal:4,pic:v=>one(6,v,[6,'+',v,'=',6+v]),off:v=>`That is ${6+v}. Fill all 10.`,after:'6 and 4 are friends of ten.',hint:'Fill every square.'},
  {k:'choose',say:'You know 6 + 4 = 10. So 4 + 6?',pic:one(6,4,[6,'+',4,'=',10]),options:[{t:'10',ok:true},{t:'2',why:'We are still adding. Swapping does not make it smaller.'},{t:'46',why:'Add them, do not put the digits side by side.'}],then:one(4,6,[4,'+',6,'=',10]),after:'Swap the parts, same total.',hint:'The same counters, in a new order.'},
  {k:'type',say:'And 10 − 6 = ?',pic:one(6,4,[10,'−',6]),answer:'4',wrong:{'16':'Take away, not add.','6':'6 go. Which colour is left?'},then:one(6,4,[10,'−',6,'=',4]),after:'The friend of 6 is left: 4.',hint:'Cover the blue counters.'},
  {k:'slide',say:'Make a double: the same in both rows.',min:2,max:10,start:3,goal:7,pic:v=>[...Array.from({length:7},(_,i)=>({id:`a${i}`,k:'dot' as const,x:44+i*12,y:30,r:5,fill:'blue' as Paint})),...Array.from({length:v},(_,i)=>({id:`b${i}`,k:'dot' as const,x:44+i*12-(v>7?(v-7)*4:0),y:48,r:5,fill:'orange' as Paint}))],off:v=>`${v} and 7 are not a double.`,after:'7 + 7 = 14. That is double 7.',hint:'Both rows need 7.'},
  {k:'type',say:'7 + 8 is double 7 and 1 more. So?',pic:dbl(7,1,[7,'+',8]),answer:'15',wrong:{'14':'That is 7 + 7. There is one extra red dot.','16':'8 + 8 is 16. One row has only 7.'},then:dbl(7,1,[14,'+',1,'=',15]),after:'14 and 1 make 15.',hint:'Start at 14.'},
  {k:'tap',say:'Tap the double.',pic:[box('p',44,26,52,22,'sky','6 + 7',{size:12}),box('q',116,26,52,22,'sky','8 + 8',{size:12}),box('r',44,64,52,22,'sky','9 + 8',{size:12}),box('s',116,64,52,22,'sky','5 + 4',{size:12})],hit:['p','q','r','s'],ok:['q'],wrong:'A double has the same number twice.',after:'8 + 8 is double 8: 16.',hint:'Two numbers the same.'},
  {k:'choose',story:'Jun counts from 1 again for 6 + 4.',say:'What is quicker?',pic:one(6,4,[6,'+',4]),options:[{t:'Remember 6 + 4 = 10',ok:true},{t:'Count backwards',why:'That is even more steps.'},{t:'Count from 1 slowly',why:'You can keep the fact in your head.'}],after:'Know one fact and use it again.',hint:'You met this pair already.'},
  {k:'drag',say:'Fill the family of 3, 5 and 8.',pic:[text('a',34,18,'3 + 5 =',11),text('b',34,38,'8 − 5 =',11),text('c',34,58,'8 − 3 =',11),box('x',72,14,20,14,'pale','',{flat:true,line:true}),box('y',72,34,20,14,'pale','',{flat:true,line:true}),box('z',72,54,20,14,'pale','',{flat:true,line:true}),box('p',118,20,22,16,'white','5',{size:11,line:true}),box('q',140,44,22,16,'white','8',{size:11,line:true}),box('r',112,62,22,16,'white','3',{size:11,line:true})],move:['p','q','r'],into:{x:['q'],y:['r'],z:['p']},wrong:'3 and 5 make 8. Take one part, keep the other.',after:'One family: 3, 5 and 8.',hint:'3 + 5 is the whole.'},
  {k:'type',say:'9 + 5 = 14. So 14 − 9 = ?',pic:say('s',[9,'+',5,'=',14],45,18),answer:'5',wrong:{'23':'Taking away makes less.','9':'You took 9 away. What is left?'},then:fam(9,5,14),after:'One fact, four in the family.',hint:'The other part.'},
  {k:'many',say:'Tap every pair that makes 10.',cards:['1 + 9','4 + 5','3 + 7','8 + 2'],ok:[0,2,3],wrong:{1:'4 and 5 make 9.'},after:'1 and 9, 3 and 7, 8 and 2.',hint:'Ten squares, all full.'},
 ],
 film:{scenes:[
  {say:'Siti has a secret. She does not count these. She just knows!',pic:one(5,5,[5,'+',5])},
  {say:'Five and five fill a whole ten. That is one fact.',pic:one(5,5,[5,'+',5]),then:one(5,5,[5,'+',5,'=',10])},
  {say:'Now six blue and four orange. What is the total?',pic:one(6,4,[6,'+',4]),ask:{options:['10','9'],ok:0,no:{1:'Are any squares empty? Look again.'}}},
  {say:'Ten! Swap them, four and six, and it is still ten.',pic:one(6,4,[6,'+',4,'=',10]),then:one(4,6,[4,'+',6,'=',10])},
  {say:'Doubles are easy too. Six and six make twelve.',pic:dbl(6,0,[6,'+',6]),then:dbl(6,0,[6,'+',6,'=',12])},
  {say:'Then what is six and seven?',pic:dbl(6,1,[6,'+',7]),ask:{options:['13','11'],ok:0,no:{1:'There is one more dot, so it goes up, not down.'}}},
  {say:'Thirteen: double six, and one more.',pic:dbl(6,1,[6,'+',7]),then:dbl(6,1,[6,'+',7,'=',13])},
  {say:'Keep a few facts in your head, and the families come free.',pic:fam(6,7,13)},
 ]},
};
export default lesson;
