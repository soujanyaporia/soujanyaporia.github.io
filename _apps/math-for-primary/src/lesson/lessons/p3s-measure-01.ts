import {box,dot,line,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Kilometres and millilitres. The idea: pick the unit to fit the size: a long trip in km (1000 m each), a small drink in ml (1000 make 1 litre).
 * What children get wrong: they choose the unit by habit, or think 100 m or 100 ml make the big one.
 */
/** A road from home, 1 km long on the board. `m` metres have been walked. */
const road=(m:number,y=54,more:Picture=[]):Picture=>[line('road',16,y,144,y,'grey',{w:4}),line('done',16,y,16+128*m/1000,y,'orange',{w:4}),...Array.from({length:11},(_,i)=>line(`t${i}`,16+12.8*i,y-4,16+12.8*i,y+4,'ink',{w:.8})),pic('home','house',16,y-25,16),pic('me','boy',16+128*m/1000,y-10,13),text('z0',16,y+14,'0',8),text('z1',144,y+14,'1,000 m',8),...more];
/** A jug that holds 1 litre, with `ml` in it. */
const jug=(ml:number,x=60,id='j',label=true):Picture=>{const h=70,top=10;return [box(`${id}g`,x,top+h/2,34,h,'white',undefined,{flat:true,line:true,r:2}),box(`${id}w`,x,top+h-h*ml/2000,32,Math.max(.5,h*ml/1000),'sky',undefined,{flat:true,r:1}),...[250,500,750,1000].flatMap(v=>[line(`${id}m${v}`,x+9,top+h-h*v/1000,x+17,top+h-h*v/1000,'ink',{w:.8}),...(label?[text(`${id}n${v}`,x+21,top+h-h*v/1000+2.6,v===1000?'1,000 ml':String(v),7,'ink',{at:'start'})]:[])])].map(s=>s.id===`${id}w`?{...s,y:top+h-h*ml/2000}:s);};
/** A spoon with a little medicine in it. */
const spoon=(x:number,y:number):Picture=>[box('sh',x+16,y,34,6,'grey',undefined,{r:3,flat:true}),dot('sb',x-10,y,14,'grey'),dot('sm',x-10,y,10,'pink')];
/** The way from home to school: two stretches of 1 km each. */
const trip=(known:boolean):Picture=>[...[0,1].map(i=>box(`km${i}`,48+i*64,56,64,12,'orange',known?'1 km':undefined,{size:8,flat:true,line:true})),pic('home','house',18,36,18),pic('me','girl',34,38,15),pic('sch','house',142,36,22),text('hl',20,76,'home',8),text('sl',140,76,'school',8),...(known?[]:[text('qq',80,36,'how far?',11)])];
const card=(id:string,x:number,y:number,t:string,w=34,fill:Paint='white')=>box(id,x,y,w,16,fill,t,{size:7,line:true});
const things=(extra:Picture=[]):Picture=>[pic('mrt','bus',30,30,30),text('a',30,58,'bus trip',8),pic('cup','cup',80,30,26),text('b',80,58,'cup of milo',8),pic('bk','book',130,30,26),text('c',130,58,'book',8),...extra];
const lesson:FlowLesson={
 can:'use kilometres for long trips and millilitres for small drinks',
 beats:[
  {k:'slide',say:'Walk from home. Slide until you have gone 1 kilometre.',min:0,max:1000,step:100,start:200,goal:1000,pic:v=>road(v,54,[text('v',80,82,v===1000?'1,000 m = 1 km':`${v} m`,11,v===1000?'green':'ink')]),off:v=>`You have walked ${v} m. 1 km is further.`,after:'1 kilometre is 1,000 metres. That is a long walk.',hint:'Go all the way to the end of the road.'},
  {k:'slide',say:'Pour water in. Slide until you have 1 litre.',min:0,max:1000,step:250,start:250,goal:1000,pic:v=>[...jug(v),text('v',128,50,v===1000?'1 L':`${v} ml`,13,v===1000?'green':'blue')],off:v=>`${v} ml so far. 1 litre is more.`,after:'1,000 millilitres make 1 litre. One millilitre is tiny.',hint:'Fill it to the top mark.'},
  {k:'tap',say:'Which one would you measure in kilometres? Tap it.',pic:things([card('t1',30,74,'this one'),card('t2',80,74,'this one'),card('t3',130,74,'this one')]),hit:['t1','t2','t3'],ok:['t1'],wrong:{t2:'A cup is small. We measure what is in it, in millilitres.',t3:'A book fits in your hands. A kilometre is a long walk.'},after:'A bus trip is long, so we use km.',hint:'Which one goes a very long way?'},
  {k:'drag',say:'Drag each one to km or ml.',pic:[box('zk',44,30,68,46,'pale','',{flat:true,line:true}),box('zm',116,30,68,46,'pale','',{flat:true,line:true}),text('hk',44,61,'km',11),text('hm',116,61,'ml',11),card('p1',24,78,'MRT ride',36,'yellow'),card('p2',62,78,'medicine',36,'yellow'),card('p3',100,78,'car trip',36,'yellow'),card('p4',138,78,'juice box',36,'yellow')],move:['p1','p2','p3','p4'],into:{zk:['p1','p3'],zm:['p2','p4']},wrong:'Is it a long trip, or a small amount of liquid?',after:'Long trips in km. Small drinks in ml.',hint:'Rides and drives are trips.'},
  {k:'choose',say:'A spoon of medicine holds about…',pic:[...spoon(48,45),text('q',116,50,'one spoon?',12)],options:[{t:'5 ml',ok:true},{t:'5 litres',why:'5 litres would fill five big cartons. Can a spoon hold that?'},{t:'500 ml',why:'500 ml is a whole bottle of water.'}],after:'A spoon holds about 5 ml.',hint:'A spoon is very small.'},
  {k:'type',say:'Ben walks 1 km. How many metres is that?',pic:road(1000,54).map(s=>s.id==='z1'&&s.k==='text'?{...s,t:'1 km'}:s),answer:'1000',unit:'m',wrong:{'100':'100 m is one short run. 1 km is ten of those.','10':'Look at the end of the road.','1':'1 is in km. We want metres.'},after:'1 km is 1,000 m.',hint:'Read the end of the road.'},
  {k:'type',say:'A bus goes 2 km, then 400 m more. How many metres?',pic:[pic('b','bus',30,30,28),...[0,1].map(i=>box(`k${i}`,38+i*42,58,42,14,'orange','1 km',{size:8,flat:true,line:true})),box('m',112,58,17,14,'yellow',undefined,{flat:true,line:true}),text('mt',112,78,'400 m',8)],answer:'2400',unit:'m',wrong:{'402':'2 km is 2,000 m, not 2 m.','600':'Each km is 1,000 m, not 100 m.','2004':'400 m stays 400, in the hundreds place.'},after:'2,000 m and 400 m make 2,400 m.',hint:'Change the 2 km into metres first.'},
  {k:'choose',story:'Mei writes, “3,200 ml is 32 litres.”',say:'What went wrong?',pic:[...[0,1,2].flatMap(i=>jug(1000,22+i*38,`j${i}`,false)),...jug(200,136,'r',false),...[0,1,2].map(i=>text(`L${i}`,22+i*38,88,'1 L',8)),text('L3',136,88,'200 ml',8)],options:[{t:'1 litre is 1,000 ml, not 100',ok:true},{t:'It should be 3,200 litres',why:'That is thousands of big cartons. ml are very small.'},{t:'She is right',why:'Count the jugs. Are there 32 full ones?'}],after:'3,200 ml is 3 litres and 200 ml.',hint:'How many millilitres fill one jug?'},
  {k:'type',say:'4 litres = ? ml',pic:[...[0,1,2,3].flatMap(i=>jug(1000,22+i*38,`j${i}`,false)),...[0,1,2,3].map(i=>text(`L${i}`,22+i*38,88,'1 L',8))],answer:'4000',unit:'ml',wrong:{'400':'Each litre is 1,000 ml, not 100.','40':'Count 1,000 for each jug.','1004':'4 jugs of 1,000 ml each.'},after:'4 jugs of 1,000 ml make 4,000 ml.',hint:'Count in thousands.'},
  {k:'many',say:'Tap every one that makes sense.',cards:['The school is 2 km away','Ravi drinks 250 ml of milk','My pencil is 15 km long','The bath holds 5 ml','We drove 30 km'],ok:[0,1,4],wrong:{2:'15 km is further than a long walk. A pencil fits in a case.',3:'5 ml is one spoon. A bath needs much more.'},after:'Always ask: does this size make sense?',hint:'Picture each one.'},
 ],
 film:{scenes:[
  {say:'Siti says she lives two millilitres from school. Does that sound right?',pic:[pic('g','girl',32,50,36),text('t',106,48,'2 ml away?',17)]},
  {say:'Millilitres are for liquid. A tiny spoon holds about five.',pic:[...spoon(48,45),text('t',120,52,'5 ml',20,'blue')]},
  {say:'One thousand of them fill one litre.',pic:[...jug(0),text('v',128,50,'',13)],then:[...jug(1000),text('v',128,50,'1 L',16,'blue')]},
  {say:'For a long way, we use kilometres. One is a thousand metres.',pic:road(0),then:road(1000,54,[text('v',80,82,'1 km',13,'orange')])},
  {say:'So which unit for the trip to school?',pic:trip(false),ask:{options:['Kilometres','Millilitres'],ok:0,no:{1:'Millilitres measure liquid. A trip is a length.'}}},
  {say:'Kilometres. Siti lives two kilometres away.',pic:trip(false),then:[...trip(true),text('v',80,86,'1 km + 1 km = 2 km',10,'green')]},
  {say:'She drinks a cup of soya milk on the way. Which unit now?',pic:[pic('c','cup',80,42,46)],ask:{options:['Millilitres','Kilometres'],ok:0,no:{1:'Kilometres measure long ways, not drinks.'}}},
  {say:'Millilitres. A small cup holds two hundred and fifty.',pic:[pic('c','cup',80,42,46)],then:[pic('c','cup',40,45,46),text('t',112,50,'250 ml',20,'blue')]},
  {say:'Long trips in kilometres. Small drinks in millilitres.',pic:[pic('b','bus',42,34,36),text('k',42,70,'km',18,'orange'),pic('c','cup',118,34,36),text('m',118,70,'ml',18,'blue')]},
 ]},
};
export default lesson;
