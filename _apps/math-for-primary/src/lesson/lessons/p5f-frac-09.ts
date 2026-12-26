import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-frac-04';
import {recut,sum} from './shared-fractionsa';

/**
 * P5 foundation: the P3 film, with bigger numbers in both directions on the screens.
 * The idea: whatever happens to the bottom happens to the top. The slip: keeping the difference instead of the multiplier.
 */
type Part=string|[number|string,number|string];
const eq=(a:number,b:number,c:number|string,d:number|string,y=45,size=18):Picture=>sum('m',80,y,[[a,b],'=',[c,d]] as Part[],size,32);
const marked=(a:number,b:number,c:number,d:number,sign:string):Picture=>[...eq(a,b,c,d),text('u',17,49,sign,11,'teal'),text('t',143,49,sign,11,'teal')];
const bar=(a:number,b:number,k:number,c:number|string,d:number|string):Picture=>[...recut('b',14,30,132,28,b,a,k),...eq(a,b,c,d,68,14)];
const lesson:FlowLesson={...base,
 can:'find a missing number in two equal fractions',
 beats:[
  {k:'slide',say:'3/5 = ?/20. Cut until there are 20 pieces.',min:1,max:5,start:1,goal:4,pic:k=>bar(3,5,k,'?',20),off:k=>`${5*k} pieces now. We need 20.`,then:bar(3,5,4,12,20),after:'Bottom × 4, so top × 4: 12.',hint:'5 × what = 20?'},
  {k:'slide',say:'5/6 = 15/?. Cut until 15 pieces are orange.',min:1,max:4,start:1,goal:3,pic:k=>bar(5,6,k,15,'?'),off:k=>`${5*k} orange now. We need 15.`,then:bar(5,6,3,15,18),after:'Top × 3, so bottom × 3: 18.',hint:'5 × what = 15?'},
  {k:'tap',say:'4/9 = ?/63. Tap the multiplier.',pic:[...eq(4,9,'?',63,28,16),...['× 6','× 7','+ 54'].map((t,i)=>box('abc'[i],40+i*40,70,30,22,'yellow',t,{size:11}))],hit:['a','b','c'],ok:['b'],wrong:{a:'9 × 6 is 54, not 63.',c:'Adding changes the amount.'},then:marked(4,9,28,63,'× 7'),after:'4 × 7 = 28.',hint:'9 × what = 63?'},
  {k:'choose',story:'Ben says 7/8 = 39/40, because both numbers went up by 32.',say:'What is the right top number?',pic:eq(7,8,'?',40),options:[{t:'35',ok:true},{t:'39',why:'The bottom was multiplied, not added to.'},{t:'32',why:'32 is what was added to 8. What was 8 multiplied by?'}],then:marked(7,8,35,40,'× 5'),after:'8 × 5 = 40, so 7 × 5 = 35.',hint:'8 × what = 40?'},
  {k:'type',say:'36/48 = 3/?',pic:eq(36,48,3,'?'),answer:'4',wrong:{'15':'Do not take 33 away. Divide.','12':'12 is what divides both. Divide 48 by it.'},then:marked(36,48,3,4,'÷ 12'),after:'36 ÷ 12 = 3, so 48 ÷ 12 = 4.',hint:'36 ÷ what = 3?'},
  {k:'type',say:'?/11 = 24/88',pic:eq(0,11,24,88).map(s=>s.id==='m0'?{...s,n:'?'} as typeof s:s),answer:'3',wrong:{'8':'8 is the divisor. Divide 24 by it.','22':'88 ÷ 8 = 11. Divide 24 by 8 too.'},then:marked(3,11,24,88,'× 8'),after:'11 × 8 = 88, so 3 × 8 = 24.',hint:'11 × what = 88?'},
  {k:'drag',say:'2/7 = 10/?. Drag the bottom number.',pic:[...sum('m',80,28,[[2,7],'=',[10,'']],16,30),box('z',110,42,24,16,'pale','',{flat:true,line:true}),...[['a',36,'15'],['b',80,'35'],['c',124,'70']].map(([id,x,t])=>box(id as string,x as number,74,26,17,'yellow',t as string,{size:11}))],move:['a','b','c'],into:{z:['b']},wrong:'2 became 10. Do the same to 7.',then:marked(2,7,10,35,'× 5'),after:'Both × 5.',hint:'2 × what = 10?'},
  {k:'many',say:'Tap every pair that is equal.',cards:['5/8 = 25/40','4/7 = 12/15','18/27 = 2/3','9/11 = 45/55','6/10 = 2/5'],ok:[0,2,3],pic:recut('b',14,45,132,26,8,5),wrong:{1:'12 is 4 × 3, so the bottom is 7 × 3.',4:'6 ÷ 2 is 3, not 2.'},after:'The same multiplier or divisor top and bottom.',hint:'Check top and bottom separately.'},
  {k:'type',story:'In a class, 3/8 of the pupils wear glasses. 12 pupils wear glasses.',say:'How many pupils are in the class?',pic:eq(3,8,12,'?'),answer:'32',wrong:{'17':'Do not add 9. Multiply.','96':'12 is 3 × 4, so multiply 8 by 4.','20':'That is the pupils without glasses.'},then:marked(3,8,12,32,'× 4'),after:'3 × 4 = 12, so 8 × 4 = 32.',hint:'3 × what = 12?'},
 ],
};
export default lesson;
