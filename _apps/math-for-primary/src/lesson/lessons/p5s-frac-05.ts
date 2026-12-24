import {brace} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths,tray,whole} from './shared-fractionsb';

/**
 * A fraction, many times. The idea: 3 lots of 2 fifths is 6 fifths; you get more pieces, but the pieces
 * stay the same size. What children get wrong: 3 × 2/5 = 6/15, multiplying the bottom number too.
 */
const LOT:Paint[]=['orange','sky','lime','pink','purple','teal','yellow','grey'];
/** v lots of `top` pieces, poured into wholes of `den` pieces. Each lot has its own colour. */
const lots=(v:number,top:number,den:number,words:string,bars:number):Picture=>[...tray('t',30,den,v*top,{bars,h:26,fill:k=>LOT[Math.floor(k/top)%LOT.length]}),...maths('e',80,68,words,12)];
const two=(v:number,sum=false)=>lots(v,2,5,v===0?'0 lots of 2/5':sum?`${v} × 2/5 = ${2*v}/5 = 1_1/5`:`${v} ${v===1?'lot':'lots'} of 2/5`,2);
const three=(v:number,sum=false)=>lots(v,3,4,sum?'4 × 3/4 = 12/4 = 3':`${v} × 3/4`,4);
const compare:Picture=[...whole('a0',8,18,58,18,5,()=>'orange'),...whole('a1',70,18,58,18,5,i=>i<1?'orange':'white'),...whole('b',8,54,58,18,15,i=>i<6?'purple':'white'),...maths('x',143,18,'6/5',9),...maths('y',143,54,'6/15',9),...maths('e',80,80,'3 × 2/5 = 6/5',9)];
// The film: cups of soya bean milk, 3/8 litre each, in litre jugs.
const jug=(v:number,words:string):Picture=>[...tray('j',32,8,v*3,{bars:2,h:30,fill:k=>LOT[Math.floor(k/3)]}),brace('b',80-38,80-2,48,'1 litre'),...maths('e',80,74,words,11)];
const lesson:FlowLesson={
 can:'multiply a fraction by a whole number',
 beats:[
  {k:'slide',say:'One jug of syrup holds 2/5 litre. Slide to pour 3.',min:0,max:5,start:1,goal:3,pic:two,off:v=>v<3?'Not enough jugs poured yet.':'That is more than 3 jugs.',after:'3 lots of 2 fifths fill one whole bar and 1 fifth more.',hint:'Watch the number of lots under the bars.'},
  {k:'type',say:'3 lots of 2/5. How many fifths is that?',pic:two(3),answer:'6',wrong:{'5':'The whole bar has 5. There is also a piece in the next bar.','1':'That is just what went into the second bar.','15':'The fifths do not get cut up. Count the coloured pieces.'},then:two(3,true),after:'3 × 2/5 = 6/5. Only the number of pieces grows.',hint:'Count every coloured piece.'},
  {k:'choose',story:'Priya works out 3 × 2/5 and gets 6/15.',say:'What went wrong?',pic:maths('q',80,45,'3 × 2/5 = 6/15',19),options:[{t:'The pieces are still fifths',ok:true},{t:'She should add 3 and 2',why:'3 lots means 3 times, not 3 more.'},{t:'Nothing is wrong',why:'You poured 3 jugs. Were the pieces cut any smaller?'}],then:compare,after:'6/15 is much less than the 6/5 you poured. The bottom stays 5.',hint:'Did pouring more make each piece smaller?'},
  {k:'slide',say:'Now lots of 3/4. Stop at exactly 3 wholes.',min:1,max:5,start:1,goal:4,pic:three,off:v=>v<4?'Not 3 whole bars yet.':'That has gone past 3 whole bars.',then:three(4,true),after:'4 lots of 3/4 is 12 quarters: exactly 3 wholes.',hint:'3 wholes hold 12 quarters.'},
  {k:'type',say:'What is 5 × 2/3?',pic:maths('q',80,45,'5 × 2/3 = ?',20),answer:'10/3',wrong:{'10/15':'The thirds stay thirds. Only count more of them.','7/3':'5 lots means times 5, not plus 5.','2/15':'That makes the pieces smaller. Taking 5 lots makes more.','5/3':'Each lot has 2 thirds, not 1.'},then:lots(5,2,3,'5 × 2/3 = 10/3 = 3_1/3',4),after:'10 thirds make 3 wholes and 1 third.',hint:'5 lots of 2 thirds. Count the thirds.'},
  {k:'choose',say:'What is 7/8 × 4?',pic:maths('q',80,45,'7/8 × 4 = ?',20),options:[{t:'3 1/2',ok:true},{t:'28/32',why:'That is 7/8 again. Four lots must be more than one lot.'},{t:'4 7/8',why:'That is 4 wholes and 7 eighths. We want 4 lots of 7 eighths.'},{t:'11/8',why:'4 lots means times 4, not plus 4.'}],then:lots(4,7,8,'7/8 × 4 = 28/8 = 3_1/2',4),after:'28 eighths make 3 wholes and 4 eighths.',hint:'4 lots of 7 eighths is how many eighths?'},
  {k:'drag',say:'Sort: which answers are whole numbers?',pic:[...maths('l',42,10,'whole~number',9),...maths('h',118,10,'not~whole',9),...[{id:'w',x:42},{id:'n',x:118}].map(z=>({id:z.id,k:'box' as const,x:z.x,y:38,w:72,h:42,fill:'pale' as Paint,flat:true,line:true})),...['6 × 2/3','3 × 3/5','8 × 3/4','5 × 3/8'].map((t,i)=>({id:`p${i}`,k:'box' as const,x:23+38*i,y:76,w:33,h:18,fill:'yellow' as Paint,t,size:8.5}))],move:['p0','p1','p2','p3'],into:{w:['p0','p2'],n:['p1','p3']},wrong:'Count the pieces, then see if they make only full wholes.',after:'12/3 = 4 and 24/4 = 6. 9/5 and 15/8 leave pieces over.',hint:'Can the pieces be grouped into wholes with none left?'},
  {k:'many',say:'Tap every one that equals 4 × 2/3.',cards:['8/3','8/12','2 2/3','2/3 + 2/3 + 2/3 + 2/3','4 2/3'],ok:[0,2,3],wrong:{1:'The bottom number was multiplied too. That is less than 1.',4:'That is 4 wholes and 2 thirds, much more.'},after:'4 lots of 2 thirds is 8 thirds, or 2 2/3.',hint:'Count the thirds.'},
  {k:'type',story:'At a party, 6 friends each drink 3/4 litre of barley water.',say:'How many litres do they drink altogether?',pic:maths('q',80,45,'6 × 3/4 = ?',20),answer:'9/2',wrong:{'18/24':'The quarters stay quarters. 6 friends drink more than one does.','27/4':'That is 9 friends worth. Take 6 lots of 3 quarters.','6 3/4':'Each drinks less than 1 litre, not 6 litres plus some.','18':'18 is the number of quarters. How many litres is that?'},then:lots(6,3,4,'6 × 3/4 = 18/4 = 4_1/2',5),after:'18 quarters is 4 1/2 litres.',hint:'6 lots of 3 quarters.'},
 ],
 film:{scenes:[
  {say:'Each cup of soya bean milk holds three eighths of a litre.',pic:jug(1,'3/8')},
  {say:'Mei pours in a second cup. Then a third.',pic:jug(1,'1 × 3/8'),then:jug(3,'3 × 3/8')},
  {say:'How much milk is that altogether?',pic:jug(3,'3 × 3/8'),ask:{options:['Nine eighths','Nine twenty fourths','Three eighths'],ok:0,no:{1:'The eighths were not cut smaller. Count the coloured pieces.',2:'That is one cup. She poured three.'}}},
  {say:'Nine eighths. Three times as many pieces, each still an eighth.',pic:jug(3,'3 × 3/8'),then:jug(3,'3 × 3/8 = 9/8')},
  {say:'Eight eighths fill the litre jug. One eighth spills into the next.',pic:jug(3,'3 × 3/8 = 9/8'),then:jug(3,'9/8 = 1_1/8')},
  {say:'What if she pours eight cups?',pic:jug(3,'8 × 3/8 = ?'),ask:{options:['Exactly three litres','Eight and three eighths','Twenty four sixty fourths'],ok:0,no:{1:'Each cup is less than a litre. Count eight lots of three eighths.',2:'That is the same small amount as one cup. Eight cups hold more.'}}},
  {say:'Twenty four eighths, and every eight of them fill a jug. Three litres!',pic:[...tray('j',32,8,9,{bars:3,h:30,fill:k=>LOT[Math.floor(k/3)]}),...maths('e',80,74,'8 × 3/8 = 24/8',11)],then:[...tray('j',32,8,24,{bars:3,h:30,fill:k=>LOT[Math.floor(k/3)%8]}),...maths('e',80,74,'8 × 3/8 = 24/8 = 3',11)]},
  {say:'Remember: multiply the number of pieces. The size stays the same.',pic:maths('m',80,45,'8 × 3/8 = 24/8',17),then:maths('m',80,45,'8 × 3/8 = 24/8',17,{4:'orange'})},
 ]},
};
export default lesson;
