import {box,strip} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-frac-02';
import {sum} from './shared-fractionsa';

/**
 * P5 foundation: the P4 film, with larger numbers and measures on the screens.
 * The idea: each whole is a full set of parts. The slip: adding the whole to the top (3 2/5 → 5/5).
 */
/** `count` pieces of 1/b filling whole bars. */
const bars=(count:number,b:number,y=28):Picture=>{const n=Math.max(1,Math.ceil(count/b)),W=Math.min(44,145/n-5),x0=80-(n*(W+5)-5)/2;return Array.from({length:n},(_,i)=>strip(`w${i}`,x0+i*(W+5),y,W,22,b,Math.max(0,Math.min(b,count-b*i)))).flat();};
const both=(count:number,b:number,mixedFirst=false):Picture=>{const w=Math.floor(count/b),r=count%b,top:[number,number]=[count,b],mix:[number,number]=[r,b];return [...bars(count,b),...sum('m',80,66,mixedFirst?[`${w}`,mix,'=',top]:[top,'=',`${w}`,mix],13,22)];};
const cards=(list:string[]):Picture=>list.map((t,i)=>box('abc'[i],36+i*44,74,34,17,'yellow',t,{size:10}));
const lesson:FlowLesson={...base,
 can:'swap between mixed numbers and improper fractions',
 beats:[
  {k:'slide',say:'Serve sixths until you have 2 5/6.',min:1,max:18,start:1,goal:17,pic:v=>[...bars(v,6),...sum('m',80,66,[[v,6]],13)],off:v=>v<17?`${v} ${v===1?'sixth':'sixths'}. Not there yet.`:'That is 3 wholes. Too much.',then:both(17,6,true),after:'2 × 6 + 5 = 17 sixths.',hint:'2 full bars, then 5 more.'},
  {k:'slide',say:'Now make 19/5. Slide to fill the fifths.',min:1,max:20,start:1,goal:19,pic:v=>[...bars(v,5),...sum('m',80,66,[[v,5]],13)],off:v=>v<19?`${v} ${v===1?'fifth':'fifths'}. Keep going.`:'One fifth too many.',then:both(19,5),after:'19/5 = 3 4/5.',hint:'Watch how many bars fill up.'},
  {k:'type',say:'5 3/4 = ?/4',pic:sum('m',80,45,['5',[3,4],'=',['?',4]],18,28),answer:'23',wrong:{'8':'That added 5 and 3.','20':'Add the extra 3 quarters.','19':'5 × 4 is 20, then add 3.'},then:both(23,4,true),after:'5 × 4 + 3 = 23.',hint:'Each whole is 4 quarters.'},
  {k:'choose',story:'Raj writes 4 2/7 = 6/7, because 4 + 2 = 6.',say:'What did Raj miss?',pic:sum('m',80,45,['4',[2,7],'=',[6,7]],18,28),options:[{t:'Each whole is 7 sevenths',ok:true},{t:'He should write 6/28',why:'The pieces stay sevenths. Count how many there are.'},{t:'Nothing is wrong',why:'6/7 is less than 1. He started with more than 4.'}],then:both(30,7,true),after:'4 × 7 + 2 = 30 sevenths.',hint:'How big is 6/7 compared with 4?'},
  {k:'type',say:'47/8 = ? wholes and 7/8. Find the wholes.',pic:sum('m',80,45,[[47,8],'=','?',[7,8]],18,28),answer:'5',wrong:{'6':'6 wholes need 48 eighths.','40':'40 is the eighths inside the wholes.','7':'7 is what is left over.'},then:both(47,8),after:'47 = 5 × 8 + 7.',hint:'How many 8s are in 47?'},
  {k:'tap',say:'Tap the mixed number equal to 29/6.',pic:[...sum('m',80,30,[[29,6]],19),...cards(['4 5/6','5 1/6','2 9/6'])],hit:['a','b','c'],ok:['a'],wrong:{b:'5 wholes would be 30 sixths.',c:'2 wholes and 9 sixths is only 21 sixths.'},then:both(29,6),after:'29 = 4 × 6 + 5.',hint:'29 ÷ 6 leaves what?'},
  {k:'drag',say:'3 7/10 = ? tenths. Drag it in.',pic:[...sum('m',62,30,['3',[7,10],'=',''],15,26),box('z',122,30,34,24,'pale','',{flat:true,line:true}),...cards(['10/10','37/10','21/10'])],move:['a','b','c'],into:{z:['b']},wrong:'3 wholes are how many tenths? Then add 7.',then:both(37,10,true),after:'30 tenths + 7 tenths = 37/10.',hint:'1 whole is 10 tenths.'},
  {k:'many',say:'Tap every number equal to 3 1/3.',cards:['10/3','9/3','20/6','7/3','30/9'],ok:[0,2,4],pic:bars(10,3,45),wrong:{1:'9/3 is exactly 3.',3:'7/3 is 2 1/3.'},after:'10/3, 20/6 and 30/9 are all 3 1/3.',hint:'Simplify first.'},
  {k:'type',story:'A pail holds 6 2/5 litres of water. A cup holds 1/5 litre.',say:'How many cups can be filled?',pic:sum('m',80,45,['6',[2,5],'=',['?',5]],18,28),answer:'32',wrong:{'8':'That added 6 and 2.','30':'Count the extra 2 fifths too.','12':'6 litres is 30 fifths.'},then:sum('m',80,45,['6',[2,5],'=',[32,5]],18,28),after:'6 × 5 + 2 = 32 cups.',hint:'How many fifths are in 6 2/5?'},
 ],
};
export default lesson;
