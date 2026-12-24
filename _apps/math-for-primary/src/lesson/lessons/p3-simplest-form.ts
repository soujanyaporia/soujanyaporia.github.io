import {box,frac,line,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {recut,row,sum} from './shared-fractionsa';

/**
 * Make a fraction simple. The idea: glue neighbouring pieces into equal groups; fewer pieces, same colour.
 * What children get wrong: they subtract (6/8 → 5/7), or stop before the biggest group.
 */
/** n small pieces, `on` coloured, glued in groups of g. A group works only if it fits both. */
const glue=(n:number,on:number,g:number):Picture=>{const fits=n%g===0&&on%g===0,x=14,w=132;return [...strip('s',x,32,w,28,n,on),...Array.from({length:Math.ceil(n/g)-1},(_,i)=>line(`g${i}`,x+w*(i+1)*g/n,13,x+w*(i+1)*g/n,51,fits?'ink':'red',{w:1.6})),...(fits?[frac('f',80,72,on/g,n/g,13)]:[text('f',80,75,on%g?'a group is half orange':'pieces are left over',8,'red')])];};
/** The same bar with only the big cuts left. */
const big=(n:number,on:number):Picture=>[...strip('s',14,32,132,28,n,on),frac('f',80,72,on,n,13)];
const two=(a:[number,number,number],b:[number,number,number]):Picture=>[...row('a',24,...a),...row('b',62,...b,'blue')];
const lesson:FlowLesson={
 can:'write a fraction in its simplest form by dividing top and bottom',
 beats:[
  {k:'slide',say:'Glue pieces into equal groups. Make the biggest groups you can.',min:1,max:6,start:1,goal:4,pic:g=>glue(12,8,g),off:g=>g===2?'That works, but bigger groups are possible.':g===1?'Glue some pieces together.':12%g||8%g?'These groups do not fit. Look at the red lines.':'Try groups of 4.',then:big(3,2),after:'8/12 is 2/3. Same orange, only 3 pieces.',hint:'Every group must be all orange or all white.'},
  {k:'slide',say:'Now 9 of 15 pieces. Find the group that fits.',min:1,max:6,start:1,goal:3,pic:g=>glue(15,9,g),off:g=>g===1?'Glue some pieces together.':'Look at the red lines. These groups do not fit.',then:big(5,3),after:'9 ÷ 3 = 3 and 15 ÷ 3 = 5, so 9/15 = 3/5.',hint:'A number that divides both 9 and 15.'},
  {k:'tap',say:'Glue 6 orange of 8 pieces. Tap the group size that works.',pic:[...strip('s',14,26,132,26,8,6),box('a',36,68,28,24,'yellow','2',{size:13}),box('b',80,68,28,24,'yellow','3',{size:13}),box('c',124,68,28,24,'yellow','4',{size:13})],hit:['a','b','c'],ok:['a'],wrong:{b:'6 pieces split into 3s, but do 8?',c:'8 pieces split into 4s, but do 6?'},then:[...strip('s',14,32,132,28,4,3),...sum('m',80,72,[[6,8],'=',[3,4]],11,18)],after:'2 divides both: 6/8 = 3/4.',hint:'It must divide 6 and also 8.'},
  {k:'choose',story:'Ben writes 6/8 = 5/7, taking 1 from the top and the bottom.',say:'What would you tell Ben?',pic:two([8,6,1],[7,0,1]),options:[{t:'Divide both numbers, do not subtract',ok:true},{t:'He is right',why:'Colour 5 of 7 pieces. Does it end where 6 of 8 ends?'},{t:'He should take away 2',why:'4/6 is not the same as 6/8 either. Glue, do not remove.'}],then:two([8,6,1],[4,3,1]),after:'Gluing pairs gives 3/4. The colour does not move.',hint:'Glue pieces together, do not remove any.'},
  {k:'type',say:'In simplest form, 10/12 is 5/?. Find the bottom number.',pic:recut('b',14,45,132,26,12,10),answer:'6',wrong:{'10':'That is the old top. 10 was halved, so halve 12.','12':'10 was divided by 2. Divide 12 by 2 as well.','7':'Do not take 5 away. Divide both by 2.'},then:[...strip('s',14,32,132,28,6,5),...sum('m',80,72,[[10,12],'=',[5,6]],11,18)],after:'Divide both by 2: 5/6.',hint:'10 became 5. Do the same to 12.'},
  {k:'choose',say:'Is 6/10 in its simplest form?',pic:recut('b',14,45,132,26,10,6),options:[{t:'No, it is 3/5',ok:true},{t:'Yes',why:'6 and 10 are both even. Glue the pieces in pairs.'},{t:'No, it is 1/5',why:'Divide both by 2. What is 6 ÷ 2?'}],then:[...strip('s',14,32,132,28,5,3),...sum('m',80,72,[[6,10],'=',[3,5]],11,18)],after:'Both divided by 2.',hint:'Can both be divided by 2?'},
  {k:'choose',say:'What is 3/12 in its simplest form?',pic:recut('b',14,45,132,26,12,3),options:[{t:'1/4',ok:true},{t:'1/9',why:'That took 3 from the bottom. Divide both by 3.'},{t:'3/12',why:'Both 3 and 12 can be divided by 3.'},{t:'1/3',why:'12 ÷ 3 is not 3. Work it out again.'}],then:[...strip('s',14,32,132,28,4,1),...sum('m',80,72,[[3,12],'=',[1,4]],11,18)],after:'3 ÷ 3 = 1 and 12 ÷ 3 = 4.',hint:'Divide both by 3.'},
  {k:'many',say:'Tap every fraction that cannot be made simpler.',cards:['3/4','4/6','5/8','9/12','2/9'],ok:[0,2,4],wrong:{1:'Both 4 and 6 can be divided by 2.',3:'Both 9 and 12 can be divided by 3.'},pic:recut('b',14,45,132,26,8,5),after:'3/4, 5/8 and 2/9 share no number bigger than 1.',hint:'Try dividing both by 2, then by 3.'},
  {k:'type',story:'At the library, 4 of the 10 books on Aisha’s table are about animals.',say:'In simplest form, that is ?/5. Key in the top number.',pic:Array.from({length:10},(_,i)=>box(`k${i}`,24+i*12.5,45,11,40,i<4?'green':'grey',undefined,{r:1})),answer:'2',wrong:{'4':'4 is out of 10. Halve both numbers.','3':'That counts the other books.'},after:'4 of 10 is the same as 2 of every 5.',hint:'Divide 4 and 10 by 2.'},
 ],
 film:{scenes:[
  {say:'Jun cut his cake into twelve tiny pieces. Eight have icing.',pic:strip('s',14,45,132,30,12,8)},
  {say:'Saying eight twelfths is long. Can we use fewer, bigger pieces?',pic:strip('s',14,45,132,30,12,8),then:[...strip('s',14,32,132,28,12,8),frac('f',80,72,8,12,13)]},
  {say:'Glue the pieces in twos.',pic:glue(12,8,1),then:glue(12,8,2)},
  {say:'Four sixths. Can we glue even bigger groups?',pic:glue(12,8,2),ask:{options:['Yes, groups of four','No, we are done'],ok:0,no:{1:'Four sixths can still be glued in pairs.'}}},
  {say:'Groups of four. Now it is two thirds, and the icing never moved.',pic:glue(12,8,2),then:glue(12,8,4)},
  {say:'We divided the top and the bottom by four.',pic:big(3,2),then:[...strip('s',14,32,132,28,3,2),...sum('m',80,72,[[8,12],'=',[2,3]],11,18)]},
  {say:'Now six ninths. What is it in its simplest form?',pic:big(9,6),ask:{options:['Two thirds','Five eighths'],ok:0,no:{1:'That takes one away from each number. Glue in threes.'}}},
  {say:'Two thirds. Divide both by the same number, until you cannot.',pic:big(9,6),then:[...strip('s',14,32,132,28,3,2),...sum('m',80,72,[[6,9],'=',[2,3]],11,18)]},
 ]},
};
export default lesson;
