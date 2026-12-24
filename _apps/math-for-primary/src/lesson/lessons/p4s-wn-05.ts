import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,fmt,seq,two} from './shared-bignumbers';

/**
 * Patterns to 100 000. The idea: compare neighbours, see which digit changes, and by how much.
 * What children get wrong: adding in the wrong column (100 instead of 1,000), and testing only one gap.
 */
const next=(v:number):Picture=>[...seq([24600,24800,25000,v],[],{y:40}),text('q',80,66,'the next number',9,'grey')];
const hops=(t:number[],g:string,hot:number[]=[]):Picture=>seq(t,t.slice(1).map(()=>g),{hot});
const lesson:FlowLesson={
 can:'find the rule of a number pattern and carry it on',
 beats:[
  {k:'slide',say:'Slide to find the number that comes next.',min:25000,max:25400,step:100,start:25000,goal:25200,pic:next,off:v=>v<25200?`From 25,000 to ${fmt(v)} is not the same jump.`:`That jump is too big. Look at the other jumps.`,then:hops([24600,24800,25000,25200],'+200',[3]),after:'Every jump is the same: add 200.',hint:'How big is the jump from 24,600 to 24,800?'},
  {k:'tap',say:'Which column changes? Tap it on the top row.',pic:two(61926,62926),hit:['a4','a3','a2','a1','a0'],ok:['a3'],wrong:'That column is the same in both numbers. Find the one that changed.',then:two(61926,62926,[3]),after:'Only the thousands changed, from 1 to 2. The jump is 1,000.',hint:'Compare the digits column by column.'},
  {k:'choose',say:'What is the rule here?',pic:seq([54883,54983,55083]),options:[{t:'add 100',ok:true},{t:'add 1,000',why:'54,883 and 1,000 more would be 55,883. Is that the next number?'},{t:'add 10',why:'10 more than 54,883 is 54,893.'}],then:hops([54883,54983,55083],'+100'),after:'900 and 100 more make 1,000, so the thousands change too.',hint:'Take the first number from the second.'},
  {k:'type',say:'What comes next?',pic:seq([54983,55083,55183,'?']),answer:'55283',wrong:{'56183':'That adds 1,000. The rule adds 100.','55193':'That adds 10.','55284':'Only one place changes. Check the ones.'},then:hops([54983,55083,55183,55283],'+100',[3]),after:'55,183 and 100 more is 55,283.',hint:'The rule is add 100.'},
  {k:'choose',story:'Hui Ling continues 17,600, 18,600, 19,600 with 19,700.',say:'What did she do wrong?',pic:seq([17600,18600,19600,19700]),options:[{t:'She added 100, but the rule adds 1,000',ok:true},{t:'The numbers should get smaller',why:'17,600 to 18,600 gets bigger.'},{t:'Nothing is wrong',why:'Check each jump. Is the last one the same as the others?'}],then:seq([17600,18600,19600,19700],['+1,000','+1,000','+100'],{hot:[3]}),after:'The last jump must match the others.',hint:'Work out every jump.'},
  {k:'type',say:'So what should come after 19,600?',pic:seq([17600,18600,19600,'?']),answer:'20600',wrong:{'19700':'That adds 100. Add 1,000.','29600':'That adds 10,000.','10600':'19 thousands and 1 more thousand is 20 thousands.'},then:hops([17600,18600,19600,20600],'+1,000',[3]),after:'19 thousands and 1 more make 20 thousands.',hint:'Add 1 thousand.'},
  {k:'choose',say:'This pattern goes down. What is the rule?',pic:seq([83050,82050,81050]),options:[{t:'take away 1,000',ok:true},{t:'add 1,000',why:'The numbers are getting smaller.'},{t:'take away 100',why:'100 less than 83,050 is 82,950.'}],then:hops([83050,82050,81050],'−1,000'),after:'The thousands go down by 1 each time.',hint:'Which digit is changing?'},
  {k:'type',say:'What comes after 81,050?',pic:seq([83050,82050,81050,'?']),answer:'80050',wrong:{'81000':'That takes away 50. Take away 1,000.','80950':'That takes away 100.','82050':'This pattern goes down.'},then:hops([83050,82050,81050,80050],'−1,000',[3]),after:'80,050. The 0 in the hundreds stays.',hint:'One thousand less.'},
  {k:'drag',say:'Drag the missing number into the gap.',pic:[...seq([13868,'?',13888]),...cards('c',['13,878','13,968','14,878'],16,{w:44})],move:['c0','c1','c2'],into:{s1:['c0']},wrong:'13,868 to 13,888 is 20 in two equal jumps. How big is one?',then:hops([13868,13878,13888],'+10',[1]),after:'Two equal jumps of 10.',hint:'The gap from first to last is shared by two jumps.'},
  {k:'choose',say:'2,000, 4,000, 8,000. What comes next?',pic:seq([2000,4000,8000,'?']),options:[{t:'16,000',ok:true},{t:'10,000',why:'That adds 2,000. Was the second jump 2,000 too?'},{t:'12,000',why:'The jumps were 2,000 then 4,000. They are growing, so will 4,000 be enough?'}],then:seq([2000,4000,8000,16000],['×2','×2','×2'],{hot:[3]}),after:'Check two jumps. Here each number is doubled.',hint:'One jump is not enough. Check both.'},
  {k:'type',story:'Siti has $1,250 saved. She adds $250 every month.',say:'How much after 3 months?',pic:seq(['$1,250','?','?','?']),answer:'2000',unit:'$',wrong:{'1750':'That is only 2 months.','1500':'That is only 1 month.','750':'That is what she adds. Start from $1,250.'},then:seq(['$1,250','$1,500','$1,750','$2,000'],['+250','+250','+250'],{hot:[3]}),after:'Three jumps of $250 takes her to $2,000.',hint:'Add 250 three times.'},
 ],
 film:{scenes:[
  {say:'Ben’s game score keeps changing. Look at these three scores.',pic:seq([36450,37450,38450])},
  {say:'Compare the first two. Which column changed?',pic:two(36450,37450),ask:{options:['Thousands','Hundreds','Tens'],ok:0,no:{1:'Both have four hundreds.',2:'Both have five tens.'}}},
  {say:'The thousands went up by one. So the jump is one thousand.',pic:two(36450,37450),then:two(36450,37450,[3])},
  {say:'Check the next jump too. It is also one thousand.',pic:seq([36450,37450,38450],['+1,000']),then:hops([36450,37450,38450],'+1,000')},
  {say:'So what comes after thirty eight thousand four hundred and fifty?',pic:hops([36450,37450,38450],'+1,000'),ask:{options:['Thirty nine thousand four hundred and fifty','Thirty eight thousand five hundred and fifty'],ok:0,no:{1:'That only adds one hundred. What was the jump?'}}},
  {say:'Thirty nine thousand four hundred and fifty.',pic:seq([36450,37450,38450,'?']),then:hops([36450,37450,38450,39450],'+1,000',[3])},
  {say:'Careful. One, two, four. The jumps are not the same. Here each number doubles.',pic:seq([1,2,4,'?']),then:seq([1,2,4,8],['×2','×2','×2'],{hot:[3]})},
  {say:'Remember: check every jump before you carry on.',pic:seq([24600,24800,25000]),then:hops([24600,24800,25000],'+200')},
 ]},
};
export default lesson;
