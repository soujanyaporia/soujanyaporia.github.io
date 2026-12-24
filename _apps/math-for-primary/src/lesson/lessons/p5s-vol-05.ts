import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {litre,solid,dims,scaled,tank,GHOST} from './shared-solids';

/**
 * Litres and cubes. The idea: a cube 10 cm each way holds exactly 1 litre, so 1 litre is 1000 cm³ and 1 ml is 1 cm³.
 * What children get wrong: they think a litre is 100 cm³ (or 100 ml).
 */
const U=4.6,X=38,Y=80;
const big=(h:number):Picture=>litre('L',X,Y,U,h);
const counted=(h:number):Picture=>[...big(h),text('n',135,46,String(100*h),18,'blue'),text('nw',135,58,'cm³',9,'blue')];
const whole:Picture=[...big(10),...dims('L',X,Y,46,46,18.4,14.7,['10 cm','10 cm','10 cm'],8)];
/** A jug marked in millilitres, filled to v hundreds. */
const jug=(v:number):Picture=>[...tank('j',44,82,40,70,16,10,v*7),...[2,4,6,8,10].map(n=>text('m'+n,41,85-n*7,String(n*100),7,'ink',{at:'end'})),text('n',130,46,`${v*100} ml`,13,'blue'),text('nw',130,60,`${v*100} cm³`,11)];
const same=(a:string,b:string):Picture=>[box('a',44,45,56,30,'sky',a,{size:11}),text('e',80,50,'=',16),box('b',116,45,56,30,'yellow',b,{size:11})];

const lesson:FlowLesson={
 can:'change between litres, millilitres and cubic centimetres',
 beats:[
  {k:'slide',say:'Every small cube is 1 cm³. Build the big cube.',min:1,max:10,start:1,goal:10,pic:counted,off:v=>`${v} layers, ${100*v} cm³. The cube is not full.`,after:'10 layers of 100 make 1000 cm³. That is exactly 1 litre.',hint:'Each layer has 10 rows of 10.'},
  {k:'slide',say:'Pour until the jug holds 400 cm³.',min:0,max:10,start:1,goal:4,pic:jug,off:v=>`${v*100} cm³ now. We want 400.`,after:'400 cm³ is 400 ml. One millilitre fills one small cube.',hint:'Watch the numbers on the right.'},
  {k:'choose',story:'Wei Ming writes 1.5 litres = 150 cm³.',say:'What should it be?',pic:whole,options:[{t:'1500 cm³',ok:true},{t:'150 cm³',why:'150 is less than 2 layers of one litre cube.'},{t:'15,000 cm³',why:'That is 15 big cubes. He only has one and a half.'}],after:'1 litre is 1000 cm³, so 1.5 litres is 1500 cm³.',hint:'How many cm³ are in 1 litre?'},
  {k:'type',say:'2.5 litres. How many cm³ is that?',pic:[...litre('a',8,62,3.2,10),...litre('b',58,62,3.2,10),...litre('c',108,62,3.2,5),text('ta',24,75,'1 ℓ',9),text('tb',74,75,'1 ℓ',9),text('tc',124,75,'half',9)],answer:'2500',unit:'cm³',wrong:{'250':'One big cube alone holds 1000.','205':'Half a litre is 500, not 5.','25000':'That would be 25 big cubes.'},after:'2 × 1000 + 500 = 2500 cm³.',hint:'2 full cubes and half a cube.'},
  {k:'type',say:'A box holds 3000 cm³. How many litres?',pic:[...litre('a',8,70,3.2,10),...litre('b',58,70,3.2,10),...litre('c',108,70,3.2,10),text('t',80,84,'3000 cm³',9)],answer:'3',unit:'ℓ',wrong:{'30':'Each big cube is 1000 cm³, not 100.','3000':'That is in cm³. Count the big cubes.','300':'How many thousands are in 3000?'},after:'3 thousands, so 3 litres.',hint:'Count the big cubes.'},
  {k:'many',say:'Tap every amount that is more than 1 litre.',cards:['900 ml','1200 cm³','1 ℓ 50 ml','0.8 ℓ','1005 cm³'],ok:[1,2,4],wrong:{0:'900 ml is 100 short of a litre.',3:'0.8 litres is 800 ml.'},after:'More than 1000 cm³ means more than 1 litre.',hint:'Change each one to cm³.'},
  {k:'drag',say:'Drag the 500 cm³ card next to its partner.',pic:[box('t1',112,18,44,18,'white','0.5 ℓ',{size:10,line:true,flat:true}),box('t2',112,45,44,18,'white','5 ℓ',{size:10,line:true,flat:true}),box('z1',52,18,48,22,'pale','',{line:true,flat:true}),box('z2',52,45,48,22,'pale','',{line:true,flat:true}),box('p',52,76,40,18,'yellow','500 cm³',{size:8})],move:['p'],into:{z1:['p']},wrong:'5 litres is 5000 cm³. Look again.',after:'500 cm³ is half of 1000, so it is half a litre.',hint:'500 is half of 1000.'},
  {k:'type',say:'4 litres 60 ml is how many cm³?',pic:same('4 ℓ 60 ml','? cm³'),answer:'4060',unit:'cm³',wrong:{'460':'4 litres alone is 4000.','4600':'60 ml is 60, not 600.','10':'Change litres to cm³ first.'},after:'4000 + 60 = 4060 cm³.',hint:'4 litres is 4000 cm³.'},
  {k:'type',say:'750 cm³. How many litres?',pic:jug(7.5),answer:'0.75',unit:'ℓ',wrong:{'7.5':'7.5 litres would be 7500 cm³.','75':'That is far bigger than the jug.'},after:'750 out of 1000 is 0.75 litres.',hint:'It is less than 1 litre.'},
  {k:'type',story:'Aunty Siti has a 1.5 ℓ bottle of soya milk.',say:'How many 250 ml cups can she fill?',pic:[pic('b','bottle',48,44,60),text('bl',48,85,'1.5 ℓ',10),pic('c','cup',112,52,30),text('t',112,80,'250 ml',10)],answer:'6',wrong:{'4':'4 cups use only 1000 ml.','60':'1.5 ℓ is 1500 ml, not 15,000.','1250':'Share it into cups, do not take one away.'},after:'1500 ÷ 250 = 6 cups.',hint:'Change 1.5 litres into ml.'},
  {k:'type',say:'This full tank holds how many litres?',pic:scaled('30 cm','20 cm','10 cm'),answer:'6',unit:'ℓ',wrong:{'6000':'That is in cm³. Now change to litres.','60':'6000 cm³ is how many thousands?','600':'1000 cm³ make 1 litre, not 10.'},after:'30 × 20 × 10 = 6000 cm³ = 6 litres.',hint:'Find cm³ first.'},
 ],
 film:{scenes:[
  {say:'Here is a one litre carton of milk. How many tiny cubes would it fill?',pic:[box('c',80,48,34,60,'white','1 litre',{size:9,line:true}),text('q',122,48,'?',24,'orange')]},
  {say:'This cube is one centimetre each way. It holds one millilitre.',pic:[...solid('s',66,62,26,26,13,10,GHOST),text('t',80,80,'1 cm³ = 1 ml',10)]},
  {say:'Make a row of ten. Then ten rows. That is one layer.',pic:[...solid('s',66,62,26,26,13,10,GHOST),text('t',80,80,'1 cm³ = 1 ml',10)],then:big(1)},
  {say:'One layer holds one hundred cubes.',pic:counted(1)},
  {say:'Keep stacking until it is ten centimetres tall. How many cubes?',pic:big(1),then:big(10),ask:{options:['1000','100','30'],ok:0,no:{1:'One hundred is just the first layer. There are ten layers.',2:'That adds the three edges. Think of ten layers of one hundred.'}}},
  {say:'Ten layers of one hundred. One thousand cubes.',pic:big(10),then:[...counted(10)]},
  {say:'And water from a one litre carton fills this cube exactly.',pic:whole,then:[...big(10),text('n',135,50,'1 ℓ',18,'blue')]},
  {say:'So how many cubic centimetres are in half a litre?',pic:counted(10),then:counted(5),ask:{options:['500','50'],ok:0,no:{1:'Fifty is not even one layer. Half of a thousand is more.'}}},
  {say:'Five hundred. Half the layers, half the water.',pic:counted(5),then:[...big(5),text('n',130,46,'500 cm³',11,'blue'),text('nw',130,60,'500 ml',11)]},
  {say:'Remember: one litre is one thousand millilitres, or one thousand cubic centimetres.',pic:same('1 ℓ','1000 ml'),then:same('1 ℓ','1000 cm³')},
 ]},
};
export default lesson;
