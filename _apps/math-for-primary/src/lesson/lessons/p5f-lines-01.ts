import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-lines-01';
import {at,chev,seg,shape,sq,type P} from './shared-angles';

/**
 * Parallel and perpendicular, P5. The idea: judge a pair of lines by the gap and the corner, not by how they point.
 * What children get wrong: only level and upright lines count as parallel or perpendicular.
 */
const turn=(v:number):Picture=>[seg('a',at(72,32,32,30),at(72,32,32,210),'blue',2.2),seg('b',at(90,58,30,v),at(90,58,30,v+180),'orange',2.2)];
const perp=(v:number,done=false):Picture=>[seg('a',at(80,45,42,25),at(80,45,42,205),'blue',2.2),seg('b',at(80,45,38,v),at(80,45,38,v+180),'orange',2.2),...(done&&v===115?[sq('s',80,45,25,8)]:[])];
const Q:P[]=[[30,75],[130,75],[130,25],[66,25]];
const trap=(on:boolean):Picture=>[...shape('t',Q,'sky'),...[['A',24,82],['B',137,82],['C',137,20],['D',60,20]].map(([t,x,y])=>text(`l${t}`,x as number,y as number,t as string)),...(on?[...chev('p',Q[0],Q[1],1),...chev('q',Q[3],Q[2],1),sq('s1',130,75,90),sq('s2',130,25,180)]:[])];
const chips:Picture=[box('AB',80,84,22,11,'white','AB',{line:true,size:7}),box('AD',34,46,22,11,'white','AD',{line:true,size:7})];
const grid=(on:boolean):Picture=>[seg('a',[30,70],[110,30],'blue',2),seg('b',[42,82],[122,42],on?'green':'blue',2),seg('c',[64,28],[88,76],on?'red':'blue',2),text('ta',24,74,'p'),text('tb',130,42,'q'),text('tc',60,24,'r'),...(on?[sq('s',74,48,26.565,7)]:[])];
const lesson:FlowLesson={
 ...base,
 can:'spot parallel and perpendicular lines in any direction',
 beats:[
  {k:'slide',say:'Turn the orange line until it is parallel to the blue one.',min:0,max:90,step:10,start:80,goal:30,pic:turn,off:v=>v>30?'The gap still changes. Turn it lower.':'Too far. The gap changes the other way now.',after:'Both lines rise the same way, so the gap never changes.',hint:'Make both lines lean by the same amount.'},
  {k:'slide',say:'Turn the orange line until it is perpendicular to the blue one.',min:55,max:175,step:10,start:65,goal:115,pic:v=>perp(v,true),off:v=>v<115?'That corner is not square yet. Turn further.':'Past the square corner. Turn back.',after:'Both lines slant, yet they meet squarely. That is perpendicular.',hint:'Think of a set square laid along the blue line.'},
  {k:'tap',say:'Tap a side that is perpendicular to side BC.',pic:[...trap(false),...chips],hit:['AB','AD'],ok:['AB'],wrong:{AD:'AD meets the other sides at a slant, not squarely.'},then:[...trap(true),...chips],after:'AB meets BC squarely. So does DC, so AB and DC are parallel.',hint:'BC is the upright side on the right.'},
  {k:'choose',say:'Which sides of this shape are parallel?',pic:trap(false),options:[{t:'AB and DC',ok:true},{t:'AD and BC',why:'AD slants and BC is upright. Stretch them: they meet.'},{t:'AB and BC',why:'Those two meet at corner B, so they cannot be parallel.'}],then:trap(true),after:'AB and DC keep the same gap. AD and BC do not.',hint:'Parallel sides never share a corner.'},
  {k:'choose',story:'Jun says, “Line r cannot be perpendicular to p, because neither line is upright.”',say:'Is Jun right?',pic:grid(false),options:[{t:'No, check the corner',ok:true},{t:'Yes, one must be upright',why:'Turn a book. Its edges still meet squarely when tilted.'},{t:'Yes, they are parallel',why:'Line r cuts across line p, so they cannot be parallel.'}],then:grid(true),after:'r meets p at a square corner, so r is perpendicular to p.',hint:'Direction does not matter. The corner does.'},
  {k:'choose',say:'p and q are parallel. r is perpendicular to p. And to q?',pic:grid(false),options:[{t:'Perpendicular',ok:true},{t:'Parallel',why:'Stretch r downwards. It cuts across q.'},{t:'Neither',why:'q leans exactly like p. How does r meet p?'}],then:grid(true),after:'A line square to one parallel line is square to the other too.',hint:'q points the same way as p.'},
  {k:'type',say:'A rectangle: how many sides are perpendicular to its top side?',pic:shape('r',[[35,25],[125,25],[125,70],[35,70]],'yellow'),answer:'2',wrong:{'1':'The top side has a corner at each end.','4':'The bottom never meets the top. The top is not square to itself.','3':'The bottom side is parallel to the top, not perpendicular.'},then:[...shape('r',[[35,25],[125,25],[125,70],[35,70]],'yellow'),sq('s1',35,25,270),sq('s2',125,25,180),...chev('p',[35,25],[125,25]),...chev('q',[35,70],[125,70])],after:'The 2 side edges are perpendicular to it. The bottom is parallel.',hint:'Which sides make a square corner with the top?'},
  {k:'choose',story:'A new cycling path must cross East Coast Road by the shortest way.',say:'How should the path meet the road?',pic:[box('road',80,45,150,30,'grey','',{flat:true}),seg('a',[30,30],[30,60],'green',3),seg('b',[62,30],[100,60],'orange',3),seg('c',[136,30],[120,60],'purple',3),text('ta',30,76,'1'),text('tb',81,76,'2'),text('tc',128,76,'3')],options:[{t:'Path 1, perpendicular',ok:true},{t:'Path 2',why:'A long slant spends more distance on the road.'},{t:'Path 3',why:'It still slants, so it is longer than going straight across.'}],after:'The perpendicular path is the shortest way across.',hint:'Which path looks shortest from edge to edge?'},
 ],
};
export default lesson;
