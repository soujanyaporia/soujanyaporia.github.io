import {box,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths,tray,whole} from './shared-fractionsb';
import base from './p5s-frac-04';

/**
 * Add and subtract mixed numbers (foundation). The idea: add or take wholes and pieces, and swap one whole
 * for pieces (or pieces for a whole) when you need to. Same bars as the standard lesson, related bottom numbers.
 * What children get wrong: 4 1/3 − 1 2/3 = 3 1/3, taking the smaller part from the bigger.
 */
const X=[5,43,81,119];
/** 1 3/4 + 1 2/4 as four bars; v orange quarters slide into the blue bar. */
const pour=(v:number,sum=false):Picture=>{const out:Picture=[...whole('a0',X[0],32,34,22,4,()=>'sky'),...whole('b0',X[1],32,34,22,4,()=>'orange'),...whole('a1',X[2],32,34,22,4,i=>i<3?'sky':'white'),...whole('b1',X[3],32,34,22,4,()=>'white')];
 for(let i=0;i<2;i++){const moved=i<v,x=moved?X[2]+8.5*(3+Math.min(i,0))+4.25:X[3]+8.5*(1-i)+4.25,y=moved&&i>0?11:32;out.push(box(`m${i}`,x,y,8.5,moved&&i>0?16:22,'orange',undefined,{flat:true,line:true,r:.6}));}
 return [...out,...maths('e',80,70,sum?'1_3/4 + 1_2/4 = 3_1/4':'1_3/4 + 1_2/4',11)];};
/** 2 1/3 with one of the wholes cut into v pieces. */
const swap=(v:number):Picture=>[...whole('w0',24,35,34,24,1,()=>'orange'),...whole('w1',62,35,34,24,v,()=>'orange'),...whole('w2',100,35,34,24,3,i=>i<1?'orange':'white'),...maths('e',80,70,v===3?'2_1/3 = 1 + 4/3':'2_1/3',12)];
const take=(v:number,done=false):Picture=>[...tray('t',35,5,16,{gone:v,h:24}),...maths('e',80,70,done?'3_1/5 − 1_3/5 = 1_3/5':'3_1/5 − 1_3/5',11)];
const halfQuarter=(sum:boolean):Picture=>[...whole('h',14,22,100,20,sum?4:2,i=>i<(sum?2:1)?'sky':'white'),...whole('q',14,54,100,20,4,i=>i<1?'orange':'white'),...maths('a',140,22,sum?'2/4':'1/2',9),...maths('b',140,54,'1/4',9),...(sum?maths('e',80,79,'3 + 3/4 = 3_3/4',9):maths('e',80,79,'2_1/2 + 1_1/4',9))];
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide orange quarters across to fill the blue bar.',min:0,max:2,start:0,goal:1,pic:v=>pour(v),off:v=>v<1?'The blue bar still has a gap.':'The blue bar is full. That second quarter does not fit.',then:pour(1,true),after:'A new whole is made: 3 wholes and 1 quarter.',hint:'How many quarters are missing from the blue bar?'},
  {k:'type',say:'2 1/5 + 1 2/5. How many fifths altogether?',pic:maths('e',80,45,'2_1/5 + 1_2/5',18),answer:'18',wrong:{'3':'Those are the loose fifths. The wholes are made of fifths too.','6':'Each whole is 5 fifths. Count the fifths in the 3 wholes.','15':'That is the 3 wholes. Add the loose fifths.'},then:[...tray('t',35,5,18,{h:24,fill:k=>(k<10||k===15?'sky':'orange') as Paint}),...maths('e',80,70,'2_1/5 + 1_2/5 = 3_3/5',11)],after:'2 and 1 make 3 wholes. 1 fifth and 2 fifths make 3 fifths.',hint:'Add the wholes first, then the fifths.'},
  {k:'slide',say:'To take 2/3 from 2 1/3, first cut a whole.',min:1,max:6,start:1,goal:3,pic:swap,off:v=>v===1?'Still one big whole. Cut it up.':'These pieces do not match the loose third.',after:'2 1/3 is the same as 1 whole and 4 thirds.',hint:'The loose piece is a third.'},
  {k:'slide',say:'Cross out 1 3/5, one fifth at a time.',min:0,max:16,start:0,goal:8,pic:v=>take(v),off:v=>v<8?`${v} fifths so far. 1 3/5 is more.`:`${v} fifths is too many.`,then:take(8,true),after:'8 fifths are left: 1 whole and 3 fifths.',hint:'1 whole is 5 fifths, then 3 more.'},
  {k:'choose',story:'Devi says 4 1/3 − 1 2/3 = 3 1/3.',say:'What would you tell her?',pic:maths('q',80,45,'4_1/3 − 1_2/3 = 3_1/3',15),options:[{t:'Swap a whole for thirds first',ok:true},{t:'She is right',why:'She did 2 thirds take away 1 third. Which one is being taken away?'},{t:'She should add the wholes',why:'The sign says take away.'}],then:maths('q',80,45,'3_4/3 − 1_2/3 = 2_2/3',15),after:'4 1/3 is 3 and 4/3. Now take 1 and 2/3: 2 2/3 are left.',hint:'Is there enough in 1 third to take 2 thirds?'},
  {k:'drag',say:'Sort: which sums make a new whole from the parts?',pic:[box('y',42,30,72,52,'pale','',{flat:true,line:true}),box('n',118,30,72,52,'pale','',{flat:true,line:true}),text('l',42,12,'new whole',9),text('h',118,12,'no new whole',9),...['3/4 + 2/4','1/5 + 2/5','2/3 + 2/3','1/6 + 4/6'].map((t,i)=>box(`p${i}`,21+39.3*i,74,37,17,'yellow',t,{size:7.5}))],move:['p0','p1','p2','p3'],into:{y:['p0','p2'],n:['p1','p3']},wrong:'Is the sum of the parts bigger than one whole?',after:'When the parts pass one whole, swap them for a 1.',hint:'3/4 + 2/4 is 5 quarters.'},
  {k:'type',say:'2 1/2 + 1 1/4 is 3 and how many quarters?',pic:halfQuarter(false),answer:'3',wrong:{'2':'Change the half into quarters first: it is 2 quarters.','1':'Add the half too. How many quarters is it?','6':'Count only the quarters from the two parts.'},then:halfQuarter(true),after:'1/2 is 2 quarters, plus 1 quarter is 3 quarters: 3 3/4.',hint:'How many quarters make a half?'},
  {k:'many',say:'Tap every one that equals 3 1/2.',cards:['2 3/2','7/2','3 2/4','2 1/2','4 1/2'],ok:[0,1,2],wrong:{3:'That is a whole less.',4:'That is a whole more.'},after:'2 and 3 halves, 7 halves and 3 2/4 are all 3 1/2.',hint:'Count how many halves each one holds.'},
  {k:'type',story:'Siti has 5 m of ribbon. She uses 2 3/4 m on a gift.',say:'How many quarters of a metre are left?',pic:[box('r',80,40,140,12,'pink',undefined,{flat:true}),...[1,2,3,4].map(i=>line(`n${i}`,10+28*i,32,10+28*i,48,'ink',{dash:true})),text('a',80,22,'5 m',11),text('q',80,68,'uses 2 3/4 m',10)],answer:'9',wrong:{'13':'2 3/4 and 13 quarters make more than 5 m. Break just one metre first.','11':'That is the ribbon she used. How much is left?','1':'That is only the loose quarter. The whole metres have quarters too.'},after:'9 quarters. So 2 1/4 m of ribbon are left.',hint:'Swap 1 m for 4 quarters.'},
 ],
};
export default lesson;
