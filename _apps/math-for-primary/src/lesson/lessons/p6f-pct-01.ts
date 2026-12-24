import {box,grid,pic,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5-percent-meaning';
import {card,hundred,pbar} from './shared-percent';

/**
 * Foundation twin of p5-percent-meaning: the same film, but the whole is often not 100.
 * What children get wrong: reading the number of things as the percentage.
 */
const sq=(n:number,sub=''):Picture=>[...hundred(n),text('big',124,46,`${n}%`,20,'orange'),...(sub?[text('sub',124,64,sub,8)]:[])];
/** 50 squares, 10 across, filled from the bottom of each column. */
const fifty=(n:number,label:string):Picture=>[...grid('f',20,9,12,10,5,(c,r)=>c*5+(4-r)<n?'orange':'white'),text('lab',80,81,label,9)];
const lesson:FlowLesson={
 ...base,
 can:'turn a share of any whole into a percentage',
 beats:[
  {k:'slide',say:'Slide to colour 30% of the 100 squares.',min:0,max:100,start:60,goal:30,pic:v=>sq(v,`${v} out of 100`),off:v=>`That is ${v}%. We want 30%.`,after:'30% means 30 out of every 100.',hint:'Each column is 10%.'},
  {k:'slide',say:'Only 50 squares now. Colour 30% of them.',min:0,max:50,start:30,goal:15,pic:v=>fifty(v,`${v} of 50 squares`),off:v=>v===30?'30 squares is 30 out of 50. That is more than half.':`${v} out of 50 is ${2*v}%.`,after:'30 out of every 100 is 15 out of 50.',hint:'50 is half of 100.'},
  {k:'type',story:'Hui scored 8 marks out of 50.',say:'What percentage is that?',pic:strip('s',14,48,132,26,50,8),answer:'16',unit:'%',wrong:{'8':'That would be 8 out of 100. This test has only 50 marks.','4':'50 has to double to make 100. So must the 8.','42':'That is the number of marks missed.'},then:[...pbar(25,4,{4:'8',25:'50'},{4:'16%',25:'100%'}),text('m',80,78,'8 out of 50 = 16 out of 100',9)],after:'Double both: 8 out of 50 is 16 out of 100, so 16%.',hint:'50 × 2 = 100.'},
  {k:'choose',say:'7 out of 20 pupils cycle. What percentage is that?',pic:strip('s',14,45,132,28,20,7),options:[{t:'35%',ok:true},{t:'7%',why:'7% would be 7 out of 100. There are only 20 pupils.'},{t:'13%',why:'13 is the number who do not cycle.'}],then:pbar(20,7,{0:'0',7:'7',20:'20'},{0:'0%',7:'35%',20:'100%'}),after:'20 × 5 = 100, so 7 × 5 = 35.',hint:'Each pupil is one of 20 equal parts of 100%.'},
  {k:'tap',say:'Tap the square that is 25% red.',pic:[card('a',42,45,'',64,66),card('b',118,45,'',64,66),...grid('l',27,15,15,2,2,(c,r)=>c===0&&r===0?'red':'white'),text('lt',42,66,'1 of 4',9),...grid('r',95.5,15,9,5,5,(_,r)=>r===0?'red':'white'),text('rt',118,72,'5 of 25',9),box('oa',42,45,64,66,'none',undefined,{flat:true}),box('ob',118,45,64,66,'none',undefined,{flat:true})],hit:['oa','ob'],ok:['oa'],wrong:'5 out of 25 is one fifth. That is 20%.',after:'1 out of 4 is 25 out of 100.',hint:'25% is one quarter.'},
  {k:'type',say:'12 of 40 stalls sell drinks. What percentage is that?',pic:strip('s',14,45,132,28,40,12),answer:'30',unit:'%',wrong:{'12':'That is out of 40, not out of 100.','28':'That is the number of other stalls.','40':'40 is the whole.'},then:pbar(10,3,{0:'0',3:'12',10:'40'},{0:'0%',3:'30%',10:'100%'}),after:'12 out of 40 is 3 out of 10, which is 30%.',hint:'Each tenth of 40 is 4 stalls.'},
  {k:'choose',story:'30% of 80 pencils are sharpened.',say:'How many pencils is that?',pic:[pic('p','pencil',80,44,56)],options:[{t:'24',ok:true},{t:'30',why:'30% is a share, not a count. There are only 80 pencils.'},{t:'50',why:'That takes 30 away from 80.'}],then:pbar(10,3,{0:'0',3:'24',10:'80'},{0:'0%',3:'30%',10:'100%'}),after:'10% of 80 is 8, so 30% is 24 pencils.',hint:'Find 10% of 80.'},
  {k:'drag',say:'Drag each score to its percentage.',pic:[card('p',42,66,'',60,34,'pale'),card('q',118,66,'',60,34,'pale'),text('tp',42,43,'50%',12,'orange'),text('tq',118,43,'40%',12,'orange'),card('a',42,16,'6 of 15',44),card('b',118,16,'9 of 18',44)],move:['a','b'],into:{p:['b'],q:['a']},wrong:'50% means half. Which score is half of its whole?',after:'9 is half of 18. 6 of 15 is 2 of 5, which is 40%.',hint:'Which one is exactly half?'},
  {k:'many',say:'Tap every one that is 20%.',cards:['20 of 100','10 of 50','20 of 50','5 of 25','2 of 10'],ok:[0,1,3,4],wrong:{2:'20 out of 50 is 40 out of 100.'},after:'Each of these is one fifth of its whole.',hint:'20% means 1 in every 5.'},
  {k:'type',story:'At the void deck, 18 of 25 chairs are taken.',say:'What percentage of the chairs is taken?',pic:strip('s',14,45,132,28,25,18),answer:'72',unit:'%',wrong:{'18':'That is out of 25 chairs.','28':'That is the percentage still empty.','36':'25 goes into 100 four times, not twice.'},then:sq(72,'18 out of 25'),after:'25 × 4 = 100, so 18 × 4 = 72.',hint:'25 × 4 = 100.'},
 ],
};
export default lesson;
