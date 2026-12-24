import {box,money,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {sum} from './shared-decimals';

/**
 * Add and subtract decimals. The idea: the point keeps dollars under dollars, tenths under tenths, like sorting coins; ten of one coin swap for the next.
 * What children get wrong: lining up the last digits, and forgetting that 10 hundredths make 1 tenth (0.07 + 0.05 is 0.12).
 */
/** Coins sorted into three trays: dollars, 10 cents and 1 cents. */
const trays=(d:number,t:number,c:number,hot=-1):Picture=>{const out:Picture=[];['$1','10¢','1¢'].forEach((n,i)=>out.push(box('tray'+i,30+i*50,50,46,62,hot===i?'yellow':'pale',undefined,{flat:true,line:true,r:4}),text('tl'+i,30+i*50,13,n,9,'blue')));
 [d,t,c].forEach((n,i)=>{for(let k=0;k<n;k++){const x=30+i*50+((k%3)-1)*13,y=29+Math.floor(k/3)*13.5,id=['o','x','y'][i]+k;out.push({id,k:'dot',x,y,r:5.6,fill:i===0?'yellow':i===1?'grey':'orange',t:['$1','10¢','1¢'][i],size:5.6,d:k*40});}});return out;};
const work=(a:string,b:string,op:'+'|'−',ans='',right=false):Picture=>sum(a,b,op,ans,{right,y:24});
/** The same sum written two ways, to tap. */
const two=(id:string,px:number,right:boolean):Picture=>sum('3','0.45','+','',{px,y:34,dx:9,size:13,right}).filter(s=>s.id!=='slot').map(s=>({...s,id:id+s.id}));
const lesson:FlowLesson={
 can:'add and subtract decimals, and check the answer by going backwards',
 beats:[
  {k:'slide',say:'Slide to add 1 ten-cent and 2 one-cent coins to 43 cents.',min:0,max:2,start:0,goal:2,pic:v=>trays(0,v>0?5:4,v>1?5:3),off:()=>'One more push.',after:'0.43 + 0.12 = 0.55: tens of cents with tens of cents, cents with cents.',hint:'Slide all the way.'},
  {k:'slide',say:'0.07 + 0.05: slide until the 1¢ tray holds only 2.',min:0,max:1,start:0,goal:1,pic:v=>v?trays(0,1,2,1):trays(0,0,12,2),off:()=>'Slide to swap ten cents for one 10¢ coin.',after:'10 one-cent coins swap for one 10¢ coin: 0.07 + 0.05 = 0.12.',hint:'12 cents is one 10¢ and two 1¢.'},
  {k:'tap',say:'Add 3 and 0.45. Tap the sum that is lined up.',pic:[box('a',44,45,62,72,'pale','',{flat:true,line:true}),box('b',116,45,62,72,'pale','',{flat:true,line:true}),...two('L',44,false),...two('R',118,true)],hit:['a','b'],ok:['a'],wrong:'There the 3 whole ones sit under the hundredths.',after:'Ones under ones. The point goes under the point.',hint:'Where should the 3 whole ones go?'},
  {k:'type',say:'So what is 3 + 0.45?',pic:work('3','0.45','+'),answer:'3.45',wrong:{'0.48':'The 3 is 3 whole ones, not 3 hundredths.','48':'Keep the point under the point.'},then:work('3.00','0.45','+','3.45'),after:'3 is 3.00, so the answer is 3.45.',hint:'Write 3 as 3.00.'},
  {k:'type',say:'Work out 3.40 + 2.75.',pic:work('3.40','2.75','+'),answer:'6.15',wrong:{'5.15':'4 tenths and 7 tenths make 11 tenths: swap 10 for 1 one.','5.115':'11 tenths is 1 one and 1 tenth.'},then:work('3.40','2.75','+','6.15'),after:'11 tenths made 1 more one. 3.40 + 2.75 = 6.15.',hint:'4 tenths + 7 tenths = 11 tenths.'},
  {k:'choose',say:'6.15 − 2.75: not enough tenths. What now?',pic:work('6.15','2.75','−'),options:[{t:'Swap 1 one for 10 tenths',ok:true},{t:'Do 7 − 1 instead',why:'The top number is the one we take from. We cannot turn it round.'},{t:'Put 0 tenths',why:'We still need to take 7 tenths.'}],after:'Then there are 11 tenths, and 5 ones are left.',hint:'1 one is 10 tenths.'},
  {k:'type',say:'So what is 6.15 − 2.75?',pic:work('6.15','2.75','−'),answer:'3.4',wrong:{'4.4':'One of the 6 ones was swapped for tenths.','4.6':'You cannot turn 1 − 7 round. Swap 1 one for 10 tenths first.'},then:work('6.15','2.75','−','3.40'),after:'3.40. Add back 2.75 and you get 6.15 again.',hint:'5 − 5, then 11 − 7, then 5 − 2.'},
  {k:'choose',say:'You found 6.15 − 2.75 = 3.40. Which checks it?',pic:work('6.15','2.75','−','3.40'),options:[{t:'3.40 + 2.75',ok:true},{t:'3.40 − 2.75',why:'Go backwards: taking away is undone by adding.'},{t:'6.15 + 2.75',why:'Add the answer to what you took away.'}],then:work('3.40','2.75','+','6.15'),after:'Back to 6.15, so the answer is right.',hint:'Put back what you took.'},
  {k:'type',say:'Work out 4.08 − 1.5.',pic:work('4.08','1.50','−'),answer:'2.58',wrong:{'3.93':'1.5 means 1 one and 5 tenths. Line up the points.','3.58':'A one was swapped for 10 tenths.'},then:work('4.08','1.50','−','2.58'),after:'1.5 is 1.50, so the 5 sits in the tenths column.',hint:'Write 1.5 as 1.50.'},
  {k:'type',story:'At a hawker stall, Mei buys chicken rice for $4.50 and barley water for $1.80.',say:'How much does she pay?',pic:[pic('g','girl',30,45,40),pic('c','cup',128,45,34),text('a',80,36,'$4.50',16),text('b',80,62,'$1.80',16)],answer:'6.30',unit:'dollars',wrong:{'5.30':'5 tenths and 8 tenths make 13 tenths, which holds 1 one.','2.70':'She buys both, so add.'},then:work('4.50','1.80','+','6.30'),after:'She pays $6.30.',hint:'Line up the points and add.'},
  {k:'type',say:'She pays with $10. How much change?',pic:[money('t',34,45,'$10'),text('m',100,52,'− $6.30 = ?',17)],answer:'3.70',unit:'dollars',wrong:{'4.70':'30 cents must also come out of one of the dollars.','4.30':'Take all of 6.30 from 10.00.'},then:work('10.00','6.30','−','3.70'),after:'$10.00 − $6.30 = $3.70.',hint:'10 is 10.00.'},
 ],
 film:{scenes:[
  {say:'Ravi has three dollars and forty-five cents. He finds some more coins.',pic:trays(3,4,5),then:trays(3,4,5,-1)},
  {say:'He finds two dollars and seven cents. How should we count it all?',pic:trays(3,4,5),then:trays(5,4,12)},
  {say:'Keep each kind in its own tray: dollars, ten cents, one cents.',pic:trays(5,4,12),then:trays(5,4,12,2)},
  {say:'Now there are twelve one-cent coins. What can we do with ten of them?',pic:trays(5,4,12,2),ask:{options:['Swap them for one 10 cent coin','Swap them for one dollar'],ok:0,no:{1:'A dollar is a hundred cents. Ten cents is much less.'}}},
  {say:'Ten one cents make one ten cent. So it is five dollars, fifty-two cents.',pic:trays(5,4,12,2),then:trays(5,5,2,1)},
  {say:'On paper, the point keeps each place in its own column.',pic:trays(5,5,2),then:work('3.45','2.07','+','5.52')},
  {say:'Ben adds three and zero point four five like this. Is something wrong?',pic:work('3','0.45','+','',true),ask:{options:['Yes, not lined up','No, it is fine'],ok:0,no:{1:'What is the three worth? Look where it is sitting.'}}},
  {say:'Three is three ones. Move it under the ones, and fill the gaps with zeros.',pic:work('3','0.45','+','',true),then:work('3.00','0.45','+','3.45')},
  {say:'Taking away works the same way. Swap a bigger coin when you run short.',pic:work('6.15','2.75','−'),then:work('6.15','2.75','−','3.40')},
  {say:'Line up the points, and add back to check.',pic:work('3.40','2.75','+'),then:work('3.40','2.75','+','6.15')},
 ]},
};
export default lesson;
