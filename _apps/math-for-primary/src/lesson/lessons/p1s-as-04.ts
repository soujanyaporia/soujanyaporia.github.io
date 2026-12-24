import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {say} from './shared-early';

/** The idea: = means both sides are worth the same, like a balanced seesaw. What children get wrong: 3 + 4 = □ + 2 filled with 7. */
/** A balance: cubes on the left (blue, pink) and right. tip below 0 dips left. */
const stack=(id:string,cx:number,y:number,a:number,c:number,f:'blue'|'orange',g:'pink'|'yellow'):Picture=>Array.from({length:a+c},(_,i)=>box(`${id}${i}`,cx-17+(i%5)*8.6,y-4.4-Math.floor(i/5)*8.6,8,8,i<a?f:g));
const bal=(a:number,c:number,d:number,e:number,o:{words?:boolean;q?:boolean;eq?:boolean}={}):Picture=>{const L=a+c,R=d+e,t=L>R?-1:L<R?1:0,ly=62-t*6,ry=62+t*6;
 return [{id:'foot',k:'poly',x:80,y:66,pts:[[-10,18],[10,18],[0,0]],fill:'grey'},line('beam',34,ly+4,126,ry+4,'ink',{w:2.2}),box('lp',36,ly+2,46,3.4,'brown'),box('rp',124,ry+2,46,3.4,'brown'),...stack('a',36,ly,a,c,'blue','pink'),...stack('z',124,ry,d,e,'orange','yellow'),
 ...(o.words===false?[]:say('s',[c?`${a} + ${c}`:`${a}`],14,12,36)),...(o.words===false?[]:[text('r',124,14,o.q?(d?`${d} + ?`:'?'):e?`${d} + ${e}`:String(d),12)]),text('eq',80,14,t===0?'=':t<0?'>':'<',15,t===0?'green':'red')];};
const lesson:FlowLesson={
 can:'make both sides of an equals sign worth the same',
 beats:[
  {k:'slide',say:'Slide cubes on until the seesaw is level.',min:0,max:10,start:2,goal:7,pic:v=>bal(3,4,v,0),off:v=>v<7?'The left side is heavier. Add more.':'Now the right side is heavier.',after:'Level means equal: 3 + 4 = 7.',hint:'Count the cubes on the left.'},
  {k:'slide',say:'Now 3 + 4 = □ + 2. Make it level.',min:0,max:8,start:0,goal:5,pic:v=>bal(3,4,v,2,{words:true}),off:v=>v<5?'Still heavier on the left.':'Too heavy on the right.',after:'7 on each side. The box is 5.',hint:'The right side already has 2.'},
  {k:'choose',story:'Lee says 3 + 4 = □ + 2, so the box is 7.',say:'Is Lee right?',pic:bal(3,4,7,2),options:[{t:'No, it is 5',ok:true},{t:'Yes, 7',why:'Look. The right side is heavier with 7 and 2.'},{t:'No, it is 9',why:'9 and 2 is 11, much too heavy.'}],then:bal(3,4,5,2),after:'= does not mean “write the answer”. It means same.',hint:'Which side is heavier?'},
  {k:'choose',say:'Which is true?',pic:bal(5,0,2,3,{words:false}),options:[{t:'5 = 2 + 3',ok:true},{t:'5 + 2 = 3',why:'5 and 2 make 7, not 3.'},{t:'2 = 3 + 5',why:'3 and 5 make 8, not 2.'}],then:bal(5,0,2,3),after:'The answer can be on the left. It is still true.',hint:'Weigh each side.'},
  {k:'tap',say:'Tap every true sentence.',pic:[box('p',44,26,56,20,'white','6 = 6',{size:11,line:true}),box('q',116,26,56,20,'white','4 + 1 = 5 + 1',{size:8,line:true}),box('r',44,64,56,20,'white','8 = 5 + 3',{size:10,line:true}),box('s',116,64,56,20,'white','2 + 7 = 9',{size:10,line:true})],hit:['p','q','r','s'],ok:['p','r','s'],wrong:'One side has 5, the other has 6.',after:'6 = 6 is true. Both sides are the same.',hint:'Work out each side.'},
  {k:'type',say:'4 + 4 = 6 + □',pic:bal(4,4,6,0,{q:true}),answer:'2',wrong:{'8':'8 on the right would make 14.','14':'That is not the same as 8.'},then:bal(4,4,6,2),after:'8 on each side. 6 + 2 = 8.',hint:'What makes 6 into 8?'},
  {k:'type',say:'□ + 3 = 9 + 1',pic:bal(0,3,9,1,{words:false}),answer:'7',wrong:{'9':'9 and 3 make 12. The other side has 10.','10':'10 and 3 make 13.','6':'6 and 3 make 9, but the right side is 10.'},then:bal(7,3,9,1),after:'7 + 3 and 9 + 1 are both 10.',hint:'The right side is 10.'},
  {k:'drag',say:'Which sign goes in the middle?',pic:[text('a',34,30,'2 + 5',13),text('b',126,30,'4 + 3',13),box('z',80,28,26,22,'pale','',{flat:true,line:true}),box('p',56,70,24,18,'white','=',{size:13,line:true}),box('q',104,70,24,18,'white','+',{size:13,line:true})],move:['p','q'],into:{z:['p']},wrong:'Both sides are 7.',then:bal(2,5,4,3),after:'7 = 7, so the equals sign fits.',hint:'Count each side.'},
  {k:'choose',story:'Aisha has 5 red and 3 blue beads. Jun has 6 beads and some more.',say:'How many more so they match?',pic:bal(5,3,6,0),options:[{t:'2',ok:true},{t:'8',why:'Jun would then have 14. Aisha has 8.'},{t:'3',why:'6 and 3 is 9, one too many.'}],then:bal(5,3,6,2),after:'5 + 3 = 6 + 2.',hint:'Aisha has 8.'},
 ],
 film:{scenes:[
  {say:'Here is a seesaw. It is very fair. It likes both sides the same.',pic:bal(4,0,4,0,{words:false})},
  {say:'Put three and four on one side. Down it goes!',pic:bal(0,0,0,0,{words:false}),then:bal(3,4,0,0,{words:false})},
  {say:'How many on the other side will make it level?',pic:bal(3,4,0,0,{words:false}),ask:{options:['7','3','4'],ok:0,no:{1:'Three is only one part of the left side.',2:'Count all the cubes on the left.'}}},
  {say:'Seven. Level! We write an equals sign. It says both sides are the same.',pic:bal(3,4,0,0,{words:false}),then:bal(3,4,7,0)},
  {say:'Now the other side already has two cubes.',pic:bal(3,4,7,0),then:bal(3,4,2,0)},
  {say:'Lee wants to put seven more. What will happen?',pic:bal(3,4,2,0),ask:{options:['It tips the other way','It stays level'],ok:0,no:{1:'Two and seven make nine. Is nine the same as seven?'}}},
  {say:'Oh! Now the right side is heavier. Nine is not seven.',pic:bal(3,4,2,0),then:bal(3,4,7,2)},
  {say:'Five more makes it level. Three plus four equals five plus two.',pic:bal(3,4,7,2),then:bal(3,4,5,2)},
 ]},
};
export default lesson;
