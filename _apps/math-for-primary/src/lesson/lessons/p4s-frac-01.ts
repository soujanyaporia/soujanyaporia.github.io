import {box,frac,strip,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {wheel,pick} from './shared-fractionsa';

/**
 * More than one whole. The idea: keep counting quarters past a full pizza; 7 quarters IS 1 whole and 3 quarters.
 * What children get wrong: they drop the whole, or think a fraction can never be more than 1.
 */
/** `count` slices of 1/n, filling pizza after pizza. */
const pizzas=(n:number,count:number,pies=Math.max(1,Math.ceil(count/n)),y=36,r=24):Picture=>Array.from({length:pies},(_,i)=>wheel(`p${i}`,80+(i-(pies-1)/2)*(r*2+6),y,r,n,Math.max(0,Math.min(n,count-n*i)),n)).flat();
const names=(n:number,count:number,y=76):Picture=>{const w=Math.floor(count/n),r=count%n;return count<=n?[frac('i',80,y,count,n,11)]:[frac('i',52,y,count,n,11),text('eq',80,y+4,'=',12),...(w?[text('w',102,y+5,String(w),16)]:[]),...(r?[frac('m',116,y,r,n,11)]:[])];};
const both=(n:number,count:number,pies?:number):Picture=>[...pizzas(n,count,pies),...names(n,count)];
/** A bar for each whole, cut into n. */
const bars=(n:number,count:number,y=30,fill:'orange'|'blue'='orange'):Picture=>Array.from({length:Math.ceil(count/n)},(_,i)=>{const w=Math.min(46,140/Math.ceil(count/n)-5),all=Math.ceil(count/n)*(w+5)-5;return strip(`b${i}`,80-all/2+i*(w+5),y,w,22,n,Math.min(n,count-n*i),fill);}).flat();
const lesson:FlowLesson={
 can:'name amounts bigger than one whole, as mixed numbers and improper fractions',
 beats:[
  {k:'slide',say:'Serve 7 quarter slices of pizza.',min:1,max:8,start:1,goal:7,pic:v=>[...pizzas(4,v,2),frac('i',80,76,v,4,11)],off:v=>`${v} quarter${v>1?'s':''} so far. We want 7.`,then:both(4,7),after:'7 quarters fills 1 whole pizza and 3 quarters more.',hint:'Count the slices.'},
  {k:'slide',say:'Now serve 1 and 1/3 pizzas, in thirds.',min:1,max:6,start:1,goal:4,pic:v=>[...pizzas(3,v,2),frac('i',80,76,v,3,11)],off:v=>v<4?'Not enough yet. One whole is 3 thirds.':'Too much pizza.',then:both(3,4),after:'1 1/3 is the same as 4 thirds.',hint:'3 thirds for the whole, then 1 more.'},
  {k:'choose',say:'How much is coloured?',pic:pizzas(5,8),options:[{t:'8/5',ok:true},{t:'8/10',why:'The wholes are cut into fifths. Each piece is still a fifth.'},{t:'3/5',why:'Do not forget the whole pizza.'},{t:'1/8',why:'Count the fifths, all 8 of them.'}],then:both(5,8),after:'8 fifths = 1 3/5. Both names are right.',hint:'Each slice is a fifth. Count them all.'},
  {k:'choose',story:'Jun says, “9/8 is impossible. A fraction cannot be more than the whole.”',say:'What would you tell Jun?',pic:bars(8,9,45),options:[{t:'9/8 is 1 whole and 1/8',ok:true},{t:'Jun is right',why:'Cut two cakes into eighths. Can you take 9 slices?'},{t:'It means 8/9',why:'The bottom number tells the size of each piece.'}],then:[...bars(8,9,34),...names(8,9,70)],after:'With two cakes, you can have 9 eighths.',hint:'What if there are two cakes?'},
  {k:'type',say:'Each bar is 1 whole. How many sixths are coloured?',pic:bars(6,13,45),answer:'13',wrong:{'1':'That is only the last bar. Count every sixth.','3':'That is the number of bars.','18':'Only count the coloured sixths.'},then:[...bars(6,13,34),...names(6,13,70)],after:'13/6 = 2 1/6.',hint:'2 full bars have 12 sixths.'},
  {k:'tap',say:'Tap the picture that shows 1 3/4.',pic:[...wheel('a',41,22,18,4,4,4),...wheel('b',79,22,18,4,1,4),...wheel('c',41,66,18,4,4,4),...wheel('d',79,66,18,4,3,4),pick('A',122,22),pick('B',122,66)],hit:['A','B'],ok:['B'],wrong:'That has only 1 quarter after the whole.',after:'1 whole and 3 quarters.',hint:'One full circle, then count the other one.'},
  {k:'drag',say:'Drag the matching mixed number next to 11/4.',pic:[frac('f',40,38,11,4,16),text('e',62,43,'=',14),box('z',92,38,36,24,'pale','',{flat:true,line:true}),...[['a',36,'2 3/4'],['b',80,'1 1/4'],['c',124,'11 1/4']].map(([id,x,t])=>box(id as string,x as number,76,34,17,'yellow',t as string,{size:9}))],move:['a','b','c'],into:{z:['a']},wrong:'How many whole groups of 4 quarters are in 11?',then:[...bars(4,11,30),...names(4,11,66)],after:'8 quarters make 2 wholes, 3 quarters are left.',hint:'4 quarters make 1 whole.'},
  {k:'type',say:'How many halves are there in 3 1/2?',pic:[...wheel('a',23,45,18,2,2,2),...wheel('b',61,45,18,2,2,2),...wheel('c',99,45,18,2,2,2),...wheel('d',137,45,18,2,1,2)],answer:'7',wrong:{'6':'Count the extra half too.','4':'Each whole is 2 halves.','3':'3 is the number of wholes.'},after:'3 wholes are 6 halves. Plus 1 more: 7/2.',hint:'1 whole is 2 halves.'},
  {k:'many',say:'Tap every amount more than 1 whole.',cards:['5/3','3/5','7/6','8/8','1 1/9'],ok:[0,2,4],pic:bars(5,6,45),wrong:{1:'3 fifths is less than 5 fifths.',3:'8 eighths is exactly 1 whole.'},after:'Top bigger than bottom means more than 1.',hint:'When is there more than a full set of pieces?'},
  {k:'type',story:'At a party, each pizza has 8 slices. 2 pizzas are eaten, and 3 more slices.',say:'Write the slices eaten as eighths. Key in the top.',pic:pizzas(8,19,3,45,22).map(s=>s.id.startsWith('p')&&'fill' in s&&s.k==='pie'?{...s,fill:'white'} as Shape:s),answer:'19',wrong:{'11':'Each whole pizza is 8 slices.','5':'2 pizzas is 16 slices, not 2.','23':'Count 2 whole pizzas and 3 slices.'},then:[...pizzas(8,19,3,34,22),...names(8,19,74)],after:'8 + 8 + 3 = 19, so 19/8 = 2 3/8.',hint:'How many slices in 2 pizzas?'},
 ],
 film:{scenes:[
  {say:'Siti is very hungry. One pizza, cut into quarters.',pic:pizzas(4,4)},
  {say:'She eats four quarters. That is one whole pizza!',pic:pizzas(4,4),then:both(4,4)},
  {say:'Still hungry. A second pizza arrives, and she takes three quarters.',pic:pizzas(4,4,2),then:pizzas(4,7,2)},
  {say:'How many quarters has she eaten altogether?',pic:pizzas(4,7),ask:{options:['Seven quarters','Three quarters'],ok:0,no:{1:'That is only the second pizza. Do not forget the first.'}}},
  {say:'Seven quarters. The top is bigger than the bottom!',pic:pizzas(4,7),then:[...pizzas(4,7),frac('i',80,76,7,4,11)]},
  {say:'We can also say one whole and three quarters.',pic:[...pizzas(4,7),frac('i',80,76,7,4,11)],then:both(4,7)},
  {say:'Here are two and two thirds. How many thirds is that?',pic:pizzas(3,8),ask:{options:['Eight thirds','Four thirds','Five thirds'],ok:0,no:{1:'That is two plus two. Each whole is three thirds.',2:'Count the thirds in both full circles.'}}},
  {say:'Eight thirds. Two wholes make six thirds, and two more.',pic:pizzas(3,8),then:both(3,8)},
 ]},
};
export default lesson;
