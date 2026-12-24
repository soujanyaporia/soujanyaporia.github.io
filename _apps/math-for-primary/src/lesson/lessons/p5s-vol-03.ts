import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {BLUE,GOLD,ORANGE,cubes,scaled,midX,midY,type CubeOpts} from './shared-solids';

/**
 * Volume of a cuboid. The idea: length times breadth is the cubes in one layer; the height says how many layers.
 * What children get wrong: they add the three edges.
 */
const stripes:CubeOpts['tone']=(_i,_d,k)=>k%2?GOLD:BLUE;
const layer=(v:number):Picture=>[...cubes('c',midX(80,11,v,4),70,11,v,4,1),text('n',80,26,`${4*v} cubes`,13)];
const tall=(h:number):Picture=>[...cubes('c',midX(56,12,6,4),82,12,6,4,h,{tone:stripes}),text('n',137,44,String(24*h),18),text('nw',137,56,'cubes',8)];
const plain=scaled;
const block=(L:number,D:number,H:number,u:number,o:CubeOpts={}):Picture=>cubes('c',midX(80,u,L,D),midY(45,u,D,H,o.lift),u,L,D,H,{tone:stripes,...o});

const lesson:FlowLesson={
 can:'find the volume of any cuboid from its length, breadth and height',
 beats:[
  {k:'slide',say:'Slide until one layer has 24 cubes.',min:1,max:8,start:2,goal:6,pic:layer,off:v=>`${4*v} cubes. We want 24.`,after:'6 along, 4 rows back: 6 × 4 = 24 in one layer.',hint:'Each step adds a slice of 4 cubes.'},
  {k:'slide',say:'Now build up until there are 72 cubes.',min:1,max:4,start:1,goal:3,pic:tall,off:v=>`${24*v} cubes. We want 72.`,after:'3 layers of 24: 6 × 4 × 3 = 72.',hint:'Every layer adds another 24.'},
  {k:'type',say:'Each cube is 1 cm³. Find the volume.',pic:block(5,3,4,11),answer:'60',unit:'cm³',wrong:{'12':'That adds the edges. How many are in one layer?','15':'That is one layer. There are 4 layers.'},then:block(5,3,4,10,{lift:5}),after:'5 × 3 = 15 in a layer, times 4 layers: 60 cm³.',hint:'Length times breadth gives one layer.'},
  {k:'choose',story:'Ben works out a cube with 5 cm edges: 5 × 3 = 15 cm³.',say:'What has he missed?',pic:block(5,5,5,9),options:[{t:'It is 5 × 5 × 5',ok:true},{t:'He should add 5 + 5 + 5',why:'That only measures along three edges. It does not fill the cube.'},{t:'Nothing',why:'15 cubes would fill just 3 rows of the bottom layer.'}],then:block(5,5,5,8,{lift:4}),after:'25 cubes in a layer, 5 layers: 125 cm³.',hint:'How many cubes are on the floor of this cube?'},
  {k:'type',say:'No cubes drawn now. What is the volume?',pic:plain('8 cm','3 cm','5 cm'),answer:'120',unit:'cm³',wrong:{'16':'Multiply the edges. Adding gives a length, not a space.','24':'That is one layer. It is 5 cm high.','29':'Multiply 8 by 3, then by the height.'},after:'8 × 3 × 5 = 120 cm³.',hint:'First find one layer: 8 × 3.'},
  {k:'tap',say:'Tap the two boxes with the same volume.',pic:[box('a',30,40,44,38,'sky','2×3×4',{size:10}),box('b',80,40,44,38,'yellow','3×3×3',{size:10}),box('c',130,40,44,38,'pink','6×2×2',{size:10})],hit:['a','b','c'],ok:['a','c'],wrong:'Work out each one. 3 × 3 × 3 is 27.',after:'2 × 3 × 4 and 6 × 2 × 2 are both 24.',hint:'Multiply all three numbers on each box.'},
  {k:'type',say:'A cube has 6 cm edges. What is its volume?',pic:plain('6 cm','6 cm','6 cm'),answer:'216',unit:'cm³',wrong:{'36':'That is just one layer.','18':'6 + 6 + 6 is not the space inside.','108':'6 layers of 36, not 3.'},after:'6 × 6 × 6 = 216 cm³.',hint:'36 cubes in a layer, and 6 layers.'},
  {k:'choose',say:'Which box holds the most?',pic:[...cubes('a',8,64,9,4,2,2,{tone:BLUE}),...cubes('b',62,64,9,3,3,2,{tone:GOLD}),...cubes('c',115,64,9,2,2,5,{tone:ORANGE}),text('ta',32,80,'A',9),text('tb',82,80,'B',9),text('tc',129,80,'C',9)],options:[{t:'C',ok:true},{t:'A',why:'A is long, but has 4 × 2 × 2 cubes. Compare C.'},{t:'B',why:'B has 3 × 3 × 2 cubes. Count C.'}],after:'A is 16, B is 18, C is 20. The tallest wins here.',hint:'Work out all three.'},
  {k:'type',story:'The pool at Mei’s condo is 10 m long, 6 m wide and 2 m deep.',say:'How many cubic metres of water fill it?',pic:plain('10 m','6 m','2 m'),answer:'120',unit:'m³',wrong:{'18':'Multiply, do not add.','60':'That is one layer, 1 m deep. The pool is 2 m deep.'},after:'10 × 6 × 2 = 120 m³.',hint:'One layer is 10 × 6.'},
  {k:'many',say:'Tap every cuboid with a volume of 36 cm³.',cards:['3×3×4','2×3×6','5×5×2','9×4×1','4×4×2'],ok:[0,1,3],wrong:{2:'5 × 5 × 2 is 50.',4:'4 × 4 × 2 is 32.'},after:'Many shapes, one volume.',hint:'Multiply the three edges.'},
 ],
 film:{scenes:[
  {say:'Siti has a big box. How many little cubes will fit inside?',pic:plain('7 cm','4 cm','5 cm')},
  {say:'Packing them one by one would take all day.',pic:plain('7 cm','4 cm','5 cm'),then:[...plain('7 cm','4 cm','5 cm'),...cubes('k',136,78,9,1,1,1,{tone:GOLD})]},
  {say:'So start with one row along the front. Seven cubes.',pic:block(7,4,1,10,{show:(_i,d)=>d===0}),then:block(7,4,1,10,{show:(_i,d)=>d===0})},
  {say:'The box is four cubes deep. So there are four rows.',pic:block(7,4,1,10,{show:(_i,d)=>d===0}),then:block(7,4,1,10)},
  {say:'How many cubes are in this first layer?',pic:block(7,4,1,10),ask:{options:['28','11','4'],ok:0,no:{1:'That adds seven and four. There are four rows of seven.',2:'Four is the number of rows. Each row has seven.'}}},
  {say:'Twenty eight. Seven times four.',pic:block(7,4,1,10),then:[...cubes('c',midX(62,10,7,4),66,10,7,4,1,{tone:stripes}),text('n',139,44,'28',18)]},
  {say:'The box is five cubes tall, so five layers go in.',pic:block(7,4,1,8),then:block(7,4,5,8)},
  {say:'How many cubes altogether?',pic:block(7,4,5,8),ask:{options:['140','33','16'],ok:0,no:{1:'That adds five to one layer. There are five whole layers.',2:'That adds the three edges. Think of five layers of twenty eight.'}}},
  {say:'Five layers of twenty eight make one hundred and forty.',pic:block(7,4,5,8),then:[...cubes('c',midX(62,8,7,4),midY(45,8,4,5),8,7,4,5,{tone:stripes}),text('n',137,50,'140',18)]},
  {say:'Remember: length times breadth is one layer. Times height counts the layers.',pic:plain('length','breadth','height'),then:plain('7 cm','4 cm','5 cm')},
 ]},
};
export default lesson;
