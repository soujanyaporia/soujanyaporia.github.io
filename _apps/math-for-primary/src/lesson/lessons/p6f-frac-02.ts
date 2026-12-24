import {box,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths} from './shared-fractionsb';
import base from './p5s-frac-02';

/**
 * Write a division as a fraction (foundation). The idea: give out wholes, cut what is left, and the answer is
 * amount over shares: a top-heavy fraction when there is more than one each. Trap: 3 ÷ 10 written as 10/3.
 */
const INKS:Paint[]=['orange','sky','lime','pink'];
const CX=[24,61,98,135];
const kids:Picture=CX.map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,75,17));
const sq=(id:string,x:number,y:number,s:number,fill:Paint)=>box(id,x,y,s,s,fill,undefined,{flat:true,line:true,r:1.5});
/** 9 waffles; the first v have been handed out in turn. */
const hand=(v:number):Picture=>[...kids,...Array.from({length:9},(_,i)=>i<v?sq(`c${i}`,CX[i%4],55-Math.floor(i/4)*17,15,INKS[i%4]):sq(`c${i}`,16+16*i,11,13,'yellow'))];
/** The last waffle cut into v strips. */
const last=(v:number):Picture=>[...kids,...CX.flatMap((x,k)=>[sq(`c${k}`,x,55,15,INKS[k]),sq(`c${k+4}`,x,38,15,INKS[k])]),...Array.from({length:v},(_,j)=>box(`s${j}`,80,4+17/v*(j+.5),17,17/v,v===4?INKS[j]:'yellow',undefined,{flat:true,line:true,r:.4}))];
const shared=(sum=false):Picture=>[...(sum?maths('m',80,77,'9 ÷ 4 = 9/4 = 2_1/4',11):kids),...CX.flatMap((x,k)=>[sq(`c${k}`,x,sum?47:55,15,INKS[k]),sq(`c${k+4}`,x,sum?30:38,15,INKS[k]),box(`s${k}`,x,sum?17:25,15,4,INKS[k],undefined,{flat:true,line:true,r:.4})])];
const lesson:FlowLesson={
 ...base,
 can:'write a division as a fraction, and as a mixed number when each gets more than 1',
 beats:[
  {k:'slide',say:'9 waffles, 4 children. Slide to hand out whole ones.',min:0,max:9,start:0,goal:8,pic:hand,off:v=>v<8?'There are still enough for another round.':'One child now has more than the others.',after:'2 whole waffles each, and 1 waffle left.',hint:'Stop when fewer than 4 are left.'},
  {k:'slide',say:'Cut the last waffle so that it can be shared.',min:1,max:6,start:1,goal:4,pic:last,off:v=>v===1?'One piece cannot go to 4 children.':`${v} pieces do not share fairly among 4.`,then:shared(),after:'Each child gets one quarter of it too.',hint:'4 children, 4 pieces.'},
  {k:'type',say:'How many quarters does each child have altogether?',pic:shared(),answer:'9',wrong:{'1':'That is only the small piece. Count the whole waffles in quarters.','3':'3 is the number of pieces. Each whole one is 4 quarters.','8':'Add the last quarter too.'},then:shared(true),after:'9 quarters. So 9 ÷ 4 = 9/4, which is 2 1/4.',hint:'1 whole is 4 quarters.'},
  {k:'choose',story:'Mei pours 3 litres into 10 cups. She writes 10/3 litres each.',say:'What went wrong?',pic:[box('j',30,45,36,62,'lime','3 litres',{size:9}),...Array.from({length:10},(_,i)=>pic(`g${i}`,'cup',66+i%5*19,28+Math.floor(i/5)*34,17))],options:[{t:'The 3 litres go on top',ok:true},{t:'It should be 3 1/3',why:'3 1/3 litres in every cup would need more than 30 litres.'},{t:'Nothing is wrong',why:'Can each cup hold more than the whole 3 litres?'}],then:maths('m',80,45,'3 ÷ 10 = 3/10',18,{4:'orange'}),after:'3 ÷ 10 = 3/10 litre in each cup.',hint:'Which is being shared?'},
  {k:'drag',say:'Sort them: less than 1 each, or more?',pic:[box('lo',42,30,70,52,'pale','',{flat:true,line:true}),box('hi',118,30,70,52,'pale','',{flat:true,line:true}),text('l',42,12,'less than 1',9),text('h',118,12,'more than 1',9),...['7 ÷ 3','2 ÷ 9','8 ÷ 5','4 ÷ 7'].map((t,i)=>box(`p${i}`,23+38*i,74,32,17,'yellow',t,{size:9}))],move:['p0','p1','p2','p3'],into:{lo:['p1','p3'],hi:['p0','p2']},wrong:'Compare the things being shared with the number of sharers.',after:'More things than sharers gives a fraction bigger than 1.',hint:'Are there enough for one each?'},
  {k:'type',say:'Write 11 ÷ 4 as a fraction.',pic:maths('q',80,45,'11 ÷ 4 = ?',20),answer:'11/4',wrong:{'4/11':'That is 4 shared by 11. Which number is shared?','3/4':'That is only what is left over. Write the whole share.','7':'Sharing is not taking away.'},then:maths('q',80,45,'11 ÷ 4 = 11/4 = 2_3/4',14),after:'11 ÷ 4 = 11/4, or 2 3/4.',hint:'The amount goes on top.'},
  {k:'choose',say:'Which is 14 ÷ 5?',pic:maths('q',80,45,'14 ÷ 5 = ?',20),options:[{t:'2 4/5',ok:true},{t:'5/14',why:'14 is shared by 5, so 14 goes on top.'},{t:'2 1/5',why:'2 each uses 10. How many are left to cut into fifths?'},{t:'4 2/5',why:'5 lots of 4 is already 20, more than 14.'}],then:maths('q',80,45,'14 ÷ 5 = 14/5 = 2_4/5',14),after:'2 wholes each use 10, and the 4 left are fifths: 4/5.',hint:'How many fives are in 14, with what left over?'},
  {k:'many',say:'Tap every one equal to 1 1/2.',cards:['3 ÷ 2','2 ÷ 3','6 ÷ 4','9 ÷ 6','5 ÷ 3'],ok:[0,2,3],wrong:{1:'That is less than 1.',4:'5 ÷ 3 is 1 2/3.'},after:'3/2, 6/4 and 9/6 are all 1 1/2.',hint:'Each sharer gets one and a half.'},
  {k:'type',story:'7 litres of soup are poured equally into 3 pots.',say:'How many litres in each pot? Key in one fraction.',pic:[...[0,1,2].map(i=>box(`c${i}`,36+44*i,52,34,30,'sky','? l',{size:10})),text('t',80,22,'7 litres',11)],answer:'7/3',wrong:{'3/7':'That is less than 1 litre. 7 litres fill only 3 pots.','2':'2 each uses 6 litres. There is 1 litre left.','4':'Sharing is not taking away.'},after:'7 ÷ 3 = 7/3, which is 2 1/3 litres.',hint:'The soup goes on top.'},
 ],
};
export default lesson;
