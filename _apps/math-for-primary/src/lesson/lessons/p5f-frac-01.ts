import {box,dot,strip,text,frac} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {pick,recut,sum} from './shared-fractionsa';

/**
 * Parts of a whole or a group. The idea: a bar and a box of things work the same way; make equal parts, then count the ones you want against all of them.
 * What children get wrong: for a group they write wanted over the others (3/5 for 3 of 8), and they count unequal parts.
 */
/** `n` counters in rows of `cols`; the first `on` are orange. */
const set=(n:number,on:number,cols=Math.ceil(n/2),id='s',y=34,g=14):Picture=>Array.from({length:n},(_,i)=>dot(`${id}${i}`,80+(i%cols-(cols-1)/2)*g,y+(Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2)*g,g*.4,i<on?'orange':'blue'));
const named=(n:number,on:number,cols?:number):Picture=>[...set(n,on,cols),frac('f',80,72,on,n,13)];
/** `n` counters in `d` equal groups, each ringed; `take` groups are orange. */
const groups=(n:number,d:number,take:number):Picture=>{const e=n/d,W=144/d,cols=Math.min(e,d>4?2:d>2?3:4),g=Math.min(11,(W-5)/cols);return [...Array.from({length:d},(_,j)=>box(`g${j}`,8+W*(j+.5),34,W-3,56,j<take?'yellow':'pale','',{flat:true,line:true})),...Array.from({length:n},(_,i)=>{const j=Math.floor(i/e),k=i%e,rows=Math.ceil(e/cols);return dot(`s${i}`,8+W*(j+.5)+(k%cols-(cols-1)/2)*g,34+(Math.floor(k/cols)-(rows-1)/2)*g,g*.4,j<take?'orange':'blue');})];};
const answer=(n:number,d:number,take:number):Picture=>[...groups(n,d,take),text('t',80,77,`${take} of ${d} equal groups = ${n/d*take}`,10)];
const lesson:FlowLesson={
 can:'find and name fractions of one whole or of a group of things',
 beats:[
  {k:'slide',say:'Colour 3/8 of this set of 16 counters.',min:0,max:16,start:0,goal:6,pic:v=>[...set(16,v,8),text('t',80,72,`${v} of 16 orange`,10)],off:v=>v===3?'That is 3 counters out of 16. We want 3 out of every 8.':`${v} orange now. 16 is two lots of 8.`,then:[...set(16,6,8),...sum('m',80,72,[[6,16],'=',[3,8]],12,20)],after:'6 of 16 is the same as 3/8.',hint:'3 out of every 8.'},
  {k:'slide',say:'The same 3/4, on a bar. Cut it into 12 pieces.',min:1,max:4,start:1,goal:3,pic:k=>[...recut('b',14,30,132,28,4,3,k),frac('f',80,72,3*k,4*k,13)],off:k=>`${4*k} pieces now. We want 12.`,after:'9 of 12 equal pieces: the same amount as 3/4.',hint:'Each quarter into how many?'},
  {k:'choose',story:'A box has 3 red pens and 5 blue pens. Ben says 3/5 are red.',say:'What did Ben do wrong?',pic:set(8,3,8),options:[{t:'The bottom must count all 8 pens',ok:true},{t:'He should write 5/3',why:'5/3 is more than 1 whole. The red pens are only part of the box.'},{t:'Nothing, 3/5 is right',why:'3 and 5 compare red with blue. The whole is every pen.'}],then:named(8,3,8),after:'3 out of 8 pens are red.',hint:'What is the whole here?'},
  {k:'type',say:'What fraction of these counters is blue?',pic:set(12,7,6),answer:'5/12',wrong:{'5/7':'That compares blue with orange. Count all 12 at the bottom.','7/12':'That is the orange part.','12/5':'The whole goes at the bottom.'},then:[...set(12,7,6),frac('f',80,72,5,12,13)],after:'5 of the 12 are blue.',hint:'All counters go at the bottom.'},
  {k:'tap',say:'Which shape shows 1/4 coloured?',pic:[...strip('a',34,18,112,18,4,1),...[0,1,2,3].map(i=>box(`b${i}`,34+[0,14,40,66,112][i]+[14,26,26,46][i]/2,45,[14,26,26,46][i],18,i?'white':'orange',undefined,{flat:true,line:true})),...strip('c',34,72,112,18,5,1),pick('A',17,18),pick('B',17,45),pick('C',17,72)],hit:['A','B','C'],ok:['A'],wrong:{B:'4 pieces, but are they equal?',C:'Count the pieces. How many are there?'},after:'4 equal parts, 1 coloured.',hint:'Equal parts first.'},
  {k:'slide',say:'Find 3/4 of 24. Colour 3 of the 4 groups.',min:0,max:4,start:0,goal:3,pic:k=>[...groups(24,4,k),text('t',80,77,`${6*k} counters`,10)],off:k=>`${k} group${k===1?'':'s'}. We want 3 of the 4.`,then:answer(24,4,3),after:'24 ÷ 4 = 6, then 6 × 3 = 18.',hint:'Each group is one quarter.'},
  {k:'type',say:'Find 2/5 of 30.',pic:groups(30,5,0),answer:'12',wrong:{'6':'That is 1/5. Take 2 groups.','15':'30 ÷ 2 is a half.','28':'Do not take away 2.'},then:answer(30,5,2),after:'30 ÷ 5 = 6, then 6 × 2 = 12.',hint:'First find 1/5.'},
  {k:'drag',say:'7 of 21 pupils walk to school. Drag the simplest fraction.',pic:[...Array.from({length:21},(_,i)=>dot(`s${i}`,38+i%7*14,12+Math.floor(i/7)*11,4.2,i<7?'orange':'blue')),box('z',80,52,34,20,'pale','',{flat:true,line:true}),...[['a',36,'1/3'],['b',80,'1/2'],['c',124,'2/3']].map(([id,x,t])=>box(id as string,x as number,78,26,16,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['a']},wrong:'Put the 21 pupils in groups of 7. How many groups walk?',after:'7 of 21 is 1 of every 3.',hint:'Split 21 into groups of 7.'},
  {k:'many',say:'Tap every part of a group that equals 2/3.',cards:['4 of 6 marbles','2 of 5 pens','10 of 15 pupils','3 of 4 eggs','8 of 12 cards'],ok:[0,2,4],wrong:{1:'2 of 5 is 2/5. 3 of the 5 are the others.',3:'3 of 4 is 3/4.'},pic:groups(12,3,2),after:'Each of those is 2 of every 3.',hint:'Split each group into thirds.'},
  {k:'type',story:'A shop has 40 mooncakes. 5/8 of them have lotus paste.',say:'How many do not have lotus paste?',pic:groups(40,8,0),answer:'15',wrong:{'25':'That is how many do have it.','5':'5 is one group. How many groups are left?','35':'5/8 is not 5 mooncakes.'},then:answer(40,8,3),after:'3/8 of 40 = 15.',hint:'8/8 take away 5/8.'},
 ],
 film:{scenes:[
  {say:'One bar of chocolate, cut into four equal pieces. Three are orange.',pic:recut('b',14,45,132,28,4,3)},
  {say:'Now a box of eight counters. Three are orange. What fraction is orange?',pic:set(8,3,8,'s',45),ask:{options:['Three eighths','Three fifths'],ok:0,no:{1:'Five counts only the blue ones. The whole is all of them.'}}},
  {say:'Three eighths. The whole is every counter in the box.',pic:set(8,3,8,'s',45),then:named(8,3,8)},
  {say:'A group can be split into equal parts too.',pic:set(20,0,10),then:groups(20,4,0)},
  {say:'Four equal groups. Each group is one quarter of twenty.',pic:groups(20,4,0),then:answer(20,4,1)},
  {say:'How many counters are three quarters of twenty?',pic:answer(20,4,1),ask:{options:['Fifteen','Five','Three'],ok:0,no:{1:'That is just one quarter.',2:'Three is the number of groups. Count the counters.'}}},
  {say:'Three groups of five. Fifteen.',pic:answer(20,4,1),then:answer(20,4,3)},
  {say:'One thing or many things: equal parts first, then count.',pic:answer(20,4,3),then:recut('b',14,45,132,28,4,3)},
 ]},
};
export default lesson;
