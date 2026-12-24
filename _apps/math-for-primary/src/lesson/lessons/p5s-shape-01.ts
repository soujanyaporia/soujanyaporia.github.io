import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {seg,sq,ticks,tri,triPic,wedge,shape,type P} from './shared-angles';

/**
 * Inside a triangle. The idea: tear off the three corners and they always line up into a straight line: 180.
 * What children get wrong: they think a bigger triangle holds a bigger total.
 */
const T=tri(30,76,100,60,50);
/** The three corners of the 60, 50, 70 triangle: where they sit, or laid on a line. */
const torn=(where:'in'|'out'|'line',body=true):Picture=>{const spots:P[]=where==='line'?[[80,58],[80,58],[80,58]]:where==='out'?[[12,40],[148,40],[80,14]]:T;return [...(body?shape('t',T,'pale'):[seg('base',[30,58],[130,58],'ink',1.4)]),wedge('wa',spots[0][0],spots[0][1],24,0,60,'orange'),wedge('wb',spots[1][0],spots[1][1],24,130,180,'blue'),wedge('wc',spots[2][0],spots[2][1],24,240,310,'purple',where==='line'?180:0)];};
const angles=(where:'in'|'out'|'line',body=true):Picture=>[...torn(where,body),...(where==='line'?[text('a',112,48,'60°',8,'orange'),text('c',84,28,'70°',8,'purple'),text('b',48,48,'50°',8,'blue')]:where==='in'?[text('a',23,84,'60°',8,'orange'),text('b',138,84,'50°',8,'blue'),text('c',T[2][0]+17,T[2][1]+6,'70°',8,'purple')]:[])];
const zone=(p:Picture):Picture=>[box('z',80,62,120,44,'pale','',{flat:true,line:true}),...p];
/** Base corners A (slid) and 40 degrees. */
const bend=(a:number):Picture=>{const q=tri(48,82,64,a,40);return [...triPic(q,[`${a}°`,'40°',`${140-a}°`],{r:9}),text('s',80,11,`${a}° + 40° + ${140-a}° = 180°`,8)];};
const q=(a:number,b:number,w:string[],base=74,y=76):Picture=>triPic(tri(80-base/2,y,base,a,b),w,{r:11,size:8});
/** Isosceles with a top angle of t; the sides stay the same length. */
const iso=(t:number):Picture=>{const b=(180-t)/2,w=2*68*Math.sin(t*Math.PI/360),p=tri(80-w/2,76,w,b,b);return [...triPic(p,[`${b}°`,`${b}°`,`${t}°`],{r:9,size:7}),...ticks('e1',p[0],p[2]),...ticks('e2',p[1],p[2])];};
const equi=(w:string[]):Picture=>{const p=tri(40,78,80,60,60);return [...triPic(p,w,{r:12,size:8}),...ticks('e0',p[0],p[1]),...ticks('e1',p[1],p[2]),...ticks('e2',p[2],p[0])];};
const rightT=(w:string[]):Picture=>{const p=tri(35,76,90,90,35);return [...triPic(p,['',w[1],w[2]],{r:11,size:8}),sq('sq',35,76,0,9)];};
const sizes=(on:boolean):Picture=>[...triPic(tri(8,70,36,60,60),on?['60°','60°','60°']:['','',''],{id:'s',r:7,size:6}),...triPic(tri(62,80,90,60,60),on?['60°','60°','60°']:['','',''],{id:'b',r:12,size:8})];
const lesson:FlowLesson={
 can:'find the third angle of any triangle',
 beats:[
  {k:'slide',say:'Change the triangle. Watch the three angles.',min:40,max:100,step:10,start:50,goal:90,pic:bend,off:v=>v<90?'Keep going until the left corner is square.':'You went past. Make it 90°.',after:'The angles changed, but the total stayed 180°.',hint:'Stop when the left corner is 90°.'},
  {k:'drag',say:'Tear off the corners. Drag all three onto the big mat.',pic:zone(torn('out',false).filter(s=>s.id!=='base')),move:['wa','wb','wc'],into:{z:['wa','wb','wc']},wrong:'Drop each coloured corner inside the mat.',then:angles('line',false),after:'Put together, the three corners make a straight line: 180°.',hint:'Drag them one at a time.'},
  {k:'choose',story:'Kumar says a giant triangle holds more degrees than a tiny one.',say:'Is Kumar right?',pic:sizes(false),options:[{t:'No, both make 180°',ok:true},{t:'Yes, bigger holds more',why:'The big one has longer sides. Are its corners any wider?'},{t:'Only if it is very tall',why:'Tearing its corners still gives a straight line.'}],then:sizes(true),after:'Size changes the sides, not the total: always 180°.',hint:'Compare the corners, not the sides.'},
  {k:'type',say:'Find the third angle.',pic:q(70,50,['70°','50°','x']),answer:'60',wrong:{'120':'That is 70 + 50. Take it from 180.','240':'A triangle holds 180°, not 360°.'},then:q(70,50,['70°','50°','60°']),after:'180° − 70° − 50° = 60°.',hint:'All three make 180°.'},
  {k:'type',say:'This triangle has a square corner. Find y.',pic:rightT(['','35°','y']),answer:'55',wrong:{'145':'Take away the square corner too: 90°.','65':'Check: 180 take away 90 take away 35.'},then:rightT(['','35°','55°']),after:'A right-angled triangle: 180° − 90° − 35° = 55°.',hint:'The square corner is 90°.'},
  {k:'slide',say:'Two sides match. Make both bottom angles 70°.',min:40,max:100,step:10,start:80,goal:40,pic:iso,off:v=>v>40?`Each is ${(180-v)/2}°. Narrow the top.`:`Each is ${(180-v)/2}°. Open the top.`,after:'The two bottom angles always match: 70° + 70° + 40°.',hint:'70 and 70 leave how much for the top?'},
  {k:'type',say:'Two sides match. The top is 50°. Find z.',pic:[...triPic(tri(50,82,60,65,65),['z','z','50°'],{r:10,size:8}),...ticks('e1',tri(50,82,60,65,65)[0],tri(50,82,60,65,65)[2]),...ticks('e2',tri(50,82,60,65,65)[1],tri(50,82,60,65,65)[2])],answer:'65',wrong:{'130':'That is both base angles together. Share it.','50':'The top is 50°. The two at the bottom match each other.'},then:[...triPic(tri(50,82,60,65,65),['65°','65°','50°'],{r:10,size:8}),...ticks('e1',tri(50,82,60,65,65)[0],tri(50,82,60,65,65)[2]),...ticks('e2',tri(50,82,60,65,65)[1],tri(50,82,60,65,65)[2])],after:'Isosceles: (180° − 50°) ÷ 2 = 65° each.',hint:'Take away 50, then share equally.'},
  {k:'choose',say:'All three sides are equal. How big is each angle?',pic:equi(['?','?','?']),options:[{t:'60°',ok:true},{t:'90°',why:'Three square corners make 270°. Too much.'},{t:'45°',why:'Three of those make only 135°.'}],then:equi(['60°','60°','60°']),after:'Equilateral: 180° ÷ 3 = 60° each.',hint:'Share 180° into three.'},
  {k:'many',say:'Which sets could be the angles of a triangle?',cards:['90°, 60°, 30°','80°, 80°, 80°','100°, 40°, 40°','50°, 50°, 90°'],ok:[0,2],wrong:{1:'Those make 240°. A triangle holds only 180°.',3:'Those make 190°. Ten too many.'},after:'Only sets that total 180° can be a triangle.',hint:'Add each set.'},
  {k:'type',story:'A roof frame at a void deck shelter has base angles of 25° each.',say:'What is the angle at the top?',pic:q(25,25,['25°','25°','?'],130,66),answer:'130',wrong:{'155':'Take away both base angles.','50':'That is the two base angles together.'},then:q(25,25,['25°','25°','130°'],130,66),after:'180° − 25° − 25° = 130°.',hint:'Two corners are 25° each.'},
 ],
 film:{scenes:[
  {say:'Mei cuts out a triangle. It has three corners.',pic:angles('in')},
  {say:'She tears the corners off.',pic:angles('in'),then:torn('out',false)},
  {say:'She pushes the three points together. What shape will the edge make?',pic:torn('out',false),ask:{options:['A straight line','A full circle','A square corner'],ok:0,no:{1:'A full circle needs more than three small corners.',2:'These three open wider than one square corner.'}}},
  {say:'A straight line! So the three angles make one hundred and eighty degrees.',pic:torn('out',false),then:angles('line',false)},
  {say:'Will a giant triangle give a bigger total?',pic:sizes(false),ask:{options:['No','Yes'],ok:0,no:{1:'Its sides are longer. Are its corners bigger? Imagine tearing them.'}}},
  {say:'No. Small or giant, the corners still make a straight line.',pic:sizes(false),then:sizes(true)},
  {say:'So if we know two angles, the third is what is left.',pic:q(60,40,['60°','40°','?']),then:q(60,40,['60°','40°','80°'])},
  {say:'The three angles of any triangle make one hundred and eighty degrees.',pic:bend(50),then:bend(90)},
 ]},
};
export default lesson;
