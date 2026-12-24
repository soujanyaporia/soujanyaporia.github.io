import {text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,part} from './shared-angles';

/**
 * Angles round a point. The idea: all the way round is 360 degrees, two half turns.
 * What children get wrong: they stop at 180, as if every set of angles sat on a line.
 */
const X=80,Y=45;
const fills:Paint[]=['orange','blue','purple','teal'];
/** Angles of the given sizes, in order, all round a point. */
const round=(sizes:number[],words:string[],start=0,id='r'):Picture=>{let a=start;const out:Picture=[...arms(`${id}l`,X,Y,sizes.map((_,i)=>start+sizes.slice(0,i).reduce((p,q)=>p+q,0)),42)];sizes.forEach((s,i)=>{out.push(...part(`${id}${i}`,X,Y,a,a+s,words[i],{r:13+i*2.5,far:29,fill:fills[i]}));a+=s;});return out;};
const sweep=(v:number):Picture=>[{id:'o',k:'pie',x:80,y:45,r:40,from:0,to:360,fill:'white'},...arms('l',80,45,[0],40),...arms('m',80,45,[v%360],40,'red'),...part('a',80,45,0,v>=360?359.9:v,'',{r:20}),text('n',28,22,`${v}°`,14,'orange'),text('w',132,80,v===180?'half turn':v===360?'full turn':v===90?'quarter turn':' ',8)];
const two=(v:number):Picture=>round([v,360-v],[`${v}°`,`${360-v}°`],0);
const equal=(v:number):Picture=>round([v,v,360-2*v],[`${v}°`,`${v}°`,`${360-2*v}°`],90);
const lesson:FlowLesson={
 can:'find a missing angle where angles meet all round a point',
 beats:[
  {k:'slide',say:'Turn the red arm all the way round.',min:0,max:360,step:30,start:30,goal:360,pic:sweep,off:v=>v===180?'That is only half a turn. Keep turning.':`You have turned ${v}°. Keep going.`,after:'Two half turns: 180° + 180° = 360°.',hint:'Slide until the arm is back where it began.'},
  {k:'slide',say:'Make the orange angle 100°. Watch the blue one.',min:40,max:320,step:20,start:200,goal:100,pic:two,off:v=>`Orange is ${v}°. Make it 100°.`,after:'Orange 100° and blue 260° fill the full turn of 360°.',hint:'Keep an eye on the orange number.'},
  {k:'choose',story:'Ali sees 150°, 100° and x round a point. He says x = 180° − 150°.',say:'What should he do?',pic:round([150,100,110],['150°','100°','x']),options:[{t:'Start from 360° and take both',ok:true},{t:'He is right, use 180°',why:'150° and 100° are already more than 180°.'},{t:'Add 150° and 100°',why:'That gives the two known angles together, not x.'}],then:round([150,100,110],['150°','100°','110°']),after:'x = 360° − 150° − 100° = 110°.',hint:'The angles go all the way round.'},
  {k:'type',say:'Find x.',pic:round([80,280],['80°','x']),answer:'280',wrong:{'100':'That uses a straight line. x goes much further round.','80':'x is the big outside angle.'},then:round([80,280],['80°','280°']),after:'x = 360° − 80° = 280°.',hint:'x and 80° make a full turn.'},
  {k:'type',say:'Three angles round a point. Find x.',pic:round([120,140,100],['120°','140°','x']),answer:'100',wrong:{'260':'That is the two known angles added. Take them from 360°.','240':'Take away 140° too.'},then:round([120,140,100],['120°','140°','100°']),after:'360° − 120° − 140° = 100°.',hint:'All three fill 360°.'},
  {k:'choose',say:'Which set of angles fits exactly round a point?',pic:round([130,110,120],['','','']),options:[{t:'130°, 110°, 120°',ok:true},{t:'90°, 90°, 90°',why:'Those make 270°. There would be a quarter turn left.'},{t:'60°, 60°, 60°',why:'Those make only 180°, half the way round.'}],then:round([130,110,120],['130°','110°','120°']),after:'130° + 110° + 120° = 360°.',hint:'Add each set. Which reaches 360?'},
  {k:'slide',say:'Make all three angles equal.',min:40,max:160,step:10,start:60,goal:120,pic:equal,off:v=>v<120?'The third angle is still the biggest. Open the others more.':'The third angle is now the smallest. Slide back.',after:'360° ÷ 3 = 120°. Three equal shares of a full turn.',hint:'Share 360° into 3.'},
  {k:'type',story:'Mei cuts a round pizza into 3 slices. Two have tips of 100° and 140°.',say:'What is the tip of the third slice?',pic:[{id:'p0',k:'pie',x:80,y:45,r:40,from:0,to:100,fill:'yellow'},{id:'p1',k:'pie',x:80,y:45,r:40,from:100,to:240,fill:'orange'},{id:'p2',k:'pie',x:80,y:45,r:40,from:240,to:360,fill:'white'},text('a',101,36,'100°',8),text('b',86,71,'140°',8),text('c',60,35,'?',11)],answer:'120',wrong:{'240':'That is the two tips added. Now take from 360°.','60':'Check the sum: 360 take away 240.'},after:'360° − 100° − 140° = 120°.',hint:'The tips meet all round the middle.'},
  {k:'choose',story:'A clock hand starts at 12 and stops at 9, turning clockwise.',say:'How many degrees has it turned?',pic:[{id:'f',k:'pie',x:80,y:45,r:40,from:0,to:360,fill:'white'},{id:'s',k:'pie',x:80,y:45,r:22,from:0,to:270,fill:'yellow'},...arms('h',80,45,[90],34,'grey'),...arms('g',80,45,[180],30,'red'),text('t',80,14,'12',8),text('n',35,48,'9',8)],options:[{t:'270°',ok:true},{t:'90°',why:'90° is the short way back. Which way did it turn?'},{t:'180°',why:'180° would stop at 6.'}],after:'Three quarter turns: 3 × 90° = 270°.',hint:'Count the quarter turns from 12.'},
 ],
 film:{scenes:[
  {say:'A lighthouse beam starts to turn.',pic:sweep(0),then:sweep(90)},
  {say:'Half way round, it has turned one hundred and eighty degrees.',pic:sweep(90),then:sweep(180)},
  {say:'It keeps going. How many degrees is the whole way round?',pic:sweep(180),ask:{options:['Three hundred and sixty','Two hundred','One hundred and eighty'],ok:0,no:{1:'The other half is just as big as the first half.',2:'That was only half way.'}}},
  {say:'Two half turns make a full turn of three hundred and sixty degrees.',pic:sweep(180),then:sweep(360)},
  {say:'Cut the full turn into three angles. Together they still fill it.',pic:round([150,100,110],['','','']),then:round([150,100,110],['150°','100°','?'])},
  {say:'What is the missing one?',pic:round([150,100,110],['150°','100°','?']),ask:{options:['Thirty','One hundred and ten'],ok:1,no:{0:'Thirty takes you to half a turn only. These go all the way round.'}}},
  {say:'Three hundred and sixty, take away both, leaves one hundred and ten.',pic:round([150,100,110],['150°','100°','?']),then:round([150,100,110],['150°','100°','110°'])},
  {say:'Angles round a point make three hundred and sixty degrees.',pic:round([90,90,90,90],['90°','90°','90°','90°']),then:round([60,120,100,80],['60°','120°','100°','80°'])},
 ]},
};
export default lesson;
