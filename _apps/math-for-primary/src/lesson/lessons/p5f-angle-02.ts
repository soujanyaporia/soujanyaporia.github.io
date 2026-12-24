import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-angle-03';
import {inside,shape,tri,ray,mark,protractor,at,lab} from './shared-angles';

/**
 * Draw an angle, P5. The idea: each angle starts from a line, a corner at its end and the 0 lying on that line.
 * What children get wrong: the other scale, especially when the line points left.
 */
const X=80,Y=80;
const lm=(v:number,hot=false,join=false):Picture=>{const p=protractor('p',X,Y,hot?{hot:'outer'}:{}),[x,y]=at(X,Y,76,180-v);return [p[0],ray('arm',X,Y,75,180,'ink',1.8),...(join?[ray('join',X,Y,76,180-v,'red',1.8),mark('turn',X,Y,16,180-v,180)]:[]),...p.slice(1),{id:'dot',k:'dot',x,y,r:2.8,fill:'red'}];};
const T=tri(30,76,100,50,60);
const triangle=(n:number):Picture=>[...(n>0?shape('t',T,'sky'):[ray('b',30,76,100,0,'ink',1.2)]),...inside('A',T,0,'50°',{r:12,far:21}),...(n>0?inside('B',T,1,'60°',{r:12,far:21,fill:'blue'}):[]),text('a',24,86,'A'),text('b2',136,86,'B')];
const half:Picture=[ray('b',30,76,100,0,'ink',1.8),...inside('A',T,0,'50°',{r:12,far:21}),ray('j',30,76,76,50,'red',1.8),text('a',24,86,'A'),text('b2',136,86,'B')];
const lesson:FlowLesson={
 ...base,
 can:'draw any angle accurately, starting from either end of a line',
 beats:[
  {...base.beats[2],say:'The arm points right. Dot 130°.'},
  {k:'slide',say:'The arm points left. Dot 110°.',min:10,max:170,step:10,start:40,goal:110,pic:v=>lm(v),off:v=>v<110?`The dot is at ${v}°. Go further.`:`The dot is at ${v}°. Come back.`,then:lm(110,true,true),after:'The arm lies on the left 0, so the blue scale gives 110°.',hint:'Start at the left 0 and go past 90.'},
  base.beats[3],
  {k:'slide',say:'Draw angle BAC = 50° at end A. Set C.',min:10,max:170,step:10,start:100,goal:50,pic:v=>[...lm(180-v).map(s=>s.id==='arm'?ray('arm',X,Y,75,0,'ink',1.8):s),lab('A',X,Y,6,225,'A',7.5,'red'),lab('B',X,Y,77,-3,'B',8)],off:v=>v<50?`That makes ${v}°. Open more.`:`That makes ${v}°. Close it.`,after:'AB points right from A, so count from the right 0 to 50.',hint:'Use the scale that starts on AB.'},
  {k:'choose',say:'Now triangle ABC needs 60° at B. Where does the centre go?',pic:half,options:[{t:'On point B',ok:true},{t:'On point A',why:'A already has its angle. The new corner is at the other end.'},{t:'Halfway along AB',why:'An angle at B must have its corner at B.'}],then:triangle(1),after:'The two new arms cross at C. The triangle is drawn.',hint:'The middle letter of angle ABC is the corner.'},
  base.beats[5],
  {k:'type',say:'You drew 50° at A and 60° at B. What is angle C?',pic:triangle(1),answer:'70',wrong:{'110':'That is the two angles together. A triangle holds 180°.','10':'Do not take them from each other. The three make 180°.'},then:[...triangle(1),...inside('C',T,2,'70°',{r:10,far:18,fill:'teal'})],after:'180° − 50° − 60° = 70°. Measure C to check your drawing.',hint:'The three angles of a triangle make 180°.'},
  base.beats[7],
  {k:'choose',story:'Jun draws 35° and gets an angle that looks wider than a square corner.',say:'What did he probably draw?',pic:[ray('a',70,70,70,0,'ink',1.8),ray('b',70,70,70,145,'red',1.8),mark('m',70,70,18,0,145)],options:[{t:'145°, from the wrong scale',ok:true},{t:'35°, just drawn large',why:'Size of the drawing does not change the angle. 35° is always narrow.'},{t:'55°',why:'55° would still be narrower than a square corner.'}],after:'The two scales add to 180, so 35 became 145.',hint:'What number sits beside 35 on the other scale?'},
 ],
};
export default lesson;
