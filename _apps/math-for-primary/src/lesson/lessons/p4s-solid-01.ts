import {dot,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,type Pt} from './shared-solids';

/**
 * Solids on paper. The idea: a drawing shows only some faces; the rest hide behind and are still there, so we draw hidden edges dashed.
 * What children get wrong: they count only what they can see, or draw only the front.
 */
type V=[number,number,number];
/** A solid turned by `deg` about its upright axis, seen a little from above. Faces are lists of corner numbers. */
const turn=(id:string,v:V[],f:number[][],deg:number,o:{s?:number;cx?:number;cy?:number;see?:number}={}):Picture=>{const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),k=o.s??26,cx=o.cx??80,cy=o.cy??47,paints:Paint[]=['sky','yellow','lime','pink','orange','purple'];
 const p=v.map(([X,Y,Z])=>{const x=X*c-Z*s,z=X*s+Z*c;return {at:[cx+x*k,cy-(Y*.9+z*.42)*k] as Pt,far:z*.9-Y*.42};});
 return f.map((q,i)=>({far:q.reduce((n,j)=>n+p[j].far,0)/q.length,shape:poly(id+i,q.map(j=>p[j].at),paints[i%6],{o:1-(o.see??0)*.55})})).sort((a,b)=>b.far-a.far).map(q=>q.shape);};
/** A box 1.6 by 1.2 by 1.2 about its middle. */
const BOX:V[]=[[-.9,-.55,-.6],[.9,-.55,-.6],[.9,.55,-.6],[-.9,.55,-.6],[-.9,-.55,.6],[.9,-.55,.6],[.9,.55,.6],[-.9,.55,.6]];
const SIDES=[[0,1,2,3],[1,5,6,2],[3,2,6,7],[0,4,7,3],[4,5,6,7],[0,1,5,4]];
const spin=(d:number):Picture=>turn('b',BOX,SIDES,d);

/** A cuboid drawn the usual way: front at the bottom left, depth up to the right. `dash` of the hidden edges from 0 to 1. */
const drawn=(x:number,y:number,w:number,h:number,dx:number,dy:number,dash=1,see=false,t:[Paint,Paint,Paint]=['sky','pale','blue']):Picture=>{const A:Pt=[x,y],B:Pt=[x+w,y],C:Pt=[x+w,y-h],D:Pt=[x,y-h],up=([a,b]:Pt):Pt=>[a+dx,b-dy],E=up(A),F=up(B),G=up(C),H=up(D),o=see?.3:1;
 return [poly('f',[A,B,C,D],t[0],{o}),poly('t',[D,C,G,H],t[1],{o}),poly('s',[B,F,G,C],t[2],{o}),
  ...([[A,B],[B,C],[C,D],[D,A],[D,H],[C,G],[B,F],[H,G],[G,F]] as [Pt,Pt][]).map(([a,b],i)=>seg('e'+i,a,b,'ink',1.1)),
  ...([[E,F],[E,H],[A,E]] as [Pt,Pt][]).map(([a,b],i)=>({...seg('h'+i,a,b,'red',1.1,true),o:dash}))];};
const cube=(dash=0):Picture=>drawn(52,74,40,40,19,16,dash);
const cuboid=(dash=0,see=false):Picture=>drawn(40,72,58,34,26,20,dash,see);
/** A square pyramid. */
const pyramid=(dash=1):Picture=>{const A:Pt=[46,76],B:Pt=[98,76],C:Pt=[118,58],D:Pt=[66,58],T:Pt=[82,10];return [poly('pf',[A,B,T],'yellow'),poly('ps',[B,C,T],'orange'),...([[A,B],[B,C],[A,T],[B,T],[C,T]] as [Pt,Pt][]).map(([a,b],i)=>seg('pe'+i,a,b,'ink',1.1)),...([[A,D],[D,C],[D,T]] as [Pt,Pt][]).map(([a,b],i)=>({...seg('ph'+i,a,b,'red',1.1,true),o:dash}))];};
/** A triangular prism. */
const prism=(dash=1):Picture=>{const A:Pt=[42,76],B:Pt=[88,76],T:Pt=[65,34],up=([a,b]:Pt):Pt=>[a+38,b-18],E=up(A),F=up(B),U=up(T);return [poly('qf',[A,B,T],'lime'),poly('qs',[B,F,U,T],'green'),...([[A,B],[B,T],[T,A],[B,F],[T,U],[F,U]] as [Pt,Pt][]).map(([a,b],i)=>seg('qe'+i,a,b,'ink',1.1)),...([[A,E],[E,F],[E,U]] as [Pt,Pt][]).map(([a,b],i)=>({...seg('qh'+i,a,b,'red',1.1,true),o:dash}))];};
const oval=(cx:number,cy:number,rx:number,ry:number):Pt[]=>Array.from({length:24},(_,i)=>[cx+rx*Math.cos(i/24*Math.PI*2),cy+ry*Math.sin(i/24*Math.PI*2)]);
const can=(cx=80,s=1,id='c'):Picture=>[poly(id+'b',[...oval(cx,70,22*s,8*s).slice(0,13),[cx-22*s,70-44*s],[cx+22*s,70-44*s]],'pink'),poly(id+'t',oval(cx,70-44*s,22*s,8*s),'pale')];
const cone=(cx=80,s=1):Picture=>[poly('n',[...oval(cx,70,22*s,8*s).slice(0,13),[cx,70-52*s]],'purple')];
const names=(a:string,b:string,c:string):Picture=>[text('n1',80,86,`${a} faces, ${b} edges, ${c}`,8)];

const lesson:FlowLesson={
 can:'read a drawing of a solid and count its hidden faces and edges',
 beats:[
  {k:'slide',say:'Turn the box. Find the faces hiding behind.',min:25,max:205,step:15,start:25,goal:205,pic:spin,off:()=>'Keep turning until you see right round the back.',after:'New colours appeared. There were faces behind all along.',hint:'Slide all the way to the end.'},
  {k:'slide',say:'Now make the box see-through, so hidden edges show.',min:0,max:10,start:0,goal:10,pic:v=>drawn(40,72,58,34,26,20,v/10,false).map(s=>['f','t','s'].includes(s.id)?{...s,o:1-v*.07}:s),off:()=>'Slide further to see through.',after:'Dashed red lines are the edges hidden behind.',hint:'Slide all the way.'},
  {k:'type',say:'You see 3 faces of this cube. How many has it?',pic:cube(0),answer:'6',wrong:{'3':'Those are only the ones in front. What is at the back and bottom?','4':'Think of top and bottom, front and back, left and right.'},then:cube(1),after:'6 faces: top and bottom, front and back, left and right.',hint:'Faces come in pairs.'},
  {k:'type',say:'You see 9 solid edges. How many are hidden?',pic:cube(0),answer:'3',wrong:{'12':'That is all the edges. How many are not drawn?','0':'Look behind. Some edges cannot be seen.','6':'Count again: a cube has 12 edges.'},then:cube(1),after:'12 edges in all: 9 you see, 3 hidden.',hint:'A cube has 12 edges.'},
  {k:'choose',story:'Ravi looks at this cuboid and says, “It has 3 faces.”',say:'What would you tell Ravi?',pic:cuboid(0),options:[{t:'It has 6. Three are hidden',ok:true},{t:'He is right',why:'Could a box with only 3 faces hold anything?'},{t:'It has 4',why:'Count in pairs: top and bottom, front and back, two sides.'}],then:cuboid(1,true),after:'The drawing shows 3 faces, but the solid has 6.',hint:'What is at the back of a box?'},
  {k:'tap',say:'Tap a dot that sits on a hidden edge.',pic:[...cuboid(1),dot('A',69,72,4.6,'white','A'),dot('B',85,52,4.6,'white','B'),dot('C',111,62,4.6,'white','C')],hit:['A','B','C'],ok:['B'],wrong:{A:'That edge is along the front. You can see it.',C:'That edge is on the right side. You can see it.'},after:'B is on a dashed edge, round the back.',hint:'Look for a dashed line.'},
  {k:'choose',say:'What is this solid called?',pic:pyramid(1),options:[{t:'Square pyramid',ok:true},{t:'Triangular prism',why:'A prism has two matching ends. This one has a tip.'},{t:'Cone',why:'A cone has a round base. This one has corners.'}],after:'A square base and one tip: a square pyramid.',hint:'Look at the bottom and the top.'},
  {k:'type',say:'How many faces does this square pyramid have?',pic:pyramid(1),answer:'5',wrong:{'2':'You see 2, but more are hidden.','4':'4 triangles, and do not forget the base.'},after:'4 triangles and 1 square: 5 faces.',hint:'Count the sides of the base, then add the base.'},
  {k:'choose',say:'Two matching triangle ends. Name this solid.',pic:prism(1),options:[{t:'Triangular prism',ok:true},{t:'Square pyramid',why:'A pyramid comes to one tip. This has two triangle ends.'},{t:'Cuboid',why:'A cuboid has rectangle faces all round.'}],after:'Triangle ends joined by rectangles: a triangular prism.',hint:'Look at the shape at each end.'},
  {k:'type',say:'How many faces does this prism have?',pic:prism(1),answer:'5',wrong:{'2':'Those are the ones drawn solid. Count the hidden ones.','6':'Count 2 triangles, then the flat sides between them.'},after:'2 triangles and 3 rectangles: 5 faces.',hint:'2 ends, plus one face for each side of the triangle.'},
  {k:'many',say:'Tap every solid with a curved surface.',cards:['cube','cone','cylinder','cuboid','pyramid'],ok:[1,2],wrong:{0:'Every face of a cube is a flat square.',3:'All six faces of a cuboid are flat.',4:'A pyramid has flat triangles.'},then:[...can(36,.85),...cone(122,.95)],after:'A cone and a cylinder curve. The others are all flat.',hint:'Which can roll?'},
  {k:'type',say:'How many edges does a cuboid have?',pic:cuboid(1,true),answer:'12',wrong:{'9':'Add the 3 dashed ones too.','8':'8 is the corners. Count the lines.','6':'6 is the faces. Count the lines.'},after:'4 round the front, 4 round the back, 4 joining: 12.',hint:'Count front, back, and the lines between.'},
 ],
 film:{scenes:[
  {say:'Siti takes a photo of a box. She can see three faces.',pic:spin(25)},
  {say:'Are there only three faces?',pic:spin(25),ask:{options:['No','Yes'],ok:0,no:{1:'Would it be a box if the back and bottom were missing?'}}},
  {say:'No. Walk round it, and new faces appear.',pic:spin(25),then:spin(115)},
  {say:'Keep going. The back was there all the time.',pic:spin(115),then:spin(205)},
  {say:'On paper we cannot walk round. So we draw what we see.',pic:cuboid(0)},
  {say:'Edges that hide behind are drawn as dashed lines.',pic:cuboid(0),then:cuboid(1,true)},
  {say:'So how many faces does a cuboid have altogether?',pic:cuboid(1,true),ask:{options:['6','3'],ok:0,no:{1:'Three are in front. Three more are behind them.'}}},
  {say:'Six. Every face has a partner on the opposite side.',pic:cuboid(1,true),then:[...cuboid(1,true),...names('6','12','8 corners')]},
  {say:'The same trick works for a pyramid. Dashed lines show its hidden edges.',pic:pyramid(0),then:pyramid(1)},
  {say:'Remember: a drawing shows some faces. The others are still there.',pic:spin(25),then:spin(115)},
 ]},
};
export default lesson;
