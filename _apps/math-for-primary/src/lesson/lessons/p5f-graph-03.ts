import {box,dot,line} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-graph-02';
import {lineGraph,up} from './shared-data';

/**
 * Read a line graph, for older children. The idea: points are amounts; rise or fall is one point taken from another.
 * What children get wrong: they give the value when asked for the change, or read the slope as the value.
 */
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun'],V=[40,60,80,70,70,30];
const Y=up(72,56,80),X=(i:number)=>26+24*i;
const sales=(more:Picture=[],v=V,names=MONTHS):Picture=>[...lineGraph('g',{x:26,y:72,w:120,h:56,max:80,step:10,names,values:v,labels:n=>n%20===0,title:'Bicycles sold'}),...more];
const read=(i:number):Picture=>sales([line('cur',X(i),72,X(i),Y(V[i]),'red',{dash:true,w:1.2}),line('curh',26,Y(V[i]),X(i),Y(V[i]),'red',{dash:true,w:1.2}),dot('ring',X(i),Y(V[i]),3.4,'red'),box('val',X(i)+(i<5?11:-11),Y(V[i])+(V[i]>60?8:-7),18,11,'yellow',String(V[i]),{size:8,flat:true})]);
const say=(t:string):Picture=>sales().map(s=>s.id==='gtitle'?{...s,t,fill:'orange',size:9} as typeof s:s);
const lesson:FlowLesson={
 film:base.film,
 can:'read a line graph and say how much it rose or fell',
 beats:[
  {k:'slide',say:'Slide to the month when the most bicycles were sold.',min:0,max:5,start:0,goal:2,pic:read,off:i=>`${MONTHS[i]} shows ${V[i]}. Look for the highest point.`,after:'March is the highest point: 80 bicycles.',hint:'Find the highest dot.'},
  {k:'drag',say:'In July, 50 bicycles were sold. Drag the dot there.',pic:[...lineGraph('g',{x:26,y:72,w:120,h:56,max:80,step:10,names:[...MONTHS,'Jul'],values:[...V,0],labels:n=>n%20===0}).filter(s=>!['gs6','gp6'].includes(s.id)),box('z',146,Y(50),8,4,'none','',{flat:true}),dot('p',150,8,3.4,'orange')],move:['p'],into:{z:['p']},wrong:'Find Jul along the bottom, then go up to 50.',then:lineGraph('g',{x:26,y:72,w:120,h:56,max:80,step:10,names:[...MONTHS,'Jul'],values:[...V,50],labels:n=>n%20===0}),after:'Halfway between 40 and 60, above July.',hint:'50 is between the lines marked 40 and 60.'},
  {k:'type',say:'How much did sales go up from January to February?',pic:sales(),answer:'20',wrong:{'60':'That is February’s amount. How much more than January?','100':'The rise is the difference: take away, do not add.','2':'Each line is 10 bicycles.'},then:say('60 − 40 = 20'),after:'40 up to 60 is a rise of 20.',hint:'Read both points.'},
  {k:'type',say:'How much did sales fall from May to June?',pic:sales(),answer:'40',wrong:{'30':'That is June’s amount. How far did it drop?','70':'That is May’s amount.','4':'Each line is 10 bicycles.'},then:say('70 − 30 = 40'),after:'70 down to 30 is a fall of 40.',hint:'Take away the lower from the higher.'},
  {k:'tap',say:'Tap the point where the fewest bicycles were sold.',pic:sales().map(s=>s.id.startsWith('gp')?{...s,r:4} as typeof s:s),hit:['gp0','gp2','gp4','gp5'],ok:['gp5'],wrong:{gp0:'January had 40. There is a lower point.',gp2:'That is the highest point.',gp4:'May had 70.'},then:say('June: 30'),after:'June is the lowest point, with 30.',hint:'The lowest dot.'},
  {k:'choose',say:'Between which two months was there no change?',pic:sales(),options:[{t:'April and May',ok:true},{t:'March and April',why:'The line goes down there, from 80 to 70.'},{t:'May and June',why:'That is the steepest fall.'}],after:'A flat line: 70 in both months.',hint:'Look for a flat piece.'},
  {k:'choose',story:'Mei is asked how much sales went up from February to March. She says 80.',say:'What went wrong?',pic:sales(),options:[{t:'She gave March’s amount, not the rise',ok:true},{t:'She read April',why:'April shows 70, not 80.'},{t:'She should add 60 and 80',why:'Adding gives the total of two months, not the rise.'}],then:say('80 − 60 = 20'),after:'The rise is 80 − 60 = 20.',hint:'How much more is 80 than 60?'},
  {k:'choose',say:'Which change was the biggest?',pic:sales(),options:[{t:'May to June',ok:true},{t:'January to February',why:'That rise is 20.'},{t:'March to April',why:'That fall is only 10.'}],after:'May to June fell by 40, the steepest line.',hint:'The steepest line changes the most.'},
  {k:'type',say:'How many bicycles were sold in January and February together?',pic:sales(),answer:'100',wrong:{'20':'Together means add.','60':'Add January too.','10':'Each line is 10 bicycles.'},then:say('40 + 60 = 100'),after:'40 + 60 = 100.',hint:'Read both points and add.'},
  {k:'many',say:'Tap every true sentence.',pic:sales(),cards:['Sales rose from Jan to Mar','Sales fell by 10 in April','June had the fewest','April sold more than March'],ok:[0,1,2],wrong:{3:'April is 70 and March is 80.'},after:'Read each point, then compare.',hint:'Check each month.'},
 ],
};
export default lesson;
