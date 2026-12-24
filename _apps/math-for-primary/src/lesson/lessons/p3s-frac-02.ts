import {box,frac,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {sum} from './shared-fractionsa';

/**
 * Simplify on a round prata. The idea: the same coloured amount can be said with fewer, larger slices, when the big cuts land exactly on the colour's edge.
 * What children get wrong: they think the simpler fraction is a smaller amount, or stop halfway.
 */
const edge=(of:number,on:number,m:number)=>Number.isInteger(on/of*m-1e-9)||Math.abs(on/of*m-Math.round(on/of*m))<1e-6;
/** The prata with `on` of `of` coloured, cut into m equal slices. */
const plate=(of:number,on:number,m:number,x=54,id='p',r=36):Picture=>[{id:`${id}bg`,k:'dot',x,y:45,r:r+1.5,fill:'pale'},{id:`${id}w`,k:'pie',x,y:45,r,from:0,to:360,fill:'white'},{id:`${id}o`,k:'pie',x,y:45,r,from:0,to:360*on/of,fill:'orange'},...Array.from({length:m<2?0:m},(_,i)=>{const a=(360/m*i-90)*Math.PI/180;return line(`${id}l${i}`,x,45,x+Math.cos(a)*r,45+Math.sin(a)*r,edge(of,on,m)?'ink':'red',{w:1.1});})];
const fit=(of:number,on:number,m:number):Picture=>[...plate(of,on,m),...(edge(of,on,m)?[frac('f',127,45,Math.round(on/of*m),m,17)]:[text('f',127,42,'the cut misses',8,'red'),text('g',127,54,'the edge',8,'red')])];
const done=(a:number,b:number,c:number,d:number):Picture=>[...plate(b,a,d),...sum('m',123,45,[[a,b],'=',[c,d]],13,19)];
const lesson:FlowLesson={
 can:'simplify a fraction into fewer, bigger parts that show the same amount',
 beats:[
  {k:'slide',say:'6/8 is orange. Cut into as few slices as you can.',min:2,max:8,start:8,goal:4,pic:m=>fit(8,6,m),off:m=>edge(8,6,m)?'That works, but can you use fewer slices?':'A cut misses the edge of the orange.',then:done(6,8,3,4),after:'4 slices still fit: 6/8 = 3/4.',hint:'The cuts must land where orange meets white.'},
  {k:'slide',say:'Now 8/12. Find the fewest slices.',min:2,max:12,start:12,goal:3,pic:m=>fit(12,8,m),off:m=>edge(12,8,m)?'Good, it fits. Can you go even fewer?':'A cut misses the edge of the orange.',then:done(8,12,2,3),after:'Three big slices: 8/12 = 2/3.',hint:'Try fewer than 6.'},
  {k:'choose',story:'Mei says, “3/4 is less than 6/8, because the numbers are smaller.”',say:'What would you tell Mei?',pic:[...plate(8,6,8,42,'a',32),...plate(4,3,4,118,'b',32)],options:[{t:'They are the same amount',ok:true},{t:'Mei is right',why:'Look at the orange. Is one plate more orange?'},{t:'3/4 is more',why:'Compare the orange on both. Is one bigger?'}],after:'Fewer slices, but each one is bigger.',hint:'Look at how far round the orange goes.'},
  {k:'tap',say:'Tap the plate that shows 4/10 in its simplest form.',pic:[...plate(5,2,5,28,'a',23),...plate(5,3,5,80,'b',23),...plate(6,4,6,132,'c',23),box('A',28,80,17,15,'yellow','A',{size:9}),box('B',80,80,17,15,'yellow','B',{size:9}),box('C',132,80,17,15,'yellow','C',{size:9})],hit:['A','B','C'],ok:['A'],wrong:{B:'3 of 5 slices. 4 of 10 gives how many of 5?',C:'These are sixths. Halve 10 to get how many slices?'},after:'4 ÷ 2 = 2 and 10 ÷ 2 = 5.',hint:'Divide both 4 and 10 by 2.'},
  {k:'choose',say:'What is 9/12 in its simplest form?',pic:plate(12,9,12,80),options:[{t:'3/4',ok:true},{t:'9/12',why:'9 and 12 can both be divided by 3.'},{t:'6/9',why:'That took 3 away from each. Divide instead.'},{t:'4/3',why:'That is more than one whole. Check top and bottom.'}],then:done(9,12,3,4),after:'Divide both by 3.',hint:'Which number divides both 9 and 12?'},
  {k:'type',say:'In simplest form, 4/6 is ?/3. Key in the top number.',pic:plate(6,4,6,80),answer:'2',wrong:{'4':'That is the old top. 6 was halved, so halve 4.','1':'Half of 4 is not 1.'},then:done(4,6,2,3),after:'Divide both by 2.',hint:'Glue the slices in pairs.'},
  {k:'drag',say:'10/12 = ?/6. Drag the right number.',pic:[...plate(12,10,12,45,'p',34),...sum('m',112,38,[[10,12],'=',['',6]],11,18),box('z',130,32,18,15,'pale','',{flat:true,line:true}),...[['a',96,'5'],['b',122,'4'],['c',148,'8']].map(([id,x,t])=>box(id as string,x as number,77,19,16,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['a']},wrong:'12 became 6 by halving. Halve the top too.',then:done(10,12,5,6),after:'Half of 10 is 5, half of 12 is 6.',hint:'What happened to 12 to make 6?'},
  {k:'many',say:'Tap every fraction that equals 1/2.',cards:['4/8','3/5','6/12','5/10','4/9'],ok:[0,2,3],pic:plate(2,1,2,80),wrong:{1:'Half of 5 is not 3.',4:'Half of 9 is not 4.'},after:'When the top is half the bottom, it is 1/2.',hint:'Is the top exactly half the bottom?'},
  {k:'choose',story:'Ravi shares a prata into 10 pieces and eats 8. Siti eats 4/5 of another, the same size.',say:'Who ate more?',pic:[...plate(10,8,10,42,'a',32),...plate(5,4,5,118,'b',32)],options:[{t:'They ate the same',ok:true},{t:'Ravi, he had 8 pieces',why:'His pieces are half the size of hers.'},{t:'Siti, her pieces are bigger',why:'Bigger pieces, but fewer of them. Look at the orange.'}],after:'8/10 = 4/5. Divide both by 2.',hint:'Simplify 8/10.'},
  {k:'type',say:'In simplest form, 8/16 is 1/?. Find the bottom number.',pic:plate(16,8,16,80),answer:'2',wrong:{'8':'8 became 1, so divide 16 by 8 too.','4':'1/4 is only a quarter. Look at the orange.','16':'The bottom must be divided as well.'},then:done(8,16,1,2),after:'Keep dividing until nothing more divides both.',hint:'How much of the circle is orange?'},
 ],
 film:{scenes:[
  {say:'Aisha cut a prata into eight slices. Six have curry.',pic:plate(8,6,8,80)},
  {say:'Six eighths. Too many tiny slices to talk about!',pic:plate(8,6,8,80),then:fit(8,6,8)},
  {say:'What if we make just four big slices?',pic:fit(8,6,8),then:fit(8,6,4)},
  {say:'Did the curry change?',pic:fit(8,6,4),ask:{options:['No, it is the same','Yes, there is less'],ok:0,no:{1:'The numbers got smaller. Look at the orange itself.'}}},
  {say:'No! Three quarters is exactly the same curry, in fewer, bigger slices.',pic:fit(8,6,4),then:done(6,8,3,4)},
  {say:'Now eight twelfths. Can we use two big slices?',pic:fit(12,8,12),then:fit(12,8,2)},
  {say:'The cut misses the edge. How many slices will fit?',pic:fit(12,8,2),ask:{options:['Three','Five'],ok:0,no:{1:'Picture five cuts. Would one land where orange meets white?'}}},
  {say:'Three slices fit. Eight twelfths is two thirds.',pic:fit(12,8,2),then:fit(12,8,3)},
  {say:'Fewer, larger parts. The very same amount.',pic:fit(12,8,3),then:done(8,12,2,3)},
 ]},
};
export default lesson;
