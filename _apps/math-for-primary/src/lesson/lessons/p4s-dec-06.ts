import {box,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square} from './shared-decimals';

/**
 * Multiply and divide decimals by a whole number. The idea: count in hundredths (little squares), work with whole numbers, then turn back.
 * What children get wrong: losing the point (0.8 × 3 = 24), and dropping the 0 in answers like 2.03.
 */
const INKS:Paint[]=['blue','orange','green','purple'];
const lots=(v:number):Picture=>[...square('s',16,7,76,24*v,100,i=>INKS[Math.floor(i/24)]),text('a',127,36,`${v} × 0.24`,13),text('b',127,58,`${24*v} hundredths`,9,'blue')];
/** 92 little squares, with `v` of each handed to each of 4 friends. */
const deal=(v:number):Picture=>[...square('s',16,7,76,92,100,i=>i<4*v?INKS[Math.floor(i/v)]:'grey'),...INKS.map((c,k)=>box('f'+k,127,18+k*18,44,14,c,String(v),{size:9,flat:true})),...(92-4*v>0?[text('left',127,88,`${92-4*v} left`,8)]:[])];
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const tag=(id:string,x:number,t:string):Picture[number]=>box(id,x,50,40,26,'white',t,{size:13,line:true});
const lesson:FlowLesson={
 can:'multiply or divide a decimal with 2 places by a 1-digit number',
 beats:[
  {k:'slide',say:'Each colour is 0.24. Slide to make 3 lots.',min:1,max:4,start:1,goal:3,pic:lots,off:v=>`That is ${v} lots. We want 3.`,then:[...lots(3),text('c',127,76,'= 0.72',13,'orange')],after:'3 × 24 hundredths = 72 hundredths = 0.72.',hint:'Count the colours.'},
  {k:'slide',say:'Share 92 hundredths fairly until nothing is left.',min:5,max:23,start:10,goal:23,pic:deal,off:v=>`Each has ${v}, and ${92-4*v} are left. Give more.`,then:[...deal(23)],after:'0.92 ÷ 4 = 0.23. Each friend gets 23 hundredths.',hint:'Keep going until no squares are grey.'},
  {k:'choose',say:'What is 0.8 × 3?',pic:q('0.8 × 3'),options:[{t:'2.4',ok:true},{t:'24',why:'0.8 is less than 1, so 3 lots of it are less than 3.'},{t:'0.24',why:'3 lots of 0.8 must be bigger than one lot, 0.8.'}],then:q('0.8 × 3 = 2.4','8 tenths × 3 = 24 tenths'),after:'24 tenths is 2.4. Check the size: close to 3.',hint:'Think: 0.8 is nearly 1.'},
  {k:'type',say:'Work out 1.36 × 4.',pic:q('1.36 × 4'),answer:'5.44',wrong:{'54.4':'1.36 is about 1. So 4 lots are about 5, not 54.','544':'That counts hundredths. Turn it back into a decimal.','4.24':'Carry the extra tens to the next column.'},then:q('1.36 × 4 = 5.44','136 × 4 = 544 hundredths'),after:'544 hundredths is 5.44.',hint:'Work out 136 × 4 first.'},
  {k:'type',say:'Work out 2.75 × 6.',pic:q('2.75 × 6'),answer:'16.50',wrong:{'165':'2.75 is under 3, so the answer is under 18.','12.50':'Check the carrying: 275 × 6.'},then:q('2.75 × 6 = 16.50','275 × 6 = 1650 hundredths'),after:'1650 hundredths is 16.50, or 16.5.',hint:'275 × 6 = ?'},
  {k:'type',say:'Work out 8.52 ÷ 6.',pic:q('8.52 ÷ 6'),answer:'1.42',wrong:{'14.2':'8.52 ÷ 6 must be less than 2.','142':'That counts hundredths. Turn it back.'},then:q('8.52 ÷ 6 = 1.42','852 hundredths ÷ 6 = 142'),after:'142 hundredths is 1.42.',hint:'Work out 852 ÷ 6.'},
  {k:'choose',story:'Nora works out 12.18 ÷ 6 and writes 2.3.',say:'What did she miss?',pic:q('12.18 ÷ 6 = 2.3 ?'),options:[{t:'A 0 in the tenths place',ok:true},{t:'She should multiply',why:'The question shares 12.18 into 6.'},{t:'Nothing, it is right',why:'Check it: what is 2.3 × 6?'}],then:q('12.18 ÷ 6 = 2.03','1218 hundredths ÷ 6 = 203'),after:'203 hundredths is 2.03. The 0 holds the tenths place.',hint:'Multiply her answer by 6.'},
  {k:'type',say:'Work out 9.45 ÷ 9.',pic:q('9.45 ÷ 9'),answer:'1.05',wrong:{'1.5':'1.5 × 9 is 13.5. Keep a 0 in the tenths place.','105':'That counts hundredths.'},then:q('9.45 ÷ 9 = 1.05','945 hundredths ÷ 9 = 105'),after:'105 hundredths is 1.05.',hint:'945 ÷ 9 = ?'},
  {k:'tap',say:'Tap the sensible answer to 4.9 × 8.',pic:[...q('4.9 × 8').map(s=>({...s,y:20})),tag('a',34,'3.92'),tag('b',80,'39.2'),tag('c',126,'392')],hit:['a','b','c'],ok:['b'],wrong:{a:'4.9 is nearly 5, and 5 × 8 is 40.',c:'That is 10 times too big. 5 × 8 is 40.'},after:'Nearly 5 × 8 = 40, so 39.2.',hint:'Round 4.9 to 5.'},
  {k:'type',story:'At the bakery, one box of curry puffs costs $2.35.',say:'What do 3 boxes cost, in dollars?',pic:[pic('a','gift',36,34,30),pic('b','gift',80,34,30),pic('c','gift',124,34,30),text('t',80,72,'$2.35 each',13)],answer:'7.05',unit:'dollars',wrong:{'6.95':'3 × 35 cents is 105 cents.','705':'That is in cents. Give dollars.','7.5':'105 cents is $1.05, so keep the 0.'},after:'3 × 235 = 705 cents, which is $7.05.',hint:'Work in cents.'},
  {k:'type',story:'5 friends share a bill of $14.60 equally.',say:'How much does each pay, in dollars?',pic:q('$14.60 ÷ 5'),answer:'2.92',unit:'dollars',wrong:{'292':'That is in cents. Give dollars.','2.12':'1460 ÷ 5: check the second step.'},then:q('$2.92 each','1460 cents ÷ 5 = 292 cents'),after:'Each pays $2.92.',hint:'1460 cents ÷ 5.'},
 ],
 film:{scenes:[
  {say:'Mei buys three stickers. Each costs zero point two four dollars. How much altogether?',pic:[pic('a','star',36,36,30),pic('b','star',80,36,30),pic('c','star',124,36,30),text('t',80,74,'$0.24 each',13)]},
  {say:'Think of one dollar as a square of a hundred cents. One sticker is twenty-four.',pic:square('s',42,7,76,0,100),then:square('s',42,7,76,24,100)},
  {say:'Three stickers are three lots. How many hundredths is that?',pic:square('s',42,7,76,24,100,'blue'),ask:{options:['72','27','7200'],ok:0,no:{1:'That is three more, not three lots.',2:'That is a hundred lots too many.'}}},
  {say:'Seventy-two hundredths. That is zero point seven two dollars.',pic:square('s',42,7,76,24,100),then:lots(3)},
  {say:'So work with hundredths, like whole numbers, then turn the answer back.',pic:lots(3),then:q('3 × 0.24 = 0.72','3 × 24 = 72 hundredths')},
  {say:'Now share zero point nine two among four friends. Four piles of hundredths.',pic:deal(0),then:deal(10)},
  {say:'They keep taking until the squares run out. Each gets twenty-three.',pic:deal(10),then:deal(23)},
  {say:'Ben says zero point eight times three is twenty-four. Is that sensible?',pic:q('0.8 × 3 = 24 ?'),ask:{options:['No, far too big','Yes'],ok:0,no:{1:'Each lot is less than one. Can three of them make twenty-four?'}}},
  {say:'It is two point four: twenty-four tenths. Always check the size.',pic:q('0.8 × 3 = 24 ?'),then:q('0.8 × 3 = 2.4','8 tenths × 3 = 24 tenths')},
 ]},
};
export default lesson;
