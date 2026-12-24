import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {arms,cross,part} from './shared-angles';

/**
 * Opposite angles. The idea: each of the two opposite angles fills a straight line with the same neighbour, so they match.
 * What children get wrong: they think opposite angles add to 180, or swap opposite with neighbour.
 */
const scissors=(v:number,w:string[]=[`${v}°`,`${180-v}°`,`${v}°`,`${180-v}°`]):Picture=>cross(80,45,-v/2,v,w);
/** Only the named openings are marked. */
const only=(v:number,w:string[]):Picture=>cross(80,45,-v/2,v,w);
/** A line lit up to show a straight angle: the two angles that share it. */
const pair=(n:number):Picture=>[...only(50,n===1?['50°','130°','','']:['','130°','?','']),text('s',80,87,n===1?'50° + 130° = 180°':'130° + ? = 180°',8)];
const tiles=(words:string[]):Picture=>words.map((t,i)=>({id:`c${i}`,k:'box' as const,x:30+i*50,y:80,w:36,h:15,fill:'white' as const,t,size:8,line:true}));
const chalk=(a:string,b:string,c:string,d:string):Picture=>cross(80,45,10,70,[a,b,c,d],44);
const lesson:FlowLesson={
 can:'find the angles where two straight lines cross',
 beats:[
  {k:'slide',say:'Open the scissors. Watch the two orange angles.',min:20,max:160,step:10,start:30,goal:80,pic:v=>scissors(v),off:v=>`The orange angle reads ${v}°. Open to 80°.`,after:'The two angles facing each other always match.',hint:'Keep sliding until orange reads 80°.'},
  {k:'slide',say:'Now make all four angles equal.',min:20,max:160,step:10,start:140,goal:90,pic:v=>scissors(v),off:v=>v>90?'Orange is bigger than blue. Close a little.':'Blue is bigger. Open a little.',after:'At 90° the lines are perpendicular and all four match.',hint:'Four equal angles share 360°.'},
  {k:'watch',say:'Why do they match? Look at one straight line.',pic:pair(1),then:pair(2),after:'Both 50° and ? fill a line with 130°. So ? is 50°.'},
  {k:'choose',story:'Ravi says the angle opposite 40° is 140°, because opposite angles add to 180°.',say:'What should Ravi know?',pic:only(40,['40°','','x','']),options:[{t:'Opposite angles are equal',ok:true},{t:'He is right',why:'Look at the picture. Is x wide, like 140°, or narrow like 40°?'},{t:'Opposite angles make 90°',why:'At a crossing the opposite ones are the same size.'}],then:only(40,['40°','140°','40°','']),after:'x = 40°. It is the neighbour that is 140°.',hint:'Opposite or neighbour?'},
  {k:'type',say:'Find x.',pic:only(120,['120°','','x','']),answer:'120',wrong:{'60':'60° is the neighbour. x is opposite 120°.','240':'x is a single angle at the crossing.'},then:scissors(120),after:'Vertically opposite angles are equal: x = 120°.',hint:'x faces the 120°.'},
  {k:'type',say:'Find y.',pic:only(70,['70°','y','','']),answer:'110',wrong:{'70':'y is beside the 70°, not opposite it.','290':'The two sit on one straight line: 180°.'},then:scissors(70),after:'y sits next to 70° on a line: 180° − 70° = 110°.',hint:'Are these two opposite, or side by side?'},
  {k:'tap',say:'One angle is 35°. Tap the size of angle a.',pic:[...cross(80,36,-17,35,['35°','','a',''],40),...tiles(['145°','35°','55°'])],hit:['c0','c1','c2'],ok:['c1'],wrong:{c0:'145° is the neighbour. Is a next to the 35°?',c2:'55° would fill a square corner. There is no square corner here.'},then:[...cross(80,36,-17,35,['35°','','35°',''],40),...tiles(['145°','35°','55°'])],after:'a is opposite the 35°, so it is 35°.',hint:'a faces the 35°.'},
  {k:'choose',say:'One angle at a crossing is 70°. What are the other three?',pic:chalk('70°','?','?','?'),options:[{t:'110°, 70°, 110°',ok:true},{t:'70°, 70°, 70°',why:'Then the four make only 280°. They must fill 360°.'},{t:'110°, 110°, 110°',why:'The one facing 70° must also be 70°.'}],then:chalk('70°','110°','70°','110°'),after:'Opposite pairs match, and neighbours make 180°.',hint:'One faces 70°. Two sit beside it.'},
  {k:'type',story:'Two paths cross at East Coast Park. The angle between them is 65°.',say:'How big is the angle directly opposite?',pic:[...arms('p',80,45,[0,180],62,'grey'),...arms('q',80,45,[65,245],42,'grey'),...part('a',80,45,0,65,'65°',{r:14,far:24}),...part('b',80,45,180,245,'?',{r:14,far:24,fill:'blue'})],answer:'65',wrong:{'115':'That is the angle beside it.','295':'Just the one angle across the crossing.'},after:'Opposite angles are equal: 65°.',hint:'Look straight across the crossing.'},
 ],
 film:{scenes:[
  {say:'Aisha snips paper with scissors. The blades and handles make angles.',pic:scissors(20,['','','','']),then:scissors(60,['','','',''])},
  {say:'The blade end opens sixty degrees. What about the handle end?',pic:scissors(60,['60°','','?','']),ask:{options:['Sixty too','One hundred and twenty','Thirty'],ok:0,no:{1:'That is the wide angle at the side.',2:'Both ends move together. Does one open less?'}}},
  {say:'The same. Both ends open and close together.',pic:scissors(60,['60°','','?','']),then:scissors(60,['60°','','60°',''])},
  {say:'Here is why. Sixty and its neighbour lie on one straight line.',pic:scissors(60,['60°','','60°','']),then:only(60,['60°','120°','',''])},
  {say:'The opposite angle shares that same neighbour, on the other line.',pic:only(60,['60°','120°','','']),then:only(60,['','120°','60°',''])},
  {say:'These lines cross, and one angle is one hundred and thirty. What is opposite?',pic:only(130,['130°','','?','']),ask:{options:['Fifty','One hundred and thirty'],ok:1,no:{0:'Fifty is the neighbour, not the one facing it.'}}},
  {say:'One hundred and thirty. Facing angles match. Neighbours make one hundred and eighty.',pic:only(130,['130°','','?','']),then:scissors(130)},
  {say:'When two straight lines cross, opposite angles are equal.',pic:scissors(40),then:scissors(90)},
 ]},
};
export default lesson;
