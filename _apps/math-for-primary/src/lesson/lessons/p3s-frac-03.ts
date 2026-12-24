import {box,frac,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {recut,sum} from './shared-fractionsa';

/**
 * Compare unlike fractions. The idea: cut both bars until they have the same number of pieces; then just count.
 * What children get wrong: they compare bottom numbers (quarters bigger than thirds) or just the tops.
 */
/** Top bar a/b, lower bar c/d, each cut into `v` equal pieces if v fits it. */
const both=(a:number,b:number,c:number,d:number,v:number):Picture=>{const one=(id:string,y:number,n:number,m:number,fill:'orange'|'blue'):Picture=>{const ok=v%m===0;return [...recut(id,10,y,108,22,m,n,ok?v/m:1,fill),...(ok?[frac(`${id}f`,141,y,n*v/m,v,10)]:[...Array.from({length:v-1},(_,i)=>line(`${id}x${i}`,10+108*(i+1)/v,y-14,10+108*(i+1)/v,y+14,'red',{w:.6,dash:true})),frac(`${id}f`,141,y,n,m,10)])];};return [...one('a',22,a,b,'orange'),...one('b',68,c,d,'blue')];};
const raw=(a:number,b:number,c:number,d:number):Picture=>both(a,b,c,d,1).filter(s=>!s.id.includes('x'));
/** The same two bars before anything is coloured, so the picture does not answer for the child. */
const blank=(a:number,b:number,c:number,d:number):Picture=>raw(a,b,c,d).map(s=>s.k==='box'?{...s,fill:'white' as const}:s);
const lesson:FlowLesson={
 can:'compare fractions by cutting them into pieces of the same size',
 beats:[
  {k:'slide',say:'Find a number of pieces that fits thirds and quarters.',min:1,max:12,start:1,goal:12,pic:v=>both(2,3,3,4,v),off:v=>v%3===0?'That fits the thirds, not the quarters.':v%4===0?'That fits the quarters, not the thirds.':'Red cuts miss the old edges.',after:'12 fits both: 2/3 = 8/12 and 3/4 = 9/12.',hint:'Count in 3s and in 4s. Where do they meet?'},
  {k:'slide',say:'Now halves and fifths. Find a number that fits both.',min:1,max:12,start:1,goal:10,pic:v=>both(1,2,3,5,v),off:v=>v%2===0?'Fits halves, but not fifths.':v%5===0?'Fits fifths, but not halves.':'The red cuts miss the edges.',after:'10 pieces: 1/2 = 5/10 and 3/5 = 6/10, so 3/5 is bigger.',hint:'Count in 5s until the number is even.'},
  {k:'tap',say:'Tap the bigger fraction.',pic:[...blank(3,4,5,8).filter(s=>s.k!=='frac'),box('A',141,22,22,18,'yellow','3/4',{size:9}),box('B',141,68,22,18,'yellow','5/8',{size:9})],hit:['A','B'],ok:['A'],wrong:'5/8 is 5 eighths. 3/4 is how many eighths?',then:both(3,4,5,8,8),after:'3/4 is 6 eighths, and 6 eighths beats 5 eighths.',hint:'Cut each quarter into 2. How many eighths?'},
  {k:'choose',story:'Ben says, “5/12 is bigger than 1/2, because 5 is bigger than 1.”',say:'What would you tell Ben?',pic:raw(5,12,1,2),options:[{t:'Cut both into twelfths first',ok:true},{t:'Ben is right',why:'The pieces are different sizes. Is 5 small pieces more than 1 big one?'},{t:'They are equal',why:'How many twelfths make one half?'}],then:both(5,12,1,2,12),after:'1/2 = 6/12, which is more than 5/12.',hint:'Change 1/2 into twelfths.'},
  {k:'type',say:'2/5 = ?/10. Then compare it with 3/10.',pic:raw(2,5,3,10),answer:'4',wrong:{'2':'Each fifth is cut into 2 tenths.','7':'Multiply, do not add.','10':'10 is all the pieces.'},then:both(2,5,3,10,10),after:'4/10 is bigger than 3/10, so 2/5 is bigger.',hint:'10 is 5 times 2.'},
  {k:'choose',say:'Which is bigger, 2/3 or 7/9?',pic:blank(2,3,7,9),options:[{t:'7/9',ok:true},{t:'2/3',why:'Cut thirds into ninths. 2 thirds is how many ninths?'},{t:'They are equal',why:'2/3 = 6/9. Is that the same as 7/9?'}],then:both(2,3,7,9,9),after:'2/3 = 6/9, less than 7/9.',hint:'9 works for both.'},
  {k:'drag',say:'Drag each sign into place: less than, or more than.',pic:[...sum('a',52,24,[[3,4],'',[5,6]],11,20),...sum('b',52,66,[[3,5],'',[3,10]],11,20),box('z',52,24,16,16,'pale','',{flat:true,line:true}),box('y',52,66,16,16,'pale','',{flat:true,line:true}),box('l',115,45,20,20,'yellow','<',{size:13}),box('g',145,45,20,20,'yellow','>',{size:13})].filter(s=>!(s.id==='a1'||s.id==='b1')),move:['l','g'],into:{z:['l'],y:['g']},wrong:'Write both with the same bottom: twelfths, then tenths.',then:[...sum('a',80,24,[[9,12],'<',[10,12]],11,20),...sum('b',80,66,[[6,10],'>',[3,10]],11,20)],after:'9/12 < 10/12, and 6/10 > 3/10.',hint:'The point of the sign faces the smaller one.'},
  {k:'many',say:'Tap every fraction bigger than 1/2.',cards:['5/8','3/8','7/12','4/10','5/6'],ok:[0,2,4],wrong:{1:'Half of 8 is 4. Is 3 more than 4?',3:'Half of 10 is 5.'},pic:raw(1,2,4,8).filter(s=>s.id.startsWith('a')).map(s=>({...s,y:s.y+23,...('y2' in s?{y2:s.y2+23}:{})})),after:'More than half means the top is more than half the bottom.',hint:'Halve each bottom number.'},
  {k:'type',story:'Siti read 4/6 of her book. Jun read 7/12 of the same book.',say:'How many twelfths did Siti read?',pic:raw(4,6,7,12),answer:'8',wrong:{'4':'Each sixth is 2 twelfths.','10':'Multiply 4 by 2, not add 6.','7':'7 is Jun’s.'},then:both(4,6,7,12,12),after:'8/12 is more than 7/12, so Siti read more.',hint:'6 × 2 = 12.'},
 ],
 film:{scenes:[
  {say:'Mei drank two thirds of her Milo. Ravi drank three quarters of his.',pic:raw(2,3,3,4)},
  {say:'Same size cups. Who drank more?',pic:raw(2,3,3,4),ask:{options:['Ravi','Mei'],ok:0,no:{1:'Look at how far each bar is coloured.'}}},
  {say:'The bars help. But thirds and quarters are different sizes, hard to count.',pic:raw(2,3,3,4),then:both(2,3,3,4,6)},
  {say:'Cut both into twelve pieces. Now the pieces match.',pic:both(2,3,3,4,6),then:both(2,3,3,4,12)},
  {say:'Eight twelfths against nine twelfths. Ravi drank more.',pic:both(2,3,3,4,12),then:[...both(2,3,3,4,12),text('gt',141,46,'<',13)]},
  {say:'New race. Four fifths, or seven tenths?',pic:raw(4,5,7,10)},
  {say:'How many tenths make four fifths?',pic:raw(4,5,7,10),ask:{options:['Eight','Four','Nine'],ok:0,no:{1:'Each fifth is cut into two tenths.',2:'That adds five. Each fifth becomes two tenths.'}}},
  {say:'Eight tenths. Match the bottom numbers, then compare the tops.',pic:raw(4,5,7,10),then:both(4,5,7,10,10)},
 ]},
};
export default lesson;
