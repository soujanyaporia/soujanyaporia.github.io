import {box,grid,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {BLUE,GOLD,cubes,dims,midX,midY,solid} from './shared-solids';

/**
 * Back to the edge. The idea: a square root asks "which side makes a square this big?", a cube root asks the same of a cube.
 * What children get wrong: they halve for the square root and divide by 3 for the cube root.
 */
const square=(n:number,label=true):Picture=>{const c=Math.min(9,66/n),x=60-n*c/2,y=40-n*c/2;return [...grid('g',x,y,c,n,n),text('s',60,y+n*c+10,label?`side ${n}`:'side ?',9),text('n',128,40,String(n*n),18,'blue'),text('nw',128,52,'squares',8,'blue')];};
const cube=(n:number,u=54/(1.4*n),note=true):Picture=>[...cubes('c',midX(note?60:80,u,n,n),midY(45,u,n,n),u,n,n,n,{tone:(_i,_d,k)=>k%2?GOLD:BLUE}),...(note?[text('n',134,40,String(n*n*n),18,'blue'),text('nw',134,52,'cubes',8,'blue')]:[])];
const smooth=(e:string,v:string):Picture=>[...solid('s',36,70,44,44,22,17),...dims('s',36,70,44,44,22,17,[e,e,e],9),text('v',128,26,v,11,'blue')];
const flat=(side:string,area:string):Picture=>[box('q',80,42,60,60,'sky',area,{size:11,line:true,flat:true}),text('a',80,84,side,9),text('b',45,45,side,9,'ink',{at:'end'})];
const pair=(a:string,b:string):Picture=>[box('a',40,45,50,30,'sky',a,{size:13}),text('ar',80,49,'⇄',16),box('b',120,45,50,30,'yellow',b,{size:13})];

const lesson:FlowLesson={
 can:'find the side of a square or the edge of a cube with a root',
 beats:[
  {k:'slide',say:'Make a square out of exactly 49 little squares.',min:2,max:9,start:3,goal:7,pic:v=>square(v),off:v=>`Side ${v} uses ${v*v} squares. We want 49.`,after:'Side 7, because 7 × 7 = 49. We write √49 = 7.',hint:'The side times itself must be 49.'},
  {k:'slide',say:'Now build a cube from exactly 64 small cubes.',min:2,max:5,start:2,goal:4,pic:v=>cube(v),off:v=>`Edge ${v} uses ${v*v*v} cubes. We want 64.`,after:'Edge 4, because 4 × 4 × 4 = 64. We write ∛64 = 4.',hint:'The edge is used three times.'},
  {k:'type',say:'A square has area 36 cm². How long is a side?',pic:flat('?','36 cm²'),answer:'6',unit:'cm',wrong:{'18':'18 × 18 is far more than 36.','9':'9 × 9 is 81, not 36.'},then:flat('6 cm','36 cm²'),after:'6 × 6 = 36, so √36 = 6.',hint:'What number times itself is 36?'},
  {k:'choose',story:'Ben says the edge of a 27 cm³ cube is 27 ÷ 3 = 9 cm.',say:'Is Ben right?',pic:smooth('?','27 cm³'),options:[{t:'No, it is 3 cm',ok:true},{t:'Yes, 9 cm',why:'A 9 cm cube would hold 9 × 9 × 9. That is huge.'},{t:'No, it is 6 cm',why:'6 × 6 × 6 is 216.'}],then:cube(3),after:'3 × 3 × 3 = 27. A cube root is not dividing by 3.',hint:'Which number, used three times, makes 27?'},
  {k:'type',say:'Find the edge of this cube.',pic:smooth('?','125 cm³'),answer:'5',unit:'cm',wrong:{'25':'25 × 25 × 25 is far more than 125.','41':'Do not divide by 3.'},then:smooth('5 cm','125 cm³'),after:'5 × 5 × 5 = 125, so ∛125 = 5.',hint:'Try 4, then 5.'},
  {k:'tap',say:'Tap the number that is both a square and a cube.',pic:[box('a',30,45,38,38,'sky','36',{size:14}),box('b',80,45,38,38,'yellow','64',{size:14}),box('c',130,45,38,38,'pink','27',{size:14})],hit:['a','b','c'],ok:['b'],wrong:{a:'36 is 6 × 6, but no cube edge gives 36.',c:'27 is a cube, but no square side gives 27.'},after:'64 = 8 × 8 and 4 × 4 × 4.',hint:'Test squares and cubes for each.'},
  {k:'type',say:'What is √81?',pic:flat('?','81'),answer:'9',wrong:{'40.5':'A square root is not half.','27':'Which number times itself is 81?'},then:flat('9','81'),after:'9 × 9 = 81.',hint:'Think of your times tables.'},
  {k:'type',say:'What is ∛216?',pic:smooth('?','216'),answer:'6',wrong:{'72':'A cube root is not a third.','36':'36 is 6 × 6. What edge is used three times?'},then:smooth('6','216'),after:'6 × 6 × 6 = 216.',hint:'Try 5, then 6.'},
  {k:'many',say:'Tap every true line.',cards:['√16 = 4','√100 = 50','∛8 = 2','∛1000 = 10','√1 = 2'],ok:[0,2,3],wrong:{1:'50 × 50 is 2500.',4:'1 × 1 is 1.'},after:'A root undoes a square or a cube.',hint:'Check by multiplying back.'},
  {k:'type',story:'A square floor at the void deck has area 144 m².',say:'How many metres of rope go around it?',pic:flat('?','144 m²'),answer:'48',unit:'m',wrong:{'12':'That is one side. There are 4.','36':'144 ÷ 4 shares out the area, not the edge.','576':'Find a side first with a square root.'},then:flat('12 m','144 m²'),after:'√144 = 12, and 4 sides make 48 m.',hint:'Find one side first.'},
  {k:'type',story:'A cube tank holds 8 litres.',say:'How long is each edge, in cm?',pic:smooth('?','8 ℓ'),answer:'20',unit:'cm',wrong:{'2':'2 cm holds only 8 cm³. Change litres first.','2666':'A cube root is not dividing by 3.'},then:smooth('20 cm','8 ℓ'),after:'8000 cm³, and 20 × 20 × 20 = 8000.',hint:'8 ℓ = 8000 cm³.'},
 ],
 film:{scenes:[
  {say:'Mei has twenty five small tiles. She wants them in one square.',pic:square(3,false),then:square(4,false)},
  {say:'Which side length will use exactly twenty five?',pic:square(4,false),ask:{options:['5','12'],ok:0,no:{1:'A side of twelve needs one hundred and forty four tiles.'}}},
  {say:'Five rows of five. The side is five.',pic:square(4,false),then:square(5)},
  {say:'We call this the square root of twenty five. It undoes squaring.',pic:pair('5','25'),then:pair('5','√25')},
  {say:'Now twenty seven small cubes, to make one big cube.',pic:cube(2),then:cube(3)},
  {say:'Twenty seven cubes: three by three by three. So its edge is three.',pic:cube(3),then:cube(3,11)},
  {say:'That is the cube root of twenty seven. It undoes cubing.',pic:pair('3','27'),then:pair('∛27','27')},
  {say:'Now what is the cube root of eight?',pic:smooth('?','8'),ask:{options:['2','4'],ok:0,no:{1:'Four used three times is sixty four.'}}},
  {say:'Two, because two times two times two is eight.',pic:smooth('?','8'),then:cube(2)},
  {say:'Remember: a root takes you back to the side.',pic:pair('6 × 6','36'),then:pair('√36','6')},
 ]},
};
export default lesson;
