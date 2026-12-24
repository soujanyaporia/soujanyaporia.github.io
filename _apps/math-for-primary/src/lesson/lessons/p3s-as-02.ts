import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Two-digit sums in your head. The idea: keep one number whole, jump the tens, then the ones (or jump a round number and step back).
 * What children get wrong: taking the small digit from the big one, and changing the wrong digit.
 */
/** A number line with jumps drawn to scale from `from`. Only the numbers already landed on are written. */
const run=(lo:number,hi:number,from:number,jumps:number[],o:{y?:number;q?:boolean}={}):Picture=>{const y=o.y??56,x=(v:number)=>12+136*(v-lo)/(hi-lo),out:Picture=[line('base',6,y,154,y,'ink',{w:1.2})];
 /** A last step of 1 or 2 is too small to see here, so it is drawn again, magnified, underneath. */
 const step=jumps.at(-1)??0,zoom=jumps.length>1&&Math.abs(step)<=2,big=zoom?jumps.slice(0,-1):jumps;
 let at=from,last=-99;
 const mark=(i:number,v:number,end:boolean)=>{const low=Math.abs(x(v)-last)<13;last=x(v);out.push(line('m'+i,x(v),y-3,x(v),y+3,'ink',{w:1}),text('v'+i,x(v),y+(low?22:12),end&&o.q?'?':String(v),10,end&&jumps.length?'orange':'ink'));};
 mark(0,from,!jumps.length);
 big.forEach((j,i)=>{const a=x(at),b=x(at+j),up=Math.abs(j)>=10?(zoom?16:20):11,fill=j>0?(Math.abs(j)>=10?'blue' as const:'green' as const):'red' as const;
  out.push({id:'j'+i,k:'hop',x:a,y:y-2,x2:b,y2:y-2,up,fill,arrow:true},text('t'+i,(a+b)/2,y-up-6,`${j>0?'+':'−'}${Math.abs(j)}`,9,fill));at+=j;mark(i+1,at,i===jumps.length-1);});
 if(zoom){const end=at+step,l=Math.min(at,end),r=Math.max(at,end),zy=y+30,from2=step<0?98:62,to2=step<0?62:98,fill=step<0?'red' as const:'green' as const;
  out.push(line('za',x(at),y+15,58,zy-6,'grey',{dash:true,w:.7}),line('zb',x(at),y+15,102,zy-6,'grey',{dash:true,w:.7}),
   line('zline',58,zy,102,zy,'ink',{w:1.2}),line('z1',62,zy-3,62,zy+3,'ink',{w:1}),line('z2',98,zy-3,98,zy+3,'ink',{w:1}),
   {id:'j'+big.length,k:'hop',x:from2,y:zy-2,x2:to2,y2:zy-2,up:9,fill,arrow:true},text('t'+big.length,80,zy-14,`${step>0?'+':'−'}${Math.abs(step)}`,9,fill),
   text('zl',54,zy+3.5,o.q&&l===end?'?':String(l),10,l===end?'orange':'ink',{at:'end'}),text('zr',106,zy+3.5,o.q&&r===end?'?':String(r),10,r===end?'orange':'ink',{at:'start'}));}
 return out;};
const sumText=(t:string,y=12):Picture=>[text('s',80,y,t,12)];
const steps=(lo:number,hi:number,from:number,all:number[],head:string)=>(v:number):Picture=>[...sumText(head),...run(lo,hi,from,all.slice(0,v),{y:52})];
const tile=(id:string,x:number,t:string,fill:'blue'|'green'):Picture=>[box(id,x,20,30,20,fill,t,{size:11,ink:'white'})];
const digits=(a:string,b:string,head:string):Picture=>[...sumText(head),box('tens',62,50,30,34,'sky',a,{size:22}),box('ones',98,50,30,34,'yellow',b,{size:22}),text('lt',62,80,'tens',8,'blue'),text('lo',98,80,'ones',8,'orange')];
const lesson:FlowLesson={
 can:'add and take away 2-digit numbers in your head, by jumping the tens and then the ones',
 beats:[
  {k:'slide',say:'Start at 52. Slide to add 30.',min:0,max:4,start:0,goal:3,pic:steps(45,95,52,[10,10,10,10],'52 + 30'),off:v=>v<3?`That is ${v*10} added. We need 30.`:'That is 40. One jump too many.',after:'Three jumps of ten: 62, 72, 82. Only the tens digit changes.',hint:'Each jump adds 10.'},
  {k:'slide',say:'Now 83 take away 47. Slide through the jumps.',min:0,max:5,start:0,goal:5,pic:steps(30,86,83,[-10,-10,-10,-10,-7],'83 − 47'),off:()=>'47 is 4 tens and 7 ones. Keep jumping back.',after:'Back 4 tens to 43, then back 7 ones to 36.',hint:'Slide all the way.'},
  {k:'choose',story:'Ben works out 80 − 46 in his head. He says 46.',say:'What went wrong?',pic:sumText('80 − 46 = 46 ?',45),options:[{t:'He took 0 from 6, not 6 from 0',ok:true},{t:'He should have added',why:'It says take away, so the answer gets smaller.'},{t:'He took the tens first',why:'Tens first is fine. Look at what he did with the ones.'}],then:[...sumText('80 − 46 = 34'),...run(28,84,80,[-40,-6],{y:52})],after:'Back 40 to 40, then back 6 more to 34.',hint:'What did he do with 0 and 6?'},
  {k:'drag',say:'Drag in the two jumps that make 27.',pic:[...tile('a',22,'+20','blue'),...tile('b',60,'+2','green'),...tile('c',100,'+70','blue'),...tile('d',138,'+7','green'),box('z',80,62,80,34,'pale','',{flat:true,line:true})],move:['a','b','c','d'],into:{z:['a','d']},wrong:'27 is 2 tens and 7 ones. Find the jump for each.',then:[...sumText('35 + 27'),...run(30,66,35,[20,7],{y:52,q:true})],after:'27 is 2 tens and 7 ones: jump 20, then 7.',hint:'How many tens are in 27?'},
  {k:'type',say:'35 + 20 is 55. Then 7 more. 35 + 27 = ?',pic:run(30,66,35,[20]),answer:'62',wrong:{'52':'5 and 7 make 12, so there is a new ten.','55':'There are still 7 ones to jump.','42':'The 27 has 2 tens. Jump both of them.'},then:run(30,66,35,[20,7]),after:'55 and 7 more is 62.',hint:'From 55, jump 5 to 60, then 2 more.'},
  {k:'slide',say:'Add 39 the quick way. Slide: jump 40, step back.',min:0,max:2,start:0,goal:2,pic:steps(40,92,46,[40,-1],'46 + 39'),off:v=>v?'40 is 1 too many. Step back.':'Make the big jump first.',after:'39 is 1 less than 40. So 86, back 1, is 85.',hint:'Slide to the end.'},
  {k:'choose',say:'64 − 29. You jumped back 30. What next?',pic:[...sumText('64 − 29'),...run(28,70,64,[-30],{y:52})],options:[{t:'Jump 1 forward',ok:true},{t:'Jump 1 back',why:'30 is already more than 29. Did you take too much or too little?'},{t:'Jump 9 back',why:'30 already covers the whole of 29.'}],then:[...sumText('64 − 29 = 35'),...run(28,70,64,[-30,1],{y:52})],after:'You took 1 too many, so give 1 back: 35.',hint:'29 is 1 less than 30.'},
  {k:'tap',say:'53 + 30. Tap the digit that will change.',pic:digits('5','3','53 + 30'),hit:['tens','ones'],ok:['tens'],wrong:{ones:'30 has no ones. Do the 3 ones change?'},then:digits('8','3','53 + 30 = 83'),after:'30 is 3 tens, so only the tens digit changes.',hint:'30 is made of tens.'},
  {k:'many',say:'Tap every sum where the ones make a new ten.',cards:['36 + 27','45 + 32','58 + 4','61 + 25','19 + 1'],ok:[0,2,4],wrong:{1:'5 and 2 make only 7.',3:'1 and 5 make only 6.'},after:'Ten or more ones make a new ten.',hint:'Add just the last digits.'},
  {k:'type',say:'91 − 27 = ?',pic:[...sumText('91 − 27'),...run(60,95,91,[],{y:52})],answer:'64',wrong:{'76':'You took 1 from 7. Take 7 from 71 instead.','71':'There are still 7 ones to jump back.','118':'It says take away, so the answer is smaller than 91.'},then:[...sumText('91 − 27 = 64'),...run(60,95,91,[-20,-7],{y:52})],after:'91, back 20 is 71, back 7 is 64.',hint:'Jump back 2 tens first.'},
  {k:'type',story:'Kai has $75. He buys a racket for $38.',say:'How many dollars are left?',pic:[...sumText('$75 − $38'),...run(30,80,75,[],{y:52})],answer:'37',wrong:{'43':'You took 5 from 8. Take 8 from 45 instead.','47':'Count the tens again: you crossed one going back.','113':'He spends money, so take away.'},then:[...sumText('$75 − $38 = $37'),...run(30,80,75,[-40,2],{y:52})],after:'Back 40 is 35, then 2 forward: $37.',hint:'38 is close to 40.'},
  {k:'choose',say:'Mei says 48 + 27 = 615. Can that be right?',pic:sumText('48 + 27 = 615 ?',45),options:[{t:'No, it should be near 80',ok:true},{t:'Yes, 4 + 2 is 6 and 8 + 7 is 15',why:'Those 6 are tens and the 15 has a ten in it. Think of 50 and 30.'},{t:'No, it should be near 20',why:'Adding makes it bigger than 48.'}],then:sumText('48 + 27 = 75',45),after:'50 and 30 make about 80. The real answer is 75.',hint:'Round both numbers to tens.'},
 ],
 film:{scenes:[
  {say:'A stall sold fifty-seven curry puffs, then thirty-eight more. Can you find the total without paper?',pic:[...sumText('57 + 38'),...run(50,100,57,[],{y:52})]},
  {say:'Keep fifty-seven whole. Jump the three tens first.',pic:[...sumText('57 + 38'),...run(50,100,57,[],{y:52})],then:[...sumText('57 + 38'),...run(50,100,57,[30],{y:52})]},
  {say:'We are at eighty-seven. What is still left to jump?',pic:[...sumText('57 + 38'),...run(50,100,57,[30],{y:52})],ask:{options:['Eight ones','Eight tens'],ok:0,no:{1:'The eight in thirty-eight sits in the ones place.'}}},
  {say:'Eight ones. We land on ninety-five.',pic:[...sumText('57 + 38'),...run(50,100,57,[30],{y:52})],then:[...sumText('57 + 38 = 95'),...run(50,100,57,[30,8],{y:52})]},
  {say:'There is a quicker way. Thirty-eight is nearly forty, so jump forty.',pic:[...sumText('57 + 38'),...run(50,100,57,[],{y:52})],then:[...sumText('57 + 38'),...run(50,100,57,[40],{y:52})]},
  {say:'Forty was two too many. Which way do we go now?',pic:[...sumText('57 + 38'),...run(50,100,57,[40],{y:52})],ask:{options:['Back two','Forward two'],ok:0,no:{1:'We already added too much. Going forward adds even more.'}}},
  {say:'Step back two. Ninety-five again, in two jumps.',pic:[...sumText('57 + 38'),...run(50,100,57,[40],{y:52})],then:[...sumText('57 + 38 = 95'),...run(50,100,57,[40,-2],{y:52})]},
  {say:'Taking away works too. Seventy-two, take away twenty-five: back two tens.',pic:[...sumText('72 − 25'),...run(42,76,72,[],{y:52})],then:[...sumText('72 − 25'),...run(42,76,72,[-20],{y:52})]},
  {say:'Then back five ones. Forty-seven.',pic:[...sumText('72 − 25'),...run(42,76,72,[-20],{y:52})],then:[...sumText('72 − 25 = 47'),...run(42,76,72,[-20,-5],{y:52})]},
  {say:'Remember: jump the tens, then the ones.',pic:[...sumText('72 − 25 = 47'),...run(42,76,72,[-20,-5],{y:52})],then:[...sumText('tens, then ones'),...run(42,76,72,[-20,-5],{y:52})]},
 ]},
};
export default lesson;
