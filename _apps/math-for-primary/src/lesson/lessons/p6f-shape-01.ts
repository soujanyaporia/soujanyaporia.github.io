import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,corner,inside,shape,sq,ticks,tri,triPic,type P} from './shared-angles';

/**
 * Know your shapes. The idea: marks and shape names are promises; from a few of them you get the rest.
 * What children get wrong: they read sides as equal because they look equal.
 */
const rect=(w:number,h:number,o:{w?:string;h?:string;w2?:string;h2?:string;marks?:boolean}={}):Picture=>{const x=80-w/2,y=45+h/2,q:P[]=[[x,y],[x+w,y],[x+w,y-h],[x,y-h]];
 return [...shape('r',q),sq('k0',x,y,0,6),sq('k1',x+w,y,90,6),sq('k2',x+w,y-h,180,6),sq('k3',x,y-h,270,6),...(o.marks?[...ticks('a',q[0],q[1],w===h?1:2),...ticks('b',q[1],q[2]),...ticks('c',q[3],q[2],w===h?1:2),...ticks('d',q[0],q[3])]:[]),
  ...(o.w?[text('w',80,y+10,o.w,9)]:[]),...(o.h?[text('h',x-4,48,o.h,9,'ink',{at:'end'})]:[]),...(o.w2?[text('w2',80,y-h-4,o.w2,9)]:[]),...(o.h2?[text('h2',x+w+4,48,o.h2,9,'ink',{at:'start'})]:[])];};
/** Two marked sides of one length, with angle t between them at the top. */
const iso=(t:number,w:string[],L=66):Picture=>{const b=(180-t)/2,base=2*L*Math.sin(t*Math.PI/360),h=L*Math.cos(t*Math.PI/360),p=tri(80-base/2,45+h/2,base,b,b);return [...triPic(p,w,{r:9,size:7}),...ticks('e1',p[0],p[2]),...ticks('e2',p[1],p[2])];};
const slider=(t:number):Picture=>iso(t,[`${(180-t)/2}°`,`${(180-t)/2}°`,`${t}°`]);
/** Looks two-equal-sided, but nothing is marked. */
const look=(w:string[],marks=false):Picture=>{const p=tri(47,76,66,70,62);return [...triPic(p,w,{r:11,size:8}),...(marks?[]:[])];};
/** The same kind of triangle lying on its side: the equal sides meet at the left. */
const O:P=[34,45],side:P[]=[O,at(O[0],O[1],80,-25),at(O[0],O[1],80,25)];
const lying=(w:string[]):Picture=>[...shape('t',side),...ticks('e1',side[0],side[1]),...ticks('e2',side[0],side[2]),...w.flatMap((t,i)=>inside('c'+i,side,i,t,{r:12,far:22,size:8,fill:i?'blue':'orange'}))];
/** A square corner between two equal sides. */
const half=(w:string[]):Picture=>{const x=47,y=76,q:P[]=[[x,y],[x+64,y],[x,y-64]],[a,b]=corner(q,1),[c,d]=corner(q,2);return [...shape('h',q),sq('sq',x,y,0,8),...ticks('e1',q[0],q[1]),...ticks('e2',q[0],q[2]),{id:'m1',k:'arc',x:q[1][0],y:q[1][1],r:12,from:a,to:b,fill:'orange',w:1.3},{id:'m2',k:'arc',x:q[2][0],y:q[2][1],r:12,from:c,to:d,fill:'blue',w:1.3},...(w[0]?[text('t1',x+43,y-4,w[0],8,'orange')]:[]),...(w[1]?[text('t2',x+9,y-40,w[1],8,'blue')]:[])];};

const card=(id:string,x:number,y:number,t:string)=>box(id,x,y,58,11,'white',t,{line:true,size:6.5});
const lesson:FlowLesson={
 can:'use marks and shape rules to find missing sides and angles',
 beats:[
  {k:'slide',say:'Two sides are marked equal. Make the top angle 90°.',min:50,max:130,step:10,start:130,goal:90,pic:slider,off:v=>`The top is ${v}°. Look at the two bottom angles too.`,after:'The marked sides stay equal, and so do the two angles facing them.',hint:'Watch the two bottom numbers as you drag.'},
  {k:'tap',say:'Tap the two angles that must be equal.',pic:lying(['','','']),hit:['c0m','c1m','c2m'],ok:['c1m','c2m'],wrong:{c0m:'That angle is between the two marked sides. Look at the other two.'},then:lying(['','65°','65°']),after:'The equal angles face the two marked sides, however the triangle is turned.',hint:'Each equal angle sits at the far end of a marked side.'},
  {k:'choose',story:'Ali says x is 70°, because the two slant sides look equal.',say:'Is he right?',pic:look(['70°','x','']),options:[{t:'No, nothing says they are equal',ok:true},{t:'Yes, they look equal',why:'Looking is not proof. Where is the tick mark?'},{t:'Yes, bottom angles always match',why:'Only when two sides are marked equal.'}],then:look(['70°','62°','']),after:'No marks, no promise. Here x is really 62°.',hint:'Find a tick mark.'},
  {k:'type',say:'The top is 44°. Find a.',pic:iso(44,['a','a','44°']),answer:'68',wrong:{'136':'That is both equal angles. Halve it.','44':'The two angles at the bottom are the matching pair.'},then:iso(44,['68°','68°','44°']),after:'(180° − 44°) ÷ 2 = 68°.',hint:'Take away 44, then share.'},
  {k:'type',say:'A square corner between two equal sides. Find b.',pic:half(['b','']),answer:'45',wrong:{'90':'90° is left for two equal angles.','60':'The third angle is 90°, so they cannot all be 60°.'},then:half(['45°','45°']),after:'(180° − 90°) ÷ 2 = 45°.',hint:'The two other angles match.'},
  {k:'type',say:'This square has a perimeter of 36 cm. Find one side.',pic:rect(56,56,{w:'? cm',marks:true}),answer:'9',unit:'cm',wrong:{'18':'A square has four equal sides.','32':'Share 36 between the sides.'},then:rect(56,56,{w:'9 cm',w2:'9 cm',h:'9 cm',h2:'9 cm',marks:true}),after:'36 ÷ 4 = 9 cm.',hint:'Four equal sides make 36 cm.'},
  {k:'type',say:'Find the perimeter of this rectangle.',pic:rect(96,36,{w:'8 cm',h:'3 cm'}),answer:'22',unit:'cm',wrong:{'11':'That adds only 2 sides. A rectangle has 4.','24':'That is the area. Walk around the edge.'},then:rect(96,36,{w:'8 cm',h:'3 cm',w2:'8 cm',h2:'3 cm',marks:true}),after:'8 + 3 + 8 + 3 = 22 cm.',hint:'Facing sides are equal.'},
  {k:'drag',say:'Which rules belong to every rectangle? Which only to squares?',pic:[box('z1',42,62,72,48,'yellow','',{flat:true,line:true}),box('z2',118,62,72,48,'sky','',{flat:true,line:true}),text('h1',42,33,'every rectangle',8),text('h2',118,33,'only squares',8),card('a',32,8,'all sides equal'),card('b',95,8,'4 square corners'),card('c',64,20,'facing sides equal'),card('d',127,20,'one side tells all')],move:['a','b','c','d'],into:{z1:['b','c'],z2:['a','d']},wrong:'Test each card on a long thin rectangle.',after:'The square adds one rule, equal sides, so one side gives all four.',hint:'Does a long thin rectangle keep it?'},
  {k:'type',story:'Mr Tan bends 48 cm of wire into a rectangle 15 cm long.',say:'What is its breadth?',pic:rect(90,54,{w:'15 cm',h:'? cm'}),answer:'9',unit:'cm',wrong:{'33':'Take away both long sides.','18':'That is both short sides together.'},then:rect(90,54,{w:'15 cm',w2:'15 cm',h:'9 cm',h2:'9 cm',marks:true}),after:'48 − 30 = 18, and 18 ÷ 2 = 9 cm.',hint:'Two sides are 15 cm each.'},
  {k:'choose',say:'This triangle has two equal angles of 50°. Its sides?',pic:iso(80,['50°','50°','80°']).filter(s=>!s.id.startsWith('e')),options:[{t:'The two facing the 50° angles are equal',ok:true},{t:'All three are equal',why:'Then every angle would be 60°.'},{t:'None has to be equal',why:'Equal angles force equal facing sides.'}],then:iso(80,['50°','50°','80°']),after:'The rule works both ways: equal angles, equal facing sides.',hint:'Turn the marked side rule around.'},
 ],
 film:{scenes:[
  {say:'Here is a triangle. Two of its sides look about the same.',pic:look(['','','']),then:look(['70°','',''])},
  {say:'Can you be sure they are equal, just by looking?',pic:look(['70°','x','']),ask:{options:['No','Yes'],ok:0,no:{1:'A side could be a tiny bit longer. Your eyes cannot promise.'}}},
  {say:'No. Measured here, the other angle is only sixty two, so the sides differ.',pic:look(['70°','x','']),then:look(['70°','62°',''])},
  {say:'A matching mark is a promise: these two sides are equal.',pic:iso(44,['','','']),then:iso(44,['68°','68°',''])},
  {say:'Equal sides bring a bonus: the two angles facing them are equal.',pic:iso(44,['68°','68°','44°']),then:iso(70,['55°','55°','70°'])},
  {say:'A rectangle makes promises too: four square corners, facing sides equal.',pic:rect(100,40),then:rect(100,40,{marks:true})},
  {say:'The bottom is ten centimetres. How long is the top?',pic:rect(100,40,{w:'10 cm',w2:'?',marks:true}),ask:{options:['10 cm','We cannot tell'],ok:0,no:{1:'It is a rectangle, so facing sides are equal.'}}},
  {say:'Ten centimetres. Facing sides always match.',pic:rect(100,40,{w:'10 cm',w2:'?',marks:true}),then:rect(100,40,{w:'10 cm',w2:'10 cm',marks:true})},
  {say:'A square goes further. One side tells you all four.',pic:rect(56,56,{w:'10 cm',marks:true}),then:rect(56,56,{w:'10 cm',w2:'10 cm',h:'10 cm',h2:'10 cm',marks:true})},
  {say:'Remember: trust the marks and the rules, not your eyes.',pic:iso(44,['68°','68°','44°']),then:iso(90,['45°','45°','90°'])},
 ]},
};
export default lesson;
