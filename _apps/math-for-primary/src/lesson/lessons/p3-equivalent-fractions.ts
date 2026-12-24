import {box,frac,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pick,recut,row,sum} from './shared-fractionsa';

/**
 * Same amount, new name. The idea: cut every part the same way and the name changes, but the coloured length does not move.
 * What children get wrong: they add the same number to top and bottom (2/3 → 3/4).
 */
/** One bar; every one of its n parts is cut into k. A red line marks where the colour ends. */
const cut=(n:number,on:number,k:number):Picture=>[...recut('b',14,32,132,28,n,on,k),line('edge',14+132*on/n,10,14+132*on/n,52,'red',{dash:true,w:.8}),frac('f',80,72,on*k,n*k,13)];
/** Two bars, one above the other, for comparing lengths. */
const stack=(a:[number,number,number],b:[number,number,number]):Picture=>[...row('a',26,a[0],a[1],a[2]),...row('b',62,b[0],b[1],b[2],'blue')];
const sort=(done:boolean):Picture=>[box('z',80,62,100,30,'pale','',{flat:true,line:true}),text('t',80,86,'same as 1/4',8),card('a',done?52:20,done?62:18,'2/8'),card('b',60,18,'2/5'),card('c',done?108:100,done?62:18,'3/12'),card('d',140,18,'4/10')];
const lesson:FlowLesson={
 can:'make equal fractions by cutting every part the same way',
 beats:[
  {k:'slide',say:'Half is orange. Slide to cut each half into 3.',min:1,max:5,start:1,goal:3,pic:k=>cut(2,1,k),off:k=>k<3?'Each half needs 3 pieces. Keep sliding.':'That is too many. Each half needs 3 pieces.',after:'1/2 became 3/6, and the orange did not move at all.',hint:'Count the small pieces in one half.'},
  {k:'slide',say:'Now cut until you get 12 small pieces.',min:1,max:5,start:1,goal:4,pic:k=>cut(3,2,k),off:k=>`That gives ${3*k} pieces. We want 12.`,then:[...stack([3,2,1],[3,2,4]),line('e',10+116*2/3,12,10+116*2/3,76,'red',{dash:true,w:.8})],after:'2/3 and 8/12 are equal. Each third became 4 pieces.',hint:'3 thirds, how many pieces each to make 12?'},
  {k:'tap',say:'Tap the bar that is the same as 3/4.',pic:[...recut('t',32,13,116,16,4,3,1,'blue'),...recut('a',32,36,116,16,8,5),...recut('b',32,57,116,16,8,6),...recut('c',32,78,116,16,8,4),pick('A',17,36),pick('B',17,57),pick('C',17,78)],hit:['A','B','C'],ok:['B'],wrong:{A:'Its orange stops before the blue does.',C:'That is only half. Compare the ends.'},after:'6/8 ends exactly where 3/4 ends.',hint:'Find the orange that ends under the blue end.'},
  {k:'choose',story:'Ravi says, “2/3 is the same as 3/4. I added 1 to the top and the bottom.”',say:'What would you tell Ravi?',pic:stack([3,0,1],[4,0,1]),options:[{t:'Adding changes the amount',ok:true},{t:'Ravi is right',why:'Colour 2 thirds and 3 quarters. Would they end at the same place?'},{t:'He should add 2 to both',why:'2 thirds plus 2 gives 4 fifths. Is that the same length?'}],then:[...stack([3,2,1],[4,3,1]),line('e',10+116*2/3,12,10+116*2/3,76,'red',{dash:true,w:.8})],after:'3/4 reaches further than 2/3. Cutting multiplies. Adding does not.',hint:'Think of the bars.'},
  {k:'type',say:'Every third is cut in 2. Fill the box: 2/3 = ?/6.',pic:cut(3,2,1).filter(s=>s.id!=='f').concat(sum('m',80,72,[[2,3],'=',['?',6]],11,18)),answer:'4',wrong:{'2':'The pieces got smaller, so there are more orange ones.','5':'That is adding 3 to both. Count the pieces.'},then:[...cut(3,2,2).filter(s=>s.id!=='f'),...sum('m',80,72,[[2,3],'=',[4,6]],11,18)],after:'Each orange third became 2 pieces: 4 sixths.',hint:'2 orange parts, each cut in 2.'},
  {k:'type',say:'3/5 = 9/?. Find the bottom number.',pic:[...recut('b',14,32,132,28,5,3),...sum('m',80,72,[[3,5],'=',[9,'?']],11,18)],answer:'15',wrong:{'11':'Adding 6 to both does not keep the amount.','10':'3 became 9. How many times is that?','45':'3 times 3 is 9. Now do 5 times 3.'},then:[...recut('b',14,32,132,28,5,3,3),...sum('m',80,72,[[3,5],'=',[9,15]],11,18)],after:'Each part was cut in 3, so 5 parts became 15.',hint:'3 became 9. Each part was cut into how many?'},
  {k:'drag',say:'Drag every fraction that is the same as 1/4.',pic:sort(false),move:['a','b','c','d'],into:{z:['a','c']},wrong:'Cut every quarter the same way. Which numbers can you get?',then:sort(true),after:'2/8 and 3/12: top and bottom were multiplied by 2 and by 3.',hint:'Is the bottom 4 times the top?'},
  {k:'many',say:'Tap every fraction equal to 2/5.',pic:recut('b',14,45,132,26,5,2),cards:['4/10','4/7','6/15','3/6','8/20'],ok:[0,2,4],wrong:{1:'That added 2 to both. Cutting multiplies.',3:'3/6 is a half.'},after:'4/10, 6/15, 8/20: each part cut in 2, 3 and 4.',hint:'Multiply both 2 and 5 by the same number.'},
  {k:'choose',story:'Siti eats 2/8 of one pizza. Jun eats 1/4 of the same size pizza.',say:'Who eats more?',pic:stack([4,0,1],[8,0,1]),options:[{t:'They eat the same',ok:true},{t:'Siti, because 2 is more than 1',why:'Her pieces are smaller. Cut Jun’s quarter in two.'},{t:'Jun, because quarters are bigger',why:'Siti has two small ones. How long are they together?'}],then:[...stack([4,1,1],[8,2,1])],after:'One quarter is exactly two eighths.',hint:'Cut 1 quarter into 2.'},
 ],
 film:{scenes:[
  {say:'Mei has half a bar of kaya cake. Ravi wants more pieces.',pic:recut('b',14,45,132,28,2,1)},
  {say:'So she cuts each half into two.',pic:recut('b',14,45,132,28,2,1),then:recut('b',14,45,132,28,2,1,2)},
  {say:'Does Mei have more cake now?',pic:recut('b',14,45,132,28,2,1,2),ask:{options:['The same amount','More cake'],ok:0,no:{1:'She has more pieces. But did the orange get any longer?'}}},
  {say:'The same amount! One half and two quarters are the same cake.',pic:recut('b',14,45,132,28,2,1,2),then:[...cut(2,1,2),...sum('m',80,72,[[1,2],'=',[2,4]],11,18)].filter(s=>s.id!=='f')},
  {say:'Cut each half into five. Now we count five orange pieces out of ten.',pic:cut(2,1,2),then:cut(2,1,5)},
  {say:'Every part was cut into five, so top and bottom are both five times as big.',pic:cut(2,1,5),then:[...recut('b',14,32,132,28,2,1,5),line('edge',80,10,80,52,'red',{dash:true,w:.8}),...sum('m',80,66,[[1,2],'=',[5,10]],11,18),text('x',80,88,'top × 5, bottom × 5',7)]},
  {say:'Now two thirds. Cut every third into two. What is the new name?',pic:cut(3,2,1),ask:{options:['Four sixths','Three quarters','Two sixths'],ok:0,no:{1:'That adds one to each number. Count the small pieces.',2:'The orange pieces were cut too. Count them.'}}},
  {say:'Four sixths. Two thirds and four sixths end at the very same place.',pic:cut(3,2,1),then:cut(3,2,2)},
  {say:'Cut every part the same way. New name, same amount.',pic:stack([3,2,1],[3,2,2]),then:stack([3,2,1],[3,2,4])},
 ]},
};
export default lesson;
