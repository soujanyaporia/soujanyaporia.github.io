import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p6s-avg-01';
import {card,ground,towers} from './shared-percent';

/** Foundation twin of p6s-avg-01: the same film, with smaller numbers and one step at a time. */
const two=(a:number[],now=a,y?:number):Picture=>towers(a,now,{gap:44,names:['Ravi','Siti'],counts:true,...(y?{y,u:6}:{})});
const cards=(v:number[]):Picture=>v.map((n,i)=>card(`c${i}`,80+(i-(v.length-1)/2)*38,45,String(n),32,28,'white',14));
const lesson:FlowLesson={
 ...base,
 can:'find the average by sharing equally',
 beats:[
  {k:'drag',say:'Make the towers equal. Drag blocks from Ravi to Siti.',pic:[{id:'z',k:'box',x:102,y:ground(6)-7*3,w:19,h:14,fill:'pale',line:true,flat:true},...two([6,2])],move:['t0_5','t0_4'],into:{z:2},wrong:'Move 2 blocks, so that both towers are the same height.',then:two([6,2],[4,4]),after:'Both have 4. The average of 6 and 2 is 4.',hint:'Ravi gives 2.'},
  {k:'slide',say:'7 and 3 blocks. Slide to the height of each, shared equally.',min:1,max:9,start:2,goal:5,pic:v=>[...two([7,3],[v,v],74),text('u',80,8,`blocks used: ${2*v} of 10`,9)],off:v=>`Two towers of ${v} use ${2*v} blocks. There are 10.`,after:'10 blocks shared by 2 is 5 each.',hint:'Use all 10 blocks.'},
  {k:'type',say:'Average of 2, 5 and 8?',pic:towers([2,5,8],undefined,{gap:36,counts:true}),answer:'5',wrong:{'15':'That is the total. Share it by 3.','8':'That is the biggest number.','3':'3 is how many numbers there are.'},then:towers([2,5,8],[5,5,5],{gap:36,counts:true}),after:'2 + 5 + 8 = 15 and 15 ÷ 3 = 5.',hint:'Add, then share by 3.'},
  {k:'tap',say:'Tap the name of the tower that gives blocks away.',pic:towers([3,9,3],undefined,{gap:36,y:72,names:['A','B','C'],counts:true}),hit:['tn0','tn1','tn2'],ok:['tn1'],wrong:'That tower is short. It needs more blocks.',then:towers([3,9,3],[5,5,5],{gap:36,y:72,names:['A','B','C'],counts:true}),after:'B gives 2 to A and 2 to C. Each has 5.',hint:'Which tower is taller than the rest?'},
  {k:'choose',say:'To find an average, what do you do?',pic:cards([4,6,8]),options:[{t:'Add, then divide by how many',ok:true},{t:'Take the biggest',why:'Can everyone have as much as the biggest?'},{t:'Just add them',why:'That gives the total. It still has to be shared.'}],after:'4 + 6 + 8 = 18, and 18 ÷ 3 = 6.',hint:'Think of sharing equally.'},
  {k:'type',say:'What is the average of 10, 20, 30 and 40?',pic:cards([10,20,30,40]),answer:'25',wrong:{'100':'That is the total. Share it by 4.','30':'Add all four, then share by 4.','40':'That is the biggest.'},after:'100 ÷ 4 = 25.',hint:'Total ÷ 4.'},
  {k:'type',story:'Jun read 6, 0 and 9 pages on three days.',say:'What was his average per day?',pic:cards([6,0,9]),answer:'5',wrong:{'15':'That is the total for three days.','7.5':'The day with 0 pages still counts.','9':'That was his best day.'},after:'15 pages ÷ 3 days = 5 pages.',hint:'There are three days.'},
  {k:'many',say:'Tap every pair with an average of 6.',cards:['5 and 7','3 and 9','6 and 6','4 and 10','0 and 12'],ok:[0,1,2,4],wrong:{3:'4 + 10 = 14, and half of 14 is 7.'},after:'Each pair adds to 12, so each averages 6.',hint:'The two must add to 12.'},
  {k:'type',story:'Three bowls of noodles cost $4, $5 and $6 at different stalls.',say:'What is the average price?',pic:[pic('g','girl',30,44,36),card('a',70,44,'$4',28,24,'white',12),card('b',104,44,'$5',28,24,'white',12),card('c',138,44,'$6',28,24,'white',12)],answer:'5',unit:'dollars',wrong:{'15':'That is all three prices added.','6':'That is the most expensive one.','4':'That is the cheapest one.'},after:'$15 ÷ 3 = $5.',hint:'Add, then divide by 3.'},
 ],
};
export default lesson;
