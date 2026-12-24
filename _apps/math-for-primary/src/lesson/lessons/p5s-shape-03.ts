import {box,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,at,chev,inside,lab,mark,seg,shape,sq,ticks,tri,triPic,type P} from './shared-angles';

/**
 * Angle detective. The idea: one known fact finds a stepping-stone angle, and that unlocks the next.
 * What children get wrong: they stop at the stepping stone, or trust their eyes instead of the facts.
 */
/** A triangle with its base carried on to the right. A is the left angle, B the top one. */
const T=(A:number,B:number):P[]=>{const h=tri(0,0,70,A,180-A-B)[2][1];return tri(24,Math.min(74,45-h/2),70,A,180-A-B);};
const ext=(A:number,B:number,w:[string,string,string,string]):Picture=>{const q=T(A,B),R=q[1],C=180-A-B,[a,b,c,d]=w,one=(id:string,i:number,t:string,fill:Paint):Picture=>t?inside(id,q,i,t===' '?'':t,{r:10,far:19,size:8,fill}):[];
 return [...shape('t',q),...arms('x',R[0],R[1],[0],50),...one('a',0,a,'orange'),...one('b',2,b,'purple'),...one('c',1,c,'blue'),...(d?[mark('dm',R[0],R[1],13,0,180-C,'teal'),lab('dt',R[0],R[1],23,(180-C)/2,d,8,'teal')]:[])];};
const drive=(A:number):Picture=>[...ext(A,60,[`${A}°`,'60°',`${120-A}°`,`${A+60}°`]),text('s',80,Math.min(87,T(A,60)[0][1]+14),`${120-A}° + ${A+60}° = 180°`,8)];
/** A parallelogram whose bottom left corner is split by a line. */
const split=(a:number,g:number,w:[string,string,string]):Picture=>{const h=52,s=h/Math.sin(a*Math.PI/180),x=80-(84+s*Math.cos(a*Math.PI/180))/2,y=72,q:P[]=[[x,y],[x+84,y],at(x+84,y,s,a),at(x,y,s,a)],r=Math.PI/180,end=at(x,y,Math.min(h/Math.sin(g*r),84*Math.sin(a*r)/Math.sin((a-g)*r)),g),[top,one,two]=w;
 return [...shape('p',q),...chev('h',q[0],q[1]),...chev('i',q[3],q[2]),...chev('j',q[0],q[3],2),...chev('k',q[1],q[2],2),seg('cut',q[0],end,'ink',1.2),...(top?inside('tl',q,3,top,{r:9,far:18,size:8,fill:'blue'}):[]),
  ...(one?[mark('g1',x,y,22,0,g,'orange'),lab('g1t',x,y,33,g/2,one,8,'orange')]:[]),...(two?[mark('g2',x,y,15,g,a,'purple'),lab('g2t',x,y,25,(g+a)/2,two,8,'purple')]:[])];};
/** Two equal sides on a straight base that carries on. */
const iso=(w:[string,string,string,string]):Picture=>{const q=tri(28,76,48,70,70),[top,l,r,out]=w;return [...triPic(q,[l,r,top],{r:9,size:8}),...ticks('e1',q[0],q[2]),...ticks('e2',q[1],q[2]),...arms('x',76,76,[0],56),...(out?[mark('om',76,76,13,0,110,'teal'),lab('ot',76,76,24,55,out,8,'teal')]:[])];};
/** A ramp against an upright wall that carries on above it. */
const ramp=(a:string,b:string,c:string):Picture=>{const x=24,y=80,w=100,h=w*Math.tan(20*Math.PI/180),q:P[]=[[x,y],[x+w,y],[x+w,y-h]];
 return [...shape('r',q),seg('wall',q[2],[x+w,10],'ink',1.6),sq('sq',x+w,y,90,7),mark('fm',x,y,30,0,20,'orange'),text('ft',x+42,y-4,a,8,'orange'),...(b?[mark('im',q[2][0],q[2][1],9,200,270,'blue'),lab('it',q[2][0],q[2][1],18,235,b,8,'blue')]:[]),mark('om',q[2][0],q[2][1],13,90,200,'teal'),lab('ot',q[2][0],q[2][1],24,145,c,8,'teal')];};

const lesson:FlowLesson={
 can:'find a hidden angle one step at a time, using facts you know',
 beats:[
  {k:'slide',say:'Slide until the outside angle is 130°. Watch inside.',min:30,max:80,step:10,start:40,goal:70,pic:drive,off:v=>v<70?`Outside is ${v+60}°. Open the left corner more.`:`Outside is ${v+60}°. Close the left corner a little.`,after:'The inside and outside angles sit on a line: they make 180°.',hint:'The teal angle is the outside one.'},
  {k:'tap',say:'You want d. Tap the angle to find first.',pic:ext(40,65,['40°','65°',' ','d']),hit:['am','cm','dm'],ok:['cm'],wrong:{am:'You know that one already. Which angle sits next to d?',dm:'That is the goal. Which angle can help you reach it?'},then:ext(40,65,['40°','65°','75°','d']),after:'The inside corner first: 180° − 40° − 65° = 75°.',hint:'Find an angle that shares a straight line with d.'},
  {k:'type',say:'Now find d.',pic:ext(40,65,['40°','65°','75°','d']),answer:'105',wrong:{'75':'75° is the stepping stone. d is outside.','285':'d and 75° sit on a straight line, not a full turn.'},then:ext(40,65,['40°','65°','75°','105°']),after:'d = 180° − 75° = 105°.',hint:'A straight line is 180°.'},
  {k:'choose',story:'Kai wants the outside angle. He writes 180 − 50 − 70 = 60 and stops.',say:'What should Kai do now?',pic:ext(50,70,['50°','70°','60°','?']),options:[{t:'180 − 60 = 120',ok:true},{t:'Nothing, it is 60',why:'60° is inside the triangle. Which angle did he want?'},{t:'360 − 60 = 300',why:'The two angles share a straight line, not a full turn.'}],then:ext(50,70,['50°','70°','60°','120°']),after:'60° was only the stepping stone. The answer is 120°.',hint:'Look where the 60° is, and where the question mark is.'},
  {k:'type',say:'A parallelogram. A line splits one corner. Find x.',pic:split(70,25,['110°','25°','x']),answer:'45',wrong:{'85':'The split corner is next to 110°, so it is not 110°.','70':'70° is the whole corner. Take away 25°.','155':'First find the whole split corner: 180 take away 110.'},then:split(70,25,['110°','25°','45°']),after:'Corner: 180° − 110° = 70°. Then 70° − 25° = 45°.',hint:'What is the whole bottom left corner?'},
  {k:'type',say:'Two sides are equal. Find the outside angle y.',pic:iso(['40°','','','y']),answer:'110',wrong:{'70':'That is the inside angle. One more step.','140':'140° is the two bottom angles together. Share it first.'},then:iso(['40°','70°','70°','110°']),after:'Bottom angles (180° − 40°) ÷ 2 = 70°. Then 180° − 70° = 110°.',hint:'Matching sides give matching bottom angles.'},
  {k:'type',say:'Work backwards. Find the left angle a.',pic:ext(70,60,['a','60°','','130°']),answer:'70',wrong:{'50':'50° is the inside corner beside 130°. One more step.','130':'130° is outside. Look inside the triangle.'},then:ext(70,60,['70°','60°','50°','130°']),after:'Inside: 180° − 130° = 50°. Then a = 180° − 50° − 60° = 70°.',hint:'Find the inside angle beside 130° first.'},
  {k:'drag',say:'Sort your detective tools. Drag each to its total.',pic:[box('z1',42,66,72,40,'pale','',{flat:true,line:true}),box('z2',120,66,72,40,'pale','',{flat:true,line:true}),text('h1',42,42,'180°',10),text('h2',120,42,'not 180°',10),box('a',30,8,56,11,'white','straight line',{line:true,size:6.5}),box('b',101,8,70,11,'white','round a point',{line:true,size:6.5}),box('c',52,23,70,11,'white','square corner',{line:true,size:6.5}),box('d',125,23,62,11,'white','in a triangle',{line:true,size:6.5})],move:['a','b','c','d'],into:{z1:['a','d'],z2:['b','c']},wrong:'A straight line is half a turn. How big is a full turn, or a square corner?',after:'Straight line and triangle: 180°. Round a point is 360°, a square corner 90°.',hint:'Two square corners make a straight line.'},
  {k:'type',story:'A ramp at a void deck meets the floor at 20°. The wall stands upright.',say:'Find y, between the ramp and the wall above.',pic:ramp('20°','','y'),answer:'110',wrong:{'70':'70° is inside, under the ramp. One more step.','160':'That would be beside the 20° on the floor.'},then:ramp('20°','70°','110°'),after:'Inside: 180° − 90° − 20° = 70°. Then y = 180° − 70° = 110°.',hint:'Find the angle under the top of the ramp first.'},
 ],
 film:{scenes:[
  {say:'Mei is an angle detective. Her case: find angle d, outside this triangle.',pic:ext(45,65,['','','','']),then:ext(45,65,['45°','65°','','d'])},
  {say:'She cannot get there in one jump. Which angle could she find first?',pic:ext(45,65,['45°','65°',' ','d']),ask:{options:['The one beside d, inside','Angle d itself'],ok:0,no:{1:'No single fact gives d yet. Look for a stepping stone.'}}},
  {say:'The inside one. A triangle makes one hundred and eighty, so it is seventy degrees.',pic:ext(45,65,['45°','65°',' ','d']),then:ext(45,65,['45°','65°','70°','d'])},
  {say:'Is the case closed?',pic:ext(45,65,['45°','65°','70°','d']),ask:{options:['Not yet','Yes, d is 70°'],ok:0,no:{1:'Seventy is inside the triangle. The case asks for d, outside.'}}},
  {say:'Not yet. Seventy and d sit on a straight line, so d is one hundred and ten.',pic:ext(45,65,['45°','65°','70°','d']),then:ext(45,65,['45°','65°','70°','110°'])},
  {say:'New case: a parallelogram with one corner split. Find x.',pic:split(80,30,['100°','30°','x'])},
  {say:'First clue: the corner next to one hundred degrees is eighty.',pic:split(80,30,['100°','30°','x']),then:[...split(80,30,['100°','30°','x']),text('w',80,84,'180° − 100° = 80°',8)]},
  {say:'Second clue: eighty take away thirty leaves fifty.',pic:[...split(80,30,['100°','30°','x']),text('w',80,84,'180° − 100° = 80°',8)],then:[...split(80,30,['100°','30°','50°']),text('w',80,84,'80° − 30° = 50°',8)]},
  {say:'Remember: one fact unlocks the next. Trust the facts, not your eyes.',pic:ext(45,65,['45°','65°','',' ']),then:ext(45,65,['45°','65°','70°','110°'])},
 ]},
};
export default lesson;
