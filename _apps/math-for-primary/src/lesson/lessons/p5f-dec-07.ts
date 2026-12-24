import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {big} from './shared-decimals';
import base from './p5s-dec-02';

/** Changing units with decimals: smaller unit, multiply; bigger unit, divide. First ask how many small ones make one big one. */
const bar=(v:number,per:number,unit:string,small:string,max:number):Picture=>[box('bg',80,44,130,16,'white',undefined,{flat:true,line:true}),box('fill',15+65*v/max,44,130*v/max,16,'teal',undefined,{flat:true}),text('a',80,20,`${v} ${unit}`,14,'blue'),text('b',80,74,`${Math.round(v*per).toLocaleString('en-SG')} ${small}`,14,'orange')];
const chip=(id:string,x:number,y:number,t:string,fill:'yellow'|'sky'='yellow'):Picture[number]=>box(id,x,y,38,17,fill,t,{size:9});
const match=(p:Picture):Picture=>[box('za',45,66,52,26,'pale','',{flat:true,line:true}),box('zb',115,66,52,26,'pale','',{flat:true,line:true}),text('ha',45,44,'350 cm',12,'blue'),text('hb',115,44,'35 cm',12,'blue'),...p];
const lesson:FlowLesson={...base,
 can:'change between units such as m and cm, or litres and ml, using decimals',
 beats:[
  {k:'slide',say:'1 m is 100 cm. Slide to show 1.2 m.',min:1,max:20,start:5,goal:12,pic:v=>bar(v/10,100,'m','cm',2),off:v=>`That is ${v/10} m. We want 1.2 m.`,after:'1.2 m is 120 cm.',hint:'A bit more than 1.'},
  {k:'slide',say:'1 litre is 1000 ml. Slide to 750 ml.',min:5,max:100,step:5,start:30,goal:75,pic:v=>bar(v/100,1000,'ℓ','ml',1),off:v=>`That is ${v*10} ml. We want 750 ml.`,after:'750 ml is 0.75 litres.',hint:'Three quarters of a litre.'},
  {k:'choose',story:'Priya says 4.5 m is 45 cm.',say:'What went wrong?',pic:big('4.5 m = 45 cm ?'),options:[{t:'She used 10, not 100',ok:true},{t:'She should divide by 100',why:'Centimetres are smaller, so there are more of them.'},{t:'Nothing, it is right',why:'1 m alone is 100 cm.'}],then:big('4.5 m = 450 cm','4.5 × 100'),after:'4.5 × 100 = 450 cm.',hint:'How many cm in 1 m?'},
  {k:'drag',say:'Drag each length under the one it equals.',pic:match([chip('p',30,14,'3.5 m'),chip('s',80,14,'0.35 m'),chip('r',130,14,'3.05 m')]),move:['p','s','r'],into:{za:['p'],zb:['s']},wrong:'Change each into cm: × 100.',then:match([chip('p',45,66,'3.5 m'),chip('s',115,66,'0.35 m')]),after:'3.5 m = 350 cm and 0.35 m = 35 cm.',hint:'× 100.'},
  {k:'type',say:'2.6 kg = ? g',pic:big('2.6 kg'),answer:'2600',unit:'g',wrong:{'260':'1 kg is 1000 g.','26':'Grams are small, so the number is big.'},then:big('2.6 kg = 2600 g','2.6 × 1000'),after:'× 1000 gives 2600 g.',hint:'1 kg = 1000 g.'},
  {k:'type',say:'1900 ml = ? litres',pic:big('1900 ml'),answer:'1.9',unit:'ℓ',wrong:{'19':'1000 ml make 1 litre.','0.19':'That is only 190 ml.'},then:big('1900 ml = 1.9 ℓ','1900 ÷ 1000'),after:'Divide by 1000: 1.9 litres.',hint:'Bigger unit, so divide.'},
  {k:'type',say:'85 cm = ? m',pic:big('85 cm'),answer:'0.85',unit:'m',wrong:{'8.5':'85 cm is less than 1 m.','0.085':'100 cm make 1 m.'},then:big('85 cm = 0.85 m','85 ÷ 100'),after:'0.85 m.',hint:'÷ 100.'},
  {k:'type',say:'4 kg 75 g = ? kg',pic:big('4 kg 75 g'),answer:'4.075',unit:'kg',wrong:{'4.75':'75 g is 0.075 kg.','4075':'That is in grams.'},then:big('4 kg 75 g = 4.075 kg','75 ÷ 1000 = 0.075'),after:'75 g is 0.075 kg.',hint:'Thousandths of a kg.'},
  {k:'choose',say:'Which is the longest?',pic:big('1.08 km, 1.8 km, 1,080 m'),options:[{t:'1.8 km',ok:true},{t:'1.08 km',why:'That is 1,080 m. 1.8 km is 1,800 m.'},{t:'1,080 m',why:'Change them all into metres.'}],after:'1.8 km is 1,800 m.',hint:'Use one unit.'},
  {k:'type',story:'A tank has 2.4 litres of water. Ravi pours out 600 ml.',say:'How many litres are left?',pic:big('2.4 ℓ − 600 ml'),answer:'1.8',unit:'ℓ',wrong:{'1.2':'600 ml is 0.6 litre.','1800':'That is in ml.','3':'He pours out, so take away.'},then:big('2.4 − 0.6 = 1.8 ℓ','600 ml = 0.6 ℓ'),after:'Same unit first, then subtract.',hint:'600 ml = 0.6 ℓ.'},
 ],
};
export default lesson;
