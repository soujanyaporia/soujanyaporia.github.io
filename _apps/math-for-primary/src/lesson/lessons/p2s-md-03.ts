import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {deal,pile,say} from './shared-numbers';

/**
 * Meet the ÷ sign. The idea: 12 ÷ 3 starts with the total, 12, then says what it is split by.
 * What children miss: writing it backwards, 10 ÷ 40 instead of 40 ÷ 10.
 */
/** The sum in three parts, each with what it means. */
const sign=(total:string,by:string,ans:string,a='all',b='split by',c='answer'):Picture=>[box('t',28,40,34,30,'sky',total,{size:18}),text('op',56,47,'÷',20),box('b',80,40,30,30,'lime',by,{size:18}),text('eq',106,47,'=',18),box('q',132,40,30,30,'yellow',ans,{size:18}),text('la',28,70,a,8,'blue'),text('lb',80,70,b,8,'green'),text('lc',132,70,c,8,'orange')];
const divide:Picture=[box('o',80,45,62,62,'sky','÷',{size:52})];
const sum3:Picture=sign('12','4','3','','','').filter(s=>!['la','lb','lc'].includes(s.id)).map(s=>({...s,y:s.y-19}));
const share=(n:number,k:number,done:number,label=''):Picture=>[...deal(n,k,done,'share',n/k,{w:Math.min(156,k*50),r:n>20?2.8:n>14?3.4:4.4,y:47}),...(label?say(label,72,12):[])];
const lesson:FlowLesson={
 can:'read and write a ÷ sum, with the total first',
 beats:[
  {k:'slide',say:'Share 15 counters between 3 children.',min:0,max:15,start:0,goal:15,pic:v=>share(15,3,v),off:v=>v%3?'Give every child the same number.':'Keep going until the pile is gone.',then:share(15,3,15,'15 ÷ 3 = 5'),after:'We write 15 ÷ 3 = 5. 15 is all, 3 is split by.',hint:'Slide all the way.'},
  {k:'drag',say:'12 ÷ 4 = 3. Drag each word under its number.',pic:[...sum3,box('wa',34,82,40,13,'sky','all',{size:8}),box('wb',80,82,40,13,'lime','split by',{size:8}),box('wc',126,82,40,13,'yellow','answer',{size:8}),...[28,80,132].map((x,i)=>box('z'+i,x,54,44,17,'pale','',{flat:true,line:true}))],move:['wa','wb','wc'],into:{z0:['wa'],z1:['wb'],z2:['wc']},wrong:'12 counters were split by 4. Which number is all of them?',then:sign('12','4','3'),after:'The total comes first. The answer comes after =.',hint:'12 is everything.'},
  {k:'choose',story:'40 pupils sit 10 at each table. Mei writes 10 ÷ 40.',say:'What should she write?',options:[{t:'40 ÷ 10',ok:true},{t:'10 ÷ 40',why:'That shares only 10. We have 40 pupils.'},{t:'40 − 10',why:'That takes one table away. We want all the tables.'}],pic:say('40 pupils, 10 at a table',50,11),then:sign('40','10','4','pupils','at a table','tables'),after:'Total first: 40 ÷ 10 = 4 tables.',hint:'What is being split?'},
  {k:'choose',say:'Which story is 20 ÷ 5?',pic:say('20 ÷ 5',52,26),options:[{t:'Share 20 among 5',ok:true},{t:'Share 5 among 20',why:'The first number is the total. That is 20.'},{t:'20 take away 5',why:'That is a take away, not dividing.'}],then:share(20,5,20,'20 ÷ 5 = 4'),after:'20 shared among 5 is 4 each.',hint:'Which number is the total?'},
  {k:'type',say:'16 counters in groups of 2. What is 16 ÷ 2?',pic:pile(16,8,80,45,6),answer:'8',wrong:{'14':'That takes 2 away once. Make all the groups.','32':'Splitting makes smaller.'},then:share(16,2,16,'16 ÷ 2 = 8'),after:'16 split into 2 parts gives 8 each.',hint:'Half of 16.'},
  {k:'type',say:'What is 30 ÷ 10?',pic:pile(30,10,80,45,4.6),answer:'3',wrong:{'20':'That is 30 take 10.','300':'Dividing gives a smaller number.'},then:[...deal(30,3,30,'group',10,{w:156,r:2.6,y:47}),...say('30 ÷ 10 = 3',72,12)],after:'3 groups of 10 make 30.',hint:'Count in tens.'},
  {k:'type',say:'24 pencils are shared by 4 pupils. 24 ÷ 4 = ?',pic:pile(24,8,80,45,5,'blue'),answer:'6',wrong:{'20':'That takes 4 away once.','28':'Sharing does not add.','4':'That is the number of pupils.'},then:share(24,4,24,'24 ÷ 4 = 6'),after:'6 pencils each.',hint:'4 times what makes 24?'},
  {k:'tap',say:'Tap the number that must be shared.',pic:sign('18','3','6','','',''),hit:['t','b','q'],ok:['t'],wrong:{b:'3 is how many we split by.',q:'6 is the answer we get.'},then:sign('18','3','6'),after:'18 is the total, so it comes first.',hint:'Which one is all of them?'},
  {k:'many',say:'Tap every story that is 12 ÷ 3.',cards:['12 eggs, 3 in a box','3 cakes for 12 people','12 sweets, 3 children','12 dogs and 3 cats'],ok:[0,2],wrong:{1:'That splits 3, so it is 3 ÷ 12.',3:'Nothing is being split here.'},after:'Both sharing and grouping 12 by 3 use 12 ÷ 3.',hint:'12 must be the thing split.'},
  {k:'type',story:'Aisha has 25 stickers. She puts 5 on each page.',say:'How many pages does she fill?',pic:pile(25,9,80,45,4.6,'pink'),answer:'5',wrong:{'20':'That is 25 take 5.','30':'Do not add.'},then:[...deal(25,5,25,'group',5,{w:156,r:3,y:47}),...say('25 ÷ 5 = 5',72,12)],after:'25 ÷ 5 = 5 pages.',hint:'Count in 5s to 25.'},
 ],
 film:{scenes:[
  {say:'A new sign appears on the menu: a line with two dots.',pic:divide},
  {say:'It means split up into equal parts.',pic:divide,then:share(12,3,0)},
  {say:'Twelve satay, three friends. One each, round and round.',pic:share(12,3,0),then:share(12,3,12)},
  {say:'So how do we write it?',pic:share(12,3,12),ask:{options:['Twelve divided by three','Three divided by twelve'],ok:0,no:{1:'That would split only three satay among twelve friends.'}}},
  {say:'Twelve divided by three equals four. The total goes first.',pic:share(12,3,12),then:sign('12','3','4')},
  {say:'The first number is all of them, the second splits it, then comes the answer.',pic:sign('12','3','4'),then:sign('12','3','4','satay','friends','each')},
  {say:'Twenty biscuits, five boxes. What do you write first?',pic:say('20 biscuits, 5 boxes',50,11),ask:{options:['Twenty','Five'],ok:0,no:{1:'Five is how many boxes. The total is twenty.'}}},
  {say:'Twenty divided by five is four. Each box gets four biscuits.',pic:share(20,5,0),then:share(20,5,20,'20 ÷ 5 = 4')},
  {say:'Remember: the total comes first.',pic:sign('20','5','4','all','split by','answer'),then:sign('15','3','5')},
 ]},
};
export default lesson;
