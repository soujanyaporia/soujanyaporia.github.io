import {box,strip} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-frac-04';
import {recut,row,sum} from './shared-fractionsa';

/**
 * P5 foundation: the P4 film, with harder pairs and measures on the screens.
 * The idea: same size pieces first, then work with the tops. The slip: adding tops and bottoms.
 */
const two=(a:number,m:number,c:number,n:number,v=0):Picture=>{const one=(id:string,y:number,t:number,b:number,fill:'orange'|'blue')=>row(id,y,b,t,v&&v%b===0?v/b:1,fill);return [...one('a',24,a,m,'orange'),...one('b',62,c,n,'blue')];};
const result=(n:number,a:number,b:number,op:'+'|'−'='+'):Picture=>[...strip('j',14,30,132,26,n,a).map((s,i)=>(op==='+'?i>=a&&i<a+b:i>=a-b&&i<a)?{...s,fill:op==='+'?'blue':'pale'} as Shape:s),...sum('m',80,68,[[a,n,'orange'],op,[b,n,'blue'],'=',[op==='+'?a+b:a-b,n]],11,18)];
const lesson:FlowLesson={...base,
 can:'add and subtract unlike fractions without a calculator',
 beats:[
  {k:'slide',say:'2/3 + 1/4: find the cut that fits both.',min:1,max:12,start:1,goal:12,pic:v=>two(2,3,1,4,v),off:v=>v%3===0?'Fits thirds, not quarters.':v%4===0?'Fits quarters, not thirds.':'That fits neither bar.',then:result(12,8,3),after:'8/12 + 3/12 = 11/12.',hint:'Count in 3s and in 4s.'},
  {k:'slide',say:'Now 4/5 − 1/2. Find the fitting cut.',min:1,max:10,start:1,goal:10,pic:v=>two(4,5,1,2,v),off:v=>v%5===0?'Fits fifths, not halves.':v%2===0?'Fits halves, not fifths.':'That fits neither bar.',then:result(10,8,5,'−'),after:'8/10 − 5/10 = 3/10.',hint:'Count in 5s until it is even.'},
  {k:'choose',story:'Ravi writes 3/4 + 1/5 = 4/9.',say:'How can you tell it is wrong?',pic:two(3,4,1,5),options:[{t:'4/9 is less than 3/4',ok:true},{t:'It should be 4/20',why:'The tops must change too when the pieces change.'},{t:'It is not wrong',why:'Adding more to 3/4 cannot give less than a half.'}],then:result(20,15,4),after:'The answer is 19/20, bigger than 3/4.',hint:'Estimate first.'},
  {k:'type',say:'5/6 − 3/8. Key it in.',pic:two(5,6,3,8),answer:'11/24',wrong:{'2/2':'Do not take away the bottoms. Use 24ths.','2/24':'Change the tops too: 20/24 and 9/24.'},then:[...sum('m',80,45,[[20,24],'−',[9,24],'=',[11,24]],16,26)],after:'20/24 − 9/24 = 11/24.',hint:'24 fits 6 and 8.'},
  {k:'tap',say:'Tap the smallest number of pieces for 1/6 + 4/9.',pic:[...sum('m',80,30,[[1,6],'+',[4,9]],16,28),...['15','18','54'].map((t,i)=>box('abc'[i],40+i*40,70,30,22,'yellow',t,{size:12}))],hit:['a','b','c'],ok:['b'],wrong:{a:'15 is not in the 6 or 9 times table.',c:'54 works, but a smaller number does too.'},then:sum('m',80,45,[[3,18],'+',[8,18],'=',[11,18]],16,26),after:'3/18 + 8/18 = 11/18.',hint:'Count in 9s: which is in the 6 table?'},
  {k:'type',say:'3/10 + 1/4. Key it in.',pic:two(3,10,1,4),answer:'11/20',wrong:{'4/14':'Do not add the bottoms.','4/20':'3/10 is 6/20 and 1/4 is 5/20.'},then:sum('m',80,45,[[6,20],'+',[5,20],'=',[11,20]],16,26),after:'6/20 + 5/20 = 11/20.',hint:'20 fits 10 and 4.'},
  {k:'drag',say:'7/12 + 1/3 = ?. Drag the answer.',pic:[...sum('m',62,30,[[7,12],'+',[1,3],'=',''],13,21),box('z',126,30,30,24,'pale','',{flat:true,line:true}),...[['a',36,'8/15'],['b',80,'11/12'],['c',124,'8/12']].map(([id,x,t])=>box(id as string,x as number,74,32,17,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['b']},wrong:'Change 1/3 into twelfths.',then:result(12,7,4),after:'1/3 = 4/12, so 11/12.',hint:'1/3 = ?/12.'},
  {k:'many',say:'Tap every sum equal to 1/2.',cards:['1/3 + 1/6','1/4 + 1/6','3/4 − 1/4','7/10 − 1/5','2/5 + 1/5'],ok:[0,2,3],pic:recut('b',14,45,132,26,2,1),wrong:{1:'3/12 + 2/12 = 5/12.',4:'2/5 + 1/5 = 3/5.'},after:'Each makes half.',hint:'Work each one out.'},
  {k:'type',story:'Mei mixes 1/4 litre of syrup with 2/3 litre of water.',say:'How much drink is that, in litres?',pic:two(1,4,2,3),answer:'11/12',wrong:{'3/7':'3/7 is less than 2/3. Use twelfths.','3/12':'Change the tops too.'},then:result(12,3,8),after:'3/12 + 8/12 = 11/12 litre.',hint:'Use twelfths.'},
  {k:'type',story:'A plank is 9/10 m long. Jun saws off 2/5 m.',say:'What length is left, in metres?',pic:two(9,10,2,5),answer:'1/2',wrong:{'7/5':'Change 2/5 into tenths first.','7/10':'2/5 is 4/10, not 2/10.'},then:result(10,9,4,'−'),after:'9/10 − 4/10 = 5/10 = 1/2 m.',hint:'2/5 = ?/10.'},
 ],
};
export default lesson;
