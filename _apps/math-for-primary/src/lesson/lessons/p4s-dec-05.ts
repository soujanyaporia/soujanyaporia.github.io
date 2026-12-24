import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square,sum} from './shared-decimals';

/**
 * Decimals in columns. The idea: the point never moves, so every digit drops into its own column; an empty column takes a 0.
 * What children get wrong: lining up the right-hand ends, so 4.5 + 0.32 comes out as 0.77.
 */
const work=(a:string,b:string,op:'+'|'−',ans='',right=false):Picture=>sum(a,b,op,ans,{right,y:24});
/** The sum with the bottom number pushed sideways by `k` columns, and its points marked. */
const push=(k:number):Picture=>[line('guide',80,6,80,62,k===0?'green':'red',{dash:true,w:.7}),...work('4.5','0.32','+').map(s=>/^b/.test(s.id)?{...s,x:s.x+k*12}:s.id==='op'?{...s,x:s.x-12}:s.k==='line'&&s.id==='rule'?{...s,x:s.x-12}:s)];
const adding=(v:number):Picture=>[...square('s',16,7,76,50+v,100,i=>i<50?'blue':'orange'),text('a',127,34,'0.5',16,'blue'),text('b',127,56,`+ ${(v/100).toFixed(2)}`,16,'orange')];
const kai=(right:boolean,ans=''):Picture=>work(right?'4.5':'4.50','0.32','+',ans,right);
const lesson:FlowLesson={
 can:'add and subtract decimals in columns, with every place lined up',
 beats:[
  {k:'slide',say:'Slide the bottom number until the points line up.',min:0,max:2,start:0,goal:1,pic:v=>push(v-1),off:v=>v<1?'The points are not in one line yet.':'Too far. Go back.',after:'Now tenths sit under tenths. The 5 and the 3 are both tenths.',hint:'Put the bottom point on the dashed line.'},
  {k:'slide',say:'0.5 is coloured. Colour 0.27 more.',min:0,max:50,start:5,goal:27,pic:adding,off:v=>`That adds ${(v/100).toFixed(2)}. We want 0.27.`,then:[...square('s',16,7,76,77,100,i=>i<50?'blue':'orange'),text('a',127,48,'0.77',20)],after:'0.50 + 0.27 = 0.77. A 0 on the end lets the places match.',hint:'2 whole strips and 7 tiny squares.'},
  {k:'choose',story:'Kai adds 4.5 + 0.32. He lines up the last digits and gets 0.77.',say:'What went wrong?',pic:kai(true,'0.77'),options:[{t:'His points are not lined up',ok:true},{t:'He should take away',why:'The question says add. Look at where each digit sits.'},{t:'Nothing is wrong',why:'4.5 is more than 4. Can the total be less than 1?'}],then:kai(false,'4.82'),after:'Line up the points and fill the gap with 0: 4.82.',hint:'Should the answer be more than 4?'},
  {k:'tap',say:'6.8 − 2.35. Tap the gap that needs a 0.',pic:[...work('6.8 ','2.35','−'),box('g',104,19,11,16,'pale','',{flat:true,line:true}),box('h',56,19,11,16,'pale','',{flat:true,line:true})],hit:['g','h'],ok:['g'],wrong:'A 0 in front changes nothing here. Look at the hundredths column.',then:work('6.80','2.35','−'),after:'6.8 is 6.80, so there are 0 hundredths to start with.',hint:'Which column has a digit below but nothing above?'},
  {k:'type',say:'Now work out 6.8 − 2.35.',pic:work('6.80','2.35','−'),answer:'4.45',wrong:{'4.55':'You cannot take 5 from 0. Swap 1 tenth for 10 hundredths.','1.67':'Line up the points, not the last digits.'},then:work('6.80','2.35','−','4.45'),after:'One tenth became 10 hundredths: 4.45.',hint:'Swap a tenth, then take away.'},
  {k:'type',say:'Work out 12 − 4.65.',pic:work('12.00','4.65','−'),answer:'7.35',wrong:{'8.65':'The 65 hundredths must be taken from one of the ones.','8.35':'One of the ones was swapped, so there is 1 less.'},then:work('12.00','4.65','−','7.35'),after:'12 is 12.00. The answer is 7.35.',hint:'Check by adding 4.65 back.'},
  {k:'choose',say:'About how big is 3.98 + 5.03?',pic:[text('a',80,52,'3.98 + 5.03',24)],options:[{t:'About 9',ok:true},{t:'About 90',why:'3.98 is close to 4, not 40.'},{t:'About 0.9',why:'Each number alone is more than 3.'}],after:'4 and 5 make 9. Estimate first, then you can spot slips.',hint:'Round each number to a whole.'},
  {k:'type',say:'Work out 0.9 + 0.48.',pic:work('0.90','0.48','+'),answer:'1.38',wrong:{'0.57':'0.9 is 9 tenths. Put it in the tenths column.','0.138':'13 tenths make 1 whole and 3 tenths.'},then:work('0.90','0.48','+','1.38'),after:'13 tenths is 1 one and 3 tenths: 1.38.',hint:'0.9 is 0.90.'},
  {k:'type',say:'Work out 7.04 + 12.6.',pic:work('7.04','12.60','+'),answer:'19.64',wrong:{'8.30':'12.6 has 1 ten. Start from the point.','19.10':'The 0 in 7.04 is 0 tenths. The 6 is 6 tenths.'},then:work('7.04','12.60','+','19.64'),after:'Every place stays in its column: 19.64.',hint:'12.6 is 12.60.'},
  {k:'type',story:'Siti has a ribbon 2.5 m long. She cuts off 0.75 m.',say:'How long is the ribbon now, in metres?',pic:[box('r',80,44,130,12,'pink',undefined,{flat:true}),box('cut',125.5,44,39,12,'white',undefined,{flat:true,line:true}),line('s',106,30,106,58,'ink',{dash:true}),text('a',80,24,'2.5 m',11),text('c',125.5,66,'0.75 m',10)],answer:'1.75',unit:'m',wrong:{'3.25':'She cuts it off, so take away.','2.25':'0.75 is more than 0.5, so less than 2 is left.'},then:work('2.50','0.75','−','1.75'),after:'2.50 − 0.75 = 1.75 m.',hint:'2.5 is 2.50.'},
 ],
 film:{scenes:[
  {say:'Jun adds four point five and zero point three two. He gets zero point seven seven.',pic:kai(true),then:kai(true,'0.77')},
  {say:'But he started with more than four. Can the total be less than one?',pic:kai(true,'0.77'),ask:{options:['No, it must be more than 4','Yes, it can'],ok:0,no:{1:'Adding never makes a number smaller here. You start with over four.'}}},
  {say:'He lined up the ends. So point is not under point, and places are mixed up.',pic:push(-1),then:push(-1)},
  {say:'Slide the bottom number along, until point sits under point.',pic:push(-1),then:push(0)},
  {say:'Now there is a gap after the five. What can we put there?',pic:push(0),ask:{options:['A zero','A one','Nothing can go there'],ok:0,no:{1:'A one would add a hundredth that is not there.',2:'Something can hold the place without changing the value.'}}},
  {say:'A zero! Four point five and four point five zero are the same amount.',pic:push(0),then:kai(false)},
  {say:'Add each column, from the right. The answer is four point eight two.',pic:kai(false),then:kai(false,'4.82')},
  {say:'Taking away is the same. Six point eight becomes six point eight zero.',pic:work('6.8 ','2.35','−'),then:work('6.80','2.35','−','4.45')},
  {say:'Remember: points in one line, and zeros in the gaps.',pic:kai(false,'4.82'),then:[...kai(false,'4.82'),line('guide',80,6,80,78,'green',{dash:true,w:.7})]},
 ]},
};
export default lesson;
