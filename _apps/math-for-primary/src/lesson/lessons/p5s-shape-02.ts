import {box,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,chev,inside,seg,shape,ticks,wedge,type P} from './shared-angles';

/**
 * Four-sided families. The idea: between two parallel sides, the two corners on one slanting side make 180°.
 * What children get wrong: they say "opposite angles are equal" about every four-sided shape, even a trapezium.
 */
/** A parallelogram with a level base: `a` is the bottom left angle. */
const para=(a:number,w=70,h=46,cx=80,y=68):P[]=>{const s=h/Math.sin(a*Math.PI/180),x=cx-(w+s*Math.cos(a*Math.PI/180))/2;return [[x,y],[x+w,y],at(x+w,y,s,a),at(x,y,s,a)];};
const rhom=(a:number,h=46,cx=80,y=68)=>para(a,h/Math.sin(a*Math.PI/180),h,cx,y);
const trap=(A:number,B:number,w=110,h=46,y=68):P[]=>{const x=80-w/2;return [[x,y],[x+w,y],at(x+w,y,h/Math.sin(B*Math.PI/180),180-B),at(x,y,h/Math.sin(A*Math.PI/180),A)];};
const sides=(q:P[],both=true):Picture=>[...chev('p',q[0],q[1]),...chev('q',q[3],q[2]),...(both?[...chev('r',q[0],q[3],2),...chev('u',q[1],q[2],2)]:[])];
const eq=(q:P[]):Picture=>q.flatMap((p,i)=>ticks('e'+i,p,q[(i+1)%4]));
const COL:Paint[]=['orange','blue','orange','blue'];
const words=(q:P[],w:string[],r=9):Picture=>w.flatMap((t,i)=>t?inside('c'+i,q,i,t,{r,far:r+9,size:8,fill:COL[i]}):[]);
const P4=(q:P[],w:string[],both=true):Picture=>[...shape('s',q),...sides(q,both),...words(q,w)];
const slide2=(a:number):Picture=>[...P4(para(a),[`${a}°`,'','',`${180-a}°`]),text('sum',80,84,`${a}° + ${180-a}° = 180°`,8)];
const all=(a:number):Picture=>P4(para(a),[`${a}°`,`${180-a}°`,`${a}°`,`${180-a}°`]);
const R=(w:string[]):Picture=>{const q=rhom(50,46);return [...shape('s',q),...eq(q),...words(q,w)];};
const TZ=trap(70,50),T2=trap(75,60);
const tz=(w:string[],q=TZ):Picture=>P4(q,w,false);
/** Three shapes to name. */
const G1=para(65,28,28,27,52),G2=rhom(55,28,80,52),G3=trap(70,55,44,28,52).map(([x,y])=>[x+53,y] as P);
const three:Picture=[...shape('g',G1,'sky'),...chev('g1',G1[0],G1[1]),...chev('g2',G1[3],G1[2]),...chev('g3',G1[0],G1[3],2),...chev('g4',G1[1],G1[2],2),...shape('h',G2,'yellow'),...G2.flatMap((p,i)=>ticks('ht'+i,p,G2[(i+1)%4])),...shape('k',G3,'lime'),...chev('k1',G3[0],G3[1]),...chev('k2',G3[3],G3[2])];
const zone=(id:string,x:number)=>box(id,x,73,50,16,'pale','',{flat:true,line:true});
const name=(id:string,x:number,t:string,y=11)=>box(id,x,y,49,13,'white',t,{line:true,size:6});
/** Two corners torn off and put side by side on a straight line. */
const G=para(60);
const torn=(line:boolean):Picture=>[...(line?[]:shape('s',G)),seg('base',line?[46,54]:G[0],line?[114,54]:G[1],'ink',1.4),wedge('wa',line?80:G[0][0],line?54:G[0][1],22,0,60,'orange'),wedge('wd',line?80:G[3][0],line?54:G[3][1],22,240,360,'blue',line?180:0),...(line?[text('ta',106,44,'60°',9,'orange'),text('td',58,26,'120°',9,'blue')]:[])];

const lesson:FlowLesson={
 can:'find angles in a parallelogram, a rhombus and a trapezium',
 beats:[
  {k:'slide',say:'Lean the shape until the bottom left angle is 70°.',min:50,max:130,step:10,start:110,goal:70,pic:slide2,off:v=>v>70?`That is ${v}°. Make the corner narrower.`:`That is ${v}°. Open the corner a little.`,after:'However you lean it, those two left corners make 180°.',hint:'Watch the orange number.'},
  {k:'slide',say:'All four corners now. Make the top right one 120°.',min:50,max:130,step:10,start:70,goal:120,pic:all,off:v=>`The top right is ${v}°. Keep sliding to 120°.`,after:'Opposite corners always match. Corners next to each other make 180°.',hint:'Watch the top right number as you drag.'},
  {k:'tap',say:'A parallelogram. Tap the other corner that is 65°.',pic:[...shape('s',para(65)),...sides(para(65)),...words(para(65),['65°',' ',' ',' '])],hit:['c1m','c2m','c3m'],ok:['c2m'],wrong:{c1m:'That corner is next to 65°, and it is wider. They make 180°.',c3m:'That corner is next to 65°, and it is wider. They make 180°.'},then:all(65),after:'The opposite corner matches: 65°. The other two are 115°.',hint:'Look straight across the shape, corner to corner.'},
  {k:'type',say:'This is a parallelogram. Find x.',pic:P4(para(70),['70°','x','','']),answer:'110',wrong:{'70':'x is next to 70°, not opposite it.','290':'Only the two corners on one side are needed. They make 180°.','20':'These two make a straight turn, 180°, not 90°.'},then:P4(para(70),['70°','110°','','']),after:'x = 180° − 70° = 110°.',hint:'Corners next to each other make 180°.'},
  {k:'many',say:'A rhombus. Tap everything that is always true.',pic:R(['','','','']),cards:['4 equal sides','Opposite angles equal','4 square corners','2 pairs of parallel sides','All 4 angles equal'],ok:[0,1,3],wrong:{2:'This rhombus leans. Its corners are not square.',4:'Look at the sharp corner and the wide one.'},after:'A rhombus is a parallelogram with all four sides equal.',hint:'Check each one against the picture.'},
  {k:'type',say:'This rhombus has a 50° corner. Find y.',pic:R(['50°','','','y']),answer:'130',wrong:{'50':'y is next to 50°, not across from it.','310':'Use the two corners on one side: they make 180°.','40':'They make 180°, not 90°.'},then:R(['50°','','','130°']),after:'y = 180° − 50° = 130°.',hint:'A rhombus behaves like a parallelogram.'},
  {k:'choose',story:'Danish says y is 70° because opposite angles are equal.',say:'This is a trapezium. Is Danish right?',pic:tz(['70°','50°','y','']),options:[{t:'No, y is 130°',ok:true},{t:'Yes, y is 70°',why:'Only one pair of sides is parallel here, so opposite corners need not match.'},{t:'No, y is 110°',why:'110° goes with the 70° on the left. Which corner is below y?'}],then:tz(['70°','50°','130°','110°']),after:'y pairs with the 50° below it: 180° − 50° = 130°.',hint:'Which two sides are parallel?'},
  {k:'type',say:'Another trapezium. Find z.',pic:tz(['75°','60°','z',''],T2),answer:'120',wrong:{'75':'A trapezium need not have equal opposite angles.','105':'That goes above the 75°. z is above the 60°.','60':'z is wide. It and 60° make 180°.'},then:tz(['75°','60°','120°','105°'],T2),after:'z = 180° − 60° = 120°.',hint:'Use the corner directly below z, on the same slanting side.'},
  {k:'drag',say:'Drag each name under its shape.',pic:[...three,zone('z1',27),zone('z2',80),zone('z3',133),name('a',27,'trapezium'),name('b',80,'parallelogram'),name('c',133,'rhombus')],move:['a','b','c'],into:{z1:['b'],z2:['c'],z3:['a']},wrong:'Check the marks: how many parallel pairs, and are all sides equal?',after:'Trapezium: one parallel pair. Parallelogram: two. Rhombus: two, all sides equal.',hint:'Red strokes mean equal sides. Blue arrows mean parallel.'},
  {k:'type',story:'A floor tile at an MRT station is a parallelogram. One corner is 105°.',say:'How big is its smaller corner?',pic:P4(para(75),['?','105°','','']),answer:'75',wrong:{'105':'105° is the wide corner. Its neighbour is different.','255':'Neighbouring corners make 180°, not 360°.'},then:all(75),after:'180° − 105° = 75°.',hint:'The corner next to 105° makes 180° with it.'},
 ],
 film:{scenes:[
  {say:'Here are four bars, joined at the corners. Each bar is parallel to the one facing it.',pic:P4(para(90),['','','','']),then:P4(para(80),['','','',''])},
  {say:'Push the top, and the corners change.',pic:P4(para(80),['','','','']),then:P4(para(60),['','','',''])},
  {say:'One corner is sixty degrees. How big is the corner above it?',pic:P4(para(60),['60°','','','?']),ask:{options:['120°','60°','90°'],ok:0,no:{1:'Look how much wider it opens than the bottom one.',2:'It opens wider than a square corner.'}}},
  {say:'Tear those two corners off. Together they make a straight line, one hundred and eighty degrees.',pic:torn(false),then:torn(true)},
  {say:'So the one above sixty is one hundred and twenty. Opposite corners match.',pic:P4(para(60),['60°','','','120°']),then:all(60)},
  {say:'A rhombus is the same, with all four sides equal.',pic:all(60),then:(()=>{const q=rhom(60);return [...shape('s',q),...eq(q),...words(q,['60°','120°','60°','120°'])];})()},
  {say:'A trapezium may have only one pair of parallel sides.',pic:tz(['','','','']),then:tz(['70°','50°','',''])},
  {say:'Is the top right corner the same as the bottom left one?',pic:tz(['70°','50°','?','']),ask:{options:['No','Yes'],ok:0,no:{1:'The two slanting sides tilt differently. They are not parallel.'}}},
  {say:'No. It pairs with the corner below it, so it is one hundred and thirty.',pic:tz(['70°','50°','?','']),then:tz(['70°','50°','130°','110°'])},
  {say:'Remember: between parallel sides, the corners on one side make one hundred and eighty.',pic:P4(para(60),['60°','','','120°']),then:P4(para(75),['75°','','','105°'])},
 ]},
};
export default lesson;
