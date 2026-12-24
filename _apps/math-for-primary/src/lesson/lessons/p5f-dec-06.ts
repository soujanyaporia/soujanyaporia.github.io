import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {big,moved} from './shared-decimals';
import base from './p5s-dec-01';

/** Slide the digits, × and ÷ by 10, 100 and 1000 only. The idea: digits move, the point stays; a 0 holds any empty place. */
const card=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,40,17,'yellow',t,{size:9});
const sort=(p:Picture):Picture=>[box('za',45,58,56,42,'pale','',{flat:true,line:true}),box('zb',115,58,56,42,'pale','',{flat:true,line:true}),text('ha',45,31,'= 47',12,'blue'),text('hb',115,31,'= 4.7',12,'blue'),...p];
const lesson:FlowLesson={...base,
 can:'multiply and divide decimals by 10, 100 and 1,000',
 film:{scenes:[...base.film!.scenes.slice(0,8),{say:'Remember: the point stays put. The digits move, one place for each zero.',pic:moved('6.2'),then:moved('6.2',2,'6.2 × 100 = 620')}]},
 beats:[
  {k:'slide',say:'Slide to make 0.23 ten times as big.',min:-1,max:2,start:0,goal:1,pic:v=>moved('0.23',v),off:v=>v===0?'Slide the digits to the left.':v<0?'That made it smaller.':'That is 100 times as big.',then:moved('0.23',1,'0.23 × 10 = 2.3'),after:'Each digit moved one place bigger: 2.3.',hint:'One place left.'},
  {k:'slide',say:'Now make 52 a thousand times smaller.',min:-3,max:1,start:0,goal:-3,pic:v=>moved('52',v),off:v=>v>0?'That made it bigger.':'Not a thousand times yet. Move further.',then:moved('52',-3,'52 ÷ 1000 = 0.052'),after:'Three places smaller: 0.052.',hint:'Three places right.'},
  {k:'choose',story:'Kai works out 2.5 × 10 and writes 2.50.',say:'What went wrong?',pic:moved('2.5',0,'2.5 × 10 = 2.50 ?'),options:[{t:'The digits did not move',ok:true},{t:'He should write 0.25',why:'× 10 must make it bigger.'},{t:'He should write 20.5',why:'All the digits move together.'}],then:moved('2.5',1,'2.5 × 10 = 25'),after:'2.5 × 10 = 25.',hint:'2.50 equals 2.5.'},
  {k:'type',say:'Work out 3.06 × 100.',pic:moved('3.06'),answer:'306',wrong:{'30.6':'That is × 10.','3.0600':'Move the digits, do not add zeros.'},then:moved('3.06',2,'3.06 × 100 = 306'),after:'Two places: 306.',hint:'Two places left.'},
  {k:'type',say:'Work out 7.5 ÷ 100.',pic:moved('7.5'),answer:'0.075',wrong:{'0.75':'That is ÷ 10.','750':'Divide makes it smaller.'},then:moved('7.5',-2,'7.5 ÷ 100 = 0.075'),after:'A 0 holds the tenths place.',hint:'Two places right.'},
  {k:'type',say:'Work out 0.048 × 1000.',pic:moved('0.048'),answer:'48',wrong:{'4.8':'That is × 100.','480':'Move exactly three places.'},then:moved('0.048',3,'0.048 × 1000 = 48'),after:'0.048 × 1000 = 48.',hint:'Three places left.'},
  {k:'drag',say:'Drag each sum under its answer.',pic:sort([card('p',30,9,'4.7 × 10'),card('s',80,9,'47 ÷ 10'),card('r',130,9,'470 ÷ 10')]),move:['p','s','r'],into:{za:['p','r'],zb:['s']},wrong:'× makes bigger, ÷ makes smaller.',then:sort([card('p',45,49,'4.7 × 10'),card('r',45,68,'470 ÷ 10'),card('s',115,58,'47 ÷ 10')]),after:'4.7 × 10 = 47, 470 ÷ 10 = 47, 47 ÷ 10 = 4.7.',hint:'Count the places.'},
  {k:'choose',say:'0.6 × ? = 600',pic:big('0.6 × ? = 600'),options:[{t:'1000',ok:true},{t:'100',why:'0.6 × 100 is 60.'},{t:'10',why:'0.6 × 10 is 6.'}],after:'The 6 moved three places.',hint:'Count how far the 6 moves.'},
  {k:'type',story:'1000 identical beads have a mass of 250 g.',say:'What is the mass of 1 bead, in grams?',pic:big('250 g ÷ 1000'),answer:'0.25',unit:'g',wrong:{'2.5':'That is ÷ 100.','25':'That is ÷ 10.'},then:moved('250',-3,'250 ÷ 1000 = 0.250'),after:'Each bead is 0.25 g.',hint:'Three places right.'},
 ],
};
export default lesson;
