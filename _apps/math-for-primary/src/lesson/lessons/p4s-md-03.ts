import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {colX,heads,work,FOUR} from './shared-bignumbers';

/**
 * Divide four digits. The idea: share the biggest place first; what will not share is swapped for ten of the next.
 * What children get wrong: a place that gets nothing is skipped, so 4,216 ÷ 4 becomes 154 instead of 1,054.
 */
/** `n` cards dealt into 4 boxes, `each` to a box; the rest wait on top. */
const deal=(total:number,each:number,t:string,fill:'green'|'blue'='green'):Picture=>Array.from({length:total},(_,i)=>{const gone=i<each*4,k=i%4,j=Math.floor(i/4),spare=i-each*4;return box(`c${i}`,gone?23+38*k:80-Math.min(6,total-each*4)*8+8+16*(spare%6),gone?61-13*j:14+13*Math.floor(spare/6),gone?26:13,11,fill,t,{size:6,flat:true,r:1.5});}).concat([0,1,2,3].map(k=>box(`bx${k}`,23+38*k,70,32,5,'brown',undefined,{flat:true})));
/** The number being shared, with the answer building underneath. A `null` digit is not shared yet. */
const board=(n:number,d:number,digits:(string|null)[],hot:number[]=[],note=''):Picture=>{const s=String(n).padStart(4,' ').split('');return [...heads(FOUR,12),text('d',12,37,`÷ ${d}`,10,'blue'),...s.map((c,i)=>box(`n${i}`,colX(i,4),34,26,18,hot.includes(3-i)?'yellow':'white',c.trim(),{size:12,flat:true,line:true})),...digits.map((c,i)=>box(`q${i}`,colX(i,4),56,26,18,c===null?'pale':'lime',c??'',{size:12,flat:true,line:true})),...(note?[text('note',80,80,note,9,'orange')]:[])];};
const lesson:FlowLesson={
 can:'divide a four-digit number by one digit, zeros and all',
 beats:[
  {k:'slide',say:'Share 12 hundred cards equally into 4 boxes.',min:0,max:3,start:0,goal:3,pic:v=>deal(12,v,'100'),off:v=>v?`${12-4*v} cards are still waiting.`:'Slide to give each box a card.',after:'Each box gets 3 hundreds: 1,200 ÷ 4 = 300.',hint:'Keep dealing until no cards are left.'},
  {k:'slide',say:'Now share 8 ten cards into the 4 boxes.',min:0,max:2,start:0,goal:2,pic:v=>deal(8,v,'10','blue'),off:v=>`${8-4*v} cards are still waiting.`,after:'Each box gets 2 tens: 80 ÷ 4 = 20.',hint:'Deal one to each box at a time.'},
  {k:'choose',say:'Share 1,000 among 4. 1 thousand card: what now?',pic:[box('t',80,45,60,34,'green','1,000',{size:16})],options:[{t:'Swap it for 10 hundreds',ok:true},{t:'Tear the card in four',why:'We keep whole cards. What smaller cards make 1,000?'},{t:'Leave it out',why:'Then 1,000 would not be shared at all.'}],then:deal(10,2,'100'),after:'1 thousand = 10 hundreds. Each box gets 2, and 2 wait to be swapped.',hint:'What makes 1,000?'},
  {k:'choose',story:'Jun works out 4,216 ÷ 4 and writes 154.',say:'What did he miss?',pic:work(['4,216 ÷ 4 = 154']),options:[{t:'The 0 in the hundreds place',ok:true},{t:'He should have timesed by 4',why:'It is sharing, so we divide.'},{t:'The last digit is wrong',why:'Check: 16 ÷ 4 = 4. The last digit is fine.'}],then:board(4216,4,['1','0',null,null],[2],'2 hundreds cannot fill 4 boxes'),after:'2 hundreds cannot make one each, so write 0 and swap them for 20 tens.',hint:'Round: 4,000 ÷ 4 is 1,000. Is 154 near that?'},
  {k:'type',say:'So what is 4,216 ÷ 4?',pic:board(4216,4,['1','0',null,null],[2]),answer:'1054',wrong:{'154':'Keep the 0. The answer is about 1,000.','1540':'The 0 goes in the hundreds, not at the end.','1045':'Check the tens: 21 tens ÷ 4 is 5, with 1 over.'},then:board(4216,4,['1','0','5','4']),after:'1,054. Check: 1,054 × 4 = 4,216.',hint:'21 tens shared by 4, then 16 ones.'},
  {k:'type',say:'Try 618 ÷ 6.',pic:board(618,6,[null,null,null,null]),answer:'103',wrong:{'13':'The tens place gets none, so write 0.','130':'The 0 belongs in the tens place.'},then:board(618,6,['','1','0','3'],[1],'1 ten cannot fill 6 boxes'),after:'6 hundreds give 1 each. 1 ten gives 0 each. 18 ones give 3 each.',hint:'What does each box get from 1 ten?'},
  {k:'tap',say:'2,422 ÷ 7. Tap the first place that can be shared.',pic:board(2422,7,[null,null,null,null]),hit:['n0','n1','n2','n3'],ok:['n1'],wrong:{n0:'2 thousands cannot go round 7 boxes. Swap them.',n2:'Do not skip the hundreds. Start from the biggest place.',n3:'Start from the biggest place, not the smallest.'},then:board(2422,7,['','3',null,null],[2],'24 hundreds ÷ 7 = 3, with 3 over'),after:'Swap 2 thousands for 20 hundreds, giving 24 hundreds.',hint:'Can 2 thousands be shared by 7?'},
  {k:'type',say:'Finish it: 2,422 ÷ 7.',pic:board(2422,7,['','3',null,null]),answer:'346',wrong:{'3460':'Count the places: the answer starts in the hundreds.','34':'There is still the ones to share.','336':'After 3 hundreds there are 3 over: 32 tens.'},then:board(2422,7,['','3','4','6']),after:'32 tens give 4 each, then 42 ones give 6 each.',hint:'3 hundreds left over, so 32 tens.'},
  {k:'many',say:'Tap every answer that has a 0 inside.',cards:['824 ÷ 4','936 ÷ 3','618 ÷ 6','5,232 ÷ 6','8,408 ÷ 8'],ok:[0,2,4],wrong:{1:'936 ÷ 3 = 312. No zero.',3:'5,232 ÷ 6 = 872. No zero.'},after:'206, 103 and 1,051 each have a 0 holding a place.',hint:'Watch for a digit that is smaller than the divisor.'},
  {k:'type',say:'Work out 3,087 ÷ 7.',pic:board(3087,7,[null,null,null,null]),answer:'441',wrong:{'4410':'The answer starts in the hundreds.','44':'Share the ones too.','4041':'No 0 needed in the hundreds here.'},then:board(3087,7,['','4','4','1']),after:'30 hundreds give 4, then 28 tens give 4, then 7 ones give 1.',hint:'Start with 30 hundreds.'},
  {k:'choose',story:'Siti gets 1,051 for 8,408 ÷ 8.',say:'How can she check it?',pic:board(8408,8,['1','0','5','1']),options:[{t:'Work out 1,051 × 8',ok:true},{t:'Work out 8,408 × 8',why:'That makes the number even bigger.'},{t:'Add 1,051 and 8',why:'8 boxes each hold 1,051. That is times.'}],then:work(['1,051 × 8 = 8,408']),after:'Times undoes divide. It matches, so she is right.',hint:'How do you put the boxes back together?'},
  {k:'type',story:'A baker packs 1,636 buns equally into 4 trays.',say:'How many buns go in each tray?',pic:board(1636,4,[null,null,null,null]),answer:'409',wrong:{'49':'The tens get 0. Write it in.','490':'The 0 goes in the tens place.','6544':'He is sharing, so divide.'},then:board(1636,4,['','4','0','9'],[1],'3 tens cannot fill 4 trays'),after:'409 buns in each tray.',hint:'16 hundreds give 4 each. What about 3 tens?'},
 ],
 film:{scenes:[
  {say:'Five friends share three thousand and fifteen stickers equally.',pic:work(['3,015 stickers','5 friends'])},
  {say:'Start with the thousands. Three thousands cannot fill five boxes.',pic:board(3015,5,[null,null,null,null],[3]),then:board(3015,5,['',null,null,null],[3],'swap for 30 hundreds')},
  {say:'Swap them for thirty hundreds. Each friend gets six hundreds.',pic:board(3015,5,['',null,null,null],[3],'swap for 30 hundreds'),then:board(3015,5,['','6',null,null],[2],'30 hundreds ÷ 5 = 6')},
  {say:'Now one ten. Can one ten be shared five ways?',pic:board(3015,5,['','6',null,null],[1]),ask:{options:['No, write zero','Yes, one each'],ok:0,no:{1:'There is only one ten card, and five friends.'}}},
  {say:'No. So we write zero, and swap the ten for ones.',pic:board(3015,5,['','6',null,null],[1]),then:board(3015,5,['','6','0',null],[1],'now 15 ones')},
  {say:'Fifteen ones shared by five gives three each.',pic:board(3015,5,['','6','0',null],[0],'now 15 ones'),then:board(3015,5,['','6','0','3'],[0],'15 ones ÷ 5 = 3')},
  {say:'Without that zero, the answer would be sixty three. Is that sensible?',pic:board(3015,5,['','6','0','3']),ask:{options:['No, far too small','Yes'],ok:0,no:{1:'Five lots of sixty three is only a few hundred.'}}},
  {say:'Six hundred and three. The zero holds the tens place.',pic:board(3015,5,['','6','0','3']),then:board(3015,5,['','6','0','3'],[1])},
  {say:'Remember: share the biggest place first, and write zero when a place gets none.',pic:board(3015,5,['','6','0','3'],[1]),then:work(['603 × 5 = 3,015'])},
 ]},
};
export default lesson;
