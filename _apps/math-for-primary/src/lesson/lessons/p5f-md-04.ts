import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {work} from './shared-bignumbers';

/**
 * Tables you can trust. The idea: a fact you know, plus or minus one row, gives the next one.
 * What children get wrong: treating every fact as new, and guessing when stuck.
 */
/** `rows` of `c` dots. Rows up to `known` are blue (the fact you know), the rest orange. */
const arr=(rows:number,c:number,known=rows,note=''):Picture=>{const u=Math.min(8,62/Math.max(rows,1),100/c),x0=80-c*u/2,out:Picture=[];for(let r=0;r<rows;r++)for(let k=0;k<c;k++)out.push(box(`g${r}_${k}`,x0+u*k+u/2,8+u*r+u/2,u-1.2,u-1.2,r<known?'blue':'orange',undefined,{flat:true,r:u/2}));if(note)out.push(text('note',80,84,note,11,'ink'));return out;};
const lesson:FlowLesson={
 can:'work out a times or divide fact from one you know',
 beats:[
  {k:'slide',say:'You know 5 × 6 = 30. Slide to get 7 rows.',min:4,max:8,start:5,goal:7,pic:v=>arr(v,6,5,v===5?'5 × 6 = 30':`${v} rows of 6`),off:v=>`That is ${v} rows. We want 7.`,then:arr(7,6,5,'30 + 12 = 42'),after:'2 more rows of 6 is 12 more, so 7 × 6 = 42.',hint:'2 rows more than 5.'},
  {k:'tap',say:'Tap every dot we add to 5 × 8.',pic:arr(6,8,5),hit:arr(6,8,5).map(s=>s.id),ok:Array.from({length:8},(_,i)=>`g5_${i}`),wrong:'A blue dot is in the 5 rows you already know.',then:arr(6,8,5,'40 + 8 = 48'),after:'6 × 8 is 5 × 8 and one more 8.',hint:'Find the orange row.'},
  {k:'type',say:'So 6 × 8 is…',pic:arr(6,8,5,'5 × 8 = 40'),answer:'48',wrong:{'46':'Add one whole row of 8.','45':'The extra row has 8.','56':'That is 7 × 8.'},then:arr(6,8,5,'40 + 8 = 48'),after:'40 + 8 = 48.',hint:'40 and one more 8.'},
  {k:'choose',say:'9 × 7: which known fact helps most?',pic:arr(9,7,9),options:[{t:'10 × 7, take away one 7',ok:true},{t:'9 + 7',why:'That only adds 9 and 7.'},{t:'9 × 9',why:'That does not give rows of 7.'}],then:work(['10 × 7 = 70','70 − 7 = 63']),after:'9 × 7 = 63.',hint:'9 rows is one row less than 10.'},
  {k:'type',say:'Work out 9 × 6.',pic:arr(9,6,9),answer:'54',wrong:{'60':'Take away one 6 from 60.','66':'That adds a row instead.','56':'60 − 6 = 54.'},then:work(['10 × 6 = 60','60 − 6 = 54']),after:'54.',hint:'10 sixes, then one fewer.'},
  {k:'choose',say:'You know 6 × 7 = 42. What is 7 × 6?',pic:arr(6,7,6),options:[{t:'42',ok:true},{t:'49',why:'7 × 7 is 49. Turn the same rectangle.'},{t:'36',why:'6 × 6 is 36.'}],then:arr(7,6,7,'7 × 6 = 42'),after:'Turning the rectangle does not change the number of dots.',hint:'Turn the picture.'},
  {k:'choose',story:'Irfan says 56 ÷ 8 is 8.',say:'How can he check?',pic:work(['56 ÷ 8 = 8 ?'],14),options:[{t:'Work out 8 × 8',ok:true},{t:'Work out 56 × 8',why:'That is far bigger.'},{t:'Work out 56 + 8',why:'Adding does not undo sharing.'}],then:work(['8 × 8 = 64','not 56, so it is wrong']),after:'8 × 8 = 64, not 56. Times checks divide.',hint:'Use times to check.'},
  {k:'type',say:'So what is 56 ÷ 8?',pic:work(['? × 8 = 56'],16),answer:'7',wrong:{'8':'8 rows of 8 is 64.','6':'6 × 8 = 48.'},then:work(['7 × 8 = 56','56 ÷ 8 = 7']),after:'7 × 8 = 56.',hint:'How many 8s make 56?'},
  {k:'many',say:'Tap every fact that comes from 4 × 6 = 24.',cards:['6 × 4 = 24','24 ÷ 4 = 6','24 ÷ 6 = 4','24 × 4 = 6','4 + 6 = 24'],ok:[0,1,2],wrong:{3:'24 × 4 is much bigger than 6.',4:'4 + 6 is 10.'},after:'One rectangle gives four facts.',hint:'Think of 4 rows of 6.'},
  {k:'drag',say:'Build 8 × 4 from 4 × 4. Drag one more block.',pic:[...arr(4,4,4),...[box('z',80,62,36,30,'pale','',{flat:true,line:true}),box('p',28,30,22,22,'orange','4 × 4',{size:8}),box('q',134,30,22,22,'grey','4 + 4',{size:8})]],move:['p','q'],into:{z:['p']},wrong:'Adding 4 and 4 is not another 4 rows.',then:arr(8,4,4,'16 + 16 = 32'),after:'Double 4 rows: 16 + 16 = 32.',hint:'8 rows is 4 rows twice.'},
  {k:'type',say:'Double it: 8 × 7, from 4 × 7 = 28.',pic:arr(8,7,4,'4 × 7 = 28'),answer:'56',wrong:{'32':'Double 28, not add 4.','48':'28 + 28 = 56.'},then:arr(8,7,4,'28 + 28 = 56'),after:'56.',hint:'28 and 28.'},
  {k:'type',story:'A classroom has 36 chairs in 4 equal rows.',say:'How many chairs in each row?',pic:work(['36 ÷ 4'],16),answer:'9',wrong:{'8':'4 × 8 = 32.','40':'That is add.'},then:work(['4 × 9 = 36','36 ÷ 4 = 9']),after:'9 chairs.',hint:'4 times what is 36?'},
 ],
 film:{scenes:[
  {say:'Aisha knows five sevens are thirty five. But what is six sevens?',pic:arr(5,7,5,'5 × 7 = 35')},
  {say:'Six sevens is just one more row of seven.',pic:arr(5,7,5,'5 × 7 = 35'),then:arr(6,7,5,'6 × 7 = ?')},
  {say:'So what should she do to thirty five?',pic:arr(6,7,5,'35 and one more row'),ask:{options:['Add seven','Add one'],ok:0,no:{1:'A whole row is seven dots, not one.'}}},
  {say:'Add seven: forty two.',pic:arr(6,7,5,'35 + 7'),then:arr(6,7,5,'35 + 7 = 42')},
  {say:'Turn it round. Six rows of seven, or seven rows of six.',pic:arr(6,7,6,'6 × 7 = 42'),then:arr(7,6,7,'7 × 6 = 42')},
  {say:'And forty two shared into six rows gives seven in each.',pic:arr(6,7,6,'6 × 7 = 42'),then:arr(6,7,6,'42 ÷ 6 = 7')},
  {say:'Now forty two shared into seven rows?',pic:arr(7,6,7,'42 ÷ 7 = ?'),ask:{options:['Six','Seven'],ok:0,no:{1:'Count the dots in one of the seven rows.'}}},
  {say:'Six. One rectangle gives you four facts.',pic:arr(7,6,7,'42 ÷ 7 = ?'),then:arr(7,6,7,'42 ÷ 7 = 6')},
  {say:'Remember: start from a fact you know, then step to the next.',pic:arr(5,7,5,'5 × 7 = 35'),then:arr(6,7,5,'35 + 7 = 42')},
 ]},
};
export default lesson;
