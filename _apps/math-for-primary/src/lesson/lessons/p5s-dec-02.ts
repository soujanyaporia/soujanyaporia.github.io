import {box,dot,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Measure with decimals. The idea: one length, two rulers: km on top and m underneath, lined up mark for mark.
 * What children get wrong: using 100 for every unit, so 3.6 kg becomes 360 g.
 */
const X1=16,X2=136;
/** Two scales for the same thing: the big unit on top, the small one below. `v` is in big units. */
const both=(big:string,small:string,per:number,max:number,v:number|null,o:{hideBig?:boolean;hideSmall?:boolean}={}):Picture=>{const out:Picture=[line('top',X1,34,X2,34,'blue',{w:1.6}),line('bot',X1,58,X2,58,'orange',{w:1.6}),text('ub',150,37,big,10,'blue'),text('us',150,61,small,10,'orange')];
 for(let i=0;i<=max*2;i++){const x=X1+(X2-X1)*i/(max*2);out.push(line('a'+i,x,i%2?32:30,x,34,'blue',{w:.9}),line('b'+i,x,58,x,i%2?60:62,'orange',{w:.9}));if(i%2===0)out.push(text('an'+i,x,26,String(i/2),8,'blue'),text('bn'+i,x,71,(i/2*per).toLocaleString('en-SG'),8,'orange'));}
 if(v!==null){const x=X1+(X2-X1)*v/max,near=(t:number)=>Math.max(20,Math.min(130,t));out.push(line('m',x,34,x,58,'red',{w:1.6}),dot('k1',x,34,3,'red'),dot('k2',x,58,3,'red'),text('vb',near(x),12,o.hideBig?`? ${big}`:`${Number(v.toFixed(3))} ${big}`,11,'blue'),text('vs',near(x),85,o.hideSmall?`? ${small}`:`${Math.round(v*per).toLocaleString('en-SG')} ${small}`,11,'orange'));}
 return out;};
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const chip=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,38,17,'yellow',t,{size:9});
const slots=(p:Picture):Picture=>[...[32,80,128].map((x,i)=>box('z'+i,x,60,42,23,'pale','',{flat:true,line:true})),text('lo',32,84,'lightest',8),text('hi',128,84,'heaviest',8),...p];
const lesson:FlowLesson={
 can:'change between km and m, kg and g, and litres and ml using decimals',
 beats:[
  {k:'slide',say:'Both scales show the same walk. Slide to 1.5 km.',min:0,max:20,start:4,goal:15,pic:v=>both('km','m',1000,2,v/10),off:v=>`That is ${v/10} km. Slide to 1.5 km.`,after:'1.5 km is 1500 m. Each km is 1000 m.',hint:'Halfway between 1 and 2.'},
  {k:'slide',say:'Now a bag of rice. Slide to 2,400 g.',min:0,max:30,start:5,goal:24,pic:v=>both('kg','g',1000,3,v/10),off:v=>`That is ${(v*100).toLocaleString('en-SG')} g. We want 2,400 g.`,after:'2400 g is 2.4 kg. Grams ÷ 1000 gives kilograms.',hint:'Look at the bottom number.'},
  {k:'choose',story:'Siti says 3.6 kg is 360 g.',say:'What went wrong?',pic:q('3.6 kg = 360 g ?'),options:[{t:'1 kg is 1000 g, not 100 g',ok:true},{t:'She should divide',why:'Grams are tiny, so there must be more of them.'},{t:'Nothing, it is right',why:'1 kg alone is already 1000 g.'}],then:q('3.6 kg = 3600 g','3.6 × 1000'),after:'3.6 × 1000 = 3600 g.',hint:'How many grams in 1 kg?'},
  {k:'choose',say:'To change metres to centimetres, what do you do?',pic:q('1 m = 100 cm'),options:[{t:'× 100',ok:true},{t:'× 1000',why:'A metre is 100 cm, not 1000.'},{t:'÷ 100',why:'Centimetres are small, so you need more of them.'}],after:'Smaller unit, bigger number. So multiply.',hint:'Smaller units need a bigger number.'},
  {k:'type',say:'3 m 45 cm = ? m',pic:q('3 m 45 cm'),answer:'3.45',unit:'m',wrong:{'345':'That is in cm.','3.045':'45 cm is 45 hundredths of a metre.','34.5':'3 m is still 3 m.'},then:q('3 m 45 cm = 3.45 m','45 cm ÷ 100 = 0.45 m'),after:'45 cm is 0.45 m, so 3.45 m.',hint:'Keep the 3. Divide 45 by 100.'},
  {k:'type',say:'1 kg 50 g = ? kg',pic:q('1 kg 50 g'),answer:'1.05',unit:'kg',wrong:{'1.5':'1.5 kg is 1 kg 500 g.','1050':'That is in grams.','1.50':'1.50 kg is 1500 g.'},then:q('1 kg 50 g = 1.05 kg','50 g ÷ 1000 = 0.05 kg'),after:'50 g is only 0.05 kg.',hint:'Divide 50 by 1000.'},
  {k:'type',say:'0.08 m = ? cm',pic:q('0.08 m'),answer:'8',unit:'cm',wrong:{'80':'0.8 m would be 80 cm.','800':'Move two places, not four.'},then:q('0.08 m = 8 cm','0.08 × 100'),after:'0.08 × 100 = 8 cm.',hint:'× 100.'},
  {k:'drag',say:'Put these in order, lightest first.',pic:slots([chip('p',32,22,'1.2 kg'),chip('s',80,22,'950 g'),chip('r',128,22,'1.05 kg')]),move:['p','s','r'],into:{z0:['s'],z1:['r'],z2:['p']},wrong:'Write all three in grams first.',then:slots([chip('s',32,60,'950 g'),chip('r',80,60,'1050 g'),chip('p',128,60,'1200 g'),text('ttl',80,24,'all in grams',11,'blue')]),after:'950 g, then 1050 g, then 1200 g.',hint:'1.05 kg is 1050 g.'},
  {k:'type',say:'How many ml is the red mark?',pic:both('ℓ','ml',1000,3,2.25,{hideSmall:true}),answer:'2250',unit:'ml',wrong:{'225':'1 litre is 1000 ml, not 100.','2025':'0.25 litre is 250 ml.'},then:both('ℓ','ml',1000,3,2.25),after:'2.25 litres = 2250 ml.',hint:'2.25 × 1000.'},
  {k:'type',story:'Ben jogs 0.8 km to East Coast Park, then 650 m along the beach.',say:'How far is that altogether, in km?',pic:[pic('b','boy',34,40,34),text('a',96,34,'0.8 km',14,'blue'),text('c',96,58,'+ 650 m',14,'orange')],answer:'1.45',unit:'km',wrong:{'650.8':'The units differ. Change 650 m into km first.','1450':'That is in metres.','7.3':'650 m is 0.65 km.'},then:q('0.8 + 0.65 = 1.45 km','650 m = 0.65 km'),after:'Same unit first, then add: 1.45 km.',hint:'650 m = 0.65 km.'},
 ],
 film:{scenes:[
  {say:'Ravi walked one point five kilometres. Mei walked one thousand four hundred metres. Who walked further?',pic:[pic('a','boy',34,36,30),pic('b','girl',126,36,30),text('ta',34,70,'1.5 km',12,'blue'),text('tb',126,70,'1,400 m',12,'orange')]},
  {say:'We cannot compare yet. Put kilometres on top, and metres underneath.',pic:both('km','m',1000,2,null)},
  {say:'One kilometre lines up with one thousand metres.',pic:both('km','m',1000,2,null),then:both('km','m',1000,2,1)},
  {say:'So where is one point five kilometres, in metres?',pic:both('km','m',1000,2,1.5,{hideSmall:true}),ask:{options:['1500 m','150 m','15000 m'],ok:0,no:{1:'That is less than one kilometre.',2:'That is fifteen kilometres.'}}},
  {say:'Fifteen hundred metres. So Ravi walked one hundred metres further than Mei.',pic:both('km','m',1000,2,1.5),then:both('km','m',1000,2,1.4)},
  {say:'Going to a smaller unit, you multiply. Going to a bigger one, you divide.',pic:q('km × 1000 = m'),then:q('km × 1000 = m','m ÷ 1000 = km')},
  {say:'Not every pair is a thousand. A metre is one hundred centimetres. So what is two point five metres?',pic:q('1 m = 100 cm'),ask:{options:['250 cm','2500 cm'],ok:0,no:{1:'That would use a thousand. How many centimetres are in a metre?'}}},
  {say:'Two point five metres is two hundred and fifty centimetres.',pic:q('2.5 m = ? cm'),then:q('2.5 m = 250 cm','2.5 × 100')},
  {say:'Remember: first ask how many small units make one big one.',pic:q('1 km = 1000 m','1 kg = 1000 g'),then:q('1 ℓ = 1000 ml','1 m = 100 cm')},
 ]},
};
export default lesson;
