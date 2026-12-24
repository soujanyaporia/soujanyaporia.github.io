import {box,frac,line,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {digits,heads,square,type Chart} from './shared-decimals';

/**
 * Decimals into fractions. The idea: the last place names the bottom number (tenths, hundredths), then group to make it simpler.
 * What children get wrong: 0.06 written as 6/10, because the 0 that moves the 6 to hundredths is ignored.
 */
/** Ten strips, six coloured, tied into groups of `g` strips. */
const group=(on:number,g:number):Picture=>[...strip('s',14,42,132,28,10,on,'orange'),...Array.from({length:10/g-1},(_,i)=>line(`k${i}`,14+13.2*g*(i+1),24,14+13.2*g*(i+1),60,'ink',{w:1.6})),frac('f',80,75,on/g,10/g,9)];
const C:Chart={from:0,to:-2,w:34};
const chart=(n:string,hot?:number):Picture=>[...heads(C,hot),...digits(C,n)];
const hund=(n:number,top:string|number,bottom:number,label=''):Picture=>[...square('s',20,9,72,n,100,'orange'),frac('f',126,45,top,bottom,17),...(label?[text('lab',126,82,label,9,'blue')]:[])];
const eq=(a:string,n:number,d:number,n2?:number,d2?:number):Picture=>{const x=d2?0:25;return [text('a',28+x,52,a,20,'blue'),text('e',62+x,51,'=',16),frac('f',88+x,45,n,d,17),...(d2?[text('e2',113,51,'=',16),frac('g',138,45,n2!,d2,17)]:[])];};
const lesson:FlowLesson={
 can:'write a decimal as a fraction in its simplest form',
 beats:[
  {k:'slide',say:'0.6 is 6 tenths. Slide to tie the strips in twos.',min:1,max:2,start:1,goal:2,pic:v=>group(6,v),off:()=>'Slide to group the strips.',after:'6/10 is the same as 3 groups out of 5: 3/5.',hint:'Slide all the way.'},
  {k:'slide',say:'Now colour 0.07 on this hundred square.',min:0,max:80,start:20,goal:7,pic:v=>[...square('s',42,7,76,v,100,'orange')],off:v=>`That is ${v} hundredths. We want 7.`,then:hund(7,7,100),after:'0.07 is 7 hundredths: 7/100. Not 7 tenths.',hint:'7 tiny squares.'},
  {k:'choose',say:'Which fraction is 0.9?',pic:chart('0.9'),options:[{t:'9/10',ok:true},{t:'9/100',why:'The 9 is in the first place after the point.'},{t:'9/1',why:'That is 9 wholes.'}],then:chart('0.9',-1),after:'The last digit is in the tenths column, so the bottom is 10.',hint:'Which column is the 9 in?'},
  {k:'choose',story:'Hana writes 0.06 = 6/10 = 3/5.',say:'What did she miss?',pic:chart('0.06'),options:[{t:'The 6 is in hundredths',ok:true},{t:'6/10 is not 3/5',why:'6/10 really is 3/5. The slip came earlier.'},{t:'Nothing is wrong',why:'Look which column the 6 is in.'}],then:hund(6,6,100,'= 3/50'),after:'0.06 = 6/100 = 3/50.',hint:'Count the places after the point.'},
  {k:'type',say:'0.4 = ?/5',pic:group(4,1).filter(s=>s.id!=='f'),answer:'2',wrong:{'4':'4 is out of 10. We want out of 5.','8':'Tie the strips in twos and count the orange groups.'},then:group(4,2),after:'4/10 = 2/5.',hint:'Tie the strips in twos.'},
  {k:'type',say:'Write 0.25 as a fraction in its simplest form.',pic:square('s',42,7,76,25,100,'orange'),answer:'1/4',wrong:{'25/10':'The 5 is in the hundredths place, so the bottom is 100.','2/5':'25 hundredths is not 40 hundredths.'},then:hund(25,1,4,'25/100 = 1/4'),after:'25/100 = 1/4. Divide top and bottom by 25.',hint:'Start with 25/100, then divide by 25.'},
  {k:'type',say:'Write 0.8 as a fraction in its simplest form.',pic:chart('0.8'),answer:'4/5',wrong:{'8/100':'The 8 is in the tenths column.','1/8':'0.8 is 8 tenths, not 1 eighth.'},then:eq('0.8',8,10,4,5),after:'8/10 = 4/5.',hint:'8/10, then divide by 2.'},
  {k:'type',say:'Write 0.44 in its simplest form.',pic:chart('0.44'),answer:'11/25',wrong:{'44/10':'The last 4 is in the hundredths column.','22/5':'Start with 44/100, not 44/10.'},then:eq('0.44',44,100,11,25),after:'44/100 ÷ 4 on top and bottom = 11/25.',hint:'Start with 44/100.'},
  {k:'many',say:'Tap every fraction that equals 0.4.',cards:['4/10','2/5','4/100','40/100','1/4'],ok:[0,1,3],wrong:{2:'4 hundredths is 0.04.',4:'1/4 is 0.25.'},after:'4/10, 2/5 and 40/100 are all 0.4.',hint:'0.4 is 4 tenths, or 40 hundredths.'},
  {k:'drag',say:'Drag each fraction under its decimal.',pic:[text('a',44,30,'0.2',18,'blue'),text('b',116,30,'0.02',18,'blue'),box('za',44,68,44,30,'pale','',{flat:true,line:true}),box('zb',116,68,44,30,'pale','',{flat:true,line:true}),box('p',80,26,22,24,'yellow','1/50',{size:9}),box('q',80,62,22,24,'yellow','1/5',{size:9})],move:['p','q'],into:{za:['q'],zb:['p']},wrong:'Count the places: tenths or hundredths?',after:'0.2 = 2/10 = 1/5. 0.02 = 2/100 = 1/50.',hint:'Start with 2/10 and 2/100.'},
  {k:'type',story:'A jug holds 1.5 litres of syrup.',say:'Write the 0.5 part as a fraction, simplest form.',pic:chart('1.5'),answer:'1/2',wrong:{'5/100':'The 5 is in tenths.','5/1':'0.5 is less than 1 whole.'},then:[...strip('j',30,45,100,24,2,1,'orange'),text('a',80,76,'0.5 litre is half a litre',10,'blue')],after:'0.5 = 5/10 = 1/2, so 1.5 litres is 1 and 1/2 litres.',hint:'5 tenths, then simplify.'},
 ],
 film:{scenes:[
  {say:'Mei reads zero point six on a jug. Ravi only knows fractions. Can we help him?',pic:[text('a',80,62,'0.6',52,'blue')]},
  {say:'The six sits in the tenths column, so it is six tenths.',pic:chart('0.6'),then:chart('0.6',-1)},
  {say:'Six tenths is six orange strips out of ten.',pic:group(6,1).filter(s=>s.id!=='f'),then:group(6,1)},
  {say:'Can we say this with fewer, bigger pieces? What if we tie them in twos?',pic:group(6,1),ask:{options:['3 out of 5','6 out of 5','3 out of 10'],ok:0,no:{1:'Tying strips together makes fewer pieces, fewer coloured too.',2:'When strips are tied, the number of pieces changes as well.'}}},
  {say:'Three out of five. Same amount, simpler fraction: three fifths.',pic:group(6,1),then:group(6,2)},
  {say:'Now try zero point zero six. Where is the six this time?',pic:chart('0.06'),ask:{options:['Hundredths','Tenths'],ok:0,no:{1:'Look, the zero is in the tenths column.'}}},
  {say:'Hundredths! So it is six hundredths, not six tenths.',pic:chart('0.06'),then:chart('0.06',-2)},
  {say:'Six tiny squares out of a hundred. Halve top and bottom: three fiftieths.',pic:hund(6,6,100),then:hund(6,3,50)},
  {say:'Remember: the last place gives the bottom number. Then simplify.',pic:eq('0.6',6,10),then:eq('0.6',6,10,3,5)},
 ]},
};
export default lesson;
