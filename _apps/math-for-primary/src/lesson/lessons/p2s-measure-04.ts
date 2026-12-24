import {box,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Choose the right unit. The idea: picture one of each unit, then see how many fit: small things get cm or g, big things m or kg, water gets litres.
 * What children get wrong: picking the unit to suit the number (a door 2 cm tall).
 */
/** A door drawn beside n stacked pieces of the chosen unit. */
const door=(m:number):Picture=>[box('door',56,45,30,64,'brown',undefined,{flat:true,line:true}),box('knob',66,45,3,3,'yellow',undefined,{flat:true}),...Array.from({length:m},(_,i)=>box(`s${i}`,100,61-32*i,9,32,i%2?'orange':'yellow','1 m',{size:6,flat:true,line:true})),text('t',132,48,`${m} m`,13,'blue')];
/** The door on its own, with its height still unknown. */
const bare=():Picture=>[...door(2).filter(s=>s.id!=='t'&&!s.id.startsWith('s')),box('ask',112,45,34,30,'white','2 ?',{size:14,line:true,flat:true})];
const units=(a:string,b:string,c:string,d:string):Picture=>[box('cm',30,26,42,24,'sky',a,{size:11}),box('m',80,26,42,24,'lime',b,{size:11}),box('g',130,26,42,24,'yellow',c,{size:11}),box('l',80,64,42,24,'pink',d,{size:11})];
const thing=(p:Pic,q:string):Picture=>[pic('p',p,52,45,52),box('q',116,45,52,30,'white',q,{size:14,line:true,flat:true})];
const sizes=():Picture=>[text('a',30,20,'cm',13,'blue'),text('b',30,45,'m',13,'green'),text('c',30,70,'g',13,'orange'),text('d',100,20,'a fingernail',8),text('e',100,45,'a big step',8),text('f',100,70,'a paper clip',8)];
const lesson:FlowLesson={
 can:'choose cm, m, g, kg or litres for what you measure',
 beats:[
  {k:'slide',say:'Stack metre sticks beside the door. It is 2 m.',min:1,max:2,start:1,goal:2,pic:door,off:()=>'The door is taller. Add one more.',after:'2 big sticks reach the top. A door is about 2 m.',hint:'Slide to the end.'},
  {k:'choose',story:'Jun says his bedroom door is 2 cm tall.',say:'What should he say?',pic:bare(),options:[{t:'2 m',ok:true},{t:'2 cm',why:'2 cm is about as long as 2 fingernails. Too short!'},{t:'2 kg',why:'kg tells how heavy, not how tall.'}],then:door(2),after:'A door is about 2 metres.',hint:'How tall are you?'},
  {k:'tap',say:'A pencil is about 12 long. Tap the unit.',pic:[pic('p','pencil',80,28,44),box('a',34,70,34,24,'sky','cm',{size:12}),box('b',80,70,34,24,'lime','m',{size:12}),box('c',126,70,34,24,'yellow','kg',{size:12})],hit:['a','b','c'],ok:['a'],wrong:{b:'12 m would be longer than a classroom!',c:'kg is for how heavy, not how long.'},then:thing('pencil','12 cm'),after:'A pencil is about 12 cm.',hint:'Short things use cm.'},
  {k:'choose',say:'A bag of rice is 5 ___ heavy.',pic:thing('bag','5 ?'),options:[{t:'kg',ok:true},{t:'g',why:'5 g is lighter than a coin or two.'},{t:'m',why:'m measures length.'}],then:thing('bag','5 kg'),after:'Heavy things use kilograms.',hint:'Is it heavy or light?'},
  {k:'choose',say:'A pail holds 8 ___ of water.',pic:thing('jar','8 ?'),options:[{t:'litres',ok:true},{t:'kg',why:'Water amounts are measured in litres.'},{t:'cm',why:'cm measures length.'}],then:thing('jar','8 L'),after:'Water goes in litres.',hint:'How much liquid?'},
  {k:'drag',say:'Put each thing under its unit.',pic:[box('cm',30,66,40,40,'pale','',{flat:true,line:true}),box('m',80,66,40,40,'pale','',{flat:true,line:true}),box('kg',130,66,40,40,'pale','',{flat:true,line:true}),text('a',30,42,'cm',10,'blue'),text('b',80,42,'m',10,'green'),text('c',130,42,'kg',10,'orange'),pic('p','bus',30,18,24),pic('q','pencil',80,18,24),pic('r','bag',130,18,24)],move:['p','q','r'],into:{cm:['q'],m:['p'],kg:['r']},wrong:'Is it long, short or heavy?',after:'Bus in m, pencil in cm, heavy bag in kg.',hint:'The bus is very long.'},
  {k:'choose',say:'A fish is about 15 ___ long.',pic:thing('fish','15 ?'),options:[{t:'cm',ok:true},{t:'m',why:'15 m is bigger than a bus.'},{t:'litres',why:'Litres measure liquid.'}],then:thing('fish','15 cm'),after:'A small fish is measured in cm.',hint:'A short thing.'},
  {k:'drag',say:'An apple is about 100 heavy. Drag the unit.',pic:[pic('p','apple',48,30,44),box('z',112,30,40,28,'pale','',{flat:true,line:true}),box('a',40,74,34,22,'sky','cm',{size:12}),box('b',80,74,34,22,'yellow','g',{size:12}),box('c',120,74,34,22,'lime','kg',{size:12})],move:['a','b','c'],into:{z:['b']},wrong:'100 of which one? Think how heavy an apple feels.',then:thing('apple','100 g'),after:'Light things use grams.',hint:'You can hold it easily.'},
  {k:'many',say:'Tap every one that makes sense.',cards:['a child 120 cm tall','a car 4 cm long','a cat 4 kg','a glass of 20 litres','a road 500 m'],ok:[0,2,4],wrong:{1:'4 cm is smaller than your thumb.',3:'20 litres would fill 2 big pails.'},after:'Check the size. Does it make sense?',hint:'Picture each one.'},
 ],
 film:{scenes:[
  {say:'Jun wrote that his door is two centimetres tall. Oh dear!',pic:bare(),then:[box('door',56,76.4,30,1.3,'brown',undefined,{flat:true}),text('w',56,68,'2 cm',11,'red'),box('ask',112,45,34,30,'white','2 cm',{size:11,line:true,flat:true})]},
  {say:'Two centimetres is about two fingernails. That is a tiny door.',pic:sizes()},
  {say:'So which unit should he use for a door?',pic:bare(),ask:{options:['Metres','Centimetres','Grams'],ok:0,no:{1:'Two centimetres is tiny.',2:'Grams tell how heavy.'}}},
  {say:'Metres. Two big steps high.',pic:door(1),then:door(2)},
  {say:'Short things use centimetres. Long things use metres.',pic:thing('pencil','cm'),then:thing('bus','m')},
  {say:'What about an apple in your hand?',pic:thing('apple','?'),ask:{options:['Grams','Kilograms','Litres'],ok:0,no:{1:'A kilogram is like a big bag of flour.',2:'Litres are for liquid.'}}},
  {say:'Grams. Heavy things use kilograms.',pic:thing('apple','g'),then:thing('bag','kg')},
  {say:'And water or juice? Litres.',pic:thing('bottle','L')},
  {say:'Remember. Picture one of the unit, and choose what fits.',pic:units('cm','m','g','L'),then:units('cm','m','kg','L')},
 ]},
};
export default lesson;
