import {box,brace,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {ruler} from './shared-things';

/**
 * Draw a line to measure. The idea: put the pencil on 0, draw, and stop at the number you want.
 * What children get wrong is starting at the edge of the ruler or at 1, so the line comes out wrong.
 */
const U=11,X=14,at=(v:number)=>X+U*v;
const hops=(a:number,b:number):Picture=>Array.from({length:b-a},(_,i)=>({id:`h${i}`,k:'hop' as const,x:at(a+i),y:74,x2:at(a+i+1),y2:74,up:-6,fill:'blue' as const,d:i*220}));
/** A line drawn from mark a to mark b, with the pencil standing at its end. */
const tip=(b:number):Picture=>[{id:'ptip',k:'poly',x:at(b),y:43,pts:[[0,0],[-3.5,-7],[3.5,-7]],fill:'pale',line:true},box('pbody',at(b),25,7,22,'orange',undefined,{flat:true,line:true})];
const go=(a:number,b:number,more:Picture=[]):Picture=>[line('ln',at(a),44,at(b),44,'blue',{w:2.2}),dot('d',at(a),44,2,'blue'),...tip(b),...ruler('r',X,48,U,12),...more];
const lesson:FlowLesson={
 can:'draw a line that is just the length you want',
 beats:[
  {k:'slide',say:'Slide the pencil. Draw a line 6 cm long.',min:0,max:12,start:0,goal:6,pic:v=>go(0,v),off:v=>v<6?`It stops at ${v}. Keep drawing.`:`It stops at ${v}. That is too long.`,after:'Start at 0, stop at 6. The line is 6 cm.',then:go(0,6,hops(0,6)),hint:'Stop the point at 6.'},
  {k:'slide',say:'Now draw 11 cm.',min:0,max:12,start:2,goal:11,pic:v=>go(0,v,[text('t',80,84,`${v} cm`,11,'blue')]),off:v=>v<11?`It is ${v} cm. A bit more.`:`It is ${v} cm. Go back.`,after:'From 0 to 11 is 11 cm.',hint:'Find 11 on the ruler.'},
  {k:'tap',say:'Tap where your line should start.',pic:[...ruler('r',X,40,U,12),dot('e',at(0)-5,28,4.5,'pink'),dot('z',at(0)+5,28,4.5,'pink'),dot('o',at(1)+5,28,4.5,'pink'),line('a',at(0)-5,32,X-5,40,'grey',{w:.7}),line('b',at(0)+5,32,at(0),40,'grey',{w:.7}),line('c',at(1)+5,32,at(1),40,'grey',{w:.7})],hit:['e','z','o'],ok:['z'],wrong:{e:'That is the edge of the wood. Where is the 0 mark?',o:'That is 1. We start counting before it.'},after:'Start on the 0 mark.',hint:'Follow each thin line down.'},
  {k:'choose',story:'Mei wants 6 cm. She starts at 1 and stops at 6.',say:'How long is her line?',pic:go(1,6),options:[{t:'5 cm',ok:true},{t:'6 cm',why:'Count the steps under the blue line.'},{t:'7 cm',why:'The line does not even reach back to 0.'}],then:go(1,6,hops(1,6)),after:'Only 5 steps. Her line is too short.',hint:'Count from 1 to 6.'},
  {k:'slide',say:'Mei starts at 1. Make her line 6 cm.',min:2,max:12,start:6,goal:7,pic:v=>go(1,v),off:v=>`From 1 to ${v} is ${v-1} cm.`,after:'6 steps from 1 ends at 7.',then:go(1,7,hops(1,7)),hint:'Count 6 steps from 1.'},
  {k:'type',say:'A 5 cm line starts at 3. Where does it stop?',pic:go(3,3),answer:'8',wrong:{'5':'5 is how long it is. It starts at 3, not 0.','2':'Go forwards from 3, not back.','7':'Count 5 steps, not 4.'},then:go(3,8,hops(3,8)),after:'5 steps on from 3 is 8.',hint:'Hop 5 times from 3.'},
  {k:'choose',say:'Which line is 7 cm long?',pic:[...ruler('r',X,56,U,12),line('a',at(0),14,at(6),14,'purple',{w:2.4}),line('b',at(0),30,at(7),30,'teal',{w:2.4}),line('c',at(1),46,at(7),46,'pink',{w:2.4})],options:[{t:'The green one',ok:true},{t:'The purple one',why:'It starts at 0. What number does it reach?'},{t:'The pink one',why:'It ends at 7, but where does it start?'}],after:'It goes from 0 to 7.',hint:'Check both ends of each line.'},
  {k:'choose',say:'About how long is this line?',pic:[line('ln',at(0),44,at(8)-2,44,'blue',{w:2.2}),...ruler('r',X,48,U,12)],options:[{t:'About 8 cm',ok:true},{t:'About 7 cm',why:'The end is past 7. Is it nearer 7 or 8?'},{t:'About 9 cm',why:'It does not reach 9, or even 8.'}],after:'The end is very close to 8.',hint:'Which number is the end nearest to?'},
  {k:'type',say:'Ben draws from 0 to 4, then 3 cm more. How long?',pic:go(0,4,hops(0,4)),answer:'7',unit:'cm',wrong:{'4':'He drew 3 more.','1':'The line grows. Count on 3.','3':'That is only the new bit.'},then:go(0,7,hops(0,7)),after:'4 and 3 more make 7 cm.',hint:'Count on 3 from 4.'},
 ],
 film:{scenes:[
  {say:'Aisha wants a line six centimetres long, for a bracelet string.',pic:[line('ln',40,52,120,52,'blue',{w:2.2}),text('q',80,38,'6 cm',14,'blue')]},
  {say:'She takes her ruler and her pencil. Where should she start?',pic:ruler('r',X,48,U,12),ask:{options:['On the zero mark','At the edge of the wood','On the one'],ok:0,no:{1:'There is a little bit of wood before zero. It is not part of the count.',2:'Then the first centimetre would be missing.'}}},
  {say:'On zero! Then she draws along the ruler.',pic:go(0,0),then:go(0,3)},
  {say:'One, two, three, four, five, six. Stop!',pic:go(0,3),then:go(0,6,hops(0,6))},
  {say:'Jun starts at one instead, and stops at six.',pic:go(1,1),then:go(1,6)},
  {say:'How long is Jun’s line?',pic:go(1,6),ask:{options:['Five centimetres','Six centimetres'],ok:0,no:{1:'Count the steps under his line.'}}},
  {say:'Only five. His line is one step short.',pic:go(1,6),then:go(1,6,[...hops(1,6),line('m',at(0),44,at(1),44,'red',{w:2.2,dash:true})])},
  {say:'Remember. Start on zero, stop on the number you want.',pic:go(0,6),then:go(0,6,[brace('br',at(0),at(6),68,'6 cm')])},
 ]},
};
export default lesson;
