import {box,brace,frac,strip,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,frame,maths} from './shared-fractionsb';
import base from './p5s-frac-03';

/**
 * Fractions as decimals (foundation). The idea: rename the same amount in tenths or hundredths and write it,
 * or divide the top by the bottom. What children get wrong: 3/4 = 3.4, copying the digits round a point.
 */
const square=(n:number,fill:Paint='orange'):Picture=>area('h',8,5,80,80,10,10,(c,r)=>(Math.floor(c/5)*2+Math.floor(r/5))*25+(c%5)*5+r%5<n?fill:'white');
const beside=(...rows:string[]):Picture=>rows.flatMap((r,i)=>maths(`r${i}`,124,45+(i-(rows.length-1)/2)*28,r,10));
const tenths=(a:number,b:number,v:number,label=true):Picture=>[...strip('a',8,24,126,22,b,a),frac('fa',149,24,a,b,9),...strip('t',8,62,126,22,10,v,'sky'),...(label?[frac('ft',149,62,v,10,9)]:[])];
/** The hundred square cut into quarters. */
const quarters=frame('q',8,5,80,40,'ink',1).concat(frame('p',8,45,80,40,'ink',1),frame('o',8,5,40,80,'ink',1));
const lesson:FlowLesson={
 ...base,
 can:'write a fraction as a decimal, by renaming it or by dividing',
 beats:[
  {k:'slide',say:'Slide so the bottom bar matches 1/5.',min:0,max:10,start:0,goal:2,pic:v=>tenths(1,5,v),off:v=>v<2?'The blue part is still shorter.':'The blue part is now too long.',then:[...tenths(1,5,2),...maths('m',80,82,'1/5 = 0.2',8)].map(s=>s.id==='m0'||s.id==='m1'||s.id==='m2'?s:({...s,y:s.y-5})),after:'1/5 is 2 tenths: 0.2.',hint:'Stop where the two coloured parts end together.'},
  {k:'slide',say:'Fill 3/4 of the hundred square.',min:0,max:100,step:5,start:10,goal:75,pic:v=>[...square(v),...quarters,text('n',124,42,`${v}`,18,'orange'),text('u',124,58,'hundredths',9)],off:v=>v<75?'3 quarters are not full yet.':'You have filled more than 3 quarters.',then:[...square(75),...quarters,...beside('3/4 = 75/100','= 0.75')],after:'3 quarters is 75 hundredths: 0.75.',hint:'One quarter is 25 small squares.'},
  {k:'choose',story:'Devi writes 3/4 = 3.4.',say:'What would you tell her?',pic:maths('q',80,45,'3/4 = 3.4',19),options:[{t:'3/4 is less than 1: it is 0.75',ok:true},{t:'She should write 4.3',why:'Both 3.4 and 4.3 are more than 3 wholes.'},{t:'She is right',why:'Is three quarters of a cake more than 3 cakes?'}],then:[...square(75),...quarters,...beside('3/4 = 0.75')],after:'Rename in hundredths. Do not copy the digits.',hint:'Is 3/4 bigger or smaller than 1?'},
  {k:'type',say:'Write 1/20 as a decimal.',pic:[...square(5),...beside('1/20 = ?')],answer:'0.05',wrong:{'0.5':'0.5 is half the square. One twentieth is only 5 small squares.','1.20':'That is more than 1. One twentieth is tiny.','0.20':'That is 20 hundredths. 1/20 is 5 hundredths.','0.01':'That is one small square. Count the orange ones.'},then:[...square(5),...beside('1/20 = 5/100','= 0.05')],after:'5 hundredths is written 0.05.',hint:'How many small squares are coloured?'},
  {k:'drag',say:'Drag each fraction to its decimal.',pic:[...[['0.6',30],['0.25',80],['0.7',130]].flatMap(([t,x],i)=>[text(`l${i}`,x as number,12,t as string,11),box(`z${i}`,x as number,33,40,30,'pale','',{flat:true,line:true})]),box('a',40,73,28,20,'yellow','1/4',{size:10}),box('b',80,73,28,20,'yellow','7/10',{size:10}),box('c',120,73,28,20,'yellow','3/5',{size:10})],move:['a','b','c'],into:{z0:['c'],z1:['a'],z2:['b']},wrong:'Change each into tenths or hundredths first.',after:'3/5 = 6/10, 1/4 = 25/100 and 7/10 = 0.7.',hint:'Which fraction has 25 hundredths?'},
  {k:'type',say:'Write 9/25 as a decimal.',pic:maths('q',80,45,'9/25 = ?/100',19),answer:'0.36',wrong:{'9.25':'That copies the digits. 9/25 is less than 1.','0.09':'Each 25th is 4 hundredths, so 9 of them are more.','0.925':'Do not copy the digits. Multiply top and bottom by 4.'},then:maths('q',80,45,'9/25 = 36/100 = 0.36',14),after:'Multiply top and bottom by 4: 36 hundredths.',hint:'25 × 4 = 100.'},
  {k:'choose',say:'Which decimal is 7/100?',pic:[...square(7),...beside('7/100 = ?')],options:[{t:'0.07',ok:true},{t:'0.7',why:'0.7 is 7 tenths, which is 7 whole columns.'},{t:'7.100',why:'That is more than 7. Only 7 small squares are coloured.'}],then:[...square(7),...beside('7/100 = 0.07')],after:'The 7 goes in the hundredths place.',hint:'Are the small squares tenths or hundredths?'},
  {k:'many',say:'Tap every one that equals 0.75.',cards:['3/4','75/100','7/5','15/20','3/5'],ok:[0,1,3],wrong:{2:'7/5 is more than 1.',4:'3/5 is 0.6.'},after:'3/4, 75/100 and 15/20 are all the same amount.',hint:'Rename each in hundredths.'},
  {k:'type',say:'Divide to find 5/8 as a decimal.',pic:[...strip('a',8,28,144,24,8,5),...maths('m',80,68,'5 ÷ 8 = ?',13)],answer:'0.625',wrong:{'0.58':'That copies the digits. Divide 5 by 8.','0.62':'Nearly. Carry on dividing until nothing is left.','1.6':'That is 8 ÷ 5. Which number goes into which?'},then:[...strip('a',8,28,144,24,8,5),...maths('m',80,68,'5 ÷ 8 = 0.625',13)],after:'5 ÷ 8 = 0.625.',hint:'Write 5 as 5.000 and divide by 8.'},
  {k:'type',story:'A parcel has a mass of 7/4 kg.',say:'Key in its mass as a decimal.',pic:[box('p',44,45,48,44,'brown','7/4 kg',{size:11}),...maths('m',116,45,'7 ÷ 4 = ?',13),brace('b',20,68,70,'parcel')],answer:'1.75',wrong:{'7.4':'That copies the digits. 7/4 kg is less than 2 kg.','0.75':'That is only the part over 1 kg.','1.34':'3/4 of a kilogram is 0.75 kg.'},after:'7/4 is 1 3/4, so its mass is 1.75 kg.',hint:'4 quarters make 1 kg.'},
 ],
};
export default lesson;
