import {box,brace,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {pencil,ruler} from './shared-things';

/**
 * How long is it? The idea: length is how many centimetre steps there are from 0 to the other end.
 * What children get wrong is lining the thing up with the edge of the ruler, or reading the end number when it starts at 1.
 */
const U=11,X=14,at=(v:number)=>X+U*v;
/** A pencil from mark `a` to mark `b`, above a ruler. */
const on=(a:number,b:number,more:Picture=[]):Picture=>[...pencil('p',at(a),at(b),30,11),...ruler('r',X,44,U,12),...more];
const marks=(a:number,b:number):Picture=>[line('s',at(a),24,at(a),50,'blue',{dash:true,w:.8}),line('e',at(b),30,at(b),50,'blue',{dash:true,w:.8})];
const hops=(a:number,b:number):Picture=>Array.from({length:b-a},(_,i)=>({id:`h${i}`,k:'hop' as const,x:at(a+i),y:72,x2:at(a+i+1),y2:72,up:-7,fill:'blue' as const,d:i*250}));
const ribbons=(a:number,b:number):Picture=>[box('a',at(a/2),20,U*a,8,'pink',undefined,{flat:true}),box('b',at(b/2),34,U*b,8,'teal',undefined,{flat:true}),...ruler('r',X,48,U,12)];
const lesson:FlowLesson={
 can:'measure how long something is with a ruler',
 beats:[
  {k:'slide',say:'Slide the pencil to start at 0.',min:0,max:5,start:3,goal:0,pic:v=>on(v,v+7),off:v=>`It starts at ${v}. Bring it to 0.`,after:'Start at 0. The point is at 7, so it is 7 cm.',then:on(0,7,[...marks(0,7),brace('br',at(0),at(7),65,'7 cm')]),hint:'Look for the 0 on the ruler.'},
  {k:'slide',say:'Make the pencil 9 cm long.',min:2,max:12,start:4,goal:9,pic:v=>on(0,v,[text('t',80,80,`${v} cm`,12,'blue')]),off:v=>`It is ${v} cm now. We want 9.`,after:'From 0 to 9 is 9 cm.',hint:'Stop the point at 9.'},
  {k:'tap',say:'Tap the pencil that is ready to measure.',pic:[...pencil('a',at(0),at(6),16,11,'teal'),...pencil('b',at(1),at(7),33,11),...ruler('r',X,46,U,12),line('z',at(0),9,at(0),52,'blue',{dash:true,w:.7})],hit:['ab','bb'],ok:['ab'],wrong:'Look where this one begins. Is it at 0?',after:'It starts right at 0, not at the end of the wood.',hint:'Follow the blue line up from 0.'},
  {k:'type',say:'How long is this pencil?',pic:on(0,5),answer:'5',unit:'cm',wrong:{'6':'Count the spaces, not the lines. Look at the number under the point.','4':'Look at the number under the point.'},then:on(0,5,hops(0,5)),after:'5 steps of 1 cm. It is 5 cm.',hint:'Read the number at the point.'},
  {k:'choose',story:'Ravi says, “The end is at 8, so it is 8 cm.”',say:'Is he right?',pic:on(2,8,marks(2,8)),options:[{t:'No, it is 6 cm',ok:true},{t:'Yes, 8 cm',why:'It does not start at 0. Where does it begin?'},{t:'No, it is 2 cm',why:'2 is where it starts. How far does it go from there?'}],then:on(2,8,[...marks(2,8),...hops(2,8)]),after:'From 2 to 8 is 6 steps. 6 cm.',hint:'Count the steps between the blue lines.'},
  {k:'type',say:'Count the steps. How long is it?',pic:on(3,7),answer:'4',unit:'cm',wrong:{'7':'7 is where it ends. It starts at 3.','3':'3 is where it starts.','5':'Count the spaces, not the lines.'},then:on(3,7,hops(3,7)),after:'From 3 to 7 is 4 steps.',hint:'Hop from 3 to 7.'},
  {k:'choose',say:'Which ribbon is longer?',pic:ribbons(8,11),options:[{t:'The green one',ok:true},{t:'The pink one',why:'Both start at 0. Which one reaches a bigger number?'},{t:'They are the same',why:'Look at the right ends.'}],then:[...ribbons(8,11),line('e',at(8),14,at(8),48,'blue',{dash:true,w:.8}),brace('br',at(8),at(11),70,'3 cm')],after:'11 cm is 3 cm longer than 8 cm.',hint:'Both start at 0. Look at where they stop.'},
  {k:'type',say:'How much longer is the pink ribbon?',pic:ribbons(10,6),answer:'4',unit:'cm',wrong:{'10':'That is the whole pink ribbon. Find the extra bit.','16':'Do not put them together. Find the extra bit.','6':'That is the green ribbon.'},then:[...ribbons(10,6),line('e',at(6),28,at(6),48,'blue',{dash:true,w:.8}),brace('br',at(6),at(10),70,'4 cm')],after:'From 6 to 10 is 4 cm more.',hint:'Count on from the green end to the pink end.'},
  {k:'tap',say:'Tap the number where an 8 cm stick ends.',pic:[dot('s',at(0),26,3,'brown'),...ruler('r',X,36,U,12),box('a',76,76,18,16,'white','7',{size:10}),box('b',102,76,18,16,'white','8',{size:10}),box('c',128,76,18,16,'white','9',{size:10}),line('la',76,68,at(7),54,'grey',{w:.7}),line('lb',102,68,at(8),54,'grey',{w:.7}),line('lc',128,68,at(9),54,'grey',{w:.7})],hit:['a','b','c'],ok:['b'],wrong:'From 0, how many steps to here?',then:[box('s',at(4),26,U*8,8,'brown',undefined,{flat:true}),...ruler('r',X,36,U,12),...hops(0,8).map(s=>({...s,y:64,y2:64} as Picture[number]))],after:'It starts at 0 and ends at 8.',hint:'It starts at 0. Go 8 steps.'},
 ],
 film:{scenes:[
  {say:'Mei and Ben both want to know how long this pencil is.',pic:pencil('p',36,124,45,14)},
  {say:'So they take a ruler. It has little steps. Each one is one centimetre.',pic:on(0,6),then:on(0,6,hops(0,1))},
  {say:'Ben starts the pencil at one. It ends at seven.',pic:on(0,6),then:on(1,7,marks(1,7))},
  {say:'Is the pencil seven centimetres long?',pic:on(1,7,marks(1,7)),ask:{options:['No','Yes'],ok:0,no:{1:'The first step, from zero to one, has no pencil on it.'}}},
  {say:'No. Count only the steps under the pencil. There are six.',pic:on(1,7,marks(1,7)),then:on(1,7,[...marks(1,7),...hops(1,7)])},
  {say:'Mei slides it to zero. Now the point shows six. Easy!',pic:on(1,7),then:on(0,6,[...marks(0,6),brace('br',at(0),at(6),65,'6 cm')])},
  {say:'This one starts at zero too. How long is it?',pic:on(0,10),ask:{options:['Ten centimetres','Nine centimetres','Eleven centimetres'],ok:0,no:{1:'Look at the number right under the point.',2:'Look at the number right under the point.'}}},
  {say:'Ten centimetres.',pic:on(0,10),then:on(0,10,hops(0,10))},
  {say:'Remember. Start at zero, then read the other end.',pic:on(0,8,marks(0,8))},
 ]},
};
export default lesson;
