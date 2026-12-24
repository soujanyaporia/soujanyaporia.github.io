import {box,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,chev,seg,sq,type P} from './shared-angles';

/**
 * Parallel and perpendicular. The idea: parallel lines keep the same gap for ever; perpendicular lines cross at a square corner.
 * What children get wrong: lines that do not touch yet are called parallel, and only upright lines are called perpendicular.
 */
const rail=(id:string,a:P,b:P,fill:Paint='blue'):Picture=>[seg(id,a,b,fill,2.2)];
/** Two rails; the lower one tips by t degrees from level. */
const tip=(t:number):Picture=>{const gap=(x:number)=>56-Math.tan(t*Math.PI/180)*(x-20)-26;return [...rail('a',[20,26],[140,26]),...rail('b',[20,56+(t<0?-Math.tan(-t*Math.PI/180)*0:0)],[140,56-Math.tan(t*Math.PI/180)*120],'orange'),seg('g1',[30,27.5],[30,26+gap(30)-1.5],'grey',.8,true),seg('g2',[125,27.5],[125,26+gap(125)-1.5],'grey',.8,true),text('w',80,76,t===0?'same gap all along':'the gap changes',8,t===0?'green':'red')];};
/** A line through the middle crossing a level road, at angle v. */
const cross=(v:number,b=0,done=false):Picture=>{const c:P=[80,46],end=(a:number):[P,P]=>[at(c[0],c[1],36,a),at(c[0],c[1],36,a+180)];const [p,q]=end(b),[r,s]=end(b+v);return [...rail('a',p,q),...rail('b',r,s,'orange'),...(done&&v===90?[sq('s',80,46,b,8)]:[])];};
const meet=(long:boolean):Picture=>[...rail('a',[24,28],long?[146,48]:[108,41.8]),...rail('b',[24,68],long?[146,48]:[108,54.2],'orange'),...(long?[{id:'x',k:'dot' as const,x:146,y:48,r:3.5,fill:'red' as Paint}]:[])];
const pairs=(mark:boolean,both=false):Picture=>[box('za',29,46,46,60,'pale','',{flat:true}),box('zb',80,46,46,60,'pale','',{flat:true}),box('zc',131,46,46,60,'pale','',{flat:true}),
 seg('a1',[14,60],[36,22],'blue',2.2),seg('a2',[26,66],[48,28],'blue',2.2),
 seg('b1',[64,30],[96,62],'blue',2.2),seg('b2',[64,62],[96,30],'blue',2.2),
 seg('c1',[112,30],[150,42],'blue',2.2),seg('c2',[112,62],[150,50],'blue',2.2),
 ...(mark?[...chev('h1',[14,60],[36,22],1,'ink'),...chev('h2',[26,66],[48,28],1,'ink')]:[]),...(both?[sq('s',80,46,45,8)]:[]),text('ta',29,86,'A'),text('tb',80,86,'B'),text('tc',131,86,'C')];
const sign=(on:boolean):Picture=>[seg('p1',[18,24],[18,66],'ink',3),seg('p2',[36,24],[36,66],'ink',3),seg('t1',[58,24],[94,24],'ink',3),seg('t2',[76,24],[76,66],'ink',3),seg('x1',[114,28],[146,62],'ink',3),seg('x2',[114,62],[146,28],'ink',3),...(on?[sq('s1',76,24,270,6),sq('s2',130,45,45,6),...chev('c1',[18,24],[18,66],1,'blue'),...chev('c2',[36,24],[36,66],1,'blue')]:[]),text('a',27,82,'1'),text('b',76,82,'2'),text('c',130,82,'3')];
const ladder=(on:boolean):Picture=>[seg('l',[54,8],[54,82],'brown',3),seg('r',[106,8],[106,82],'brown',3),...[20,38,56,74].map((y,i)=>seg(`g${i}`,[54,y],[106,y],'orange',2.4)),...(on?[sq('s',54,56,0,7),...chev('c1',[54,8],[54,82],1,'blue'),...chev('c2',[106,8],[106,82],1,'blue')]:[])];
const lesson:FlowLesson={
 can:'tell parallel lines from perpendicular lines, even when they are tilted',
 beats:[
  {k:'slide',say:'Tip the orange line until the two gaps match.',min:-6,max:12,step:2,start:10,goal:0,pic:tip,off:v=>v>0?'The lines are closing in on the right. Tip it back.':'The lines are spreading apart. Tip it up.',after:'Same gap everywhere. These lines will never meet. They are parallel.',hint:'Compare the two dotted gaps.'},
  {k:'slide',say:'Turn the orange line to make square corners.',min:30,max:150,step:10,start:40,goal:90,pic:v=>cross(v,0,true),off:v=>v<90?'One corner is too narrow. Keep turning.':'You went past. Turn it back.',after:'Lines that cross at square corners are perpendicular.',hint:'All four corners should look the same.'},
  {k:'choose',story:'Ali says, “These lines do not touch, so they are parallel.”',say:'Is Ali right?',pic:meet(false),options:[{t:'No, they will meet',ok:true},{t:'Yes, they do not touch',why:'Lines can go on and on. What happens if these two keep going?'},{t:'No, they make a square corner',why:'There is no corner yet. Look at the gap between them.'}],then:meet(true),after:'Stretch them and they meet. The gap was getting smaller.',hint:'Follow both lines to the right.'},
  {k:'tap',say:'Tap the parallel lines.',pic:pairs(false),hit:['za','zb','zc'],ok:['za'],wrong:{zb:'These lines cross. Parallel lines never do.',zc:'The gap is smaller on one side. They will meet.'},then:pairs(true),after:'A is parallel. They lean, but the gap stays the same.',hint:'Find the pair whose gap never changes.'},
  {k:'choose',say:'Look at the lines in B. What are they?',pic:pairs(false),options:[{t:'Perpendicular',ok:true},{t:'Parallel',why:'They cross each other. Parallel lines never meet.'},{t:'Neither, they are slanting',why:'Turn your head. What kind of corners do you see?'}],then:pairs(true,true),after:'Slanting lines can be perpendicular. Check the corner, not the direction.',hint:'Fit a paper corner where they cross.'},
  {k:'many',say:'Which signs have perpendicular lines?',pic:sign(false),cards:['1','2','3'],ok:[1,2],wrong:{0:'Those two strokes never meet. They are parallel.'},then:sign(true),after:'2 and 3 have square corners. 1 is parallel.',hint:'Look for square corners.'},
  {k:'type',say:'How many orange steps are perpendicular to the left side?',pic:ladder(false),answer:'4',wrong:{'2':'Check every step, not just the end ones.','1':'Every step meets the side the same way.','8':'Count steps, not corners.'},then:ladder(true),after:'All 4 steps meet the side squarely. The two sides are parallel.',hint:'Check where each step meets the brown side.'},
  {k:'choose',say:'Two MRT rails run along a track. What must they be?',pic:[...[14,32,50,68].map((y,i)=>seg(`s${i}`,[36,y],[124,y],'brown',4)),seg('r1',[50,85],[50,5],'ink',2.4),seg('r2',[110,85],[110,5],'ink',2.4),text('m',143,45,'MRT',9,'red')],options:[{t:'Parallel',ok:true},{t:'Perpendicular',why:'If the rails crossed, the train could not go along them.'},{t:'Getting closer',why:'The train wheels stay the same distance apart.'}],after:'Rails keep the same gap, so the wheels always fit.',hint:'Think about the two wheels on one train.'},
 ],
 film:{scenes:[
  {say:'A train runs on two rails. Its wheels never change their width.',pic:[...rail('a',[14,28],[146,28]),...rail('b',[14,62],[146,62],'orange'),box('t',34,45,34,34,'red')],then:[...rail('a',[14,28],[146,28]),...rail('b',[14,62],[146,62],'orange'),box('t',122,45,34,34,'red')]},
  {say:'So the rails keep the same gap. They never meet. We call them parallel.',pic:[...rail('a',[14,28],[146,28]),...rail('b',[14,62],[146,62],'orange')],then:[...rail('a',[14,28],[146,28]),...rail('b',[14,62],[146,62],'orange'),...[24,80,136].map((x,i)=>line(`g${i}`,x,30,x,60,'green',{dash:true})),text('w',80,80,'parallel',10,'green')]},
  {say:'Here are two more lines. They do not touch. Are they parallel?',pic:meet(false),ask:{options:['Yes','No'],ok:1,no:{0:'Lines can go on. Look at the gap. Is it staying the same?'}}},
  {say:'No! Stretch them, and they meet. The gap was shrinking.',pic:meet(false),then:meet(true)},
  {say:'Now two roads cross. Every corner is a square corner.',pic:[...rail('a',[30,46],[130,46]),...rail('b',[80,8],[80,84],'orange')],then:[...rail('a',[30,46],[130,46]),...rail('b',[80,8],[80,84],'orange'),sq('s1',80,46,0),sq('s2',80,46,90),sq('s3',80,46,180),sq('s4',80,46,270),text('w',124,22,'perpendicular',7.5,'teal')]},
  {say:'Lines that meet at a square corner are perpendicular. Now turn them.',pic:cross(90,0,true),then:cross(90,35,true)},
  {say:'Are these slanting lines still perpendicular?',pic:cross(90,35),ask:{options:['Yes','No'],ok:0,no:{1:'The lines only turned together. Did the corner change?'}}},
  {say:'Yes. The corner is still square, so they are still perpendicular.',pic:cross(90,35),then:cross(90,35,true)},
  {say:'Parallel means never meeting. Perpendicular means a square corner.',pic:[seg('a1',[24,28],[64,28],'blue',2.4),seg('a2',[24,56],[64,56],'orange',2.4),seg('b1',[92,56],[140,56],'blue',2.4),seg('b2',[116,20],[116,56],'orange',2.4)],then:[seg('a1',[24,28],[64,28],'blue',2.4),seg('a2',[24,56],[64,56],'orange',2.4),seg('b1',[92,56],[140,56],'blue',2.4),seg('b2',[116,20],[116,56],'orange',2.4),sq('s',116,56,0),text('t1',44,76,'parallel',8),text('t2',116,76,'perpendicular',8)]},
 ]},
};
export default lesson;
