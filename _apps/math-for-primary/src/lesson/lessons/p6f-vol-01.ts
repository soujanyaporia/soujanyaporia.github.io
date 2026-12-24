import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-vol-03';
import {BLUE,GOLD,cubes,scaled,midX,midY,type CubeOpts} from './shared-solids';

/**
 * Volume of a cuboid, P6 foundation. The idea: one layer, times the number of layers.
 * What children get wrong: they add the edges, or stop after one face.
 */
const stripes:CubeOpts['tone']=(_i,_d,k)=>k%2?GOLD:BLUE;
const block=(L:number,D:number,H:number,u:number,o:CubeOpts={}):Picture=>cubes('c',midX(80,u,L,D),midY(45,u,D,H,o.lift),u,L,D,H,{tone:stripes,...o});
const plain=scaled;
const count=(n:number):Picture=>[text('n',139,44,String(n),18),text('nw',139,56,'cubes',8)];

const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide until one layer has 40 cubes.',min:2,max:10,start:3,goal:8,pic:v=>[...cubes('c',midX(80,9,v,5),72,9,v,5,1),text('n',80,26,`${5*v} cubes`,13)],off:v=>`${5*v} cubes. We want 40.`,after:'8 along and 5 back: 40 cubes in a layer.',hint:'Each step adds 5 cubes.'},
  {k:'slide',say:'Now make the volume 160 cm³.',min:1,max:5,start:1,goal:4,pic:v=>[...cubes('c',midX(58,9,8,5),84,9,8,5,v,{tone:stripes}),...count(40*v)],off:v=>`${40*v} cubes. We want 160.`,after:'4 layers of 40 make 160 cm³.',hint:'Each layer is 40.'},
  {k:'type',say:'Each cube is 1 cm³. Find the volume.',pic:block(6,4,3,10),answer:'72',unit:'cm³',wrong:{'13':'Do not add the edges.','24':'That is one layer. There are 3.'},then:block(6,4,3,10,{lift:6}),after:'24 in a layer, 3 layers: 72 cm³.',hint:'6 × 4 first.'},
  {k:'type',say:'Find the volume of this cuboid.',pic:plain('12 cm','5 cm','4 cm'),answer:'240',unit:'cm³',wrong:{'21':'That adds the edges.','60':'12 × 5 is one layer. Now use the height.','48':'You missed the breadth.'},after:'12 × 5 × 4 = 240 cm³.',hint:'One layer is 12 × 5.'},
  {k:'choose',story:'Ravi says a 4 cm cube has a volume of 4 × 3 = 12 cm³.',say:'What is the right volume?',pic:block(4,4,4,10),options:[{t:'64 cm³',ok:true},{t:'12 cm³',why:'12 cubes would not even cover the floor, which needs 16.'},{t:'16 cm³',why:'16 fills one layer. How many layers?'}],then:block(4,4,4,9,{lift:5}),after:'4 × 4 × 4 = 64 cm³.',hint:'How many cubes cover the floor?'},
  {k:'type',say:'A tissue box. What is its volume?',pic:plain('20 cm','10 cm','9 cm'),answer:'1800',unit:'cm³',wrong:{'39':'Multiply, do not add.','200':'That is one layer. It is 9 cm high.'},after:'20 × 10 × 9 = 1800 cm³.',hint:'20 × 10 is one layer.'},
  {k:'tap',say:'Tap the two boxes with the same volume.',pic:[box('a',30,45,44,38,'sky','4×5×6',{size:10}),box('b',80,45,44,38,'yellow','5×5×5',{size:10}),box('c',130,45,44,38,'pink','10×3×4',{size:10})],hit:['a','b','c'],ok:['a','c'],wrong:'Work out each one. 5 × 5 × 5 is 125.',after:'4 × 5 × 6 and 10 × 3 × 4 are both 120.',hint:'Multiply all three numbers.'},
  {k:'many',say:'Tap every cuboid with a volume of 60 cm³.',cards:['3×4×5','2×5×6','10×3×3','15×2×2','4×4×4'],ok:[0,1,3],wrong:{2:'10 × 3 × 3 is 90.',4:'4 × 4 × 4 is 64.'},after:'Different edges can give the same volume.',hint:'Multiply all three.'},
  {k:'type',story:'A planter box at the void deck is 50 cm long, 20 cm wide and 30 cm tall.',say:'How much soil fills it, in cm³?',pic:plain('50 cm','20 cm','30 cm'),answer:'30000',unit:'cm³',wrong:{'100':'Multiply the three edges.','1000':'That is the floor area. Use the height too.','3000':'Check your zeros: 1000 × 30.'},after:'50 × 20 × 30 = 30,000 cm³.',hint:'50 × 20 first.'},
  {k:'choose',say:'Double the height only. What happens to the volume?',pic:block(4,3,2,13),options:[{t:'It doubles',ok:true},{t:'It goes up by 2',why:'You get as many new layers as you had before.'},{t:'It becomes 8 times',why:'Only the height doubled. Length and breadth stayed.'}],then:block(4,3,4,11),after:'Twice as many layers, so twice the volume.',hint:'Think about the number of layers.'},
 ],
};
export default lesson;
