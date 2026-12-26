import base from './p4s-area-01';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,box,sides,text,tiles} from './shared-area';

/**
 * Find the missing side, with P5 numbers. The idea: undo the area or the perimeter to get back to a side.
 * What children get wrong: halving the perimeter and calling that the length, or taking the breadth off the whole perimeter.
 */
const R=(w:number,h:number,u:number,a:string,b:string,i=''):Picture=>sides('s',80-w*u/2,38-h*u/2,w*u,h*u,'sky',a,b,i);
const solved=(w:number,h:number,u:number,a:string,b:string,i:string,n:string):Picture=>[...R(w,h,u,a,b,i),text('n',80,86,n,9)];
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'This patch needs 72 tiles. Slide until 6 rows fit.',min:6,max:18,start:8,goal:12,pic:v=>{const n=Math.floor(72/v),u=Math.min(7,126/v,70/Math.ceil(72/v)),x=80-v*u/2;return [...tiles('t',x,6,u,[...block(v,n),...Array.from({length:72%v},(_,i)=>[i,n] as [number,number])],i=>Math.floor(i/v)%2?'yellow':'orange',5),text('n',80,86,`${v} in a row`,9)];},off:v=>72%v?`With ${v} in a row, the last row is not full.`:`${v} in a row gives ${72/v} rows. We want 6.`,after:'6 rows of 12 make 72. The missing side is 72 ÷ 6.',hint:'6 rows share 72 tiles.'},
  {k:'drag',say:'Which working finds the missing length?',pic:[...R(13,7,6,'?','7 m','91 m²').map(s=>({...s,y:s.y-10})),box('z',80,72,40,16,'pale','',{flat:true,line:true}),box('a',26,62,36,13,'yellow','91 ÷ 7',{size:8}),box('b',26,80,36,13,'pink','91 − 7',{size:8}),box('c',134,72,36,13,'lime','91 × 7',{size:8})],move:['a','b','c'],into:{z:['a']},wrong:'Area is length × breadth. To undo times, divide.',then:solved(13,7,6,'13 m','7 m','91 m²','91 ÷ 7 = 13 m'),after:'91 ÷ 7 = 13 m.',hint:'7 times what gives 91?'},
  {k:'slide',say:'Breadth 8 cm. Slide the length until the area is 96 cm².',min:4,max:16,start:6,goal:12,pic:v=>[...sides('s',80-v*3.2,12,v*6.4,51,'sky',`${v} cm`,'8 cm'),text('n',80,87,`area ${v*8} cm²`,9,'red')],off:v=>`${v} × 8 = ${v*8} cm². We need 96.`,after:'96 ÷ 8 = 12 cm. Sharing 96 into 8 rows finds the length.',hint:'8 times what is 96?'},
  {k:'choose',story:'A square has an area of 121 cm².',say:'How long is each side?',pic:R(7,7,9,'?','?','121 cm²'),options:[{t:'11 cm',ok:true},{t:'30 and a quarter cm',why:'Dividing by 4 works for perimeter, not area.'},{t:'12 cm',why:'12 × 12 is 144. Too big.'}],then:solved(11,11,5,'11 cm','11 cm','','11 × 11 = 121'),after:'11 × 11 = 121, so the side is 11 cm.',hint:'Which number times itself is 121?'},
  {k:'type',say:'Perimeter 46 cm, breadth 9 cm. What is the length?',pic:R(14,9,6,'?','9 cm'),answer:'14',unit:'cm',wrong:{'23':'That is length plus breadth. Take 9 away.','37':'There are two breadths. Halve first.','28':'That is both lengths together.'},then:solved(14,9,6,'14 cm','9 cm','','46 ÷ 2 = 23, 23 − 9 = 14'),after:'Half of 46 is 23, and 23 − 9 = 14 cm.',hint:'Halve, then take away.'},
  {k:'choose',story:'Devi has perimeter 30 cm and breadth 6 cm. She writes: length = 30 − 6 = 24 cm.',say:'What should she do?',pic:R(9,6,8,'?','6 cm'),options:[{t:'Halve 30 first, then take away 6',ok:true},{t:'Divide 30 by 6',why:'That is for area. Perimeter adds sides.'},{t:'Take 6 away twice and stop',why:'30 − 12 = 18 is both lengths. One more step.'}],then:solved(9,6,8,'9 cm','6 cm','','30 ÷ 2 = 15, 15 − 6 = 9'),after:'15 − 6 = 9 cm.',hint:'Half the fence is one length and one breadth.'},
  {k:'type',say:'A square has perimeter 52 m. What is its area?',pic:R(8,8,8,'?','?'),answer:'169',unit:'m²',wrong:{'13':'That is one side. Now find the area.','52':'That is the walk round. Find a side first.','2704':'Find the side first: 52 ÷ 4.'},then:solved(13,13,4.4,'13 m','13 m','169 m²','52 ÷ 4 = 13, 13 × 13 = 169'),after:'Side 52 ÷ 4 = 13 m, so area 169 m².',hint:'Find one side first.'},
  {k:'many',say:'Tap every rectangle with area 60 m² and perimeter 34 m.',cards:['12 m by 5 m','10 m by 6 m','15 m by 4 m','20 m by 3 m','5 m by 12 m'],ok:[0,4],wrong:{1:'10 × 6 is 60, but round it is 32 m.',2:'15 × 4 is 60, but round it is 38 m.',3:'20 × 3 is 60, but round it is 46 m.'},after:'12 by 5 gives 60 m² and 34 m, either way round.',hint:'Check both: multiply, and add twice.'},
  {k:'type',story:'A rectangular hall floor is 108 m². Its breadth is 9 m. Skirting goes all round.',say:'How many metres of skirting?',pic:R(12,9,6,'?','9 m','108 m²'),answer:'42',unit:'m',wrong:{'12':'That is the length. Skirting goes all round.','21':'That is only half way round.','216':'Find the length first, then add the sides.'},then:solved(12,9,6,'12 m','9 m','108 m²','12 + 9 + 12 + 9 = 42'),after:'Length 108 ÷ 9 = 12 m, round 42 m.',hint:'Length first, then perimeter.'},
 ],
};
export default lesson;
