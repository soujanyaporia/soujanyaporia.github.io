import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {BLUE,GOLD,cubes,midX,midY,type CubeOpts} from './shared-solids';

/**
 * Fill it with cubes. The idea: volume is the number of unit cubes, counted one whole layer at a time.
 * What children get wrong: they count only the cubes (or little squares) they can see.
 */
const stripes:CubeOpts['tone']=(_i,_d,k)=>k%2?GOLD:BLUE;
/** A block in the middle of the board (or of the part left of a number). */
const block=(L:number,D:number,H:number,u:number,cx=80,cy=45,o:CubeOpts={}):Picture=>cubes('c',midX(cx,u,L,D),midY(cy,u,D,H,o.lift),u,L,D,H,{tone:stripes,...o});
const count=(n:number,w='cubes'):Picture=>[text('n',134,46,String(n),18),text('nw',134,58,w,8)];
/** A floor of 4 by 3, filled cube by cube from the back row, with its outline showing. */
const floor=(v:number):Picture=>[...block(4,3,1,15,62,48,{show:(i,d)=>(2-d)*4+i<v}),...count(v,v===1?'cube':'cubes')];
const stack=(h:number):Picture=>[...cubes('c',midX(58,13,4,3),82,13,4,3,h,{tone:stripes}),...count(12*h)];
const apart=(v:number):Picture=>cubes('c',midX(80,13,3,3),midY(45,13,3,3,v),13,3,3,3,{tone:stripes,lift:v});
const stairs=(o:CubeOpts={}):Picture=>block(3,2,3,16,80,45,{show:(i,_d,k)=>k<=i,...o});

const lesson:FlowLesson={
 can:'find a volume by counting cubes one layer at a time',
 beats:[
  {k:'slide',say:'Slide to cover the whole floor with 1 cm cubes.',min:1,max:12,start:1,goal:12,pic:floor,off:v=>`${v} so far. There is still bare floor.`,after:'3 rows of 4 make one layer of 12 cubes.',hint:'Keep going until no gap is left.'},
  {k:'slide',say:'Now stack layers until there are 36 cubes.',min:1,max:4,start:1,goal:3,pic:stack,off:v=>v<3?`${12*v} cubes. Add more layers.`:`${12*v} cubes. That is too many.`,after:'3 layers of 12 make 36 cubes. The volume is 36 cm³.',hint:'Each layer adds 12 cubes.'},
  {k:'slide',say:'Some cubes are hiding. Pull the layers apart.',min:0,max:8,start:0,goal:8,pic:apart,off:()=>'Pull them all the way apart.',after:'Every layer has 9 cubes, even the ones you could not see inside.',hint:'Slide right to the end.'},
  {k:'choose',story:'Jun counts the little squares he can see and says the volume is 26 cm³.',say:'What is wrong?',pic:block(4,3,2,15),options:[{t:'He counted faces, not cubes',ok:true},{t:'He should count more squares',why:'A square is flat. Volume is about the cubes that fill the block.'},{t:'Nothing is wrong',why:'One corner cube shows 3 squares. Did he count it 3 times?'}],then:block(4,3,2,13,80,45,{lift:9}),after:'2 layers of 12 cubes, so the volume is 24 cm³.',hint:'Look at a corner cube. How many of its squares can you see?'},
  {k:'type',say:'Each cube is 1 cm³. What is the volume?',pic:block(3,2,3,16),answer:'18',unit:'cm³',wrong:{'21':'You counted the little squares. Count cubes, one layer at a time.','6':'That is one layer. How many layers are there?','8':'Do not add the edges. Count the cubes in a layer first.'},then:block(3,2,3,14,80,45,{lift:6}),after:'6 cubes in a layer, 3 layers: 18 cm³.',hint:'Count the top layer, then count the layers.'},
  {k:'type',say:'Some are under the steps. How many cubes altogether?',pic:stairs(),answer:'12',wrong:{'6':'There are cubes under the top ones too.','18':'This solid has steps. Some corners are empty.','9':'Count both rows, the front and the back.'},after:'The layers hold 6, 4 and 2 cubes. That makes 12.',hint:'Count layer by layer from the bottom.',then:stairs({lift:7})},
  {k:'type',say:'A big cube, 3 cubes on every edge. How many small cubes?',pic:block(3,3,3,15),answer:'27',wrong:{'9':'That is one layer. There are 3 layers.','19':'Those are only the cubes you can see. Some hide inside.','54':'You counted the little squares on all sides.'},then:block(3,3,3,13,80,45,{lift:8}),after:'3 layers of 9 cubes make 27.',hint:'How many cubes are in one layer?'},
  {k:'many',say:'Tap every solid with a volume of 24 cm³.',cards:['4 layers of 6','3 layers of 8','2 layers of 10','6 layers of 4','2 layers of 14'],ok:[0,1,3],wrong:{2:'2 tens make 20 cubes.',4:'2 layers of 14 make 28 cubes.'},after:'Different shapes can have the same volume.',hint:'Cubes in a layer, times the number of layers.'},
  {k:'choose',say:'Which would you measure in cubic metres?',options:[{t:'A swimming pool',ok:true},{t:'A dice',why:'A dice is tiny. One cubic metre is as big as a huge box.'},{t:'An eraser',why:'An eraser is much smaller than one metre.'}],pic:[box('a',48,48,46,42,'sky','1 m³',{size:12}),box('b',116,65,8,8,'yellow'),text('t',116,80,'1 cm³',9)],after:'Cubic metres for big spaces, cubic centimetres for small things.',hint:'Think of something much bigger than you.'},
  {k:'type',story:'Siti packs sugar cubes into a tin. One layer has 6 rows of 4.',say:'She packs 2 layers. How many sugar cubes?',pic:block(6,4,2,12,80,45),answer:'48',wrong:{'24':'That is one layer only.','12':'Count rows of cubes, do not add the numbers.','26':'6 rows of 4 is 24 in a layer, not 6 and 4.'},after:'24 cubes in a layer, 2 layers: 48.',hint:'Find one layer first.'},
 ],
 film:{scenes:[
  {say:'Ravi wants to know how much space this block takes up.',pic:block(4,3,2,15)},
  {say:'Its little squares are only the skin. Space is filled by cubes.',pic:block(4,3,2,15),then:block(4,3,2,13,80,45,{lift:9})},
  {say:'Start with one small cube. Each edge is one centimetre. That is one cubic centimetre.',pic:[...block(1,1,1,28,80,45),text('t',80,82,'1 cm³',10)]},
  {say:'Lay cubes along the front. Then more rows behind.',pic:block(4,3,1,16,72,45,{show:(_i,d)=>d===0}),then:block(4,3,1,16,72,45)},
  {say:'How many cubes are in this one layer?',pic:block(4,3,1,16,72,45),ask:{options:['12','7','19'],ok:0,no:{1:'That is 4 and 3 added. There are 3 rows of 4.',2:'That counts little squares. Count the cubes.'}}},
  {say:'Twelve. Three rows of four.',pic:block(4,3,1,16,72,45),then:[...block(4,3,1,16,62,45),...count(12)]},
  {say:'Now put a second layer on top. And a third.',pic:[...block(4,3,2,13,58,45),...count(24)],then:[...block(4,3,3,13,58,45),...count(36)]},
  {say:'A fourth layer goes on. What is the volume now?',pic:[...block(4,3,4,12,62,45),text('n',134,48,'?',20)],ask:{options:['48','40','16'],ok:0,no:{1:'Each layer adds twelve, not four.',2:'That adds the layers to twelve. There are four lots of twelve.'}}},
  {say:'Four layers of twelve. Forty eight cubic centimetres.',pic:[...block(4,3,4,12,62,45),text('n',134,48,'?',20)],then:[...block(4,3,4,12,62,45),...count(48,'cm³')]},
  {say:'Remember: count one layer, then count the layers.',pic:block(4,3,3,13,80,45),then:block(4,3,3,12,80,45,{lift:7})},
 ]},
};
export default lesson;
