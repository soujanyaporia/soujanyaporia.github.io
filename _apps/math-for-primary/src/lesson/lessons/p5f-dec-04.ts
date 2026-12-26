import {box,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {big,boxed,on,ruler} from './shared-decimals';
import base from './p4s-dec-04';

/** Round a decimal, for Primary 5: look at the next digit, once. */
const near=(v:number,lo:number,hi:number,places:number,label:string):Picture=>[...ruler('r',lo,hi,places,{y:52,show:'ends'}),line('half',80,36,80,56,'grey',{dash:true,w:.8}),dot('d',on(v,lo,hi),52,4.6,'orange'),text('v',Math.min(134,Math.max(26,on(v,lo,hi))),22,label,13,'orange')];
const lesson:FlowLesson={...base,
 can:'round decimals to a whole number, 1 or 2 decimal places',
 beats:[
  {k:'slide',say:'Drag the dot to 5.83.',min:580,max:590,start:587,goal:583,pic:v=>near(v/100,5.8,5.9,1,(v/100).toFixed(2)),off:v=>`That is ${(v/100).toFixed(2)}. Find 5.83.`,then:near(5.83,5.8,5.9,1,'5.83'),after:'5.83 is nearer 5.8 than 5.9.',hint:'3 steps from 5.80.'},
  {k:'tap',say:'Round 9.247 to 2 places. Tap the digit that decides.',pic:boxed('9.247'),hit:['g0','g2','g3','g4'],ok:['g4'],wrong:{g0:'That is the ones digit.',g2:'That is in the first place.',g3:'That is the last digit we keep. Look after it.'},then:boxed('9.247',4),after:'7 is 5 or more, so go up.',hint:'Third place after the point.'},
  {k:'type',say:'So 9.247 to 2 decimal places is?',pic:boxed('9.247',4),answer:'9.25',wrong:{'9.24':'7 is 5 or more.','9.2':'That is 1 decimal place.'},then:near(9.247,9.24,9.25,2,'9.247'),after:'9.25, because 9.247 is past halfway.',hint:'4 goes up by 1.'},
  {k:'type',say:'Round 14.45 to 1 decimal place.',pic:near(14.45,14.4,14.5,1,'14.45'),answer:'14.5',wrong:{'14.4':'Halfway goes up.','14':'Keep one decimal place.'},after:'Halfway goes up: 14.5.',hint:'5 or more rounds up.'},
  {k:'tap',say:'Tap the whole number that 7.52 rounds to.',pic:[...near(7.52,7,8,0,'7.52'),box('lo',24,76,28,15,'white','7',{size:10,line:true}),box('hi',136,76,28,15,'white','8',{size:10,line:true})],hit:['lo','hi'],ok:['hi'],wrong:'7.52 is past 7.5, the halfway line.',after:'7.52 is nearer 8.',hint:'Is it past the dashed line?'},
  {k:'choose',story:'Siti rounds 6.149 to 1 decimal place. She writes 6.2.',say:'What went wrong?',pic:near(6.149,6.1,6.2,1,'6.149'),options:[{t:'She rounded twice',ok:true},{t:'She should write 6',why:'We keep 1 decimal place.'},{t:'Nothing, it is right',why:'Is 6.149 past the halfway line?'}],after:'The next digit is 4, so 6.1.',hint:'Look at one digit only.'},
  {k:'type',say:'Round 3.997 to 2 decimal places.',pic:boxed('3.997'),answer:'4.00',wrong:{'4':'To 2 decimal places, write two places: 4.00.','3.99':'7 is 5 or more, so go up.','3.100':'100 hundredths make 1 whole.'},then:big('3.997 → 4.00','one step after 3.99 is 4.00'),after:'3.99 goes up one hundredth to 4.00.',hint:'What comes after 3.99?'},
  {k:'many',say:'Tap every number that rounds to 2.7.',cards:['2.65','2.749','2.75','2.649','2.7'],ok:[0,1,4],wrong:{2:'2.75 goes up to 2.8.',3:'2.649 goes down to 2.6.'},after:'From 2.65 up to just under 2.75.',hint:'Look at the hundredths.'},
  {k:'type',story:'A parcel has a mass of 3.482 kg.',say:'What is it to 1 decimal place?',pic:[box('b',80,44,64,46,'brown',undefined,{r:3}),text('t',80,82,'3.482 kg',14,'blue')],answer:'3.5',unit:'kg',wrong:{'3.4':'The hundredths digit is 8.','3.48':'That is 2 decimal places.'},after:'3.482 is about 3.5 kg.',hint:'Look at the 8.'},
 ],
};
export default lesson;
