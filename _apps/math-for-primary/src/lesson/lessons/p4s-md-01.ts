import {blocks,box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,chartOf,fmt,work,FOUR} from './shared-bignumbers';

/**
 * Multiply four digits. The idea: multiply each place on its own; ten of one place move up as one of the next.
 * What children get wrong: working out the carried ten and then forgetting to add it.
 */
/** Rows of long tens and little ones, lying flat. */
const rods=(k:number,o:number):Picture=>Array.from({length:k},(_,i)=>{const u=4.2,y=18+20*i,x0=80-(2*(10*u+3)+o*(u+1.4))/2;return [0,1].flatMap(t=>Array.from({length:10},(_,j)=>box(`g${i}t${t}_${j}`,x0+t*(10*u+3)+u*(j+.5),y,u,u*1.6,'blue',undefined,{flat:true,line:true,r:.4}))).concat(Array.from({length:o},(_,j)=>box(`g${i}o${j}`,x0+2*(10*u+3)+(u+1.4)*(j+.5),y,u,u*1.6,'yellow',undefined,{flat:true,line:true,r:.4})));}).flat();
const groups=(k:number):Picture=>[...rods(k,4),text('cap',80,85,`${k} ${k===1?'group':'groups'} of 24`,9,'blue')];
/** 3 groups of 24: 6 tens and 12 ones, with `n` tens made from ones. */
const swap=(n:number):Picture=>[...blocks('t',26,62,0,6+n,0,3.8),...blocks('o',98,62,0,0,12-10*n,3.8),text('a',44,80,`${6+n} tens`,10,'blue'),text('b',116,80,`${12-10*n} ones`,10,'orange')];
/** One row for each place of `n` × `k`, biggest place last. `shown` rows have their answer. */
const parts=(n:number,k:number,shown=4,total=false):Picture=>{const p=[n%10,Math.floor(n/10)%10*10,Math.floor(n/100)%10*100,Math.floor(n/1000)*1000];const out:Picture=[text('h',80,11,`${fmt(n)} × ${k}`,11)];p.forEach((v,i)=>{const y=28+13*i;out.push(box(`r${i}`,56,y-3,52,11,(['yellow','sky','lime','pink'] as const)[i],`${fmt(v)} × ${k}`,{size:8,flat:true,line:true}),text(`e${i}`,108,y,i<shown?`= ${fmt(v*k)}`:'= ?',9,'ink'));});if(total)out.push(text('tot',80,85,`total ${fmt(n*k)}`,11,'green'));return out;};
const lesson:FlowLesson={
 can:'multiply a four-digit number by a one-digit number',
 beats:[
  {k:'slide',say:'Slide until you have 3 groups of 24.',min:1,max:4,start:1,goal:3,pic:groups,off:v=>`That is ${v} ${v===1?'group':'groups'}. We need 3.`,after:'3 groups of 24: that is 3 × 24.',hint:'Count the rows.'},
  {k:'slide',say:'12 ones is too many. Slide to make a ten.',min:0,max:1,start:0,goal:1,pic:swap,off:()=>'Swap 10 of the ones for 1 long ten.',after:'7 tens and 2 ones. So 3 × 24 = 72.',hint:'10 ones make 1 ten.'},
  {k:'choose',story:'Aisha works out 1,268 × 3 and gets 3,684.',say:'What went wrong?',pic:work(['1,268 × 3 = 3,684']),options:[{t:'She did not add the tens and hundreds she carried',ok:true},{t:'She should have added 1,268 and 3',why:'It is 3 groups of 1,268, so we multiply.'},{t:'She multiplied the thousands twice',why:'1,000 × 3 is 3,000, and her answer starts with 3. Check the other places.'}],then:parts(1268,3,4,true),after:'8 × 3 = 24, so 2 tens move up. They must be added.',hint:'8 × 3 = 24. Where does the 20 go?'},
  {k:'type',say:'So what is 1,268 × 3?',pic:parts(1268,3,4),answer:'3804',wrong:{'3684':'That forgets the carried parts. Add all four rows.','3794':'Add the four rows again, carefully.'},then:parts(1268,3,4,true),after:'24 + 180 + 600 + 3,000 = 3,804.',hint:'Add the four rows.'},
  {k:'drag',say:'2,407 × 4: drag each answer to its part.',pic:[text('q',80,17,'2,407 × 4',12),...['7 × 4','0 × 4','400 × 4','2,000 × 4'].map((t,i)=>box(`t${i}`,20+40*i,66,34,12,'sky',t,{size:7,line:true,flat:true})),...[0,1,2,3].map(i=>box(`z${i}`,20+40*i,82,34,14,'pale','',{line:true,flat:true})),...cards('c',['1,600','28','8,000','0'],36,{w:38})],move:['c0','c1','c2','c3'],into:{z0:['c1'],z1:['c3'],z2:['c0'],z3:['c2']},wrong:'Work out one part at a time. Zero tens make zero.',then:parts(2407,4,4,true),after:'28 + 0 + 1,600 + 8,000 = 9,628.',hint:'0 tens times 4 is still 0 tens.'},
  {k:'type',say:'3,610 × 2: how much is it?',pic:parts(3610,2,0),answer:'7220',wrong:{'6220':'Check the hundreds: 600 × 2 = 1,200, so a thousand moves up.','7020':'Do not lose the 200 from 1,200.','72200':'That has one place too many.'},then:parts(3610,2,4,true),after:'0 + 20 + 1,200 + 6,000 = 7,220.',hint:'600 × 2 makes 1,200.'},
  {k:'choose',say:'About how big should 4,863 × 4 be?',pic:work(['4,863 × 4']),options:[{t:'about 20,000',ok:true},{t:'about 2,000',why:'5,000 × 4 is much more than 2,000.'},{t:'about 200,000',why:'That is ten times too big.'}],then:work(['4,863 × 4','5,000 × 4 = 20,000']),after:'4,863 is nearly 5,000, and 5,000 × 4 = 20,000.',hint:'Round 4,863 first.'},
  {k:'type',say:'Now work it out exactly: 4,863 × 4.',pic:parts(4863,4,0),answer:'19452',wrong:{'16242':'Add every carried part.','19442':'3 × 4 = 12. Keep that 10.','19452000':'Too many digits. Check your estimate.'},then:parts(4863,4,4,true),after:'12 + 240 + 3,200 + 16,000 = 19,452.',hint:'Do the ones, then tens, hundreds and thousands.'},
  {k:'choose',say:'In 8,193 × 4, the tens part is…',pic:work(['8,193 × 4']),options:[{t:'90 × 4 = 360',ok:true},{t:'9 × 4 = 36',why:'The 9 is in the tens place, so it is worth 90.'},{t:'900 × 4 = 3,600',why:'The 9 is in the tens place, not the hundreds.'}],then:parts(8193,4,4,true),after:'90 × 4 = 360. The whole answer is 32,772.',hint:'What is the 9 worth?'},
  {k:'type',say:'Your turn: 7,858 × 6.',pic:work(['7,858 × 6']),answer:'47148',wrong:{'42148':'Add the thousands you carried.','47098':'8 × 6 = 48. Carry the 40.','46848':'Check each place again.'},then:parts(7858,6,4,true),after:'48 + 300 + 4,800 + 42,000 = 47,148.',hint:'Start with 8 × 6.'},
  {k:'type',story:'An MRT train carries 1,125 people on each trip. It makes 6 trips.',say:'How many people is that?',pic:work(['1,125 × 6']),answer:'6750',wrong:{'6620':'5 × 6 = 30. Add the carried tens.','1131':'This is 6 groups, so multiply.','6650':'The hundreds need the carried 1.'},then:parts(1125,6,4,true),after:'30 + 120 + 600 + 6,000 = 6,750 people.',hint:'6 groups of 1,125.'},
 ],
 film:{scenes:[
  {say:'A baker fills three trays with twenty six buns each.',pic:rods(3,6)},
  {say:'That is six tens and eighteen ones. Eighteen ones is a crowd!',pic:rods(3,6),then:[...blocks('t',26,62,0,6,0,3.8),...blocks('o',96,62,0,0,18,3.8)]},
  {say:'What should we do with the ten ones?',pic:[...blocks('t',26,62,0,6,0,3.8),...blocks('o',96,62,0,0,18,3.8)],ask:{options:['Make a ten','Throw them away','Call them a hundred'],ok:0,no:{1:'Then some buns would vanish. Every one of them counts.',2:'A hundred needs ten tens, not ten ones.'}}},
  {say:'Ten ones become one ten. Now there are seven tens and eight ones.',pic:[...blocks('t',26,62,0,6,0,3.8),...blocks('o',96,62,0,0,18,3.8)],then:[...blocks('t',26,62,0,7,0,3.8),...blocks('o',96,62,0,0,8,3.8)]},
  {say:'Bigger numbers work the same way. Take two thousand three hundred and fifty four, times three.',pic:parts(2354,3,0)},
  {say:'Four ones, five tens, three hundreds and two thousands. Three lots of each.',pic:parts(2354,3,0),then:parts(2354,3,4)},
  {say:'Is the answer about seven hundred, or about seven thousand?',pic:parts(2354,3,4),ask:{options:['Seven thousand','Seven hundred'],ok:0,no:{1:'The thousands alone make six thousand.'}}},
  {say:'Add the parts: seven thousand and sixty two.',pic:parts(2354,3,4),then:parts(2354,3,4,true)},
  {say:'Remember: every place gets multiplied, and nothing you carry gets lost.',pic:parts(2354,3,4,true),then:chartOf(7062,FOUR)},
 ]},
};
export default lesson;
