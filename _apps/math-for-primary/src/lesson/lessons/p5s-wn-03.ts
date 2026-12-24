import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {work} from './shared-bignumbers';

/**
 * Which step comes first? The idea: × makes a block of rows that must be counted before adding; brackets join first.
 * What children get wrong: working left to right, so 2 + 3 × 4 becomes 20.
 */
/** `a` loose squares beside `rows` rows of `c`: the picture of a + rows × c. */
export const loose=(a:number,rows:number,c:number,note=''):Picture=>{const u=11,w=Math.ceil(a/4),x0=80-(w+(a?0.6:0)+c)*u/2,out:Picture=[];for(let i=0;i<a;i++)out.push(box(`a${i}`,x0+u*Math.floor(i/4)+u/2,18+u*(i%4)+u/2,u-1,u-1,'orange',undefined,{flat:true,r:1.5}));const bx=x0+(a?(w+0.6)*u:0);for(let r=0;r<rows;r++)for(let k=0;k<c;k++)out.push(box(`g${r}_${k}`,bx+u*k+u/2,18+u*r+u/2,u-1,u-1,'blue',undefined,{flat:true,r:1.5}));if(note)out.push(text('note',80,80,note,11,'ink'));return out;};
/** (a + b) joined into one row, then `rows` of them. */
export const joined=(a:number,b:number,rows:number,note=''):Picture=>{const u=11,c=a+b,x0=80-c*u/2,out:Picture=[];for(let r=0;r<rows;r++)for(let k=0;k<c;k++)out.push(box(`g${r}_${k}`,x0+u*k+u/2,18+u*r+u/2,u-1,u-1,k<a?'orange':'blue',undefined,{flat:true,r:1.5}));if(note)out.push(text('note',80,80,note,11,'ink'));return out;};
export const steps=(put:string[]):Picture=>[...[0,1,2].map(i=>box(`z${i}`,32+48*i,60,42,22,'pale','',{flat:true,line:true})),...put.map((t,i)=>box(`c${i}`,32+48*i,24,42,18,'sky',t,{size:9,line:true})),text('n',80,84,'1st, 2nd, 3rd',9,'grey')];
const lesson:FlowLesson={
 can:'work out a sum with brackets and several signs in the right order',
 beats:[
  {k:'slide',say:'Slide to build 2 + 3 × 4. How many rows of 4?',min:1,max:4,start:1,goal:3,pic:v=>loose(2,v,4,`2 + ${v} × 4`),off:v=>`That is ${v} ${v===1?'row':'rows'}. 3 × 4 needs 3.`,then:loose(2,3,4,'2 + 12 = 14'),after:'3 rows of 4 is 12, then 2 more: 14.',hint:'3 × 4 is 3 rows of 4.'},
  {k:'choose',story:'Ali works out 6 + 9 × 3 and gets 45.',say:'What went wrong?',pic:work(['6 + 9 × 3'],16),options:[{t:'He added before he multiplied',ok:true},{t:'He should have multiplied 6 by 3',why:'The × sits between 9 and 3, so those go together.'},{t:'He forgot brackets',why:'We do not add brackets to change a sum.'}],then:work(['9 × 3 = 27','6 + 27 = 33']),after:'× comes first: 6 + 27 = 33.',hint:'Which two numbers does × join?'},
  {k:'type',say:'Work out 7 + 4 × 2.',pic:loose(7,4,2,'7 + 4 × 2'),answer:'15',wrong:{'22':'Do 4 × 2 before adding 7.','13':'4 × 2 means 4 rows of 2.'},then:loose(7,4,2,'7 + 8 = 15'),after:'4 × 2 = 8 first, then 7 + 8 = 15.',hint:'× first.'},
  {k:'slide',say:'Now the brackets: (2 + 3) × 4. Slide the rows.',min:1,max:5,start:1,goal:4,pic:v=>joined(2,3,v,`(2 + 3) × ${v}`),off:v=>`That is × ${v}. We want × 4.`,then:joined(2,3,4,'5 × 4 = 20'),after:'Brackets join 2 and 3 first. Then 4 rows of 5.',hint:'Make 4 rows.'},
  {k:'choose',say:'Which is bigger: 2 + 3 × 4 or (2 + 3) × 4?',pic:work(['2 + 3 × 4','(2 + 3) × 4'],14),options:[{t:'(2 + 3) × 4',ok:true},{t:'2 + 3 × 4',why:'Without brackets it is 2 + 12 = 14.'},{t:'They are equal',why:'Brackets change which step happens first.'}],then:work(['2 + 12 = 14','5 × 4 = 20'],14),after:'20 is bigger than 14. Brackets change the answer.',hint:'Work out each.'},
  {k:'drag',say:'Put the steps for 30 − 4 × (1 + 5) in order.',pic:steps(['30 − 24','1 + 5','4 × 6']),move:['c0','c1','c2'],into:{z0:['c1'],z1:['c2'],z2:['c0']},wrong:'Brackets first, then ×, then take away.',then:work(['1 + 5 = 6','4 × 6 = 24','30 − 24 = 6'],11),after:'Brackets, then ×, then −. The answer is 6.',hint:'What is inside the brackets?'},
  {k:'type',say:'Work out 6 × (8 + 6).',pic:work(['6 × (8 + 6)'],16),answer:'84',wrong:{'54':'Do the brackets first: 8 + 6.','62':'6 × 14, not 48 + 14.'},then:work(['8 + 6 = 14','6 × 14 = 84']),after:'6 × 14 = 84.',hint:'Brackets first.'},
  {k:'type',say:'Work out 20 − 12 ÷ 4.',pic:work(['20 − 12 ÷ 4'],16),answer:'17',wrong:{'2':'Divide before taking away.','8':'Do 12 ÷ 4 first.'},then:work(['12 ÷ 4 = 3','20 − 3 = 17']),after:'÷ comes before −.',hint:'÷ comes first.'},
  {k:'choose',say:'18 − 6 + 4. Which order?',pic:work(['18 − 6 + 4'],16),options:[{t:'Left to right: 16',ok:true},{t:'Add first: 8',why:'+ and − are equals. Go from the left.'},{t:'Multiply first',why:'There is no × here.'}],then:work(['18 − 6 = 12','12 + 4 = 16']),after:'+ and − go left to right.',hint:'+ and − are partners.'},
  {k:'many',say:'Tap every one that equals 16.',cards:['4 + 3 × 4','(4 + 4) × 2','20 − 8 ÷ 2','(2 + 2) × 7','2 + 2 × 4'],ok:[0,1,2],wrong:{3:'2 + 2 is 4, and 4 × 7 is 28.',4:'2 × 4 comes first, so it is 2 + 8 = 10.'},after:'Each right one is 16 when the steps go in order.',hint:'Brackets, then × and ÷, then + and −.'},
  {k:'type',story:'Mei buys 3 packets of 8 stickers and 5 loose ones.',say:'Work out 5 + 3 × 8.',pic:work(['5 + 3 × 8'],16),answer:'29',wrong:{'64':'3 × 8 first, then add 5.','16':'3 × 8 is 3 lots of 8.'},then:work(['3 × 8 = 24','5 + 24 = 29']),after:'29 stickers.',hint:'3 packets first.'},
 ],
 film:{scenes:[
  {say:'Ben and Aisha both work out two plus three times four. They get different answers!',pic:work(['2 + 3 × 4','20 or 14?'])},
  {say:'Three times four means three rows of four. Those squares belong together.',pic:loose(2,3,4,'2 + 3 × 4')},
  {say:'So how many squares are there altogether?',pic:loose(2,3,4,'2 + 3 × 4'),ask:{options:['Fourteen','Twenty'],ok:0,no:{1:'Count the blue ones: twelve. Then add the two orange ones.'}}},
  {say:'Fourteen. We multiply first, then add.',pic:loose(2,3,4,'2 + 3 × 4'),then:loose(2,3,4,'2 + 12 = 14')},
  {say:'Brackets say: join these first. Two and three become five.',pic:loose(2,3,4,'(2 + 3) × 4'),then:joined(2,3,1,'(2 + 3) = 5')},
  {say:'Now four rows of five.',pic:joined(2,3,1,'5 × 4'),then:joined(2,3,4,'5 × 4 = 20')},
  {say:'What about ten take away two times three?',pic:work(['10 − 2 × 3'],16),ask:{options:['Four','Twenty four'],ok:0,no:{1:'Two times three comes first. Then take it from ten.'}}},
  {say:'Two times three is six. Ten take away six is four.',pic:work(['10 − 2 × 3'],16),then:work(['2 × 3 = 6','10 − 6 = 4'])},
  {say:'Remember: brackets first, then times and divide, then add and take away.',pic:work(['( )','×  ÷','+  −'],11)},
 ]},
};
export default lesson;
