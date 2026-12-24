import {box,dot,line,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * How heavy is it? The idea: a scale's pointer counts grams; all the way round is 1000 g, which is 1 kilogram.
 * What children get wrong: reading each mark as 1 g, and thinking 700 g is more than 1 kg because 700 is bigger than 1.
 */
const CX=104,CY=45,R=40;
const at=(g:number,l:number):[number,number]=>[CX+Math.sin(g*.36*Math.PI/180)*l,CY-Math.cos(g*.36*Math.PI/180)*l];
/** A kitchen scale: ten big marks of 100 g, and the thing being weighed beside it. */
const dial=(g:number,what:Pic|null='bag',label=''):Picture=>[dot('face',CX,CY,R,'white'),
 ...Array.from({length:20},(_,i)=>{const [a,b]=at(i*50,R*(i%2?.9:.85)),[c,d]=at(i*50,R*.97);return line(`k${i}`,a,b,c,d,'ink',{w:i%2?.5:1});}),
 ...Array.from({length:10},(_,i)=>{const [a,b]=at(i*100,R*.69);return text(`n${i}`,a,b+2.2,i?String(i*100):'0',6);}),
 {id:'needle',k:'poly',x:CX,y:CY,rot:g*.36,fill:'red',pts:[[-1.3,3],[1.3,3],[0,-R*.83]]},dot('pin',CX,CY,3,'ink'),text('unit',CX,CY+17,'g',8),
 ...(what?[pic('thing',what,34,36,36)]:[]),...(label?[text('lab',34,72,label,11,'blue')]:[])];
const reads=(g:number,what:Pic|null='bag')=>dial(g,what,`${g} g`);
const two=(a:string,b:string):Picture=>[box('a',44,45,62,34,'sky',a,{size:15}),box('b',116,45,62,34,'yellow',b,{size:15})];
const lesson:FlowLesson={
 can:'read a scale in grams and compare grams with kilograms',
 beats:[
  {k:'slide',say:'Add sand to the bag. Make it 600 g.',min:0,max:900,step:100,start:0,goal:600,pic:v=>reads(v),off:v=>`The pointer says ${v} g. We want 600 g.`,after:'Each big mark is 100 g.',hint:'Watch where the pointer points.'},
  {k:'slide',say:'Fill until the pointer is all the way round.',min:100,max:1000,step:100,start:300,goal:1000,pic:v=>dial(v,'bag',v===1000?'1 kg':`${v} g`),off:v=>`That is ${v} g. Keep going round.`,after:'Once round is 1000 g. We call it 1 kilogram.',hint:'Go on until it is back at 0.'},
  {k:'type',say:'How many grams make 1 kg?',pic:dial(1000,'bag'),answer:'1000',wrong:{'100':'That is just one big mark.','10':'There are 10 big marks, each 100 g.'},after:'1 kg = 1000 g.',hint:'10 marks of 100 g.'},
  {k:'choose',say:'How heavy is the pizza?',pic:dial(300,'pizza'),options:[{t:'300 g',ok:true},{t:'3 g',why:'Each big mark is 100 g, not 1 g.'},{t:'30 g',why:'Read the number at the pointer.'}],then:reads(300,'pizza'),after:'The pointer is at 300 g.',hint:'Read the number at the pointer.'},
  {k:'choose',say:'Read the pointer between the marks.',pic:dial(450,'cake'),options:[{t:'450 g',ok:true},{t:'405 g',why:'The small mark is halfway from 400 to 500.'},{t:'500 g',why:'The pointer has not reached 500.'}],then:reads(450,'cake'),after:'Halfway from 400 to 500 is 450.',hint:'Halfway between 400 and 500.'},
  {k:'choose',story:'Wei says 700 g is heavier than 1 kg, as 700 is bigger.',say:'Which is heavier?',pic:two('700 g','1 kg'),options:[{t:'1 kg',ok:true},{t:'700 g',why:'Change 1 kg into grams first.'},{t:'The same',why:'1 kg is 1000 g.'}],then:two('700 g','1000 g'),after:'1 kg is 1000 g, which is more than 700 g.',hint:'Make both grams.'},
  {k:'drag',say:'Put the heavier one in the box.',pic:[box('z',80,66,60,36,'pale','',{flat:true,line:true}),box('p',36,20,42,24,'sky','900 g',{size:10}),box('q',124,20,42,24,'yellow','1 kg',{size:10})],move:['p','q'],into:{z:['q']},wrong:'Change 1 kg into grams.',after:'1000 g beats 900 g.',hint:'1 kg is 1000 g.'},
  {k:'type',say:'Bag A is 800 g. Bag B is 500 g. How much heavier?',pic:[pic('a','bag',44,40,44),pic('b','bag',116,40,44),text('ta',44,78,'800 g',11),text('tb',116,78,'500 g',11)],answer:'300',unit:'g',wrong:{'1300':'Take away to find the difference.','3':'Count in hundreds of grams.'},after:'800 take away 500 is 300 g.',hint:'Take 500 from 800.'},
  {k:'many',say:'Tap what we weigh in grams.',cards:['an egg','a child','a pencil','a big bag of rice','a slice of bread'],ok:[0,2,4],wrong:{1:'A child is heavy. Use kilograms.',3:'A big bag of rice is heavy. Use kilograms.'},after:'Light things use grams.',hint:'Which can sit on your fingers?'},
 ],
 film:{scenes:[
  {say:'Mei is baking. How heavy is her bag of flour?',pic:dial(0,'bag')},
  {say:'She puts it on the scale, and the pointer swings round.',pic:dial(0,'bag'),then:dial(500,'bag')},
  {say:'Each big mark is one hundred grams. What does it say?',pic:dial(500,'bag'),ask:{options:['500 grams','5 grams'],ok:0,no:{1:'Each big mark is one hundred, not one.'}}},
  {say:'Five hundred grams.',pic:dial(500,'bag'),then:reads(500)},
  {say:'She pours in more, all the way round to one thousand grams.',pic:reads(500),then:dial(1000,'bag','1000 g')},
  {say:'One thousand grams has a short name. One kilogram.',pic:dial(1000,'bag','1000 g'),then:dial(1000,'bag','1 kg')},
  {say:'So which is heavier, seven hundred grams or one kilogram?',pic:two('700 g','1 kg'),ask:{options:['One kilogram','Seven hundred grams'],ok:0,no:{1:'A kilogram is one thousand grams.'}}},
  {say:'One kilogram, because it is one thousand grams.',pic:two('700 g','1 kg'),then:two('700 g','1000 g')},
  {say:'Remember. One kilogram is one thousand grams.',pic:dial(0,'bag','1 kg'),then:dial(1000,'bag','1 kg')},
 ]},
};
export default lesson;
