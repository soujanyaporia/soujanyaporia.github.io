import {box,hop,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {INK} from './shared-numbers';

/**
 * Compare and continue to 10 000. The idea: start at the thousands; move right only when digits match. Patterns use one jump.
 * What children miss: comparing digits from different places (2090, 890, 2900).
 */
const PL=['th','h','t','o'] as const;
const row=(k:string,d:string,y:number,lit=-1,win=false):Picture=>{const s=d.padStart(4,' ');return [...s].map((c,i)=>box(k+i,38+i*28,y,24,22,lit===i?(win?'yellow':'sky'):'white',c===' '?'':c,{size:15,line:true}));};
const HEAD:Picture=PL.map((p,i)=>text('hd'+i,38+i*28,10,['Th','H','T','O'][i],9,INK[p]));
/** Two numbers, place under place. */
const duel=(a:string,b:string,lit=-1,win?:'a'|'b'):Picture=>[...HEAD,...row('a',a,32,lit,win==='a'),...row('b',b,62,lit,win==='b')];
const cardsRow=(v:string[],jump='',y=48):Picture=>[...v.map((t,i)=>box('k'+i,22+i*38,y,32,22,'sky',t,{size:11,line:true})),...(jump?[0,1,2].flatMap(i=>hop('h'+i,26+i*38,56+i*38,y-13,jump,10,jump.startsWith('−')?'red':'orange')):[])];
const lesson:FlowLesson={
 can:'compare, order and continue numbers up to 10 000',
 beats:[
  {k:'slide',say:'Slide the thousands of the bottom number until it wins.',min:1,max:9,start:1,goal:5,pic:v=>duel('4902',`${v}087`,0,v>4?'b':'a'),off:v=>v<4?`${v} thousands is less than 4.`:v===4?'Thousands tie. Then 0 hundreds loses to 9. Go up.':'Go back to the first number of thousands that wins.',after:'5087 beats 4902. 5 thousands win, whatever comes after.',hint:'The first that beats 4 thousands.'},
  {k:'choose',story:'Siti orders 2090, 890 and 2900, smallest first. She writes 2090, 2900, 890.',say:'What went wrong?',pic:duel('2090',' 890'),options:[{t:'She compared different places',ok:true},{t:'She started with the greatest',why:'Her list does not go from greatest to smallest.'},{t:'She added',why:'No numbers were added. Look at the places.'}],then:duel('2090',' 890',0,'a'),after:'890 has no thousands, so it is the smallest.',hint:'Which number has no thousands?'},
  {k:'tap',say:'6403 and 6430. Tap the place that decides.',pic:duel('6403','6430'),hit:['hd0','hd1','hd2','hd3'],ok:['hd2'],wrong:{hd0:'Both have 6 thousands. Look right.',hd1:'Both have 4 hundreds. Look right.',hd3:'Tens come before ones.'},then:duel('6403','6430',2,'b'),after:'Tens decide: 3 tens beat 0 tens.',hint:'Go left to right until they differ.'},
  {k:'choose',say:'Which sign fits? 6411 □ 3388',pic:duel('6411','3388'),options:[{t:'>',ok:true},{t:'<',why:'Compare the thousands: 6 and 3.'},{t:'=',why:'Their thousands already differ.'}],then:duel('6411','3388',0,'a'),after:'6411 > 3388.',hint:'Thousands first.'},
  {k:'drag',say:'Order them. Smallest on the left.',pic:[box('a',35,20,32,19,'sky','2900',{size:11}),box('b',80,20,32,19,'lime','890',{size:11}),box('c',125,20,32,19,'pink','2090',{size:11}),box('z0',35,62,38,26,'pale','',{flat:true,line:true}),box('z1',80,62,38,26,'pale','',{flat:true,line:true}),box('z2',125,62,38,26,'pale','',{flat:true,line:true}),text('s',35,86,'smallest',8),text('g',125,86,'greatest',8)],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Count the digits and look at thousands first.',after:'890, 2090, 2900.',hint:'890 has only 3 digits.'},
  {k:'type',say:'1566, 1666, 1766. What comes next?',pic:cardsRow(['1566','1666','1766','?']),answer:'1866',wrong:{'1776':'The hundreds grow, not the tens.','1767':'The jump is 100.','2766':'The jump is 100, not 1000.'},then:cardsRow(['1566','1666','1766','1866'],'+100'),after:'Each jump adds 100.',hint:'Which digit changes?'},
  {k:'type',say:'Count on in tens: 3970, 3980, 3990. Next?',pic:cardsRow(['3970','3980','3990','?']),answer:'4000',wrong:{'3991':'Jump 10, not 1.','3100':'Add 10 to 3990.','4090':'That jumps 100.'},then:cardsRow(['3970','3980','3990','4000'],'+10'),after:'9 tens and 1 ten make a new hundred, then a new thousand.',hint:'3990 + 10.'},
  {k:'choose',say:'8105, 7105, 6105. What is the rule?',pic:cardsRow(['8105','7105','6105','?']),options:[{t:'Take away 1000',ok:true},{t:'Take away 100',why:'The hundreds stay 1.'},{t:'Add 1000',why:'The numbers are getting smaller.'}],then:cardsRow(['8105','7105','6105','5105'],'−1000'),after:'The thousands drop by 1 each time.',hint:'Which digit changes?'},
  {k:'many',say:'Tap every number between 3000 and 4000.',cards:['2999','3005','3999','4001','3500'],ok:[1,2,4],wrong:{0:'2999 is just below 3000.',3:'4001 is above 4000.'},after:'Between means above 3000 and below 4000.',hint:'Check the thousands digit.'},
  {k:'type',story:'A shop sold 4049 cups, then 5049 the next month.',say:'It keeps rising the same way. What comes third?',pic:cardsRow(['4049','5049','?','?']),answer:'6049',wrong:{'5149':'The jump is 1000.','6059':'Only the thousands change.','5050':'The jump is 1000.'},then:cardsRow(['4049','5049','6049','7049'],'+1000'),after:'Each month adds 1000.',hint:'Look at the thousands.'},
 ],
 film:{scenes:[
  {say:'Two stadiums sold tickets: two thousand and ninety, and eight hundred and ninety.',pic:duel('2090',' 890')},
  {say:'Which number is greater?',pic:duel('2090',' 890'),ask:{options:['Two thousand and ninety','Eight hundred and ninety'],ok:0,no:{1:'Eight hundred and ninety has no thousands at all.'}}},
  {say:'Two thousand beats none. Thousands decide first.',pic:duel('2090',' 890'),then:duel('2090',' 890',0,'a')},
  {say:'Now six thousand, four hundred and three, and six thousand, four hundred and thirty.',pic:duel('6403','6430')},
  {say:'Thousands tie, and hundreds tie.',pic:duel('6403','6430',0),then:duel('6403','6430',1)},
  {say:'So where do we look next?',pic:duel('6403','6430',1),ask:{options:['Tens','Ones'],ok:0,no:{1:'Ones are the last place we try.'}}},
  {say:'The tens. Three tens beat none.',pic:duel('6403','6430',1),then:duel('6403','6430',2,'b')},
  {say:'Patterns are the same idea: see what changes. Add a thousand each time.',pic:cardsRow(['1049','2049','3049','?']),then:cardsRow(['1049','2049','3049','4049'],'+1000')},
  {say:'Remember: left to right, and check every jump.',pic:cardsRow(['7237','7247','7257','?']),then:cardsRow(['7237','7247','7257','7267'],'+10')},
 ]},
};
export default lesson;
