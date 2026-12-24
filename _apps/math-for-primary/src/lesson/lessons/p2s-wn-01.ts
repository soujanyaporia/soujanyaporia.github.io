import {blocks,cuboid,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {board,names,of,opened} from './shared-numbers';

/**
 * Count to 1000. The idea: whenever ten of one block gather, they join into one of the next block.
 * What children miss: counting pieces instead of what each piece is worth (3 hundreds and 8 ones is not 38 or 11).
 */
const ones=(v:number):Picture=>v<10?board({o:names('t0_',v)},String(v)):board({t:['t0'],o:names('o',v-10)},String(v));
const tens=(v:number):Picture=>v<10?board({t:opened('h0').slice(0,v)},String(v*10)):board({h:['h0']},'100');
const thousand:Picture=[...board({},'1000'),...cuboid('big',55,68,36,36,18,'purple'),text('bt',73,54,'1000',11,'white')];
/** One of each block in a row, each ten times the one before. */
const ladder=(all:boolean):Picture=>[...blocks('a',9,56,0,0,1,3),line('r1',16,54,26,54,'ink',{arrow:true,w:1}),...blocks('b',31,56,0,1,0,3),line('r2',40,54,52,54,'ink',{arrow:true,w:1}),...blocks('c',57,56,1,0,0,3),line('r3',92,54,104,54,'ink',{arrow:true,w:1}),
 ...cuboid('big',110,56,32,32,16,'purple'),text('n1',10.5,70,'1',9),text('n2',33,70,'10',9),text('n3',72,70,'100',9),text('n4',127,70,'1000',9),...(all?[text('k',80,12,'10 of one make 1 of the next',9)]:[])];
const lesson:FlowLesson={
 can:'count blocks up to 1000 and write the number',
 beats:[
  {k:'slide',say:'Slide to get 10 cubes. Watch them!',min:1,max:12,start:4,goal:10,pic:ones,off:v=>`That is ${v}. We want 10.`,after:'10 ones join up and make 1 ten.',hint:'Stop when the number says 10.'},
  {k:'slide',say:'Now slide to get 10 tens.',min:1,max:10,start:3,goal:10,pic:tens,off:v=>`That is ${v} tens. We want 10.`,after:'10 tens join up and make 1 hundred.',hint:'Slide all the way.'},
  {k:'slide',say:'This is 199. Add just one more.',min:197,max:203,start:199,goal:200,pic:v=>board(of(v),String(v)),off:v=>v<200?`That is ${v}. Go up.`:`That is ${v}. Just one more than 199.`,after:'10 ones made a ten. Then 10 tens made a hundred. Now 200.',hint:'One more than 199.'},
  {k:'choose',story:'Ravi sees 3 hundred squares and 8 small cubes. He writes 38.',say:'What number should he write?',pic:board(of(308)),options:[{t:'308',ok:true},{t:'38',why:'38 has only 3 tens. Ravi has 3 big hundreds.'},{t:'11',why:'He counted pieces. But one big square is worth 100.'}],then:board(of(308),'308'),after:'3 hundreds, 0 tens, 8 ones. The 0 holds the tens place.',hint:'How many tens can you see?'},
  {k:'type',say:'What number is this?',pic:board(of(126)),answer:'126',wrong:{'9':'You counted pieces. A big square is 100.','1026':'100 and 26 is written with 3 digits.','162':'Look again. How many long sticks?'},then:board(of(126),'126'),after:'1 hundred, 2 tens, 6 ones. That is 126.',hint:'Count hundreds, then tens, then ones.'},
  {k:'type',say:'9 tens and 10 ones. How many altogether?',pic:board({t:names('t',9),o:names('o',10)}),answer:'100',wrong:{'19':'Each long stick is 10, not 1.','910':'The 10 ones make 1 more ten.','90':'Do not forget the 10 ones.'},then:board({h:['h0']},'100'),after:'The ones make a tenth ten. Then the tens make a hundred.',hint:'What do the 10 ones turn into?'},
  {k:'choose',say:'Here are 10 hundreds. What do they make?',pic:board({h:names('h',10)}),options:[{t:'1000',ok:true},{t:'100',why:'One big square is already 100. You have ten of them.'},{t:'10',why:'There are 10 squares, but each one is 100.'}],then:thousand,after:'10 hundreds make 1 thousand.',hint:'Count in hundreds: 100, 200, 300…'},
  {k:'type',say:'Write this number.',pic:board(of(603)),answer:'603',wrong:{'63':'The 6 squares are hundreds. No sticks needs a 0.','630':'Are those last pieces tens or ones?','9':'A big square is 100, not 1.'},then:board(of(603),'603'),after:'6 hundreds, no tens, 3 ones: 603.',hint:'No tens means a 0 in the middle.'},
  {k:'many',say:'Tap every one that makes 100.',cards:['10 tens','100 ones','10 ones','9 tens and 10 ones','1 ten'],ok:[0,1,3],wrong:{2:'10 ones make only 1 ten.',4:'1 ten is just 10 cubes.'},after:'10 tens, 100 ones: both are one hundred.',hint:'10 ones make a ten. 10 tens make a hundred.'},
  {k:'type',story:'Siti has 4 boxes of 100 stickers and 7 strips of 10.',say:'How many stickers does she have?',pic:board({h:names('h',4),t:names('t',7)}),answer:'470',wrong:{'47':'Each box holds 100, not 10.','407':'The 7 strips are tens.','11':'You counted boxes and strips. Count stickers.'},then:board({h:names('h',4),t:names('t',7)},'470'),after:'400 and 70 make 470.',hint:'4 hundreds and 7 tens.'},
 ],
 film:{scenes:[
  {say:'Mei is counting cubes. She has nine. Here comes one more.',pic:board({o:names('t0_',9)},'9'),then:board({o:names('t0_',10)},'10')},
  {say:'Ten ones snap together. They make one ten.',pic:board({o:names('t0_',10)},'10'),then:board({t:['t0']},'10')},
  {say:'More tens arrive. Twenty, thirty, all the way to ninety.',pic:board({t:['h0_0','h0_1']},'20'),then:board({t:opened('h0').slice(0,9)},'90')},
  {say:'What happens when the tenth ten arrives?',pic:board({t:opened('h0').slice(0,9)},'90'),ask:{options:['They make one hundred','They make one thousand','Nothing happens'],ok:0,no:{1:'A thousand is much bigger. Ten tens, count them in tens.',2:'Remember what ten ones did.'}}},
  {say:'Ten tens join into one hundred.',pic:board({t:opened('h0')},'100'),then:board({h:['h0']},'100')},
  {say:'Keep going. Ten hundreds make one thousand.',pic:board({h:names('h',10)},'1000'),then:thousand},
  {say:'Now a puzzle. Three hundreds and eight ones. Which number is it?',pic:board(of(308)),ask:{options:['Thirty-eight','Three hundred and eight'],ok:1,no:{0:'Thirty-eight has tens. Those big squares are hundreds.'}}},
  {say:'Three hundreds, no tens, eight ones. The zero keeps the empty place.',pic:board(of(308)),then:board(of(308),'308')},
  {say:'Remember: ten of one kind make one of the next.',pic:ladder(false),then:ladder(true)},
 ]},
};
export default lesson;
