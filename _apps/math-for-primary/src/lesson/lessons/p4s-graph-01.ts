import {line,pic,table,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Read a table. The idea: go along the row and down the column; the number where they meet is the answer.
 * What children get wrong: their eyes slip to the row or column next door.
 */
const CLASS=['Class','Story','Science','History'],ROWS=[['4A','14','9','6'],['4B','11','15','8'],['4C','17','7','10']];
const W=[34,34,34,34],L=12,T=20,H=14;
const cell=(r:number,c:number)=>`t${r}_${c}`;
const cx=(c:number)=>L+c*34+17,cy=(r:number)=>T+r*H+H/2;
/** The table, with a row and a column lit. */
const grid=(row=0,col=0,found=false,rows=ROWS,head=CLASS,title='Books borrowed',hide:string[]=[]):Picture=>{const t=table('t',L,T,W,[head,...rows],H).map(s=>{const [r,c]=s.id.slice(1).split('_').map(Number);return {...s,size:r?9:8,fill:r===0?(c===col&&col?'yellow':'sky'):(r===row&&c===col&&found?'orange':r===row||(c===col&&col)?'yellow':'white'),...(hide.includes(s.id)?{t:'?'}:{})} as Shape;});return [...t,text('ttl',80,14,title,9)];};
const run=(row:number,col:number):Picture=>[line('h',L+17,cy(row)+6,cx(col)-9,cy(row)+6,'red',{w:1.6,arrow:true}),line('v',cx(col)+13,cy(0)+3,cx(col)+13,cy(row)-2,'red',{w:1.6,arrow:true})];
const SPORT=['Sport','Boys','Girls'],PEOPLE=[['Football','18','9'],['Swimming','12','16'],['Badminton','11','13']];
const clubs=(row=0,col=0,found=false,more:Picture=[]):Picture=>[...table('c',17,20,[58,34,34],[SPORT,...PEOPLE],15).map(s=>{const [r,c]=s.id.slice(1).split('_').map(Number);return {...s,size:9,fill:r===0?'sky':r===row&&c===col&&found?'orange':r===row||(c===col&&col>0)?'yellow':'white'} as Shape;}),text('ttl',80,13,'Who plays what',9),...more];
const lesson:FlowLesson={
 can:'find a number in a table by following its row and its column',
 beats:[
  {k:'slide',say:'Slide down the rows to find class 4C.',min:1,max:3,start:1,goal:3,pic:r=>grid(r),off:r=>`That is ${ROWS[r-1][0]}. Find the row that starts with 4C.`,after:'This whole row is about class 4C.',hint:'Read the first box of each row.'},
  {k:'slide',say:'Now slide across to the Science column.',min:1,max:3,start:1,goal:2,pic:c=>grid(3,c),off:c=>`That is the ${CLASS[c]} column.`,then:[...grid(3,2,true),...run(3,2)],after:'The row and the column meet at 7. 4C borrowed 7 science books.',hint:'Read the top box of each column.'},
  {k:'choose',story:'Nurul is asked how many science books 4C borrowed. She answers 15.',say:'What happened?',pic:grid(),options:[{t:'She read the 4B row',ok:true},{t:'She added two numbers',why:'15 is written in the table already. Which row is it in?'},{t:'She read the History column',why:'History has 6, 8 and 10. 15 is not there.'}],then:[...grid(3,2,true),...run(3,2)],after:'15 is in the 4B row. The 4C row gives 7.',hint:'Find 15 in the table. Whose row is it?'},
  {k:'tap',say:'Tap the number of history books 4A borrowed.',pic:grid(),hit:[cell(1,1),cell(1,3),cell(2,3),cell(3,3)],ok:[cell(1,3)],wrong:{[cell(1,1)]:'That is in the Story column. Go further across.',[cell(2,3)]:'That is History, but the row below 4A.',[cell(3,3)]:'That is History for 4C.'},then:[...grid(1,3,true),...run(1,3)],after:'4A row, History column: 6.',hint:'Start at 4A and go across.'},
  {k:'type',say:'How many story books did 4B borrow?',pic:grid(),answer:'11',wrong:{'14':'That is 4A. Look one row down.','17':'That is 4C. Look one row up.','15':'That is science. You want the Story column.'},then:[...grid(2,1,true),...run(2,1)],after:'4B row, Story column: 11.',hint:'Go along the 4B row.'},
  {k:'type',say:'How many books did 4C borrow altogether?',pic:grid(3),answer:'34',wrong:{'24':'There are 3 kinds of book. Add them all.','10':'That is history only.','31':'Add the numbers in the 4C row only: 17, 7 and 10.'},then:[...grid(3),text('sum',80,88.5,'17 + 7 + 10 = 34',9,'orange')],after:'17 + 7 + 10 = 34.',hint:'Add every number in the 4C row.'},
  {k:'type',say:'How many more story books did 4C borrow than 4A?',pic:grid(0,1),answer:'3',wrong:{'31':'How many more means take away.','6':'Compare 4C with 4A, not 4B.'},then:[...grid(0,1),text('sum',80,88.5,'17 − 14 = 3',9,'orange')],after:'4C borrowed 17 and 4A borrowed 14. That is 3 more.',hint:'Stay in the Story column.'},
  {k:'tap',say:'Now a new table. Tap the number of girls who swim.',pic:clubs(),hit:['c2_1','c2_2','c1_2','c3_2'],ok:['c2_2'],wrong:{c2_1:'That is the Boys column.',c1_2:'That is girls in football.',c3_2:'That is girls in badminton.'},then:clubs(2,2,true),after:'Swimming row, Girls column: 16.',hint:'Find Swimming first, then go across.'},
  {k:'type',say:'How many boys play these three sports altogether?',pic:clubs(0,1),answer:'41',wrong:{'38':'That is the girls. Look at the Boys column.','30':'Add all three sports.'},then:clubs(0,1,false,[text('sum',80,88.5,'18 + 12 + 11 = 41',9,'orange')]),after:'18 + 12 + 11 = 41.',hint:'Add down the Boys column.'},
  {k:'choose',say:'Which sport has more girls than boys, by the most?',pic:clubs(),options:[{t:'Swimming',ok:true},{t:'Badminton',why:'13 girls and 11 boys is only 2 more.'},{t:'Football',why:'Football has more boys than girls.'}],then:clubs(2,0,false,[text('sum',80,88.5,'16 − 12 = 4',9,'orange')]),after:'Swimming has 4 more girls than boys.',hint:'Compare the two numbers in each row.'},
  {k:'many',say:'Tap every true sentence.',pic:grid(),cards:['4B borrowed the most science','4A borrowed 9 story books','4C borrowed 10 history books','4A borrowed 29 books'],ok:[0,2,3],wrong:{1:'9 is in the Science column. 4A borrowed 14 story books.'},after:'14 + 9 + 6 = 29 for 4A.',hint:'Check each one by its row and column.'},
 ],
 film:{scenes:[
  {say:'The school library keeps a list. It is a long mess of numbers!',pic:[pic('b','book',20,46,28),...['14','9','6','11','15','8','17','7','10'].map((v,i)=>text(`n${i}`,62+[0,30,62,12,44,74,4,36,68][i],[20,30,18,52,48,56,76,70,78][i],v,11))]},
  {say:'A table puts each number in its own place.',pic:[pic('b','book',20,46,28),...['14','9','6','11','15','8','17','7','10'].map((v,i)=>text(`n${i}`,62+[0,30,62,12,44,74,4,36,68][i],[20,30,18,52,48,56,76,70,78][i],v,11))],then:grid()},
  {say:'Each row tells us about one class. Here is class 4B.',pic:grid(),then:grid(2)},
  {say:'Each column tells us about one kind of book. Here is Science.',pic:grid(2),then:grid(0,2)},
  {say:'How many science books did class 4B borrow?',pic:grid(),ask:{options:['15','9','11'],ok:0,no:{1:'9 is in the row above. Which row is 4B?',2:'11 is in the Story column.'}}},
  {say:'Go along the row, go down the column. They meet at 15.',pic:grid(2,2),then:[...grid(2,2,true),...run(2,2)]},
  {say:'Now history books for class 4C. Which number?',pic:grid(),ask:{options:['10','8','17'],ok:0,no:{1:'That is one row up, in class 4B.',2:'17 is a story number.'}}},
  {say:'Row 4C and column History meet at 10.',pic:grid(3,3),then:[...grid(3,3,true),...run(3,3)]},
  {say:'Remember: follow the row across and the column down to where they meet.',pic:grid(),then:[...grid(1,1,true),...run(1,1)]},
 ]},
};
export default lesson;
