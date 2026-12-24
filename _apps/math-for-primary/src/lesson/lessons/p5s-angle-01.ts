import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,part,sq} from './shared-angles';

/**
 * Angles on a line. The idea: a half turn is 180 degrees, however it is shared out.
 * What children get wrong: they take from 360, or call any two neighbouring angles a straight line.
 */
const X=80,Y=62;
const split=(v:number,a=`${v}°`,b=`${180-v}°`,len=58):Picture=>[...arms('l',X,Y,[0,180],len+8),...arms('m',X,Y,[v],len-4,'red'),...part('a',X,Y,0,v,a,{r:15,far:v<45?36:25}),...part('b',X,Y,v,180,b,{r:21,far:v>135?36:31,fill:'blue'})];
const sum=(v:number):Picture=>[...split(v),text('s',80,80,`${v}° + ${180-v}° = 180°`,9)];
const three=(x:string):Picture=>[...arms('l',X,Y,[0,180],70),...arms('m',X,Y,[50,120],56,'red'),...part('a',X,Y,0,50,'50°',{far:30}),...part('b',X,Y,50,120,x,{r:20,far:30,fill:'purple'}),...part('c',X,Y,120,180,'60°',{far:30,fill:'blue'})];
const notLine=(on:boolean):Picture=>[...arms('l',62,66,[0,150],54),...arms('m',62,66,[70],48,'red'),...part('a',62,66,0,70,'70°',{r:14,far:26}),...part('b',62,66,70,150,'80°',{r:19,far:31,fill:'blue'}),...(on?[{id:'d',k:'line' as const,x:62,y:66,x2:8,y2:66,fill:'grey' as const,w:1.2,dash:true},text('t',132,30,'150°',11,'red')]:[])];
const corner=(x:string):Picture=>[...arms('l',46,74,[0,90],64),...arms('m',46,74,[35],62,'red'),sq('s',46,74,0,9),...part('a',46,74,0,35,'35°',{r:24,far:40}),...part('b',46,74,35,90,x,{r:18,far:34,fill:'blue'})];
const lesson:FlowLesson={
 can:'find a missing angle on a straight line',
 beats:[
  {k:'slide',say:'Slide the red arm. Watch the two angles change.',min:20,max:160,step:10,start:40,goal:120,pic:sum,off:v=>`The orange angle is ${v}°. Make it 120°.`,after:'As one grows, the other shrinks. Together they stay 180°.',hint:'Stop when the orange angle says 120°.'},
  {k:'slide',say:'Make the two angles equal.',min:20,max:160,step:10,start:130,goal:90,pic:sum,off:v=>v>90?'Orange is bigger than blue. Slide back.':'Blue is bigger. Slide forward.',after:'Half of 180° is 90°. Each one is a right angle.',hint:'Share 180° into two equal parts.'},
  {k:'choose',story:'Lina has 110° and x on a straight line. She writes x = 360° − 110° = 250°.',say:'What went wrong?',pic:split(110,'110°','x'),options:[{t:'A straight line is 180°',ok:true},{t:'She should add instead',why:'Adding gives 470°. The two angles fit inside a half turn.'},{t:'Nothing is wrong',why:'x looks narrower than a square corner. Can it be 250°?'}],then:sum(110),after:'180° − 110° = 70°. A straight line is half a turn.',hint:'How much is a half turn?'},
  {k:'type',say:'Find x.',pic:split(40,'40°','x'),answer:'140',wrong:{'320':'That is from a full turn. This is only a straight line.','50':'That would fill a square corner, not a straight line.'},then:sum(40),after:'x = 180° − 40° = 140°.',hint:'The two angles make 180°.'},
  {k:'type',say:'Three angles on one line. Find x.',pic:three('x'),answer:'70',wrong:{'130':'Take away both known angles, not just one.','120':'That takes away only 60°.','250':'Use 180° for a line, not 360°.'},then:three('70°'),after:'x = 180° − 50° − 60° = 70°.',hint:'All three fit on the line.'},
  {k:'choose',say:'Do 70° and 80° make a straight line?',pic:notLine(false),options:[{t:'No, they make only 150°',ok:true},{t:'Yes, they sit side by side',why:'Side by side is not enough. Add them up.'},{t:'Yes, any two angles do',why:'Try 10° and 20°. Do they flatten into a line?'}],then:notLine(true),after:'Only angles that total 180° make a straight line.',hint:'Add 70 and 80.'},
  {k:'tap',say:'Tap the angle that makes a straight line with the 115°.',pic:[...arms('l',80,50,[0,180],70),...arms('m',80,50,[65],36,'red'),...part('a',80,50,65,180,'115°',{r:16,far:28,fill:'blue'}),...['55°','65°','75°'].flatMap((t,i)=>[{id:`c${i}`,k:'box' as const,x:40+i*40,y:74,w:30,h:16,fill:'white' as const,t,size:9,line:true}])],hit:['c0','c1','c2'],ok:['c1'],wrong:{c0:'115° and 55° make 170°. That falls short of a line.',c2:'115° and 75° make 190°. That is too much.'},then:sum(65),after:'115° + 65° = 180°.',hint:'What adds to 115 to make 180?'},
  {k:'type',say:'This corner is square. Find x.',pic:corner('x'),answer:'55',wrong:{'145':'The corner is square, so the whole is 90°, not 180°.','65':'Check the subtraction: 90 take away 35.'},then:corner('55°'),after:'A square corner holds 90°: 90° − 35° = 55°.',hint:'Is this a line or a square corner?'},
  {k:'type',story:'A barrier at an East Coast Park car park lifts 75° from the flat road.',say:'What angle is on the other side of the pole?',pic:[...arms('l',80,72,[0,180],68,'grey'),...arms('m',80,72,[75],64,'red'),...part('a',80,72,0,75,'75°',{r:17,far:30}),...part('b',80,72,75,180,'?',{r:22,far:33,fill:'blue'})],answer:'105',wrong:{'15':'That goes to a square corner. The road is a straight line.','285':'The road is a line: 180°.'},then:sum(75),after:'180° − 75° = 105°.',hint:'The road is a straight line.'},
 ],
 film:{scenes:[
  {say:'Jun opens a folding fan until it lies completely flat.',pic:[...arms('l',X,Y,[0,180],70),...arms('m',X,Y,[10],62,'red')],then:[...arms('l',X,Y,[0,180],70),...arms('m',X,Y,[180],62,'red'),...part('a',X,Y,0,179.9,'',{r:24}),text('n',80,26,'half turn',10,'orange')]},
  {say:'A flat line is half a turn. That is one hundred and eighty degrees.',pic:[...arms('l',X,Y,[0,180],70),...part('a',X,Y,0,179.9,'',{r:24}),text('n',80,26,'half turn',10,'orange')],then:[...arms('l',X,Y,[0,180],70),...part('a',X,Y,0,179.9,'',{r:24}),text('n',80,28,'180°',13,'orange')]},
  {say:'Now one stick splits it. One side is sixty degrees.',pic:split(90,'',''),then:split(60,'60°','?')},
  {say:'What is the other side?',pic:split(60,'60°','?'),ask:{options:['One hundred and twenty','Three hundred','Thirty'],ok:0,no:{1:'That takes away from a full turn. This is half a turn.',2:'Sixty and thirty only fill a square corner.'}}},
  {say:'The two parts share one hundred and eighty. So it is one hundred and twenty.',pic:split(60,'60°','?'),then:sum(60)},
  {say:'Move the stick. One angle grows, the other shrinks, the total stays.',pic:sum(60),then:sum(140)},
  {say:'Here are two angles side by side, seventy and eighty. Is this a straight line?',pic:notLine(false),ask:{options:['Yes','No'],ok:1,no:{0:'Add seventy and eighty. Do you reach one hundred and eighty?'}}},
  {say:'No. Together they are only one hundred and fifty.',pic:notLine(false),then:notLine(true)},
  {say:'Angles on a straight line make one hundred and eighty degrees.',pic:sum(100),then:sum(70)},
 ]},
};
export default lesson;
