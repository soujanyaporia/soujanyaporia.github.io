import {bar,box,brace,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {say,zone} from './shared-early';

/** The idea: left and taken together rebuild the start (one bar, two parts). What children get wrong: □ − 4 = 3 answered 1, by subtracting whatever they see. */
/** A plate of cookies: the last `gone` are eaten (moved to Jun), `hide` covers them. */
const plate=(n:number,gone:number,o:{hide?:boolean;y?:number}={}):Picture=>{const y=o.y??40;return [box('plate',53,y,96,36,'pale','',{flat:true,r:12}),pic('jun','boy',137,y+20,24),...Array.from({length:n},(_,i)=>{const g=i>=n-gone,k=g?i-(n-gone):i;return pic(`c${i}`,'cookie',g?118+k%3*14:17+k%6*14.4,g?y-18+Math.floor(k/3)*13:y-8+Math.floor(k/6)*16,12);}),...(o.hide?[box('lid',132,y-12,46,28,'purple','?',{size:14})]:[])];};
/** The whole bar split into what is left and what was taken. */
const model=(left:number|string,taken:number|string,whole:number|string,a:number,b:number,y=40):Picture=>[...bar('m',14,y,132,20,[{v:a,t:String(left),fill:'sky'},{v:b,t:String(taken),fill:'orange'}]),brace('w',14,146,y+13,String(whole),{size:11}),text('l',14+66*a/(a+b),y-15,'left',8,'blue'),text('t',146-66*b/(a+b),y-15,'taken',8,'orange')];
const lesson:FlowLesson={
 can:'find the number that is hiding in a take away',
 beats:[
  {k:'slide',say:'Jun eats some. Leave 5 cookies on the plate.',min:0,max:8,start:0,goal:3,pic:v=>[...plate(8,v),...say('s',['8','−',String(v),'=',String(8-v)],78)],off:v=>`${8-v} are left. We want 5.`,after:'3 eaten, 5 left. Together they were 8.',hint:'Watch the last number.'},
  {k:'choose',say:'There were 7. How many did Jun take?',pic:plate(7,3,{hide:true}),options:[{t:'3',ok:true},{t:'4',why:'4 are still on the plate. Which ones went away?'},{t:'7',why:'Then the plate would be empty.'}],then:[...plate(7,3),...say('s',['7','−','3','=','4'],78)],after:'7 take away 3 leaves 4.',hint:'Count on from 4 up to 7.'},
  {k:'drag',say:'Jun ate 4. 3 are left. Build the start.',pic:[zone('z',80,32,140,30),...Array.from({length:8},(_,i)=>pic(`c${i}`,'cookie',14+i*19,74,14))],move:['c0','c1','c2','c3','c4','c5','c6','c7'],into:{z:7},wrong:'Put back the 4 eaten ones and the 3 left ones.',then:model(3,4,7,3,4),after:'Left and taken go back together: 3 + 4 = 7.',hint:'4 cookies, then 3 more.'},
  {k:'choose',story:'Lee sees □ − 4 = 3. He says the box is 1.',say:'What is the box?',pic:say('s',['□','−','4','=','3'],48,22),options:[{t:'7',ok:true},{t:'1',why:'The box is the start. Can you take 4 from just 1?'},{t:'4',why:'4 take away 4 leaves nothing, not 3.'}],then:model(3,4,7,3,4),after:'The box is the whole, so put the parts together.',hint:'The box is what we had at first.'},
  {k:'type',say:'□ − 5 = 4. What is the box?',pic:model(4,5,'?',4,5),answer:'9',wrong:{'1':'The box is the whole. It is bigger than 4 and 5.','5':'5 take away 5 leaves 0.'},then:model(4,5,9,4,5),after:'4 and 5 make 9. Check: 9 − 5 = 4.',hint:'Join the two parts.'},
  {k:'type',say:'8 − □ = 5. What is the box?',pic:model(5,'?',8,5,3),answer:'3',wrong:{'13':'8 is the whole. The box is smaller than 8.','5':'8 take away 5 leaves 3, not 5.'},then:model(5,3,8,5,3),after:'5 and 3 make 8, so 3 was taken.',hint:'Count on from 5 to 8.'},
  {k:'tap',say:'Tap the part that is the whole.',pic:model(6,4,10,6,4).map(s=>s.id==='w'?{...s,t:''}:s).concat(box('all',80,73,132,14,'yellow','10',{size:10})),hit:['m0','m1','all'],ok:['all'],wrong:'That is only one part. The whole is all of it.',after:'The whole, 10, is as long as both parts.',hint:'Which one is the longest?'},
  {k:'many',say:'Tap every box that is 6.',cards:['□ − 2 = 4','9 − □ = 3','6 − □ = 6','□ − 6 = 2'],ok:[0,1],wrong:{2:'Nothing was taken, so that box is 0.',3:'The box is the whole: 2 and 6 make 8.'},after:'2 and 4 make 6. 9 take 6 leaves 3.',hint:'Try 6 in each box.'},
  {k:'type',story:'Siti had some stickers. She gave 6 away and has 7.',say:'How many did she have?',answer:'13',wrong:{'1':'She had more before she gave some away.','6':'6 are the ones she gave. She also kept 7.'},then:model(7,6,13,7,6),after:'7 kept and 6 given: 13 at the start.',hint:'Join what she kept and what she gave.'},
 ],
 film:{scenes:[
  {say:'Jun loves cookies. There were some on the plate. Then he got hungry!',pic:plate(9,0),then:plate(9,4)},
  {say:'Now Mum comes home. She sees five cookies. How many were there?',pic:plate(9,4,{hide:true}),ask:{options:['We need more clues','5'],ok:0,no:{1:'Five are left now. But Jun ate some first.'}}},
  {say:'Jun says, “I ate four.” Now we can find out!',pic:plate(9,4,{hide:true}),then:plate(9,4)},
  {say:'Put the eaten ones back with the ones left. Nine at the start!',pic:plate(9,4),then:plate(9,0)},
  {say:'Draw it as a bar. One part is left. One part is taken.',pic:model(5,4,'?',5,4),then:model(5,4,9,5,4)},
  {say:'Next day there are ten cookies. Seven are left. How many were eaten?',pic:model(7,'?',10,7,3),ask:{options:['3','17'],ok:0,no:{1:'Jun cannot eat more cookies than there were.'}}},
  {say:'Three. Seven and three fill up the whole bar of ten.',pic:model(7,'?',10,7,3),then:model(7,3,10,7,3)},
  {say:'Left and taken always make the start. All ten are back again!',pic:model(7,3,10,7,3),then:plate(10,0)},
 ]},
};
export default lesson;
