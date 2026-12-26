import type {FlowLesson} from '../types';
import base,{joined,loose,steps} from './p5s-wn-03';
import {work} from './shared-bignumbers';

/** Twin of p5s-wn-03: same film, its own numbers. The idea: rows are counted before adding; brackets join first. */
const lesson:FlowLesson={
 ...base,
 can:'work out questions with brackets in the right order',
 beats:[
  {k:'slide',say:'Slide to build 4 + 2 × 3.',min:1,max:4,start:1,goal:2,pic:v=>loose(4,v,3,`4 + ${v} × 3`),off:v=>`That is ${v} ${v===1?'row':'rows'}. 2 × 3 needs 2.`,then:loose(4,2,3,'4 + 6 = 10'),after:'2 rows of 3, then 4 more: 10.',hint:'2 × 3 is 2 rows of 3.'},
  {k:'slide',say:'Now (4 + 2) × 3. Slide the rows.',min:1,max:5,start:1,goal:3,pic:v=>joined(4,2,v,`(4 + 2) × ${v}`),off:v=>`That is × ${v}. We want × 3.`,then:joined(4,2,3,'6 × 3 = 18'),after:'Brackets join 4 and 2 first: 18.',hint:'3 rows.'},
  {k:'choose',story:'Mei works out 7 + 3 × 5 and writes 50.',say:'What went wrong?',pic:work(['7 + 3 × 5'],16),options:[{t:'She added before she multiplied',ok:true},{t:'She should have subtracted',why:'There is no take away sign.'},{t:'3 × 5 is not 15',why:'3 × 5 is 15. Look at the order.'}],then:work(['3 × 5 = 15','7 + 15 = 22']),after:'22. × comes before +.',hint:'Which step comes first?'},
  {k:'type',say:'Work out 5 + 2 × 2.',pic:loose(5,2,2,'5 + 2 × 2'),answer:'9',wrong:{'14':'2 × 2 first.','7':'2 × 2 is 4.'},then:loose(5,2,2,'5 + 4 = 9'),after:'9.',hint:'× first.'},
  {k:'type',say:'Work out 3 × (4 + 2).',pic:work(['3 × (4 + 2)'],16),answer:'18',wrong:{'14':'Brackets first: 4 + 2.','9':'3 × 6, not 3 + 6.'},then:joined(4,2,3,'3 × 6 = 18'),after:'18.',hint:'Brackets first.'},
  {k:'drag',say:'Put the steps for 20 − 3 × (1 + 4) in order.',pic:steps(['20 − 15','1 + 4','3 × 5']),move:['c0','c1','c2'],into:{z0:['c1'],z1:['c2'],z2:['c0']},wrong:'Brackets first, then ×, then −.',then:work(['1 + 4 = 5','3 × 5 = 15','20 − 15 = 5'],11),after:'The answer is 5.',hint:'Start inside the brackets.'},
  {k:'type',say:'Work out (6 + 3) × 4.',pic:work(['(6 + 3) × 4'],16),answer:'36',wrong:{'18':'Brackets first: 9, then × 4.','13':'9 × 4, not 9 + 4.'},then:work(['6 + 3 = 9','9 × 4 = 36']),after:'36.',hint:'What is 6 + 3?'},
  {k:'type',say:'Work out 15 − 9 ÷ 3.',pic:work(['15 − 9 ÷ 3'],16),answer:'12',wrong:{'2':'÷ comes before −.','6':'9 ÷ 3 = 3, then 15 − 3.'},then:work(['9 ÷ 3 = 3','15 − 3 = 12']),after:'12.',hint:'÷ first.'},
  {k:'choose',say:'12 ÷ 2 × 3. Which is right?',pic:work(['12 ÷ 2 × 3'],16),options:[{t:'Left to right: 18',ok:true},{t:'× first: 2',why:'× and ÷ are equals. Go from the left.'},{t:'Add first',why:'There is no + here.'}],then:work(['12 ÷ 2 = 6','6 × 3 = 18']),after:'× and ÷ go left to right.',hint:'They are partners.'},
  {k:'many',say:'Tap every one that equals 14.',cards:['2 + 4 × 3','(2 + 5) × 2','(2 + 4) × 3','20 − 3 × 2','8 + 2 × 4'],ok:[0,1,3],wrong:{2:'6 × 3 is 18.',4:'2 × 4 comes first: 8 + 8 = 16.'},after:'14 each, when the steps are in order.',hint:'Check each one carefully.'},
  {k:'type',story:'Ravi has 8 marbles and 2 bags of 4 more.',say:'Work out 8 + 2 × 4.',pic:loose(8,2,4,'8 + 2 × 4'),answer:'16',wrong:{'40':'2 × 4 comes first.','14':'2 × 4 means 2 rows of 4.'},then:loose(8,2,4,'8 + 8 = 16'),after:'16 marbles.',hint:'× first.'},
 ],
};
export default lesson;
