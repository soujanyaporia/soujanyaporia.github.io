import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-shape-01';
import {arms,part,sq,ticks,tri,triPic} from './shared-angles';

/**
 * Inside a triangle, P6 foundation. The idea: 180 inside, and the marks on a triangle tell you which angles match.
 * What children get wrong: they give the "other two" the whole remainder, or choose the wrong pair as equal.
 */
const T=tri(45,80,70,65,65),T8=tri(30,80,100,50,50),iso=(w:string[],p=T):Picture=>[...triPic(p,w,{r:11,size:8}),...ticks('e1',p[0],p[2]),...ticks('e2',p[1],p[2])];
const R=tri(35,76,90,90,35),right=(w:string[]):Picture=>[...triPic(R,['',w[1],w[2]],{r:11,size:8}),sq('sq',35,76,0,9)];
const ext=(a:string,b:string):Picture=>{const p=tri(20,74,80,50,60);return [...triPic(p,['50°','',b],{r:10,size:8}),...arms('x',100,74,[0],46),...part('i',100,74,120,180,'60°',{r:9,far:19,fill:'blue'}),...part('o',100,74,0,120,a,{r:12,far:24,fill:'teal'})];};
const lesson:FlowLesson={
 ...base,
 can:'find missing angles in triangles, using the marks on them',
 beats:[
  base.beats[0],
  base.beats[1],
  base.beats[5],
  {k:'type',say:'Two sides are equal and the top is 80°. Find a.',pic:iso(['a','a','80°'],T8),answer:'50',wrong:{'100':'That is both base angles. Halve it.','80':'The equal angles are the bottom two, not the top.'},then:iso(['50°','50°','80°'],T8),after:'(180° − 80°) ÷ 2 = 50°.',hint:'Take away 80, then halve.'},
  {k:'type',say:'One base angle is 65°. Find the top angle.',pic:iso(['65°','','t']),answer:'50',wrong:{'115':'The other base angle is 65° too. Take it away as well.','65':'The top is the odd one out.'},then:iso(['65°','65°','50°']),after:'180° − 65° − 65° = 50°.',hint:'The matching side marks give you the second base angle.'},
  {k:'type',say:'Right-angled triangle. Find y.',pic:right(['','35°','y']),answer:'55',wrong:{'145':'Take the 90° away too.','65':'Check: 90 take away 35.'},then:right(['','35°','55°']),after:'180° − 90° − 35° = 55°.',hint:'The square is 90°.'},
  {k:'type',say:'Find angle c inside, then look outside.',pic:ext('','c'),answer:'70',wrong:{'120':'c is inside the triangle: 180 take away 50 and 60.','110':'That is 50 + 60. Take it from 180.'},then:ext('','70°'),after:'c = 180° − 50° − 60° = 70°.',hint:'Three inside angles make 180°.'},
  {k:'type',say:'The base carries on. Find the outside angle d.',pic:ext('d','70°'),answer:'120',wrong:{'60':'That is the inside angle beside d.','300':'They sit on a straight line, so use 180°.'},then:ext('120°','70°'),after:'180° − 60° = 120°. It also equals 50° + 70°.',hint:'d and 60° are on a straight line.'},
  base.beats[8],
  base.beats[9],
 ],
};
export default lesson;
