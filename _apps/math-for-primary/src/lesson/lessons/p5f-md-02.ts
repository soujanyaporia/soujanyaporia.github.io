import {centre} from '../../stage/kit';
import type {FlowLesson} from '../types';
import base,{match,slid} from './p5s-wn-02';
import {work} from './shared-bignumbers';

/** Twin of p5s-wn-02: same film, its own numbers. The idea: each times 10 moves the digits one place left. */
const lesson:FlowLesson={
 ...base,
 can:'multiply and divide by 10, 100, 1,000 and numbers like 40',
 beats:[
  {k:'slide',say:'Slide to multiply 23 by 10.',min:0,max:3,start:0,goal:1,pic:v=>slid(23,v,v?`23 × ${(10**v).toLocaleString('en-SG')}`:'23'),off:v=>v?`That is × ${(10**v).toLocaleString('en-SG')}. We want × 10.`:'Make the digits move.',after:'The digits move one place left, and 0 fills the gap.',hint:'Move one step.'},
  {k:'slide',say:'Now make 23 × 100.',min:0,max:3,start:0,goal:2,pic:v=>slid(23,v,v?`23 × ${(10**v).toLocaleString('en-SG')}`:'23'),off:v=>`That is × ${(10**v).toLocaleString('en-SG')}. We want × 100.`,after:'Two places left: 2,300.',hint:'100 is 10 × 10.'},
  {k:'drag',say:'Drag each answer under its question.',pic:match(['8 × 10','8 × 100','8 × 1,000'],['8,000','80','800']),move:['c0','c1','c2'],into:{z0:['c1'],z1:['c2'],z2:['c0']},wrong:'Count how many places the digit moves.',then:centre(match(['8 × 10','8 × 100','8 × 1,000'],['8,000','80','800']).map(s=>s.id==='c0'?{...s,x:132,y:70}:s.id==='c1'?{...s,x:28,y:70}:s.id==='c2'?{...s,x:80,y:70}:s)),after:'One move, two moves, three moves.',hint:'10 moves once, 1,000 three times.'},
  {k:'type',say:'What is 40 × 10?',pic:slid(40,0),answer:'400',wrong:{'40':'The digits must move.','4000':'That is × 100.','50':'Times 10, not add 10.'},then:slid(40,1,'40 × 10 = 400'),after:'400. The 0 from 40 moved too.',hint:'One place left.'},
  {k:'type',say:'What is 7,000 ÷ 100?',pic:slid(7000,0),answer:'70',wrong:{'700':'That is ÷ 10.','700000':'Dividing moves the digits right.'},then:slid(70,0,'7,000 ÷ 100 = 70'),after:'Two places right: 70.',hint:'Move two places right.'},
  {k:'choose',story:'Kai works out 50 × 400. He does 5 × 4 = 20, adds two zeros and writes 2,000.',say:'What went wrong?',pic:work(['50 × 400'],16),options:[{t:'He put back too few zeros',ok:true},{t:'5 × 4 is not 20',why:'5 × 4 is 20. Look at the zeros he put back.'},{t:'He should add 400 and 50',why:'The sign is times.'}],then:work(['50 × 400 = 5 × 4 × 10 × 100','= 20 × 1,000 = 20,000'],10),after:'50 has one zero, 400 has two: three moves.',hint:'Count the zeros in both numbers.'},
  {k:'choose',say:'To multiply by 30, you can…',pic:work(['25 × 30'],16),options:[{t:'× 3, then × 10',ok:true},{t:'× 3, then + 10',why:'30 is 3 × 10.'},{t:'× 10, then + 3',why:'Adding 3 does not give 30 lots.'}],then:work(['25 × 3 = 75','75 × 10 = 750']),after:'Two easy steps.',hint:'30 = 3 × 10.'},
  {k:'type',say:'Work out 4,000 ÷ 20.',pic:work(['4,000 ÷ 20'],16),answer:'200',wrong:{'2000':'Divide by 10 too.','80000':'This is dividing, not multiplying.','20':'4,000 ÷ 10 = 400, then halve.'},then:work(['4,000 ÷ 10 = 400','400 ÷ 2 = 200']),after:'200.',hint:'÷ 10, then ÷ 2.'},
  {k:'type',say:'Work out 6 × 700.',pic:work(['6 × 700'],16),answer:'4200',wrong:{'420':'× 100 as well.','42000':'One move too many.','706':'This is times.'},then:work(['6 × 7 = 42','42 × 100 = 4,200']),after:'4,200.',hint:'6 × 7 first.'},
  {k:'many',say:'Tap everything equal to 4,000.',cards:['40 × 10','40 × 100','8 × 500','400 × 10','4 × 100'],ok:[1,2,3],wrong:{0:'40 × 10 = 400.',4:'4 × 100 = 400.'},after:'Different questions, same answer.',hint:'Work out each one.'},
  {k:'type',say:'What is 5 × 600?',pic:work(['5 × 600'],16),answer:'3000',wrong:{'300':'5 × 6 = 30, then × 100.','30000':'One move too many.'},then:work(['5 × 6 = 30','30 × 100 = 3,000']),after:'3,000.',hint:'5 × 6 is 30.'},
  {k:'type',story:'A drink costs 80 cents. A shop sells 300 of them.',say:'How many cents is that?',pic:work(['80 × 300'],16),answer:'24000',wrong:{'2400':'80 has one zero and 300 has two.','380':'This is 300 lots: times.','240000':'One zero too many.'},then:work(['8 × 3 = 24','24 × 1,000 = 24,000']),after:'24,000 cents, which is $240.',hint:'8 × 3, then three moves.'},
 ],
};
export default lesson;
