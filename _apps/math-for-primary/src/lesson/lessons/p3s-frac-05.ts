import {box,strip} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {recut,sum} from './shared-fractionsa';

/**
 * Add thirds and sixths. The idea: cut until both colours are the same size piece, then just count.
 * What children get wrong: they add tops and bottoms (1/3 + 1/6 = 2/9).
 */
/** One bar cut into n: a orange pieces then b blue pieces. */
const joined=(n:number,a:number,b:number,y=30,id='j'):Picture=>strip(id,14,y,132,26,n,a,'orange').map((s,i)=>i>=a&&i<a+b?{...s,fill:'blue'} as Shape:s);
/** Two bars, the top one of m parts cut into k. */
const two=(a:number,m:number,k:number,c:number,n:number):Picture=>[...recut('a',14,22,132,22,m,a,k),...recut('b',14,62,132,22,n,c,1,'blue')];
const eq=(n:number,a:number,b:number,y=68,op='+'):Picture=>sum('m',80,y,[[a,n,'orange'],op,[b,n,'blue'],'=',[op==='+'?a+b:a-b,n]],11,18);
const lesson:FlowLesson={
 can:'add and take away fractions by first making the pieces the same size',
 beats:[
  {k:'slide',say:'Cut the thirds until they match the sixths below.',min:1,max:4,start:1,goal:2,pic:k=>two(1,3,k,1,6),off:k=>`${3*k} pieces on top. The bottom bar has 6.`,then:[...joined(6,2,1),...eq(6,2,1)],after:'1/3 is 2/6. Now 2/6 + 1/6 = 3/6.',hint:'Each third into how many to make sixths?'},
  {k:'slide',say:'Cut halves until they match the eighths.',min:1,max:5,start:1,goal:4,pic:k=>two(1,2,k,3,8),off:k=>`${2*k} pieces on top. The bottom bar has 8.`,then:[...joined(8,4,3),...eq(8,4,3)],after:'1/2 = 4/8, so 1/2 + 3/8 = 7/8.',hint:'2 times what is 8?'},
  {k:'choose',story:'Ben writes 1/3 + 1/6 = 2/9.',say:'What went wrong?',pic:two(1,3,1,1,6),options:[{t:'He added pieces of different sizes',ok:true},{t:'He should write 2/6',why:'1 third is bigger than 1 sixth. Make them match first.'},{t:'Nothing is wrong',why:'2/9 is smaller than 1/3. Can adding make it smaller?'}],then:[...joined(6,2,1),...eq(6,2,1)],after:'Adding made it bigger: 3/6, not 2/9.',hint:'Are the two pieces the same size?'},
  {k:'type',say:'3/4 take away 1/8. Key it in.',pic:two(3,4,1,1,8),answer:'5/8',wrong:{'2/4':'1/8 is smaller than 1/4. Cut the quarters first.','4/8':'3/4 is 6/8, not 5/8.','2/8':'3/4 is 6 eighths, not 3.'},then:[...joined(8,6,0).map((s,i)=>i===5?{...s,fill:'pale'} as Shape:s),...sum('m',80,68,[[6,8],'−',[1,8],'=',[5,8]],11,18)],after:'3/4 = 6/8, then 6/8 − 1/8 = 5/8.',hint:'Change 3/4 into eighths.'},
  {k:'tap',say:'Tap the cut that lets you add 1/2 and 1/4.',pic:[...recut('s',14,22,132,22,2,1),box('a',36,68,34,22,'yellow','quarters',{size:8}),box('b',80,68,34,22,'yellow','thirds',{size:8}),box('c',124,68,34,22,'yellow','fifths',{size:8})],hit:['a','b','c'],ok:['a'],wrong:{b:'A half cannot be cut into thirds neatly.',c:'A half is not a whole number of fifths.'},then:[...joined(4,2,1),...eq(4,2,1)],after:'1/2 = 2/4, so 2/4 + 1/4 = 3/4.',hint:'Which pieces fit inside a half exactly?'},
  {k:'type',say:'2/3 + 1/9. Key it in.',pic:two(2,3,1,1,9),answer:'7/9',wrong:{'3/12':'Do not add the bottoms. Make thirds into ninths.','3/9':'2/3 is 6/9, not 2/9.','3/3':'1/9 is not the same size as 1/3.'},then:[...joined(9,6,1),...eq(9,6,1)],after:'2/3 = 6/9, then 6/9 + 1/9 = 7/9.',hint:'3 thirds make 9 ninths when each is cut in 3.'},
  {k:'drag',say:'5/6 − 1/2 = ?. Drag the answer.',pic:[...sum('m',62,40,[[5,6],'−',[1,2],'=',''],12,20),box('z',112,40,24,20,'pale','',{flat:true,line:true}),...[['a',40,'2/6'],['b',80,'4/4'],['c',120,'4/6']].map(([id,x,t])=>box(id as string,x as number,76,26,16,'yellow',t as string,{size:10}))],move:['a','b','c'],into:{z:['a']},wrong:'Change 1/2 into sixths first.',then:[...joined(6,5,0).map((s,i)=>i>=2&&i<5?{...s,fill:'pale'} as Shape:s),...sum('m',80,68,[[5,6],'−',[3,6],'=',[2,6]],11,18)],after:'1/2 = 3/6, then 5/6 − 3/6 = 2/6.',hint:'1/2 is how many sixths?'},
  {k:'many',say:'Tap every pair you can add using tenths.',cards:['1/2 + 3/10','1/5 + 3/10','1/3 + 1/10','2/5 + 1/10','1/4 + 1/10'],ok:[0,1,3],wrong:{2:'A third cannot be cut into tenths.',4:'A quarter cannot be cut into whole tenths.'},pic:recut('b',14,45,132,26,10,0),after:'Halves and fifths can be cut into tenths.',hint:'Which fractions can be written over 10?'},
  {k:'type',story:'Siti paints 1/4 of a fence. Jun paints 3/8 of it.',say:'What fraction is painted now?',pic:two(1,4,1,3,8),answer:'5/8',wrong:{'4/12':'Do not add the bottoms. Change quarters into eighths.','4/8':'1/4 is 2/8, not 1/8.'},then:[...joined(8,2,3),...eq(8,2,3)],after:'2/8 + 3/8 = 5/8 of the fence.',hint:'1/4 = ?/8.'},
 ],
 film:{scenes:[
  {say:'Mei has one third of a cake. Ravi has one sixth.',pic:two(1,3,1,1,6)},
  {say:'They put their slices together. How much is that?',pic:two(1,3,1,1,6),then:[...strip('a',14,45,44,26,1,1,'orange'),...strip('b',58,45,22,26,1,1,'blue'),box('h',113,45,66,26,'white','',{flat:true,line:true})]},
  {say:'Is it two ninths?',pic:two(1,3,1,1,6),ask:{options:['No','Yes'],ok:0,no:{1:'Two ninths is less than one third. Can adding give less?'}}},
  {say:'No. The slices are different sizes. Cut the third into two sixths.',pic:two(1,3,1,1,6),then:two(1,3,2,1,6)},
  {say:'Now all the pieces are sixths. Two and one make three sixths.',pic:two(1,3,2,1,6),then:[...joined(6,2,1),...eq(6,2,1)]},
  {say:'Taking away works too. Seven eighths, take away one quarter.',pic:two(7,8,1,1,4)},
  {say:'What should we cut the quarter into?',pic:two(7,8,1,1,4),ask:{options:['Eighths','Twelfths'],ok:0,no:{1:'Twelfths do not fit the eighths. Which fits both?'}}},
  {say:'Eighths. One quarter is two eighths.',pic:two(7,8,1,1,4),then:[...recut('a',14,22,132,22,8,7),...recut('b',14,62,132,22,4,1,2,'blue')]},
  {say:'Seven take two leaves five eighths. Same size first, then count.',pic:joined(8,7,0,45),then:[...joined(8,7,0).map((s,i)=>i>=5&&i<7?{...s,fill:'pale'} as Shape:s),...sum('m',80,68,[[7,8],'−',[2,8],'=',[5,8]],11,18)]},
 ]},
};
export default lesson;
