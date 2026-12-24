import {box} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {net,poly,squares,type Face,type Pt} from './shared-solids';

/**
 * Fold up a net. The idea: a net is a solid opened out flat; folded up, every face finds its own place: none overlapping, none missing.
 * What children get wrong: they think any six squares make a cube.
 */
const PAINTS:Paint[]=['yellow','sky','lime','pink','orange','purple'];
const CROSS=squares([[0,0],[0,-1],[0,1],[0,2],[-1,0],[1,0]]);
const ROW=squares([[0,0],[1,0],[2,0],[3,0],[-1,0],[-2,0]]);
const FLAPS=squares([[0,0],[-1,0],[1,0],[2,0],[-1,1],[1,1]]);
const STEP=squares([[0,0],[-1,0],[1,0],[2,0],[-1,1],[1,-1]]);
const CUBOID:Face[]=[[0,0,2,1],[0,-1,2,1],[0,1,2,1],[0,2,2,1],[-1,0,1,1],[2,0,1,1]];
/** The folding net, always as large as the board allows, so the closed solid is easy to see. */
const fit=(p:Picture):Picture=>{const all=p.flatMap(q=>q.k==='poly'?q.pts:[]),xs=all.map(a=>a[0]),ys=all.map(a=>a[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys),k=Math.min(130/(r-l),70/(b-t));return p.map(q=>q.k==='poly'?{...q,pts:q.pts.map(([x,y])=>[80+(x-(l+r)/2)*k,45+(y-(t+b)/2)*k] as Pt)}:q);};
const cross=(d:number):Picture=>fit(net('c',CROSS,d,0,0,20,PAINTS));
const row=(d:number):Picture=>fit(net('r',ROW,d,0,0,20,PAINTS));
const flaps=(d:number):Picture=>fit(net('g',FLAPS,d,0,0,20,PAINTS));
const step=(d:number):Picture=>fit(net('s',STEP,d,0,0,20,PAINTS));
const cuboid=(d:number):Picture=>fit(net('u',CUBOID,d,0,0,20,PAINTS));
/** A net drawn flat, seen straight on, centred at cx, cy. */
const flat=(id:string,faces:Face[],cx:number,cy:number,u:number,fill:Paint='sky'):Picture=>{const x0=Math.min(...faces.map(f=>f[0])),x1=Math.max(...faces.map(f=>f[0]+f[2])),y0=Math.min(...faces.map(f=>f[1])),y1=Math.max(...faces.map(f=>f[1]+f[3]));return faces.map(([x,y,w,h],i)=>{const a=cx+(x-(x0+x1)/2)*u,b=cy-(y-(y0+y1)/2)*u;return poly(id+i,[[a,b],[a+w*u,b],[a+w*u,b-h*u],[a,b-h*u]],fill);});};
const tag=(id:string,x:number,y:number,t:string)=>box(id,x,y,13,11,'white',t,{line:true,size:8});
const three:Picture=[...flat('r',ROW,80,14,13,'pink'),...flat('c',CROSS,40,55,11,'sky'),...flat('g',FLAPS,116,54,12,'lime'),tag('A',80,29,'A'),tag('B',40,84,'B'),tag('C',116,74,'C')];
const prismNet:Picture=[...[0,1,2].map(i=>poly('r'+i,[[47+i*22,28],[69+i*22,28],[69+i*22,62],[47+i*22,62]],i%2?'yellow':'sky')),poly('t1',[[69,28],[91,28],[80,9]],'lime'),poly('t2',[[69,62],[91,62],[80,81]],'lime')];
const pyrNet:Picture=[poly('q',[[64,29],[96,29],[96,61],[64,61]],'yellow'),poly('a',[[64,29],[96,29],[80,4]],'orange'),poly('b',[[96,29],[96,61],[121,45]],'orange'),poly('c',[[96,61],[64,61],[80,86]],'orange'),poly('d',[[64,61],[64,29],[39,45]],'orange')];

const lesson:FlowLesson={
 can:'tell whether a net will fold up into a solid',
 beats:[
  {k:'slide',say:'Slide to fold the flat shape up.',min:0,max:90,step:5,start:0,goal:90,pic:cross,off:()=>'Keep folding until it closes.',after:'6 squares became 6 faces. Nothing overlaps and nothing is missing.',hint:'Slide right to the end.'},
  {k:'slide',say:'Six squares in a row. Fold them up.',min:0,max:90,step:5,start:0,goal:90,pic:row,off:()=>'Fold all the way.',after:'Squares landed on top of each other, and two sides stayed open.',hint:'Slide to the end and look.'},
  {k:'slide',say:'Fold this one. Watch the two little flaps.',min:0,max:90,step:5,start:0,goal:90,pic:flaps,off:()=>'Fold all the way.',after:'Both flaps went to the same side. The other side is open.',hint:'Slide to the end.'},
  {k:'choose',story:'Ben says, “Any 6 squares joined up will fold into a cube.”',say:'Is Ben right?',pic:flat('r',ROW,80,45,23,'pink'),options:[{t:'No, some overlap',ok:true},{t:'Yes, a cube needs 6',why:'You folded 6 in a row. Did it close?'},{t:'Only if they are big',why:'Size does not change where the squares land.'}],then:row(90),after:'6 is needed, but their places matter too.',hint:'Remember the row of six.'},
  {k:'tap',say:'Tap the net that folds into a cube.',pic:three,hit:['A','B','C'],ok:['B'],wrong:{A:'A long row wraps round and overlaps itself.',C:'Its two flaps are on the same side. Where do they land?'},then:cross(90),after:'B has a flap on each side of the row of squares.',hint:'You need a top and a bottom.'},
  {k:'choose',say:'This one looks odd. Will it make a cube?',pic:flat('s',STEP,80,45,23,'lime'),options:[{t:'Yes',ok:true},{t:'No, flaps must be level',why:'They need only be on opposite sides of the row.'},{t:'No, it is not a cross',why:'A cross is not the only net. Picture it folding.'}],then:step(90),after:'One flap on top, one below: it closes.',hint:'Which side of the row is each flap on?'},
  {k:'slide',say:'Fold this net. What solid do you get?',min:0,max:90,step:5,start:0,goal:90,pic:cuboid,off:()=>'Fold all the way.',after:'Rectangles and two squares closed into a cuboid.',hint:'Slide to the end.'},
  {k:'choose',say:'What will this net fold into?',pic:prismNet,options:[{t:'Triangular prism',ok:true},{t:'Square pyramid',why:'A square pyramid has a square. There is none here.'},{t:'Cuboid',why:'A cuboid has no triangle faces.'}],after:'2 triangles and 3 rectangles: a triangular prism.',hint:'Count the triangles and rectangles.'},
  {k:'choose',say:'And this one?',pic:pyrNet,options:[{t:'Square pyramid',ok:true},{t:'Triangular prism',why:'A prism has only 2 triangles. Count these.'},{t:'Cube',why:'A cube is made of 6 squares.'}],after:'The 4 triangles meet at one tip above the square.',hint:'Lift the triangles up in your head.'},
  {k:'type',say:'How many triangles does a square pyramid net need?',pic:[poly('q',[[58,23],[102,23],[102,67],[58,67]],'yellow')],answer:'4',wrong:{'5':'5 is all the faces, and one is the square.','3':'One triangle goes on each side of the square.'},then:pyrNet,after:'One for each side of the square.',hint:'How many sides has the base?'},
  {k:'many',say:'Tap what a good net must do.',cards:['Have every face','Fold with no overlap','Be one straight row','Close with no gap'],ok:[0,1,3],wrong:{2:'A straight row of 6 squares does not make a cube.'},after:'Every face, no overlap, no gap.',hint:'Think of the gift box.'},
 ],
 film:{scenes:[
  {say:'Mei opens a gift box carefully, and lays it flat.',pic:cross(90),then:cross(0)},
  {say:'This flat shape is called a net of the box.',pic:cross(0)},
  {say:'Fold it back up. Every square finds its own place.',pic:cross(0),then:cross(90)},
  {say:'Her brother Jun cuts six squares in one long row.',pic:row(0)},
  {say:'Six squares. Will they make a cube?',pic:row(0),ask:{options:['No','Yes'],ok:0,no:{1:'Think of wrapping a long strip round. Where does the fifth square go?'}}},
  {say:'No. The end squares land on others, and two sides stay open.',pic:row(0),then:row(90)},
  {say:'So move two squares. One on each side of a row of four.',pic:row(0),then:flat('s',STEP,80,45,20)},
  {say:'Will this one close?',pic:step(0),ask:{options:['Yes','No'],ok:0,no:{1:'Four squares go round. One flap makes the top, one the bottom.'}}},
  {say:'Yes. Four squares go round, and the flaps close the two ends.',pic:step(0),then:step(90)},
  {say:'Remember: a net needs every face, with no overlap and no gap.',pic:cross(90),then:cross(0)},
 ]},
};
export default lesson;
