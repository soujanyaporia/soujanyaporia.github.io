import {box,frac,strip} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {recut,sum} from './shared-fractionsa';

/**
 * Add and subtract unlike fractions. The idea: find a cut that suits both bars, recut both, then count.
 * What children get wrong: they add tops and bottoms, or recut one bar and not the other.
 */
/** Top a/m, bottom c/n, each cut into v equal pieces when v fits it. */
const two=(a:number,m:number,c:number,n:number,v:number):Picture=>{const one=(id:string,y:number,t:number,b:number,fill:'orange'|'blue'):Picture=>{const ok=v>0&&v%b===0;return [...recut(id,12,y,112,22,b,t,ok?v/b:1,fill),frac(`${id}f`,143,y,ok?t*v/b:t,ok?v:b,10)];};return [...one('a',22,a,m,'orange'),...one('b',64,c,n,'blue')];};
const raw=(a:number,m:number,c:number,n:number)=>two(a,m,c,n,0);
const joined=(n:number,a:number,b:number):Picture=>strip('j',14,30,132,26,n,a,'orange').map((s,i)=>i>=a&&i<a+b?{...s,fill:'blue'} as Shape:s);
const eq=(n:number,a:number,b:number,op='+'):Picture=>sum('m',80,68,[[a,n,'orange'],op,[b,n,'blue'],'=',[op==='+'?a+b:a-b,n]],11,18);
const add=(n:number,a:number,b:number):Picture=>[...joined(n,a,b),...eq(n,a,b)];
/** Taking away b from a: the taken pieces are pale. */
const less=(n:number,a:number,b:number):Picture=>[...joined(n,a,0).map((s,i)=>i>=a-b&&i<a?{...s,fill:'pale'} as Shape:s),...eq(n,a,b,'−')];
const lesson:FlowLesson={
 can:'add and subtract fractions with different bottom numbers',
 beats:[
  {k:'slide',say:'1/2 and 1/3: find a cut that fits both bars.',min:1,max:8,start:1,goal:6,pic:v=>two(1,2,1,3,v),off:v=>v%2===0?'Fits halves, not thirds.':v%3===0?'Fits thirds, not halves.':'That fits neither bar.',then:add(6,3,2),after:'Both become sixths: 3/6 + 2/6 = 5/6.',hint:'Count in 2s and in 3s. Where do they meet?'},
  {k:'slide',say:'Now take 1/6 from 3/4. Find the fitting cut.',min:1,max:12,start:1,goal:12,pic:v=>two(3,4,1,6,v),off:v=>v%4===0?'Fits quarters, not sixths.':v%6===0?'Fits sixths, not quarters.':'That fits neither bar.',then:less(12,9,2),after:'3/4 = 9/12, 1/6 = 2/12, so 9/12 − 2/12 = 7/12.',hint:'Count in 4s and in 6s.'},
  {k:'choose',story:'Ben says 2/5 + 1/5 = 3/10, and 1/2 + 1/3 = 2/5.',say:'What is wrong with 1/2 + 1/3 = 2/5?',pic:raw(1,2,1,3),options:[{t:'2/5 is smaller than 1/2',ok:true},{t:'It should be 2/6',why:'Sixths, yes. But how many sixths is 1/2?'},{t:'Nothing is wrong',why:'Adding 1/3 to 1/2 must give more than 1/2. Does 2/5?'}],then:add(6,3,2),after:'The answer must be more than 1/2: it is 5/6.',hint:'Is 2/5 more or less than a half?'},
  {k:'type',say:'3/4 + 1/6. Key it in.',pic:raw(3,4,1,6),answer:'11/12',wrong:{'4/10':'Do not add the bottoms. Use twelfths.','4/12':'Change the tops too: 3/4 is 9/12.','4/6':'3/4 is not 3/6.'},then:add(12,9,2),after:'9/12 + 2/12 = 11/12.',hint:'Twelve fits both 4 and 6.'},
  {k:'type',say:'7/8 − 1/2. Key it in.',pic:raw(7,8,1,2),answer:'3/8',wrong:{'6/6':'Do not take away the bottoms.','6/8':'1/2 is 4/8, not 1/8.','3/4':'7/8 − 4/8 leaves 3 eighths.'},then:less(8,7,4),after:'1/2 = 4/8, so 7/8 − 4/8 = 3/8.',hint:'Only the half needs cutting.'},
  {k:'tap',say:'Tap the number of pieces that fits 1/4 and 1/3.',pic:[...raw(1,4,1,3),box('a',40,43,24,14,'yellow','7',{size:9}),box('b',68,43,24,14,'yellow','12',{size:9}),box('c',96,43,24,14,'yellow','8',{size:9})],hit:['a','b','c'],ok:['b'],wrong:{a:'7 is 4 + 3. Can 7 be split into 4 equal groups?',c:'8 fits quarters. Does it fit thirds?'},then:two(1,4,1,3,12),after:'12 = 4 × 3 fits both.',hint:'Which can be split by 4 and by 3?'},
  {k:'choose',say:'What is 5/6 − 1/4?',pic:raw(5,6,1,4),options:[{t:'7/12',ok:true},{t:'4/2',why:'Do not subtract the bottoms.'},{t:'4/12',why:'Each top must be changed too: 5/6 = ?/12.'}],then:less(12,10,3),after:'10/12 − 3/12 = 7/12.',hint:'Twelfths fit both.'},
  {k:'type',say:'2/3 + 1/4. Key it in.',pic:raw(2,3,1,4),answer:'11/12',wrong:{'3/7':'3/7 is less than 2/3. Use twelfths.','3/12':'2/3 is 8/12, not 2/12.'},then:add(12,8,3),after:'8/12 + 3/12 = 11/12.',hint:'2/3 = ?/12 and 1/4 = ?/12.'},
  {k:'type',story:'Siti drank 1/3 of a bottle of water. Later she drank 2/5 of it.',say:'What fraction did she drink altogether?',pic:raw(1,3,2,5),answer:'11/15',wrong:{'3/8':'Do not add the bottoms. Use fifteenths.','3/15':'1/3 is 5/15 and 2/5 is 6/15.'},then:[...joined(15,5,6),...eq(15,5,6)],after:'5/15 + 6/15 = 11/15.',hint:'15 fits thirds and fifths.'},
  {k:'type',story:'A rope is 7/10 m long. Jun cuts off 1/2 m.',say:'How long is left, in metres?',pic:raw(7,10,1,2),answer:'1/5',wrong:{'6/8':'Change 1/2 into tenths first.','6/10':'1/2 is 5/10, not 1/10.'},then:less(10,7,5),after:'7/10 − 5/10 = 2/10 = 1/5 m.',hint:'1/2 = ?/10.'},
 ],
 film:{scenes:[
  {say:'Jun ate half of a brownie. Aisha ate one third.',pic:raw(1,2,1,3)},
  {say:'Can we just add one and one, and two and three?',pic:raw(1,2,1,3),ask:{options:['No','Yes'],ok:0,no:{1:'That gives two fifths, which is less than one half. Impossible.'}}},
  {say:'No. Halves and thirds are different sizes.',pic:raw(1,2,1,3)},
  {say:'Sixths fit both. Cut the halves into three, and the thirds into two.',pic:raw(1,2,1,3),then:two(1,2,1,3,6)},
  {say:'Now they match. Three sixths and two sixths make five sixths.',pic:two(1,2,1,3,6),then:add(6,3,2)},
  {say:'Taking away is the same. Five sixths, take away one quarter.',pic:raw(5,6,1,4)},
  {say:'Which cut fits sixths and quarters?',pic:raw(5,6,1,4),ask:{options:['Twelfths','Tenths'],ok:0,no:{1:'Ten cannot be split into six equal groups.'}}},
  {say:'Twelfths. Ten twelfths take away three twelfths.',pic:raw(5,6,1,4),then:two(5,6,1,4,12)},
  {say:'Seven twelfths are left. Match the sizes, then work with the tops.',pic:two(5,6,1,4,12),then:less(12,10,3)},
 ]},
};
export default lesson;
