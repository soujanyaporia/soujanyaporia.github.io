import {box,brace,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Change the units. The idea: the length stays the same; when each unit is smaller, you need more of them.
 * What children get wrong: they divide when they should multiply, or use 100 for every pair.
 */
/** One ribbon 2 m long, measured with `n` equal pieces. */
const cut=(n:number,label:string,t=''):Picture=>[box('r',80,40,130,10,'purple',undefined,{flat:true}),...Array.from({length:n},(_,i)=>box(`p${i}`,15+130/n*(i+.5),58,130/n,14,i%2?'sky':'yellow',n<=4?label:undefined,{size:9,flat:true,line:true})),brace('br',15,145,31,'2 m',{over:true,size:10}),...(t?[text('e',80,82,t,11)]:[])];
/** The same 2 m measured in centimetres: all 200 of them, with every tenth mark long. */
const fine=(t:string):Picture=>[...cut(1,'').slice(0,1),box('p0',80,58,130,14,'yellow',undefined,{flat:true,line:true}),...Array.from({length:199},(_,i)=>line(`c${i}`,15+.65*(i+1),51,15+.65*(i+1),(i+1)%10?55:(i+1)%100?59:65,'ink',{w:.2})),brace('br',15,145,31,'2 m',{over:true,size:10}),text('e',80,82,t,11)];
/** n big units, each written as its small ones. */
const bigs=(n:number,big:string,small:string,open=false,u=30):Picture=>Array.from({length:n},(_,i)=>box(`b${i}`,80+(i-(n-1)/2)*u,40,u,22,open?'yellow':'orange',open?small:big,{size:open?7:8.5,flat:true,line:true}));
const say=(t:string,y=74,size=13,fill:'ink'|'green'|'orange'='ink'):Picture=>[text('e',80,y,t,size,fill)];
const ladder=(a:string,b:string,c:string,d:string):Picture=>[...[a,b,c,d].map((t,i)=>box(`l${i}`,80,13+i*21,118,18,i%2?'pale':'sky',t,{size:10,flat:true,line:true}))];
const lesson:FlowLesson={
 can:'change between big and small units of length, mass and volume',
 beats:[
  {k:'slide',say:'A 2 m ribbon. Slide to measure it in half metres.',min:1,max:8,start:2,goal:4,pic:v=>cut(v,v===2?'1 m':v===4?'50 cm':'',v===1?'1 piece':`${v} pieces`),off:v=>`${v===1?'1 piece':`${v} pieces`}. Half metres need 4.`,after:'Smaller pieces, so you need more of them. The ribbon did not change.',hint:'Two halves make each metre.'},
  {k:'slide',say:'Now in centimetres. Slide to how many cm 2 m is.',min:0,max:400,step:50,start:50,goal:200,pic:v=>[box('a',48,36,64,20,'orange','1 m',{size:11,flat:true,line:true}),box('b',112,36,64,20,'orange','1 m',{size:11,flat:true,line:true}),...say(`2 m = ${v} cm ?`,72,14,v===200?'green':'ink')],off:v=>`${v} cm? Each metre is 100 cm.`,after:'2 m is 200 cm. The number is bigger because cm are smaller.',hint:'100 for each metre.'},
  {k:'tap',say:'Which needs the biggest number? Tap the unit.',pic:[box('r',80,26,130,12,'purple','one long path',{size:8,flat:true}),box('a',34,62,36,20,'white','in km',{size:10,line:true}),box('b',80,62,36,20,'white','in m',{size:10,line:true}),box('c',126,62,36,20,'white','in cm',{size:10,line:true})],hit:['a','b','c'],ok:['c'],wrong:{a:'A km is huge, so only a few of them fit.',b:'There is an even smaller unit here.'},after:'The smallest unit needs the biggest number.',hint:'Tiny units, lots of them.'},
  {k:'choose',story:'Siti changes 5 km into metres. She writes 500 m.',say:'What went wrong?',pic:bigs(5,'1 km','?',false,31),options:[{t:'1 km is 1,000 m, not 100',ok:true},{t:'She should write 5 m',why:'5 km is a long way. 5 m is a few steps.'},{t:'She should divide 5 by 100',why:'Metres are small, so we need more of them, not fewer.'}],then:[...bigs(5,'1 km','1,000 m',true,31),...say('5 km = 5,000 m',72,13,'green')],after:'5 lots of 1,000 m is 5,000 m.',hint:'What does one km hold?'},
  {k:'type',say:'3 kg = ? g',pic:bigs(3,'1 kg','',false,36),answer:'3000',unit:'g',wrong:{'300':'1 kg is 1,000 g, not 100 g.','30':'Each kg is 1,000 g.','1003':'3 lots of 1,000, not 1,000 and 3.'},then:[...bigs(3,'1 kg','1,000 g',true,36),...say('3,000 g',72,13,'green')],after:'3 lots of 1,000 g make 3,000 g.',hint:'1 kg is 1,000 g.'},
  {k:'drag',say:'Drag each number to its pair.',pic:[...['1 m =','1 km =','1 kg =','1 L ='].map((t,i)=>text(`t${i}`,48,18+i*19,t,10,'ink',{at:'end'})),...[0,1,2,3].map(i=>box(`z${i}`,68,15+i*19,30,15,'white','',{flat:true,line:true})),...['cm','m','g','ml'].map((t,i)=>text(`u${i}`,87,18+i*19,t,10,'ink',{at:'start'})),box('p0',128,18,30,15,'yellow','100',{size:10}),box('p1',128,37,30,15,'yellow','1,000',{size:10}),box('p2',128,56,30,15,'yellow','1,000',{size:10}),box('p3',128,75,30,15,'yellow','1,000',{size:10})],move:['p0','p1','p2','p3'],into:{z0:['p0'],z1:1,z2:1,z3:1},wrong:'One number in each box. Which pair uses only 100?',after:'Only metres and cm use 100. The others use 1,000.',hint:'Start with the metre: 100 cm.'},
  {k:'type',say:'4,000 ml = ? litres',pic:[...[0,1,2,3].map(i=>box(`j${i}`,38+i*28,40,24,40,'sky','?',{size:11,flat:true,line:true})),brace('br',26,134,64,'4,000 ml',{size:10})],answer:'4',unit:'L',wrong:{'40':'Each litre takes 1,000 ml, not 100.','4000000':'Litres are bigger, so there are fewer of them.','400':'Make groups of 1,000.'},after:'Bigger unit, smaller number: 4,000 ml is 4 litres.',hint:'How many thousands?'},
  {k:'choose',say:'6,000 m is how many kilometres?',pic:[box('a',44,40,46,24,'sky','6,000 m',{size:10}),{id:'ar',k:'line',x:72,y:40,x2:92,y2:40,arrow:true,w:1.5},box('b',120,40,46,24,'orange','? km',{size:11})],options:[{t:'6 km',ok:true},{t:'6,000,000 km',why:'A km is bigger than a metre, so we need fewer of them.'},{t:'60 km',why:'Each km takes 1,000 m, not 100.'}],after:'6,000 m makes 6 groups of 1,000 m: 6 km.',hint:'Small to big means fewer.'},
  {k:'many',say:'Tap every one that is right.',cards:['7 m = 700 cm','2 km = 200 m','800 cm = 8 m','5 L = 5,000 ml','9,000 g = 90 kg'],ok:[0,2,3],wrong:{1:'2 km is 2,000 m.',4:'9,000 g is 9 kg.'},after:'Big to small, the number grows. Small to big, it shrinks.',hint:'Check 100 or 1,000.'},
  {k:'type',story:'Ben runs 3 km at East Coast Park.',say:'How many metres does he run?',pic:[pic('b','boy',34,42,34),pic('t','tree',126,42,40),text('k',80,48,'3 km',16)],answer:'3000',unit:'m',wrong:{'300':'1 km is 1,000 m.','30':'Metres are small, so there are lots of them.','1003':'3 lots of 1,000 m.'},after:'3 km is 3,000 m.',hint:'1,000 m in each km.'},
 ],
 film:{scenes:[
  {say:'Ali has one ribbon, two metres long.',pic:cut(1,'2 m')},
  {say:'He measures it in metres. Two of them.',pic:cut(1,'2 m'),then:cut(2,'1 m')},
  {say:'Now in centimetres, which are tiny. Will the number be bigger or smaller?',pic:cut(2,'1 m'),ask:{options:['Bigger','Smaller','The same'],ok:0,no:{1:'Tiny pieces. Would you need more of them or fewer to cover the ribbon?',2:'The ribbon is the same, but the pieces are not.'}}},
  {say:'Bigger! Two hundred centimetres. The ribbon did not change at all.',pic:cut(2,'1 m'),then:fine('200 cm')},
  {say:'Changing to a smaller unit: multiply. Each metre holds a hundred.',pic:bigs(2,'1 m','100 cm',false,50),then:[...bigs(2,'1 m','100 cm',true,50),...say('2 × 100 = 200',72,13)]},
  {say:'But a kilometre holds a thousand metres. So does a kilogram with grams.',pic:ladder('1 m = 100 cm','1 km = 1,000 m','1 kg = 1,000 g','1 L = 1,000 ml')},
  {say:'Four kilometres. How many metres?',pic:bigs(4,'1 km','',false,32),ask:{options:['Four thousand','Four hundred'],ok:0,no:{1:'A kilometre holds a thousand metres, not a hundred.'}}},
  {say:'Four thousand. Four lots of one thousand.',pic:bigs(4,'1 km','',false,32),then:[...bigs(4,'1 km','1,000 m',true,32),...say('4,000 m',72,13,'green')]},
  {say:'Smaller units, bigger number. Bigger units, smaller number.',pic:cut(2,'1 m'),then:fine('200 cm')},
 ]},
};
export default lesson;
