import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-vol-01';
import {BLUE,GOLD,cubes,midX,midY,type CubeOpts} from './shared-solids';

/**
 * Fill it with cubes, foundation. The idea: one layer, then how many layers.
 * What children get wrong: they count the little squares they can see instead of the cubes.
 */
const block=(L:number,D:number,H:number,u:number,o:CubeOpts={}):Picture=>cubes('c',midX(80,u,L,D),midY(45,u,D,H,o.lift),u,L,D,H,{tone:(_i,_d,k)=>k%2?GOLD:BLUE,...o});
const stack=(h:number):Picture=>[...cubes('c',midX(58,15,3,2),82,15,3,2,h,{tone:(_i,_d,k)=>k%2?GOLD:BLUE}),text('n',130,46,String(6*h),18),text('nw',130,58,'cubes',8)];

const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide to fill one layer of the crate.',min:1,max:10,start:1,goal:10,pic:v=>[...cubes('c',midX(62,15,5,2),58,15,5,2,1,{show:(i,d)=>(1-d)*5+i<v,tone:BLUE}),text('n',136,46,String(v),18),text('nw',136,58,v===1?'cube':'cubes',8)],off:v=>`${v} so far. The layer has gaps.`,after:'2 rows of 5 cubes. One layer is 10 cubes.',hint:'Fill both rows.'},
  {k:'slide',say:'Stack layers of 6 until you have 24 cubes.',min:1,max:4,start:1,goal:4,pic:stack,off:v=>`${6*v} cubes. We need 24.`,after:'4 layers of 6 cubes make 24 cubes.',hint:'6, 12, 18…'},
  {k:'slide',say:'Pull the layers apart. See inside.',min:0,max:8,start:0,goal:8,pic:v=>cubes('c',midX(80,14,3,2),midY(45,14,2,3,v),14,3,2,3,{lift:v,tone:(_i,_d,k)=>k%2?GOLD:BLUE}),off:()=>'Pull them all the way apart.',after:'Each layer has 6 cubes. The back ones are real too.',hint:'Slide right to the end.'},
  {k:'choose',story:'Ravi counts 12 little squares on this block and says the volume is 12 cm³.',say:'What is the volume really?',pic:block(2,2,2,20),options:[{t:'8 cm³',ok:true},{t:'12 cm³',why:'A corner cube shows 3 squares. That is 1 cube counted 3 times.'},{t:'6 cm³',why:'Look for 2 layers. How many cubes are in each?'}],then:block(2,2,2,18,{lift:12}),after:'2 layers of 4 cubes make 8 cm³.',hint:'Count cubes, layer by layer.'},
  {k:'type',say:'Each cube is 1 cm³. What is the volume?',pic:block(4,2,2,16),answer:'16',unit:'cm³',wrong:{'8':'That is one layer. There are 2.','20':'Those are the little squares you can see. Count cubes.'},then:block(4,2,2,15,{lift:9}),after:'8 cubes in a layer, 2 layers: 16 cm³.',hint:'Count one layer first.'},
  {k:'type',say:'What is the volume of this one, in cm³?',pic:block(3,3,2,16),answer:'18',unit:'cm³',wrong:{'9':'That is one layer. There are 2.','8':'Count the cubes, do not add the edges.'},then:block(3,3,2,15,{lift:9}),after:'9 cubes in a layer, 2 layers: 18 cm³.',hint:'One layer is 3 rows of 3.'},
  {k:'type',say:'How many cubes are in these steps?',pic:block(3,2,3,16,{show:(i,_d,k)=>k<=2-i}),answer:'12',wrong:{'6':'Count the cubes under the top ones too.','18':'Some corners are empty here.'},then:block(3,2,3,15,{show:(i,_d,k)=>k<=2-i,lift:7}),after:'6, then 4, then 2. That is 12 cubes.',hint:'Count layer by layer.'},
  {k:'many',say:'Tap every block with 18 cubes.',cards:['3 layers of 6','2 layers of 9','3 layers of 5','6 layers of 3','4 layers of 4'],ok:[0,1,3],wrong:{2:'3 fives are 15.',4:'4 fours are 16.'},after:'Different blocks can hold the same number of cubes.',hint:'Layers times cubes in a layer.'},
  {k:'type',story:'A stall stacks tofu cubes: 3 layers, each with 2 rows of 4.',say:'How many tofu cubes are there?',pic:block(4,2,3,15),answer:'24',wrong:{'8':'That is one layer.','9':'Multiply, do not add the numbers.'},after:'8 in a layer, 3 layers: 24.',hint:'One layer is 2 rows of 4.'},
 ],
};
export default lesson;
