import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths} from './shared-fractionsb';
import base,{part,side} from './p5s-frac-06';

/**
 * A part of a part (foundation). The idea: cut the square both ways; the pieces number (bottom × bottom)
 * and the orange ones (top × top), which is why we multiply tops and multiply bottoms.
 * What children get wrong: adding tops and bottoms, or expecting a bigger answer.
 */
const sq=(c:number,cols:number,r:number,rows:number,...w:string[]):Picture=>[...part(c,cols,r,rows),...side(...w)];
const lesson:FlowLesson={
 ...base,
 can:'multiply two fractions and say why tops and bottoms multiply',
 beats:[
  {k:'slide',say:'1/2 of the cake is yellow. Colour 1/4 of that.',min:1,max:5,start:1,goal:4,pic:v=>sq(1,2,1,v,`1/${v} of 1/2`),off:v=>v===1?'All of the yellow half is orange. Cut it into rows.':`The orange is 1/${v} of the yellow, not 1/4.`,after:'Cut the yellow into 4 rows, one row is orange.',hint:'A quarter means 4 equal rows.'},
  {k:'type',say:'What fraction of the whole cake is orange?',pic:sq(1,2,1,4,'1/4 of 1/2'),answer:'1/8',wrong:{'1/4':'That is a quarter of the yellow half. Count all the pieces in the cake.','2/6':'Do not add the tops and bottoms.','1/6':'Count the pieces again: 2 columns, 4 rows.','3/4':'Part of a part means multiply, not add.'},then:sq(1,2,1,4,'1/4 × 1/2','= 1/8'),after:'8 pieces and 1 is orange: 1/4 × 1/2 = 1/8.',hint:'How many pieces are there altogether?'},
  {k:'slide',say:'Now 2/3 is yellow. Colour 3/5 of it.',min:0,max:5,start:0,goal:3,pic:v=>sq(2,3,v,5,`${v}/5 of 2/3`),off:v=>v<3?'Not 3 of the 5 rows yet.':'More than 3 rows are orange.',then:sq(2,3,3,5,'3/5 × 2/3','= 6/15'),after:'3 rows of 2 is 6 orange. 5 rows of 3 is 15 pieces.',hint:'Colour 3 rows.'},
  {k:'choose',story:'Hafiz says 2/3 × 1/4 = 3/7.',say:'What would you tell him?',pic:maths('q',80,45,'2/3 × 1/4 = 3/7',17),options:[{t:'Multiply: 2/12',ok:true},{t:'He is right',why:'He added. Cut a square 4 ways and then 3 ways and count.'},{t:'It should be 8/3',why:'A part of 1/4 cannot be bigger than 1/4.'},{t:'It should be 3/12',why:'2 rows of 1 column are orange. How many is that?'}],then:sq(1,4,2,3,'2/3 × 1/4','= 2/12'),after:'12 pieces, 2 orange: 2/12, which is 1/6.',hint:'Draw it: 4 columns, 1 yellow, then 3 rows.'},
  {k:'tap',say:'Tap the top 1/2 of the yellow.',pic:[...part(3,5,0,2),...side('1/2 of 3/5')],hit:['s0_0','s1_0','s2_0','s0_1','s1_1','s2_1'],ok:['s0_0','s1_0','s2_0'],wrong:'The yellow has 2 equal rows. Take the whole top row, and only that.',then:sq(3,5,1,2,'1/2 × 3/5','= 3/10'),after:'3 pieces out of 10: half of 3/5 is 3/10.',hint:'The yellow has 2 equal rows.'},
  {k:'type',say:'What is 3/4 × 3/5?',pic:sq(3,5,3,4,'3/4 × 3/5'),answer:'9/20',wrong:{'6/9':'Do not add the tops or the bottoms.','9/9':'The bottom counts all the pieces: 4 rows of 5.','6/20':'Count the orange pieces: 3 rows of 3.'},then:sq(3,5,3,4,'3/4 × 3/5','= 9/20'),after:'Tops: 3 × 3 = 9. Bottoms: 4 × 5 = 20.',hint:'Count all the pieces, then the orange ones.'},
  {k:'drag',say:'Drag each answer to its question.',pic:[...[['1/2 × 1/3',30],['2/3 × 2/3',80],['3/4 × 1/2',130]].flatMap(([t,x],i)=>[...maths(`l${i}`,x as number,13,t as string,10),box(`z${i}`,x as number,39,40,28,'pale','',{flat:true,line:true})]),box('a',30,76,28,19,'yellow','3/8',{size:9}),box('b',80,76,28,19,'yellow','1/6',{size:9}),box('c',130,76,28,19,'yellow','4/9',{size:9})],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Multiply the tops, then multiply the bottoms.',after:'1/6, 4/9 and 3/8: tops times tops, bottoms times bottoms.',hint:'Start with 1 × 1 and 2 × 3.'},
  {k:'many',say:'Tap every answer that is bigger than 1/2.',cards:['1/2 × 3/4','2 × 1/2','3/2 × 1/2','3/4 × 1/2','5/4 × 1/2'],ok:[1,2,4],wrong:{0:'A part of 3/4 that is only half of it is 3/8.',3:'3/4 of a half is 3/8, less than half.'},after:'Times more than 1 makes it bigger. Times less than 1 makes it smaller.',hint:'Is 1/2 taken more than once, or less?'},
  {k:'type',story:'4/5 of a class walk to school. 1/2 of those walkers are girls.',say:'What fraction of the class are girls who walk?',pic:sq(4,5,0,2,'1/2 of 4/5'),answer:'2/5',wrong:{'1/2':'That is half of the walkers only, not of the class.','5/7':'Do not add tops and bottoms.','3/10':'Cut the 4/5 into 2 equal rows and count.'},then:sq(4,5,1,2,'1/2 × 4/5','= 4/10'),after:'4/10 of the class, which is 2/5.',hint:'Cut the yellow walkers into 2 equal rows.'},
 ],
};
export default lesson;
