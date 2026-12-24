import {box,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths,tray,whole} from './shared-fractionsb';

/**
 * Add and subtract mixed numbers. The idea: wholes with wholes and parts with parts, and when the parts
 * are not enough (or too many) one whole swaps for parts, or parts swap back for a whole.
 * What children get wrong: 3 1/4 − 1 3/4 = 2 2/4, taking the smaller part from the bigger whichever way round.
 */
/** 1 3/5 + 1 4/5 as four bars; v orange fifths slide over into the sky bar. Only 2 fit. */
const pour=(v:number,sum=false):Picture=>{const X=[5,43,81,119],W=34;const out:Picture=[...whole('a0',X[0],32,W,22,5,()=>'sky'),...whole('b0',X[1],32,W,22,5,()=>'orange'),...whole('a1',X[2],32,W,22,5,i=>i<3?'sky':'white'),...whole('b1',X[3],32,W,22,5,()=>'white')];
 for(let i=0;i<4;i++){const moved=i<v,x=moved?(i<2?X[2]+6.8*(3+i)+3.4:X[2]+6.8*(i-2)+10.2):X[3]+6.8*(3-i)+3.4,y=moved&&i>=2?11:32;out.push(box(`m${i}`,x,y,6.8,moved&&i>=2?16:22,'orange',undefined,{flat:true,line:true,r:.6}));}
 return [...out,...maths('e',80,70,sum?'1_3/5 + 1_4/5 = 3_2/5':'1_3/5 + 1_4/5',11)];};
/** 3 1/4: two uncut wholes, one whole cut into v pieces, and a loose quarter. */
const swap=(v:number):Picture=>[...whole('w0',5,35,34,24,1,()=>'orange'),...whole('w1',43,35,34,24,1,()=>'orange'),...whole('w2',81,35,34,24,v,()=>'orange'),...whole('w3',119,35,34,24,4,i=>i<1?'orange':'white'),...maths('e',80,70,v===4?'3_1/4 = 2 + 5/4':'3_1/4',12)];
/** 3 1/4 all in quarters, v of them crossed out. */
const take=(v:number):Picture=>[...tray('t',35,4,13,{gone:v,h:24}),...maths('e',80,70,'3_1/4 − 1_3/4',12)];
const five=(gone:number):Picture=>tray('f',35,5,21,{gone,h:24});
/** A half and a third, with cut lines that divide both bars into v parts. */
const cuts=(v:number):Picture=>[...whole('h',14,22,132,18,1,()=>'white'),box('hp',47,22,66,18,'sky',undefined,{flat:true}),...whole('t',14,56,132,18,1,()=>'white'),box('tp',36,56,44,18,'orange',undefined,{flat:true}),
 ...Array.from({length:v-1},(_,i)=>line(`c${i}`,14+132/v*(i+1),10,14+132/v*(i+1),68,'ink',{w:.9,dash:true})),...maths('a',152,22,'1/2',7),...maths('b',152,56,'1/3',7),text('n',80,82,`${v} equal parts`,9)];
const sixths=(sum:boolean):Picture=>[...cuts(6).filter(s=>s.id[0]!=='n'),...maths('e',80,81,sum?'3/6 + 2/6 = 5/6':'1/2 + 1/3',8)];
// The film: kueh trays cut in thirds.
const kueh=(gone:number,split:number,words:string,full=10):Picture=>[...tray('k',34,3,full,{gone,split,h:28,bars:4}),...maths('e',80,72,words,12)];
const join=(moved:boolean):Picture=>{const q=(id:string,x:number,fill:Paint,on:number)=>whole(id,x,34,34,24,4,i=>i<on?fill:'white');return [...q('a0',5,'sky',4),...q('a1',43,'sky',moved?4:3),...q('b0',81,'orange',4),...q('b1',119,'orange',moved?1:2),...(moved?[box('j',43+8.5*3+4.25,34,8.5,24,'orange',undefined,{flat:true,line:true})]:[])];};
const lesson:FlowLesson={
 can:'add and subtract mixed numbers, swapping a whole for parts when you need to',
 beats:[
  {k:'slide',say:'Slide orange fifths across to fill the blue bar.',min:0,max:4,start:0,goal:2,pic:v=>pour(v),off:v=>v<2?'The blue bar still has a gap.':'Too many. The pieces above have no room in that bar.',then:pour(2,true),after:'The parts make a new whole: 3 wholes and 2 fifths.',hint:'How many empty fifths are in the blue bar?'},
  {k:'slide',say:'Take away 1 3/4? First cut a whole into matching pieces.',min:1,max:6,start:1,goal:4,pic:swap,off:v=>v===1?'Still one big whole. Cut it up.':'These pieces are not the same size as the loose quarter.',after:'Now 3 1/4 is 2 wholes and 5 quarters. Same amount.',hint:'The loose piece is a quarter.'},
  {k:'slide',say:'Now cross out 1 3/4. Slide, one quarter at a time.',min:0,max:13,start:0,goal:7,pic:take,off:v=>v<7?`${v} quarters crossed out. 1 3/4 is more than that.`:`${v} quarters crossed out. That is too many.`,then:[...tray('t',35,4,13,{gone:7,h:24}),...maths('e',80,70,'3_1/4 − 1_3/4 = 1_1/2',11)],after:'6 quarters are left. That is 1 whole and 2 quarters, or 1 1/2.',hint:'1 whole is 4 quarters, then 3 more.'},
  {k:'choose',story:'Ravi says 3 1/4 − 1 3/4 = 2 2/4.',say:'What went wrong?',pic:maths('q',80,45,'3_1/4 − 1_3/4 = 2_2/4',15),options:[{t:'He took 1/4 from 3/4, backwards',ok:true},{t:'He should have added',why:'The sign says take away. Look at the order of the fractions.'},{t:'Nothing went wrong',why:'You found 1 1/2 by crossing out. Is 2 2/4 the same?'}],then:[...tray('t',35,4,13,{gone:7,h:24}),...maths('e',80,70,'the answer is 1_1/2',10)],after:'The order matters. Swap a whole for 4 quarters instead.',hint:'Which quarter was taken from which?'},
  {k:'type',say:'4 1/5 − 2 3/5 is 1 and how many fifths?',pic:five(0),answer:'3',wrong:{'2':'That is 3 take 1, backwards. Break a whole into 5 fifths first.','8':'That is all the fifths left. 5 of them make the 1 whole.','6':'You have 6 fifths before taking any away.'},then:five(13),after:'Cross out 13 fifths from 21. Left: 8 fifths, which is 1 3/5.',hint:'1 whole swapped gives 6 fifths. Take 3.'},
  {k:'slide',say:'Halves and thirds do not match. Slide to cut both fairly.',min:2,max:8,start:2,goal:6,pic:cuts,off:()=>'Both coloured ends must sit on a cut line.',then:sixths(false),after:'Sixths fit both: 1/2 is 3/6 and 1/3 is 2/6.',hint:'Find a number that both 2 and 3 go into.'},
  {k:'type',say:'2 1/2 + 1 1/3 is 3 and how many sixths?',pic:sixths(false),answer:'5',wrong:{'2':'Adding tops and bottoms does not work. Change both into sixths.','1':'Both fractions need changing to sixths, then add.','3':'That is only the half. Add the third too.'},then:sixths(true),after:'3 wholes and 5 sixths: 3 5/6.',hint:'1/2 is 3 sixths. 1/3 is 2 sixths.'},
  {k:'choose',say:'What is 2 3/4 + 1 1/2?',pic:maths('q',80,45,'2_3/4 + 1_1/2 = ?',18),options:[{t:'4 1/4',ok:true},{t:'3 4/6',why:'The bottom numbers were added. Change the half into quarters.'},{t:'3 1/4',why:'3/4 and 2/4 make a new whole. Did you count it?'},{t:'3 5/8',why:'Change the half into quarters, then add the parts.'}],then:maths('q',80,45,'3 + 5/4 = 4_1/4',18),after:'5 quarters hold 1 whole and 1 quarter.',hint:'1/2 = 2/4.'},
  {k:'many',say:'Tap every one that equals 2 3/4.',cards:['1 7/4','11/4','2 6/8','3 1/4','6/4','1 1/2 + 1 1/4'],ok:[0,1,2,5],wrong:{3:'3 1/4 is half a whole more.',4:'6 quarters is only 1 and a half.'},after:'The same amount can be written in many ways.',hint:'Count how many quarters each one holds.'},
  {k:'type',story:'At East Coast Park, Jun skates 2 1/2 km, then walks 1 3/4 km.',say:'How many quarters of a kilometre altogether?',pic:[line('p',10,52,150,52,'grey',{w:5}),box('a',52,30,70,16,'sky','2 1/2 km',{size:9}),box('b',120,30,46,16,'orange','1 3/4 km',{size:9}),text('q',80,76,'? km altogether',10)],answer:'17',wrong:{'13':'2/4 and 3/4 make more than one whole. Did you keep all 5 quarters?','5':'Those are only the loose quarters. The wholes have quarters too.','4':'That is the whole kilometres. Count everything in quarters.'},after:'17 quarters is 4 1/4 km.',hint:'1/2 km is 2/4 km.'},
 ],
 film:{scenes:[
  {say:'There are three and one third trays of kueh.',pic:kueh(0,3,'3_1/3')},
  {say:'The party needs one and two thirds. But only one third is loose.',pic:kueh(0,3,'3_1/3 − 1_2/3')},
  {say:'What can we do?',pic:kueh(0,3,'3_1/3 − 1_2/3'),ask:{options:['Cut a whole tray into thirds','Take one third from two thirds','Give up'],ok:0,no:{1:'That is backwards. We are taking two thirds away, and we have only one loose.',2:'There is plenty of kueh. It just needs cutting.'}}},
  {say:'Cut one whole tray into thirds. It is the same amount of kueh.',pic:kueh(0,3,'3_1/3 − 1_2/3'),then:kueh(0,2,'2_4/3 − 1_2/3')},
  {say:'Now take one tray and two thirds away. One and two thirds are left.',pic:kueh(0,0,'2_4/3 − 1_2/3'),then:kueh(5,0,'3_1/3 − 1_2/3 = 1_2/3')},
  {say:'Now adding. One and three quarters, and one and two quarters.',pic:[...join(false),...maths('e',80,72,'1_3/4 + 1_2/4',12)]},
  {say:'Two wholes and five quarters. Is that the best way to say it?',pic:[...join(false),...maths('e',80,72,'2 + 5/4',12)],ask:{options:['No, five quarters hide a whole','Yes, leave it'],ok:0,no:{1:'A whole is only four quarters. There is one hiding in there.'}}},
  {say:'Move a quarter across. A new whole! Three and one quarter.',pic:[...join(false),...maths('e',80,72,'2 + 5/4',12)],then:[...join(true),...maths('e',80,72,'3_1/4',12)]},
  {say:'Remember: wholes with wholes, parts with parts, and swap when you need to.',pic:[...join(true),...maths('e',80,72,'1_3/4 + 1_2/4 = 3_1/4',11)]},
 ]},
};
export default lesson;
