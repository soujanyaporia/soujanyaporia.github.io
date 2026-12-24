import {box,grid,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {hundred,pickSquare} from './shared-percent';

/**
 * Percent on a grid. The idea: the whole square is 100%, so one little square out of 100 is 1%.
 * What children get wrong: 9 squares read as 90%, and a percentage read as a count when there are not 100 things.
 */
const sq=(n:number,label:string,more:Picture=[]):Picture=>[...hundred(n,{fill:'teal'}),text('big',124,48,label,20,'teal'),...more];
const live=(v:number):Picture=>sq(v,`${v}%`,[text('sub',124,66,v===1?'1 square':`${v} squares`,8)]);
/** A floor of 50 tiles, 10 across and 5 down. */
const floor=(n:number,label=''):Picture=>[...grid('f',20,9,12,10,5,(c,r)=>c*5+(4-r)<n?'teal':'white'),text('lab',80,81,label||`${n} of 50 tiles`,9)];
const lesson:FlowLesson={
 can:'read any part of a hundred square as a percentage, coloured or not',
 beats:[
  {k:'slide',say:'The whole floor is 100%. Slide to colour just 1%.',min:0,max:30,start:10,goal:1,pic:live,off:v=>`That is ${v}%. We want only 1%.`,after:'One tile out of 100 is 1%.',hint:'You need only the smallest piece there is.'},
  {k:'slide',say:'Now colour 30% of the floor.',min:0,max:100,start:1,goal:30,pic:live,off:v=>`That is ${v}%. We want 30%.`,after:'30% is 30 tiles out of 100. That is 3 full columns.',hint:'Each column holds 10 tiles.'},
  {k:'type',say:'What percentage of this floor is coloured?',pic:hundred(9,{x:42,y:7,fill:'teal'}),answer:'9',unit:'%',wrong:{'90':'90 tiles would be 9 whole columns. Count the tiles again.','91':'That is the white part.'},then:sq(9,'9%'),after:'9 tiles out of 100 is 9%.',hint:'Count the coloured tiles, one by one.'},
  {k:'tap',say:'Tap the floor that shows 8%.',pic:pickSquare(80,8,'teal'),hit:['a','b'],ok:['b'],wrong:'That floor has 8 whole columns. How many tiles is that?',then:[...hundred(80,{x:14,y:8,c:6,id:'l',fill:'teal'}),...hundred(8,{x:86,y:8,c:6,id:'r',fill:'teal'}),text('x',44,80,'80%',9),text('y',116,80,'8%',9)],after:'8% is just 8 tiles. 80% is 8 whole columns.',hint:'8% means 8 tiles out of 100.'},
  {k:'type',say:'27% is painted. What percentage is still white?',pic:hundred(27,{x:42,y:7,fill:'teal'}),answer:'73',unit:'%',wrong:{'27':'That is the painted part.','83':'Check the tens: 27 and 83 make 110.','63':'27 and 63 make 90. The whole floor is 100.'},then:sq(27,'73%',[text('sub',124,66,'white',8)]),after:'The whole floor is 100%, so 100 take away 27 leaves 73%.',hint:'What goes with 27 to make 100?'},
  {k:'choose',story:'Ben colours 7 of the 100 tiles. He says, “70% is coloured.”',say:'What went wrong?',pic:sq(7,'70% ?'),options:[{t:'7 out of 100 is 7%',ok:true},{t:'He should say 93%',why:'93 is the number of white tiles. The question is about coloured ones.'},{t:'Nothing is wrong',why:'70% would fill 7 whole columns. Is that what you see?'}],then:sq(70,'70%'),after:'70% fills 7 whole columns. Ben only coloured 7 tiles.',hint:'How many tiles would 70% need?'},
  {k:'slide',say:'This floor has only 50 tiles. Colour 10% of it.',min:0,max:50,start:0,goal:5,pic:floor,off:v=>v===10?'10 tiles is 10 out of 50. That is a fifth of this floor.':`${v} tiles is not 10% yet. Think tenths.`,after:'10% means one tenth. One tenth of 50 tiles is 5 tiles.',hint:'Cut the floor into 10 equal parts.'},
  {k:'type',say:'20 of these 50 tiles are coloured. What percentage is coloured?',pic:floor(20,'20 of 50 tiles'),answer:'40',unit:'%',wrong:{'20':'There are only 50 tiles, not 100. Each tile is worth more than 1%.','10':'Each tile is 2%, so go up, not down.'},then:sq(40,'40%'),after:'With 50 tiles, each one is worth 2%. So 20 tiles are 40%.',hint:'What is each tile worth if 50 make 100%?'},
  {k:'many',say:'Tap every pair that fills the whole floor.',cards:['40% and 60%','55% and 55%','1% and 99%','7% and 3%','82% and 18%'],ok:[0,2,4],wrong:{1:'That makes 110%. It is more than the floor.',3:'That is only 10% altogether.'},after:'Parts that fill the whole floor add up to 100%.',hint:'The whole floor is 100%.'},
  {k:'type',story:'A shop at East Coast Park has 100 bikes. 83 are out on rent.',say:'What percentage of the bikes is still in the shop?',pic:hundred(83,{x:42,y:7,fill:'teal'}),answer:'17',unit:'%',wrong:{'83':'Those are the bikes that are out.','27':'83 and 27 make 110.'},after:'100 take away 83 is 17. So 17% are still there.',hint:'All the bikes together make 100%.'},
 ],
 film:{scenes:[
  {say:'A new floor under the block has one hundred tiles, all white.',pic:[...hundred(0,{fill:'teal'}),pic('p','house',124,44,44)]},
  {say:'The painter colours just one tile. That is one out of one hundred.',pic:sq(0,''),then:sq(1,'1%')},
  {say:'Per cent means out of one hundred. So one tile is one per cent.',pic:sq(1,'1%'),then:sq(1,'1%',[box('m',48,89,0.1,0.1,'none'),text('sub',124,66,'1 out of 100',8)]).filter(s=>s.id!=='m')},
  {say:'Now she paints one whole column. What per cent is coloured?',pic:sq(10,'?'),ask:{options:['10 per cent','1 per cent'],ok:0,no:{1:'One per cent is one tile. Count the tiles in a column.'}}},
  {say:'Ten tiles, so ten per cent. Ten columns make one hundred per cent.',pic:sq(10,'10%'),then:sq(100,'100%')},
  {say:'She paints forty six tiles. What about the white ones?',pic:sq(46,'46%'),ask:{options:['54 per cent','46 per cent','64 per cent'],ok:0,no:{1:'That is the coloured part.',2:'Check the tens. Forty six and sixty four make more than one hundred.'}}},
  {say:'The coloured and white parts share the floor. So the white part is fifty four per cent.',pic:sq(46,'46%'),then:sq(46,'54%',[text('sub',124,66,'white',8)])},
  {say:'Remember: the whole is one hundred per cent, and one square in a hundred is one per cent.',pic:sq(100,'100%'),then:sq(1,'1%')},
 ]},
};
export default lesson;
