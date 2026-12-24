import {box,dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {BLUE,GOLD,iso,isoBox,isoDots,seg,type Pt} from './shared-solids';

/**
 * Draw cubes in 3D. The idea: on isometric dot paper each direction has its own way to go (up right, up left, straight up), and one gap is one unit in all three.
 * What children get wrong: they draw flat straight-across edges, or count dots instead of gaps.
 */
const U=11,OX=80,OY=82;
const paper:Picture=isoDots(OX,OY,U,6,6,7);
/** A cuboid on the paper, moved `c` dot columns across. */
const draw=(L:number,D:number,H:number,c=0):Picture=>[...paper,...isoBox('b',OX+c*U*.866,OY,U,L,D,H)];
const P=iso(OX,OY,U);
/** One thick edge of the box, to talk about. */
const edge=(id:string,a:Pt,b:Pt,fill:'red'|'green'|'orange')=>seg(id,a,b,fill,2);
const gaps=(n:number):Picture=>{const p=iso(54,74,U);return [...isoDots(54,74,U,1,6,6),...Array.from({length:n},(_,i)=>edge('g'+i,p(i,0,0),p(i+1,0,0),i%2?'orange':'red')),...Array.from({length:n+1},(_,i)=>dot('gd'+i,...p(i,0,0),1.8,'ink'))];};
const three:Picture=[...paper,...isoBox('b',OX,OY,U,3,3,3),edge('e1',P(0,0,0),P(3,0,0),'red'),edge('e2',P(0,0,0),P(0,3,0),'green'),edge('e3',P(0,0,0),P(0,0,3),'orange')];
const flat:Picture=[...paper,box('f',80,54,45,26,'sky',undefined,{flat:true,line:true})];
/** Two boxes side by side, with letters. */
const pair=(a:[number,number,number],b:[number,number,number]):Picture=>[...isoBox('a',38,72,11,...a,BLUE),...isoBox('b',122,72,11,...b,GOLD),text('ta',38,86,'A',9),text('tb',122,86,'B',9)];

/** The rest of the cube edges on the other two faces of the 4 by 2 by 3 box. */
const cubeLines=(p:(i:number,j:number,k:number)=>Pt):Picture=>[seg('j1',p(0,1,0),p(0,1,3),'ink',.9),seg('jk1',p(0,0,1),p(0,2,1),'ink',.9),seg('jk2',p(0,0,2),p(0,2,2),'ink',.9),seg('tj',p(0,1,3),p(4,1,3),'ink',.9),...[1,2,3].map(i=>seg('ti'+i,p(i,0,3),p(i,2,3),'ink',.9))];
const lesson:FlowLesson={
 can:'draw cubes and cuboids on isometric dot paper',
 beats:[
  {k:'slide',say:'Slide to make the right edge 4 gaps long.',min:1,max:5,start:1,goal:4,pic:v=>[...draw(v,2,2,-1),edge('e',iso(OX-U*.866,OY,U)(0,0,0),iso(OX-U*.866,OY,U)(v,0,0),'red')],off:v=>`That edge is ${v} gaps. We need 4.`,after:'Length goes up to the right, dot to dot.',hint:'Count the spaces between dots along the red edge.'},
  {k:'slide',say:'Now make the depth 3 gaps, going up left.',min:1,max:4,start:1,goal:3,pic:v=>[...draw(3,v,2,0),edge('e',P(0,0,0),P(0,v,0),'green')],off:v=>`The depth is ${v}. We need 3.`,after:'Depth goes up to the left. One gap is still 1 unit.',hint:'Count along the green edge.'},
  {k:'slide',say:'Make it a cube: give it the right height.',min:1,max:4,start:1,goal:3,pic:v=>[...draw(3,3,v),edge('e1',P(0,0,0),P(3,0,0),'red'),edge('e2',P(0,0,0),P(0,3,0),'green'),edge('e3',P(0,0,0),P(0,0,v),'orange')],off:v=>`Height ${v}, but the other edges are 3.`,after:'A cube: 3 gaps up right, 3 up left, 3 straight up.',hint:'Every edge of a cube is the same length.'},
  {k:'tap',say:'Tap the dot on an edge that goes straight up.',pic:[...draw(4,2,3,-1),...([['x',2,0,0,'A'],['y',0,1,0,'B'],['z',0,0,1.5,'C']] as const).map(([id,i,j,k,t])=>dot(id,...iso(OX-U*.866,OY,U)(i,j,k),5,'white',t))],hit:['x','y','z'],ok:['z'],wrong:{x:'That edge climbs to the right.',y:'That edge climbs to the left.'},after:'Height is drawn straight up, just as it stands.',hint:'Which edge does not slant at all?'},
  {k:'choose',say:'How long is this line, in units?',pic:gaps(4),options:[{t:'4',ok:true},{t:'5',why:'You counted dots. Count the jumps between them.'},{t:'3',why:'Count every coloured jump, starting at the first dot.'}],after:'5 dots, but only 4 gaps. The line is 4 units.',hint:'Count the coloured pieces.'},
  {k:'choose',say:'Which drawing is a cube?',pic:pair([3,2,2],[2,2,2]),options:[{t:'B',ok:true},{t:'A',why:'Compare its right edge with its left edge. Are they the same?'},{t:'Both',why:'Look at A again. Is every edge the same length?'}],after:'Every edge of B is the same length. A is longer to the right.',hint:'A cube has all edges equal.'},
  {k:'type',say:'How many unit cubes make this cuboid?',pic:draw(4,2,3,-1),answer:'24',wrong:{'9':'Do not add the edges. Count one layer, then layers.','8':'That is one layer. It is 3 units high.','26':'Count cubes, not faces on show.'},then:[...draw(4,2,3,-1),...[1,2].map(k=>seg('k'+k,iso(OX-U*.866,OY,U)(0,0,k),iso(OX-U*.866,OY,U)(4,0,k),'ink',.9)),...[1,2,3].map(i=>seg('i'+i,iso(OX-U*.866,OY,U)(i,0,0),iso(OX-U*.866,OY,U)(i,0,3),'ink',.9)),...cubeLines(iso(OX-U*.866,OY,U))],after:'4 by 2 is 8 in a layer, and 3 layers make 24.',hint:'Read the three edges from the dots.'},
  {k:'choose',story:'Mei draws the bottom edges of her box straight across the dot paper.',say:'What should she change?',pic:flat,options:[{t:'Slant them, one up left, one up right',ok:true},{t:'Make them longer',why:'Longer flat lines still look flat.'},{t:'Colour in the shape',why:'Colour does not show depth.'}],then:draw(3,2,2),after:'Slanting edges let you see the front, the side and the top.',hint:'Are any two dots side by side on this paper?'},
  {k:'choose',say:'On dot paper, which three faces can you see?',pic:draw(3,3,3),options:[{t:'Two sides and the top',ok:true},{t:'Front, back and top',why:'The back hides behind the front.'},{t:'Top, bottom and front',why:'The bottom is underneath. You cannot see it.'}],after:'Left side, right side and top. The other three hide.',hint:'Look at the three colours.'},
  {k:'type',say:'A cube has edges of 3 units. How many unit cubes?',pic:draw(3,3,3),answer:'27',wrong:{'9':'That is one layer of 3 by 3.','18':'Multiply 3 by 3, then by 3 again.'},after:'3 × 3 × 3 = 27.',hint:'One layer, then three layers.'},
 ],
 film:{scenes:[
  {say:'Aisha wants to draw a box that looks real.',pic:flat},
  {say:'This flat shape could be a door or a card. Where is the depth?',pic:flat,then:[...flat,text('q',128,30,'?',22,'orange')]},
  {say:'So she turns the box, so one corner points at her.',pic:paper,then:[...paper,seg('e3',P(0,0,0),P(0,0,3),'orange',2)]},
  {say:'One edge climbs up to the right.',pic:[...paper,edge('e3',P(0,0,0),P(0,0,3),'orange')],then:[...paper,edge('e3',P(0,0,0),P(0,0,3),'orange'),edge('e1',P(0,0,0),P(3,0,0),'red')]},
  {say:'Which way should the depth go?',pic:[...paper,edge('e3',P(0,0,0),P(0,0,3),'orange'),edge('e1',P(0,0,0),P(3,0,0),'red')],ask:{options:['Up to the left','Straight across'],ok:0,no:{1:'Look at the dots. No two of them sit side by side.'}}},
  {say:'Up to the left. Three ways, and one gap is always one unit.',pic:[...paper,edge('e3',P(0,0,0),P(0,0,3),'orange'),edge('e1',P(0,0,0),P(3,0,0),'red')],then:[...paper,edge('e1',P(0,0,0),P(3,0,0),'red'),edge('e2',P(0,0,0),P(0,3,0),'green'),edge('e3',P(0,0,0),P(0,0,3),'orange')]},
  {say:'Draw the matching edges, and a box stands up.',pic:[...paper,edge('e1',P(0,0,0),P(3,0,0),'red'),edge('e2',P(0,0,0),P(0,3,0),'green'),edge('e3',P(0,0,0),P(0,0,3),'orange')],then:three},
  {say:'Every coloured edge is three gaps long. What solid is this?',pic:three,ask:{options:['A cube','A flat hexagon'],ok:0,no:{1:'The outline has six sides, but it shows the faces of a solid.'}}},
  {say:'A cube! Now make it longer to the right. It becomes a cuboid.',pic:draw(3,3,3),then:draw(4,3,3)},
  {say:'Remember: straight up, up left, up right. Count gaps, not dots.',pic:gaps(1),then:gaps(5)},
 ]},
};
export default lesson;
