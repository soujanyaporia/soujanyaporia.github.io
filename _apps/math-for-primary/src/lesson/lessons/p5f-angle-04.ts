import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-angle-04';
import {arms,cross,part,sq} from './shared-angles';

/**
 * Angle puzzles, foundation. The idea: name the rule first, then do one small sum.
 * What children get wrong: they use 180 for everything.
 */
const onLine=(v:number,a=`${v}°`,b=`${180-v}°`):Picture=>[...arms('l',80,62,[0,180],66),...arms('m',80,62,[v],52,'red'),...part('a',80,62,0,v,a,{r:14,far:v<50?34:25}),...part('b',80,62,v,180,b,{r:19,far:v>130?36:30,fill:'blue'})];
const round=(a:number,b:number,w:string[]):Picture=>[...arms('r',80,45,[0,a,a+b],42),...part('a',80,45,0,a,w[0],{r:13,far:28}),...part('b',80,45,a,a+b,w[1],{r:16,far:29,fill:'blue'}),...part('c',80,45,a+b,360,w[2],{r:19,far:31,fill:'purple'})];
const pick=(hot=-1):Picture=>['180 − 45','360 − 45','45'].map((t,i)=>box(`k${i}`,30+i*50,80,42,15,hot===i?'yellow':'white',t,{size:8,line:true}));
const sharp=(a:string,b:string):Picture=>[...arms('c',46,76,[0,90],68),...arms('d',46,76,[35],66,'red'),sq('s',46,76,0,9),...part('a',46,76,0,35,a,{r:24,far:40}),...part('b',46,76,35,90,b,{r:17,far:34,fill:'blue'})];
const lesson:FlowLesson={
 ...base,
 can:'solve an angle puzzle by choosing the rule, then working it out',
 beats:[
  {k:'slide',say:'Slide until x, the blue angle, is 60°.',min:20,max:160,step:10,start:50,goal:120,pic:v=>onLine(v,`${v}°`,'x'),off:v=>`Then x would be ${180-v}°. You need 60°.`,then:onLine(120),after:'On a line, x = 180° − 120° = 60°.',hint:'The two make 180°.'},
  {k:'tap',say:'Angle y faces 45° at a crossing. Tap the working.',pic:[...cross(80,36,-22.5,45,['45°','','y',''],36),...pick()],hit:['k0','k1','k2'],ok:['k2'],wrong:{k0:'That finds the angle beside 45°, not the one facing it.',k1:'That finds the other three angles together.'},then:[...cross(80,36,-22.5,45,['45°','','45°',''],36),...pick(2)],after:'Opposite angles are equal: y = 45°. Nothing to work out.',hint:'Facing angles match.'},
  {k:'type',say:'Find x on the line.',pic:onLine(30,'30°','x'),answer:'150',wrong:{'60':'That fills a square corner. This is a line.','330':'That is for a full turn.'},then:onLine(30),after:'180° − 30° = 150°.',hint:'A line is 180°.'},
  {k:'type',say:'Find x round the point.',pic:round(100,130,['100°','130°','x']),answer:'130',wrong:{'230':'That is the two known angles added. Now take from 360°.','50':'They go all round, so start from 360°.'},then:round(100,130,['100°','130°','130°']),after:'360° − 100° − 130° = 130°.',hint:'A full turn is 360°.'},
  {k:'type',say:'The corner is square. Find n.',pic:sharp('35°','n'),answer:'55',wrong:{'145':'A square corner is 90°.','45':'Check 90 take away 35.'},then:sharp('35°','55°'),after:'90° − 35° = 55°.',hint:'A square corner is 90°.'},
  base.beats[5],
  {k:'type',say:'First find the angle beside 70° on the line.',pic:cross(80,45,-35,70,['70°','t','',''],44),answer:'110',wrong:{'70':'t is beside it, so they share 180°.','290':'Use 180° for a line.'},then:cross(80,45,-35,70,['70°','110°','',''],44),after:'t = 180° − 70° = 110°.',hint:'Neighbours on a line.'},
  {k:'type',say:'Now use it: find u, facing that 110°.',pic:cross(80,45,-35,70,['70°','110°','','u'],44),answer:'110',wrong:{'70':'u faces the 110°, not the 70°.','250':'Just one angle: the one facing 110°.'},then:cross(80,45,-35,70,['70°','110°','70°','110°'],44),after:'Opposite angles are equal: u = 110°.',hint:'Step one gives you step two.'},
  {k:'choose',story:'A fruit stall’s awning pole meets the flat ground, leaning at 70°.',say:'What is the angle on its other side?',pic:[...arms('l',80,72,[0,180],66,'grey'),...arms('m',80,72,[70],62,'red'),...part('a',80,72,0,70,'70°',{r:15,far:28}),...part('b',80,72,70,180,'?',{r:21,far:33,fill:'blue'})],options:[{t:'110°',ok:true},{t:'20°',why:'That goes to a square corner. The ground is a straight line.'},{t:'290°',why:'That is for a full turn.'}],then:onLine(70),after:'The ground is a straight line: 180° − 70°.',hint:'What do the two angles make?'},
 ],
};
export default lesson;
