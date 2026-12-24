import {box,dot} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,type Pt} from './shared-solids';

/**
 * Draw a solid. The idea: draw the front face, draw parallel lines of the same length going back from its corners, then join their ends.
 * What children get wrong: a back face that is bigger, lines that go off at different angles, or no depth at all.
 */
/** One step back is this far. */
const S:Pt=[6.4,-4.4];
const go=([x,y]:Pt,d:number,s:Pt=S):Pt=>[x+s[0]*d,y+s[1]*d];
const QUAD:Pt[]=[[35,76],[97,76],[97,38],[35,38]],TRI:Pt[]=[[35,76],[97,76],[66,34]];
const front=(f:Pt[]):Picture=>[poly('f',f,'sky'),...f.map((p,i)=>seg('a'+i,p,f[(i+1)%f.length],'ink',1.3))];
const lines=(f:Pt[],d:number,only?:number[]):Picture=>f.flatMap((p,i)=>!only||only.includes(i)?[seg('l'+i,p,go(p,d),'blue',1.3)]:[]);
const back=(f:Pt[],d:number,hidden=0):Picture=>f.map((p,i)=>seg('b'+i,go(p,d),go(f[(i+1)%f.length],d),i===hidden||(i+1)%f.length===hidden?'red':'ink',1.3,i===hidden||(i+1)%f.length===hidden));
const step=(n:number,f:Pt[]=QUAD,d=5):Picture=>[...front(f),...(n>1?lines(f,d):[]),...(n>2?back(f,d):[])];
/** The back line of a cuboid with hidden edges dashed. */
const done=(f:Pt[],d=5):Picture=>[...front(f),...lines(f,d).map((s,i)=>i===0?{...s,fill:'red' as const,dash:true}:s),...back(f,d)];
/** One line going back at the wrong slope. `v` sets how far it climbs; 4 matches the rest. */
const slope=(v:number):Picture=>[...front(QUAD),...lines(QUAD,5,[1,2,3]),seg('w',QUAD[0],[QUAD[0][0]+32,QUAD[0][1]-v*5.5],'red',1.6)];
const big:Picture=[poly('f',[[30,76],[66,76],[66,50],[30,50]],'sky'),poly('k',[[60,66],[134,66],[134,12],[60,12]],'none',{fill:'pale',o:.5}),seg('1',[30,76],[60,66]),seg('2',[66,76],[134,66]),seg('3',[66,50],[134,12]),seg('4',[30,50],[60,12]),seg('5',[60,66],[134,66]),seg('6',[134,66],[134,12]),seg('7',[134,12],[60,12]),seg('8',[60,12],[60,66])];
const pyr=(n:number):Picture=>{const A:Pt=[46,62],B:Pt=[98,62],C:Pt=[116,44],D:Pt=[64,44],T:Pt=[81,8];return [poly('base',[A,B,C,D],'yellow'),...([[A,B],[B,C],[C,D],[D,A]] as [Pt,Pt][]).map(([a,b],i)=>seg('s'+i,a,b,i>1?'red':'ink',1.3,i>1)),...(n>1?[dot('T',...T,2.4,'red')]:[]),...(n>2?[A,B,C,D].map((p,i)=>seg('t'+i,p,T,i===3?'red':'blue',1.3,i===3)):[])];};
const cards:Picture=[box('z1',30,24,38,26,'pale','1',{size:11,line:true,flat:true}),box('z2',80,24,38,26,'pale','2',{size:11,line:true,flat:true}),box('z3',130,24,38,26,'pale','3',{size:11,line:true,flat:true}),box('j',30,70,44,18,'pink','join ends',{size:7}),box('r',80,70,44,18,'yellow','front face',{size:7}),box('g',130,70,44,18,'lime','lines back',{size:7})];

const lesson:FlowLesson={
 can:'draw a cube, cuboid, prism or pyramid so that it looks solid',
 beats:[
  {k:'slide',say:'Slide to draw lines going back to the dots.',min:0,max:7,start:0,goal:5,pic:v=>[...front(QUAD),...lines(QUAD,v),...QUAD.map((p,i)=>dot('d'+i,...go(p,5),2,'red'))],off:v=>v<5?'The lines are short of the dots.':'The lines went past the dots.',after:'4 lines, all the same length and the same way.',hint:'Stop when each line reaches its dot.'},
  {k:'slide',say:'One line is crooked. Slide until it matches.',min:1,max:7,start:2,goal:4,pic:slope,off:v=>v<4?'It is too flat. Compare with the blue lines.':'It is too steep. Compare with the blue lines.',after:'All the lines going back are parallel.',hint:'It should climb just like the others.'},
  {k:'tap',say:'Tap the line that is not parallel to the others.',pic:[...front(QUAD),...lines(QUAD,5,[1,2,3]),seg('w',QUAD[0],[QUAD[0][0]+34,QUAD[0][1]-8],'blue',1.3),...([0,1,2] as const).map((i)=>dot(['A','B','C'][i],...([[QUAD[0][0]+17,QUAD[0][1]-4],go(QUAD[1],3),go(QUAD[3],3)] as Pt[])[i],4.6,'white',['A','B','C'][i]))],hit:['A','B','C'],ok:['A'],wrong:{B:'That one climbs the same way as the rest.',C:'That one matches. Look at the bottom left.'},then:done(QUAD),after:'A lies too flat. Parallel lines keep the same slope.',hint:'Compare the slopes.'},
  {k:'drag',say:'Put the three drawing steps in order.',pic:cards,move:['r','g','j'],into:{z1:['r'],z2:['g'],z3:['j']},wrong:'What must be there before you can draw lines back from its corners?',after:'Front face, lines going back, then join their ends.',hint:'Start with the face you look at.'},
  {k:'choose',story:'Siti draws a box. Her back face is much bigger than her front.',say:'What should she change?',pic:big,options:[{t:'Make the back the same size',ok:true},{t:'Make the front smaller',why:'Both ends of a box must match. Which one is wrong to copy?'},{t:'Nothing',why:'A box has two ends of the same size.'}],then:done(QUAD),after:'In a cuboid, the back matches the front.',hint:'Compare the two ends of a real box.'},
  {k:'type',say:'You draw a cuboid. How many lines go back?',pic:front(QUAD),answer:'4',wrong:{'3':'Every corner gets one. One will be hidden, so dash it.','12':'12 is all the edges. How many corners has the front?'},then:done(QUAD),after:'One from each of the 4 corners. The hidden one is dashed.',hint:'One line for each corner of the front.'},
  {k:'type',say:'A triangle front. How many lines go back?',pic:front(TRI),answer:'3',wrong:{'4':'Count the corners of the triangle.','6':'That counts front and back corners. One line joins each pair.'},then:done(TRI),after:'3 corners, 3 lines. You drew a triangular prism.',hint:'One line for each corner.'},
  {k:'choose',say:'You drew a square base. How do you make a pyramid?',pic:pyr(1),options:[{t:'Mark a tip, join all corners to it',ok:true},{t:'Draw another square above',why:'Two matching squares would make a box.'},{t:'Draw 4 upright lines',why:'Upright lines never meet, so there is no tip.'}],then:pyr(3),after:'Base, one tip, then 4 lines to the corners.',hint:'A pyramid comes to a point.'},
  {k:'type',say:'How many edges must you draw for this pyramid?',pic:pyr(2),answer:'8',wrong:{'4':'Those are just the base. Add the lines to the tip.','5':'5 is the number of faces.'},then:pyr(3),after:'4 round the base and 4 up to the tip: 8.',hint:'Base edges, then lines to the tip.'},
  {k:'choose',say:'A cube’s front is a 3 cm square. Its back?',pic:step(2,[[52,76],[86,76],[86,42],[52,42]]),options:[{t:'A 3 cm square',ok:true},{t:'A bigger square',why:'Both ends of a cube are the same.'},{t:'A rectangle',why:'Every face of a cube is a square.'}],then:done([[52,76],[86,76],[86,42],[52,42]]),after:'The back copies the front exactly.',hint:'All faces of a cube match.'},
 ],
 film:{scenes:[
  {say:'Jun draws a gift box. So far it looks like a flat window.',pic:front(QUAD)},
  {say:'A solid needs depth. He starts a line from one corner.',pic:front(QUAD),then:[...front(QUAD),...lines(QUAD,5,[1])]},
  {say:'Which way should the next line go?',pic:[...front(QUAD),...lines(QUAD,5,[1])],ask:{options:['The same way','Any way'],ok:0,no:{1:'If each line goes its own way, the box looks twisted.'}}},
  {say:'The same way, and just as long. These lines are parallel.',pic:[...front(QUAD),...lines(QUAD,5,[1])],then:[...front(QUAD),...lines(QUAD,5,[1,2])]},
  {say:'Do it from every corner.',pic:[...front(QUAD),...lines(QUAD,5,[1,2])],then:step(2)},
  {say:'Now join the ends. The back matches the front.',pic:step(2),then:step(3)},
  {say:'Some edges are hidden. Make those dashed.',pic:step(3),then:done(QUAD)},
  {say:'Start with a triangle instead. What solid will it become?',pic:front(TRI),ask:{options:['A triangular prism','A cuboid'],ok:0,no:{1:'The ends will be the shape you start with.'}}},
  {say:'A triangular prism, drawn the very same way.',pic:front(TRI),then:done(TRI)},
  {say:'Remember: front face, parallel lines back, then join them.',pic:front(QUAD),then:done(QUAD)},
 ]},
};
export default lesson;
