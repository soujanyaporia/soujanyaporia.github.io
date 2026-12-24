import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,towers} from './shared-percent';

/**
 * Work back from the average. The idea: an average is level towers, so total = average × how many; then find what is missing.
 * What children get wrong: adding or averaging averages, or treating the average as the total.
 */
const four=(h:number[],names=['1st','2nd','3rd','4th'],now=h):Picture=>towers(h,now,{gap:30,names,counts:true,u:6});
/** `n` level towers of height `a`, not yet known one by one. */
const flat=(n:number,a:number,u=6):Picture=>towers(Array(n).fill(a),undefined,{gap:n>5?23:28,counts:true,u});
const sum=(a:string,b:string):Picture=>[card('a',80,26,a,100,22,'white',12),card('b',80,62,b,100,22,'yellow',12)];
const lesson:FlowLesson={
 can:'use an average to find a total or a missing number',
 beats:[
  {k:'slide',say:'Grow the 4th tower until the average is 8.',min:0,max:12,start:3,goal:10,pic:v=>[...towers([7,9,6,v],undefined,{gap:30,names:['1st','2nd','3rd','4th'],counts:true,u:4.5,y:76}),text('s',80,9,`total ${22+v}, average ${(22+v)/4}`,9)],off:v=>(22+v)/4<8?'The average is still under 8.':'Now the average is over 8.',after:'Four towers of 8 hold 32. So the 4th must be 32 − 22 = 10.',hint:'4 towers with average 8 hold 32 blocks.'},
  {k:'type',say:'5 towers have an average of 6. How many blocks?',pic:flat(5,6),answer:'30',wrong:{'11':'Each of the 5 towers holds 6. Times, do not add.','6':'6 is one tower when level.','1.2':'The total is bigger than the average.'},after:'Total = average × how many = 6 × 5 = 30.',hint:'5 towers of 6.'},
  {k:'tap',say:'Average 7 over 3 tests. Tap the total.',pic:[card('a',34,45,'10',36,28,'white',14),card('b',80,45,'21',36,28,'white',14),card('c',126,45,'7',36,28,'white',14)],hit:['a','b','c'],ok:['b'],wrong:'The total is 3 lots of the average.',after:'3 × 7 = 21 marks altogether.',hint:'Average × how many.'},
  {k:'type',say:'Ali’s average of 3 scores is 7. Two are 5 and 9. Third?',pic:towers([5,9,0],undefined,{gap:36,names:['5','9','?'],u:6}),answer:'7',wrong:{'21':'21 is the total of all three.','14':'14 is the two you know. Take it from the total.'},then:towers([5,9,7],undefined,{gap:36,counts:true,u:6}),after:'Total 3 × 7 = 21, and 21 − 14 = 7.',hint:'Find the total first.'},
  {k:'choose',story:'Mei has two tests, average 60. Her third test is 90.',say:'What is her new average?',pic:sum('2 tests: average 60','3rd test: 90'),options:[{t:'70',ok:true},{t:'75',why:'That averages 60 and 90 as if 60 were one test. It was two.'},{t:'150',why:'An average cannot be bigger than the biggest score.'}],then:sum('60 + 60 + 90 = 210','210 ÷ 3 = 70'),after:'Totals first: 120 + 90 = 210, shared by 3 is 70.',hint:'Turn the average back into a total.'},
  {k:'drag',say:'Which finds what? Drag each to its box.',pic:[card('p',42,66,'',68,34,'pale'),card('q',118,66,'',68,34,'pale'),text('tp',42,43,'total',11,'orange'),text('tq',118,43,'average',11,'blue'),card('a',42,16,'8 × 5',44),card('b',118,16,'40 ÷ 5',44)],move:['a','b'],into:{p:['a'],q:['b']},wrong:'Average × how many gives the total. Total ÷ how many gives the average.',after:'Times to build the total. Divide to share it out again.',hint:'Which one makes a bigger number?'},
  {k:'type',say:'4 bags average 12 kg. 3 weigh 10, 11 and 13 kg. Fourth?',pic:four([10,11,13,0],['10','11','13','?']),answer:'14',wrong:{'48':'48 kg is all four bags.','34':'34 kg is the three you know.','12':'If it were 12, would the average still be 12?'},then:four([10,11,13,14],['10','11','13','14']),after:'4 × 12 = 48, and 48 − 34 = 14 kg.',hint:'Total of all four bags first.'},
  {k:'choose',say:'5 pupils average 20 stickers. A new pupil has 20. New average?',pic:sum('5 pupils: average 20','new pupil: 20'),options:[{t:'Still 20',ok:true},{t:'It goes up',why:'The new pupil has exactly the average, no more.'},{t:'It goes down',why:'Does the new pupil have fewer than the average?'}],then:sum('100 + 20 = 120','120 ÷ 6 = 20'),after:'Adding one at the average keeps the average the same.',hint:'Picture one more tower at the same level.'},
  {k:'type',story:'3 friends spent an average of $8. A fourth friend joins and spends $12.',say:'What is the average of all four, in dollars?',pic:[pic('a','boy',24,44,28),pic('b','girl',56,44,28),pic('c','boy',88,44,28),pic('d','girl',134,44,28),text('x',56,74,'average $8',10),text('y',134,74,'$12',10)],answer:'9',wrong:{'10':'Do not just average 8 and 12. Three friends spent $8 on average.','36':'That is the total for all four.','20':'Turn $8 back into a total first.'},then:sum('3 × $8 + $12 = $36','$36 ÷ 4 = $9'),after:'$24 + $12 = $36, shared by 4 is $9.',hint:'What did the first three spend altogether?'},
  {k:'many',say:'Tap every set whose total is 36.',cards:['average 9 of 4','average 6 of 6','average 12 of 3','average 36 of 2','average 18 of 2'],ok:[0,1,2,4],wrong:{3:'2 numbers averaging 36 total 72.'},after:'Average × how many gives the total each time.',hint:'Multiply the two numbers.'},
 ],
 film:{scenes:[
  {say:'Jun scored an average of seven in four quizzes. One paper is lost!',pic:[pic('b','boy',34,46,44),card('a',112,30,'average 7',62,22,'white',11),card('n',112,62,'4 quizzes',62,22,'yellow',11)]},
  {say:'He still has three scores: five, eight and nine. Can we find the fourth?',pic:four([5,8,9,0],['5','8','9','?'])},
  {say:'An average of seven means four level towers of seven.',pic:four([5,8,9,0],['5','8','9','?']),then:four([7,7,7,7],['','','',''])},
  {say:'So how many marks did he get altogether?',pic:four([7,7,7,7],['','','','']),ask:{options:['28','7','11'],ok:0,no:{1:'That is just one tower.',2:'There are four towers of seven. Times them.'}}},
  {say:'Four times seven is twenty eight. That is the total.',pic:four([7,7,7,7],['','','','']),then:sum('4 × 7 = 28','total = 28')},
  {say:'His three known scores make twenty two. What is the lost one?',pic:sum('5 + 8 + 9 = 22','total = 28'),ask:{options:['6','7','22'],ok:0,no:{1:'Then the total would be twenty nine.',2:'That is the three he has, not the lost one.'}}},
  {say:'Twenty eight take away twenty two. The lost quiz scored six!',pic:sum('5 + 8 + 9 = 22','total = 28'),then:four([5,8,9,6],['5','8','9','6'])},
  {say:'Remember: average times how many gives the total.',pic:four([5,8,9,6],['5','8','9','6']),then:four([5,8,9,6],['','','',''],[7,7,7,7])},
 ]},
};
export default lesson;
