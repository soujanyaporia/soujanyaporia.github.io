import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,mark,protractor,ray} from './shared-angles';

/**
 * Draw an angle. The idea: draw one arm, dot the size counting from that arm's 0, then join corner to dot.
 * What children get wrong: they dot from the other scale, so a 60 degree angle comes out as 120.
 */
const X=80,Y=80,line0=(zero:'left'|'right'='right'):Picture[number]=>ray('arm',X,Y,75,zero==='left'?180:0,'ink',1.8);
const dotAt=(a:number):Picture[number]=>{const [x,y]=at(X,Y,76,a);return {id:'dot',k:'dot',x,y,r:2.8,fill:'red'};};
/** The protractor with the arm along its 0 and a dot at v, counted from the given side. */
const marking=(v:number,zero:'left'|'right'='right',join=false,hot=false):Picture=>{const a=zero==='left'?180-v:v,p=protractor('p',X,Y,hot?{hot:zero==='left'?'outer':'inner'}:{});return [p[0],line0(zero),...(join?[ray('join',X,Y,76,a,'red',1.8),mark('turn',X,Y,16,zero==='left'?a:0,zero==='left'?180:a)]:[]),...p.slice(1),dotAt(a)];};
/** The finished drawing, protractor lifted away. */
const lone:Picture=[ray('arm',42,50,76,0,'ink',1.8),{id:'V',k:'dot',x:42,y:50,r:2.4,fill:'red'}];
const drawn=(v:number,label=true,y=74):Picture=>[ray('arm',48,y,76,0,'ink',1.8),ray('join',48,y,66,v,'red',1.8),mark('turn',48,y,18,0,v),...(label?[text('n',128,30,`${v}°`,13,'orange')]:[])];
const order=(done:boolean):Picture=>[...[0,1,2].map(i=>box(`z${i}`,30+i*50,52,42,24,'pale','',{flat:true,line:true})),...[0,1,2].map(i=>text(`n${i}`,30+i*50,74,['first','next','last'][i],7)),box('line',done?30:80,done?52:18,40,18,'sky','one line',{size:7}),box('dot',done?80:130,done?52:24,40,18,'yellow','dot the size',{size:6}),box('join',done?130:30,done?52:24,40,18,'lime','join up',{size:7})];
const lesson:FlowLesson={
 can:'draw an angle of any size with a ruler and protractor',
 beats:[
  {k:'slide',say:'One arm is drawn. Slide the dot to 40°.',min:10,max:170,step:10,start:100,goal:40,pic:v=>marking(v),off:v=>v<40?`The dot is at ${v}°. Go further round.`:`The dot is at ${v}°. Bring it back.`,then:marking(40,'right',false,true),after:'The dot marks 40°, counted from the 0 on your arm.',hint:'The arm points right, so use the right 0.'},
  {k:'watch',say:'Now join the corner to the dot.',pic:marking(40,'right',true),then:drawn(40),after:'Lift the protractor away. A 40° angle is drawn.'},
  {k:'slide',say:'This time, dot 130°.',min:10,max:170,step:10,start:50,goal:130,pic:v=>marking(v),off:v=>v<130?`The dot is at ${v}°. Go further.`:`The dot is at ${v}°. Come back.`,then:marking(130,'right',true,true),after:'130° is wider than a square corner. The drawing looks right.',hint:'Count from 0 on the right, past 90.'},
  {k:'choose',story:'Nurul was asked to draw 60°. She drew this.',say:'What went wrong?',pic:drawn(120,false),options:[{t:'She used the wrong scale',ok:true},{t:'Her lines are too long',why:'Longer lines do not change how wide an angle is.'},{t:'Nothing is wrong',why:'60° is narrower than a square corner. Is this?'}],then:marking(120,'right',true),after:'The dot was counted from the other 0, giving 120°.',hint:'Is 60° narrow or wide?'},
  {k:'choose',say:'Which of these is a 60° angle?',pic:[...[['A',38,120],['B',106,60]].flatMap(([t,x,a])=>[ray(`a${t}`,x as number,62,36,0,'ink',1.8),ray(`b${t}`,x as number,62,36,a as number,'red',1.8),text(`t${t}`,(x as number)+14,78,t as string)])],options:[{t:'B',ok:true},{t:'A',why:'A opens past a square corner, so it is more than 90°.'}],after:'Before you finish, check: should it be narrow or wide?',hint:'60 is less than 90.'},
  {k:'drag',say:'Put the three steps in order.',pic:order(false),move:['line','dot','join'],into:{z0:['line'],z1:['dot'],z2:['join']},wrong:'You need an arm before the protractor has a 0 to start from.',then:order(true),after:'One line, dot the size, join up.',hint:'What does the protractor rest on?'},
  {k:'slide',say:'The arm points left now. Dot 70°.',min:10,max:170,step:10,start:150,goal:70,pic:v=>marking(v,'left'),off:v=>v<70?`The dot is at ${v}°. Go further.`:`The dot is at ${v}°. Come back.`,then:marking(70,'left',true,true),after:'Start at the 0 on your arm. Here it is the left one.',hint:'Use the blue numbers from the left 0.'},
  {k:'type',say:'To draw 150°, which mark do you dot from the arm’s 0?',pic:[...protractor('p',X,Y),line0()],answer:'150',wrong:{'30':'30 is on the other scale. Count from the 0 on the arm.','180':'180 would be a straight line.'},then:marking(150,'right',true,true),after:'Dot the 150 on the scale that starts at your arm.',hint:'The size you want is the mark you want.'},
  {k:'choose',story:'Ben wants to draw a paper fan with a 20° tip.',say:'Where should his corner and protractor go?',pic:[ray('arm',42,50,76,0,'ink',1.8)],options:[{t:'Centre on the end of his line',ok:true},{t:'Centre in the middle of his line',why:'Then the corner would not be where he wants it.'},{t:'Anywhere near the line',why:'The angle would be measured from the wrong point.'}],then:marking(20,'right',true),after:'The centre sits where the corner will be.',hint:'The corner is where the two arms meet.'},
 ],
 film:{scenes:[
  {say:'Siti wants to draw an angle of fifty degrees. She starts with one line.',pic:[ray('arm',30,50,100,0,'ink',1.8)],then:lone},
  {say:'She puts the protractor centre on the end that will be the corner.',pic:lone,then:[...protractor('p',X,Y),line0()]},
  {say:'Her line points right. Where does she count from?',pic:[...protractor('p',X,Y),line0()],ask:{options:['The right zero','The left zero'],ok:0,no:{1:'Her line lies on only one zero. Which one?'}}},
  {say:'From the zero on her line. She counts up to fifty and makes a dot.',pic:[...protractor('p',X,Y),line0()],then:marking(50,'right',false,true)},
  {say:'She takes a ruler and joins the corner to the dot.',pic:marking(50,'right',false,true),then:marking(50,'right',true,true)},
  {say:'Fifty degrees should be narrower than a square corner. Is it?',pic:drawn(50,false),ask:{options:['Yes, narrower','No, wider'],ok:0,no:{1:'Compare it with the corner of a page.'}}},
  {say:'Yes. A quick check catches the wrong scale.',pic:drawn(50,false),then:drawn(50)},
  {say:'Draw one line. Dot the size. Join it up.',pic:lone,then:drawn(50)},
 ]},
};
export default lesson;
