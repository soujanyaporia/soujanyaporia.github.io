import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Big numbers in words. The idea: the words are the number's cards, said from the biggest: hundreds, then tens and ones.
 * What children miss: writing what they hear, so “four hundred and nine” becomes 4009.
 */
const W=13;
/** Arrow cards for h hundreds, t tens, o ones. s goes from 0 (apart, with words) to 1 (stacked into one number). */
const cards=(h:number,t:number,o:number,s=0,words?:[string,string,string]):Picture=>{const out:Picture=[],end=80+1.5*W,parts=[[h*100,3,30,'green'],[t*10,2,88,'sky'],[o,1,134,'yellow']] as const;
 parts.forEach(([v,n,x,fill],i)=>{if(!v)return;const w=n*W,cx=x+(end-w/2-x)*s;out.push(box('c'+i,cx,46,w-.6,24,fill,String(v),{size:19,flat:true,line:true,r:2}));if(words&&s<.5&&words[i])out.push(text('w'+i,x,24,words[i],7.2,i===0?'green':i===1?'blue':'yellow'));});
 return out;};
const big=(t:string,fill:'sky'|'green'):Picture=>[box('n',80,45,90,48,fill,t,{size:36,line:true})];
const say=(t:string,y=20,z=10):Picture=>[text('say',80,y,t,z)];
const lesson:FlowLesson={
 can:'read and write numbers up to 1000 in words and digits',
 beats:[
  {k:'slide',say:'Slide the cards together. What number appears?',min:0,max:10,start:0,goal:10,pic:v=>[...cards(3,4,2,v/10,['three hundred','forty','two']),...(v===10?say('three hundred and forty-two',75,9):[])],off:()=>'Push the cards all the way together.',after:'300, 40 and 2 stack up to make 342.',hint:'Slide all the way.'},
  {k:'slide',say:'Now try this. Watch the tens place.',min:0,max:10,start:0,goal:10,pic:v=>[...cards(4,0,9,v/10,['four hundred','','nine']),...(v===10?say('four hundred and nine',75,9):[])],off:()=>'Push them right together.',after:'No tens were said, so a 0 stays in the tens place.',hint:'Slide all the way.'},
  {k:'choose',story:'Siti writes “four hundred and nine” as 4009.',say:'Which is the right way?',pic:say('four hundred and nine',48,11),options:[{t:'409',ok:true},{t:'4009',why:'She wrote 400 and then 9. But the 9 slides on top of a 0.'},{t:'490',why:'490 is four hundred and ninety. The 9 is a single one.'}],then:[...cards(4,0,9,1),...say('four hundred and nine',75,9)],after:'409. A number under 1000 has no more than 3 digits.',hint:'Stack the 9 card on the 400 card.'},
  {k:'type',say:'Write six hundred and fifty-three in digits.',pic:say('six hundred and fifty-three',48,10),answer:'653',wrong:{'600503':'Slide the cards together. Do not write them side by side.','60053':'Slide the cards together. It has 3 digits.','635':'Fifty-three: 5 tens and 3 ones.'},then:big('653','green'),after:'6 hundreds, 5 tens, 3 ones: 653.',hint:'Start with the hundreds digit.'},
  {k:'type',say:'Write seven hundred and twelve in digits.',pic:say('seven hundred and twelve',48,10),answer:'712',wrong:{'70012':'12 sits on top of the two zeros.','721':'Twelve is 1 ten and 2 ones.','702':'Twelve has 1 ten in it too.'},then:big('712','green'),after:'Twelve is 1 ten and 2 ones: 712.',hint:'Which two digits make twelve?'},
  {k:'choose',say:'How do you say 560?',pic:big('560','sky'),options:[{t:'five hundred and sixty',ok:true},{t:'five hundred and six',why:'That is 506. Which place is the 6 in here?'},{t:'fifty-six',why:'56 has no hundreds. Look at the 5.'}],then:[...cards(5,6,0,1),...say('five hundred and sixty',75,9)],after:'5 hundreds and 6 tens. No ones, so we say no more.',hint:'The 6 is in the tens place.'},
  {k:'drag',say:'Drag the words into order for 825.',pic:[box('a',28,30,44,16,'sky','twenty-five',{size:7}),box('b',80,30,52,16,'green','eight hundred',{size:7}),box('c',132,30,22,16,'pale','and',{size:8}),box('z0',31,68,54,22,'pale','',{flat:true,line:true}),box('z1',80,68,28,22,'pale','',{flat:true,line:true}),box('z2',129,68,54,22,'pale','',{flat:true,line:true}),text('n',80,13,'825',13)],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Say the hundreds first, then “and”, then the rest.',then:[...cards(8,2,5,1),...say('eight hundred and twenty-five',75,9)],after:'Eight hundred and twenty-five.',hint:'Start with the biggest part.'},
  {k:'choose',say:'Which number is “nine hundred and seventeen”?',pic:say('nine hundred and seventeen',48,10),options:[{t:'917',ok:true},{t:'970',why:'That ends in seventy. We heard seventeen.'},{t:'90017',why:'Stack 17 on the two zeros of 900.'}],then:big('917','green'),after:'Seventeen is 17, so 917.',hint:'Seventeen is 1 ten and 7 ones.'},
  {k:'many',say:'Tap every number with no tens. No “tens word”!',cards:['208','280','600','319','507'],ok:[0,2,4],wrong:{1:'280 says eighty. That is 8 tens.',3:'319 says nineteen. It has 1 ten.'},after:'A 0 in the middle means no tens are said.',hint:'Look at the middle digit.'},
  {k:'type',story:'Uncle’s shop has ticket number two hundred and seventy.',say:'Which digits go on the ticket?',pic:say('two hundred and seventy',48,11),answer:'270',wrong:{'207':'Seventy is 7 tens, so the 7 is in the middle.','20070':'70 slides on top of two zeros.','217':'Seventy, not seventeen.'},after:'270: 2 hundreds, 7 tens, no ones.',hint:'Seventy is 70.'},
 ],
 film:{scenes:[
  {say:'Mei hears a number on the MRT: three hundred and forty-two.',pic:say('three hundred and forty-two',48,11)},
  {say:'It has parts. Three hundred. Forty. And two.',pic:say('three hundred and forty-two',48,11),then:[...say('three hundred and forty-two',14,9),...cards(3,4,2,0,['300','40','2'])]},
  {say:'The smaller cards slide on top of the zeros.',pic:[...say('three hundred and forty-two',14,9),...cards(3,4,2,0)],then:[...say('three hundred and forty-two',14,9),...cards(3,4,2,1)]},
  {say:'Now she hears four hundred and nine. How should she write it?',pic:say('four hundred and nine',48,12),ask:{options:['409','4009','49'],ok:0,no:{1:'That writes four hundred and then nine side by side. Think of the cards.',2:'Then where did the hundred go?'}}},
  {say:'Nine slides onto the last zero of four hundred.',pic:[...say('four hundred and nine',16,10),...cards(4,0,9,0)],then:[...say('four hundred and nine',16,10),...cards(4,0,9,1)]},
  {say:'No tens were said, so zero stays to hold the tens place.',pic:[...say('four hundred and nine',16,10),...cards(4,0,9,1)],then:[...say('four hundred and nine',16,10),...cards(4,0,9,1),text('t',80,75,'0 tens',10,'blue')]},
  {say:'Now you try. Five hundred and seventy. Which is it?',pic:say('five hundred and seventy',48,11),ask:{options:['570','507'],ok:0,no:{1:'That says five hundred and seven. Seventy is seven tens.'}}},
  {say:'Seventy is seven tens, so seven goes in the middle.',pic:[...cards(5,7,0,0,['five hundred','seventy','']),...say('5 hundreds, 7 tens',75,9)],then:[...cards(5,7,0,1),...say('five hundred and seventy',75,9)]},
  {say:'Remember: say the hundreds first, then the tens and ones.',pic:cards(8,6,5,0,['eight hundred','sixty','five']),then:[...cards(8,6,5,1),...say('eight hundred and sixty-five',75,9)]},
 ]},
};
export default lesson;
