import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,box,brace,line,rect,sides,text,tiles} from './shared-area';

/**
 * Area of a rectangle. The idea: count one row, then multiply by the number of rows.
 * What children get wrong: adding the two sides, or going round the edge instead of filling the inside.
 */
const pal=['orange','yellow'] as const;
/** A tray cols wide and rows deep with the first n whole rows of squares filled. */
const fill=(cols:number,all:number,n:number,u:number,words=true):Picture=>{const x=80-cols*u/2,y=40-all*u/2;return [rect('tray',x,y,cols*u,all*u,'pale'),...tiles('t',x,y,u,block(cols,n),i=>pal[Math.floor(i/cols)%2],25),...(words?[text('n',80,y+all*u+13,n===1?`1 row of ${cols}: ${cols}`:`${n} rows of ${cols}: ${n*cols}`,10)]:[])];};
/** A rectangle with only its sides named, then filled. */
const bare=(w:number,h:number,u:number,unit='cm'):Picture=>sides('s',80-w*u/2,40-h*u/2,w*u,h*u,'sky',`${w} ${unit}`,`${h} ${unit}`);
const filled=(w:number,h:number,u:number,unit='cm'):Picture=>{const x=80-w*u/2,y=40-h*u/2;return [...tiles('t',x,y,u,block(w,h),i=>pal[Math.floor(i/w)%2],20),text('sa',80,y+h*u+9,`${w} ${unit}`,9),text('su',x-3,43,`${h} ${unit}`,9,'ink',{at:'end'})];};
const lesson:FlowLesson={
 can:'find the area of a rectangle or square by multiplying its length and breadth',
 beats:[
  {k:'slide',say:'Each row holds 6 squares. Slide to fill 4 rows.',min:1,max:4,start:1,goal:4,pic:v=>fill(6,4,v,14),off:v=>`${v} ${v===1?'row':'rows'}. There is still an empty row.`,after:'4 rows of 6 squares is 24 squares. No counting one by one.',hint:'Keep going until no empty row is left.'},
  {k:'slide',say:'Rows of 5. Slide until there are 15 squares.',min:1,max:5,start:1,goal:3,pic:v=>fill(5,5,v,12),off:v=>v<3?`${v*5} squares. Add more rows.`:`${v*5} squares is too many.`,after:'3 rows of 5 make 15. Each new row adds 5.',hint:'Count in fives.'},
  {k:'tap',say:'Tap the squares that make one row along the long side.',pic:fill(5,3,3,18,false),hit:['t0','t1','t2','t3','t4','t5','t10'],ok:['t0','t1','t2','t3','t4'],wrong:'A row goes straight across. Tap the five squares along the top.',then:[...fill(5,3,3,18,false),brace('br',35,125,69,'5 in a row')],after:'5 squares in one row. The length tells you that: 5 cm holds 5.',hint:'Go across the top.'},
  {k:'type',say:'7 cm long, 3 cm wide. What is the area?',pic:bare(7,3,13),answer:'21',unit:'cm²',wrong:{'20':'That is the walk round the edge. Fill the inside with rows.','10':'You added the sides. Think of rows of squares.','7':'That is only one row. How many rows?'},then:filled(7,3,13),after:'3 rows of 7 squares: 3 × 7 = 21 cm².',hint:'How many squares in one row? How many rows?'},
  {k:'choose',story:'Wei says a 6 cm by 2 cm card has an area of 8 cm².',say:'What did he do?',pic:filled(6,2,16),options:[{t:'He added the two sides',ok:true},{t:'He counted one row',why:'One row has 6 squares, not 8.'},{t:'Nothing, it is 8',why:'Count the squares in the picture, row by row.'}],then:[...filled(6,2,16),text('f',80,80,'2 rows of 6 = 12 cm²',9)],after:'Area is rows times squares in a row: 2 × 6 = 12 cm².',hint:'Count the squares you can see.'},
  {k:'drag',say:'Drag the sum that gives the area into the box.',pic:[...filled(8,3,10).map(s=>({...s,y:s.y-4})),box('z',80,76,46,18,'pale','',{flat:true,line:true}),box('a',24,78,32,14,'yellow','8 × 3',{size:8}),box('b',136,78,32,14,'pink','8 + 3',{size:8})],move:['a','b'],into:{z:['a']},wrong:'Adding gives 11, but you can see far more squares than that.',then:[...filled(8,3,10).map(s=>({...s,y:s.y-4})),text('f',80,78,'8 × 3 = 24 cm²',10)],after:'3 rows of 8 is 8 × 3, which is 24 cm².',hint:'3 rows, 8 squares in each.'},
  {k:'type',say:'A square has sides of 6 cm. What is its area?',pic:bare(6,6,9),answer:'36',unit:'cm²',wrong:{'24':'That is the walk round: 4 sides. Fill it with rows.','12':'You added two sides. Multiply instead.','6':'That is one row. There are 6 rows.'},then:filled(6,6,9),after:'6 rows of 6 squares make 36 cm².',hint:'Same number of rows as squares in a row.'},
  {k:'many',say:'Tap every rectangle with an area of 24 cm².',cards:['6 cm by 4 cm','8 cm by 3 cm','10 cm by 2 cm','12 cm by 2 cm','7 cm by 5 cm'],ok:[0,1,3],wrong:{2:'2 rows of 10 make 20 squares.',4:'5 rows of 7 make 35 squares.'},after:'6 × 4, 8 × 3 and 12 × 2 all make 24.',hint:'Times the two sides.'},
  {k:'choose',say:'Which card has the bigger area?',pic:[...sides('a',28,25,45,30,'sky','9 cm','6 cm'),...sides('b',106,20,40,40,'lime','8 cm','8 cm')],options:[{t:'The 8 cm square',ok:true},{t:'The 9 cm by 6 cm card',why:'It is longer, but 6 rows of 9 is 54. Try the square.'},{t:'They are the same',why:'Multiply each: 6 rows of 9, and 8 rows of 8.'}],after:'8 × 8 = 64 cm², and 9 × 6 = 54 cm².',hint:'Work out both areas.'},
  {k:'type',story:'A rug in the living room is 3 m long and 2 m wide.',say:'What area of floor does it cover?',pic:[rect('floor',20,10,120,66,'pale'),rect('rug',50,22,60,40,'red'),text('a',80,72,'3 m',9),text('b',44,45,'2 m',9,'ink',{at:'end'})],answer:'6',unit:'m²',wrong:{'5':'You added. Think of 1 m squares on the rug.','10':'That is the walk round the rug.'},then:[rect('floor',20,10,120,66,'pale'),...tiles('t',50,22,20,block(3,2),'red'),text('a',80,72,'3 m',9),text('b',44,45,'2 m',9,'ink',{at:'end'})],after:'2 rows of 3 one-metre squares: 6 m².',hint:'Squares of 1 m each.'},
  {k:'type',story:'Aisha sticks square stickers on a page, 9 in each row.',say:'She fills 7 rows. How many stickers is that?',pic:[...tiles('k',26,12,12,block(9,1),'purple'),text('n',80,38,'one row: 9',9),line('d',80,45,80,66,'grey',{arrow:true,w:1.2}),text('q',80,80,'7 rows',9)],answer:'63',wrong:{'16':'7 and 9 are not added. It is 7 rows of 9.','54':'That is 6 rows. One more row of 9.','72':'That is 8 rows. She has 7.'},then:[...tiles('k',26,4,12,block(9,7).map(([i,j])=>[i,j*.86] as [number,number]),'purple',5),text('n',80,87,'7 rows of 9 = 63',8)],after:'7 rows of 9 make 63.',hint:'7 nines.'},
 ],
 film:{scenes:[
  {say:'Mei has a chocolate slab. She wants to know how many squares it has.',pic:sides('s',60,13,72,54,'brown','8 squares','6 squares','',8)},
  {say:'She could count them one at a time. That is slow!',pic:fill(8,6,0,9,false),then:[rect('tray',44,13,72,54,'pale'),...tiles('t',44,13,9,block(8,6).slice(0,5),'orange',260)]},
  {say:'Look at just one row. It has eight squares.',pic:fill(8,6,0,9),then:fill(8,6,1,9)},
  {say:'The next row has eight too. And the next one.',pic:fill(8,6,1,9),then:fill(8,6,3,9)},
  {say:'There are six rows altogether. How many squares is that?',pic:fill(8,6,3,9),ask:{options:['48','14','28'],ok:0,no:{1:'Fourteen is eight and six added. Every row has eight.',2:'Twenty eight goes round the edge. The middle has squares too.'}}},
  {say:'Six rows of eight. Forty eight squares, without counting each one.',pic:fill(8,6,3,9),then:fill(8,6,6,9)},
  {say:'So area of a rectangle is one row, times the number of rows.',pic:filled(8,6,9),then:[...filled(8,6,9),text('f',139,44,'6 × 8',10,'orange')]},
  {say:'Turn it on its side. Is the area different now?',pic:fill(8,6,6,9,false),ask:{options:['No, the same','Yes, different'],ok:0,no:{1:'No square was added or taken away.'}}},
  {say:'The same. Eight rows of six is still forty eight.',pic:fill(8,6,6,9,false),then:[...tiles('t',53,4,9,block(6,8),i=>pal[Math.floor(i/6)%2],10),text('n',80,87,'8 rows of 6: 48',9)]},
  {say:'Count one row. Count the rows. Multiply.',pic:fill(5,3,1,18,false),then:fill(5,3,3,18)},
 ]},
};
export default lesson;
