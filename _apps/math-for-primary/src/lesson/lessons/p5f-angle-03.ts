import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,cross,part} from './shared-angles';

/**
 * Three angle rules. The idea: look at what the angles make together: a line, a full turn or a crossing.
 * What children get wrong: they use one rule for everything, such as 180 round a point or opposite angles adding.
 */
const X=80,Y=62;
const line=(v:number,a=`${v}°`,b=`${180-v}°`):Picture=>[...arms('l',X,Y,[0,180],66),...arms('m',X,Y,[v],52,'red'),...part('a',X,Y,0,v,a,{r:14,far:v<50?34:25}),...part('b',X,Y,v,180,b,{r:19,far:v>130?36:30,fill:'blue'})];
const point=(a:number,b:number,w:string[]):Picture=>[...arms('r',80,45,[0,a,a+b],38),...part('a',80,45,0,a,w[0],{r:13,far:28}),...part('b',80,45,a,a+b,w[1],{r:16,far:29,fill:'blue'}),...part('c',80,45,a+b,360,w[2],{r:19,far:31,fill:'purple'})];
/** The three rules as cards, with one lit. */
const rules=(hot=-1):Picture=>[...['line 180°','turn 360°','crossing: equal'].map((t,i)=>box(`k${i}`,28+i*52,80,50,15,hot===i?'yellow':'white',t,{size:5.8,line:true}))];
const withRules=(p:Picture,hot=-1):Picture=>[...p.map(s=>({...s,y:s.y-10,...('y2' in s?{y2:s.y2-10}:{})}) as Picture[number]),...rules(hot)];
const lesson:FlowLesson={
 can:'choose the line, turn or crossing rule to find a missing angle',
 beats:[
  {k:'slide',say:'Turn the arm until the blue angle is 135°.',min:20,max:160,step:5,start:100,goal:45,pic:v=>line(v),off:v=>`Blue is ${180-v}°. Make it 135°.`,after:'On a line the two angles make 180°: 45° + 135°.',hint:'The other angle must make up 180°.'},
  {k:'slide',say:'Make the purple angle 100° round this point.',min:40,max:200,step:10,start:80,goal:160,pic:v=>point(100,v,['100°',`${v}°`,`${260-v}°`]),off:v=>`Purple is ${260-v}°. Make it 100°.`,after:'Round a point they make 360°: 100° + 160° + 100°.',hint:'Blue must use up what is left of 360°.'},
  {k:'tap',say:'Which rule fits this picture?',pic:withRules(cross(80,45,-25,50,['50°','','x',''],40)),hit:['k0','k1','k2'],ok:['k2'],wrong:{k0:'50° and x do not sit side by side on one line.',k1:'50° and x are not all the angles round the point.'},then:withRules(cross(80,45,-25,50,['50°','','50°',''],40),2),after:'Two lines cross, and x faces 50°. So x = 50°.',hint:'Where is x compared with 50°?'},
  {k:'tap',say:'And which rule fits this one?',pic:withRules(point(140,120,['140°','120°','x'])),hit:['k0','k1','k2'],ok:['k1'],wrong:{k0:'140° and 120° are already more than 180°.',k2:'There are no two straight lines crossing here.'},then:withRules(point(140,120,['140°','120°','100°']),1),after:'All round a point: 360° − 140° − 120° = 100°.',hint:'The angles go all the way round.'},
  {k:'type',say:'Find x.',pic:line(65,'65°','x'),answer:'115',wrong:{'295':'These sit on a line, so use 180°.','25':'That fills a square corner. This is a line.'},then:line(65),after:'x = 180° − 65° = 115°.',hint:'It is a straight line.'},
  {k:'choose',story:'Kumar works out the angle opposite 40° as 180° − 40° = 140°.',say:'What is wrong?',pic:cross(80,45,-20,40,['40°','','x','']),options:[{t:'Opposite angles are equal',ok:true},{t:'He should use 360°',why:'360° − 40° is even bigger. Look at how narrow x is.'},{t:'Nothing is wrong',why:'x is as narrow as the 40°. Can it be 140°?'}],then:cross(80,45,-20,40,['40°','140°','40°','']),after:'x = 40°. The 140° is the angle beside it.',hint:'Does x sit beside 40°, or face it?'},
  {k:'type',say:'Find y round this point.',pic:point(90,150,['90°','150°','y']),answer:'120',wrong:{'240':'That is 90 + 150. Now take it from 360°.','300':'Take away both known angles.'},then:point(90,150,['90°','150°','120°']),after:'y = 360° − 90° − 150° = 120°.',hint:'A full turn is 360°.'},
  {k:'many',say:'Tap every pair that makes a straight line.',cards:['100° and 80°','60° and 60°','145° and 35°','90° and 270°'],ok:[0,2],wrong:{1:'60° and 60° make only 120°.',3:'Those make 360°, a full turn.'},after:'A line needs exactly 180°.',hint:'Add each pair.'},
  {k:'type',story:'A ceiling fan has 3 blades spaced equally round its centre.',say:'What is the angle between two blades?',pic:[...arms('f',80,45,[90,210,330],40,'grey'),...part('a',80,45,90,210,'?',{r:14,far:26})],answer:'120',wrong:{'60':'That shares 180°. The blades go all round.','90':'There are 3 equal gaps, not 4.'},then:[...arms('f',80,45,[90,210,330],40,'grey'),...part('a',80,45,90,210,'120°',{r:14,far:28}),...part('b',80,45,210,330,'120°',{r:14,far:26,fill:'blue'}),...part('c',80,45,330,450,'120°',{r:14,far:28,fill:'purple'})],after:'360° ÷ 3 = 120°.',hint:'All round is 360°.'},
 ],
 film:{scenes:[
  {say:'Three kinds of picture, three rules. Look at what the angles make.',pic:withRules(line(70,'',''))},
  {say:'Angles side by side on a straight line make one hundred and eighty degrees.',pic:withRules(line(70,'70°','?'),0),then:withRules(line(70),0)},
  {say:'Angles all round a point make three hundred and sixty degrees.',pic:withRules(point(120,100,['','','']),1),then:withRules(point(120,100,['120°','100°','140°']),1)},
  {say:'Two straight lines cross. One angle is eighty. What is opposite?',pic:withRules(cross(80,45,-40,80,['80°','','?',''],40)),ask:{options:['Eighty','One hundred'],ok:0,no:{1:'One hundred is the neighbour beside it.'}}},
  {say:'Eighty. Opposite angles are equal.',pic:withRules(cross(80,45,-40,80,['80°','','?',''],40)),then:withRules(cross(80,45,-40,80,['80°','','80°',''],40),2)},
  {say:'Now one hundred and seventy and one hundred and ten sit round a point. Which rule?',pic:withRules(point(170,110,['170°','110°','?'])),ask:{options:['A full turn','A straight line'],ok:0,no:{1:'They are already more than half a turn.'}}},
  {say:'A full turn. The last angle is eighty degrees.',pic:withRules(point(170,110,['170°','110°','?'])),then:withRules(point(170,110,['170°','110°','80°']),1)},
  {say:'Line, one hundred and eighty. Turn, three hundred and sixty. Opposite, equal.',pic:withRules(line(90,'90°','90°')),then:withRules(cross(80,45,-30,60,['60°','120°','60°','120°'],40),2)},
 ]},
};
export default lesson;
