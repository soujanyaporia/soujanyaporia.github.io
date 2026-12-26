import {box,line,strip,frac} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3-equivalent-fractions';
import {recut,row,sum} from './shared-fractionsa';

/**
 * P5 foundation: the same film as P3, with both directions on the screens.
 * The idea: multiplying cuts the pieces, dividing glues them; the amount stays. The slip: adding or taking away the same number.
 */
const cut=(n:number,on:number,k:number):Picture=>[...recut('b',14,30,132,28,n,on,k),frac('f',80,72,on*k,n*k,13)];
/** `n` pieces glued in groups of `g`; red cuts when the group does not fit. */
const glue=(n:number,on:number,g:number):Picture=>{const ok=n%g===0&&on%g===0;return [...strip('s',14,30,132,28,n,on),...Array.from({length:Math.ceil(n/g)-1},(_,i)=>line(`g${i}`,14+132*(i+1)*g/n,11,14+132*(i+1)*g/n,49,ok?'ink':'red',{w:1.6})),frac('f',80,72,ok?on/g:on,ok?n/g:n,13)];};
const done=(a:number,b:number,c:number,d:number,n=d,on=c):Picture=>[...strip('s',14,30,132,28,n,on),...sum('m',80,72,[[a,b],'=',[c,d]],12,20)];
const lesson:FlowLesson={...base,
 can:'rename a fraction and write it in its simplest form',
 beats:[
  {k:'slide',say:'Rename 5/6 in eighteenths.',min:1,max:4,start:1,goal:3,pic:k=>cut(6,5,k),off:k=>`${6*k} pieces now. We want 18.`,after:'Every sixth cut into 3: 5/6 = 15/18.',hint:'6 × what = 18?'},
  {k:'slide',say:'Now glue 12/18 into the biggest equal groups.',min:1,max:9,start:1,goal:6,pic:g=>glue(18,12,g),off:g=>18%g||12%g?'Those groups do not fit. Look at the red cuts.':g>1?'They fit. Can the groups be bigger?':'Glue some pieces together.',then:done(12,18,2,3),after:'Divide both by 6: 12/18 = 2/3.',hint:'Find the biggest number that divides 12 and 18.'},
  {k:'choose',story:'Ravi says 12/16 = 8/12, because he took 4 from both numbers.',say:'What is wrong?',pic:[...row('a',24,16,12),...row('b',62,12,8,1,'blue')],options:[{t:'He must divide, not subtract',ok:true},{t:'Nothing is wrong',why:'Do the two bars end at the same place?'},{t:'He should take 8 from both',why:'4/8 is a half. 12/16 is more than a half.'}],then:[...row('a',24,16,12),...row('b',62,4,3,1,'blue')],after:'Divide both by 4: 3/4.',hint:'Compare where the colours end.'},
  {k:'type',say:'3/7 = 18/?. Find the missing number.',pic:recut('b',14,45,132,26,7,3),answer:'42',wrong:{'22':'Adding 15 to both changes the amount.','21':'3 became 18, so multiply by 6, not 3.','126':'7 × 6, not 7 × 18.'},then:[...recut('b',14,30,132,28,7,3,6),...sum('m',80,72,[[3,7],'=',[18,42]],12,20)],after:'3 × 6 = 18 and 7 × 6 = 42.',hint:'3 times what is 18?'},
  {k:'tap',say:'Tap the biggest number that divides both 24 and 36.',pic:[...sum('m',80,28,[[24,36]],17),...['6','8','12'].map((t,i)=>box('abc'[i],40+i*40,70,30,22,'yellow',t,{size:12}))],hit:['a','b','c'],ok:['c'],wrong:{a:'6 divides both, but there is a bigger one.',b:'36 cannot be divided by 8 exactly.'},then:done(24,36,2,3),after:'12 is the biggest: 24/36 = 2/3.',hint:'Check each against both numbers.'},
  {k:'choose',say:'What is 45/60 in its simplest form?',pic:sum('m',80,45,[[45,60],'=','?'],20,28),options:[{t:'3/4',ok:true},{t:'9/12',why:'You can go further. 9 and 12 share a number.'},{t:'15/20',why:'Keep going. 15 and 20 share a number.'},{t:'4/5',why:'Divide 45 and 60 by 15. What do you get?'}],then:done(45,60,3,4),after:'Divide both by 15.',hint:'Divide by 5 first, then look again.'},
  {k:'drag',say:'Drag the fraction equal to 28/35.',pic:[...sum('m',62,30,[[28,35],'=',''],15,26),box('z',114,30,30,24,'pale','',{flat:true,line:true}),...[['a',36,'3/4'],['b',80,'4/5'],['c',124,'21/28']].map(([id,x,t])=>box(id as string,x as number,74,30,17,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['b']},wrong:'Which number divides both 28 and 35?',then:done(28,35,4,5),after:'Both divide by 7: 4/5.',hint:'28 and 35 are in the 7 times table.'},
  {k:'many',say:'Tap every fraction equal to 3/8.',cards:['9/24','6/11','15/40','12/36','21/56'],ok:[0,2,4],pic:recut('b',14,45,132,26,8,3),wrong:{1:'That added 3 to both numbers.',3:'12/36 is 1/3.'},after:'Both numbers were multiplied by 3, 5 and 7.',hint:'Simplify each one.'},
  {k:'type',story:'A school team played 24 matches and won 18 of them.',say:'What fraction of its matches did it lose? Give the simplest form.',pic:Array.from({length:24},(_,i)=>box(`k${i}`,25+i%8*16,24+Math.floor(i/8)*21,14,18,i<18?'green':'grey',undefined,{r:2})),answer:'1/4',wrong:{'6/24':'Right amount. Now simplify it.','1/3':'That compares losses with wins. Count all 24.','3/4':'That is the part it won.','1/6':'6 matches were lost, but out of how many?'},after:'6 of 24 lost: 6/24 = 1/4.',hint:'24 − 18 matches were lost.'},
 ],
};
export default lesson;
