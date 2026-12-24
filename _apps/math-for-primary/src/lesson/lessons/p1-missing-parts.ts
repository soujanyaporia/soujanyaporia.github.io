import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bond,row,say} from './shared-early';

/** The idea: two parts make the whole; missing part = count on from the part you know. What children get wrong: adding the two numbers shown, or counting the starting number again. */
/** Sweets: `seen` in the open, the rest under a cup. */
const cup=(whole:number,seen:number,lift=false):Picture=>{return [...Array.from({length:whole},(_,i)=>({id:`d${i}`,k:'dot' as const,x:i<seen?14+i*11:i-seen<5?108+(i-seen)*10:108+(i-seen-5)*10,y:i<seen?58:i-seen<5?58:71,r:4.6,fill:i<seen?'blue' as const:'pink' as const})),box('cup',128,lift?28:62,54,lift?18:34,'purple','?',{size:14}),text('w',80,14,`${whole} sweets in all`,11)];};
const b=(w:number|string,a:number|string,c:number|string):Picture=>bond('b',80,22,w,a,c,{dx:36,dy:42,r:15});
const count=(k:number,n:number,w:number,q:string|number='?'):Picture=>[...row('d',n,40,{gap:13,r:5.5,fill:i=>i<k?'blue':'pink'}),...say('s',[k,'+',q,'=',w],72,13)];
const lesson:FlowLesson={
 can:'find a missing part when you know the whole and the other part',
 beats:[
  {k:'slide',say:'Slide until 3 sweets are hiding.',min:1,max:8,start:8,goal:5,pic:v=>cup(8,v),off:v=>`${8-v} are under the cup. We want 3.`,after:'5 outside and 3 hiding make 8.',hint:'Watch the sweets outside: 8 take away 3.'},
  {k:'choose',say:'9 sweets in all. How many are hiding?',pic:cup(9,6),options:[{t:'3',ok:true},{t:'15',why:'There are only 9 sweets altogether.'},{t:'6',why:'6 are the ones you can see.'}],then:cup(9,6,true),after:'6 and 3 make 9.',hint:'Count on from 6 up to 9.'},
  {k:'drag',say:'Fill in: whole at the top, parts below.',pic:[...bond('b',80,28,'','','',{dx:36,dy:30,r:13}),box('p',24,82,22,14,'white','8',{size:10,line:true}),box('q',80,82,22,14,'white','3',{size:10,line:true}),box('r',136,82,22,14,'white','5',{size:10,line:true})],move:['p','q','r'],into:{bw:['p'],ba:1,bb:1},wrong:'The biggest number is the whole. It goes on top.',then:b(8,3,5),after:'The whole is 8. The parts are 3 and 5.',hint:'Which number is biggest?'},
  {k:'choose',story:'Ravi sees □ + 3 = 8. He says the box is 11.',say:'What is the box?',pic:b(8,'?',3),options:[{t:'5',ok:true},{t:'11',why:'8 is already the whole. A part cannot be bigger.'},{t:'8',why:'Then 8 and 3 would make 11.'}],then:b(8,5,3),after:'5 and 3 make 8. A part is smaller than the whole.',hint:'What goes with 3 to make 8?'},
  {k:'slide',say:'5 + □ = 9. Slide to add the pink ones.',min:0,max:6,start:0,goal:4,pic:v=>[...row('d',5+v,40,{gap:13,r:5.5,fill:i=>i<5?'blue':'pink'}),...say('s',[5,'+',v,'=',5+v],72,13)],off:v=>`That makes ${5+v}. We want 9.`,after:'Count on: 6, 7, 8, 9. That is 4 more.',hint:'Start at 5 and count the new ones.'},
  {k:'type',say:'6 + □ = 10',pic:count(6,6,10),answer:'4',wrong:{'16':'10 is the whole, so the box is smaller.','5':'Do not count 6 again. Start with 7.'},then:count(6,10,10,4),after:'7, 8, 9, 10: that is 4.',hint:'Count on from 6 to 10.'},
  {k:'type',say:'□ + 7 = 12',pic:b(12,'?',7),answer:'5',wrong:{'19':'12 is the whole. The part is smaller.','7':'7 and 7 make 14.'},then:b(12,5,7),after:'12 take away 7 is 5. The parts are 5 and 7.',hint:'Take the part away from the whole.'},
  {k:'choose',say:'Which one finds the missing part? 4 + □ = 11',pic:b(11,4,'?'),options:[{t:'11 − 4',ok:true},{t:'11 + 4',why:'That gives 15, which is bigger than the whole.'},{t:'4 − 11',why:'Start with the whole, then take the part.'}],then:b(11,4,7),after:'Whole take away part. 11 − 4 = 7.',hint:'Take the part out of the whole.'},
  {k:'type',story:'Siti has 10 stickers. 6 are stars. The rest are hearts.',say:'How many hearts?',pic:[...Array.from({length:6},(_,i)=>pic(`s${i}`,'star',30+i*20,30,17)),text('t',80,66,'10 stickers in all',11)],answer:'4',wrong:{'16':'She only has 10 altogether.','6':'6 are the stars.'},then:[...Array.from({length:6},(_,i)=>pic(`s${i}`,'star',30+i*20,30,17)),...Array.from({length:4},(_,i)=>box(`h${i}`,30+i*20,62,16,16,'pink','♥',{size:11}))],after:'6 stars and 4 hearts make 10.',hint:'Count on from 6 to 10.'},
 ],
 film:{scenes:[
  {say:'Ben has eight sweets. He puts some under a cup. A magic trick!',pic:cup(8,8),then:cup(8,5)},
  {say:'Five are on the table. How many are under the cup?',pic:cup(8,5),ask:{options:['3','13','5'],ok:0,no:{1:'Ben only had eight sweets. A part cannot be bigger.',2:'Five are the ones we can see.'}}},
  {say:'Count on from five. Six, seven, eight. Three sweets!',pic:cup(8,5),then:cup(8,5,true)},
  {say:'Look, a whole and two parts. We call this a number bond.',pic:b(8,5,3)},
  {say:'Cover one part. The whole take away the other part finds it.',pic:b(8,5,3),then:b(8,5,'?')},
  {say:'Eight take away five. What was hiding?',pic:b(8,5,'?'),ask:{options:['3','13'],ok:0,no:{1:'Eight is the whole, so the hiding part must be smaller.'}}},
  {say:'Three! Five and three make eight again.',pic:b(8,5,'?'),then:b(8,5,3)},
  {say:'Part and part make the whole. Know two, and you find the third.',pic:b(10,6,4),then:b(10,'?',4)},
 ]},
};
export default lesson;
