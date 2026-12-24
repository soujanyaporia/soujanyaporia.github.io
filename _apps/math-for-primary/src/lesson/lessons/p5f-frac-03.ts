import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-frac-03';
import {recut,row,sum} from './shared-fractionsa';

/**
 * P5 foundation: the P3 film, with harder pairs on the screens.
 * The idea: give both the same bottom number, then compare the tops. The slip: comparing tops or bottoms alone.
 */
const two=(a:number,b:number,c:number,d:number,v=0):Picture=>{const one=(id:string,y:number,n:number,m:number,fill:'orange'|'blue')=>v&&v%m===0?row(id,y,m,n,v/m,fill):row(id,y,m,n,1,fill);return [...one('a',24,a,b,'orange'),...one('b',62,c,d,'blue')];};
const lesson:FlowLesson={...base,
 can:'compare and order fractions with denominators up to 12',
 beats:[
  {k:'slide',say:'Find a number of pieces that fits sixths and quarters.',min:1,max:12,start:1,goal:12,pic:v=>two(5,6,3,4,v),off:v=>v%6===0?'Fits sixths, not quarters.':v%4===0?'Fits quarters, not sixths.':'That fits neither bar.',after:'5/6 = 10/12 and 3/4 = 9/12, so 5/6 is bigger.',hint:'Count in 6s and in 4s.'},
  {k:'slide',say:'Now compare 3/5 and 7/10. Find the fitting cut.',min:1,max:10,start:1,goal:10,pic:v=>two(3,5,7,10,v),off:v=>v%5===0?'Fits fifths, not tenths.':'The fifths cannot be cut into that many.',after:'3/5 = 6/10, which is less than 7/10.',hint:'10 is a multiple of 5.'},
  {k:'choose',story:'Ben says 5/8 < 5/12, because 8 is less than 12.',say:'What is right?',pic:two(5,8,5,12),options:[{t:'5/8 is bigger',ok:true},{t:'Ben is right',why:'Both take 5 pieces. Which pieces are larger, eighths or twelfths?'},{t:'They are equal',why:'Same top, but the pieces differ in size.'}],then:two(5,8,5,12,24),after:'Same number of pieces, and eighths are bigger.',hint:'Which pieces are larger?'},
  {k:'type',say:'3/4 = ?/12. Then compare it with 7/12.',pic:two(3,4,7,12),answer:'9',wrong:{'11':'Multiply by 3, do not add 8.','3':'Each quarter is 3 twelfths.','7':'7 belongs to the other fraction.'},then:two(3,4,7,12,12),after:'9/12 > 7/12, so 3/4 > 7/12.',hint:'4 × 3 = 12.'},
  {k:'choose',say:'Which is bigger, 4/7 or 3/5?',pic:two(4,7,3,5),options:[{t:'3/5',ok:true},{t:'4/7',why:'Write both in thirty fifths and count.'},{t:'They are equal',why:'20/35 and 21/35 are not the same.'}],then:[...sum('a',80,24,[[4,7],'=',[20,35]],12,22),...sum('b',80,66,[[3,5],'=',[21,35]],12,22)],after:'21/35 beats 20/35.',hint:'35 fits both 7 and 5.'},
  {k:'drag',say:'Order these, smallest first.',pic:[...[0,1,2].map(i=>box(`z${i}`,32+i*48,62,40,26,'pale','',{flat:true,line:true})),text('small',32,84,'smallest',7),text('big',128,84,'biggest',7),...[['a',80,'2/3'],['b',128,'5/12'],['c',32,'5/6']].map(([id,x,t])=>box(id as string,x as number,26,28,18,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z0:['b'],z1:['a'],z2:['c']},wrong:'Write all three in twelfths.',then:[...sum('a',80,45,[[5,12],'<',[8,12],'<',[10,12]],14,22)],after:'5/12, 8/12, 10/12.',hint:'12 fits 3, 6 and 12.'},
  {k:'many',say:'Tap every fraction smaller than 1/2.',cards:['4/9','7/12','3/7','6/11','5/10'],ok:[0,2],pic:recut('b',14,45,132,26,2,1),wrong:{1:'Half of 12 is 6. 7 is more.',3:'Half of 11 is 5 and a half. 6 is more.',4:'5/10 is exactly a half.'},after:'Less than half: the top is less than half the bottom.',hint:'Halve each bottom number.'},
  {k:'type',story:'Siti ran 5/8 km. Jun ran 7/12 km.',say:'How many twenty fourths of a km did Siti run?',pic:two(5,8,7,12),answer:'15',wrong:{'14':'That is Jun’s distance.','21':'Multiply 5 by 3, the same as 8.','5':'Each eighth is 3 twenty fourths.'},then:two(5,8,7,12,24),after:'15/24 beats 14/24: Siti ran further.',hint:'8 × 3 = 24.'},
 ],
};
export default lesson;
