import {frac,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-graph-03';
import {wheel} from './shared-data';

/**
 * Read a pie chart, P6. The idea: each slice is a fraction or a percentage of the whole; find 1 part, then as many as you need.
 * What children get wrong: they read a percentage as a number, or think a bigger percentage always means more.
 */
/** How 120 families use a Saturday: 1/2 park, 1/4 beach, 1/6 library, 1/12 home. True angles. */
const SAT=[{v:6,fill:'green' as Paint,t:'Park'},{v:3,fill:'sky' as Paint,t:'Beach'},{v:2,fill:'purple' as Paint,t:'Library'},{v:1,fill:'yellow' as Paint,t:'Home'}];
const sat=(note='120 families',more:Picture=[]):Picture=>[...wheel('s',50,46,40,SAT,7.5),text('tt',126,20,note,9),...more];
/** A slice of `p` per cent of 200 pupils. */
const part=(p:number):Picture=>[...wheel('p',46,45,38,[{v:p,fill:'orange'},{v:100-p,fill:'pale'}]),text('all',116,16,'200 pupils',9,'grey'),text('pc',116,42,`${p}%`,16,'orange'),text('n',116,70,`${p*2} pupils`,11)];
const two=(show=false):Picture=>[...wheel('a',40,42,32,[{v:40,fill:'teal',...(show?{t:'40'}:{})},{v:60,fill:'pale'}],10),...wheel('c',120,42,32,[{v:30,fill:'teal',...(show?{t:'60'}:{})},{v:70,fill:'pale'}],10),text('at',40,86,'40% of 100',9),text('ct',120,86,'30% of 200',9)];
const drinks=[{v:2,fill:'blue' as Paint,t:'Milo'},{v:1,fill:'red' as Paint,t:'Juice'},{v:1,fill:'pale' as Paint,t:'Water'}];
const drink=(note:string,more:Picture=[]):Picture=>[...wheel('d',52,45,39,drinks,8),text('tt',126,26,note,9),...more];
const lesson:FlowLesson={
 film:base.film,
 can:'read a pie chart with fractions and percentages, and find how many',
 beats:[
  {k:'slide',say:'Slide the slice until it shows 25 per cent.',min:5,max:95,step:5,start:60,goal:25,pic:part,off:p=>`${p}% of 200 is ${p*2} pupils. We want 25%.`,after:'25% is a quarter of the circle: 50 pupils.',hint:'25% is a quarter turn.'},
  {k:'slide',say:'Now find the slice that stands for 120 pupils.',min:5,max:95,step:5,start:25,goal:60,pic:part,off:p=>`That slice is ${p*2} pupils. We want 120.`,after:'120 out of 200 is 60%.',hint:'1% of 200 is 2 pupils.'},
  {k:'choose',story:'Kai says a quarter slice of 32 swimmers means 4 pupils.',say:'What went wrong?',pic:[...wheel('k',52,45,39,[{v:1,fill:'sky',t:'Swim'},{v:3,fill:'pale'}],8),text('tt',126,26,'32 pupils',9)],options:[{t:'A quarter of 32 is 8',ok:true},{t:'He is right',why:'The 4 means 4 equal parts of the 32, not 4 pupils.'},{t:'A quarter of 32 is 28',why:'That takes 4 from 32. Share 32 into 4 parts.'}],then:[...wheel('k',52,45,39,[1,2,3,4].map(i=>({v:1,fill:(i===1?'sky':'pale') as Paint,t:'8'})),10),text('tt',126,26,'32 ÷ 4 = 8',9,'blue')],after:'32 ÷ 4 = 8 pupils swim.',hint:'Share 32 into 4 equal parts.'},
  {k:'tap',say:'Tap the slice that is one sixth of the circle.',pic:sat(),hit:['s0','s1','s2','s3'],ok:['s2'],wrong:{s0:'That is half of the circle.',s1:'That is a quarter.',s3:'That is smaller than one sixth.'},then:sat('120 families',[frac('f',126,48,1,6,12,'purple')]),after:'Six library slices would fill the circle.',hint:'Smaller than a quarter.'},
  {k:'type',say:'120 families. How many go to the library?',pic:sat(),answer:'20',wrong:{'6':'That is the number of equal parts.','30':'A quarter of 120 is the beach.','40':'One sixth is not one third.'},then:sat('120 families',[text('e',126,48,'120 ÷ 6 = 20',9,'purple')]),after:'120 ÷ 6 = 20 families.',hint:'Library is one sixth.'},
  {k:'type',say:'How many more families go to the park than the beach?',pic:sat(),answer:'30',wrong:{'60':'That is the park only. Take away the beach.','90':'More than means take away.'},then:sat('120 families',[text('e',126,48,'60 − 30 = 30',9,'green')]),after:'Park is 60, beach is 30: 30 more.',hint:'Half of 120 and a quarter of 120.'},
  {k:'type',say:'Home is the small slice. What fraction is it?',pic:sat(),answer:'1/12',wrong:{'1/6':'That is the library slice, twice as big.','1/4':'That is the beach.','1/8':'Look: two home slices fit in the library slice.'},then:sat('120 families',[frac('f',126,48,1,12,12,'orange')]),after:'Two of them make one sixth, so home is 1/12.',hint:'It is half the library slice.'},
  {k:'type',say:'Water is a quarter. 15 pupils chose water. How many altogether?',pic:drink('? pupils'),answer:'60',wrong:{'15':'That is one quarter. The circle has 4 quarters.','45':'Count all 4 quarters.','19':'Multiply, do not add 4.'},then:drink('60 pupils',[text('e',126,56,'15 × 4 = 60',9,'blue')]),after:'4 quarters of 15 make 60.',hint:'How many quarters in a whole?'},
  {k:'type',story:'The same 60 pupils.',say:'What percentage chose Milo?',pic:drink('60 pupils'),answer:'50',unit:'%',wrong:{'30':'30 is the number of pupils. What share of the circle?','2':'Milo is half. Write half as a percentage.'},then:drink('60 pupils',[text('e',126,56,'half = 50%',9,'blue')]),after:'Milo is half the circle, which is 50%.',hint:'Half is how many per cent?'},
  {k:'choose',say:'Which teal slice stands for more pupils?',pic:two(),options:[{t:'30% of 200',ok:true},{t:'40% of 100',why:'40% looks bigger, but it is 40 pupils. Work out 30% of 200.'},{t:'They are the same',why:'Work out both numbers before you compare.'}],then:two(true),after:'40% of 100 is 40, but 30% of 200 is 60.',hint:'The wholes are different.'},
  {k:'many',say:'Tap every true sentence about the 120 families.',pic:sat(),cards:['Half go to the park','Beach is 25%','Home is 10 families','Library is 25%'],ok:[0,1,2],wrong:{3:'Library is one sixth, which is less than 25%.'},after:'60, 30, 20 and 10 families make 120.',hint:'Find each number first.'},
 ],
};
export default lesson;
