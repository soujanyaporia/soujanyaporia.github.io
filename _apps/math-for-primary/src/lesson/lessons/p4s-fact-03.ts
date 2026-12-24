import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,trains} from './shared-bignumbers';

/**
 * Multiples they share. The idea: two hoppers from 0; where both land is a common multiple.
 * What children get wrong: mixing multiples with factors, and always multiplying the two numbers (40 for 4 and 10).
 */
export const ride=(a:number,b:number,max:number,to:number,tb=to):Picture=>[text('ta',14,11,`jumps of ${a}`,9,'blue',{at:'start'}),text('tb',14,86,`jumps of ${b}`,9,'orange',{at:'start'}),...trains(a,b,max,to,tb)];
const cells=(hot:number[]=[]):Picture=>Array.from({length:24},(_,i)=>box(`n${i+1}`,17+i%8*18,21+Math.floor(i/8)*24,16,20,hot.includes(i+1)?'yellow':'white',String(i+1),{size:9,line:true,flat:true}));
const sort:Picture=[box('za',29,56,46,40,'pale','',{flat:true,line:true}),box('zb',80,56,46,40,'pale','',{flat:true,line:true}),box('zc',131,56,46,40,'pale','',{flat:true,line:true}),text('la',29,86,'of 2 only',8,'blue'),text('lb',80,86,'of both',8,'green'),text('lc',131,86,'of 5 only',8,'orange'),...cards('c',[15,20,8],18,{w:36,size:11})];
const lesson:FlowLesson={
 can:'find the first number two times tables both reach',
 beats:[
  {k:'slide',say:'Blue jumps in 3s. Slide until it meets orange.',min:3,max:18,step:3,start:3,goal:12,pic:v=>ride(3,4,24,v,12),off:v=>`Blue is on ${v}. Orange is waiting on 12.`,after:'Both land on 12. It is a multiple of 3 and of 4.',hint:'Orange stops at 4, 8, 12.'},
  {k:'slide',say:'Both keep hopping. Slide to their next meeting place.',min:13,max:24,start:13,goal:24,pic:v=>ride(3,4,24,v),off:v=>v%3===0?`Only blue lands on ${v}.`:v%4===0?`Only orange lands on ${v}.`:`No one lands on ${v}.`,after:'24 is the next one. Common multiples come again and again.',hint:'Watch for both kinds of hops landing together.'},
  {k:'tap',say:'Tap every number that is in the 4s AND 6s tables.',pic:cells(),hit:Array.from({length:24},(_,i)=>`n${i+1}`),ok:['n12','n24'],wrong:'That number is not in both tables. Count in 4s, then in 6s.',then:cells([12,24]),after:'4, 8, 12… and 6, 12… meet at 12 and 24.',hint:'Count in 6s and see which are also in the 4s.'},
  {k:'choose',story:'Wei Jie says the smallest common multiple of 4 and 10 is 40, because 4 × 10 = 40.',say:'Is he right?',pic:ride(4,10,40,0),options:[{t:'No, 20 comes first',ok:true},{t:'Yes, always multiply them',why:'40 is shared, but count in 10s: what comes before 40?'},{t:'No, it is 14',why:'14 is 4 add 10. It is not in the 10s table.'}],then:ride(4,10,40,20),after:'40 is a common multiple, but 20 gets there first.',hint:'List the 10s: 10, 20, 30… which is also in the 4s?'},
  {k:'type',say:'Smallest common multiple of 6 and 8?',pic:ride(6,8,48,0),answer:'24',wrong:{'48':'48 works, but something smaller does too.','2':'2 is a factor of both. A multiple is in the tables.','14':'14 is 6 add 8.'},then:ride(6,8,48,24),after:'8, 16, 24 and 6, 12, 18, 24.',hint:'Count in 8s and stop at one in the 6s.'},
  {k:'many',say:'Tap every multiple of 6.',cards:['6','1','3','18','60'],ok:[0,3,4],wrong:{1:'1 is a factor of 6. Multiples of 6 are 6 or bigger.',2:'3 is a factor of 6, not a multiple.'},after:'Multiples grow: 6, 12, 18 and on to 60.',hint:'Which are in the 6 times table?'},
  {k:'type',say:'Smallest common multiple of 4 and 8?',pic:ride(4,8,32,0),answer:'8',wrong:{'32':'Count in 8s. Is 8 itself in the 4s?','4':'4 is not in the 8s table.','16':'16 works, but 8 comes first.'},then:ride(4,8,32,8),after:'8 is in the 4s, so the bigger number can be the answer.',hint:'Try 8 itself first.'},
  {k:'drag',say:'Sort these multiples of 2 and 5.',pic:sort,move:['c0','c1','c2'],into:{za:['c2'],zb:['c1'],zc:['c0']},wrong:'Count in 2s, then in 5s. Which tables is each in?',then:[...ride(2,5,20,20)],after:'10 and 20 are in both tables.',hint:'Multiples of 2 are even. Multiples of 5 end in 0 or 5.'},
  {k:'choose',say:'Which is a common multiple of 3 and 5?',options:[{t:'30',ok:true},{t:'20',why:'20 ÷ 3 leaves 2 over.'},{t:'12',why:'12 is not in the 5s table.'},{t:'8',why:'8 is 3 add 5.'}],pic:ride(3,5,30,0),then:ride(3,5,30,30),after:'15 and 30 are in both tables.',hint:'It must end in 0 or 5.'},
  {k:'type',story:'Buns come in packs of 6. Cups come in packs of 8.',say:'You want as many buns as cups. What is the fewest buns?',pic:[box('a',44,45,54,36,'orange','6 buns',{size:11}),box('b',116,45,54,36,'sky','8 cups',{size:11})],answer:'24',wrong:{'48':'48 matches too, but it is not the fewest.','14':'14 cannot be made from packs of 6.','2':'Count in 6s and 8s until they meet.'},then:[box('a',44,45,54,36,'orange','4 packs',{size:11}),box('b',116,45,54,36,'sky','3 packs',{size:11}),text('m',80,80,'24 buns, 24 cups',10)],after:'4 packs of buns and 3 packs of cups make 24 each.',hint:'Find the first number in the 6s and the 8s.'},
 ],
 film:{scenes:[
  {say:'A frog jumps two steps at a time. A rabbit jumps five.',pic:ride(2,5,20,0),then:ride(2,5,20,5,5)},
  {say:'The frog’s numbers are multiples of two.',pic:ride(2,5,20,4,5),then:ride(2,5,20,8,5)},
  {say:'Where will they first land on the same number?',pic:ride(2,5,20,8,5),ask:{options:['Ten','Seven','One'],ok:0,no:{1:'Seven is two add five. Does the frog ever land there?',2:'Jumps only go forwards, two or five at a time.'}}},
  {say:'Ten! It is in both times tables: a common multiple.',pic:ride(2,5,20,8,5),then:ride(2,5,20,10)},
  {say:'Keep going and they meet again at twenty.',pic:ride(2,5,20,10),then:ride(2,5,20,20)},
  {say:'Now jumps of six and jumps of nine.',pic:ride(6,9,36,0)},
  {say:'Is the first meeting at six times nine, which is fifty four?',pic:ride(6,9,36,0),ask:{options:['No, sooner','Yes, always'],ok:0,no:{1:'Count in nines: nine, eighteen. Is eighteen in the six times table?'}}},
  {say:'They meet sooner, at eighteen. Count the jumps and see.',pic:ride(6,9,36,0),then:ride(6,9,36,18)},
  {say:'Remember: count in both tables until they match.',pic:ride(6,9,36,18),then:ride(6,9,36,36)},
 ]},
};
export default lesson;
