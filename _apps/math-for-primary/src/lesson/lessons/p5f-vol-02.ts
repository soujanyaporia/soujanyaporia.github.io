import {dot} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-vol-02';
import {iso,isoBox,isoDots,seg} from './shared-solids';

/**
 * Draw cubes in 3D, foundation. The idea: three directions on dot paper, and one gap is one unit in each.
 * What children get wrong: flat edges, and counting dots instead of gaps.
 */
const U=11,OX=80,OY=82,P=iso(OX,OY,U),paper:Picture=isoDots(OX,OY,U,6,6,7);
const draw=(L:number,D:number,H:number):Picture=>[...paper,...isoBox('b',OX,OY,U,L,D,H)];

const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide to draw an upright edge 3 gaps tall.',min:1,max:5,start:1,goal:3,pic:v=>[...paper,seg('e',P(0,0,0),P(0,0,v),'orange',2),dot('d',...P(0,0,v),2,'ink')],off:v=>`That is ${v} ${v===1?'gap':'gaps'}. We need 3.`,after:'Heights go straight up, dot to dot.',hint:'Count the spaces, not the dots.'},
  {k:'slide',say:'Now draw an edge 4 gaps long, up to the right.',min:1,max:5,start:1,goal:4,pic:v=>[...paper,seg('h',P(0,0,0),P(0,0,3),'orange',2),seg('e',P(0,0,0),P(v,0,0),'red',2),dot('d',...P(v,0,0),2,'ink')],off:v=>`That is ${v} ${v===1?'gap':'gaps'}. We need 4.`,after:'The length climbs to the right along the dots.',hint:'Count the spaces along the red edge.'},
  {k:'slide',say:'Slide the depth until this is 2 units deep.',min:1,max:4,start:4,goal:2,pic:v=>[...draw(4,v,3),seg('e',P(0,0,0),P(0,v,0),'green',2)],off:v=>`It is ${v} deep. We need 2.`,after:'Depth goes up to the left. This box is 4 by 2 by 3.',hint:'Count along the green edge.'},
  {k:'tap',say:'Tap the edge that goes up to the left.',pic:[...draw(3,2,3),dot('x',...P(1.5,0,0),5,'white','A'),dot('y',...P(0,1,0),5,'white','B'),dot('z',...P(0,0,1.5),5,'white','C')],hit:['x','y','z'],ok:['y'],wrong:{x:'That one climbs to the right.',z:'That one goes straight up.'},after:'Depth climbs to the left.',hint:'Start at the bottom corner and follow each edge.'},
  {k:'choose',say:'You drew the box. How many faces can you see?',pic:draw(3,2,2),options:[{t:'3',ok:true},{t:'6',why:'A box has 6, but some are round the back.'},{t:'1',why:'Count each colour.'}],after:'Two sides and the top. Three more are hidden.',hint:'Count the colours.'},
  {k:'type',say:'How many unit cubes make this cuboid?',pic:draw(3,2,2),answer:'12',wrong:{'7':'Multiply the edges, do not add them.','6':'That is one layer. It is 2 high.'},after:'3 by 2 is 6 in a layer, 2 layers: 12.',hint:'Count the gaps on each edge.'},
  {k:'type',say:'How many unit cubes make this cube?',pic:draw(2,2,2),answer:'8',wrong:{'6':'There are 4 in a layer, and 2 layers.','4':'That is one layer.'},after:'2 × 2 × 2 = 8.',hint:'Every edge is 2.'},
  {k:'choose',say:'Which three numbers describe this box?',pic:draw(4,3,2),options:[{t:'4 long, 3 deep, 2 high',ok:true},{t:'5 long, 4 deep, 3 high',why:'Those count dots. Count the gaps.'},{t:'3 long, 4 deep, 2 high',why:'Length goes up to the right here. Count that edge again.'}],after:'Length, depth and height, each read in its own direction.',hint:'Right edge, left edge, upright edge.'},
  {k:'type',say:'What is the volume of that box?',pic:draw(4,3,2),answer:'24',unit:'cubic units',wrong:{'9':'Multiply, do not add.','12':'That is one layer. There are 2.'},after:'4 × 3 × 2 = 24 unit cubes.',hint:'One layer is 4 by 3.'},
 ],
};
export default lesson;
