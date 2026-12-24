import {box,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {col,digits,heads,on,ruler,type Chart} from './shared-decimals';

/**
 * Tenths, hundredths, thousandths. The idea: zoom into one step of the number line and it splits into ten smaller steps.
 * What children get wrong: the 0 in 0.508 is skipped, so the 8 is read as hundredths.
 */
/** The line, zoomed `z` times: 0 to 1, then 0 to 0.1, then 0 to 0.01. */
const zoom=(z:number):Picture=>{const hi=10**-(z-1);return [box('z',17,38,14,9,'yellow',undefined,{flat:true,o:z<3?1:0}),...ruler('r',0,hi,z,{y:38,show:'all'}),text('s',80,72,`each small step is ${(hi/10).toFixed(z)}`,10,'blue')];};
const find=(v:number,lo:number,hi:number,places:number,done=false):Picture=>[...ruler('r',lo,hi,places,{show:done?[0,Math.round((v-lo)/(hi-lo)*10),10]:'ends'}),dot('d',on(v,lo,hi),48,5,'orange'),text('v',80,20,v.toFixed(places),18,'orange')];
const C:Chart={from:0,to:-3,w:32};
const value=(n:string,hot?:number):Picture=>[...heads(C,hot),...digits(C,n)];
const num=(s:string,ids:string[]):Picture=>[...s].map((d,i)=>d==='.'?box(ids[i],30+i*25,45,8,30,'none','.',{size:26,flat:true}):box(ids[i],30+i*25,45,21,34,'white',d,{size:22,line:true}));
const cards=(p:Picture=[]):Picture=>[...heads(C),...digits(C,'0.364'),...p];
const card=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,28,13,'yellow',t,{size:8});
const lesson:FlowLesson={
 can:'say what every digit is worth in a number such as 0.207',
 beats:[
  {k:'slide',say:'Slide to zoom into the yellow step, twice.',min:1,max:3,start:1,goal:3,pic:zoom,off:v=>`That is ${v-1===0?'no zoom':'one zoom'} so far. Zoom in again.`,after:'Each zoom makes steps 10 times smaller: tenths, hundredths, thousandths.',hint:'Slide all the way to the end.'},
  {k:'slide',say:'Drag the dot to 0.27.',min:20,max:30,start:20,goal:27,pic:v=>find(v/100,.2,.3,2),off:v=>`That is ${(v/100).toFixed(2)}. Find 0.27.`,then:find(.27,.2,.3,2,true),after:'0.27 is 2 tenths and 7 hundredths.',hint:'Count 7 small steps from 0.20.'},
  {k:'slide',say:'Zoom in between 0.27 and 0.28. Find 0.274.',min:270,max:280,start:270,goal:274,pic:v=>find(v/1000,.27,.28,3),off:v=>`That is ${(v/1000).toFixed(3)}. Find 0.274.`,then:find(.274,.27,.28,3,true),after:'The third place counts thousandths. 0.274 has 4 of them.',hint:'Count 4 small steps from 0.270.'},
  {k:'choose',say:'Which is 10 times smaller than 1 hundredth?',pic:[...value('0.01',-2)],options:[{t:'1 thousandth',ok:true},{t:'1 tenth',why:'A tenth is bigger. It is 10 hundredths.'},{t:'1 one',why:'Moving right makes a place smaller, not bigger.'}],then:value('0.001',-3),after:'One place to the right is 10 times smaller.',hint:'Which place is just to the right?'},
  {k:'tap',say:'Tap the digit in the thousandths place of 0.207.',pic:num('0.207',['a','p','b','c','d']),hit:['a','b','c','d'],ok:['d'],wrong:{a:'That is the ones place, before the point.',b:'That is the first place after the point: tenths.',c:'That is the second place after the point: hundredths.'},then:value('0.207',-3),after:'The 7 is the third digit after the point, so it is 7 thousandths.',hint:'Count three places after the point.'},
  {k:'choose',story:'Ravi reads 0.508. He says, “The 8 is worth 8 hundredths.”',say:'What did he miss?',pic:value('0.508'),options:[{t:'The 0 holds a place',ok:true},{t:'Nothing, he is right',why:'Count the places after the point. Which place is the 8 in?'},{t:'The 8 is worth 8',why:'8 ones would be before the point.'}],then:value('0.508',-3),after:'The 0 keeps the hundredths place, so the 8 is 8 thousandths.',hint:'Do not skip the 0.'},
  {k:'drag',say:'Drag each value under its digit in 0.364.',pic:cards([card('p',26,9,'0.004'),card('q',80,9,'0.3'),card('s',134,9,'0.06'),box('za',col(C,-1),80,30,15,'pale','',{flat:true,line:true}),box('zb',col(C,-2),80,30,15,'pale','',{flat:true,line:true}),box('zc',col(C,-3),80,30,15,'pale','',{flat:true,line:true})]),move:['p','q','s'],into:{za:['q'],zb:['s'],zc:['p']},wrong:'Which column is each digit in? Match the number of places.',then:cards([card('q',col(C,-1),80,'0.3'),card('s',col(C,-2),80,'0.06'),card('p',col(C,-3),80,'0.004')]),after:'0.364 is 0.3 and 0.06 and 0.004.',hint:'The 3 is in the tenths place.'},
  {k:'type',say:'What is the 6 worth in 1.306?',pic:value('1.306'),answer:'0.006',wrong:{'6':'6 would be in the ones place.','0.06':'Look again. The 0 is in the hundredths place.','0.6':'The tenths digit here is 3.'},then:value('1.306',-3),after:'The 6 is in the thousandths column: 0.006.',hint:'Which column is the 6 standing in?'},
  {k:'type',say:'Write 4 tenths and 5 thousandths as a decimal.',pic:heads(C),answer:'0.405',wrong:{'0.45':'Then the 5 sits in the hundredths place. Something must hold that place.','4.005':'The 4 is tenths, so it goes after the point.','0.045':'4 tenths go straight after the point.'},then:value('0.405'),after:'There are no hundredths, so a 0 holds that place.',hint:'Fill every column: ones, tenths, hundredths, thousandths.'},
  {k:'type',say:'How many thousandths make 1 hundredth?',pic:[text('a',80,30,'0.01',24,'blue'),text('b',80,66,'= ? thousandths',14)],answer:'10',wrong:{'100':'100 thousandths make 1 tenth. A hundredth is smaller.','1000':'1,000 thousandths make 1 whole.','1':'A hundredth is bigger than a thousandth.'},then:[...ruler('r',0,.01,3,{show:'all'}),text('a',80,22,'0.01 = 10 thousandths',11,'blue')],after:'10 thousandths make 1 hundredth, just as 10 tenths make 1.',hint:'Each place is 10 times the one on its right.'},
  {k:'many',say:'Tap every number with a 2 in the hundredths place.',cards:['0.024','0.2','3.527','0.002','2.15'],ok:[0,2],wrong:{1:'Here the 2 is in the tenths place.',3:'Here the 2 is in the thousandths place.',4:'Here the 2 counts ones.'},after:'Hundredths is the second place after the point.',hint:'Look at the second digit after the point.'},
  {k:'type',story:'Aisha swims a race in 29.406 seconds.',say:'What is the 4 worth?',pic:[text('n',80,56,'29.406',34,'blue')],answer:'0.4',wrong:{'4':'The 4 comes after the point, so it is less than 1.','0.04':'The 4 is the first digit after the point.'},after:'The 4 is 4 tenths of a second, 0.4.',hint:'First place after the point.'},
 ],
 film:{scenes:[
  {say:'Mei and Ravi fly paper planes. Both land just past nine point four metres. A tie?',pic:[...ruler('r',9,10,1,{show:'all'}),dot('m',on(9.41,9,10),40,3.4,'blue'),dot('v',on(9.47,9,10),29,3.4,'red'),text('tm',52,40,'Mei',8,'blue'),text('tv',96,30,'Ravi',8,'red')]},
  {say:'Zoom into the step after nine point four. Ten smaller steps appear: hundredths.',pic:[box('z',on(9.45,9,10),48,14,10,'yellow',undefined,{flat:true}),...ruler('r',9,10,1,{show:'all'})],then:[box('z',80,48,140,10,'yellow',undefined,{flat:true}),...ruler('r',9.4,9.5,2,{show:[0,5,10]})]},
  {say:'Mei is at nine point four one. Ravi is at nine point four seven. Not a tie.',pic:ruler('r',9.4,9.5,2,{show:[0,5,10]}),then:[...ruler('r',9.4,9.5,2,{show:[1,7,10]}),dot('m',on(9.41,9.4,9.5),41,3.4,'blue'),dot('v',on(9.47,9.4,9.5),41,3.4,'red'),text('tm',on(9.41,9.4,9.5),24,'Mei',8,'blue'),text('tv',on(9.47,9.4,9.5),24,'Ravi',8,'red')]},
  {say:'Siti lands just past nine point four one. Can we zoom in again?',pic:[box('z',on(9.415,9.4,9.5),48,14,10,'yellow',undefined,{flat:true}),...ruler('r',9.4,9.5,2,{show:[0,5,10]})],ask:{options:['Yes, ten more steps','No, that is the end'],ok:0,no:{1:'Any step can be cut into ten again, just like before.'}}},
  {say:'Yes! Each tiny step is one thousandth. Siti is at nine point four one three.',pic:[box('z',on(9.415,9.4,9.5),48,14,10,'yellow',undefined,{flat:true}),...ruler('r',9.4,9.5,2,{show:[0,5,10]})],then:[...ruler('r',9.41,9.42,3,{show:[0,3,10]}),dot('s',on(9.413,9.41,9.42),41,3.4,'purple'),text('ts',on(9.413,9.41,9.42),24,'Siti',8,'purple')]},
  {say:'Put the digits in their places: ones, tenths, hundredths, thousandths.',pic:value('9.413'),then:value('9.413',-3)},
  {say:'Now read this one. What is the eight worth in zero point five zero eight?',pic:value('0.508'),ask:{options:['8 thousandths','8 hundredths','8 ones'],ok:0,no:{1:'The zero is sitting in the hundredths place.',2:'Ones are before the point.'}}},
  {say:'Eight thousandths. The zero holds the hundredths place, so we never skip it.',pic:value('0.508',-2),then:value('0.508',-3)},
  {say:'Remember: each place to the right is ten times smaller.',pic:value('1.111'),then:[...value('1.111'),text('x',80,82,'each step right: ten times smaller',8,'blue'),line('ar',col(C,0),72,col(C,-3),72,'orange',{arrow:true,w:1.2})]},
 ]},
};
export default lesson;
