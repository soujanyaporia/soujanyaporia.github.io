import {box,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {barGraph,sideBars,up} from './shared-data';

/**
 * Read a bar graph. The idea: find what one step is worth, then read the top of the bar.
 * What children get wrong: they count the steps as if each step were 1.
 */
const DAYS=['Mon','Tue','Wed','Thu'];
/** Ice creams sold, pulled along by the finger. */
const ices=(tue:number,read=true):Picture=>sideBars('s',{max:40,step:10,rows:[{name:'Monday',v:20,fill:'sky'},{name:'Tuesday',v:tue,fill:'orange',read},{name:'Wednesday',v:40,fill:'sky'}]});
const rain=(values=[15,5,30,10],more:Picture=[]):Picture=>[...barGraph('g',{x:24,y:72,w:126,h:54,max:30,step:5,names:DAYS,values,labels:v=>v%10===0,title:'Rain each day (mm)'}),...more];
/** Marks on top of every step, so they can be counted. */
const count=(y:number,h:number,max:number,step:number,x:number,say:(v:number)=>string,n:number):Picture=>Array.from({length:n},(_,i)=>text(`c${i}`,x,up(y,h,max)(step*(i+1))+7,say(step*(i+1)),6.8,'white',{d:i*220}));
/** Jun’s football bar: every line is worth 5. */
const sport=(labelled:boolean,values=[20,15,10]):Picture=>barGraph('j',{x:24,y:72,w:126,h:56,max:25,step:5,names:['Football','Swim','Run'],values,labels:v=>labelled||v===0});
const books=(more:Picture=[]):Picture=>[...barGraph('k',{x:22,y:72,w:128,h:56,max:80,step:10,names:['3A','3B','3C','3D'],values:[40,70,30,60],labels:v=>v%20===0,title:'Books read'}),...more];
const lesson:FlowLesson={
 can:'read a bar graph with any scale, and find totals and differences',
 beats:[
  {k:'slide',say:'Pull Tuesday’s bar until it shows 30 ice creams.',min:0,max:40,step:5,start:10,goal:30,pic:v=>ices(v),off:v=>v<30?`It shows ${v}. Pull it further.`:`It shows ${v}. Push it back.`,after:'The bar ends on the line marked 30. So 30 ice creams were sold.',hint:'Look for the line marked 30.'},
  {k:'slide',say:'No number now. Pull the bar to show 25.',min:0,max:40,step:5,start:5,goal:25,pic:v=>ices(v,false),off:v=>v<25?`That bar shows ${v}. 25 is more.`:`That bar shows ${v}. 25 is less.`,then:[...ices(25),box('half',97,85,22,9,'yellow','25',{size:8,flat:true})],after:'25 is halfway between the lines for 20 and 30.',hint:'Which two lines is 25 between?'},
  {k:'choose',story:'Jun says 4 children like football, because its bar is 4 steps tall.',say:'What went wrong?',pic:sport(true),options:[{t:'Each step is worth 5, not 1',ok:true},{t:'He should count the swim bar',why:'The question is about football. Look at the numbers on the side.'},{t:'Nothing, he is right',why:'Where does the football bar stop on the number side? Read that number.'}],then:[...sport(true),...count(72,56,25,5,45,v=>String(v),4)],after:'Count in fives up the side: 5, 10, 15, 20. It is 20 children.',hint:'What number is one step up from 0?'},
  {k:'type',say:'Only 0 and 20 are written. What is one step worth?',pic:barGraph('h',{x:24,y:72,w:126,h:58,max:20,step:5,names:['Cats','Dogs'],values:[15,20],labels:v=>v===0||v===20}),answer:'5',wrong:{'1':'Count the steps from 0 to 20. There are only 4.','4':'There are 4 steps. 4 steps make 20, so share 20 by 4.','20':'That is what all 4 steps make together.'},then:barGraph('h',{x:24,y:72,w:126,h:58,max:20,step:5,names:['Cats','Dogs'],values:[15,20]}),after:'4 steps reach 20, so each step is 5.',hint:'How many steps from 0 to 20?'},
  {k:'type',say:'How much more rain fell on Wednesday than on Monday?',pic:rain(),answer:'15',unit:'mm',wrong:{'30':'That is all of Wednesday. Take away Monday.','3':'That is the number of steps. Each step is 5 mm.','45':'That is both days together. We want the difference.'},then:rain([15,5,30,10],[line('lvl',24,45,150,45,'red',{w:1,dash:true})]),after:'Wednesday 30 mm, Monday 15 mm. The difference is 15 mm.',hint:'Read both bars first.'},
  {k:'tap',say:'Which day was nearly dry? Tap its bar.',pic:rain(),hit:['gb0','gb1','gb2','gb3'],ok:['gb1'],wrong:{gb0:'Monday had 15 mm. Find the shortest bar.',gb2:'Wednesday is the tallest, so it was the wettest day.',gb3:'Thursday had 10 mm. There is a shorter bar.'},after:'Tuesday had only 5 mm of rain.',hint:'The shortest bar means the least rain.'},
  {k:'choose',say:'Which story fits this week?',pic:rain(),options:[{t:'A storm came on Wednesday',ok:true},{t:'It rained the same each day',why:'Are the bars all the same height?'},{t:'Thursday was the wettest',why:'Compare Thursday’s bar with Wednesday’s.'}],after:'One very tall bar tells us about a big day.',hint:'Look for the tallest bar.'},
  {k:'type',say:'How many books did 3A and 3C read altogether?',pic:books(),answer:'70',wrong:{'40':'That is 3A only. Add 3C.','7':'Each step is worth 10, not 1.','10':'Altogether means add.'},then:books([text('s',80,88.5,'40 + 30 = 70',8,'orange')]),after:'3A read 40 and 3C read 30. Together 70.',hint:'Read 3A, then 3C, then add.'},
  {k:'choose',say:'Which class read 30 more books than 3C?',pic:books(),options:[{t:'3D',ok:true},{t:'3B',why:'3B read 70. That is 40 more than 3C.'},{t:'3A',why:'3A read 40. That is only 10 more than 3C.'}],after:'3C read 30, and 3D read 60.',hint:'3C read 30. Add 30 more.'},
  {k:'many',say:'Tap every true sentence about the books.',pic:books(),cards:['3B read the most','3C read the fewest','3D read 6 books','3A and 3C together match 3B'],ok:[0,1,3],wrong:{2:'Each step is worth 10, so 6 steps is 60.'},after:'40 + 30 = 70, the same as 3B.',hint:'Each step up is 10 books.'},
  {k:'type',story:'At the void deck, Siti counts bikes.',say:'Each step is 2 bikes. How many red bikes?',pic:barGraph('r',{x:24,y:74,w:126,h:60,max:16,step:2,names:['Red','Blue','Black'],values:[14,8,10],fill:['red','blue','ink'],labels:v=>v%4===0}),answer:'14',unit:'bikes',wrong:{'7':'7 steps, and each step is 2 bikes.','12':'The bar goes one step above 12.','16':'It stops one step below 16.'},after:'The red bar is one step above 12, so 14 bikes.',hint:'Between 12 and 16 there are two steps.'},
 ],
 film:{scenes:[
  {say:'Mei sold ice cream all week. She drew a bar graph.',pic:[pic('g','girl',26,52,34),pic('c','cup',60,58,20),...barGraph('m',{x:96,y:68,w:56,h:48,max:4,step:1,names:['M','T','W'],values:[0,0,0],labels:()=>false})],then:[pic('g','girl',26,52,34),pic('c','cup',60,58,20),...barGraph('m',{x:96,y:68,w:56,h:48,max:4,step:1,names:['M','T','W'],values:[2,3,4],labels:()=>false})]},
  {say:'Ravi counts 4 steps on the tall bar. Only 4 ice creams on Wednesday?',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20],labels:v=>v===0})},
  {say:'First, look at the side. The numbers tell what each step is worth.',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20],labels:v=>v===0}),then:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20]})},
  {say:'So how many did she sell on Wednesday?',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20]}),ask:{options:['20','4','5'],ok:0,no:{1:'That is how many steps. What is each step worth?',2:'5 is one step only.'}}},
  {say:'4 steps of 5. That is 20 ice creams!',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20]}),then:[...barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Mon','Tue','Wed'],values:[10,15,20]}),text('big',112,13,'4 × 5 = 20',9,'orange')]},
  {say:'On Thursday it rained. What do you think happened to the sales?',pic:[...barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Tue','Wed','Thu'],values:[15,20,0]})],ask:{options:['Sales went down','Sales went up'],ok:0,no:{1:'Not many people buy ice cream in the rain.'}}},
  {say:'Only 5 sold. The short bar tells the story of a rainy day.',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Tue','Wed','Thu'],values:[15,20,0]}),then:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Tue','Wed','Thu'],values:[15,20,5]})},
  {say:'Remember: find what one step is worth, then read the top of the bar.',pic:barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Tue','Wed','Thu'],values:[15,20,5]}),then:[...barGraph('m',{x:28,y:72,w:120,h:56,max:20,step:5,names:['Tue','Wed','Thu'],values:[15,20,5]}),text('step',112,13,'1 step = 5',9,'orange')]},
 ]},
};
export default lesson;
