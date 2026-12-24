import {box,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/** The idea: a place in a line is counted from one end. What children get wrong: counting from the wrong end. */
const WHO:[string,Pic][]=[['Mei','girl'],['Ravi','boy'],['Siti','girl'],['Ben','boy'],['Aisha','girl'],['Jun','boy']];
const TH=['1st','2nd','3rd','4th','5th','6th'];
const stall=(x:number):Picture=>[box('stall',x,42,20,44,'red','',{r:3}),box('roof',x,19,24,8,'yellow',''),text('food',x,46,'food',7,'white')];
/** A queue for food; the front is by the stall on the left unless `flip`. */
const queue=(o:{n?:number;hot?:number;num?:number;flip?:boolean;names?:boolean}={}):Picture=>{const n=o.n??5;const at=(i:number)=>o.flip?20+i*22:38+i*22;
 return [...stall(o.flip?144:12),...WHO.slice(0,n).flatMap(([name,p],i)=>{const k=o.flip?n-1-i:i;return [box(`m${i}`,at(k),50,20,34,o.hot===i?'yellow':'white','',{flat:true,r:5,o:o.hot===i?1:.01}),pic(`k${i}`,p,at(k),46,19),...(o.names===false?[]:[text(`nm${i}`,at(k),66,name,7)]),...(o.num&&i<o.num?[text(`th${i}`,at(k),80,TH[i],9,'blue')]:[])];})];};
/** Six squares to shade, counted from the left. */
const lamps=(hot:number,num=0):Picture=>[...Array.from({length:6},(_,i)=>box(`q${i}`,20+i*24,45,20,20,i===hot?'orange':'white','',{line:true})),text('l',20,72,'left',8,'grey'),text('r',140,72,'right',8,'grey'),...Array.from({length:num},(_,i)=>text(`v${i}`,20+i*24,28,TH[i],8,'blue'))];
const lesson:FlowLesson={
 can:'say who is first, second or third, counting from the right end',
 beats:[
  {k:'slide',say:'Slide the light to the third child.',min:1,max:5,start:1,goal:3,pic:v=>queue({hot:v-1,num:v}),off:v=>`That is ${TH[v-1]}. Find third.`,after:'1st, 2nd, 3rd. We count from the front.',hint:'The front is next to the food.'},
  {k:'tap',say:'Who is second in line? Tap.',pic:queue(),hit:['k0','k1','k2','k3','k4'],ok:['k1'],wrong:'Start at the food stall. Say first, then second.',then:queue({hot:1,num:2}),after:'Ravi is 2nd. Only Mei is before him.',hint:'Start counting next to the food.'},
  {k:'choose',say:'Now the line faces the other way. Who is first?',pic:queue({flip:true}),options:[{t:'Mei',ok:true},{t:'Aisha',why:'She is on the left now, but far from the food.'},{t:'Siti',why:'She is in the middle. Who is next to the stall?'}],then:queue({flip:true,hot:0,num:5}),after:'First is next to the food, left or right.',hint:'Where is the food stall?'},
  {k:'tap',say:'Tap the fourth square from the left.',pic:lamps(-1),hit:['q0','q1','q2','q3','q4','q5'],ok:['q3'],wrong:'Start at the word left. Count one square at a time.',then:lamps(3,4),after:'1st, 2nd, 3rd, 4th.',hint:'Begin at the left.'},
  {k:'tap',say:'Tap the second square from the right.',pic:lamps(-1),hit:['q0','q1','q2','q3','q4','q5'],ok:['q4'],wrong:'This time start at the right end.',then:lamps(4),after:'From the right, we count the other way.',hint:'Begin at the word right.'},
  {k:'choose',story:'Ben says he is second from the front.',say:'Is Ben right?',pic:queue({names:true}),options:[{t:'No, he is 4th',ok:true},{t:'Yes, 2nd',why:'He is 2nd from the back. The front is by the food.'},{t:'No, he is 1st',why:'Look who stands before him. There are three!'}],then:queue({hot:3,num:5}),after:'From the front he is 4th. From the back, 2nd.',hint:'Count from the food to Ben.'},
  {k:'drag',say:'Give out the medals: 1st, 2nd, 3rd.',pic:[box('p1',40,56,36,36,'yellow','',{flat:true}),box('p2',80,62,36,24,'grey','',{flat:true}),box('p3',120,65,36,18,'brown','',{flat:true}),text('a',40,62,'Siti 8 hops',6.5),text('b',80,64,'Jun 6 hops',6.5,'ink'),text('c',120,68,'Ben 4 hops',6.5,'white'),box('g',130,12,22,14,'white','2nd',{size:9,line:true}),box('h',30,12,22,14,'white','3rd',{size:9,line:true}),box('i',80,12,22,14,'white','1st',{size:9,line:true}),box('z1',40,30,28,16,'pale','',{flat:true,line:true}),box('z2',80,42,28,14,'pale','',{flat:true,line:true}),box('z3',120,47,28,14,'pale','',{flat:true,line:true})],move:['g','h','i'],into:{z1:['i'],z2:['g'],z3:['h']},wrong:'Most hops wins. Most hops is 1st.',after:'8 hops is 1st, 6 is 2nd, 4 is 3rd.',hint:'Who hopped the most?'},
  {k:'choose',say:'What comes after ninth?',pic:[...Array.from({length:10},(_,i)=>box(`q${i}`,11+i*15.3,45,13,22,i<9?'sky':'yellow',i<9?String(i+1):'?',{size:8}))],options:[{t:'tenth',ok:true},{t:'eighth',why:'Eighth comes before ninth.'},{t:'oneth',why:'We count on: seventh, eighth, ninth, then?'}],after:'7th, 8th, 9th, 10th.',hint:'Think of the number after 9.'},
  {k:'type',say:'Mei is first. How many children are before Siti?',pic:queue({hot:2}),answer:'2',wrong:{'3':'Siti is 3rd. Do not count Siti herself.','1':'Count everyone between Siti and the food.'},after:'3rd means 2 are in front.',hint:'Point to each child before Siti.'},
 ],
 film:{scenes:[
  {say:'It is lunch time, and everyone wants chicken rice. They line up.',pic:[...stall(12),text('hu',92,48,'Lunch time!',14,'orange')],then:queue()},
  {say:'Mei is right at the front. She is first.',pic:queue(),then:queue({hot:0,num:1})},
  {say:'Next comes Ravi. He is second. Then Siti is third.',pic:queue({hot:0,num:1}),then:queue({hot:2,num:3})},
  {say:'Ben is next to the back. What is he, from the front?',pic:queue({hot:3,num:3}),ask:{options:['4th','2nd','3rd'],ok:0,no:{1:'That is counting from the back. Start at the food.',2:'Siti is third already. Ben stands behind her.'}}},
  {say:'Fourth! We start counting at the food.',pic:queue({hot:3,num:3}),then:queue({hot:3,num:5})},
  {say:'Oh! The stall moves to the other side. Everyone turns around.',pic:queue(),then:queue({flip:true})},
  {say:'Who is first now?',pic:queue({flip:true}),ask:{options:['Mei','Aisha'],ok:0,no:{1:'Aisha is far from the food. First is next to it.'}}},
  {say:'Still Mei! Always ask: which end do we start from?',pic:queue({flip:true}),then:queue({flip:true,hot:0,num:5})},
 ]},
};
export default lesson;
