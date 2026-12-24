import {box,dot,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cake,maths,slice} from './shared-fractionsb';
import base from './p5s-frac-01';

/**
 * A fraction is a division (foundation). The idea: cut every pizza into as many pieces as there are people,
 * each takes one from every pizza, so the share is (pizzas) over (people). What children get wrong: 5/2 for 2 ÷ 5.
 */
const PEOPLE:[string,Paint][]=[['Mei','orange'],['Ravi','sky'],['Siti','lime'],['Ben','pink'],['Jun','purple']];
const dealt=(v:number):Picture=>[...[48,112].flatMap((x,i)=>cake(`p${i}`,x,31,27,v,j=>PEOPLE[(i*v+j)%5][1])),
 ...PEOPLE.map(([n,f],k)=>box(`t${k}`,18+31*k,74,29,16,f,`${n}: ${Array.from({length:2*v},(_,g)=>g).filter(g=>g%5===k).length}`,{size:7.5,flat:true,line:true}))];
/** Mei takes her fifth from the first v pizzas. */
const gather=(v:number):Picture=>[dot('plate',80,66,23,'pale'),...[40,120].flatMap((x,i)=>cake(`p${i}`,x,23,19,5,j=>j===0&&i<v?'white':PEOPLE[j][1]).filter((_,j)=>!(j===0&&i<v))),
 ...[40,120].slice(0,v).map((x,i)=>slice(`p${i}_h`,x,23,19,5,0,'white')),...[40,120].slice(0,v).map((_,i)=>slice(`p${i}_0`,80,66,21,5,i,'orange')),pic('mei','girl',30,68,28),text('mn',130,71,'Mei’s plate',8)];
const onPlate:Picture=[dot('plate',42,45,36,'pale'),slice('p0_0',42,45,33,5,0,'orange'),slice('p1_0',42,45,33,5,1,'orange'),...maths('m',120,45,'2 ÷ 5 = 2/5',11,{4:'orange'})];
const pies=(n:number,y=30,r=19):Picture=>Array.from({length:n},(_,i)=>dot(`w${i}`,80-(n-1)*21+i*42,y,r,'yellow'));
const lesson:FlowLesson={
 ...base,
 can:'write a sharing as a fraction, the right way up',
 beats:[
  {k:'slide',say:'2 pizzas, 5 people. Slide to cut every pizza fairly.',min:1,max:6,start:2,goal:5,pic:dealt,off:()=>'The name cards are not all the same. Try another cut.',after:'Cut into 5, each person gets one piece from each pizza.',hint:'There are 5 people.'},
  {k:'slide',say:'Slide to move Mei’s pieces onto her plate.',min:0,max:2,start:0,goal:2,pic:gather,off:v=>`Mei still has ${2-v} to collect.`,after:'Her share is 2 pieces, and each is a fifth of a pizza.',hint:'One orange piece from each pizza.'},
  {k:'type',say:'What fraction of one pizza does each person get?',pic:dealt(5).filter(s=>s.id[0]==='p').map(s=>({...s,y:45})),answer:'2/5',wrong:{'5/2':'That is more than two pizzas each. There are only 2 to share.','1/5':'That is from one pizza. There are two pizzas.','2/10':'Each pizza is cut into 5, so a piece is a fifth, not a tenth.'},then:onPlate,after:'2 pizzas shared by 5 gives 2/5 each: 2 ÷ 5 = 2/5.',hint:'How many pieces, and how big is one?'},
  {k:'choose',story:'Ali says 2 pies shared by 5 people gives 5/2 of a pie each.',say:'What would you tell Ali?',pic:[...pies(2,28,19),...[0,1,2,3,4].map(i=>pic(`k${i}`,i%2?'boy':'girl',26+27*i,70,22))],options:[{t:'He swapped them: it is 2/5',ok:true},{t:'He is right',why:'5/2 of a pie is two and a half pies each. 5 people would need over 12 pies!'},{t:'It is 1/5 each',why:'That shares out only one pie.'}],then:maths('m',80,45,'2 ÷ 5 = 2/5',18,{4:'orange'}),after:'The pies being shared go on top.',hint:'Can anyone get more than a whole pie?'},
  {k:'type',say:'3 pies for 8 people. What fraction of a pie each?',pic:pies(3,45,20),answer:'3/8',wrong:{'8/3':'That is more than 2 pies each. Which number is shared?','1/8':'That is from one pie only. There are 3 pies.','5':'Sharing is not taking away.'},then:[...[0,1,2].flatMap((_,i)=>cake(`w${i}`,27+53*i,28,21,8,j=>j<1?'orange':'white')),...maths('m',80,72,'3 ÷ 8 = 3/8',13)],after:'An eighth from each of the 3 pies: 3/8.',hint:'Cut each pie into 8.'},
  {k:'drag',say:'Drag each share to its story.',pic:[...[['4 pies','7 people'],['7 pies','4 people']].flatMap(([a,b],i)=>[text(`a${i}`,42+76*i,11,a,9),text(`b${i}`,42+76*i,22,b,9),box(`z${i}`,42+76*i,43,66,32,'pale','',{flat:true,line:true})]),box('p',60,76,26,20,'yellow','7/4',{size:10}),box('q',100,76,26,20,'yellow','4/7',{size:10})],move:['p','q'],into:{z0:['q'],z1:['p']},wrong:'The number of pies goes on top.',after:'4 ÷ 7 = 4/7 and 7 ÷ 4 = 7/4.',hint:'More pies than people means more than 1 each.'},
  {k:'choose',say:'7 pancakes, 2 children. How much does each get?',pic:maths('q',80,45,'7 ÷ 2 = ?',20),options:[{t:'7/2',ok:true},{t:'2/7',why:'2 is the number of children. The pancakes go on top.'},{t:'1/2',why:'That shares only one pancake. There are 7.'},{t:'5',why:'Sharing is not taking away.'}],then:[...[0,1,2,3,4,5,6].map(i=>box(`c${i}`,20+20*i,28,17,17,i<3?'orange':i<6?'sky':'white',undefined,{flat:true,line:true})),box('h1',140,24,17,8.5,'orange',undefined,{flat:true,line:true}),box('h2',140,32.5,17,8.5,'sky',undefined,{flat:true,line:true}),...maths('m',80,68,'7 ÷ 2 = 7/2 = 3_1/2',12)],after:'3 whole ones and a half each: 7 halves.',hint:'Hand out whole ones first.'},
  {k:'many',say:'Tap every sharing where each gets less than 1.',cards:['3 ÷ 4','8 ÷ 3','5 ÷ 9','6 ÷ 2','7 ÷ 10'],ok:[0,2,4],wrong:{1:'8 things for 3 people: more than 2 each.',3:'6 ÷ 2 gives 3 each.'},after:'Fewer things than people means less than 1 each.',hint:'Are there fewer things than people?'},
  {k:'type',story:'A shop packs 5 kg of rice equally into 6 bags.',say:'How many kilograms are in each bag?',pic:[box('r',30,45,38,60,'yellow','5 kg',{size:11}),...Array.from({length:6},(_,i)=>pic(`g${i}`,'bag',76+i%3*30,28+Math.floor(i/3)*34,24))],answer:'5/6',wrong:{'6/5':'That is more than 1 kg in each bag: 6 bags would need over 7 kg.','1/6':'That is 1 kg shared into 6. There are 5 kg.','1':'6 bags of 1 kg need 6 kg. There are only 5.'},after:'5 ÷ 6 = 5/6, so each bag holds 5/6 kg.',hint:'The rice being shared goes on top.'},
 ],
};
export default lesson;
