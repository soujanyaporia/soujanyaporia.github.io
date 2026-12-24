import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,cards,work} from './shared-bignumbers';

/**
 * Multiply and divide by one digit. The idea: split the number into tens and ones, deal with each, then join.
 * What children get wrong: working only the tens, or forgetting the ten that the ones make (4 × 27 = 88).
 */
const rect=(t:number,o:number,k:number,show:string[]=[]):Picture=>area([t,o],[k],{show,u:Math.min(120/(t+o),48/k)});
/** `n` shared into k equal rows: each row has `a` tens part and `b` ones part. */
const share=(a:number,b:number,k:number,note='',hide=false):Picture=>{const u=Math.min(10,100/(a+b)),h=Math.min(14,56/k),out:Picture=[];for(let r=0;r<k;r++){out.push(box(`a${r}`,34+a*u/2,10+h*r+h/2,a*u,h-1.5,'sky',String(a),{size:8,flat:true,line:true}),box(`b${r}`,34+a*u+b*u/2,10+h*r+h/2,b*u,h-1.5,'lime',hide?'?':String(b),{size:8,flat:true,line:true}));}out.push(text('k',18,10+h*k/2+3,`${k} ×`,10,'orange'));if(note)out.push(text('note',80,80,note,11,'ink'));return out;};
const lesson:FlowLesson={
 can:'multiply and divide a two-digit number by splitting it',
 beats:[
  {k:'slide',say:'Slide to make 3 rows of 24. Watch the split.',min:1,max:5,start:1,goal:3,pic:v=>rect(20,4,v),off:v=>`That is ${v} ${v===1?'row':'rows'}. We need 3.`,then:rect(20,4,3,['p0_0','p0_1']),after:'3 × 20 = 60 and 3 × 4 = 12. Together, 72.',hint:'3 rows.'},
  {k:'tap',say:'4 × 27. Tap the part for 4 × 7.',pic:rect(20,7,4),hit:['p0_0','p0_1'],ok:['p0_1'],wrong:'That part is 4 × 20, the tens.',then:rect(20,7,4,['p0_0','p0_1']),after:'4 × 7 = 28, and 4 × 20 = 80.',hint:'7 is the smaller part.'},
  {k:'choose',story:'Nurul works out 4 × 27 and writes 88.',say:'What went wrong?',pic:rect(20,7,4),options:[{t:'She forgot the 20 she carried from 28',ok:true},{t:'She should add 4 and 27',why:'4 lots of 27 is times.'},{t:'She should do 4 × 2',why:'The 2 in 27 means 20.'}],then:rect(20,7,4,['p0_0','p0_1']),after:'80 + 28 = 108. The 28 has 2 tens.',hint:'Work out both parts and add.'},
  {k:'type',say:'So 4 × 27 is…',pic:rect(20,7,4,['p0_0','p0_1']),answer:'108',wrong:{'88':'Add all of 28.','80':'Add 4 × 7 too.'},then:work(['4 × 27','80 + 28 = 108'],13),after:'108.',hint:'80 + 28.'},
  {k:'slide',say:'Share 72 into 4 rows. Slide the tens part.',min:10,max:16,start:15,goal:10,pic:v=>share(v,18-v,4,`${v} + ${18-v} = 18 in each row`),off:v=>`A part of ${v} is not a whole ten. Make it 10.`,then:share(10,8,4,'72 ÷ 4 = 18'),after:'40 gives 10 each, the other 32 gives 8 each: 18.',hint:'Stop at 10.'},
  {k:'choose',say:'To find 84 ÷ 6, split 84 into…',pic:work(['84 ÷ 6'],16),options:[{t:'60 and 24',ok:true},{t:'80 and 4',why:'80 does not share evenly into 6.'},{t:'8 and 4',why:'That loses the tens: 84 is not 12.'}],then:work(['60 ÷ 6 = 10','24 ÷ 6 = 4','84 ÷ 6 = 14']),after:'Split into two easy parts to divide.',hint:'Which part is 10 sixes?'},
  {k:'drag',say:'Drag each answer to its part of 6 × 34.',pic:[...rect(30,4,6),...cards('c',[24,180],76,{w:36,h:14,size:11})],move:['c0','c1'],into:{p0_0:['c1'],p0_1:['c0']},wrong:'6 × 30 is the big part.',then:rect(30,4,6,['p0_0','p0_1']),after:'180 + 24 = 204.',hint:'The big part is 6 × 30.'},
  {k:'type',say:'What is 6 × 34?',pic:rect(30,4,6,['p0_0','p0_1']),answer:'204',wrong:{'180':'Add the ones part.','184':'6 × 4 is 24.'},then:work(['180 + 24 = 204'],13),after:'204.',hint:'180 + 24.'},
  {k:'type',say:'Work out 96 ÷ 8.',pic:work(['96 ÷ 8'],16),answer:'12',wrong:{'11':'8 × 11 = 88. There is 8 left.','13':'8 × 13 = 104, too many.'},then:work(['80 ÷ 8 = 10','16 ÷ 8 = 2','96 ÷ 8 = 12']),after:'12.',hint:'Split 96 into 80 and 16.'},
  {k:'type',say:'Work out 7 × 16.',pic:work(['7 × 16'],16),answer:'112',wrong:{'76':'7 × 10 = 70 and 7 × 6 = 42.','42':'Add the 70.'},then:work(['7 × 10 = 70','7 × 6 = 42','70 + 42 = 112']),after:'112.',hint:'10 and 6.'},
  {k:'type',story:'A baker packs 65 buns equally into 5 boxes.',say:'How many in each box?',pic:work(['65 ÷ 5'],16),answer:'13',wrong:{'11':'5 × 11 = 55. There are 10 left.','325':'This is sharing.'},then:work(['50 ÷ 5 = 10','15 ÷ 5 = 3','65 ÷ 5 = 13']),after:'13 buns.',hint:'50 and 15.'},
 ],
 film:{scenes:[
  {say:'Mei has five boxes with twenty three pencils in each.',pic:rect(20,3,5).filter(s=>!/^[wh]\d/.test(s.id))},
  {say:'Split twenty three into twenty and three.',pic:rect(20,3,5)},
  {say:'Five times twenty is one hundred.',pic:rect(20,3,5),then:rect(20,3,5,['p0_0'])},
  {say:'What about the green part?',pic:rect(20,3,5,['p0_0']),ask:{options:['Fifteen','Eight'],ok:0,no:{1:'That part is five rows of three, so it is times, not add.'}}},
  {say:'Fifteen. One hundred and fifteen pencils altogether.',pic:rect(20,3,5,['p0_0']),then:rect(20,3,5,['p0_0','p0_1'])},
  {say:'Sharing works the same way. Share eighty four into seven rows.',pic:share(10,2,7,'84 ÷ 7',true)},
  {say:'Seventy gives ten each. What does fourteen give each row?',pic:share(10,2,7,'70 and 14',true),ask:{options:['Two','Seven'],ok:0,no:{1:'Fourteen shared into seven rows. How many go in one?'}}},
  {say:'Two. So each row has twelve.',pic:share(10,2,7,'70 and 14',true),then:share(10,2,7,'84 ÷ 7 = 12')},
  {say:'Remember: split into easy parts, work each, then join.',pic:rect(20,3,5,['p0_0','p0_1']),then:work(['100 + 15 = 115'],14)},
 ]},
};
export default lesson;
