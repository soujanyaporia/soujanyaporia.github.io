import {box,dot,line,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cake,maths,slice} from './shared-fractionsb';

/**
 * A fraction is a division. The idea: 3 pancakes shared by 4 is done by cutting every pancake into 4,
 * so each friend collects 3 quarters. What children get wrong: they divide the wrong way round (4/3).
 * The number being shared ends up on top because it counts the quarter pieces one friend collects.
 */
const KIDS:[string,Paint][]=[['Mei','orange'],['Ravi','sky'],['Siti','lime'],['Ben','pink']];
const PX=[34,80,126];
/** 3 pancakes each cut into v, the slices dealt out one at a time to the 4 friends. */
const dealt=(v:number,y=28,r=20):Picture=>PX.flatMap((x,i)=>cake(`p${i}`,x,y,r,v,j=>KIDS[(i*v+j)%4][1]));
const count=(v:number,k:number)=>Array.from({length:3*v},(_,g)=>g).filter(g=>g%4===k).length;
const tags=(v:number,y=72):Picture=>KIDS.map(([name,fill],k)=>box(`t${k}`,23+38*k,y,34,17,fill,`${name}: ${count(v,k)}`,{size:8,flat:true,line:true}));
/** Plain uncut pancakes. */
const plain=(xs:number[],y:number,r:number):Picture=>xs.map((x,i)=>dot(`w${i}`,x,y,r,'yellow'));
/** Mei takes her orange quarter from the first v pancakes onto her plate. */
const gather=(v:number):Picture=>[dot('plate',80,66,23,'pale'),...PX.flatMap((x,i)=>cake(`p${i}`,x,23,18,4,j=>j===0&&i<v?'white':KIDS[j][1]).filter((_,j)=>!(j===0&&i<v))),
 ...PX.slice(0,v).map((x,i)=>slice(`p${i}_hole`,x,23,18,4,0,'white')),
 ...[0,1,2].map(i=>i<v?slice(`p${i}_0`,80,66,20,4,i,'orange'):null).filter(s=>s!==null),pic('mei','girl',30,66,28),text('mn',130,69,'Mei’s plate',8)];
const onPlate:Picture=[dot('plate',40,45,34,'pale'),...[0,1,2].map(i=>slice(`p${i}_0`,40,45,31,4,i,'orange')),...maths('m',118,45,'3 ÷ 4 = 3/4',12,{4:'orange'})];
/** Two pizzas for three friends. */
const two=(cut:boolean):Picture=>[...[48,112].flatMap((x,i)=>cut?cake(`z${i}`,x,32,26,3,j=>KIDS[j][1]):[dot(`z${i}_0`,x,32,26,'yellow')]),pic('k0','girl',40,74,24),pic('k1','boy',80,74,24),pic('k2','girl',120,74,24)];
const plates:Picture=[dot('plate',46,45,36,'pale'),slice('z0_0',46,45,33,3,0,'orange'),slice('z1_0',46,45,33,3,1,'orange'),...maths('m',122,45,'2 ÷ 3 = 2/3',11,{4:'orange'})];
const lesson:FlowLesson={
 can:'see a fraction as a sharing: 3/4 is 3 shared by 4',
 beats:[
  {k:'slide',say:'3 pancakes, 4 friends. Slide to cut every pancake fairly.',min:1,max:6,start:1,goal:4,pic:v=>[...dealt(v),...tags(v)],off:v=>v===1?'Ben gets nothing at all. Cut the pancakes.':'Count the slices on the name cards. Someone gets more than the others.',after:'Cut into 4, everyone gets 3 slices: one from each pancake.',hint:'There are 4 friends. How many pieces could each pancake have?'},
  {k:'slide',say:'Slide to move Mei’s orange pieces onto her plate.',min:0,max:3,start:0,goal:3,pic:gather,off:v=>`Mei still has ${3-v} to collect.`,then:gather(3),after:'3 quarters fit on her plate. That is her whole share.',hint:'She takes one orange piece from each pancake.'},
  {k:'type',say:'What fraction of one pancake does each friend get?',pic:[...dealt(4,45,22)],answer:'3/4',wrong:{'4/3':'That is more than one whole pancake. There are only 3 to go round 4 friends.','1/4':'That is her piece from just one pancake. How many pancakes gave her a piece?','3/12':'She gets 3 pieces. How many of these pieces make one whole pancake?','1/3':'Her pieces are quarters. Count how many quarters she has.'},then:onPlate,after:'3 pancakes shared by 4 gives 3 quarters each. So 3 ÷ 4 = 3/4.',hint:'How big is one piece? How many pieces does one friend get?'},
  {k:'choose',story:'Ben says, “3 pancakes shared by 4 friends is 4/3 each.”',say:'What would you tell Ben?',pic:[...plain(PX,26,19),...[35,65,95,125].map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,70,24))],options:[{t:'He swapped them. It is 3/4',ok:true},{t:'Ben is right',why:'4/3 is more than a whole pancake each. 4 friends would need more than 5 pancakes!'},{t:'Each friend gets 1/4',why:'That shares out only one pancake. There are three.'}],then:[...dealt(4,28,20),...KIDS.map((_,k)=>pic(`k${k}`,k%2?'boy':'girl',23+38*k,70,22))],after:'The thing being shared goes on top. Each friend gets less than one whole.',hint:'Can each friend get more than one pancake?'},
  {k:'type',say:'2 pizzas, 3 friends. What fraction of a pizza each?',pic:two(false),answer:'2/3',wrong:{'3/2':'That is more than one pizza each. Which number is being shared?','1/3':'That is from one pizza only. There is a second pizza.','2/6':'Each pizza is cut in 3. How many pieces make one pizza?'},then:plates,after:'A third from each pizza makes 2 thirds. So 2 ÷ 3 = 2/3.',hint:'Cut each pizza into 3 and give out the pieces.'},
  {k:'drag',say:'Drag each share to its story.',pic:[box('a',42,32,70,56,'pale','',{flat:true,line:true}),box('b',118,32,70,56,'pale','',{flat:true,line:true}),text('a1',42,15,'3 cakes',9),text('a2',42,26,'5 children',9),text('b1',118,15,'5 cakes',9),text('b2',118,26,'3 children',9),box('p',60,76,26,22,'yellow','5/3',{size:10}),box('q',100,76,26,22,'yellow','3/5',{size:10})],move:['p','q'],into:{a:['q'],b:['p']},wrong:'Which number is the cakes? That one goes on top.',after:'3 ÷ 5 = 3/5 and 5 ÷ 3 = 5/3. Order matters.',hint:'More cakes than children means more than one cake each.'},
  {k:'choose',say:'5 waffles, 4 children. How much does each get?',pic:[...[0,1,2,3,4].map(i=>box(`w${i}`,20+30*i,28,24,24,'yellow',undefined,{line:true,flat:true})),...[35,65,95,125].map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,68,24))],options:[{t:'5/4 of a waffle',ok:true},{t:'4/5 of a waffle',why:'That is less than one. But there is at least one whole waffle for each child.'},{t:'1/4 of a waffle',why:'That is from one waffle only. There are five.'}],then:[...[35,65,95,125].flatMap((x,i)=>[box(`w${i}`,x,32,24,24,'orange','1',{flat:true,line:true}),box(`s${i}`,x,58,24,6,'orange',undefined,{flat:true,line:true})]),...maths('m',80,78,'5 ÷ 4 = 5/4 = 1_1/4',9)],after:'Each gets 1 whole waffle and 1 quarter: 5 quarters.',hint:'Give one whole waffle each first. Then cut the last one.'},
  {k:'many',say:'Tap every sharing where each one gets more than 1.',cards:['5 ÷ 4','3 ÷ 7','9 ÷ 2','4 ÷ 9','6 ÷ 5'],ok:[0,2,4],wrong:{1:'Only 3 things for 7 people. Can each get a whole one?',3:'4 things for 9 people. There are not enough to give one each.'},after:'When the top is bigger than the bottom, each gets more than 1.',hint:'Are there more things than people?'},
  {k:'type',story:'At a hawker stall, 8 cups are filled equally from 3 litres of sugarcane juice.',say:'How many litres are in each cup?',pic:[box('j',30,45,36,62,'lime','3 litres',{size:9}),...Array.from({length:8},(_,i)=>pic(`c${i}`,'cup',72+i%4*22,28+Math.floor(i/4)*34,19))],answer:'3/8',wrong:{'8/3':'That is more than 2 litres in every cup. The juice is what gets shared.','1/8':'That is 1 litre shared into 8 cups. There are 3 litres.','5':'Taking away does not share it. 3 litres are split 8 ways.'},after:'3 ÷ 8 = 3/8, so each cup has 3/8 of a litre.',hint:'What is being shared? That goes on top.'},
 ],
 film:{scenes:[
  {say:'Four friends are hungry, but there are only three pancakes.',pic:[...plain(PX,28,19),...[23,61,99,137].map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,70,26))]},
  {say:'Can each friend have a whole pancake?',pic:[...plain(PX,28,19),...[23,61,99,137].map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,70,26))],ask:{options:['No, less than one','Yes, one each'],ok:0,no:{1:'Count them. Three pancakes, four friends. Someone would have none.'}}},
  {say:'So cut every pancake into four equal pieces.',pic:PX.map((x,i)=>dot(`w${i}`,x,45,21,'yellow')),then:PX.flatMap((x,i)=>cake(`p${i}`,x,45,21,4,()=>'yellow'))},
  {say:'Each friend takes one quarter from every pancake. One colour for each friend.',pic:[...PX.flatMap((x,i)=>cake(`p${i}`,x,28,20,4,()=>'yellow')),...tags(0)],then:[...dealt(4),...tags(4)]},
  {say:'Watch Mei. Her orange pieces go onto her plate.',pic:gather(0),then:gather(3)},
  {say:'How much of a pancake is on Mei’s plate?',pic:gather(3),ask:{options:['Three quarters','Three twelfths','One quarter'],ok:0,no:{1:'There are twelve pieces altogether, but one whole pancake has only four of them.',2:'Count the orange pieces on her plate. There is more than one.'}}},
  {say:'Three quarters. Three shared by four is three quarters.',pic:gather(3),then:onPlate},
  {say:'Now two pizzas for three friends. Cut each pizza into three.',pic:two(false),then:two(true)},
  {say:'Each one takes a third from both. Two shared by three is two thirds.',pic:two(true),then:plates},
  {say:'Remember: what you share goes on top. The number of shares goes below.',pic:[...maths('m',80,45,'3 ÷ 4 = 3/4',15)],then:[...maths('m',80,34,'3 ÷ 4 = 3/4',15,{0:'orange',2:'blue'}),text('a',80,68,'shared, on top',9,'orange'),text('b',80,82,'shares, below',9,'blue'),line('l',20,56,140,56,'pale',{w:.8})]},
 ]},
};
export default lesson;
