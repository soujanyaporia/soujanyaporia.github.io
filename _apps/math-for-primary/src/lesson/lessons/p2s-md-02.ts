import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {array,deal,say} from './shared-numbers';

/**
 * Times and divide belong together. The idea: times builds the total from equal groups; divide takes the total apart again.
 * What children miss: multiplying when the total is already known (20 ÷ 5 done as 20 × 5).
 */
const build=(g:number,label:string):Picture=>[...deal(g*3,g,g*3,'group',3,{w:Math.max(64,Math.min(156,g*40)),r:g>4?3.6:4.2,y:47}),...say(label,72,12)];
const back=(done:number,label=''):Picture=>[...deal(15,5,done,'share',3,{w:150,r:3.6,y:47}),...(label?say(label,72,10):[])];
const rows=(r:number,c:number,label:string):Picture=>[...array('a',r,c,80-(c-1)*7,36-(r-1)*7,14,'blue'),...say(label,80,11)];
const lesson:FlowLesson={
 can:'choose times or divide, and use one to check the other',
 beats:[
  {k:'slide',say:'Make 4 bags with 3 marbles each.',min:1,max:4,start:1,goal:4,pic:v=>build(v,`${v} × 3 = ${v*3}`),off:v=>`${v} bag${v>1?'s':''}. We want 4.`,after:'4 groups of 3 make 12. That is times.',hint:'Slide to 4.'},
  {k:'slide',say:'Now share the 15 marbles back into 5 bags.',min:0,max:15,start:0,goal:15,pic:v=>back(v),off:v=>v%5?'Give every bag the same.':'Keep going until the pile is empty.',then:back(15,'15 ÷ 5 = 3'),after:'Sharing back gives 3 each: 15 ÷ 5 = 3.',hint:'Slide all the way.'},
  {k:'choose',story:'Ana has 20 shells to put equally into 5 jars.',say:'Which sum should she do?',pic:deal(20,5,0,'share',4,{w:150,r:3,y:47}),options:[{t:'20 ÷ 5',ok:true},{t:'20 × 5',why:'She already has all 20. She is splitting them.'},{t:'20 − 5',why:'That takes 5 away once. Make 5 equal jars.'}],then:[...deal(20,5,20,'share',4,{w:150,r:3,y:47}),...say('20 ÷ 5 = 4',73)],after:'Total known, so divide: 4 shells in each jar.',hint:'Does she have the total already?'},
  {k:'choose',story:'5 children each bring 2 stickers.',say:'Which sum finds all the stickers?',pic:deal(10,5,10,'group',2,{w:150,r:4,y:47}),options:[{t:'5 × 2',ok:true},{t:'5 ÷ 2',why:'We do not know the total yet. We are building it.'},{t:'5 + 2',why:'That is 7. Count 5 groups of 2.'}],then:[...deal(10,5,10,'group',2,{w:150,r:4,y:47}),...say('5 × 2 = 10',73)],after:'Groups known, total unknown: times.',hint:'Do we know the total?'},
  {k:'type',say:'3 × 4 = 12. So what is 12 ÷ 3?',pic:rows(3,4,'3 × 4 = 12'),answer:'4',wrong:{'36':'Dividing makes smaller. Split 12 into 3 rows.','9':'That is 12 take 3.','3':'That is the number of rows.'},then:rows(3,4,'12 ÷ 3 = 4'),after:'Each row has 4: 12 ÷ 3 = 4.',hint:'How many in one row?'},
  {k:'type',say:'You know 5 × 5 = 25. What is 25 ÷ 5?',pic:rows(5,5,'5 × 5 = 25'),answer:'5',wrong:{'20':'That is 25 take 5.','30':'Dividing makes smaller.'},then:rows(5,5,'25 ÷ 5 = 5'),after:'Divide undoes times.',hint:'5 rows with how many each?'},
  {k:'tap',say:'Tap the number sentence that undoes 2 × 6 = 12.',pic:[box('a',43,30,62,22,'sky','12 ÷ 2 = 6',{size:9}),box('b',117,30,62,22,'sky','12 + 2 = 14',{size:9}),box('c',80,64,62,22,'sky','6 − 2 = 4',{size:9})],hit:['a','b','c'],ok:['a'],wrong:{b:'Adding is not the opposite of times.',c:'This does not start from 12.'},after:'12 ÷ 2 = 6 takes apart what 2 × 6 built.',hint:'Start from the total, 12.'},
  {k:'drag',say:'Times or divide? Drag each story.',pic:[box('a',41,18,72,18,'sky','4 bags of 5',{size:9}),box('b',119,18,72,18,'lime','18 among 3',{size:9}),box('z0',41,58,66,36,'pale','',{flat:true,line:true}),box('z1',119,58,66,36,'pale','',{flat:true,line:true}),text('t',41,85,'×',14),text('d',119,85,'÷',14)],move:['a','b'],into:{z0:['a'],z1:['b']},wrong:'Do you know the total? If so, divide.',after:'4 bags of 5 builds a total. 18 among 3 splits one.',hint:'Where is the total?'},
  {k:'many',say:'Tap every sentence that goes with 3 × 5 = 15.',cards:['15 ÷ 3 = 5','15 ÷ 5 = 3','15 × 3 = 5','5 × 3 = 15','15 − 3 = 12'],ok:[0,1,3],wrong:{2:'Times never makes 15 into 5.',4:'True, but it does not use 3 and 5 as groups.'},after:'Times and divide use the same three numbers.',hint:'Use 3, 5 and 15.'},
  {k:'type',story:'A void deck has 24 chairs in rows of 4.',say:'How many rows?',pic:[...array('a',1,4,59,34,14,'brown'),text('one',80,54,'one row',9),text('all',80,76,'24 chairs altogether',10)],answer:'6',wrong:{'96':'The 24 chairs are all there. Split them.','20':'That takes away one row only.','28':'Do not add. Make groups of 4.'},then:[...array('a',6,4,62,12,12,'brown')],after:'6 × 4 = 24, so 24 ÷ 4 = 6.',hint:'What times 4 makes 24?'},
 ],
 film:{scenes:[
  {say:'Ravi has some empty bags. He puts three marbles into each.',pic:build(1,'1 × 3 = 3')},
  {say:'Two bags, three bags, four, five. Fifteen marbles altogether.',pic:build(1,'1 × 3 = 3'),then:build(5,'5 × 3 = 15')},
  {say:'Five bags of three. Five times three equals fifteen.',pic:back(15),then:back(15,'5 × 3 = 15')},
  {say:'He tips them all out. Where did they come from?',pic:back(15,'5 × 3 = 15'),then:back(0)},
  {say:'He shares fifteen back into five bags. How many in each?',pic:back(0),ask:{options:['Three','Fifteen','Ten'],ok:0,no:{1:'That is all of them in one bag.',2:'Ten is fifteen take five. Share them out instead.'}}},
  {say:'Three each. Dividing puts it back how it was.',pic:back(0),then:back(15,'15 ÷ 5 = 3')},
  {say:'Uncle Tan has twenty-four eggs in boxes of four. Times or divide?',pic:say('24 eggs, 4 a box',48,13),ask:{options:['Divide','Times'],ok:0,no:{1:'We already have all twenty-four eggs.'}}},
  {say:'Divide, because the total is known. Six boxes.',pic:say('24 ÷ 4',48,20),then:[...deal(24,6,24,'group',4,{w:156,r:2.8,y:48}),...say('24 ÷ 4 = 6',72,11)]},
  {say:'Remember: times builds the total, divide takes it apart.',pic:rows(3,4,'3 × 4 = 12'),then:rows(3,4,'12 ÷ 3 = 4')},
 ]},
};
export default lesson;
