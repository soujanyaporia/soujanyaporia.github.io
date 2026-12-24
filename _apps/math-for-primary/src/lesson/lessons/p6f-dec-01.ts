import {box,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Multiply and divide decimals. The idea: work as whole numbers, then let an estimate (or the picture) place the point.
 * What children get wrong: 0.2 × 0.4 written as 0.8, because tenths of tenths are hundredths; and thinking ÷ always makes smaller.
 */
/** One whole square, with a rectangle `a` tenths wide and `b` tenths tall coloured. */
const area=(a:number,b:number,label='',sub=''):Picture=>{const out:Picture=[box('bg',54,45,80,80,'white',undefined,{flat:true,line:true,r:.6})];
 for(let c=0;c<a;c++)for(let r=0;r<b;r++)out.push(box(`c${c}_${r}`,14+8*(c+.5),5+8*(r+.5),8,8,'blue',undefined,{flat:true,r:0}));
 for(let k=1;k<10;k++)out.push(line('v'+k,14+8*k,5,14+8*k,85,'grey',{w:.5}),line('h'+k,14,5+8*k,94,5+8*k,'grey',{w:.5}));
 if(label)out.push(text('lab',128,44,label,Math.min(15,110/label.length),'blue'));if(sub)out.push(text('sub',128,62,sub,Math.min(9,110/sub.length)));return out;};
/** `n` tenths in a row, tied into groups of `g`: how many groups? */
const groups=(n:number,g:number,label=''):Picture=>{const w=Math.min(10,140/n),x=80-n*w/2,out:Picture=Array.from({length:n},(_,i)=>box('t'+i,x+w*(i+.5),42,w,24,(['blue','orange','green','purple','teal','pink'] as const)[g?Math.floor(i/g)%6:0],undefined,{flat:true,line:true,r:.6}));
 out.push(text('a',80,19,`${n} tenths`,10),...(label?[text('lab',80,74,label,13,'blue')]:[]));return out;};
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const tag=(id:string,x:number,t:string):Picture[number]=>box(id,x,56,42,24,'white',t,{size:12,line:true});
const lesson:FlowLesson={
 can:'multiply and divide decimals, and check the answer is a sensible size',
 beats:[
  {k:'slide',say:'The square is 1. Colour 0.4 of the 0.2 strip.',min:1,max:10,start:10,goal:4,pic:v=>area(2,v,`0.2 × ${v/10}`),off:v=>`That is ${v/10}. We want 0.4.`,then:area(2,4,'0.08','8 of 100 squares'),after:'0.2 × 0.4 is 8 little squares out of 100: 0.08.',hint:'4 rows high.'},
  {k:'choose',story:'Siti works out 0.2 × 0.4 and writes 0.8.',say:'What did she miss?',pic:area(2,4,'0.8 ?'),options:[{t:'Tenths × tenths give hundredths',ok:true},{t:'She should add',why:'Adding does not find a part of a part.'},{t:'Nothing, it is right',why:'0.8 would colour most of the square. Look how little is blue.'}],then:area(2,4,'0.08','8 hundredths'),after:'A part of a part is small: 0.08.',hint:'Count the blue squares.'},
  {k:'slide',say:'How many 0.3s fit in 1.2? Tie up the tenths.',min:1,max:6,start:1,goal:3,pic:v=>groups(12,v,`${v} in each group`),off:v=>`Those groups are 0.${v} each. We want 0.3.`,then:groups(12,3,'1.2 ÷ 0.3 = 4'),after:'12 tenths ÷ 3 tenths = 4 groups.',hint:'Each group has 3 tenths.'},
  {k:'type',say:'1.5 ÷ 0.5 = ?',pic:groups(15,0),answer:'3',wrong:{'0.3':'Count how many halves fit in 1.5.','30':'15 tenths ÷ 5 tenths, not ÷ 5 ones.'},then:groups(15,5,'3 groups of 0.5'),after:'15 tenths ÷ 5 tenths = 3.',hint:'How many groups of 5 tenths?'},
  {k:'tap',say:'Estimate first. Tap the sensible answer to 6.2 × 0.5.',pic:[...q('6.2 × 0.5').map(s=>({...s,y:28})),tag('a',32,'0.31'),tag('b',80,'3.1'),tag('c',128,'31')],hit:['a','b','c'],ok:['b'],wrong:{a:'Half of about 6 is about 3, not 0.3.',c:'0.5 is a half. The answer is smaller than 6.2.'},after:'Half of 6.2 is 3.1.',hint:'× 0.5 is the same as half.'},
  {k:'type',say:'119 × 7 = 833. So 1.19 × 0.7 = ?',pic:q('1.19 × 0.7'),answer:'0.833',wrong:{'8.33':'1.19 × 0.7 is less than 1.19.','83.3':'Estimate: 1 × 0.7 is about 0.7.'},then:q('1.19 × 0.7 = 0.833','about 1 × 0.7 = 0.7'),after:'The estimate 0.7 shows where the point goes.',hint:'About 1 × 0.7.'},
  {k:'type',say:'2.76 × 0.2 = ?',pic:q('2.76 × 0.2'),answer:'0.552',wrong:{'5.52':'× 0.2 is a fifth. About 3 ÷ 5 is 0.6.','55.2':'The answer is smaller than 2.76.'},then:q('2.76 × 0.2 = 0.552','276 × 2 = 552, about 0.6'),after:'276 × 2 = 552, placed by the estimate: 0.552.',hint:'276 × 2, then think about the size.'},
  {k:'choose',say:'Which has the same answer as 0.69 ÷ 0.2?',pic:q('0.69 ÷ 0.2'),options:[{t:'6.9 ÷ 2',ok:true},{t:'69 ÷ 2',why:'Both numbers must be made bigger by the same amount.'},{t:'0.69 ÷ 2',why:'Only one number changed, so the answer changes.'}],then:q('0.69 ÷ 0.2 = 6.9 ÷ 2','both × 10'),after:'Multiply both by 10 and the answer stays the same.',hint:'Make the divisor a whole number.'},
  {k:'type',say:'So 0.69 ÷ 0.2 = ?',pic:q('6.9 ÷ 2'),answer:'3.45',wrong:{'0.345':'0.2 fits into 0.69 more than 3 times.','34.5':'About 0.6 ÷ 0.2 is 3.','3.4':'Carry on: the last half is 0.05.'},then:q('0.69 ÷ 0.2 = 3.45','about 3, because 0.6 ÷ 0.2 = 3'),after:'6.9 ÷ 2 = 3.45.',hint:'Halve 6.9.'},
  {k:'type',say:'1.428 ÷ 0.4 = ?',pic:q('1.428 ÷ 0.4'),answer:'3.57',wrong:{'0.357':'0.4 fits more than 3 times into 1.4.','35.7':'About 1.4 ÷ 0.4 is 3.5.'},then:q('14.28 ÷ 4 = 3.57','both × 10'),after:'14.28 ÷ 4 = 3.57.',hint:'14.28 ÷ 4.'},
  {k:'type',story:'A roll of ribbon is 4.5 m long. Each bow needs 0.3 m.',say:'How many bows can be made?',pic:[pic('g','gift',34,45,40),text('a',106,40,'4.5 m',17,'blue'),text('b',106,66,'0.3 m each',11)],answer:'15',wrong:{'1.5':'Each bow is small, so there are many bows.','1.35':'We need how many 0.3s fit, so divide.','150':'45 tenths ÷ 3 tenths.'},then:q('4.5 ÷ 0.3 = 15','45 ÷ 3 = 15'),after:'15 bows.',hint:'45 tenths ÷ 3 tenths.'},
 ],
 film:{scenes:[
  {say:'Siti says zero point two times zero point four is zero point eight. Is it?',pic:area(0,0,'0.2 × 0.4'),then:area(0,0,'0.8 ?')},
  {say:'This square is one whole. Colour a strip that is zero point two wide.',pic:area(0,0,'1 whole'),then:area(2,10,'0.2')},
  {say:'Now keep only zero point four of that strip. How much of the square is left?',pic:area(2,10,'0.2'),then:area(2,4,'?')},
  {say:'The whole square has one hundred little squares. How much is coloured?',pic:area(2,4,'?'),ask:{options:['8 hundredths','8 tenths','6 tenths'],ok:0,no:{1:'Eight tenths would be eight whole columns.',2:'That adds the two numbers. Count the blue squares.'}}},
  {say:'Eight hundredths. A part of a part is small.',pic:area(2,4,'?'),then:area(2,4,'0.08')},
  {say:'So work two times four, then use the size to place the point.',pic:q('2 × 4 = 8'),then:q('0.2 × 0.4 = 0.08','tenths × tenths = hundredths')},
  {say:'Dividing asks: how many fit? How many zero point threes are in one point two?',pic:groups(12,0),ask:{options:['4','0.4','36'],ok:0,no:{1:'Count the groups of three tenths.',2:'That multiplies. We ask how many threes fit into twelve.'}}},
  {say:'Four. Twelve tenths hold four groups of three tenths.',pic:groups(12,0),then:groups(12,3,'1.2 ÷ 0.3 = 4')},
  {say:'Remember: work with whole numbers, then check the size with an estimate.',pic:q('1.19 × 0.7'),then:q('1.19 × 0.7 = 0.833','about 1 × 0.7')},
 ]},
};
export default lesson;
