import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bag,balance,load,marble} from './shared-ratio';

/**
 * Keep it balanced. The idea: an equation is a level balance; whatever you do to one side, do to the other.
 * What children get wrong: they take away from one side only, and they read 3x as 3 + x.
 */
const eq=(t:string,y=12):Picture=>[text('eq',80,y,t,11)];
/** bags and marbles on the left, marbles on the right. */
const see=(bags:number,l:number,r:number,t:string,tip=0):Picture=>[...balance(tip),...load('L',0,bags,l,{tip,w:bags>4?11:14}),...load('R',1,0,r,{tip}),...eq(t)];
/** Lift a picture to make room for answer cards underneath. */
const up=(p:Picture,by=14):Picture=>p.filter(s=>s.id!=='eq').map(s=>({...s,y:s.y-by,...('y2' in s?{y2:s.y2-by}:{})} as typeof s));
/** After sharing: each bag beside its own marbles. */
const match=(n:number,each:number,t:string):Picture=>[...eq(t),...Array.from({length:n},(_,i)=>{const x=80+(i-(n-1)/2)*Math.min(44,150/n);return [...bag(`Lb${i}`,x,38,16),...Array.from({length:each},(_,k)=>marble(`m${i}_${k}`,x+(k%3-1)*8,61+Math.floor(k/3)*8,3.2))];}).flat()];
const lesson:FlowLesson={
 can:'solve an equation by doing the same thing to both sides',
 beats:[
  {k:'slide',say:'The bag hides marbles. Slide the right side until level.',min:1,max:12,start:3,goal:8,pic:v=>{const tip=Math.sign(v-8);return [...balance(tip),...load('L',0,1,3,{tip}),...load('R',1,0,v+3,{tip}),...eq(v===8?'x + 3 = 11':`right side: ${v+3}`)];},off:v=>v<8?'The left side is still heavier.':'Now the right side is heavier.',after:'This bag holds 8 marbles, so x + 3 = 11 balances when x is 8.',hint:'The beam is level when both sides weigh the same.'},
  {k:'tap',say:'Take 3 from the left only. What happens? Tap it.',pic:[...up(see(1,3,11,'')),box('a',26,82,44,8,'white','stays level',{size:6.5,line:true,flat:true}),box('b',80,82,44,8,'white','tips right',{size:6.5,line:true,flat:true}),box('c',134,82,44,8,'white','tips left',{size:6.5,line:true,flat:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'The left side loses weight and the right does not. Can it stay level?',c:'The left side got lighter. Which side is heavier now?'},then:up(see(1,0,11,'',1)),after:'It tips. One side only breaks the balance.',hint:'Which side would become lighter?'},
  {k:'choose',say:'How do we get the bag alone and stay level?',pic:see(1,3,11,'x + 3 = 11'),options:[{t:'Take 3 from both sides',ok:true},{t:'Take 3 from the left',why:'You just saw that tip the balance. What must the other side do?'},{t:'Add 3 to both sides',why:'Level, yes, but the bag now has even more beside it.'}],then:see(1,0,8,'x = 8'),after:'Same from both sides: the bag balances 8 marbles.',hint:'You want the 3 gone, and the beam level.'},
  {k:'type',say:'x + 5 = 12. What is x?',pic:see(1,5,12,'x + 5 = 12'),answer:'7',wrong:{'17':'That adds 5. Take 5 from both sides.','12':'The bag shares the left pan with 5 marbles.','5':'5 is what sits beside the bag. What is inside?'},then:see(1,0,7,'x = 7'),after:'Take 5 from both sides: x = 7.',hint:'Remove the loose marbles from both sides.'},
  {k:'choose',say:'Three equal bags. What does 3x mean?',pic:see(3,0,12,'3x = 12'),options:[{t:'3 × x',ok:true},{t:'3 + x',why:'That would be one bag and 3 loose marbles. Count the bags.'},{t:'30 + x',why:'The 3 counts bags. It is not a digit in a bigger number.'}],after:'3x means three lots of x.',hint:'How many bags are on the pan?'},
  {k:'drag',say:'Share 3x = 12 fairly. Drag every marble to a bag.',pic:[...[30,80,130].flatMap((x,i)=>[box(`z${i}`,x,56,44,30,'pale','',{flat:true,line:true}),...bag(`g${i}`,x,27,17)]),...Array.from({length:12},(_,i)=>marble(`m${i}`,14+i*12,81,4))],move:Array.from({length:12},(_,i)=>`m${i}`),into:{z0:4,z1:4,z2:4},wrong:'The bags are equal. Each one needs the same number.',then:match(3,4,'x = 4'),after:'Both sides split into 3 equal groups: one bag is 4.',hint:'12 marbles, 3 bags. Deal them out.'},
  {k:'watch',say:'Two steps now: 2x + 3 = 11.',pic:see(2,3,11,'2x + 3 = 11'),then:see(2,0,8,'2x = 8'),after:'First take 3 from both sides. Now 2x = 8.'},
  {k:'type',say:'2x = 8. So what is one x?',pic:see(2,0,8,'2x = 8'),answer:'4',wrong:{'6':'Do not take 2 away. There are 2 bags to share 8.','16':'That is twice 8. Each bag gets half.','8':'8 is what both bags hold together.'},then:match(2,4,'x = 4'),after:'Halve both sides: x = 4. Check: 2 × 4 + 3 = 11.',hint:'2 equal bags weigh the same as 8 marbles.'},
  {k:'choose',story:'Ravi solves 5x = 20. He writes x = 20 − 5 = 15.',say:'What should he do?',pic:see(5,0,20,'5x = 20'),options:[{t:'Divide both sides by 5',ok:true},{t:'Ravi is right',why:'Put 15 in every bag. Do five bags of 15 make 20?'},{t:'Multiply both sides by 5',why:'That gives 25x = 100. You want one bag, not more.'}],then:match(5,4,'x = 4'),after:'5 bags share 20 equally: x = 4.',hint:'5x is 5 × x. What undoes times 5?'},
  {k:'type',say:'Solve 3x + 4 = 19. What is x?',pic:see(3,4,19,'3x + 4 = 19'),answer:'5',wrong:{'15':'That is 3x. Now share it between 3 bags.','23':'Take 4 from both sides, do not add.','12':'First take 4 from 19, then divide by 3.'},then:match(3,5,'x = 5'),after:'19 − 4 = 15, then 15 ÷ 3 = 5.',hint:'Loose marbles first, then share between the bags.'},
  {k:'type',story:'Siti buys 4 tickets of equal price and a $2 map. She pays $30.',say:'Solve 4x + 2 = 30. What does one ticket cost?',answer:'7',unit:'$',pic:[...[0,1,2,3].map(i=>box(`t${i}`,28+i*27,40,24,20,'yellow','x',{size:11})),box('m',139,40,22,20,'sky','$2',{size:9}),{id:'br',k:'brace',x:16,x2:150,y:57,t:'$30',size:10}],wrong:{'8':'Take away the map’s $2 first, then share $28.','28':'That is the price of all 4 tickets.','32':'Subtract the $2. Do not add it.'},after:'4x = 28, so one ticket is $7.',hint:'What did the 4 tickets cost together?'},
 ],
 film:{scenes:[
  {say:'A bag of marbles sits with three loose ones. Together they balance eleven marbles.',pic:see(1,3,11,'')},
  {say:'How many are hiding in the bag? We may not open it.',pic:see(1,3,11,''),then:see(1,3,11,'x + 3 = 11')},
  {say:'Jun grabs the three loose marbles from the left. What will happen?',pic:see(1,3,11,'x + 3 = 11'),ask:{options:['It tips to the right','It stays level'],ok:0,no:{1:'The left side just got lighter. Would it really stay level?'}}},
  {say:'Down goes the right side. The two sides are not equal any more.',pic:see(1,3,11,'x + 3 = 11'),then:see(1,0,11,'not equal',1)},
  {say:'So take three from the other side too. Level again!',pic:see(1,0,11,'not equal',1),then:see(1,0,8,'x = 8')},
  {say:'The bag balances eight marbles. We never opened it!',pic:see(1,0,8,'x = 8'),then:see(1,0,8,'x = 8').map(s=>s.id==='eq'?{...s,size:14,fill:'green'} as typeof s:s)},
  {say:'Now two equal bags and one marble balance nine marbles.',pic:see(2,1,9,'2x + 1 = 9')},
  {say:'What should we do first?',pic:see(2,1,9,'2x + 1 = 9'),ask:{options:['Take one from both sides','Halve the left side'],ok:0,no:{1:'Halving just one side would tip it. What can we do to both?'}}},
  {say:'Take one from each side. Two bags balance eight.',pic:see(2,1,9,'2x + 1 = 9'),then:see(2,0,8,'2x = 8')},
  {say:'Share both sides into two equal groups. Each bag holds four.',pic:see(2,0,8,'2x = 8'),then:match(2,4,'x = 4')},
  {say:'Whatever you do to one side, do to the other.',pic:see(1,0,8,'x = 8'),then:see(1,0,8,'same to both sides')},
 ]},
};
export default lesson;
