import {frac,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,hundred,pbar,pickSquare} from './shared-percent';

/**
 * Three names for one amount. The idea: the same coloured squares can be called a percentage, a fraction or a decimal.
 * What children get wrong: moving the point wrongly, 25% as 2.5 or 5% as 0.5.
 */
const dec=(n:number)=>n===100?'1':n%10===0?`0.${n/10}`:n<10?`0.0${n}`:`0.${n}`;
const names=(n:number,f:[number,number]=[n,100]):Picture=>[...hundred(n,{fill:'purple'}),text('pc',124,26,`${n}%`,15,'purple'),frac('fr',124,48,f[0],f[1],11,'blue'),text('de',124,78,dec(n),15,'orange')];
const two=(a:number,b:number,l:string,r:string):Picture=>[...hundred(a,{x:14,y:8,c:6,id:'l',fill:'purple'}),...hundred(b,{x:86,y:8,c:6,id:'r',fill:'purple'}),text('lt',44,80,l,9),text('rt',116,80,r,9)];
const friends:Picture=[pic('a','girl',30,30,28),pic('b','boy',80,30,28),pic('c','girl',130,30,28),card('x',30,66,'25%',32),card('y',80,66,'1/4',32),card('z',130,66,'0.25',32)];
const lesson:FlowLesson={
 can:'switch between percentages, fractions and decimals',
 beats:[
  {k:'slide',say:'Slide to colour 25 squares. Watch all three names.',min:0,max:100,start:5,goal:25,pic:v=>names(v),off:v=>`That is ${v} squares. We want 25.`,after:'25%, 25 hundredths and 0.25 name the same squares.',hint:'Two full columns and half of the next one.'},
  {k:'slide',say:'Now slide until the decimal says 0.7.',min:0,max:100,start:25,goal:70,pic:v=>names(v),off:v=>v===7?'0.07 is 7 hundredths. We want 7 tenths.':`That is ${dec(v)}. We want 0.7.`,after:'0.7 is 7 tenths, so it fills 7 columns. That is 70%.',hint:'0.7 means 7 tenths, and a tenth is one column.'},
  {k:'type',say:'Write 25% as a fraction in its simplest form.',pic:hundred(25,{x:42,y:7,fill:'purple',}),answer:'1/4',wrong:{'1/25':'1 out of 25 is only 4 squares in 100.','25':'25 wholes is far too many. It is 25 out of 100.','1/5':'A fifth of 100 squares is 20 squares.'},then:names(25,[1,4]),after:'25 squares fit into 100 four times. So 25% is one quarter.',hint:'How many lots of 25 squares fill the whole square?'},
  {k:'choose',story:'Ali writes 5% as 0.5.',say:'What went wrong?',pic:[text('q',80,54,'5% = 0.5 ?',22)],options:[{t:'5% is 0.05',ok:true},{t:'5% is 5.0',why:'5.0 is 5 whole squares. 5% is only a small part of one.'},{t:'Nothing is wrong',why:'0.5 means half. Is 5% half of the square?'}],then:two(5,50,'5% = 0.05','50% = 0.5'),after:'5% is 5 hundredths, 0.05. But 0.5 is half the square.',hint:'5% means 5 out of 100.'},
  {k:'tap',say:'Tap the square that shows 0.09.',pic:pickSquare(90,9,'purple'),hit:['a','b'],ok:['b'],wrong:'That one is 9 whole columns. That is 9 tenths, or 0.9.',then:two(90,9,'0.9 = 90%','0.09 = 9%'),after:'0.09 is 9 hundredths: just 9 little squares.',hint:'0.09 is 9 hundredths, not 9 tenths.'},
  {k:'drag',say:'Drag each card to the name that means the same.',pic:[card('t',42,66,'1/10',60,34,'pale',11),card('q',118,66,'3/4',60,34,'pale',11),card('a',30,18,'10%',30),card('b',80,18,'0.75',30),card('c',130,18,'7.5',30)],move:['a','b','c'],into:{t:['a'],q:['b']},wrong:'Think of 100 squares. A tenth is 10 of them. Three quarters is 75.',then:[...pbar(4,3,{0:'0',3:'0.75',4:'1'},{0:'0%',3:'75%',4:'100%'})],after:'One tenth is 10%. Three quarters is 0.75. But 7.5 is much too big.',hint:'Turn each card into squares out of 100.'},
  {k:'many',say:'Tap every name for one fifth.',cards:['20%','0.2','0.02','2/10','5%'],ok:[0,1,3],wrong:{2:'0.02 is only 2 squares.',4:'5% is 5 squares. A fifth of 100 squares is more.'},after:'A fifth of 100 squares is 20: 20%, 0.2 or 2 tenths.',hint:'Share 100 squares into 5 equal parts.'},
  {k:'type',say:'Write 3/5 as a percentage.',pic:[frac('f',80,44,3,5,22)],answer:'60',unit:'%',wrong:{'35':'Do not read the digits. Make the bottom number 100.','3':'That is 3 out of 100. This is 3 out of 5.','0.6':'0.6 is the decimal. How many squares out of 100 is it?'},then:names(60,[3,5]),after:'One fifth is 20%, so three fifths is 60%.',hint:'First find one fifth of 100.'},
  {k:'choose',say:'Which list goes from smallest to biggest?',options:[{t:'1/4, 30%, 0.4',ok:true},{t:'0.4, 1/4, 30%',why:'Turn each into a percentage. 0.4 is 40%, so it is not the smallest.'},{t:'30%, 0.4, 1/4',why:'One quarter is 25%. Should it come last?'}],pic:[card('a',34,45,'30%',38,24,'white',11),card('b',80,45,'0.4',38,24,'white',11),card('c',126,45,'1/4',38,24,'white',11)],then:[card('c',34,45,'25%',38,24,'white',11),card('a',80,45,'30%',38,24,'white',11),card('b',126,45,'40%',38,24,'white',11)],after:'As percentages they are 25%, 30% and 40%. Easy to order.',hint:'Give all three the same kind of name.'},
  {k:'type',story:'An MRT carriage is 3/4 full.',say:'What percentage full is it?',pic:pbar(4,3,{0:'empty',4:'full'},{0:'0%',4:'100%'}),answer:'75',unit:'%',wrong:{'34':'The digits are not the percentage.','25':'That is the space left.','0.75':'That is the decimal. Out of 100, how much?'},after:'Each quarter is 25%, so three quarters is 75%.',hint:'One quarter of 100% is how much?'},
 ],
 film:{scenes:[
  {say:'Three friends say how much of a drink they had. They all sound different.',pic:friends},
  {say:'Twenty five per cent. One quarter. Nought point two five. Who had the most?',pic:friends,ask:{options:['They had the same','The one who said 25 per cent','The one who said one quarter'],ok:0,no:{1:'Twenty five is a big number, but it is out of one hundred. Picture the squares.',2:'One sounds small, but it is one out of only four.'}}},
  {say:'Watch. Twenty five per cent is twenty five squares out of one hundred.',pic:[...hundred(0,{fill:'purple'}),text('pc',124,26,'',15)],then:names(25).filter(s=>s.id!=='fr'&&s.id!=='de')},
  {say:'Four of those blocks fill the square. So it is one quarter too.',pic:names(25).filter(s=>s.id!=='fr'&&s.id!=='de'),then:names(25,[1,4]).filter(s=>s.id!=='de')},
  {say:'Twenty five hundredths is written nought point two five. One amount, three names!',pic:names(25,[1,4]).filter(s=>s.id!=='de'),then:names(25,[1,4])},
  {say:'Now five per cent. How is it written as a decimal?',pic:names(5).filter(s=>s.id!=='de'&&s.id!=='fr'),ask:{options:['Nought point nought five','Nought point five'],ok:0,no:{1:'Nought point five is five tenths, which is half the square. Look how little is coloured.'}}},
  {say:'Five hundredths: nought point nought five. Nought point five would be half!',pic:names(5),then:names(50,[1,2])},
  {say:'Remember: one amount can wear three different names.',pic:names(25,[1,4]),then:names(75,[3,4])},
 ]},
};
export default lesson;
