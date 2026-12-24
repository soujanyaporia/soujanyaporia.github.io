import {box,frac,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {sum} from './shared-fractionsa';

/**
 * Swap mixed and improper. The idea: cut every whole into the same parts, then count; or pack the parts back into wholes.
 * What children get wrong: they add whole + top (2 3/5 → 5/5), or forget the extra part.
 */
/** `w` whole bars and a last bar with `r` of b coloured; k of the wholes are already cut into b. */
const cut=(w:number,r:number,b:number,k:number,y=28):Picture=>{const W=Math.min(40,142/(w+1)-4),x0=80-((w+1)*(W+4)-4)/2;return Array.from({length:w+1},(_,i)=>i<w?(i<k?strip(`c${i}`,x0+i*(W+4),y,W,22,b,b):[box(`c${i}0`,x0+i*(W+4)+W/2,y,W,22,'orange','1',{flat:true,line:true,size:10})]):strip('e',x0+i*(W+4),y,W,22,b,r)).flat();};
const words=(w:number,r:number,b:number,k:number):Picture=>[...cut(w,r,b,k),...sum('m',80,66,[`${w}`,[r,b],'=',[k===w?w*b+r:'?',b]],13,22)];
/** `count` fifths (or b-ths) packed into whole bars, then the leftovers. */
const pack=(count:number,b:number,v:number,y=28):Picture=>{const full=Math.ceil(count/b),W=Math.min(44,145/full-5),x0=80-(full*(W+5)-5)/2,u=Math.min(W/b,140/count-1);
 const piece=(i:number,x:number,at:number,w:number)=>box(`q${i}`,x,at,w,22,'orange',undefined,{flat:true,line:true,r:.6});
 return [...Array.from({length:full},(_,j)=>box(`fr${j}`,x0+j*(W+5)+W/2,y,W,22,'white',undefined,{flat:true,line:true})),...Array.from({length:count},(_,i)=>i<v?piece(i,x0+Math.floor(i/b)*(W+5)+W/b*(i%b+.5),y,W/b):piece(i,80+(i-(count-1)/2)*(u+1),y+38,u))];};
const packed=(count:number,b:number):Picture=>[...pack(count,b,count),...sum('m',80,66,[[count,b],'=',`${Math.floor(count/b)}`,[count%b,b]],13,22)];
const lesson:FlowLesson={
 can:'change a mixed number into an improper fraction, and back again',
 beats:[
  {k:'slide',say:'Cut each whole into fifths. Slide until both are cut.',min:0,max:2,start:0,goal:2,pic:k=>words(2,3,5,k),off:k=>k===0?'Both wholes are still in one piece.':'One whole is left to cut.',after:'2 wholes are 10 fifths, plus 3 makes 13 fifths.',hint:'Every whole is 5 fifths.'},
  {k:'slide',say:'Now pack 11 quarters into whole bars.',min:0,max:11,start:0,goal:11,pic:v=>[...pack(11,4,v),frac('f',150,28,11,4,7)].filter(s=>s.id!=='f').concat(text('t',80,86,`${Math.floor(v/4)} whole${Math.floor(v/4)===1?'':'s'} and ${v%4} quarter${v%4===1?'':'s'} packed`,8)),off:v=>`${11-v} quarters still waiting.`,then:packed(11,4),after:'11 quarters = 2 wholes and 3 quarters.',hint:'Every 4 quarters fill a bar.'},
  {k:'type',say:'3 1/4 = ?/4. Key in the top number.',pic:words(3,1,4,0),answer:'13',wrong:{'4':'That added 3 and 1. The wholes are 4 quarters each.','12':'Add the extra quarter too.','7':'3 wholes are 3 × 4 quarters.'},then:words(3,1,4,3),after:'3 × 4 = 12, plus 1 is 13.',hint:'How many quarters in 3 wholes?'},
  {k:'choose',story:'Raj turns 3 2/5 into 5/5, because 3 + 2 = 5.',say:'What did Raj miss?',pic:cut(3,2,5,0,45),options:[{t:'Each whole has 5 fifths',ok:true},{t:'He should add 5 to get 10/5',why:'How many fifths are inside one whole? And there are three.'},{t:'Nothing, he is right',why:'5/5 is only 1 whole. He has 3 wholes and more.'}],then:words(3,2,5,3),after:'15 fifths and 2 fifths: 17/5.',hint:'How many fifths in one whole?'},
  {k:'type',say:'Write 17/6 as wholes and sixths. How many wholes?',pic:pack(17,6,0,26),answer:'2',wrong:{'3':'3 wholes need 18 sixths.','11':'Pack 6 sixths into each whole.','17':'17 is the sixths.'},then:packed(17,6),after:'17 = 2 × 6 + 5, so 17/6 = 2 5/6.',hint:'How many sixes are in 17?'},
  {k:'tap',say:'Tap the matching improper fraction for 2 3/8.',pic:[...cut(2,3,8,2,26),...[['a',36,'19/8'],['b',80,'13/8'],['c',124,'23/8']].map(([id,x,t])=>box(id as string,x as number,70,34,19,'yellow',t as string,{size:10}))],hit:['a','b','c'],ok:['a'],wrong:{b:'That is 2 + 3 + 8. Count 8 eighths per whole.',c:'2 is the number of wholes, not the tens digit.'},after:'2 × 8 + 3 = 19.',hint:'2 wholes is how many eighths?'},
  {k:'drag',say:'14/3 = ?. Drag the answer.',pic:[...sum('m',62,28,[[14,3],'=',''],14,24),box('z',113,28,36,24,'pale','',{flat:true,line:true}),...[['a',36,'3 2/3'],['b',80,'4 2/3'],['c',124,'2 4/3']].map(([id,x,t])=>box(id as string,x as number,74,34,17,'yellow',t as string,{size:9}))],move:['a','b','c'],into:{z:['b']},wrong:'How many groups of 3 thirds are in 14? What is left?',after:'14 = 4 × 3 + 2, so 4 2/3.',then:packed(14,3),hint:'3 thirds make 1 whole.'},
  {k:'type',say:'Change 4 2/3 into thirds. Key in the top.',pic:words(4,2,3,0),answer:'14',wrong:{'6':'That added 4 and 2.','12':'Add the 2 extra thirds.','9':'4 wholes are 4 × 3 thirds.'},then:words(4,2,3,4),after:'4 × 3 + 2 = 14.',hint:'4 × 3, then add 2.'},
  {k:'many',say:'Tap every number equal to 2 1/2.',cards:['5/2','3/2','10/4','4/2','15/6'],ok:[0,2,4],pic:cut(2,1,2,2,45),wrong:{1:'3 halves is only 1 1/2.',3:'4 halves is 2 wholes exactly.'},after:'5/2, 10/4 and 15/6 are all 2 1/2.',hint:'Simplify or count halves.'},
  {k:'type',story:'A baker has 2 3/4 trays of buns. Each customer takes 1/4 tray.',say:'How many customers can she serve?',pic:cut(2,3,4,0,45),answer:'11',wrong:{'8':'Count the extra quarters too.','5':'That added 2 and 3.','12':'Only 3 quarters in the last tray.'},then:words(2,3,4,2),after:'2 3/4 = 11/4, so 11 customers.',hint:'Turn it into quarters.'},
 ],
 film:{scenes:[
  {say:'Ben has two whole kueh and three fifths of another.',pic:cut(2,3,5,0,45)},
  {say:'He wants to share it all in fifths. How many pieces will there be?',pic:cut(2,3,5,0,45),ask:{options:['Thirteen','Five','Three'],ok:0,no:{1:'That added two and three. Each whole has five fifths.',2:'That is only the last one. The wholes can be cut too.'}}},
  {say:'Cut the first whole into five fifths.',pic:cut(2,3,5,0,45),then:cut(2,3,5,1,45)},
  {say:'Cut the second one too. Now count. Ten and three.',pic:cut(2,3,5,1,45),then:words(2,3,5,2)},
  {say:'Two and three fifths is thirteen fifths.',pic:words(2,3,5,2),then:words(2,3,5,2)},
  {say:'Now go backwards. Here are seven thirds, loose on the table.',pic:pack(7,3,0,30)},
  {say:'Every three thirds pack into one whole.',pic:pack(7,3,0,30),then:pack(7,3,6,30)},
  {say:'How many wholes and thirds is seven thirds?',pic:pack(7,3,6,30),ask:{options:['Two and one third','Three and one third'],ok:0,no:{1:'Only two bars are full. Count them.'}}},
  {say:'Two wholes and one third. Same amount, two names.',pic:pack(7,3,6,30),then:packed(7,3)},
 ]},
};
export default lesson;
