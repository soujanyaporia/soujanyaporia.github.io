import {box} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,cross,part,sq} from './shared-angles';

/**
 * Angle puzzles. The idea: find which rule joins what you know to what you want, one step at a time.
 * What children get wrong: they grab any rule, or judge an angle by how it looks in the drawing.
 */
const X=80,Y=62;
/** Two straight lines crossing, plus one ray that splits the top opening. Sizes: right 50, top 60 + 70. */
const puzzle=(w:{r?:string;t1?:string;t2?:string;l?:string}):Picture=>[...arms('l',80,54,[0,180],66),...arms('m',80,54,[50,230],38,'red'),...arms('n',80,54,[110],48,'purple'),
 ...(w.r?part('r',80,54,0,50,w.r,{r:14,far:27}):[]),...(w.t1?part('t1',80,54,50,110,w.t1,{r:18,far:31,fill:'purple'}):[]),...(w.t2?part('t2',80,54,110,180,w.t2,{r:14,far:28,fill:'blue'}):[]),...(w.l?part('s',80,54,180,230,w.l,{r:12,far:26,fill:'teal'}):[])];
const onLine=(v:number,a=`${v}°`,b=`${180-v}°`):Picture=>[...arms('l',X,Y,[0,180],66),...arms('m',X,Y,[v],52,'red'),...part('a',X,Y,0,v,a,{r:14,far:v<50?34:25}),...part('b',X,Y,v,180,b,{r:19,far:v>130?36:30,fill:'blue'})];
const cards=(words:string[],hot=-1,fill:Paint='yellow'):Picture=>words.map((t,i)=>box(`k${i}`,28+i*52,80,50,15,hot===i?fill:'white',t,{size:5.8,line:true}));
const up=(p:Picture,d=10):Picture=>p.map(s=>({...s,y:s.y-d,...('y2' in s?{y2:s.y2-d}:{})}) as Picture[number]);
const RULES=['line 180°','turn 360°','opposite: equal'];
const isoc=(w:string[]):Picture=>cross(80,45,-25,50,w,42);
const square=(x:string):Picture=>[...arms('c',46,76,[0,90],66),...arms('d',46,76,[25,60],60,'red'),sq('s',46,76,0,8),...part('a',46,76,0,25,'25°',{r:30,far:42}),...part('b',46,76,25,60,x,{r:22,far:36,fill:'purple'}),...part('c',46,76,60,90,'30°',{r:16,far:36,fill:'blue'})];
const lesson:FlowLesson={
 can:'choose the right angle rule and use it, one step at a time',
 beats:[
  {k:'slide',say:'Slide until x, the blue angle, is 130°.',min:20,max:160,step:10,start:110,goal:50,pic:v=>onLine(v,`${v}°`,'x'),off:v=>`Then x would be ${180-v}°. You need 130°.`,then:onLine(50),after:'x = 180° − 50°. The line rule links the two.',hint:'The two make 180°.'},
  {k:'tap',say:'Which rule finds y? Tap it.',pic:[...up(cross(80,45,-37.5,75,['75°','','y',''],40)),...cards(RULES)],hit:['k0','k1','k2'],ok:['k2'],wrong:{k0:'75° and y do not sit side by side.',k1:'You do not need all four angles.'},then:[...up(cross(80,45,-37.5,75,['75°','','75°',''],40)),...cards(RULES,2)],after:'y is opposite the 75°, so y = 75°.',hint:'Where is y, beside 75° or facing it?'},
  {k:'type',say:'First step: find a.',pic:puzzle({r:'50°',t1:'60°',t2:'a'}),answer:'70',wrong:{'120':'Take away both: 180 − 50 − 60.','250':'These three sit on a line, not round a point.','130':'Take the 60° away too.'},then:puzzle({r:'50°',t1:'60°',t2:'70°'}),after:'a = 180° − 50° − 60° = 70°.',hint:'Three angles sit on the flat line.'},
  {k:'type',say:'Next step: find b.',pic:puzzle({r:'50°',t2:'70°',l:'b'}),answer:'50',wrong:{'110':'b is not beside the 70° on one line with it.','130':'That is beside b. What does b face?','70':'b faces the other angle, the one beside the flat line on the right.'},then:puzzle({r:'50°',l:'50°'}),after:'b faces 50° across two straight lines, so b = 50°.',hint:'Which angle is straight across from b?'},
  {k:'choose',story:'Siti says, “x looks like a square corner, so x is 90°.”',say:'What would you say?',pic:onLine(80,'80°','x'),options:[{t:'Use the rule: x is 100°',ok:true},{t:'Yes, it looks square',why:'Looking is not enough. What must 80° and x add up to?'},{t:'Measure the drawing',why:'Drawings in a question are not to scale. Use the rule.'}],then:onLine(80),after:'x = 180° − 80° = 100°. Rules beat eyes.',hint:'Which rule joins 80° and x?'},
  {k:'tap',say:'Which working finds x? Tap it.',pic:[...up(cross(80,45,-30,60,['60°','x','',''],40)),...cards(['180 − 60','60 only','360 − 60'])],hit:['k0','k1','k2'],ok:['k0'],wrong:{k1:'x sits beside 60°, not across from it.',k2:'That is all the other three angles together.'},then:[...up(cross(80,45,-30,60,['60°','120°','',''],40)),...cards(['180 − 60','60 only','360 − 60'],0)],after:'Two neighbours on a line: x = 180° − 60° = 120°.',hint:'x is beside 60°.'},
  {k:'type',say:'The big corner is square. Find m.',pic:square('m'),answer:'35',wrong:{'125':'A square corner holds 90°, not 180°.','65':'Take away the 30° as well.'},then:square('35°'),after:'m = 90° − 25° − 30° = 35°.',hint:'All three fill one square corner.'},
  {k:'type',say:'Lines cross. p + q = 100°, and p = q. Find p.',pic:isoc(['p','','q','']),answer:'50',wrong:{'100':'Share 100° equally between two.','40':'Halve 100.'},then:isoc(['50°','130°','50°','130°']),after:'Opposite angles are equal, so p = 100° ÷ 2 = 50°.',hint:'p and q face each other.'},
  {k:'type',story:'At a crossing, one angle is 40°. Ben wants the biggest angle there.',say:'How big is it?',pic:cross(80,45,-20,40,['40°','','',''],44),answer:'140',wrong:{'40':'That is the small one. Its neighbour is bigger.','320':'That is three angles together.'},then:cross(80,45,-20,40,['40°','140°','40°','140°'],44),after:'180° − 40° = 140°.',hint:'Look at the neighbour of 40°.'},
 ],
 film:{scenes:[
  {say:'Jun is an angle detective. He wants a, but no one has told him.',pic:puzzle({r:'50°',t1:'60°',t2:'a'})},
  {say:'He asks, what do these three make together?',pic:puzzle({r:'50°',t1:'60°',t2:'a'}),ask:{options:['A straight line','A full turn'],ok:0,no:{1:'They only fill the top half.'}}},
  {say:'A straight line. So take fifty and sixty from one hundred and eighty.',pic:puzzle({r:'50°',t1:'60°',t2:'a'}),then:puzzle({r:'50°',t1:'60°',t2:'70°'})},
  {say:'One clue unlocks the next. Now he wants the bottom angle, b.',pic:puzzle({r:'50°',t1:'60°',t2:'70°'}),then:puzzle({r:'50°',l:'b'})},
  {say:'Which angle tells him b?',pic:puzzle({r:'50°',l:'b'}),ask:{options:['The fifty across from it','The seventy above it'],ok:0,no:{1:'Follow the two straight lines through the middle. What faces b?'}}},
  {say:'Opposite angles. So b is fifty.',pic:puzzle({r:'50°',l:'b'}),then:puzzle({r:'50°',l:'50°'})},
  {say:'He never measured. The drawing is only a sketch. The rules did it.',pic:puzzle({r:'50°',t1:'60°',t2:'70°',l:'50°'})},
  {say:'Find the rule that joins the angles. Then use it.',pic:[...up(cross(80,45,-25,50,['','','',''],40)),...cards(RULES)],then:[...up(cross(80,45,-25,50,['50°','130°','50°','130°'],40)),...cards(RULES,2)]},
 ]},
};
export default lesson;
