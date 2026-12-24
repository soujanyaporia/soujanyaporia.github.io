import {box,dot,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {big,boxed,on,ruler} from './shared-decimals';
import base from './p4s-dec-07';

/** Keep on sharing, for Primary 6: leftover ones become tenths, then hundredths; go one place past what you need. */
/** `n` ones shared out as tenths: a bar of equal parts, `got` of them taken. */
const tenths=(v:number):Picture=>{const out:Picture=[];for(let p=0;p<5;p++){const x=20+p*30;out.push(box('f'+p,x,52,24,44,'pale',undefined,{flat:true,line:true}),text('n'+p,x,84,String((v/10).toFixed(1)),10,'blue'));for(let k=0;k<v;k++)out.push(box(`c${p}_${k}`,x,71-k*4.2,20,3.4,'teal',undefined,{flat:true,r:.5}));}
 const left=30-5*v;out.push(text('left',80,17,left?`${left} tenths of 3 ones left`:'all shared',10));return out;};
const near=(v:number,lo:number,hi:number,label:string):Picture=>[...ruler('r',lo,hi,2,{y:52,show:'ends'}),line('half',80,36,80,56,'grey',{dash:true,w:.8}),dot('d',on(v,lo,hi),52,4.6,'orange'),text('v',80,22,label,13,'orange')];
const lesson:FlowLesson={...base,
 can:'keep dividing past the point, and round once to the places asked',
 beats:[
  {k:'slide',say:'Share 3 ones, as 30 tenths, among 5.',min:0,max:6,start:1,goal:6,pic:tenths,off:v=>`Each has ${(v/10).toFixed(1)}. Tenths are still left.`,after:'3 ÷ 5 = 0.6.',hint:'Give until none are left.'},
  {k:'type',say:'Work out 11 ÷ 4.',pic:big('11 ÷ 4'),answer:'2.75',wrong:{'2.3':'3 left over is 30 tenths. Keep sharing.','2':'There are 3 left.'},then:big('11 ÷ 4 = 2.75','3 left = 30 tenths'),after:'2.75, with no remainder.',hint:'Write 11 as 11.00.'},
  {k:'type',say:'Work out 7 ÷ 8.',pic:big('7 ÷ 8'),answer:'0.875',wrong:{'1.14':'That is 8 ÷ 7.','0.87':'There is still a remainder. Keep going.'},then:big('7 ÷ 8 = 0.875','70 ÷ 8, then 60 ÷ 8, then 40 ÷ 8'),after:'It takes three places: 0.875.',hint:'70 tenths ÷ 8 first.'},
  {k:'tap',say:'13 ÷ 6 = 2.1666… For 2 places, tap the deciding digit.',pic:boxed('2.1666'),hit:['g0','g2','g3','g4'],ok:['g4'],wrong:{g0:'That is the ones digit.',g2:'Keep going right.',g3:'That is the last place we keep.'},then:boxed('2.1666',4),after:'The third place decides.',hint:'One past what you need.'},
  {k:'type',say:'So 13 ÷ 6 to 2 decimal places is?',pic:boxed('2.1666',4),answer:'2.17',wrong:{'2.16':'The next digit is 6, so go up.','2.2':'That is 1 decimal place.'},then:near(2.1667,2.16,2.17,'2.1666…'),after:'2.17.',hint:'6 is 5 or more.'},
  {k:'slide',say:'40 ÷ 7 = 5.714… Drag the dot there.',min:570,max:580,start:577,goal:571,pic:v=>near(v/100,5.7,5.8,(v/100).toFixed(2)),off:v=>`That is ${(v/100).toFixed(2)}. Find 5.71.`,then:near(5.714,5.7,5.8,'5.714…'),after:'It is nearer 5.7, so 5.7 to 1 decimal place.',hint:'One step past 5.70.'},
  {k:'choose',story:'Hui Min writes 50 ÷ 9 to 2 decimal places as 5.55.',say:'What went wrong?',pic:near(5.5556,5.55,5.56,'5.5555…'),options:[{t:'The third place is 5, so go up',ok:true},{t:'She should write 5.5',why:'That has only 1 decimal place.'},{t:'Nothing, it is right',why:'Which end is the dot nearer?'}],after:'5.555… rounds to 5.56.',hint:'Look at the third place.'},
  {k:'type',story:'A 22 m rope is cut into 8 equal pieces.',say:'How long is each piece, in metres?',pic:[...Array.from({length:8},(_,i)=>box('r'+i,17+i*18,45,18,14,i%2?'orange':'yellow',undefined,{flat:true,line:true})),text('a',80,24,'22 m',14)],answer:'2.75',unit:'m',wrong:{'2.6':'6 left over is 60 tenths, not 6 tenths.','2':'6 m are still left.'},then:big('22 ÷ 8 = 2.75 m','6 left = 60 tenths'),after:'2.75 m each.',hint:'Keep sharing the remainder.'},
  {k:'type',story:'6 friends share a bill of $20.',say:'What is each share, in dollars, to 2 places?',pic:[pic('a','ticket',44,45,44),text('t',112,52,'$20 ÷ 6',17)],answer:'3.33',unit:'dollars',wrong:{'3.34':'The third place is 3, so do not go up.','3':'Money goes to the cent.'},then:big('20 ÷ 6 = 3.333…','$3.33'),after:'About $3.33 each.',hint:'Divide to 3 places.'},
 ],
};
export default lesson;
