import {box,frac,pic,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {sum} from './shared-fractionsa';

/**
 * Add and take away slices. The idea: the slices never change size, so only the number of slices changes.
 * What children get wrong: they add the bottom numbers too (2/8 + 3/8 = 5/16).
 */
/** A bar of n: the first a orange, the next b blue. */
const two=(n:number,a:number,b:number,y=30,h=26):Picture=>strip('s',14,y,132,h,n,a,'orange').map((s,i)=>i>=a&&i<a+b?{...s,fill:'blue'} as typeof s:s);
const adding=(n:number,a:number,b:number):Picture=>[...two(n,a,b),...sum('m',80,68,[[a,n,'orange'],'+',[b,n,'blue'],'=',[a+b,n]],11,18)];
/** Taking away: the taken slices turn pale. */
const taking=(n:number,a:number,b:number):Picture=>[...strip('s',14,30,132,26,n,a,'orange').map((s,i)=>i>=a-b&&i<a?{...s,fill:'pale'} as typeof s:s),...sum('m',80,68,[[a,n,'orange'],'−',[b,n],'=',[a-b,n]],11,18)];
const loose=(dropped:boolean):Picture=>[...strip('s',14,22,132,24,8,3,'orange').map((s,i)=>dropped&&i>=3&&i<5?{...s,fill:'blue'} as typeof s:s),box('z',80,22,134,28,'none'),...(dropped?[]:[box('p',48,66,16,22,'blue'),box('q',80,66,16,22,'blue'),box('r',112,66,16,22,'blue')])];
const lesson:FlowLesson={
 can:'add and take away fractions with the same bottom number',
 beats:[
  {k:'slide',say:'Mei ate 2 eighths. Slide until Ravi eats 3 eighths.',min:0,max:6,start:0,goal:3,pic:v=>adding(8,2,v),off:v=>`Ravi has eaten ${v} eighths. We want 3.`,after:'2 eighths and 3 eighths make 5 eighths.',hint:'Count the blue slices.'},
  {k:'drag',say:'3 eighths are filled. Drag in 2 more eighths.',pic:loose(false),move:['p','q','r'],into:{z:2},wrong:'We want exactly 2 more slices.',then:[...loose(true),...sum('m',80,66,[[3,8,'orange'],'+',[2,8,'blue'],'=',[5,8]],11,18)],after:'The bar is still cut in 8. Only the number of slices grew.',hint:'Drag two blue slices up to the bar.'},
  {k:'choose',story:'Ben writes 1/6 + 4/6 = 5/12.',say:'What went wrong?',pic:two(6,1,4,45),options:[{t:'The slices are still sixths',ok:true},{t:'He should write 4/12',why:'How many equal parts does the bar have?'},{t:'Nothing is wrong',why:'Count the parts of the bar. Are they twelfths?'}],then:adding(6,1,4),after:'Adding slices does not cut them smaller. It stays sixths.',hint:'How many parts is the bar cut into?'},
  {k:'slide',say:'You have 7 ninths. Slide to eat 4 of them.',min:0,max:7,start:0,goal:4,pic:v=>taking(9,7,v),off:v=>`You have eaten ${v}. Eat 4.`,after:'7 ninths take away 4 ninths leaves 3 ninths.',hint:'Watch the slices turn pale.'},
  {k:'type',say:'3/7 + 2/7. Key in the top number.',pic:[...two(7,0,0,30),...sum('m',80,68,[[3,7],'+',[2,7],'=',['?',7]],11,18)],answer:'5',wrong:{'14':'Keep 7 at the bottom. Add only the tops.','1':'This is adding, not taking away.'},then:adding(7,3,2),after:'3 sevenths and 2 sevenths are 5 sevenths.',hint:'3 slices and 2 slices.'},
  {k:'choose',say:'5/10 + 2/10 = ?',pic:two(10,5,2,45),options:[{t:'7/10',ok:true},{t:'7/20',why:'The bar is still cut into 10.'},{t:'3/10',why:'That is taking away. Here we add.'}],after:'Tenths stay tenths.',hint:'Count the coloured slices out of 10.'},
  {k:'slide',say:'Slide to add slices until the bar is 1 whole.',min:0,max:4,start:0,goal:4,pic:v=>[...two(6,2,v),frac('f',80,68,2+v,6,14)],off:v=>`${2+v} sixths so far. Not full yet.`,then:[...two(6,2,4),...sum('m',80,68,[[6,6],'=','1 whole'],12,28)],after:'6 sixths is the same as 1 whole.',hint:'Fill every slice.'},
  {k:'type',say:'1 whole take away 3/5. Key in the top number.',pic:[...strip('s',14,30,132,26,5,5,'orange'),...sum('m',80,68,['1','−',[3,5],'=',['?',5]],11,18)],answer:'2',wrong:{'3':'3 fifths is the part taken away.','4':'Take away 3 slices, not 1.'},then:taking(5,5,3),after:'1 whole is 5 fifths. Take 3 and 2 fifths are left.',hint:'1 whole is 5 fifths.'},
  {k:'type',story:'Siti cuts a pandan cake into 10 equal slices. Her family eats 3/10, then 4/10.',say:'What fraction is left? Key it in.',pic:[...strip('s',14,45,132,26,10,0),pic('c','cake',80,15,18)],answer:'3/10',wrong:{'7/10':'That is what they ate. What is left?','7/20':'The slices are still tenths.','3/20':'The cake is still cut into 10.'},then:[...two(10,3,4),frac('f',123,68,3,10,12),text('t',80,70,'left:',9)],after:'They ate 7 tenths, so 3 tenths are left.',hint:'The whole cake is 10 tenths.'},
 ],
 film:{scenes:[
  {say:'A cake bar, cut into eight equal slices.',pic:two(8,0,0,45)},
  {say:'Mei eats two slices. Then Ravi eats three.',pic:two(8,2,0,45),then:two(8,2,3,45)},
  {say:'How much have they eaten altogether?',pic:two(8,2,3,45),ask:{options:['Five eighths','Five sixteenths'],ok:0,no:{1:'It is still one cake, cut into eight. Did the slices get smaller?'}}},
  {say:'Five eighths. We add the slices. The slices stay the same size.',pic:two(8,2,3,45),then:adding(8,2,3)},
  {say:'Now there are seven ninths on the plate.',pic:strip('s',14,45,132,26,9,7,'orange')},
  {say:'Jun takes four of the ninths away.',pic:strip('s',14,45,132,26,9,7,'orange'),then:taking(9,7,4).slice(0,9).map(s=>({...s,y:45}))},
  {say:'How much is left?',pic:taking(9,7,4).slice(0,9).map(s=>({...s,y:45})),ask:{options:['Three ninths','Three fifths'],ok:0,no:{1:'The plate was cut into nine parts. It still is.'}}},
  {say:'Three ninths. Add or take away the tops. Keep the bottom.',pic:taking(9,7,4).slice(0,9).map(s=>({...s,y:45})),then:taking(9,7,4)},
 ]},
};
export default lesson;
