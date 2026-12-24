import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {deal,pile,say} from './shared-numbers';

/**
 * Two ways to divide. The idea: sharing tells how many each; grouping tells how many groups. Both are written with ÷.
 * What children miss: reading every answer as the number of groups, or taking away once (12 − 3).
 */
const share=(done:number,label=''):Picture=>[...deal(12,3,done,'share',4,{w:150,r:4.6,y:47}),...(label?say(label,72,9):[])];
/** 12 counters in groups of `size`, g groups made so far. */
const group=(g:number,size:number,label='',total=12):Picture=>[...deal(total,total/size,g*size,'group',size,{w:Math.min(154,total/size*40),r:4.4,y:47}),...(label?say(label,72,9):[])];
const heap=(n:number,cols:number,r:number):Picture=>pile(n,cols,80,45,r);
/** The pile and only the first box, so the number of boxes is not given away. */
const one=(done:number):Picture=>deal(12,4,done,'group',3,{w:154,r:4.4,y:47}).filter(s=>!/^plate[123]$/.test(s.id));
const lesson:FlowLesson={
 can:'share things equally or make equal groups, and write it with ÷',
 beats:[
  {k:'slide',say:'Share 12 biscuits between 3 plates, one at a time.',min:0,max:12,start:0,goal:12,pic:v=>share(v),off:v=>v%3?'Give every plate the same number.':'Keep sharing until none are left.',then:share(12,'12 ÷ 3 = 4'),after:'Each plate gets 4. We write 12 ÷ 3 = 4.',hint:'Slide all the way.'},
  {k:'slide',say:'Now put 12 biscuits into bags of 3.',min:0,max:4,start:0,goal:4,pic:v=>group(v,3),off:v=>`${v} bag${v===1?'':'s'} of 3 so far. Use them all.`,then:group(4,3,'12 ÷ 3 = 4'),after:'This time we find how many groups: 4 bags.',hint:'Each slide fills one bag.'},
  {k:'choose',story:'12 sweets are shared by 4 friends. Each gets 3.',say:'What does the 3 mean?',pic:deal(12,4,0,'share',3,{w:156,r:4,y:47}),options:[{t:'3 sweets each',ok:true},{t:'3 groups',why:'There are 4 friends. The 3 counts sweets.'},{t:'3 sweets in all',why:'There were 12 sweets altogether.'}],after:'In sharing, the answer is how many each.',hint:'What did each friend get?'},
  {k:'choose',story:'15 eggs go into trays of 5.',say:'What does 15 ÷ 5 = 3 tell us?',pic:say('15 ÷ 5 = 3',50,20),options:[{t:'We need 3 trays',ok:true},{t:'3 eggs on each tray',why:'Each tray holds 5 eggs already.'},{t:'3 eggs are left',why:'All 15 fit into the trays.'}],then:group(3,5,'15 ÷ 5 = 3',15),after:'In grouping, the answer is how many groups.',hint:'What were we counting?'},
  {k:'type',say:'Share 10 grapes into 2 bowls. How many each?',pic:deal(10,2,0,'share',5,{w:100,r:5,y:47}),answer:'5',wrong:{'8':'That takes away 2. Share all 10.','2':'That is the number of bowls.','12':'Sharing makes parts smaller than 10.'},then:[...deal(10,2,10,'share',5,{w:100,r:5,y:47}),...say('10 ÷ 2 = 5',73)],after:'5 grapes each.',hint:'Deal one to each bowl in turn.'},
  {k:'type',say:'16 cards in groups of 4. How many groups?',pic:heap(16,8,5),answer:'4',wrong:{'12':'That takes away 4 once. Make all the groups.','16':'That is all the cards, not the groups.'},then:[...deal(16,4,16,'group',4,{w:150,r:3.6,y:47}),...say('16 ÷ 4 = 4',73)],after:'4 groups of 4.',hint:'Count 4, 8, 12, 16.'},
  {k:'choose',say:'Which is a grouping story for 8 ÷ 2?',options:[{t:'8 socks, 2 in a pair',ok:true},{t:'8 sweets for 2 children',why:'That is sharing: we want how many each.'},{t:'8 take away 2',why:'Take away is not dividing.'}],pic:say('8 ÷ 2',50,24),after:'Groups of 2, so we count the groups: 4 pairs.',hint:'Which one gives the size of a group?'},
  {k:'drag',say:'Drag each story to its kind.',pic:[box('a',41,18,70,18,'sky','6 buns, 3 kids',{size:8}),box('b',119,18,70,18,'lime','bags of 2',{size:9}),box('z0',41,60,66,38,'pale','',{flat:true,line:true}),box('z1',119,60,66,38,'pale','',{flat:true,line:true}),text('s',41,86,'sharing',9),text('g',119,86,'grouping',9)],move:['a','b'],into:{z0:['a'],z1:['b']},wrong:'Sharing gives the number of people. Grouping gives the size.',after:'3 kids: sharing. Bags of 2: grouping.',hint:'Who gets a share?'},
  {k:'type',say:'Check 12 ÷ 3 = 4. What is 4 × 3?',pic:group(4,3),answer:'12',wrong:{'7':'4 × 3 is 4 groups of 3. Count them.','1':'Use times, not take away.'},then:group(4,3,'4 × 3 = 12'),after:'4 groups of 3 make 12, so the answer checks.',hint:'Count the biscuits in all the bags.'},
  {k:'many',say:'Tap every card that makes 3.',cards:['6 ÷ 2','12 ÷ 4','9 ÷ 3','12 − 9','8 ÷ 2'],ok:[0,1,2,3],wrong:{4:'8 shared into 2 gives 4.'},after:'Division facts and a take away can give 3.',hint:'Picture the counters.'},
  {k:'type',story:'Aunty packs 20 pineapple tarts into boxes of 5.',say:'How many boxes does she fill?',pic:heap(20,10,4.4),answer:'4',wrong:{'15':'That takes away one box of 5.','5':'5 is how many go into each box.','25':'Do not add. Make groups.'},then:[...deal(20,4,20,'group',5,{w:156,r:3.4,y:47}),...say('20 ÷ 5 = 4',73)],after:'4 boxes of 5 make 20.',hint:'Count in 5s to 20.'},
 ],
 film:{scenes:[
  {say:'Mei has twelve satay sticks for three friends.',pic:share(0)},
  {say:'She gives one to each friend, round and round.',pic:share(0),then:share(3)},
  {say:'Again, and again, until there are none.',pic:share(3),then:share(12)},
  {say:'So how many does each friend get?',pic:share(12),ask:{options:['Four','Three','Twelve'],ok:0,no:{1:'Three is the number of friends.',2:'Twelve is all of them together.'}}},
  {say:'Four each. Twelve divided by three equals four.',pic:share(12),then:share(12,'12 ÷ 3 = 4')},
  {say:'Now twelve eggs go into boxes of three. Watch one box fill.',pic:one(0),then:one(3)},
  {say:'How many boxes will we need?',pic:one(3),ask:{options:['Four boxes','Three boxes'],ok:0,no:{1:'Three is how many go in each box.'}}},
  {say:'Four boxes! The answer counts the groups this time.',pic:one(3),then:group(4,3,'12 ÷ 3 = 4')},
  {say:'Same sum, two stories. Sharing or grouping: check what you are counting.',pic:share(12,'how many each'),then:group(4,3,'how many groups')},
 ]},
};
export default lesson;
