import {box,brace,frac,pic,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pick,wheel} from './shared-fractionsa';

/**
 * Same-size slices. The idea: when both wholes are cut the same way, just count the slices.
 * What children get wrong: they look at the bottom numbers, so 3/8 and 6/8 "are the same".
 */
/** Mei's bar on top, Ravi's below, both cut into 8. */
const pair=(a:number,b:number,n=8,names=true):Picture=>[...strip('a',30,22,96,22,n,a,'orange'),...strip('b',30,56,96,22,n,b,'blue'),...(a?[frac('fa',142,22,a,n,10)]:[]),...(b?[frac('fb',142,56,b,n,10)]:[]),...(names?[pic('g','girl',15,22,18),pic('h','boy',15,56,18)]:[])];
const cakes=(a:number,b:number,n:number):Picture=>[...wheel('a',42,38,30,n,a,n),...wheel('b',118,38,30,n,b,n,'blue'),...(a?[frac('fa',42,79,a,n,9)]:[]),...(b?[frac('fb',118,79,b,n,9)]:[])];
const order=(done:boolean):Picture=>[...(['z1','z2','z3'] as const).map((z,i)=>box(z,32+i*48,50,40,26,'pale','',{flat:true,line:true})),text('s',32,72,'smallest',7),text('g',128,72,'biggest',7),card('x',done?32:80,done?50:18,'2/9'),card('y',done?80:128,done?50:18,'5/9'),card('w',done?128:32,done?50:18,'7/9')];
const lesson:FlowLesson={
 can:'compare fractions with the same bottom number by counting the slices',
 beats:[
  {k:'slide',say:'Both bars have 8 parts. Give Ravi as much as Mei.',min:0,max:8,start:0,goal:3,pic:v=>pair(3,v),off:v=>v<3?'Mei still has more.':'Now Ravi has more than Mei.',after:'3 slices and 3 slices of the same size. Equal.',hint:'Count Mei’s orange parts.'},
  {k:'slide',say:'Now give Ravi twice as many slices as Mei.',min:0,max:8,start:3,goal:6,pic:v=>pair(3,v),off:v=>`Ravi has ${v}. Mei has 3. Twice 3 is?`,then:[...pair(3,6),brace('br',66,102,69,'3 more',{fill:'blue'})],after:'6 eighths is more than 3 eighths. Ravi’s bar reaches further.',hint:'Twice means double.'},
  {k:'tap',say:'Which cake has more coloured? Tap A or B.',pic:[...cakes(5,4,6).filter(s=>s.k!=='frac'),pick('A',42,79),pick('B',118,79)],hit:['A','B'],ok:['A'],then:cakes(5,4,6),wrong:'Cake B has 4 slices coloured. Count cake A.',after:'Same size slices, so 5 slices beat 4 slices.',hint:'Count the coloured slices.'},
  {k:'choose',story:'Mei says, “3/8 and 6/8 are equal, because both have 8 at the bottom.”',say:'What would you tell Mei?',pic:pair(3,6,8,false),options:[{t:'6 slices is more than 3',ok:true},{t:'Mei is right',why:'Look at the bars. Do they reach the same place?'},{t:'3/8 is more',why:'Count the coloured slices in each bar.'}],after:'The 8 tells the slice size. The top tells how many.',hint:'The bottom is the same. Look at the top.'},
  {k:'drag',say:'Put them in order, smallest first.',pic:order(false),move:['x','y','w'],into:{z1:['x'],z2:['y'],z3:['w']},wrong:'All are ninths. Which has the fewest ninths?',then:order(true),after:'2 ninths, 5 ninths, 7 ninths. Just look at the tops.',hint:'All slices are the same size.'},
  {k:'type',say:'Which is bigger, 4/7 or 6/7? Key in its top number.',pic:[...strip('a',20,28,120,20,7,0),...strip('b',20,62,120,20,7,0),frac('fa',151,28,4,7,8),frac('fb',151,62,6,7,8)],answer:'6',wrong:{'4':'4 sevenths is fewer slices than 6 sevenths.','7':'7 is at the bottom of both. Look on top.'},then:[...strip('a',20,28,120,20,7,4),...strip('b',20,62,120,20,7,6,'blue'),frac('fa',151,28,4,7,8),frac('fb',151,62,6,7,8)],after:'6 sevenths is bigger.',hint:'Both are sevenths. More sevenths is bigger.'},
  {k:'many',say:'Tap every fraction bigger than 4/10.',pic:strip('s',20,45,120,24,10,4),cards:['3/10','5/10','9/10','1/10','7/10'],ok:[1,2,4],wrong:{0:'3 tenths is fewer slices than 4 tenths.',3:'1 tenth is just one small slice.'},after:'All are tenths, so a bigger top means a bigger fraction.',hint:'Which tops are more than 4?'},
  {k:'choose',say:'You love kueh! Which plate do you pick?',pic:cakes(2,5,6),options:[{t:'5/6',ok:true},{t:'2/6',why:'That plate has only 2 slices.'},{t:'They are the same',why:'Same size slices. Count how many on each.'}],after:'5 sixths is much more than 2 sixths.',hint:'More of the same slices is more kueh.'},
  {k:'type',story:'Jun drinks 3/5 of his water. Siti drinks more than Jun from the same size bottle.',say:'Siti’s fraction is ?/5, but not all. Key in the top.',pic:[...strip('s',20,45,120,24,5,3,'sky'),frac('f',151,45,3,5,8)],answer:'4',wrong:{'3':'That is the same as Jun.','5':'5 fifths is the whole bottle.','2':'2 fifths is less than 3 fifths.'},after:'4 fifths is more than 3 fifths, but not the whole.',hint:'More than 3 and less than 5.'},
 ],
 film:{scenes:[
  {say:'Mei and Ravi have the same kind of bar, cut into eight parts.',pic:pair(0,0)},
  {say:'Mei colours three parts. Ravi colours six.',pic:pair(0,0),then:pair(3,6)},
  {say:'Both have eight at the bottom. So are they the same?',pic:pair(3,6),ask:{options:['No, Ravi has more','Yes, same'],ok:0,no:{1:'Look at how far each colour reaches.'}}},
  {say:'No. The slices are the same size, and Ravi has more of them.',pic:pair(3,6),then:[...pair(3,6),brace('br',66,102,69,'3 more',{fill:'blue'})]},
  {say:'Cakes work the same way. Five sixths or four sixths?',pic:cakes(0,0,6),then:cakes(5,4,6)},
  {say:'Which one is bigger?',pic:cakes(5,4,6),ask:{options:['Five sixths','Four sixths'],ok:0,no:{1:'Count the coloured slices again.'}}},
  {say:'Five sixths. Five slices beat four slices of the same size.',pic:cakes(5,4,6),then:[...cakes(5,4,6),text('gt',80,44,'>',18)]},
  {say:'Remember: same bottom number, just compare the tops.',pic:pair(3,6,8,false),then:pair(7,2,8,false)},
 ]},
};
export default lesson;
