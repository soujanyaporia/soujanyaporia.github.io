import {box,dot,pic,text} from '../../stage/kit';
import type {Picture,Pic} from '../../stage/types';
import type {FlowLesson} from '../types';
import {pick,sum} from './shared-fractionsa';

/**
 * A fraction of a group. The idea: split the group into as many equal baskets as the bottom number says, then take as many baskets as the top says.
 * What children get wrong: they stop after dividing (one basket), or divide by the top.
 */
/** `n` things dealt into `d` baskets; the things in the first `take` baskets turn orange. */
const share=(n:number,d:number,take=0,what:Pic|null=null,y=8,H=58):Picture=>{const each=Math.floor(n/d),left=n-each*d,W=140/d,cols=Math.max(1,Math.min(each,d>5?2:d>3?3:4)),rows=Math.ceil(each/cols),g=Math.min(10,(W-4)/cols,(H-6)/Math.max(1,rows));const out:Picture=[];
 for(let j=0;j<d;j++)out.push(box(`bk${j}`,10+W*(j+.5),y+H/2,W-3,H,j<take?'yellow':'pale','',{flat:true,line:true}));
 for(let i=0;i<n;i++){const j=i<each*d?i%d:-1,s=i<each*d?Math.floor(i/d):i-each*d;const x=j<0?80+(s-(left-1)/2)*8:10+W*(j+.5)+(s%cols-(cols-1)/2)*g,yy=j<0?y+H+7:y+H/2+(Math.floor(s/cols)-(rows-1)/2)*g;out.push(what?pic(`o${i}`,what,x,yy,g*.95):dot(`o${i}`,x,yy,Math.min(4,g*.42),j>=0&&j<take?'orange':'blue'));}
 return out;};
const labelled=(n:number,d:number,take:number):Picture=>[...share(n,d,take),text('t',80,84,`${take} of ${d} baskets = ${n/d*take}`,10)];
const lesson:FlowLesson={
 can:'find a fraction of a group, such as 3/4 of 20',
 beats:[
  {k:'slide',say:'Share 20 marbles into quarters. Slide the baskets.',min:1,max:5,start:1,goal:4,pic:d=>[...share(20,d),text('t',80,84,`${d} basket${d>1?'s':''}`,10)],off:d=>`${d} baskets now. Quarters needs 4.`,after:'20 into 4 baskets: 5 in each. 1/4 of 20 is 5.',hint:'Quarters means 4 equal groups.'},
  {k:'slide',say:'Now take 3/4 of the marbles.',min:0,max:4,start:0,goal:3,pic:k=>[...share(20,4,k),text('t',80,84,`${k} basket${k===1?'':'s'}: ${5*k} marbles`,10)],off:k=>`${k} of 4 baskets. We want 3.`,after:'3 baskets of 5 make 15. So 3/4 of 20 is 15.',hint:'3 out of the 4 baskets.'},
  {k:'choose',story:'Ravi wants 3/5 of 40 marbles. He says, “40 ÷ 5 = 8, so the answer is 8.”',say:'What did Ravi miss?',pic:share(40,5,0),options:[{t:'He needs 3 of those groups',ok:true},{t:'Nothing, 8 is right',why:'8 marbles is just one basket. How many baskets does 3/5 take?'},{t:'He should divide by 3',why:'The bottom number tells how many baskets to make.'}],then:labelled(40,5,3),after:'8 in one fifth, so 3 fifths is 24.',hint:'3/5 means three of the fifths.'},
  {k:'type',say:'Find 2/3 of 18.',pic:share(18,3),answer:'12',wrong:{'6':'That is 1/3. We want 2 groups.','9':'18 ÷ 2 finds a half. Make 3 groups.','16':'18 − 2 is not two thirds.','36':'You multiplied by 2 but did not divide by 3.'},then:labelled(18,3,2),after:'18 ÷ 3 = 6, and 6 × 2 = 12.',hint:'First find 1/3 of 18.'},
  {k:'tap',say:'Tap the picture that shows 2/5 coloured.',pic:[...Array.from({length:10},(_,i)=>dot(`x${i}`,37+i*10,18,4,i<2?'orange':'blue')),...Array.from({length:10},(_,i)=>dot(`y${i}`,37+i*10,45,4,i<4?'orange':'blue')),...Array.from({length:10},(_,i)=>dot(`z${i}`,37+i*10,72,4,i<5?'orange':'blue')),pick('A',17,18),pick('B',17,45),pick('C',17,72)],hit:['A','B','C'],ok:['B'],wrong:{A:'2 marbles is not 2 out of every 5.',C:'5 of 10 is a half.'},after:'4 of 10 is 2 of every 5.',hint:'10 marbles make 5 groups of 2.'},
  {k:'type',say:'Find 5/6 of 24.',pic:share(24,6),answer:'20',wrong:{'4':'That is 1/6. Take 5 groups.','19':'24 − 5 is not 5/6.','5':'5 is the number of groups.'},then:labelled(24,6,5),after:'24 ÷ 6 = 4, 4 × 5 = 20.',hint:'One sixth of 24 is 4.'},
  {k:'choose',say:'Which is more, 3/4 of 16 or 2/3 of 15?',options:[{t:'3/4 of 16',ok:true},{t:'2/3 of 15',why:'Work each one out: 15 ÷ 3 × 2 and 16 ÷ 4 × 3.'},{t:'They are equal',why:'One is 12 and the other is 10.'}],pic:[...Array.from({length:16},(_,i)=>dot(`a${i}`,34+i%4*9,26+Math.floor(i/4)*9,3.5,'blue')),...Array.from({length:15},(_,i)=>dot(`b${i}`,92+i%5*9,30+Math.floor(i/5)*11,3.5,'purple')),text('l',48,72,'16',10),text('r',110,72,'15',10)],after:'12 is more than 10.',hint:'Divide first, then multiply.'},
  {k:'drag',say:'Drag the number that is 4/7 of 28.',pic:[text('q',80,22,'4/7 of 28 =',13),box('z',80,44,34,22,'pale','',{flat:true,line:true}),...[['a',36,'16'],['b',80,'4'],['c',124,'21']].map(([id,x,t])=>box(id as string,x as number,76,26,16,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['a']},wrong:'Make 7 groups from 28, then take 4.',then:labelled(28,7,4),after:'28 ÷ 7 = 4, 4 × 4 = 16.',hint:'How many in one seventh?'},
  {k:'type',story:'Mei has 36 stickers. She gives 1/4 of them to Ben.',say:'How many does Mei have left?',pic:share(36,4),answer:'27',wrong:{'9':'That is what Ben gets. What is left?','32':'1/4 means 36 ÷ 4, not 4 stickers.','35':'Do not take away 1 sticker.'},then:labelled(36,4,3),after:'Ben gets 9, so 3/4 is left: 27.',hint:'First find how many Ben gets.'},
  {k:'type',story:'A class has 30 pupils. 3/5 of them take the MRT to school.',say:'How many pupils take the MRT?',pic:share(30,5),answer:'18',wrong:{'6':'That is 1/5. Take 3 groups.','10':'30 ÷ 3 makes thirds, not fifths.','12':'That is the pupils who do not.'},then:labelled(30,5,3),after:'30 ÷ 5 = 6, and 6 × 3 = 18.',hint:'First find one fifth of 30.'},
 ],
 film:{scenes:[
  {say:'Mei made twelve curry puffs. A third of them are for her grandpa.',pic:share(12,1)},
  {say:'How many is a third of twelve?',pic:share(12,1),ask:{options:['Four','Three','Nine'],ok:0,no:{1:'Three is the number of groups. How many are in each?',2:'That is what is left after taking some away.'}}},
  {say:'Split them into three equal plates.',pic:share(12,1),then:share(12,3)},
  {say:'One plate is one third. That is four puffs.',pic:share(12,3),then:[...share(12,3,1),text('t',80,84,'1/3 of 12 = 4',11)]},
  {say:'For two thirds, take two plates. Eight puffs.',pic:share(12,3,1),then:[...share(12,3,2),text('t',80,84,'2/3 of 12 = 8',11)]},
  {say:'Now twenty four marbles. We want three quarters.',pic:share(24,1),then:share(24,4)},
  {say:'How many marbles are in three quarters?',pic:share(24,4),ask:{options:['Eighteen','Six','Twenty one'],ok:0,no:{1:'That is just one quarter.',2:'Twenty four take three is not three quarters.'}}},
  {say:'Three plates of six is eighteen.',pic:share(24,4),then:[...share(24,4,3),text('t',80,84,'3/4 of 24 = 18',11)]},
  {say:'Divide by the bottom. Then multiply by the top.',pic:share(24,4,3),then:[...share(24,4,3),...sum('m',80,81,['÷ 4','then','× 3'],9,30)]},
 ]},
};
export default lesson;
