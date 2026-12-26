import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {work} from './shared-bignumbers';

/**
 * Add and subtract to 1000. The idea: keep each place together; ten of one place swap for one of the next, both ways.
 * What children get wrong: taking the small digit from the big one (402 − 135 = 333), and losing the new ten.
 */
/** Hundreds squares, ten rods and one cubes, each in its own column, with the counts under them. */
const bl=(h:number,t:number,o:number,note=''):Picture=>{const out:Picture=[...[[36,62],[98,46],[137,32]].map(([x,w],i)=>box(`col${i}`,x,39,w,68,'pale','',{flat:true}))];
 for(let i=0;i<h;i++){const x=9+19*(i%3),y=10+19*Math.floor(i/3);out.push(box(`h${i}`,x+8,y+8,16,16,'green',undefined,{flat:true,r:1}));for(let k=1;k<4;k++)out.push(line(`h${i}v${k}`,x+4*k,y,x+4*k,y+16,'white',{w:.4}),line(`h${i}w${k}`,x,y+4*k,x+16,y+4*k,'white',{w:.4}));}
 for(let i=0;i<t;i++)out.push(box(`t${i}`,78+6*(i%7),18+26*Math.floor(i/7),3.6,22,'blue',undefined,{flat:true,r:.8}));
 for(let i=0;i<o;i++)out.push(box(`o${i}`,126+5.6*(i%5),12+6*Math.floor(i/5),4.2,4.2,'yellow',undefined,{flat:true,r:.8}));
 out.push(text('ch',36,70,`${h} ${h===1?'hundred':'hundreds'}`,8,'green'),text('ct',98,70,`${t} tens`,8,'blue'),text('co',137,70,`${o} ones`,8,'orange'));if(note)out.push(text('note',80,85,note,10,'ink'));return out;};
const lesson:FlowLesson={
 can:'add and subtract numbers up to 1,000 by regrouping',
 beats:[
  {k:'slide',say:'268 + 154: slide to make a ten from ones.',min:0,max:1,start:0,goal:1,pic:v=>bl(3,11+v,12-10*v,v?'10 ones became 1 ten':'268 + 154'),off:()=>'Swap 10 ones for 1 ten.',after:'10 ones click into a ten: now 12 tens and 2 ones.',hint:'Slide to swap 10 ones.'},
  {k:'slide',say:'Now 12 tens. Slide to make a hundred.',min:0,max:1,start:0,goal:1,pic:v=>bl(3+v,12-10*v,2,v?'10 tens became 1 hundred':'12 tens'),off:()=>'Swap 10 tens for 1 hundred.',after:'4 hundreds, 2 tens, 2 ones: 268 + 154 = 422.',hint:'10 tens make 100.'},
  {k:'choose',story:'Devi works out 402 − 135 and writes 333.',say:'What went wrong?',pic:bl(4,0,2,'402 − 135'),options:[{t:'She took the smaller digit from the bigger one',ok:true},{t:'She should have added',why:'The sign is take away.'},{t:'She took away too much',why:'333 is bigger than the answer should be. Check the ones: 2 take away 5.'}],then:work(['ones: 2 take away 5?','not enough ones'],12),after:'You cannot take 5 ones from 2 without swapping a bigger piece.',hint:'Look at the ones: 2 and 5.'},
  {k:'slide',say:'402 has no tens. Slide to open a hundred.',min:0,max:1,start:0,goal:1,pic:v=>bl(4-v,10*v,2,v?'1 hundred = 10 tens':'402 − 135'),off:()=>'Swap a hundred into tens.',after:'Now there are 10 tens to share with the ones.',hint:'Break one green square.'},
  {k:'type',say:'Open a ten too. Then 402 − 135 = ?',pic:bl(3,9,12,'402, after two swaps'),answer:'267',wrong:{'333':'Take away from the swapped pieces, not the old digits.','277':'Only 9 tens left after opening one.','367':'A hundred was opened: only 3 hundreds now.'},then:bl(2,6,7,'402 − 135 = 267'),after:'12 − 5 = 7, 9 − 3 = 6, 3 − 1 = 2.',hint:'Take 1 hundred, 3 tens, 5 ones.'},
  {k:'choose',say:'Before you write an answer, how can you check?',pic:work(['402 − 135 = 267'],13),options:[{t:'Add 267 and 135',ok:true},{t:'Subtract 267 from 135',why:'You cannot take 267 from 135.'},{t:'Add 402 and 135',why:'That makes a bigger number than you started with.'}],then:work(['267 + 135 = 402'],13),after:'Adding undoes taking away.',hint:'Put the pieces back.'},
  {k:'type',say:'Work out 157 − 117.',pic:bl(1,5,7,'157 − 117'),answer:'40',wrong:{'274':'This is take away.','140':'The hundred is taken away too.'},then:bl(0,4,0,'157 − 117 = 40'),after:'Nothing is left in the hundreds or ones.',hint:'Take 1 hundred, 1 ten, 7 ones.'},
  {k:'type',say:'Work out 44 + 116.',pic:bl(1,5,10,'44 + 116'),answer:'160',wrong:{'150':'Do not lose the new ten.','1510':'10 ones make 1 ten.'},then:bl(1,6,0,'44 + 116 = 160'),after:'10 ones become a ten: 160.',hint:'Add the ones first.'},
  {k:'type',say:'Work out 356 + 278.',pic:work(['356 + 278'],16),answer:'634',wrong:{'524':'Both new tens and hundreds must be added.','624':'6 + 8 = 14. Carry the ten.'},then:work(['8 + 6 = 14','50 + 70 + 10 = 130','300 + 200 + 100 = 600','600 + 30 + 4 = 634'],9),after:'634.',hint:'Ones, then tens, then hundreds.'},
  {k:'many',say:'Tap every one that needs a swap.',cards:['236 + 142','457 + 125','685 − 342','503 − 127','320 + 480'],ok:[1,3,4],wrong:{0:'No place reaches 10.',2:'Every digit on top is big enough.'},after:'Ten or more, or too few to take away: swap.',hint:'Look at each place.'},
  {k:'type',story:'A library had 600 books on the shelf. 248 were borrowed.',say:'How many are left?',pic:work(['600 − 248'],16),answer:'352',wrong:{'448':'Open a hundred and a ten first.','848':'They were borrowed: take away.','362':'After opening a ten, only 9 tens remain.'},then:work(['600 = 500 + 90 + 10','600 − 248 = 352'],11),after:'352 books.',hint:'600 has no tens or ones yet.'},
 ],
 film:{scenes:[
  {say:'Kumar has four hundred and twenty five beads, and gets one hundred and forty eight more.',pic:bl(4,2,5,'425'),then:bl(5,6,13,'425 + 148')},
  {say:'Thirteen ones! That is more than ten.',pic:bl(5,6,13,'425 + 148')},
  {say:'What happens to ten of those ones?',pic:bl(5,6,13,'425 + 148'),ask:{options:['They become one ten','They disappear'],ok:0,no:{1:'No bead can vanish. Where could ten ones go?'}}},
  {say:'They become one ten. Now seven tens and three ones.',pic:bl(5,6,13,'425 + 148'),then:bl(5,7,3,'= 573')},
  {say:'Now take away: three hundred minus one hundred and six.',pic:bl(3,0,0,'300 − 106')},
  {say:'There are no ones to take. What can we do?',pic:bl(3,0,0,'300 − 106'),ask:{options:['Open a hundred','Write six'],ok:0,no:{1:'You cannot take six ones from nothing. Break something bigger.'}}},
  {say:'Open a hundred into ten tens, and open a ten into ten ones.',pic:bl(3,0,0,'300 − 106'),then:bl(2,9,10,'300 − 106')},
  {say:'Now take away one hundred, no tens and six ones. One hundred and ninety four.',pic:bl(2,9,10,'300 − 106'),then:bl(1,9,4,'= 194')},
  {say:'Remember: ten of one place make one of the next, both ways.',pic:bl(1,9,4,'= 194'),then:work(['194 + 106 = 300'],13)},
 ]},
};
export default lesson;
