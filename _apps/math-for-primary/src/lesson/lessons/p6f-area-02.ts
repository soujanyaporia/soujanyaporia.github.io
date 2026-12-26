import base from './p5s-area-02';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,dash,edge,poly,square,text,type Pt} from './shared-area';

/**
 * Area of a triangle, with P6 numbers. The idea: half of the rectangle that holds it, using the height square to the base.
 * What children get wrong: not halving, and using a slanting side.
 */
/** A triangle of base b and height h, top a along, with the rectangle round it when asked. */
const T=(b:number,h:number,a:number,u:number,o:{rect?:boolean;words?:boolean;unit?:string}={}):Picture=>{const x=80-b*u/2,y=42+h*u/2,A:Pt=[x,y],B:Pt=[x+b*u,y],C:Pt=[x+a*u,y-h*u],n=o.unit??'cm';
 return [...(o.rect?[poly('R',[A,B,[B[0],C[1]],[A[0],C[1]]],'pale')]:[]),poly('t',[A,B,C],'orange'),...edge('e',[A,B,C],'ink',1.4),dash('d',C[0],C[1],C[0],y),square('q',C[0],y,0),...(o.words===false?[]:[text('bw',80,y+10,`${b} ${n}`,9),text('hw',C[0]+4,y-h*u*.2,`${h} ${n}`,9,'red',{at:'start'})])];};
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Make a triangle of 30 cm². Base is 10, slide the height.',min:2,max:12,start:3,goal:6,pic:h=>[...T(10,h,3,6,{rect:true,words:false}),text('n',80,52+h*3,`10 × ${h} ÷ 2 = ${5*h} cm²`,9)],off:h=>`${5*h} cm². We need 30.`,after:'A 6 cm height: half of 10 × 6 is 30 cm².',hint:'Half of 10 × height is 30.'},
  {k:'slide',say:'Now slide the top corner. Watch the area.',min:0,max:10,start:2,goal:8,pic:a=>[...T(10,6,a,7,{words:false}),text('n',80,86,`top at ${a}, area 30 cm²`,9)],off:()=>'Slide until the top is 8 along. Keep an eye on the area.',after:'The area never changes: same base, same height.',hint:'Move it to 8.'},
  {k:'type',say:'Find the area of this triangle.',pic:T(14,9,5,6),answer:'63',unit:'cm²',wrong:{'126':'That is the rectangle. Halve it.','23':'Multiply, then halve.'},then:[...T(14,9,5,6,{rect:true}),text('n',80,88,'63 cm²',9,'red')],after:'14 × 9 ÷ 2 = 63 cm².',hint:'Base × height ÷ 2.'},
  {k:'choose',story:'Ravi says a triangle with base 10 cm and height 4 cm has area 40 cm².',say:'What went wrong?',pic:T(10,4,3,9),options:[{t:'He did not halve the rectangle',ok:true},{t:'He should add 10 and 4',why:'Adding gives a length, not an area.'},{t:'He should square the base',why:'The height is 4, not 10.'}],then:T(10,4,3,9,{rect:true}),after:'40 cm² is the rectangle. The triangle is 20 cm².',hint:'Picture the rectangle round it.'},
  {k:'drag',say:'Which working gives this area?',pic:[...T(12,7,4,5).map(s=>({...s,y:s.y-6,...('y2' in s?{y2:s.y2-6}:{})})),box('z',80,81,46,14,'pale','',{flat:true,line:true}),box('a',24,70,40,13,'yellow','12 × 7 ÷ 2',{size:7}),box('b',24,86,40,8,'pink','12 × 7',{size:6.5}),box('c',136,78,40,13,'sky','12 + 7',{size:8})],move:['a','b','c'],into:{z:['a']},wrong:'Think of the rectangle, then take half of it.',after:'12 × 7 ÷ 2 = 42 cm².',hint:'Half the rectangle.'},
  {k:'type',say:'Sides 17 and 10 slant. Base 21, height 8. What area?',pic:[...T(21,8,15,5),text('s1',59,37,'17 cm',9,'ink',{at:'end'}),text('s2',126,37,'10 cm',9,'ink',{at:'start'})],answer:'84',unit:'cm²',wrong:{'168':'Halve base times height.','105':'10 cm slants. The height is 8.','178':'Do not use a slanting side.'},after:'21 × 8 ÷ 2 = 84 cm². Slants are not needed.',hint:'Use the dashed line.'},
  {k:'choose',say:'Area 36 cm², base 9 cm. What is the height?',pic:T(9,8,3,7,{words:false}),options:[{t:'8 cm',ok:true},{t:'4 cm',why:'9 × 4 ÷ 2 is 18. That is only half of 36.'},{t:'27 cm',why:'Do not take 9 from 36. Double the area first.'}],then:T(9,8,3,7),after:'Double to 72, then ÷ 9 = 8 cm.',hint:'The rectangle is twice the triangle.'},
  {k:'type',say:'Find the area of this leaning triangle.',pic:[poly('t',[[30,70],[78,70],[118,22]],'orange'),...edge('e',[[30,70],[78,70],[118,22]],'ink',1.4),dash('x',78,70,118,70,'grey'),dash('h',118,22,118,70),square('q',118,70,90),text('b',54,82,'12 cm',9),text('h2',122,50,'12 cm',9,'red',{at:'start'})],answer:'72',unit:'cm²',wrong:{'144':'Halve base times height.','24':'12 + 12 is a length.','132':'Use only the base of the triangle: 12 cm.'},after:'12 × 12 ÷ 2 = 72 cm².',hint:'Base 12, height 12.'},
  {k:'many',say:'Tap every triangle with area 36 m².',cards:['base 9 m, height 8 m','base 12 m, height 6 m','base 9 m, height 4 m','base 72 m, height 1 m','base 6 m, height 6 m'],ok:[0,1,3],wrong:{2:'9 × 4 halved is 18.',4:'6 × 6 halved is 18.'},after:'Base × height must be 72.',hint:'Halve each product.'},
  {k:'type',story:'A triangular garden has base 25 m and height 16 m. Turf costs $3 a m².',say:'How much does the turf cost, in dollars?',pic:T(25,16,8,3.6,{unit:'m'}),answer:'600',wrong:{'1200':'Halve the rectangle before paying.','200':'That is the area. Now multiply by $3.'},after:'25 × 16 ÷ 2 = 200 m², and 200 × $3 = $600.',hint:'Area first, then cost.'},
 ],
};
export default lesson;
