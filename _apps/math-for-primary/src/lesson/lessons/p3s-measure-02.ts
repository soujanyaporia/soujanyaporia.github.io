import {box,brace,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Two units together. The idea: 1 m 35 cm is one whole metre and 35 cm more, so it is 100 cm + 35 cm.
 * What children get wrong: they push the digits together (2 km 40 m as 240 m) or use 100 for every unit.
 */
/** A ribbon of `m` whole metres and `cm` more, drawn to scale. One metre is `u` wide. */
const ribbon=(m:number,cm:number,o:{u?:number;y?:number;top?:string;big?:boolean;parts?:boolean}={}):Picture=>{const u=o.u??80,y=o.y??44,w=u*(m+cm/100),x=80-w/2;return [...Array.from({length:m},(_,i)=>box(`m${i}`,x+u*(i+.5),y,u,16,'orange',o.parts?'100 cm':'1 m',{size:9,flat:true,line:true})),...(cm?[box('c',x+u*m+u*cm/200,y,u*cm/100,16,'yellow',u*cm/100>=22?`${cm} cm`:undefined,{size:8,flat:true,line:true}),...(u*cm/100<22?[text('ct',x+u*m+u*cm/200,y+17,`${cm} cm`,8)]:[])]:[]),...(o.top?[brace('br',x,x+w,y-11,o.top,{over:true,size:10})]:[])];};
const say=(t:string,y=78,size=12,fill:'ink'|'orange'|'green'='ink'):Picture=>[text('e',80,y,t,size,fill)];
const km=(n:number,extra:number,label=true):Picture=>{const u=Math.min(44,132/(n+extra/1000)),x=80-u*(n+extra/1000)/2;return [...Array.from({length:n},(_,i)=>box(`k${i}`,x+u*(i+.5),42,u,14,'green',label?'1 km':'1,000 m',{size:8,flat:true,line:true})),box('x',x+u*n+u*extra/2000,42,u*extra/1000,14,'yellow',undefined,{flat:true,line:true}),line('xl',x+u*n+u*extra/2000,51,x+u*n+u*extra/2000,57,'ink',{w:.6}),text('xt',Math.min(146,x+u*n+u*extra/2000),66,`${extra} m`,8)];};
const lesson:FlowLesson={
 can:'write a length with two units, and as just the small unit',
 beats:[
  {k:'slide',say:'This ribbon has 1 m. Slide to add 35 cm.',min:0,max:60,step:5,start:0,goal:35,pic:v=>[...ribbon(1,v),...say(`1 m ${v} cm`,76,13)],off:v=>`Now ${v} cm extra. We want 35.`,after:'1 m 35 cm: one whole metre and 35 cm more.',hint:'Stop when it says 35 cm.'},
  {k:'slide',say:'Now slide: how many cm is the whole ribbon?',min:100,max:160,step:5,start:100,goal:135,pic:v=>[...ribbon(1,35,{parts:true}),...say(`${v} cm ?`,76,14,v===135?'green':'orange')],off:v=>v<135?'The yellow piece counts too.':'That is longer than the ribbon.',after:'100 cm and 35 cm make 135 cm.',hint:'Add the two pieces.'},
  {k:'tap',say:'Tap the length that is the same as 1 m 8 cm.',pic:[...ribbon(1,8,{y:36}),box('A',34,72,34,16,'white','18 cm',{size:9,line:true}),box('B',80,72,34,16,'white','108 cm',{size:9,line:true}),box('C',126,72,34,16,'white','180 cm',{size:9,line:true})],hit:['A','B','C'],ok:['B'],wrong:{A:'18 cm is about as long as a pencil. There is a whole metre here.',C:'180 cm would be 1 m and 80 cm. The extra piece is only 8.'},after:'100 cm + 8 cm = 108 cm.',hint:'How many cm are in the metre?'},
  {k:'choose',story:'Ravi says, “A path of 2 km 40 m is 240 m long.”',say:'What went wrong?',pic:km(2,40),options:[{t:'2 km is 2,000 m',ok:true},{t:'He should take 40 away',why:'The 40 m is extra path, so it is added on.'},{t:'1 km is 100 m, so he is right',why:'A kilometre is much longer. It is 1,000 m.'}],then:[...km(2,40,false),...say('2,040 m',22,12,'green')],after:'2,000 m and 40 m make 2,040 m.',hint:'How many metres in one kilometre?'},
  {k:'type',say:'1 km 300 m = ? m',pic:km(1,300),answer:'1300',unit:'m',wrong:{'400':'1 km is 1,000 m, not 100 m.','13000':'Add 1,000 and 300.','301':'1 km is 1,000 m, not 1 m.'},then:km(1,300,false),after:'1,000 m + 300 m = 1,300 m.',hint:'Change the km first.'},
  {k:'drag',say:'Split 250 cm. Drag the numbers into the boxes.',pic:[box('t',80,16,60,18,'orange','250 cm',{size:11,flat:true,line:true}),box('z1',54,48,26,17,'white','',{flat:true,line:true}),text('u1',72,52,'m',11,'ink',{at:'start'}),box('z2',104,48,26,17,'white','',{flat:true,line:true}),text('u2',122,52,'cm',11,'ink',{at:'start'}),box('a',34,76,24,15,'yellow','2',{size:11}),box('b',64,76,24,15,'yellow','50',{size:11}),box('c',94,76,24,15,'yellow','25',{size:11}),box('d',124,76,24,15,'yellow','0',{size:11})],move:['a','b','c','d'],into:{z1:['a'],z2:['b']},wrong:'Take out whole hundreds first. Each 100 cm is 1 m.',after:'200 cm is 2 m, and 50 cm is left: 2 m 50 cm.',hint:'How many hundreds are in 250?'},
  {k:'type',say:'5,100 ml = 5 litres and ? ml',pic:[...[0,1,2,3,4].map(i=>box(`j${i}`,26+i*24,42,20,40,'sky','1 L',{size:8,flat:true,line:true})),box('r',146,60,18,4,'sky',undefined,{flat:true,line:true}),text('q',146,48,'? ml',8)],answer:'100',unit:'ml',wrong:{'10':'Take 5,000 from 5,100.','5100':'That is all of it. The 5 litres are counted already.','1':'What is left after 5,000 ml?'},after:'5,000 ml is 5 litres, and 100 ml is left.',hint:'5 litres is 5,000 ml.'},
  {k:'type',say:'A bag of rice is 2 kg 50 g. How many grams?',pic:[box('a',40,42,34,36,'brown','1 kg',{size:10}),box('b',80,42,34,36,'brown','1 kg',{size:10}),box('c',118,56,14,8,'yellow'),text('t',130,44,'50 g',9),text('q',80,80,'= ? g',12)],answer:'2050',unit:'g',wrong:{'250':'2 kg is 2,000 g, not 200 g.','2500':'2,500 g is 2 kg and 500 g. The bag has only 50 g more.','52':'Change the kg into grams first.'},after:'2,000 g + 50 g = 2,050 g.',hint:'1 kg is 1,000 g.'},
  {k:'many',say:'Tap every pair that is equal.',cards:['3 m 5 cm = 305 cm','1 km 50 m = 150 m','4 L 200 ml = 4,200 ml','2 m 30 cm = 230 cm','3 kg 800 g = 380 g'],ok:[0,2,3],wrong:{1:'1 km is 1,000 m, so it is 1,050 m.',4:'3 kg is 3,000 g.'},after:'A metre has 100 cm. A km, kg or litre has 1,000 small ones.',hint:'Check how big the first unit is.'},
 ],
 film:{scenes:[
  {say:'Jun wants to say how long this ribbon is.',pic:ribbon(1,35,{parts:false}).map(s=>s.id==='c'&&s.k==='box'?{...s,t:'?'}:s)},
  {say:'One metre fits, but there is some left over.',pic:ribbon(1,0),then:ribbon(1,35)},
  {say:'So we use two units: one metre thirty five centimetres.',pic:ribbon(1,35),then:[...ribbon(1,35),...say('1 m 35 cm',76,14,'orange')]},
  {say:'Jun needs it all in centimetres. How many is that?',pic:ribbon(1,35),ask:{options:['135','36','1035'],ok:0,no:{1:'The metre is a hundred centimetres, not one.',2:'A metre is one hundred centimetres, not one thousand.'}}},
  {say:'The metre is a hundred. Add thirty five. One hundred and thirty five.',pic:ribbon(1,35),then:[...ribbon(1,35,{parts:true}),...say('100 + 35 = 135 cm',76,13,'green')]},
  {say:'Kilometres work the same way. Here are two kilometres and forty metres.',pic:km(2,40)},
  {say:'How many metres altogether?',pic:km(2,40),ask:{options:['Two thousand and forty','Two hundred and forty'],ok:0,no:{1:'Each kilometre is a thousand metres.'}}},
  {say:'Each kilometre is a thousand metres. So two thousand and forty.',pic:km(2,40),then:[...km(2,40,false),...say('2,040 m',22,12,'green')]},
  {say:'Change the big unit first, then add the little bit.',pic:ribbon(2,30,{u:56}),then:[...ribbon(2,30,{u:56,parts:true}),...say('200 + 30 = 230 cm',76,13,'green')]},
 ]},
};
export default lesson;
