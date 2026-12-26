import type {FlowLesson} from '../types';
import base,{bow,pairs,rect} from './p4s-fact-01';
import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import {cards,work} from './shared-bignumbers';

/**
 * Twin of p4s-fact-01: same film, its own screens, going on to the factors two numbers share.
 * The idea: factors come in pairs; a common factor is in both lists. Children list only one number’s factors, or forget the number itself.
 */
const both=(a:number,b:number,fa:number[],fb:number[],hot:number[]=[]):Picture=>[text('an',80,14,`factors of ${a}`,9,'blue'),...cards('a',fa,28,{w:22}).map((s,i)=>({...s,fill:hot.includes(fa[i])?'yellow' as const:'sky' as const})),text('bn',80,56,`factors of ${b}`,9,'green'),...cards('b',fb,70,{w:19}).map((s,i)=>({...s,fill:hot.includes(fb[i])?'yellow' as const:'lime' as const}))];
const lesson:FlowLesson={
 ...base,
 can:'list the factors of two numbers and pick the greatest they share',
 beats:[
  {k:'slide',say:'20 squares. Slide to a full rectangle with 4 rows.',min:1,max:10,start:3,goal:4,pic:v=>rect(20,v),off:v=>20%v===0?`${v} rows works. Now find 4 rows.`:`With ${v} rows, red squares are left over.`,after:'4 × 5 = 20, so 4 and 5 are factors of 20.',hint:'Stop at 4 rows.'},
  {k:'many',say:'Tap every number of rows that fills a rectangle of 20.',cards:['1','2','3','4','5','6'],ok:[0,1,3,4],wrong:{2:'3 rows leaves 2 squares over.',5:'6 rows leaves 2 squares over.'},pic:rect(20,1),after:'1, 2, 4 and 5 work, with partners 20, 10, 5 and 4.',hint:'Which divide 20 exactly?'},
  {k:'type',say:'What is the partner of 4 in 32?',pic:pairs(32,[[4,8]]).map(s=>s.id==='r8'?{...s,t:'?'} as typeof s:s),answer:'8',wrong:{'28':'4 × 28 is not 32.','7':'4 × 7 = 28. Try again.'},then:pairs(32,[[1,32],[2,16],[4,8]]),after:'1 and 32, 2 and 16, 4 and 8.',hint:'4 times what is 32?'},
  {k:'choose',story:'Ravi finds the greatest common factor of 8 and 24. He says it is 4.',say:'What did he miss?',pic:work(['8 and 24','Ravi says: 4'],13),options:[{t:'8 is a factor of 8 and of 24',ok:true},{t:'It should be 24',why:'24 does not divide 8.'},{t:'Nothing: 4 is the biggest',why:'Can 8 divide 8? Can it divide 24?'}],then:both(8,24,[1,2,4,8],[1,2,3,4,6,8,12,24],[1,2,4,8]),after:'A number is a factor of itself. The answer is 8.',hint:'Is 8 a factor of 8?'},
  {k:'tap',say:'Tap every factor that 12 and 20 share, top row.',pic:both(12,20,[1,2,3,4,6,12],[1,2,4,5,10,20]),hit:['a0','a1','a2','a3','a4','a5'],ok:['a0','a1','a3'],wrong:{a2:'3 is not in the 20 row.',a4:'6 is not in the 20 row.',a5:'12 does not divide 20.'},then:both(12,20,[1,2,3,4,6,12],[1,2,4,5,10,20],[1,2,4]),after:'Shared: 1, 2 and 4. The greatest is 4.',hint:'Look for numbers in both rows.'},
  {k:'type',say:'What is the greatest common factor of 6 and 14?',pic:both(6,14,[1,2,3,6],[1,2,7,14]),answer:'2',wrong:{'6':'6 does not divide 14.','1':'1 is shared, but a bigger one is too.','42':'That is a multiple.'},then:both(6,14,[1,2,3,6],[1,2,7,14],[1,2]),after:'Only 1 and 2 are shared.',hint:'Find the biggest card in both rows.'},
  {k:'type',say:'Greatest common factor of 6 and 12?',pic:both(6,12,[1,2,3,6],[1,2,3,4,6,12]),answer:'6',wrong:{'3':'6 is bigger, and 6 is in both rows.','12':'12 does not divide 6.'},then:both(6,12,[1,2,3,6],[1,2,3,4,6,12],[1,2,3,6]),after:'6 divides both, so 6 is the answer.',hint:'Can the smaller number itself be it?'},
  {k:'drag',say:'Fill in the missing partners for 30.',pic:[...cards('s',['1','2','3','5','','','',''],62,{w:19,h:17,size:10,fill:'pale'}),...cards('c',[15,30,6,10],22,{w:28,size:11,fill:'yellow'})],move:['c0','c1','c2','c3'],into:{s4:['c2'],s5:['c3'],s6:['c0'],s7:['c1']},wrong:'Partners work from outside in: 1 with the biggest.',then:bow([1,2,3,5,6,10,15,30]),after:'1×30, 2×15, 3×10 and 5×6.',hint:'What goes with 5?'},
  {k:'choose',say:'Which number has exactly two factors?',options:[{t:'13',ok:true},{t:'9',why:'9 has 1, 3 and 9.'},{t:'10',why:'10 has 1, 2, 5 and 10.'}],then:bow([1,13]),after:'13 makes only one rectangle: 1 × 13.',hint:'Which makes only one long row?'},
  {k:'type',story:'Siti packs 16 apples and 24 pears into baskets. All baskets are the same, with none left over.',say:'What is the most baskets?',pic:both(16,24,[1,2,4,8,16],[1,2,3,4,6,8,12,24]),answer:'8',wrong:{'4':'4 works, but 8 does too.','40':'That is all the fruit.','16':'16 does not divide 24.'},then:both(16,24,[1,2,4,8,16],[1,2,3,4,6,8,12,24],[1,2,4,8]),after:'8 baskets, each with 2 apples and 3 pears.',hint:'Biggest number that divides both.'},
 ],
};
export default lesson;
