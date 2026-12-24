import {text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {mark,onP,protractor,ray} from './shared-angles';

/**
 * Measure an angle. The idea: centre on the corner, one arm on 0, then count from that 0.
 * What children get wrong: they read the other scale (150 for 30), or put the protractor off the corner.
 */
/** An angle of v degrees with no protractor, its still arm to the right. */
const bare=(v:number,x=50,y=72,len=66):Picture=>[mark('turn',x,y,16,0,v),ray('still',x,y,len,0,'ink',1.6),ray('move',x,y,len,v,'red',1.6)];
/** A fixed 50 degree angle at (80,83); the protractor slides under it. */
const place=(cx:number):Picture=>[...protractor('p',cx,76,{inner:false,R:52}),ray('still',80,76,66,180,'ink',1.6),ray('move',80,76,68,50,'red',1.6),{id:'V',k:'dot',x:80,y:76,r:3.2,fill:'ink'},{id:'ph',k:'dot',x:cx,y:76,r:1.6,fill:'red'}];
const big=(t:string,fill:'red'|'blue'|'green'='red',y=16):Picture[number]=>text('big',20,y,t,11,fill);
const lesson:FlowLesson={
 can:'measure an angle with a protractor and read the right scale',
 beats:[
  {k:'slide',say:'Slide the protractor until its red centre sits on the corner.',min:58,max:86,step:2,start:64,goal:80,pic:place,off:v=>v<80?'The centre is left of the corner. Slide right.':'The centre is past the corner. Slide back.',after:'Centre on the corner. One arm lies along the 0 line.',hint:'The red dot must cover the black dot.'},
  {k:'slide',say:'Now open the angle until it reads 60°.',min:10,max:170,step:10,start:30,goal:60,pic:v=>onP(v,'left',{hot:'outer'}),off:v=>v<60?`It reads ${v}°. Open it more.`:`It reads ${v}°. Close it.`,after:'Start at 0 on the still arm and count up: 10, 20 and on to 60.',hint:'Follow the blue numbers from 0.'},
  {k:'choose',story:'Ravi measures this angle and says it is 150°.',say:'What is the real size?',pic:onP(30,'right'),options:[{t:'30°',ok:true},{t:'150°',why:'This angle is smaller than a square corner. Can it be 150°?'},{t:'180°',why:'That would be a straight line.'}],then:onP(30,'right',{hot:'inner'}),after:'The 0 on his arm is on the right, so read the brown numbers: 30°.',hint:'Which 0 does the flat arm point to?'},
  {k:'slide',say:'The flat arm points right now. Open to 130°.',min:10,max:170,step:10,start:60,goal:130,pic:v=>onP(v,'right',{hot:'inner'}),off:v=>v<130?`It reads ${v}°. Open it more.`:`It reads ${v}°. Close it.`,after:'Count from the right 0 along the brown numbers, up to 130.',hint:'Start at the 0 on the right.'},
  {k:'type',say:'Read the angle. Where is its 0?',pic:onP(70,'right'),answer:'70',wrong:{'110':'110 comes from the blue scale. The flat arm points right.','80':'Count the marks again from 0.'},then:onP(70,'right',{hot:'inner'}),after:'70°. The flat arm is on the right, so count from that 0.',hint:'Start at 0 on the flat arm.'},
  {k:'type',say:'Measure this one.',pic:onP(120,'left'),answer:'120',wrong:{'60':'60 is narrower than a square corner. Look at the opening.','130':'Count the marks again.'},then:onP(120,'left',{hot:'outer'}),after:'120°. Start at 0 on the left and count round.',hint:'The flat arm points left. Start there.'},
  {k:'choose',story:'Siti puts the centre in the middle of an arm, not on the corner.',say:'Why is her reading wrong?',pic:place(58),options:[{t:'The centre must be on the corner',ok:true},{t:'She used a small protractor',why:'The size of the tool does not change an angle.'},{t:'The arm should point up',why:'An angle can point any way.'}],then:place(80),after:'Only from the corner does the protractor count the opening.',hint:'Where is the red dot?'},
  {k:'choose',say:'First guess, without a protractor. Which is closest?',pic:bare(40,44,70,72),options:[{t:'40°',ok:true},{t:'140°',why:'140° would lean back past straight up.'},{t:'90°',why:'90° would be a square corner.'}],then:onP(40,'right',{hot:'inner'}),after:'A quick guess first stops you reading the wrong scale.',hint:'Is it narrower or wider than a square corner?'},
  {k:'choose',story:'A ramp at the void deck rises from the floor. Mei measures it.',say:'She reads 10° and 170°. Which is it?',pic:onP(10,'right'),options:[{t:'10°',ok:true},{t:'170°',why:'170° is almost a straight line. Does the ramp open that wide?'}],then:onP(10,'right',{hot:'inner'}),after:'A gentle slope is a small angle: 10°.',hint:'Is the ramp opening tiny or huge?'},
 ],
 film:{scenes:[
  {say:'Ben wants to know how wide this angle is. Guessing is not enough.',pic:bare(30)},
  {say:'He takes a protractor. The centre must go on the corner.',pic:bare(30),then:onP(30,'right')},
  {say:'There are two sets of numbers. Which zero does he start from?',pic:onP(30,'right'),ask:{options:['The zero on the flat arm','Any zero'],ok:0,no:{1:'One zero sits on the arm. The other is far from it.'}}},
  {say:'The flat arm points right, so he counts from the right zero.',pic:onP(30,'right'),then:onP(30,'right',{hot:'inner'})},
  {say:'Ten, twenty, thirty. The angle is thirty degrees.',pic:onP(30,'right',{hot:'inner'}),then:[...onP(30,'right',{hot:'inner'}),big('30°','red')]},
  {say:'This new angle is very wide. Is it sixty or one hundred and twenty degrees?',pic:onP(120,'right'),ask:{options:['Sixty','One hundred and twenty'],ok:1,no:{0:'Sixty is narrower than a square corner. Is this narrow?'}}},
  {say:'One hundred and twenty. Count from the zero on the flat arm.',pic:onP(120,'right'),then:[...onP(120,'right',{hot:'inner'}),big('120°','red')]},
  {say:'Centre on the corner. Start from zero on one arm. Read round.',pic:onP(90,'left'),then:[...onP(90,'left',{hot:'outer'}),big('90°','blue')]},
 ]},
};
export default lesson;
