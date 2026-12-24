import type {FlowLesson} from '../types';
import base from './p4s-angle-02';
import {lab,mark,onP,ray} from './shared-angles';
import type {Picture} from '../../stage/types';

/**
 * Measure an angle, P5. The idea: centre on the middle letter, start from the 0 that lies on an arm.
 * What children get wrong: the other scale, and naming the angle by a letter that is not the corner.
 */
/** Angle PQR on a protractor: Q at the centre, R along the right, P along the moving arm. */
const named=(v:number,hot?:'inner'):Picture=>[...onP(v,'right',{hot},80,80),lab('Q',80,80,5.5,270,'Q',7.5,'red'),lab('R',80,80,77,-4,'R',8),lab('P',80,80,77,v+4,'P',8)];
/** Two angles sharing corner O, without a protractor. */
const fan:Picture=[mark('m1',52,72,18,0,40),mark('m2',52,72,26,40,110,'blue'),ray('a',52,72,70,0),ray('b',52,72,70,40),ray('c',52,72,64,110),lab('O',52,72,8,210,'O'),lab('X',52,72,76,0,'X'),lab('Y',52,72,76,40,'Y'),lab('Z',52,72,69,112,'Z'),lab('t1',52,72,34,20,'40°',8,'orange'),lab('t2',52,72,38,76,'70°',8,'blue')];
const lesson:FlowLesson={
 ...base,
 can:'name an angle with three letters and measure it with a protractor',
 beats:[
  base.beats[0],
  {k:'slide',say:'Open angle PQR until it measures 130°.',min:10,max:170,step:10,start:50,goal:130,pic:v=>named(v,'inner'),off:v=>v<130?`It is ${v}°. Open it more.`:`It is ${v}°. Close it a little.`,after:'Arm QR lies on 0, so the brown scale counts round to 130°.',hint:'Start at the 0 beside R.'},
  {k:'choose',story:'Kumar reads angle PQR and writes 140°.',say:'What is angle PQR really?',pic:named(40),options:[{t:'40°',ok:true},{t:'140°',why:'P is less than a square corner away from R.'},{t:'50°',why:'Count in tens from the 0 beside R.'}],then:named(40,'inner'),after:'Count from the 0 on arm QR: 40°. He read the other scale.',hint:'Which 0 is on the flat arm?'},
  {k:'choose',say:'Which is the name of this angle?',pic:named(70),options:[{t:'∠PQR',ok:true},{t:'∠QPR',why:'That puts P in the middle. The corner is at the centre.'},{t:'∠PRQ',why:'R is at the end of an arm, so it is not the corner.'}],after:'Q is the corner, so Q sits in the middle.',hint:'Which letter is at the protractor centre?'},
  {k:'type',say:'Find the size of angle PQR in degrees.',pic:named(110),answer:'110',wrong:{'70':'That is the other scale. This angle is wider than 90°.','100':'Count the marks again from R.'},then:named(110,'inner'),after:'110°, counted from the 0 beside R.',hint:'Is it wider or narrower than a square corner?'},
  {k:'type',say:'Angle XOY is 40°. Angle YOZ is 70°. Find angle XOZ.',pic:fan,answer:'110',wrong:{'70':'That is only angle YOZ. XOZ covers both.','30':'XOZ is the whole opening, so put the parts together.'},after:'∠XOZ = 40° + 70° = 110°.',hint:'XOZ starts at OX and ends at OZ.'},
  {k:'choose',say:'Which name means the blue angle?',pic:fan,options:[{t:'∠YOZ',ok:true},{t:'∠XOY',why:'That is the angle between OX and OY.'},{t:'∠O',why:'Several angles meet at O, so O alone is not enough.'}],after:'Arms OY and OZ hold the blue mark, with corner O in the middle.',hint:'Which two arms hold the blue mark?'},
  base.beats[6],
  {k:'slide',say:'A chair back should make 100° with the seat. Set it.',min:10,max:170,step:10,start:60,goal:100,pic:v=>onP(v,'right',{hot:'inner'}),off:v=>v<100?`It is ${v}°. Lean it back more.`:`It is ${v}°. That leans too far.`,after:'Just past upright: 100°, counted from the 0 on the seat.',hint:'A little more than a square corner.'},
 ],
};
export default lesson;
