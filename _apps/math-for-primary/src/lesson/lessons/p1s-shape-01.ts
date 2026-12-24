import {box,dot,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {shape} from './shared-things';

/**
 * Meet the shapes. The idea: count the straight sides and the corners; they give the name, however the shape is turned.
 * What children get wrong: a turned square or an upside-down triangle "gets a new name".
 */
type P=[number,number];
/** A straight-sided shape drawn large, with a dot on every corner, turned about its middle. */
const corners=(id:string,x:number,y:number,pts:P[],turn:number,fill:'sky'|'yellow'|'pink'|'lime',dots=true,num=false):Picture=>{const a=turn*Math.PI/180,q=pts.map(([u,v])=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)] as P);return [{id:`${id}p`,k:'poly',x,y,pts:q,fill,line:true},...(dots?q.map(([u,v],i)=>dot(`${id}c${i}`,x+u,y+v,num?5:2.6,'blue',num?String(i+1):undefined,num?i*300:0)):[])];};
const sq=(s:number):P[]=>[[-s,-s],[s,-s],[s,s],[-s,s]];
const tri=(s:number):P[]=>[[0,-s*1.1],[s*1.15,s*.8],[-s*1.15,s*.8]];
const rec:P[]=[[-38,-18],[38,-18],[38,18],[-38,18]];
const zoo:Picture=[shape('a','tri',24,28,28,'yellow',180),shape('b','square',66,28,26,'sky',45),shape('c','circle',106,28,26,'pink'),shape('d','tri',140,30,26,'yellow',75),shape('e','half',44,70,30,'lime',180),shape('f','quarter',116,68,28,'orange',90)];
const family=(names=true):Picture=>[shape('a','circle',30,40,36,'pink'),shape('b','half',80,40,36,'lime'),shape('c','quarter',128,40,36,'orange'),...(names?[text('na',28,76,'circle',8),text('nb',78,76,'half circle',8),text('nc',130,76,'quarter circle',8)]:[])];
const lesson:FlowLesson={
 can:'name shapes by their sides and corners, even when turned',
 beats:[
  {k:'slide',say:'Turn the square onto its corner. Count the corners.',min:0,max:45,step:5,start:0,goal:45,pic:v=>corners('s',80,45,sq(22),v,'sky'),off:()=>'Keep turning until a corner points down.',after:'Still 4 corners and 4 sides the same. Still a square.',hint:'Slide all the way.'},
  {k:'slide',say:'Now turn the triangle upside down.',min:0,max:180,step:15,start:0,goal:180,pic:v=>corners('t',80,45,tri(24),v,'yellow'),off:()=>'Turn it more, until it points down.',after:'Turned round, it is still a triangle. 3 sides, 3 corners.',hint:'Slide to the end.'},
  {k:'tap',say:'Tap every triangle.',pic:zoo,hit:['a','b','c','d','e','f'],ok:['a','d'],wrong:{b:'Count its corners. There are 4.',c:'It has no corners at all.',e:'It has one side that bends.',f:'One of its sides is curved.'},after:'3 straight sides makes a triangle, any way round.',hint:'Look for 3 straight sides.'},
  {k:'choose',story:'Jun says, “This is a diamond, not a square.”',say:'What is it?',pic:corners('s',80,45,sq(24),45,'sky',false),options:[{t:'A square',ok:true},{t:'A triangle',why:'Count the corners. Are there 3?'},{t:'A rectangle with long sides',why:'Are any sides longer than the others?'}],then:corners('s',80,45,sq(22),0,'sky'),after:'Turn it back and see. 4 equal sides: a square.',hint:'Tilt your head.'},
  {k:'type',say:'How many corners does a rectangle have?',pic:corners('r',80,45,rec,0,'lime',false),answer:'4',wrong:{'2':'Count every corner, top and bottom.','3':'Go all the way round.'},then:corners('r',80,45,rec,0,'lime',true,true),after:'4 corners and 4 sides.',hint:'Point at each corner and count.'},
  {k:'choose',say:'Which is the rectangle that is not a square?',pic:[shape('a','square',42,45,42,'sky'),shape('b','rect',116,45,54,'sky')],options:[{t:'Right',ok:true},{t:'Left',why:'All 4 sides are the same there. That is a square.'}],after:'This rectangle has 2 long sides and 2 short sides.',hint:'Find long and short sides.'},
  {k:'drag',say:'Put the half circle in the box.',pic:[box('z',80,68,46,38,'pale',undefined,{flat:true,line:true}),shape('a','quarter',30,22,30,'orange'),shape('b','circle',80,22,28,'pink'),shape('c','half',130,22,32,'lime')],move:['a','b','c'],into:{z:['c']},wrong:'A half circle has one straight side and one round side.',then:family(),after:'Half a circle has 1 straight side.',hint:'It looks like a bowl or a hill.'},
  {k:'choose',say:'What is this shape?',pic:[{id:'a',k:'pie',x:107,y:18,r:54,from:180,to:270,fill:'orange'}],options:[{t:'Quarter circle',ok:true},{t:'Half circle',why:'A half circle has just 1 straight side. This has 2.'},{t:'Triangle',why:'Is every side straight?'}],after:'2 straight sides and 1 round side: a quarter circle.',hint:'Count the straight sides.'},
  {k:'choose',story:'Siti is looking for a shape with no corners.',say:'Which one is it?',pic:[pic('g','girl',20,45,26),shape('a','square',56,45,26,'sky'),shape('b','circle',94,45,28,'pink'),shape('c','tri',134,46,30,'yellow')],options:[{t:'The circle',ok:true},{t:'The square',why:'It has 4 corners.'},{t:'The triangle',why:'It has 3 corners.'}],after:'A circle is round all the way. No corners.',hint:'Look for a shape with no points.'},
 ],
 film:{scenes:[
  {say:'Ravi has a box of shapes. They are all tumbled up.',pic:zoo},
  {say:'Every shape has a name. Look at its sides and corners.',pic:corners('t',80,45,tri(24),0,'yellow',false),then:corners('t',80,45,tri(24),0,'yellow',true,true)},
  {say:'Three straight sides and three corners. It is a triangle.',pic:corners('t',80,45,tri(24),0,'yellow',true,true),then:[...corners('t',80,45,tri(24),0,'yellow'),text('n',80,80,'triangle',10)]},
  {say:'Now Ravi turns it upside down. Is it still a triangle?',pic:corners('t',80,45,tri(24),180,'yellow'),ask:{options:['Yes','No'],ok:0,no:{1:'Count the corners again. Turning does not add or take any.'}}},
  {say:'Yes! Turning does not change the shape.',pic:corners('t',80,45,tri(24),180,'yellow'),then:corners('t',80,45,tri(24),360,'yellow')},
  {say:'Four corners. All four sides are the same. That is a square.',pic:corners('s',80,45,sq(22),0,'sky',true,true),then:corners('s',80,45,sq(22),45,'sky',true,true)},
  {say:'What about these two long sides and two short sides?',pic:corners('s',80,45,rec,0,'lime'),ask:{options:['Rectangle','Triangle','Circle'],ok:0,no:{1:'Count the corners. There are four.',2:'A circle has no corners.'}}},
  {say:'A rectangle. Now the round ones. Circle, half circle, quarter circle.',pic:corners('s',80,45,rec,0,'lime'),then:family()},
  {say:'Remember. Count sides and corners, any way round.',pic:zoo,then:zoo.map(s=>({...s,rot:(s.rot??0)+90}))},
 ]},
};
export default lesson;
