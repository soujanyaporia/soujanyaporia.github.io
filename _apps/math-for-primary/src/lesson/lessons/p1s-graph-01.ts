import {box,line,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Read a picture graph. The idea: one picture stands for one thing; rows that start together show at a glance who has more.
 * What children get wrong: reading one row when asked "how many more" or "altogether".
 */
const X=(i:number)=>52+i*14,Y=(j:number)=>18+j*26;
type Row=[string,Pic,number];
const graph=(rows:Row[],more:Picture=[]):Picture=>[box('bg',80,45,156,88,'white',undefined,{flat:true}),line('ax',43,6,43,84,'ink',{w:1.2}),...rows.flatMap(([t,p,n],j)=>[text(`t${j}`,39,Y(j)+3,t,8,'ink',{at:'end'}),...Array.from({length:n},(_,i)=>pic(`${p}${i}`,p,X(i),Y(j),12,i*60))]),...more];
const count=(j:number,n:number,color:'blue'|'red'='blue'):Picture=>[box(`c${j}`,X(n)+1,Y(j),13,13,'white',String(n),{size:10,line:true,flat:true,ink:color})];
const fruit=(a:number,o:number,f:number):Row[]=>[['Apples','apple',a],['Oranges','orange',o],['Fish','fish',f]];
const base=fruit(6,4,3);
/** A ring round the pictures one row has over another. */
const extra=(from:number,to:number,j:number):Picture=>[box('ex',(X(from)+X(to-1))/2,Y(j),(to-from)*14,17,'yellow',undefined,{flat:true,line:true,o:.5})];
const lesson:FlowLesson={
 can:'read a picture graph and find how many more and how many altogether',
 beats:[
  {k:'slide',say:'6 children like apples. Slide to show them.',min:1,max:7,start:1,goal:6,pic:v=>graph([['Apples','apple',v],['Oranges','orange',4],['Fish','fish',3]]),off:v=>`That is ${v} apples. We need 6.`,after:'1 picture stands for 1 child.',hint:'One apple for each child.'},
  {k:'choose',say:'Which row has the most?',pic:graph(base),options:[{t:'Apples',ok:true},{t:'Oranges',why:'Look how far each row reaches.'},{t:'Fish',why:'That is the shortest row.'}],then:graph(base,count(0,6)),after:'The longest row has the most. 6 apples.',hint:'Which row goes furthest?'},
  {k:'type',say:'How many children like oranges?',pic:graph(base),answer:'4',wrong:{'6':'That is the apple row.','3':'That is the fish row.','13':'Just the oranges row.'},then:graph(base,count(1,4)),after:'4 pictures means 4 children.',hint:'Count one row.'},
  {k:'choose',story:'Ravi is asked, “How many more like apples than oranges?” He says 6.',say:'What is the right answer?',pic:graph(base),options:[{t:'2',ok:true},{t:'6',why:'That is all the apples. How many stick out past the oranges?'},{t:'10',why:'That is both rows together.'}],then:graph(base,extra(4,6,0)),after:'2 apples have no orange below them.',hint:'Match them up, one to one.'},
  {k:'type',say:'How many more apples than fish?',pic:graph(base),answer:'3',wrong:{'6':'How many apples stick out past the fish?','9':'That is both together. Find the extra ones.'},then:graph(base,extra(3,6,0)),after:'6 take away 3 is 3.',hint:'Count the ones with nothing below.'},
  {k:'type',say:'How many children like oranges and fish altogether?',pic:graph(base),answer:'7',wrong:{'1':'Altogether means put them together.','4':'Add the fish too.','13':'Just oranges and fish, not apples.'},then:graph(base,[...count(1,4),...count(2,3)]),after:'4 and 3 make 7.',hint:'Add the two rows.'},
  {k:'slide',say:'Make fish 2 more than oranges.',min:1,max:7,start:1,goal:6,pic:v=>graph(fruit(5,4,v)),off:v=>v<6?`${v} fish. We need 2 more than 4.`:`${v} fish. That is too many.`,after:'4 oranges and 2 more is 6 fish.',then:graph(fruit(5,4,6),[box('ex',(X(4)+X(5))/2,Y(2),28,17,'yellow',undefined,{flat:true,line:true,o:.5})]),hint:'Line them up with the oranges, then add 2.'},
  {k:'type',say:'How many children altogether?',pic:graph(fruit(5,2,7)),answer:'14',wrong:{'7':'Count all three rows.','12':'Count the oranges too.'},then:graph(fruit(5,2,7),[...count(0,5),...count(1,2),...count(2,7)]),after:'5 and 2 and 7 make 14.',hint:'Add all three rows.'},
  {k:'tap',say:'Tap the row with 3 pictures.',pic:[box('r0',92,18,100,22,'pale',undefined,{flat:true}),box('r1',92,44,100,22,'pale',undefined,{flat:true}),box('r2',92,70,100,22,'pale',undefined,{flat:true}),...graph(fruit(5,3,6))],hit:['r0','r1','r2','apple0','apple1','apple2','apple3','apple4','orange0','orange1','orange2','fish0','fish1','fish2','fish3','fish4','fish5'],ok:['r1'],wrong:'Tap the empty part of the row, and count its pictures first.',after:'The orange row has 3.',hint:'Count each row.'},
 ],
 film:{scenes:[
  {say:'Mei asked her class. Which do you like best?',pic:[pic('g','girl',24,45,30),pic('a','apple',64,45,26),pic('o','orange',100,45,26),pic('f','fish',136,45,26)]},
  {say:'She draws one picture for each child. Everyone gets one.',pic:graph([['Apples','apple',1],['Oranges','orange',1],['Fish','fish',1]]),then:graph(base)},
  {say:'All the rows start at the same line.',pic:graph(base),then:graph(base,[line('hi',43,6,43,84,'red',{w:2})])},
  {say:'So, which do they like the most?',pic:graph(base),ask:{options:['Apples','Fish','Oranges'],ok:0,no:{1:'That row is the shortest.',2:'One row reaches further than that.'}}},
  {say:'Apples. Count the row. One, two, three, four, five, six.',pic:graph(base),then:graph(base,count(0,6))},
  {say:'How many more like apples than oranges?',pic:graph(base),ask:{options:['Two','Six','Ten'],ok:0,no:{1:'Six is all of the apples. Which ones stick out?',2:'That is both rows added up.'}}},
  {say:'Match them up. Two apples are left over.',pic:graph(base),then:graph(base,extra(4,6,0))},
  {say:'And altogether, we add every row. Thirteen children.',pic:graph(base),then:graph(base,[...count(0,6),...count(1,4),...count(2,3)])},
  {say:'Remember. One picture, one child. Read the right rows.',pic:graph(base)},
 ]},
};
export default lesson;
