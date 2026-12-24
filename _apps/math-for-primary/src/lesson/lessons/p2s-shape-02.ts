import {box,cuboid,dot,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Solid shapes. The idea: a solid is named by all its faces: flat or curved, and how many edges and corners.
 * What children get wrong: naming a solid from one face, calling a dice a square.
 */
type P=[number,number];
const oval=(id:string,x:number,y:number,rx:number,ry:number,fill:Paint,from=0,to=360):Shape=>({id,k:'poly',x,y,fill,line:true,pts:Array.from({length:25},(_,i)=>{const a=(from+(to-from)*i/24)*Math.PI/180;return [Math.cos(a)*rx,Math.sin(a)*ry] as P;})});
const cube=(id:string,x:number,y:number,s=30):Picture=>cuboid(id,x-s*.78,y+s*.7,s,s,s,'sky');
const block=(id:string,x:number,y:number,w=44,h=22):Picture=>cuboid(id,x-w*.66,y+h*.66,w,h,h,'lime');
const can=(id:string,x:number,y:number,r=16,h=32):Picture=>[{id:`${id}s`,k:'poly',x,y,fill:'orange',line:true,pts:[[-r,-h/2],[r,-h/2],...Array.from({length:13},(_,i)=>{const a=i*15*Math.PI/180;return [Math.cos(a)*r,h/2+Math.sin(a)*r*.35] as P;})]},oval(`${id}t`,x,y-h/2,r,r*.35,'yellow')];
const cone=(id:string,x:number,y:number,r=18,h=38):Picture=>[{id:`${id}s`,k:'poly',x,y,fill:'pink',line:true,pts:[[0,-h/2],...Array.from({length:13},(_,i)=>{const a=i*15*Math.PI/180;return [Math.cos(a)*r,h/2+Math.sin(a)*r*.35] as P;})]}];
const ball=(id:string,x:number,y:number,r=19):Picture=>[dot(`${id}s`,x,y,r,'purple')];
/** A name under the solid. */
const name=(id:string,x:number,t:string,y=80):Shape=>text(id,x,y,t,9);
const five=(labels=false):Picture=>[...cube('q',24,22,22),...block('r',72,24,26,14),...can('c',126,22,11,24),...cone('o',50,63,12,24),...ball('s',108,66,12),...(labels?[name('a',24,'cube',47),name('b',72,'cuboid',47),name('d',126,'cylinder',47),name('e',50,'cone',87),name('f',108,'sphere',87)]:[])];
const big=(k:'cube'|'block'|'can'|'cone'|'ball',label=''):Picture=>[...(k==='cube'?cube('z',80,40,40):k==='block'?block('z',80,40,60,30):k==='can'?can('z',80,40,24,44):k==='cone'?cone('z',80,40,26,52):ball('z',80,40,30)),...(label?[name('n',80,label,87)]:[])];
const lesson:FlowLesson={
 can:'name cubes, cuboids, cones, cylinders and spheres',
 beats:[
  {k:'slide',say:'Stretch the cube. What does it become?',min:30,max:60,step:5,start:30,goal:60,pic:v=>[...cuboid('z',80-v*.66,58,v,30,30,v===30?'sky':'lime'),name('n',80,v===30?'cube':'cuboid',82)],off:()=>'Stretch it as far as it goes.',after:'Longer faces make a cuboid. A cube has all faces square.',hint:'Slide to the end.'},
  {k:'tap',say:'Tap the solid with no flat faces.',pic:[...cube('q',28,42,26),...can('c',80,42,15,30),...ball('s',132,42,17)],hit:['qf','qt','qs','cs','ct','ss'],ok:['ss'],wrong:{qf:'A cube has flat faces.',qt:'A cube has flat faces.',qs:'A cube has flat faces.',cs:'Its top and bottom are flat.',ct:'That top is a flat face.'},then:[...ball('s',80,40,28),name('n',80,'sphere',84)],after:'A sphere is curved all over. It rolls any way.',hint:'Which one rolls every way?'},
  {k:'choose',say:'What solid is this dice?',pic:big('cube'),options:[{t:'Cube',ok:true},{t:'Square',why:'A square is flat. This has 6 faces.'},{t:'Sphere',why:'A sphere has no corners.'}],then:big('cube','cube'),after:'A dice is a cube: 6 square faces.',hint:'It is solid, not flat.'},
  {k:'type',say:'How many flat faces does a cube have?',pic:big('cube'),answer:'6',wrong:{'3':'You can see 3. Others are hidden.','4':'Count top, bottom and all the sides.','8':'8 is the number of corners.'},after:'Top, bottom and 4 sides: 6 faces.',hint:'Think of a dice.'},
  {k:'choose',say:'Which solid is a can of drink?',pic:[...cube('q',28,42,26),...can('c',80,42,15,32),...cone('o',132,42,16,34)],options:[{t:'The middle one',ok:true},{t:'The left one',why:'A can has no corners.'},{t:'The right one',why:'A can is round at both ends.'}],then:big('can','cylinder'),after:'A cylinder has 2 flat circles and 1 curved side.',hint:'Round top and bottom.'},
  {k:'choose',say:'How many flat faces does a cone have?',pic:big('cone'),options:[{t:'1',ok:true},{t:'2',why:'The top is a point, not a face.'},{t:'0',why:'It stands on a flat circle.'}],then:big('cone','cone'),after:'1 flat circle, and 1 curved side to the point.',hint:'What does it stand on?'},
  {k:'drag',say:'Put each name under its solid.',pic:[...cube('q',28,21,19),...can('c',80,21,11,23),...ball('s',132,21,13),...[28,80,132].map((x,i)=>box(`z${i}`,x,54,44,19,'pale','',{flat:true,line:true})),box('p',28,79,42,15,'purple','sphere',{size:8}),box('r',80,79,42,15,'sky','cube',{size:8}),box('t',132,79,42,15,'orange','cylinder',{size:8})],move:['p','r','t'],into:{z0:['r'],z1:['t'],z2:['p']},wrong:'Which one has square faces? Which has round ends?',after:'A cube, a cylinder and a sphere.',hint:'A sphere is like a ball.'},
  {k:'type',say:'How many corners does a cube have?',pic:big('cube'),answer:'8',wrong:{'6':'6 is the number of faces.','4':'Count the top and bottom corners.','7':'One corner is hidden at the back.'},after:'4 corners at the top and 4 at the bottom.',hint:'Count top and bottom.'},
  {k:'choose',story:'Ben says a brick is a rectangle.',say:'What should he call it?',pic:big('block'),options:[{t:'Cuboid',ok:true},{t:'Rectangle',why:'A rectangle is flat. A brick is solid.'},{t:'Cylinder',why:'A brick has no curved faces.'}],then:big('block','cuboid'),after:'A solid box shape is a cuboid.',hint:'It has 6 flat faces.'},
 ],
 film:{scenes:[
  {say:'Look in the kitchen. So many solid shapes!',pic:five()},
  {say:'A dice has six flat square faces. It is a cube.',pic:big('cube'),then:big('cube','cube')},
  {say:'Is a dice just a square?',pic:big('cube'),ask:{options:['No','Yes'],ok:0,no:{1:'A square is flat. A dice has six squares around it.'}}},
  {say:'A cuboid is like a stretched cube.',pic:big('cube'),then:big('block','cuboid')},
  {say:'A can has two flat circles and one curved side. Cylinder.',pic:big('can'),then:big('can','cylinder')},
  {say:'A party hat has a curved side and a point.',pic:big('cone'),then:big('cone','cone')},
  {say:'Which of these has no flat face at all?',pic:[...can('c',40,45,18,36),...ball('s',116,45,22)],ask:{options:['The ball','The can'],ok:0,no:{1:'The can has a flat top and bottom.'}}},
  {say:'The ball. A sphere is curved all round.',pic:big('ball'),then:big('ball','sphere')},
  {say:'Remember. Look at every face to name a solid.',pic:five(),then:five(true)},
 ]},
};
export default lesson;
