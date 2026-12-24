import {box,brace,centre,money,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {units} from './shared-ratio';

/**
 * Share in a ratio. The idea: every unit is the same size, so find one unit (from the total OR the difference), then multiply.
 * What children get wrong: they divide by one number of the ratio, or treat a difference as if it were the total.
 */
/** Mei's and Ravi's units, with their value `v` inside once known. */
const two=(a:number,b:number,v='',u=16,extra:Picture=[]):Picture=>centre([pic('m','girl',18,28,18),pic('r','boy',18,60,18),...units('a',34,28,a,u,'orange',v,15),...units('b',34,60,b,u,'teal',v,15),...extra]);
const all=(t:string):Picture=>[{id:'al',k:'text',x:70,y:83,t,size:9,fill:'ink',bold:true}];
const total=(t:string):Picture=>[{id:'tl',k:'text',x:138,y:47,t,size:10,fill:'ink',bold:true}];
/** $n shared out as $1 coins, dealt 3 to Mei and 2 to Ravi each round. */
const deal=(rounds:number):Picture=>centre([pic('m','girl',18,28,18),pic('r','boy',18,62,18),...Array.from({length:rounds*3},(_,i)=>money(`c${i}`,38+(i%9)*13.5,21+Math.floor(i/9)*15,'$1')),...Array.from({length:rounds*2},(_,i)=>money(`d${i}`,38+(i%9)*13.5,62+Math.floor(i/9)*15,'$1'))].map(s=>s.k==='dot'?{...s,r:6}:s));
const lesson:FlowLesson={
 can:'share an amount in a ratio, even when you only know the difference',
 beats:[
  {k:'slide',say:'Each round, Mei takes $3 and Ravi $2. Share $20.',min:1,max:4,start:1,goal:4,pic:deal,off:v=>`$${5*v} shared so far. We need all $20.`,after:'4 rounds. Mei has $12 and Ravi has $8.',hint:'One round uses $5.'},
  {k:'slide',say:'Share $45 in 3 : 2. Slide what one unit is worth.',min:1,max:12,start:3,goal:9,pic:v=>two(3,2,`$${v}`,22,[text('s',80,84,`3 units + 2 units = $${5*v}`,8)]),off:v=>`Total $${5*v}. ${v<9?'Too little.':'Too much.'}`,after:'One unit is $9, because 45 ÷ 5 = 9.',hint:'All 5 units together must make $45.'},
  {k:'choose',story:'Ben shares $40 between two friends in the ratio 3 : 5. He starts with 40 ÷ 3.',say:'What should he do first?',pic:two(3,5,'',18,total('$40')),options:[{t:'40 ÷ 8',ok:true},{t:'40 ÷ 5',why:'5 is only one friend’s share. The $40 fills all the units.'},{t:'40 ÷ 3 is right',why:'Count the boxes that the $40 must fill. Is it only 3?'}],then:two(3,5,'$5',18,[...total('$40'),...all('3 + 5 = 8 units')]),after:'8 units make $40, so one unit is $5.',hint:'How many equal boxes are there altogether?'},
  {k:'type',story:'Mei and Ravi share 56 stickers in the ratio 5 : 2.',say:'How many does Mei get?',pic:two(5,2,'?',17,total('56')),answer:'40',wrong:{'8':'That is one unit. Mei has 5 units.','16':'That is Ravi’s share. Mei has 5 units.','28':'Half each would be 1 : 1. Count 7 units.'},then:two(5,2,'8',17,total('56')),after:'56 ÷ 7 = 8, and 5 × 8 = 40.',hint:'First find one unit: 7 units make 56.'},
  {k:'watch',say:'Sometimes we only know how much more someone has.',pic:two(5,3,'',20),then:two(5,3,'',20,[box('x0',34+20*3.5,60,20,15,'none',undefined,{flat:true,line:true}),box('x1',34+20*4.5,60,20,15,'none',undefined,{flat:true,line:true}),brace('br',94,134,17,'$12 more',{over:true,size:8})]),after:'Mei’s extra units are the difference. Here 2 units are $12.'},
  {k:'tap',say:'Mei has $12 more. Tap the units worth that $12.',pic:two(5,3,'',20),hit:['a0','a3','a4','b0'],ok:['a3','a4'],wrong:'The $12 is only what Mei has beyond Ravi. Which boxes stick out?',then:two(5,3,'$6',20),after:'2 units are $12, so one unit is $6.',hint:'Line the bars up. Which part has no partner?'},
  {k:'type',say:'So how much does Ravi have, in dollars?',pic:two(5,3,'',20,[brace('br',94,134,17,'$12',{over:true,size:8})]),answer:'18',unit:'$',wrong:{'6':'$6 is one unit. Ravi has 3 units.','30':'That is Mei. Ravi has 3 units.','4':'$12 is 2 units, not 3.','36':'$12 is not one unit. It is 2 units.'},then:two(5,3,'$6',20),after:'3 units × $6 = $18.',hint:'2 units are $12. What is 1 unit?'},
  {k:'choose',story:'At a stall, chicken rice and noodle orders are in the ratio 7 : 4. There were 24 more chicken rice orders.',say:'How many orders is one unit?',pic:[text('t',29,31,'rice',8,'ink',{at:'end'}),text('n',29,63,'noodles',7,'ink',{at:'end'}),...units('a',34,28,7,16,'orange','',15),...units('b',34,60,4,16,'teal','',15),brace('br',98,146,18,'24 more',{over:true,size:8})],options:[{t:'8',ok:true},{t:'24 ÷ 11',why:'11 units is the total. The 24 is the extra, not the total.'},{t:'6',why:'That is 24 ÷ 4. Count how many boxes stick out.'}],after:'7 − 4 = 3 units make 24, so one unit is 8.',hint:'How many units longer is the top bar?'},
  {k:'type',story:'Aisha and Jun share $72 in the ratio 1 : 3.',say:'How much more does Jun get, in dollars?',answer:'36',unit:'$',pic:[text('t',40,31,'Aisha',8,'ink',{at:'end'}),text('n',40,63,'Jun',8,'ink',{at:'end'}),...units('a',46,28,1,24,'orange','',15),...units('b',46,60,3,24,'teal','',15),text('tl',140,48,'$72',11)],wrong:{'54':'That is all of Jun’s money. How much more than Aisha is it?','18':'That is one unit. Jun has 2 units more than Aisha.','24':'$72 is shared into 4 units, not 3.'},after:'One unit is $18. Jun has 2 more units, so $36 more.',hint:'Find one unit first.'},
 ],
 film:{scenes:[
  {say:'Mei and Ravi washed cars. They earned forty dollars together.',pic:[pic('m','girl',34,48,32),pic('c','car',80,56,34),pic('r','boy',126,48,32),text('e',80,22,'$40',16)]},
  {say:'Mei washed more, so they share it in the ratio three to two.',pic:two(3,2,'',22,total('$40'))},
  {say:'Every box is the same size. How much goes in one box?',pic:two(3,2,'?',22,total('$40')),ask:{options:['Eight dollars','Twenty dollars','About thirteen dollars'],ok:0,no:{1:'That would be for two boxes. Count all the boxes.',2:'That shares into three boxes. Ravi has boxes too.'}}},
  {say:'Five boxes share forty dollars, so each box holds eight.',pic:two(3,2,'?',22,total('$40')),then:two(3,2,'$8',22,[...total('$40'),...all('3 + 2 = 5 boxes')])},
  {say:'Mei takes three boxes, twenty four dollars. Ravi takes two, sixteen.',pic:two(3,2,'$8',22),then:two(3,2,'$8',22,[text('sm',128,31,'$24',11,'orange'),text('sr',128,63,'$16',11,'teal')])},
  {say:'Next week they only remember that Mei got ten dollars more.',pic:two(3,2,'',22),then:two(3,2,'',22,[brace('br',78,100,17,'$10 more',{over:true,size:8})])},
  {say:'How much is one box now?',pic:two(3,2,'',22,[brace('br',78,100,17,'$10 more',{over:true,size:8})]),ask:{options:['Ten dollars','Two dollars'],ok:0,no:{1:'Two dollars is ten shared by five. But is ten the whole lot?'}}},
  {say:'Ten dollars! The extra is just one box, not all five.',pic:two(3,2,'',22,[brace('br',78,100,17,'$10 more',{over:true,size:8})]),then:two(3,2,'$10',22,[brace('br',78,100,17,'$10 more',{over:true,size:8})])},
  {say:'So match what you know to the right boxes, find one, then multiply.',pic:two(3,2,'',22),then:two(3,2,'1u',22)},
 ]},
};
export default lesson;
