import {box,brace,dot,line,numberLine,text,axis,bar} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,fmt,lines} from './shared-bignumbers';

/**
 * About how much? The idea: round first and work it out in your head; a right answer must land near that.
 * What children get wrong: chopping digits instead of rounding, and believing any answer a calculator shows.
 */
const near=(v:number):Picture=>{const at=axis(20,140,400,600);return [...numberLine('n',20,140,54,400,600,10,{every:10}),box('f',at(v),24,26,14,'yellow',String(v),{size:9}),line('p',at(v),31,at(v),50,'orange',{arrow:true,w:1.4}),dot('b',at(497),54,3.6,'red'),text('bt',at(497),80,'497',9,'red')];};
/** n lots of about 500, end to end, on a track that holds six. */
const lots=(n:number,t='500'):Picture=>[box('track',80,38,140,24,'pale','',{flat:true}),...bar('l',11,38,23*n,20,Array.from({length:n},()=>({v:1,t,fill:'sky' as const}))),brace('br',11,11+23*n,52,'',{fill:'blue'}),text('tot',80,71,`about ${fmt(500*n)}`,11,'blue')];
const scale=(marks:[string,number,boolean?][],est:number,max:number):Picture=>{const at=axis(14,146,0,max);return [line('n',14,46,146,46,'ink',{w:1.1}),text('z',14,59,'0',7),text('m',146,59,fmt(max),7),box('e',at(est),46,4,18,'orange',undefined,{flat:true}),text('et',at(est),68,`about ${fmt(est)}`,8,'orange'),...marks.flatMap(([t,v,ok],i)=>[dot(`a${i}`,at(v),46,4,ok?'green':'red'),text(`at${i}`,at(v),i%2?16:30,t,8,ok?'green':'red')])];};
const sums=(list:string[],size=12):Picture=>[box('card',80,45,136,58,'pale','',{flat:true}),...lines('s',list,{size})];
const lesson:FlowLesson={
 can:'estimate an answer and spot one that cannot be right',
 beats:[
  {k:'slide',say:'497 is nearly which hundred? Slide the flag there.',min:400,max:600,step:100,start:400,goal:500,pic:near,off:v=>`Is 497 really close to ${v}?`,after:'497 is only 3 away from 500. So call it 500.',hint:'Which flag is closest to the red dot?'},
  {k:'slide',say:'Now build 6 lots of about 500.',min:1,max:6,start:1,goal:6,pic:v=>lots(v),off:v=>`That is ${v} lots. We need 6.`,after:'So 497 × 6 is about 3,000. You did that in your head.',hint:'Slide until there are 6 blocks.'},
  {k:'choose',say:'A calculator works out 497 × 6. Which can be right?',pic:scale([],3000,6000),options:[{t:'2,982',ok:true},{t:'29,820',why:'That is about ten times our estimate of 3,000.'},{t:'982',why:'2 lots of 500 already make 1,000. We have 6 lots.'}],then:scale([['2,982',2982,true]],3000,6000),after:'2,982 sits right beside 3,000.',hint:'It should be close to 3,000.'},
  {k:'choose',story:'Siti estimates 497 × 6. She changes 497 to 400 and says, “About 2,400.”',say:'What did she do wrong?',pic:near(400),options:[{t:'She chopped off digits instead of rounding',ok:true},{t:'She should not round when multiplying',why:'Rounding is very useful here. Look at which hundred she chose.'},{t:'Nothing, 400 is close',why:'Look at the line. Is 497 nearer to 400 or to 500?'}],then:near(500),after:'497 is nearly 500, so the estimate is 3,000.',hint:'Where is 497 on the line?'},
  {k:'type',say:'Estimate 4 × 198. Make 198 easy first.',pic:sums(['4 × 198','4 × ?']),answer:'800',wrong:{'400':'198 is close to 200, not 100.','792':'That is exact. Estimate with 200.','204':'This is times, not add.'},then:sums(['4 × 198','4 × 200 = 800']),after:'198 is nearly 200, and 4 × 200 = 800.',hint:'198 is nearly which hundred?'},
  {k:'drag',say:'312 + 489: drag the answer that makes sense into the box.',pic:[box('z',80,62,56,32,'pale','',{flat:true,line:true}),...cards('c',['1,801','801','301'],20,{w:48,h:18,size:11})],move:['c0','c1','c2'],into:{z:['c1']},wrong:'Round both first: 300 + 500. Which card is near that?',then:sums(['300 + 500 = 800','312 + 489 = 801']),after:'About 800, so 801 makes sense.',hint:'312 is about 300. 489 is about 500.'},
  {k:'tap',say:'Tap the answer for 39 × 21 that makes sense.',pic:cards('c',['189','819','8,190'],45,{w:48,h:22,size:13}),hit:['c0','c1','c2'],ok:['c1'],wrong:{c0:'40 × 20 is 800. 189 is far too small.',c2:'That is ten times too big. 40 × 20 is 800.'},then:sums(['40 × 20 = 800','39 × 21 = 819']),after:'40 × 20 = 800, and 819 is close to it.',hint:'Think 40 × 20.'},
  {k:'type',say:'Estimate 3,102 − 1,995 using thousands.',pic:sums(['3,102 − 1,995']),answer:'1000',wrong:{'2000':'1,995 is nearly 2,000, not 1,000.','5000':'This one is take away.','1107':'That is the exact answer. Round first.'},then:sums(['3,000 − 2,000 = 1,000']),after:'About 1,000. The exact answer, 1,107, is close.',hint:'Round each number to the nearest thousand.'},
  {k:'many',say:'Tap every one with an answer of about 6,000.',cards:['2,980 + 3,010','598 × 10','1,990 × 3','9,020 − 1,000','60 × 10'],ok:[0,1,2],wrong:{3:'9,000 take away 1,000 is about 8,000.',4:'60 × 10 is only 600.'},after:'Round, work it out in your head, then compare.',hint:'Turn each number into an easy one.'},
  {k:'choose',story:'Ben has $15. He wants 5 kites that cost $3.90 each.',say:'Is $15 enough?',pic:[text('a',80,36,'5 kites at $3.90',13),text('b',80,66,'Ben has $15',11,'blue')],options:[{t:'No, it is about $20',ok:true},{t:'Yes, 5 × 3 is 15',why:'$3.90 is nearly $4, not $3.'},{t:'Yes, it is about $9',why:'That adds 5 and 4. There are 5 lots of about $4.'}],then:sums(['5 × $4 = $20','$20 is more than $15']),after:'5 lots of about $4 is $20. An estimate answers it quickly.',hint:'$3.90 is nearly how many dollars?'},
  {k:'type',say:'About how much is 7 × 2,012?',pic:sums(['7 × 2,012']),answer:'14000',wrong:{'1400':'7 × 2,000 has three zeros after 14.','14084':'That is exact. Just estimate.','2019':'This is times, not add.'},then:sums(['7 × 2,000 = 14,000']),after:'2,012 is about 2,000, so the answer is about 14,000.',hint:'Change 2,012 to 2,000.'},
 ],
 film:{scenes:[
  {say:'Aisha presses the keys for four hundred and ninety seven times six. It shows this.',pic:[text('n',80,56,'29,820',32)]},
  {say:'Can that be right? First, make the number easy.',pic:near(400),then:near(500)},
  {say:'Four hundred and ninety seven is nearly five hundred. Count six of them.',pic:lots(1),then:lots(6)},
  {say:'So the answer must be near three thousand. Is twenty nine thousand near it?',pic:scale([],3000,30000),ask:{options:['No, far too big','Yes, close enough'],ok:0,no:{1:'Look for three thousand and twenty nine thousand on a line. Would they sit side by side?'}}},
  {say:'Far too big! She must have keyed in an extra zero.',pic:scale([],3000,30000),then:scale([['29,820',29820]],3000,30000)},
  {say:'She tries again and gets two thousand nine hundred and eighty two. Much better.',pic:scale([['29,820',29820]],3000,30000),then:scale([['2,982',2982,true]],3000,6000)},
  {say:'Now you. Which number is close to nine hundred and ninety eight plus three thousand?',pic:sums(['998 + 3,000']),ask:{options:['Four thousand','Thirteen thousand'],ok:0,no:{1:'Nine hundred and ninety eight is about one thousand, not ten thousand.'}}},
  {say:'About four thousand, because one thousand and three thousand make four thousand.',pic:sums(['998 + 3,000']),then:sums(['998 + 3,000','1,000 + 3,000 = 4,000'])},
  {say:'Remember: round, guess the size, then check your answer.',pic:near(400),then:near(500)},
 ]},
};
export default lesson;
