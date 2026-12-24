import {box,frac,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pick,sum} from './shared-fractionsa';

/**
 * Equal fractions by multiplying. The idea: cut a tile across as well, and both the coloured and all the pieces are multiplied by the same number.
 * What children get wrong: they add the same number to top and bottom, or multiply only one of them.
 */
/** A tile of `cols` strips, `on` coloured, sliced across into k rows. x,y is the left top. */
const tile=(cols:number,on:number,k:number,x=18,y=12,w=76,h=66,id='t',fill:'orange'|'teal'='orange'):Picture=>[...Array.from({length:cols},(_,c)=>box(`${id}${c}`,x+w/cols*(c+.5),y+h/2,w/cols,h,c<on?fill:'white',undefined,{flat:true,line:true,r:.8})),...Array.from({length:k-1},(_,j)=>line(`${id}r${j}`,x,y+h/k*(j+1),x+w,y+h/k*(j+1),'ink',{w:.8})),...Array.from({length:cols-1},(_,c)=>line(`${id}v${c}`,x+w/cols*(c+1),y,x+w/cols*(c+1),y+h,'ink',{w:1.2}))];
const lab=(n:number,b:number,k:number):Picture=>[frac('f',128,34,n*k,b*k,15),...(k>1?[text('x',128,68,`${n} × ${k} and ${b} × ${k}`,7)]:[])];
const shot=(cols:number,on:number,k:number):Picture=>[...tile(cols,on,k),...lab(on,cols,k)];
const ask=(n:number,b:number,k:number,top:number|string,bot:number|string):Picture=>[...tile(b,n,k,18,12,70,66),...sum('m',123,44,[[n,b],'=',[top,bot]],11,17)];
const drop=(done:boolean):Picture=>[box('p',138,34,18,14,done?'yellow':'pale',done?'8':'',{size:10,flat:true,line:true}),...tile(5,4,done?2:1,14,12,70,66),...sum('m',121,52,[[4,5],'=',['',10]],11,17),card('a',102,80,'8','yellow',20),card('b',125,80,'9','yellow',20),card('c',148,80,'5','yellow',20)];
const lesson:FlowLesson={
 can:'make equal fractions by multiplying the top and bottom by the same number',
 beats:[
  {k:'slide',say:'2/3 of this tile is orange. Slide to make 4 rows.',min:1,max:5,start:1,goal:4,pic:k=>shot(3,2,k),off:k=>`${k} row${k>1?'s':''} now. We want 4.`,after:'8 orange squares out of 12. The orange area did not change.',hint:'Count the rows.'},
  {k:'slide',say:'This tile is 3/5 orange. Make 15 small pieces.',min:1,max:5,start:1,goal:3,pic:k=>shot(5,3,k),off:k=>`That is ${5*k} pieces. We want 15.`,after:'3 rows: 3/5 = 9/15. Both numbers were multiplied by 3.',hint:'5 columns, how many rows make 15?'},
  {k:'tap',say:'Tap the tile that shows the same amount as 1/2.',pic:[...tile(4,3,2,8,22,42,46,'a'),...tile(4,2,3,59,22,42,46,'b'),...tile(3,2,2,110,22,42,46,'c'),pick('A',29,80),pick('B',80,80),pick('C',131,80)],hit:['A','B','C'],ok:['B'],wrong:{A:'3 of 4 columns are orange. That is more than half.',C:'2 of 3 columns are orange. That is more than half.'},after:'Half the columns are orange, however many rows you cut.',hint:'Look for half orange and half white.'},
  {k:'type',say:'Cut into 3 rows. 3/4 = ?/12.',pic:ask(3,4,1,'?',12),answer:'9',wrong:{'11':'That adds 8 to both. Multiply instead.','3':'The orange pieces were cut too.','12':'12 is all the pieces. Count only orange.'},then:ask(3,4,3,9,12),after:'3 × 3 = 9 and 4 × 3 = 12.',hint:'What times 4 gives 12? Do the same to 3.'},
  {k:'choose',story:'Ali says 2/3 = 5/6, because he added 3 to the top and the bottom.',say:'What went wrong?',pic:[...tile(3,2,1,14,14,62,60,'a'),...tile(6,0,1,86,14,62,60,'b'),text('a',45,84,'2/3',9),text('b',117,84,'?/6',9)],options:[{t:'He should multiply, not add',ok:true},{t:'He should add only to the top',why:'That gives 5 thirds, which is more than a whole tile.'},{t:'Nothing. It is right',why:'Cut each third in 2. How many sixths are orange?'}],then:[...tile(3,2,2,14,14,62,60,'a'),...tile(6,4,1,86,14,62,60,'b'),text('a',45,84,'2/3',9),text('b',117,84,'4/6',9)],after:'2/3 is 4/6. 5/6 would be more orange.',hint:'Each third becomes 2 sixths.'},
  {k:'drag',say:'4/5 = ?/10. Drag in the top number.',pic:drop(false),move:['a','b','c'],into:{p:['a']},wrong:'5 became 10, so each piece was cut into 2. Do the same on top.',then:drop(true).filter(s=>!['a','b','c'].includes(s.id)),after:'× 2 on the bottom, so × 2 on top: 8/10.',hint:'5 times what gives 10?'},
  {k:'choose',say:'Which fraction is equal to 3/4?',options:[{t:'15/20',ok:true},{t:'6/7',why:'That added 3 to both numbers.'},{t:'9/16',why:'3 was multiplied by 3, but 4 by 4. They must match.'},{t:'12/12',why:'That is one whole.'}],pic:tile(4,3,1,42,12),then:[...tile(4,3,5,42,12),text('x',140,45,'× 5',11)],after:'Top and bottom both × 5.',hint:'Find the number that multiplies 3 and 4 together.'},
  {k:'type',say:'2/7 = 6/?. Find the bottom number.',pic:sum('m',80,45,[[2,7],'=',[6,'?']],17,28),answer:'21',wrong:{'11':'Adding 4 to both changes the amount.','14':'2 became 6, so multiply by 3, not 2.','42':'6 is 2 × 3. Multiply 7 by the same 3.'},then:[...tile(7,2,3,42,8,76,54),...sum('m',80,77,[[2,7],'=',[6,21]],10,18)],after:'2 × 3 = 6, so 7 × 3 = 21.',hint:'2 times what is 6?'},
  {k:'many',say:'Tap every fraction equal to 1/3.',cards:['2/6','3/9','2/4','4/12','3/6'],ok:[0,1,3],wrong:{2:'2/4 is a half.',4:'3/6 is a half.'},pic:tile(3,1,1,42,12),after:'The top is one third of the bottom every time.',hint:'Multiply 1 and 3 by 2, 3 and 4.'},
  {k:'type',story:'A tray of kueh lapis has 4 equal strips. Aisha takes 1 strip. Then every strip is cut into 6.',say:'Her 1/4 is now ?/24. Key in the top number.',pic:tile(4,1,1,42,12),answer:'6',wrong:{'1':'That was one strip. It is now cut up.','24':'24 is every piece in the tray.','7':'Multiply, do not add.'},then:[...tile(4,1,6,42,12),...sum('m',140,45,[[6,24]],12)],after:'1/4 became 6/24.',hint:'Her 1 strip is cut into 6.'},
 ],
 film:{scenes:[
  {say:'This tile has three strips. Two are orange. That is two thirds.',pic:shot(3,2,1)},
  {say:'Now cut the whole tile across the middle.',pic:shot(3,2,1),then:shot(3,2,2)},
  {say:'The orange is the same. But now count the pieces.',pic:shot(3,2,2),then:[...tile(3,2,2),frac('f',128,34,4,6,15),text('x',128,68,'4 orange of 6',8)]},
  {say:'Cut across into four rows. How many orange pieces now?',pic:shot(3,2,1),ask:{options:['Eight','Six','Four'],ok:0,no:{1:'That is two plus four. There are two strips with four pieces each.',2:'Each orange strip is in four pieces, and there are two strips.'}}},
  {say:'Eight orange, twelve altogether. Two thirds is eight twelfths.',pic:shot(3,2,1),then:shot(3,2,4)},
  {say:'Four rows made the top four times bigger, and the bottom too.',pic:shot(3,2,4),then:[...tile(3,2,4),...sum('m',128,34,[[2,3],'=',[8,12]],11,16),text('x',128,68,'both × 4',9)]},
  {say:'Three quarters, cut into two rows. What is the bottom number?',pic:shot(4,3,1),ask:{options:['Eight','Six'],ok:0,no:{1:'That adds two. Four strips, two pieces each.'}}},
  {say:'Eight. Six eighths. Multiply top and bottom by the same number.',pic:shot(4,3,1),then:shot(4,3,2)},
 ]},
};
export default lesson;
