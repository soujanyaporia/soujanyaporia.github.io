import {box,dot,pic,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {on,ruler} from './shared-decimals';

/**
 * Keep on sharing. The idea: left-over dollars become ten-cent coins, then one-cent coins, and sharing goes on past the point.
 * What children get wrong: stopping with a remainder, and rounding before looking one place further.
 */
const coin=(id:string,x:number,y:number,kind:0|1|2,d=0):Shape=>({id,k:'dot',x,y,r:kind===0?5.4:kind===1?3.6:2.6,fill:(['yellow','grey','orange'] as const)[kind],...(kind===0?{t:'$1',size:5.6}:{}),...(d?{d}:{})});
/** $7 shared by 4, step by step: 0 nothing shared, 1 the dollars, 2 the ten cents, 3 the cents. */
const share=(st:number):Picture=>{const out:Picture=[],X=[24,61,98,135];
 X.forEach((x,p)=>{out.push(box('f'+p,x,59,32,44,'pale',undefined,{flat:true,line:true,r:3}),pic('g'+p,p%2?'girl':'boy',x,86.5,7));
  if(st>=1)out.push(coin('d'+p,x,44,0,p*60));
  if(st>=2)for(let k=0;k<7;k++)out.push(coin(`t${p}_${k}`,x-12+(k%4)*8,55+Math.floor(k/4)*8,1,k*30));
  if(st>=3)for(let k=0;k<5;k++)out.push(coin(`c${p}_${k}`,x-12+k*6,73,2,k*30));});
 const left=st===0?7:st===1?3:st===2?2:0;
 for(let i=0;i<left;i++)out.push(coin(st===2?'x'+i:'d'+(st===0?i:i+4),80+(i-(left-1)/2)*13,13,st===2?1:0));
 if(st>=2)out.push(coin('k1',9,13,1),text('k1t',19,16,'10¢',7));
 if(st>=3)out.push(coin('k2',140,13,2),text('k2t',150,16,'1¢',7));
 out.push(text('left',80,27,['$7 to share','$3 left','20¢ left','nothing left'][st],8,'blue'));
 return out;};
const each=(t:string):Picture=>[...share(3).filter(s=>s.id!=='left'),text('left',80,20,t,13,'blue')];
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const near=(v:number,lo:number,hi:number,label:string):Picture=>[...ruler('r',lo,hi,2,{y:52,show:'ends'}),dot('d',on(v,lo,hi),52,4.6,'orange'),text('v',80,22,label,13,'orange')];
/** 5.666 in digit boxes. */
const dig=(hot=-1):Picture=>[...'5.666'].map((d,i)=>d==='.'?box('g1',56,52,8,30,'none','.',{size:28,flat:true}):box('g'+i,32+i*24,45,21,34,i===hot?'yellow':'white',d,{size:22,line:true}));
const lesson:FlowLesson={
 can:'keep dividing past the point, and round the answer once',
 beats:[
  {k:'slide',say:'Share $7 among 4 friends. Slide to keep going.',min:0,max:3,start:0,goal:3,pic:share,off:()=>'There is still money to share.',after:'Each gets $1, 7 ten-cent coins and 5 cents: $1.75.',hint:'Do not stop while coins are left.'},
  {k:'choose',say:'After $1 each, $3 are left. What next?',pic:share(1),options:[{t:'Change them into 30 ten cents',ok:true},{t:'Stop: remainder 3',why:'Money can be broken into smaller coins. Keep going.'},{t:'Give $3 to one friend',why:'Sharing must be fair.'}],then:share(2),after:'3 ones = 30 tenths. Now each takes 7 tenths.',hint:'What is $1 made of?'},
  {k:'type',say:'So what is 7 ÷ 4?',pic:q('7 ÷ 4'),answer:'1.75',wrong:{'1.3':'3 left over is not 3 tenths. Change them into 30 tenths.','1':'There are 3 ones left to share.'},then:each('7 ÷ 4 = 1.75'),after:'7 ÷ 4 = 1.75. The coins showed every step.',hint:'What did each friend get?'},
  {k:'type',say:'Work out 9 ÷ 4.',pic:q('9 ÷ 4'),answer:'2.25',wrong:{'2.1':'The 1 left over is 10 tenths. Share those too.','2':'There is 1 left. Keep going.'},then:q('9 ÷ 4 = 2.25','1 left = 10 tenths = 100 hundredths'),after:'2 ones, 2 tenths, 5 hundredths.',hint:'Write 9 as 9.00.'},
  {k:'type',say:'Work out 3 ÷ 4.',pic:q('3 ÷ 4'),answer:'0.75',wrong:{'1.33':'That is 4 ÷ 3. We share 3 among 4.','7.5':'Less than 1 each, as there are only 3.'},then:q('3 ÷ 4 = 0.75','30 tenths ÷ 4 = 7 r 2'),after:'Not even 1 each, so start with 0.',hint:'3 ones are 30 tenths.'},
  {k:'slide',say:'17 ÷ 3 = 5.6666… Put the dot at the nearer end.',min:0,max:1,start:0,goal:1,pic:v=>near(v?5.67:5.666667,5.66,5.67,v?'5.67':'5.6666…'),off:()=>'Slide to the end that is nearer.',after:'To 2 decimal places, 5.666… is 5.67. The 6s never stop.',hint:'Is it past the middle?'},
  {k:'tap',say:'To round to 2 places, tap the digit that decides.',pic:dig(),hit:['g0','g2','g3','g4'],ok:['g4'],wrong:{g0:'That is the ones digit. Look after the point.',g2:'That is the first decimal place. Look further right.',g3:'That is the second place, the one we keep. Look just after it.'},then:dig(4),after:'Divide one place further than you need, then round once.',hint:'Look at the third place.'},
  {k:'type',say:'30 ÷ 8, to 1 decimal place?',pic:q('30 ÷ 8'),answer:'3.8',wrong:{'3.7':'30 ÷ 8 = 3.75. A 5 goes up.','3.75':'Now round it to 1 decimal place.','4':'That is to a whole number.'},then:q('30 ÷ 8 = 3.75','1 decimal place: 3.8'),after:'3.75 rounds to 3.8.',hint:'Divide to 2 places first.'},
  {k:'type',say:'82 ÷ 6, to 1 decimal place?',pic:q('82 ÷ 6'),answer:'13.7',wrong:{'13.6':'The next digit is 6, so round up.','13.66':'Keep only 1 decimal place, and round up.'},then:q('82 ÷ 6 = 13.66…','1 decimal place: 13.7'),after:'13.66… rounds to 13.7.',hint:'Work out 2 decimal places.'},
  {k:'choose',story:'Devi works out 23 ÷ 3 to 2 decimal places. She writes 7.66.',say:'What went wrong?',pic:near(7.6667,7.66,7.67,'7.6666…'),options:[{t:'She did not use the next 6',ok:true},{t:'She should write 7.6',why:'That has only 1 decimal place.'},{t:'Nothing, it is right',why:'Look which end the dot is nearer to.'}],after:'The third digit is 6, so 7.66 goes up to 7.67.',hint:'Which end is the dot nearer?'},
  {k:'type',story:'A 5 m ribbon is cut into 8 equal pieces.',say:'How long is each, in metres, to 2 decimal places?',pic:[...Array.from({length:8},(_,i)=>box('r'+i,17+i*18,45,18,16,i%2?'pink':'purple',undefined,{flat:true,line:true})),text('a',80,24,'5 m',13)],answer:'0.63',unit:'m',wrong:{'0.62':'5 ÷ 8 = 0.625. A 5 goes up.','0.625':'Now round to 2 decimal places.','1.6':'That is 8 ÷ 5. We cut 5 m into 8.'},then:q('5 ÷ 8 = 0.625','2 decimal places: 0.63'),after:'Each piece is about 0.63 m.',hint:'50 tenths ÷ 8.'},
 ],
 film:{scenes:[
  {say:'Seven dollars, four friends. Each gets one dollar, and three are left over.',pic:share(0),then:share(1)},
  {say:'Is that the end? Three dollars are still on the table.',pic:share(1),ask:{options:['No, change them into coins','Yes, keep them'],ok:0,no:{1:'That would not be fair. Money can be broken into smaller pieces.'}}},
  {say:'Three dollars become thirty ten-cent coins. Each friend takes seven.',pic:share(1),then:share(2)},
  {say:'Two ten-cent coins are left. Change them into twenty cents, and share again.',pic:share(2),then:share(3)},
  {say:'So seven divided by four is one point seven five.',pic:share(3),then:each('7 ÷ 4 = 1.75')},
  {say:'Some sharing never ends. Seventeen divided by three gives six after six.',pic:q('17 ÷ 3'),then:q('5.6666…','the 6 goes on for ever')},
  {say:'We want two decimal places. Which is nearer, five point six six or five point six seven?',pic:near(5.666667,5.66,5.67,'5.6666…'),ask:{options:['5.67','5.66'],ok:0,no:{1:'The dot has passed the middle of the step.'}}},
  {say:'Five point six seven. Work one place further than you need, then round once.',pic:near(5.666667,5.66,5.67,'5.6666…'),then:near(5.67,5.66,5.67,'5.67')},
  {say:'Remember: left over ones become tenths, and you keep on sharing.',pic:share(2),then:share(3)},
 ]},
};
export default lesson;
