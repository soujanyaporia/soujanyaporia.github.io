import {box,dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {boxed,digits,heads,on,ruler,type Chart} from './shared-decimals';
import base from './p4s-dec-01';

/** Tenths, hundredths, thousandths again, for Primary 5. The idea: each place to the right is ten times smaller; a 0 holds an empty place. */
const C:Chart={from:0,to:-3,w:32};
const value=(n:string,hot?:number):Picture=>[...heads(C,hot),...digits(C,n)];
const find=(v:number,lo:number,hi:number,places:number,done=false):Picture=>[...ruler('r',lo,hi,places,{show:done?[0,Math.round((v-lo)/(hi-lo)*10),10]:'ends'}),dot('d',on(v,lo,hi),48,5,'orange'),text('v',80,20,v.toFixed(places),18,'orange')];
const lesson:FlowLesson={...base,
 can:'say what each digit is worth in a number with up to 3 decimal places',
 beats:[
  {k:'slide',say:'Drag the dot to 6.35.',min:630,max:640,start:630,goal:635,pic:v=>find(v/100,6.3,6.4,2),off:v=>`That is ${(v/100).toFixed(2)}. Find 6.35.`,then:find(6.35,6.3,6.4,2,true),after:'6.35 is 6 ones, 3 tenths and 5 hundredths.',hint:'Halfway from 6.30 to 6.40.'},
  {k:'slide',say:'Zoom in. Drag the dot to 6.352.',min:6350,max:6360,start:6350,goal:6352,pic:v=>find(v/1000,6.35,6.36,3),off:v=>`That is ${(v/1000).toFixed(3)}. Find 6.352.`,then:find(6.352,6.35,6.36,3,true),after:'The third place counts thousandths: 2 of them.',hint:'Two tiny steps.'},
  {k:'tap',say:'Tap the hundredths digit of 0.908.',pic:boxed('0.908'),hit:['g0','g2','g3','g4'],ok:['g3'],wrong:{g0:'That is the ones place.',g2:'That is the first place after the point.',g4:'That is the third place: thousandths.'},then:value('0.908',-2),after:'The 0 is in the hundredths place. It holds that place.',hint:'Second place after the point.'},
  {k:'type',say:'What is the 7 worth in 4.075?',pic:value('4.075'),answer:'0.07',wrong:{'0.7':'The 0 is in the tenths place.','0.007':'That would be the third place.','7':'The 7 is after the point.'},then:value('4.075',-2),after:'The 7 is in the hundredths column: 0.07.',hint:'Which column is it in?'},
  {k:'choose',story:'Jun says the 6 in 0.063 is worth 0.6.',say:'What did he miss?',pic:value('0.063'),options:[{t:'The 0 holds the tenths place',ok:true},{t:'The 6 is worth 6 ones',why:'Ones are before the point.'},{t:'The 6 is worth 0.006',why:'That is the third place. Count again.'}],then:value('0.063',-2),after:'The 6 is in the hundredths place: 0.06.',hint:'Count places after the point.'},
  {k:'type',say:'3 ones, 8 thousandths. Key in the number.',pic:heads(C),answer:'3.008',wrong:{'3.8':'That is 8 tenths.','3.08':'That is 8 hundredths.','11':'The places are different, so do not add.'},then:value('3.008'),after:'No tenths, no hundredths: two 0s hold them.',hint:'Fill every column.'},
  {k:'type',say:'How many hundredths make 1 tenth?',pic:[text('a',80,30,'0.1',24,'blue'),text('b',80,66,'= ? hundredths',14)],answer:'10',wrong:{'100':'100 hundredths make 1 whole.','1':'A tenth is bigger than a hundredth.'},then:[...ruler('r',0,.1,2,{show:[0,5,10]}),text('a',80,22,'0.1 = 10 hundredths',11,'blue')],after:'Each place is 10 of the one to its right.',hint:'Ten times.'},
  {k:'many',say:'Tap every number with a 4 in the thousandths place.',cards:['0.124','0.4','2.304','4.001','0.040'],ok:[0,2],wrong:{1:'This 4 is tenths.',3:'This 4 counts ones.',4:'This 4 is hundredths.'},after:'Thousandths is the third place after the point.',hint:'Look at the third place.'},
  {k:'type',story:'A screw is 2.375 cm long.',say:'What is the value of the 5?',pic:[box('a',84,34,96,9,'grey',undefined,{flat:true}),box('h',33,34,10,22,'grey',undefined,{flat:true}),text('t',80,66,'2.375 cm',15,'blue')],answer:'0.005',wrong:{'5':'The 5 is after the point.','0.05':'That is the second place.','0.5':'That is the first place.'},after:'The 5 is 5 thousandths of a centimetre.',hint:'Third place after the point.'},
 ],
};
export default lesson;
