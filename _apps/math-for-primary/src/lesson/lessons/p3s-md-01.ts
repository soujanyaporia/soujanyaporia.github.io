import {bar,box,brace,centre,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {array} from './shared-numbers';

/**
 * Tables of 6, 7, 8 and 9. The idea: build a hard fact from an easy one, one row (or a few rows) at a time.
 * What children get wrong: learning each fact alone, and adding the wrong number when they move on one row.
 */
const G=7.6;
/** `rows` rows of `cols` dots on the left; the first `easy` rows are blue, the rest orange. */
const arr=(rows:number,cols:number,easy:number):Picture=>array('a',rows,cols,44-(cols-1)*G/2,45-(rows-1)*G/2,G,r=>r<easy?'blue':'orange');
/** The array with each part counted beside it. */
const built=(rows:number,cols:number,easy=5,total=true):Picture=>{const more=rows-easy;return [...arr(rows,cols,easy),
 ...(more>0?[text('e',122,26,`${easy} × ${cols} = ${easy*cols}`,10,'blue')]:[]),
 ...(more>0?[text('m',122,46,`${more} × ${cols} = ${more*cols}`,10,'orange')]:[]),
 text('t',122,70,total?`${rows} × ${cols} = ${rows*cols}`:`${rows} × ${cols} = ?`,11)];};
/** Ten rows (or ten in a row), with the ones taken away faded. */
const less=(rows:number,cols:number,drop:'row'|'col'|'none',gone:boolean,t:string):Picture=>[...array('a',rows,cols,48-(cols-1)*G/2,45-(rows-1)*G/2,G,(r,c)=>(drop==='row'&&r===rows-1||drop==='col'&&c===cols-1)?'pale':'blue').filter(s=>!gone||!('fill' in s)||s.fill!=='pale'),text('t',126,49,t,11)];
const tile=(id:string,x:number,t:string):Picture=>[box(id,x,18,34,20,'yellow',t,{size:11})];
const turn=(v:number):Picture=>{const r=v?7:6,c=v?6:7;return [...array('a',r,c,80-(c-1)*G/2,40-(r-1)*G/2,G,'blue',!!v),text('t',80,77,`${r} rows of ${c} = 42`,11)];};
const lesson:FlowLesson={
 can:'work out any 6, 7, 8 or 9 times table fact from one you already know',
 beats:[
  {k:'slide',say:'You know 5 rows of 7. Slide to make 6 rows.',min:5,max:9,start:5,goal:6,pic:v=>built(v,7),off:v=>v<6?'Add one more row.':`That is ${v} rows. We want 6.`,after:'6 sevens are 5 sevens and 1 more seven: 42.',hint:'Just one more row.'},
  {k:'slide',say:'Now make 8 rows of 6.',min:5,max:9,start:5,goal:8,pic:v=>built(v,6),off:v=>v<8?`Only ${v} rows so far.`:'One row too many.',after:'8 sixes are 5 sixes and 3 more sixes: 30 + 18 = 48.',hint:'Count the rows up to 8.'},
  {k:'drag',say:'Drag in the two easy facts that make 7 × 8.',pic:[...tile('a',22,'5 × 8'),...tile('b',60,'5 × 7'),...tile('c',100,'2 × 6'),...tile('d',138,'2 × 8'),box('z',80,62,90,34,'pale','',{flat:true,line:true})],move:['a','b','c','d'],into:{z:['a','d']},wrong:'7 eights: you need 7 rows altogether, each with 8.',then:built(7,8),after:'5 eights and 2 eights make 7 eights.',hint:'Split the 7 into 5 and 2.'},
  {k:'type',say:'40 and 16. What is 7 × 8?',pic:built(7,8,5,false),answer:'56',wrong:{'48':'That is 6 eights. There is one more row.','42':'That is 6 sevens. Each row here has 8.','46':'40 and 16: add the ten in 16 too.'},then:built(7,8),after:'7 × 8 = 40 + 16 = 56.',hint:'40 + 10, then 6 more.'},
  {k:'choose',story:'Kumar knows 5 × 8 = 40. For 6 × 8 he says 46.',say:'What went wrong?',pic:built(5,8),options:[{t:'He added 6, but a row has 8',ok:true},{t:'He should take away 8',why:'6 eights is more than 5 eights, so it grows.'},{t:'5 × 8 is not 40',why:'Count 5 eights: 8, 16, 24, 32, 40.'}],then:built(6,8),after:'One more row has 8 dots: 40 + 8 = 48.',hint:'How many dots are in one more row?'},
  {k:'slide',say:'Slide to turn 6 rows of 7 round.',min:0,max:1,start:0,goal:1,pic:turn,after:'Now 7 rows of 6. Same dots, still 42.',hint:'Slide to the end.'},
  {k:'many',say:'Tap every fact these dots show.',pic:turn(0),cards:['7 × 6 = 42','42 ÷ 6 = 7','42 ÷ 7 = 6','6 + 7 = 42','7 × 7 = 42'],ok:[0,1,2],wrong:{3:'6 and 7 added make only 13.',4:'7 rows of 7 would need one more in each row.'},after:'One array gives two times facts and two division facts.',hint:'Think rows, columns and all the dots.'},
  {k:'choose',say:'9 rows of 6. 10 rows make 60. What next?',pic:less(10,6,'none',false,'10 × 6 = 60'),options:[{t:'Take away 6',ok:true},{t:'Take away 1',why:'That removes one dot. A whole row has to go.'},{t:'Take away 10',why:'That takes more than one row. How many dots are in a row?'}],then:less(10,6,'row',true,'9 × 6 = 54'),after:'One row of 6 goes: 60 − 6 = 54.',hint:'How many dots are in one row?'},
  {k:'type',say:'10 eights are 80. What are 9 eights?',pic:less(8,10,'none',false,'8 × 10 = 80'),answer:'72',wrong:{'80':'That is 10 eights. Take one 8 away.','70':'Take away one eight. How many dots is that?','71':'One column has 8 dots, not 9.','64':'That is 8 eights.'},then:less(8,10,'col',true,'8 × 9 = 72'),after:'80 − 8 = 72.',hint:'Take away one eight.'},
  {k:'choose',say:'Which is the quickest way to 6 × 9?',pic:[text('t',80,49,'6 × 9 = ?',18)],options:[{t:'5 × 9, then 9 more',ok:true},{t:'5 × 9, then 6 more',why:'The sixth group is a group of 9.'},{t:'6 × 5, then 6 more',why:'That gives only 6 sixes. You need 6 nines.'}],then:built(6,9),after:'45 + 9 = 54.',hint:'Start with 5 nines.'},
  {k:'type',story:'A kueh tray has 7 rows. Each row has 9 pieces.',say:'How many pieces?',pic:[box('tray',80,45,110,66,'brown','',{r:5}),box('lid',80,45,100,56,'pale','7 rows of 9',{size:11,flat:true})],answer:'63',wrong:{'16':'7 rows of 9 means 9, seven times.','56':'That is 7 eights.','70':'That is 7 tens. Take 7 away.'},then:built(7,9),after:'5 nines are 45, and 2 nines are 18: 63.',hint:'5 rows first, then 2 rows.'},
  {k:'type',say:'54 is 6 equal parts. 54 ÷ 6 = ?',pic:[...bar('b',8,42,144,22,Array.from({length:6},()=>({v:1,t:'?'}))),brace('w',8,152,57,'54')],answer:'9',wrong:{'8':'8 sixes are only 48.','48':'Divide: find how much is in one part.','10':'10 sixes are 60.'},then:[...bar('b',8,42,144,22,Array.from({length:6},()=>({v:1,t:'9'}))),brace('w',8,152,57,'54')],after:'9 sixes are 54, so 54 ÷ 6 = 9.',hint:'6 times what makes 54?'},
 ],
 film:{scenes:[
  {say:'Uncle sets out eight rows of eight chairs. How many chairs? Counting them all takes ages.',pic:centre(arr(8,8,8))},
  {say:'Start with something easy. Five rows of eight make forty.',pic:centre(arr(8,8,8)),then:built(5,8)},
  {say:'We need eight rows. How many more rows is that?',pic:built(5,8),ask:{options:['Three','Eight'],ok:0,no:{1:'We already have five rows. Count on to eight.'}}},
  {say:'Three more rows. Three eights are twenty-four.',pic:built(5,8),then:built(8,8,5,false)},
  {say:'Forty and twenty-four make sixty-four chairs.',pic:built(8,8,5,false),then:built(8,8)},
  {say:'For nine, there is another trick. Ten rows of nine make ninety.',pic:less(10,9,'none',false,'10 × 9'),then:less(10,9,'none',false,'10 × 9 = 90')},
  {say:'But we only want nine rows of nine. What do we take away?',pic:less(10,9,'none',false,'10 × 9 = 90'),ask:{options:['One row of nine','One chair'],ok:0,no:{1:'One chair still leaves ten rows. A whole row must go.'}}},
  {say:'Take away one row. Ninety take away nine is eighty-one.',pic:less(10,9,'row',false,'10 × 9 = 90'),then:less(10,9,'row',true,'9 × 9 = 81')},
  {say:'Remember: start from a fact you know, then add rows or take rows away.',pic:built(5,8),then:built(8,8)},
 ]},
};
export default lesson;
