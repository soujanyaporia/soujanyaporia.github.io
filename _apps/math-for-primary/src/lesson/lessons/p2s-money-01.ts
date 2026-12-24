import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {coin} from './shared-things';

/**
 * Write dollars and cents. The idea: dollars sit before the point, and cents always take two places after it.
 * What children get wrong: 5 cents written as .5 (so $2.05 becomes $2.5), and $5.70 read as 5 dollars 7 cents.
 */
/** The price as three places: dollars, then two places for cents. */
const tag=(d:string,t:string,o:string,y=62,names=true):Picture=>[text('s',33,y+6,'$',20),box('d',52,y,22,24,'sky',d,{size:17}),text('pt',68,y+10,'.',22),box('t',86,y,22,24,'yellow',t,{size:17}),box('o',111,y,22,24,'yellow',o,{size:17}),...(names?[text('nd',52,y+22,'dollars',7,'blue'),text('nc',98.5,y+22,'cents',7,'orange')]:[])];
const price=(d:number,c:number)=>tag(String(d),String(Math.floor(c/10)),String(c%10));
/** d dollar coins and c cents shown as 10-cent and 5-cent coins. */
const money=(d:number,c:number,y=24):Picture=>{const tens=Math.floor(c/10),five=c%10>=5?1:0,list=[...Array(d).fill('$1'),...Array(tens).fill('10'),...Array(five).fill('5')],gap=Math.min(31,148/list.length),u=Math.min(1.2,gap/26),x0=80-gap*(list.length-1)/2;return list.map((v,i)=>coin(i<d?`d${i}`:i<d+tens?`t${i-d}`:'f',x0+i*gap,y,v,u));};
const full=(d:number,c:number):Picture=>[...money(d,c,20),...price(d,c).map(s=>({...s,y:s.y-4}))];
const lesson:FlowLesson={
 can:'write any amount with a $ sign and a point',
 beats:[
  {k:'slide',say:'Slide to add 10¢ coins. Watch the writing.',min:0,max:6,start:0,goal:3,pic:v=>full(2,v*10),off:v=>`That is ${v*10}¢ extra. We want 30¢.`,after:'2 dollars and 30 cents is $2.30.',hint:'3 ten cent coins.'},
  {k:'slide',say:'Show 2 dollars and only 5 cents.',min:0,max:95,step:5,start:40,goal:5,pic:v=>full(2,v),off:v=>`That is ${v}¢. We want just 5¢.`,after:'$2.05. The 0 holds the tens place for cents.',hint:'Go right down to 5 cents.'},
  {k:'choose',story:'Mei writes 2 dollars 5 cents as $2.5.',say:'What should she write?',pic:money(2,5,45),options:[{t:'$2.05',ok:true},{t:'$2.50',why:'That means 50 cents. She has only 5.'},{t:'$25',why:'That would be 25 dollars.'}],then:full(2,5),after:'Cents need two places: 05.',hint:'How many places do cents take?'},
  {k:'choose',say:'What is $5.70?',pic:tag('5','7','0',44),options:[{t:'5 dollars 70 cents',ok:true},{t:'5 dollars 7 cents',why:'Read both cent places together: 70.'},{t:'570 dollars',why:'The point splits dollars from cents.'}],after:'The two places after the point are 70 cents.',hint:'Read the two places together.'},
  {k:'drag',say:'Make 4 dollars 9 cents.',pic:[text('s',33,68,'$',20),box('zd',52,62,24,26,'pale','',{flat:true,line:true}),text('pt',68,72,'.',22),box('zt',86,62,24,26,'pale','',{flat:true,line:true}),box('zo',112,62,24,26,'pale','',{flat:true,line:true}),box('p',40,20,22,22,'sky','4',{size:15}),box('q',80,20,22,22,'yellow','9',{size:15}),box('r',120,20,22,22,'yellow','0',{size:15})],move:['p','q','r'],into:{zd:['p'],zt:['r'],zo:['q']},wrong:'9 cents is less than 10. What goes first in the cents?',after:'$4.09: no tens of cents, then 9 cents.',hint:'9 cents is written 09.'},
  {k:'type',say:'Write 3 dollars 45 cents. Key in the amount.',pic:[...['a','b','c'].map((id,i)=>coin(id,28+i*22,45,'$1',.8)),coin('d',100,45,'20',.8),coin('e',119,45,'20',.8),coin('f',137,45,'5',.8)],answer:'3.45',unit:'',wrong:{'345':'Put a point between dollars and cents.','3.405':'Cents take just two places.'},then:full(3,45),after:'$3.45.',hint:'3, then a point, then 45.'},
  {k:'type',say:'Write 8 dollars 2 cents.',pic:[box('a',80,45,100,36,'yellow','8 dollars 2 cents',{size:10})],answer:'8.02',wrong:{'8.2':'That means 20 cents. Cents take two places.','82':'Use a point after the dollars.'},then:tag('8','0','2',44),after:'$8.02.',hint:'2 cents is 02.'},
  {k:'choose',say:'Which one means 60 cents?',pic:[coin('a',60,45,'50',2),coin('b',110,45,'10',2)],options:[{t:'$0.60',ok:true},{t:'$0.06',why:'That is 6 cents. Cents take two places.'},{t:'$60',why:'That is 60 dollars.'}],then:tag('0','6','0',44),after:'No dollars, so 0 goes before the point.',hint:'No dollars at all.'},
  {k:'many',say:'Tap every way to show 1 dollar 50 cents.',cards:['$1.50','$1.05','150¢','$15','$1.5'],ok:[0,2],wrong:{1:'That is 1 dollar 5 cents.',3:'That is 15 dollars.',4:'Money always has two places after the point.'},after:'$1.50 and 150¢ are the same.',hint:'Cents need two places.'},
 ],
 film:{scenes:[
  {say:'Ravi wants to write the price of his drink. Two dollars and five cents.',pic:[...money(2,5,45)]},
  {say:'We write the dollar sign, the dollars, then a point.',pic:money(2,5,45),then:[...money(2,5,18),...tag('2',' ',' ',54)]},
  {say:'After the point, the cents have two places. Always two.',pic:[...money(2,5,18),...tag('2',' ',' ',54)]},
  {say:'Ravi has five cents. What goes in the two places?',pic:[...money(2,5,18),...tag('2',' ',' ',54)],ask:{options:['0 then 5','5 then 0','Just 5'],ok:0,no:{1:'That would be fifty cents.',2:'One place would look like fifty cents. Cents always take two.'}}},
  {say:'Zero, five. Two dollars and five cents.',pic:[...money(2,5,18),...tag('2',' ',' ',54)],then:[...money(2,5,18),...tag('2','0','5',54)]},
  {say:'Now fifty cents instead. The five moves to the first place.',pic:[...money(2,5,18),...tag('2','0','5',54)],then:[...money(2,50,18),...tag('2','5','0',54)]},
  {say:'So how much is five dollars seventy?',pic:tag('5','7','0',44),ask:{options:['Five dollars and seventy cents','Five dollars and seven cents'],ok:0,no:{1:'Read both cent places together.'}}},
  {say:'Seventy cents. The two places are read together.',pic:tag('5','7','0',44),then:[...money(5,70,18),...tag('5','7','0',54)]},
  {say:'Remember. Dollars, point, then two places for cents.',pic:tag('2','0','5',44)},
 ]},
};
export default lesson;
