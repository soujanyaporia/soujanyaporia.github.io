import {box,frac,line,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square} from './shared-decimals';
import base from './p4s-dec-08';

/** Decimals into fractions, for Primary 5: the last place names the bottom number, then simplify. */
const group=(on:number,g:number):Picture=>[...strip('s',14,42,132,28,10,on,'orange'),...Array.from({length:10/g-1},(_,i)=>line(`k${i}`,14+13.2*g*(i+1),24,14+13.2*g*(i+1),60,'ink',{w:1.6}))];
const hund=(n:number,top?:number,bottom?:number):Picture=>[...square('s',top?20:44,9,72,n,100,'orange'),...(top&&bottom?[frac('f',126,45,top,bottom,17)]:[])];
const dec=(t:string,top?:number,bottom?:number):Picture=>top&&bottom?[text('a',46,54,t,28,'blue'),text('e',84,53,'=',18),frac('f',118,45,top,bottom,20)]:[text('a',80,62,t,52,'blue')];
const match=(p:Picture):Picture=>[box('za',34,66,44,28,'pale','',{flat:true,line:true}),box('zb',126,66,44,28,'pale','',{flat:true,line:true}),text('ha',34,34,'2.4',20,'blue'),text('hb',126,34,'2.04',20,'blue'),...p];
const lesson:FlowLesson={...base,
 can:'write a decimal as a fraction in its simplest form',
 beats:[
  {k:'slide',say:'Colour 0.3 of this grid.',min:0,max:60,step:1,start:3,goal:30,pic:v=>hund(v),off:v=>`That is ${v} hundredths. 0.3 is 3 whole strips.`,then:hund(30,3,10),after:'0.3 = 30/100 = 3/10.',hint:'3 strips of 10.'},
  {k:'slide',say:'8 tenths are shaded. Tie the strips in twos.',min:1,max:2,start:1,goal:2,pic:v=>group(8,v),off:()=>'Slide to tie them.',then:[...group(8,2),frac('f',80,76,4,5,9)],after:'8/10 = 4/5. Same amount, fewer pieces.',hint:'Slide all the way.'},
  {k:'choose',story:'Sam writes 0.08 as 4/5.',say:'What did he miss?',pic:hund(8),options:[{t:'The 8 is in hundredths',ok:true},{t:'He should not simplify',why:'Simplifying keeps the same amount.'},{t:'0.08 is 8 wholes',why:'It comes after the point.'}],then:hund(8,2,25),after:'0.08 = 8/100 = 2/25.',hint:'Which place is the 8 in?'},
  {k:'type',say:'Write 0.6 as a fraction in simplest form.',pic:dec('0.6'),answer:'3/5',wrong:{'6/100':'The 6 is in tenths.','1/6':'0.6 is 6 tenths.'},then:dec('0.6',3,5),after:'6/10 = 3/5.',hint:'6/10, then ÷ 2.'},
  {k:'type',say:'Write 0.35 as a fraction in simplest form.',pic:dec('0.35'),answer:'7/20',wrong:{'35/10':'The last digit is in hundredths.','3/5':'35 hundredths, not 6 tenths.'},then:dec('0.35',7,20),after:'35/100 ÷ 5 = 7/20.',hint:'35/100, then ÷ 5.'},
  {k:'type',say:'Write 0.75 as a fraction in simplest form.',pic:dec('0.75'),answer:'3/4',wrong:{'75/10':'The bottom is 100.','7/5':'0.75 is less than 1.'},then:dec('0.75',3,4),after:'75/100 = 3/4.',hint:'Divide by 25.'},
  {k:'type',say:'Write 0.04 as a fraction in simplest form.',pic:dec('0.04'),answer:'1/25',wrong:{'2/5':'The 4 is in hundredths.','4/10':'0.4 would be 4/10.'},then:dec('0.04',1,25),after:'4/100 = 1/25.',hint:'4/100, then ÷ 4.'},
  {k:'drag',say:'Drag each mixed number under its decimal.',pic:match([box('p',80,24,32,22,'yellow','2 2/5',{size:8}),box('q',80,62,32,22,'yellow','2 1/25',{size:8})]),move:['p','q'],into:{za:['p'],zb:['q']},wrong:'Is the 4 in the tenths or the hundredths?',then:match([box('p',34,66,32,22,'yellow','2 2/5',{size:8}),box('q',126,66,32,22,'yellow','2 1/25',{size:8})]),after:'2.4 is 2 and 4/10. 2.04 is 2 and 4/100.',hint:'Keep the 2, change the rest.'},
  {k:'many',say:'Tap every fraction that equals 0.25.',cards:['1/4','25/100','2/5','5/20','25/10'],ok:[0,1,3],wrong:{2:'2/5 is 0.4.',4:'25/10 is 2.5.'},after:'All are 25 hundredths.',hint:'Make hundredths.'},
  {k:'choose',say:'Which decimal is 9/50?',pic:[frac('a',80,45,9,50,22)],options:[{t:'0.18',ok:true},{t:'0.9',why:'That is 9/10.'},{t:'0.09',why:'Double the top and bottom first.'}],after:'9/50 = 18/100 = 0.18. Check backwards like this.',hint:'50 × 2 = 100.'},
 ],
};
export default lesson;
