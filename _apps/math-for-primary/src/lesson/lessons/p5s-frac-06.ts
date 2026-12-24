import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,frame,maths} from './shared-fractionsb';

/**
 * A part of a part. The idea: cut a square one way, then cut the other way. The part of the part is the
 * overlap, counted out of ALL the small pieces. What children get wrong: they expect a bigger answer,
 * or count the overlap out of the coloured part instead of the whole square (half of a third = 1/2).
 */
/** A square with `c` of `cols` columns yellow; the top `r` of `rows` rows of those turn orange. */
export const part=(c:number,cols:number,r:number,rows:number):Picture=>[...area('s',8,7,76,76,cols,rows,(i,j)=>i<c?(j<r?'orange':'yellow'):'white'),...frame('f',8,7,76,76)];
export const side=(...words:string[]):Picture=>words.flatMap((w,i)=>maths(`e${i}`,122,45+(i-(words.length-1)/2)*30,w,10));
const sq=(c:number,cols:number,r:number,rows:number,...w:string[]):Picture=>[...part(c,cols,r,rows),...side(...w)];
/** Every small square can be tapped by name. */
const fifths:Picture=[...part(2,5,0,3),...side('1/3 of 2/5')];
const little=(x:number,cols:number,c:number,rows:number,r:number,id:string):Picture=>[...area(id,x,6,44,44,cols,rows,(i,j)=>i<c&&j<r?'orange':i<c?'yellow':'white'),...frame(id+'f',x,6,44,44)];
const lesson:FlowLesson={
 can:'find a part of a part, and multiply a fraction by a fraction',
 beats:[
  {k:'slide',say:'1/3 of the field is yellow. Cut it to colour half.',min:1,max:5,start:1,goal:2,pic:v=>[...part(1,3,1,v),...side(`1/${v} of 1/3`)],off:v=>v===1?'All of the yellow third is orange. Cut it into rows.':`Now the orange is 1/${v} of the yellow, not half.`,after:'Half of the third is orange. The cut runs right across the square.',hint:'Half means 2 equal rows.'},
  {k:'type',say:'What fraction of the whole field is orange?',pic:sq(1,3,1,2,'1/2 of 1/3'),answer:'1/6',wrong:{'1/2':'It is half of the yellow. But out of the whole field, count all the pieces.','1/5':'Count all the pieces, the orange one too.','1/3':'The third is the yellow column. Orange is only half of it.','2/5':'Fractions of fractions are not added. Count the pieces.'},then:sq(1,3,1,2,'1/2 of 1/3 = 1/6'),after:'6 equal pieces, 1 is orange. Half of a third is 1/6.',hint:'How many equal pieces is the whole field cut into?'},
  {k:'slide',say:'3/4 is yellow. Slide to colour 2/3 of it.',min:0,max:3,start:0,goal:2,pic:v=>[...part(3,4,v,3),...side(`${v}/3 of 3/4`)],off:v=>v<2?'Not 2 of the 3 rows yet.':'That is all of the yellow, more than 2/3.',then:sq(3,4,2,3,'2/3 of 3/4','= 6/12'),after:'6 orange pieces out of 12: 2/3 of 3/4 is 6/12, or 1/2.',hint:'Colour 2 rows out of the 3.'},
  {k:'tap',say:'Tap the top 1/3 of the yellow.',pic:fifths,hit:['s0_0','s1_0','s0_1','s1_1','s0_2','s1_2'],ok:['s0_0','s1_0'],wrong:'The yellow has 3 equal rows. Take the whole top row, and only that.',then:sq(2,5,1,3,'1/3 of 2/5','= 2/15'),after:'2 pieces out of 15. 1/3 of 2/5 is 2/15.',hint:'The yellow has 3 rows. Take the top one.'},
  {k:'choose',story:'Siti works out 2/5 × 4/5 and writes 8/5.',say:'What would you tell her?',pic:maths('q',80,45,'2/5 × 4/5 = 8/5',17),options:[{t:'The square has 25 pieces: 8/25',ok:true},{t:'She is right',why:'8/5 is more than a whole square. Can part of a part be that big?'},{t:'It should be 6/5',why:'Times here means a part of a part, so the answer gets smaller.'},{t:'It should be 8/10',why:'Cut 5 columns and 5 rows. How many pieces are there?'}],then:sq(4,5,2,5,'2/5 × 4/5','= 8/25'),after:'Both cuts multiply: 5 × 5 = 25 pieces, and 2 × 4 = 8 are orange.',hint:'Picture a square cut 5 ways, both ways.'},
  {k:'type',say:'What is 2/3 × 4/5?',pic:sq(4,5,2,3,'2/3 × 4/5'),answer:'8/15',wrong:{'6/8':'The tops and bottoms were added. Count pieces in the square.','6/15':'The orange is 2 rows of 4. How many is that?','8/8':'The bottom counts all the pieces: 5 columns by 3 rows.','22/15':'This is a part of a part, so it is smaller, not a sum.'},then:sq(4,5,2,3,'2/3 × 4/5','= 8/15'),after:'8 orange pieces out of 15 equal pieces.',hint:'Count all the pieces, then the orange ones.'},
  {k:'drag',say:'Drag each answer under its picture.',pic:[...little(20,4,1,2,1,'a'),...little(96,4,3,2,1,'b'),box('za',42,62,38,18,'pale','',{flat:true,line:true}),box('zb',118,62,38,18,'pale','',{flat:true,line:true}),box('p',68,81,22,15,'yellow','3/8',{size:9}),box('q',92,81,22,15,'yellow','1/8',{size:9})],move:['p','q'],into:{za:['q'],zb:['p']},wrong:'Count the orange pieces out of all the pieces in that square.',after:'Half of 1/4 is 1/8. Half of 3/4 is 3/8.',hint:'Each square has 8 equal pieces.'},
  {k:'many',say:'Tap every answer that is smaller than 3/4.',cards:['1/2 × 3/4','3/4 × 3/4','2 × 3/4','3/4 × 1/2','1 × 3/4'],ok:[0,1,3],wrong:{2:'2 lots of 3/4 is more than 3/4.',4:'1 lot of 3/4 is exactly 3/4, not smaller.'},after:'Taking only a part of 3/4 leaves less than 3/4.',hint:'Are you taking all of 3/4, more, or only part?'},
  {k:'type',story:'3/4 of a school field is grass. 1/3 of the grass is for football.',say:'What fraction of the whole field is for football?',pic:sq(3,4,0,3,'1/3 of 3/4'),answer:'1/4',wrong:{'1/3':'That is 1/3 of the grass only. The question asks about the whole field.','4/7':'Do not add the tops and bottoms. Cut the field both ways.','13/12':'Football cannot take more than the whole field.','5/12':'You want a part of a part, so multiply, not subtract.'},then:sq(3,4,1,3,'1/3 × 3/4','= 3/12'),after:'3 of 12 pieces, which is 1/4 of the field.',hint:'Cut the yellow grass into 3 equal rows.'},
 ],
 film:{scenes:[
  {say:'Here is a tray of brownies. Only one quarter of it is left.',pic:sq(1,4,0,1,'1/4'),then:sq(1,4,0,1,'1/4 left')},
  {say:'Ravi takes one third of what is left.',pic:sq(1,4,0,1,'1/4 left'),then:sq(1,4,0,1,'1/3 of 1/4')},
  {say:'Is that more or less than one quarter of the tray?',pic:sq(1,4,0,1,'1/3 of 1/4'),ask:{options:['Less','More','The same'],ok:0,no:{1:'He takes only a part of the quarter. Can a part be bigger?',2:'He takes one third of it, not all of it.'}}},
  {say:'Cut across into three rows. His piece is where the two cuts meet.',pic:sq(1,4,0,1,'1/3 of 1/4'),then:sq(1,4,1,3,'1/3 of 1/4')},
  {say:'Count every small piece in the tray. There are twelve. He has one twelfth.',pic:sq(1,4,1,3,'1/3 of 1/4'),then:sq(1,4,1,3,'1/3 × 1/4','= 1/12')},
  {say:'Now another tray. Three fifths are left, and Mei takes two thirds of that.',pic:sq(3,5,0,1,'3/5'),then:sq(3,5,0,3,'2/3 of 3/5')},
  {say:'What part of the whole tray will she get?',pic:sq(3,5,0,3,'2/3 of 3/5'),ask:{options:['Six fifteenths','Five eighths','Two thirds'],ok:0,no:{1:'That adds the tops and the bottoms. Cut the tray and count.',2:'That is two thirds of what is left, not of the whole tray.'}}},
  {say:'Two rows of three. Six pieces out of fifteen.',pic:sq(3,5,0,3,'2/3 of 3/5'),then:sq(3,5,2,3,'2/3 × 3/5','= 6/15')},
  {say:'Remember: the rows times the columns make the pieces. Tops multiply, bottoms multiply.',pic:sq(3,5,2,3,'2/3 × 3/5','= 6/15'),then:[...maths('m',80,45,'2/3 × 3/5 = 6/15',17)]},
 ]},
};
export default lesson;
