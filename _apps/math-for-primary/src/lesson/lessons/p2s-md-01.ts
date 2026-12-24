import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {array,say} from './shared-numbers';

/**
 * Tables of 2, 3, 4, 5 and 10. The idea: a new fact is a known fact plus or minus one row.
 * What children miss: adding 1 instead of one more group (5 × 4 = 20, so 6 × 4 = 21).
 */
/** r rows of c dots, the first `old` rows blue and the rest orange. */
const rows=(r:number,c:number,old=r,label=`${r} × ${c} = ${r*c}`):Picture=>{const g=Math.min(17,62/Math.max(r-1,2),120/(c-1));return [...array('a',r,c,80-(c-1)*g/2,39-(r-1)*g/2,g,i=>i<old?'blue':'orange'),...say(label,Math.min(87,59+(r-1)*g/2),10)];};
const lesson:FlowLesson={
 can:'work out a times fact from one you already know',
 beats:[
  {k:'slide',say:'Here is 5 × 4. Slide to add one more row.',min:5,max:7,start:5,goal:6,pic:v=>rows(v,4,5),off:v=>v<6?'Add one row.':'Too many rows.',after:'5 × 4 is 20. One more row of 4 gives 24.',hint:'6 rows.'},
  {k:'slide',say:'Start with 10 × 3. Slide to make 9 × 3.',min:8,max:10,start:10,goal:9,pic:v=>rows(v,3,v,`${v} × 3 = ${v*3}`),off:v=>v===10?'Take one row away.':'Too far. Just one row less than 10.',then:rows(9,3,9),after:'10 × 3 is 30. Take one row of 3: 27.',hint:'9 rows.'},
  {k:'choose',story:'Lina knows 5 × 4 = 20. She says 6 × 4 = 21.',say:'What is 6 × 4 really?',pic:rows(5,4),options:[{t:'24',ok:true},{t:'21',why:'She added 1. But a new row has 4 dots.'},{t:'26',why:'6 rows are 5 rows and 1 more row. How many in that row?'}],then:rows(6,4,5,'20 + 4 = 24'),after:'One more group of 4, not one more dot.',hint:'Draw the sixth row.'},
  {k:'type',say:'2 × 5 = 10. So what is 3 × 5?',pic:rows(2,5),answer:'15',wrong:{'11':'Add a whole row of 5.','13':'The row has 5, not 3.'},then:rows(3,5,2,'10 + 5 = 15'),after:'One more 5.',hint:'One more row of 5.'},
  {k:'type',say:'10 × 4 = 40. What is 9 × 4?',pic:rows(10,4),answer:'36',wrong:{'39':'Take a whole row of 4, not just 1.','30':'Take only one row.'},then:rows(9,4,9,'40 − 4 = 36'),after:'One row fewer: take away 4.',hint:'40 take one row.'},
  {k:'drag',say:'Which facts match? Drag each to its box.',pic:[box('a',30,18,40,18,'sky','5 × 3',{size:11}),box('b',80,18,40,18,'lime','2 × 10',{size:11}),box('c',130,18,40,18,'pink','4 × 4',{size:11}),box('z0',30,60,42,30,'pale','',{flat:true,line:true}),box('z1',80,60,42,30,'pale','',{flat:true,line:true}),box('z2',130,60,42,30,'pale','',{flat:true,line:true}),text('t0',30,86,'15',10),text('t1',80,86,'16',10),text('t2',130,86,'20',10)],move:['a','b','c'],into:{z0:['a'],z1:['c'],z2:['b']},wrong:'Use a fact you know, then add or take a row.',after:'5 × 3 = 15, 4 × 4 = 16, 2 × 10 = 20.',hint:'4 × 4 is 2 × 4 twice.'},
  {k:'type',say:'2 × 4 = 8. Double it. What is 4 × 4?',pic:rows(2,4),answer:'16',wrong:{'12':'Double means the whole lot again.','10':'Double 8, do not add 2.'},then:rows(4,4,2,'8 + 8 = 16'),after:'4 rows are 2 rows and 2 rows.',hint:'8 and 8.'},
  {k:'choose',say:'Which fact helps most with 4 × 5?',pic:say('4 × 5 = ?',52,18),options:[{t:'2 × 5, doubled',ok:true},{t:'10 × 10',why:'That is much too big to start from.'},{t:'1 × 1',why:'That tells us nothing about fives.'}],then:rows(4,5,2,'10 + 10 = 20'),after:'Use a nearby fact and build on it.',hint:'4 rows is 2 rows twice.'},
  {k:'many',say:'Tap every fact that equals 20.',cards:['4 × 5','2 × 10','10 × 2','3 × 5','5 × 4'],ok:[0,1,2,4],wrong:{3:'3 rows of 5 are only 15.'},after:'Many facts can make 20.',hint:'Count rows of 5, 10 or 2.'},
  {k:'type',story:'A box holds 5 kuih. Jun buys 7 boxes.',say:'How many kuih? (5 × 5 = 25)',pic:rows(5,5),answer:'35',wrong:{'27':'Add 2 whole rows of 5, not 2.','30':'That is 6 boxes. One more!','12':'That is 7 + 5. Count 7 groups of 5.'},then:rows(7,5,5,'25 + 10 = 35'),after:'7 × 5 = 35 kuih.',hint:'Two more rows of 5.'},
 ],
 film:{scenes:[
  {say:'Ben knows five fours are twenty.',pic:rows(5,4,5,'5 × 4 = 20')},
  {say:'Now he needs six fours. What must he add?',pic:rows(5,4,5,'6 × 4 = ?'),ask:{options:['One more row of four','One more dot'],ok:0,no:{1:'A new group of four has four dots, not one.'}}},
  {say:'One more row of four.',pic:rows(5,4,5,'6 × 4 = ?'),then:rows(6,4,5,'20 + 4')},
  {say:'So six fours are twenty-four.',pic:rows(6,4,5,'20 + 4'),then:rows(6,4,5,'6 × 4 = 24')},
  {say:'It works backwards too. Ten threes are thirty.',pic:rows(10,3,10,'10 × 3 = 30')},
  {say:'So what are nine threes?',pic:rows(10,3,10,'10 × 3 = 30'),ask:{options:['Twenty-seven','Twenty-nine'],ok:0,no:{1:'Only one dot left? A whole row of three goes.'}}},
  {say:'Take away one row of three. Twenty-seven.',pic:rows(10,3,9,'30 − 3'),then:rows(9,3,9,'9 × 3 = 27')},
  {say:'Double works as well. Two fives, then double to get four fives.',pic:rows(2,5,2,'2 × 5 = 10'),then:rows(4,5,2,'4 × 5 = 20')},
  {say:'Remember: use a fact you know, and add or take a row.',pic:rows(4,5,2,'10 + 10 = 20'),then:rows(4,5,4,'4 × 5 = 20')},
 ]},
};
export default lesson;
