import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {columns,made} from './shared-early';

/** The idea: when the top ones are too few, open one ten into ten ones; the number stays the same. What children get wrong: swapping the digits (2 − 7 done as 7 − 2), or forgetting the tens went down. */
const col=(a:number,b:number,o:Parameters<typeof columns>[4]={})=>columns('c',a,b,'−',o);
const blk=(t:number,o:number,n:number):Picture=>[...made('b',t,o,80,68,5),text('n',80,83,`${t} tens ${o} ones = ${n}`,9)];
const lesson:FlowLesson={
 can:'take away in columns, opening a ten when you need more ones',
 beats:[
  {k:'slide',say:'Slide to open a stick of ten.',min:0,max:1,start:0,goal:1,pic:v=>blk(5-v,2+10*v,52),off:()=>'Open one stick.',after:'Still 52! Now there are 12 ones.',hint:'Slide all the way.'},
  {k:'choose',say:'Is it still 52?',pic:blk(4,12,52),options:[{t:'Yes, still 52',ok:true},{t:'No, it is 42',why:'Count the cubes too. 4 tens and 12 ones is?'},{t:'No, it is 62',why:'We did not add anything. A stick turned into cubes.'}],after:'40 and 12 make 52. Just swapped.',hint:'40 + 12 = ?'},
  {k:'choose',say:'52 − 7. The ones: 2 take away 7?',pic:col(52,7,{hot:'o'}),options:[{t:'Open a ten first',ok:true},{t:'Do 7 − 2 = 5',why:'That swaps them. We must take 7 from the top.'},{t:'The answer is 0',why:'2 cubes are not enough, but we have tens to open.'}],then:col(52,7,{top:['4','12'],hot:'o'}),after:'4 tens left, and 12 ones.',hint:'Borrow from the tens.'},
  {k:'tap',say:'In 63 − 48, tap the digit that is too small.',pic:col(63,48),hit:['cat','cao','cbt','cbo'],ok:['cao'],wrong:'Which top digit cannot give enough?',then:col(63,48,{hot:'o'}),after:'3 is too small to give 8. Open a ten.',hint:'Look at the ones.'},
  {k:'type',say:'12 − 7 = ?',pic:col(52,7,{top:['4','12'],hot:'o'}),answer:'5',wrong:{'19':'Take away, not add.','6':'Count back 7 from 12.'},then:col(52,7,{top:['4','12'],o:'5'}),after:'5 ones. Then the tens: 4. So 45.',hint:'Count back from 12.'},
  {k:'type',say:'52 − 27. Ones are 5. Tens?',pic:col(52,27,{top:['4','12'],o:'5',hot:'t'}),answer:'2',wrong:{'3':'One ten was opened, so there are only 4 left.','7':'Take away the 2 tens, do not add them.'},then:col(52,27,{top:['4','12'],t:'2',o:'5'}),after:'4 − 2 = 2 tens. 52 − 27 = 25.',hint:'4 tens take away 2 tens.'},
  {k:'choose',story:'Ravi writes 63 − 48 = 25.',say:'What did he do?',pic:col(63,48,{t:'2',o:'5'}),options:[{t:'He took 3 from 8',ok:true},{t:'He added',why:'25 is smaller than 63, so he did not add.'},{t:'Nothing wrong',why:'Check: 25 + 48 is 73, not 63.'}],then:col(63,48,{top:['5','13'],t:'1',o:'5'}),after:'Open a ten: 13 − 8 = 5, 5 − 4 = 1. So 15.',hint:'Which number should be on top?'},
  {k:'drag',say:'70 − 34. Fill the answer.',pic:[...col(70,34,{top:['6','10']}),box('p',18,30,18,18,'white','3',{size:12,line:true}),box('q',142,30,18,18,'white','6',{size:12,line:true}),box('r',142,66,14,14,'white','4',{size:10,line:true})],move:['p','q','r'],into:{crt:['p'],cro:['q']},wrong:'10 − 4 gives the ones. 6 − 3 gives the tens.',then:col(70,34,{top:['6','10'],t:'3',o:'6'}),after:'36. Check: 36 + 34 = 70.',hint:'10 − 4 is 6.'},
  {k:'type',say:'45 − 18 = ?',pic:col(45,18),answer:'27',wrong:{'33':'Open a ten first: 15 − 8.','37':'A ten was used, so the tens go down to 3.','63':'Take away, not add.'},then:col(45,18,{top:['3','15'],t:'2',o:'7'}),after:'15 − 8 = 7, 3 − 1 = 2. So 27.',hint:'Open one ten.'},
  {k:'type',story:'Siti has 81 stickers. She gives 35 away.',say:'How many are left?',pic:col(81,35),answer:'46',wrong:{'54':'You did 5 − 1. Open a ten and do 11 − 5.','56':'The tens went down from 8 to 7.','116':'Giving away is take away.'},then:col(81,35,{top:['7','11'],t:'4',o:'6'}),after:'11 − 5 = 6, 7 − 3 = 4. So 46.',hint:'11 ones minus 5.'},
 ],
 film:{scenes:[
  {say:'Aisha has fifty-two beads, in five strings of ten and two loose ones.',pic:blk(5,2,52)},
  {say:'She wants to give away twenty-seven. Seven loose ones first.',pic:blk(5,2,52),then:col(52,27)},
  {say:'She has only two loose beads. Can she give seven?',pic:col(52,27,{hot:'o'}),ask:{options:['Not yet','Yes'],ok:0,no:{1:'Two beads are not seven. Look for more loose beads.'}}},
  {say:'Not yet! So she opens one string.',pic:blk(5,2,52),then:blk(4,12,52)},
  {say:'Now there are twelve loose beads and four strings.',pic:blk(4,12,52),then:col(52,27,{top:['4','12']})},
  {say:'Twelve take away seven. How many ones are left?',pic:col(52,27,{top:['4','12'],hot:'o'}),ask:{options:['5','9'],ok:0,no:{1:'Count back seven from twelve.'}}},
  {say:'Five ones. Then four tens take two tens: two tens.',pic:col(52,27,{top:['4','12'],hot:'o'}),then:col(52,27,{top:['4','12'],t:'2',o:'5'})},
  {say:'Twenty-five left. Not enough ones? Open a ten!',pic:col(52,27,{top:['4','12'],t:'2',o:'5'}),then:blk(2,5,25)},
 ]},
};
export default lesson;
