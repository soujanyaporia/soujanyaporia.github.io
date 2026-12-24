import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cups} from './shared-ratio';

/**
 * Find the missing number. The idea: find how many times as big the known number became; do the same to the other.
 * What children get wrong: they keep the gap the same (2 : 3 = 10 : 11).
 */
/** Two ratios side by side as a small table: top row becomes bottom row. */
const table=(a:string,b:string,c:string,d:string,m='',n=m,heads:[string,string]=['juice','water']):Picture=>[
 text('h1',54,11,heads[0],9,'orange'),text('h2',106,11,heads[1],9,'blue'),
 box('a',54,28,30,18,'pale',a,{size:11,line:true}),box('b',106,28,30,18,'pale',b,{size:11,line:true}),
 box('c',54,68,30,18,'white',c,{size:11,line:true}),box('d',106,68,30,18,'white',d,{size:11,line:true}),
 text('c1',80,32,':',12),text('c2',80,72,':',12),
 ...(m?[{id:'l',k:'line',x:35,y:30,x2:35,y2:66,fill:'green',w:1.6,arrow:true} as const,text('lt',22,51,m,11,'green')]:[]),
 ...(n?[{id:'r',k:'line',x:125,y:30,x2:125,y2:66,fill:'green',w:1.6,arrow:true} as const,text('rt',139,51,n,11,'green')]:[])];
/** k lots of 3 juice and 2 water. */
const lots=(k:number):Picture=>[...Array.from({length:k},(_,j)=>cups(`j${j}`,13,45-(k-1)*9+j*18,[{n:3,fill:'orange'},{n:2,fill:'sky'}],10)).flat(),text('a',122,38,`juice ${3*k}`,11,'orange'),text('b',122,60,`water ${2*k}`,11,'blue')];
const lesson:FlowLesson={
 can:'find the missing number in two equal ratios',
 beats:[
  {k:'slide',say:'3 juice to 2 water. Slide until there are 12 juice.',min:1,max:4,start:1,goal:4,pic:lots,off:v=>`That is ${3*v} juice. We want 12.`,after:'12 juice needs 8 water: both became 4 times as much.',hint:'Each row has 3 juice.'},
  {k:'choose',story:'Chen writes 2 : 3 = 10 : 11, because 2 went up by 8.',say:'What should he have done?',pic:table('2','3','10','11','+8','+8',['lime','water']),options:[{t:'Times 5, so 10 : 15',ok:true},{t:'Add 8, he is right',why:'Then 10 lime gets only 11 water. That is nearly half and half.'},{t:'Times 5 and add 8',why:'Choose one rule. Which keeps every group of 2 with 3?'}],then:table('2','3','10','15','× 5','× 5',['lime','water']),after:'2 became 10 by × 5, so 3 also takes × 5.',hint:'2 is how many times smaller than 10?'},
  {k:'slide',say:'5 : 3 = 30 : ? Slide until juice says 30.',min:1,max:8,start:1,goal:6,pic:v=>table('5','3',String(5*v),String(3*v),`× ${v}`),off:v=>`5 × ${v} = ${5*v}. We want 30.`,after:'× 6 gives 30 juice, so the water is 3 × 6 = 18.',hint:'Count in 5s.'},
  {k:'type',say:'First find the times. 4 times what is 20?',pic:table('4','7','20','?','× ?','',['red','white']),answer:'5',wrong:{'16':'That is what was added. We want times.','80':'That multiplies 4 and 20. What times 4 gives 20?'},then:table('4','7','20','?','× 5','× 5',['red','white']),after:'× 5 on the left, so × 5 on the right too.',hint:'Count in 4s up to 20.'},
  {k:'type',say:'So 4 : 7 = 20 : ? What is missing?',pic:table('4','7','20','?','× 5','× 5',['red','white']),answer:'35',wrong:{'23':'That adds 16. The right side also takes × 5.','12':'That adds 5. Multiply by 5.','28':'7 × 4 is 28. The multiplier is 5.'},then:table('4','7','20','35','× 5','× 5',['red','white']),after:'7 × 5 = 35, so 4 : 7 = 20 : 35.',hint:'Multiply 7 by the same 5.'},
  {k:'drag',say:'7 : 2 = ? : 12. Drag the number into place.',pic:[...table('7','2','','12','',"× 6",['flour','sugar']),box('p17',22,38,20,14,'yellow','17',{size:9}),box('p42',22,57,20,14,'yellow','42',{size:9}),box('p13',22,76,20,14,'yellow','13',{size:9})],move:['p17','p42','p13'],into:{c:['p42']},wrong:'2 became 12 by × 6. The 7 needs × 6 as well.',after:'7 × 6 = 42. It works from either side.',hint:'2 times what makes 12?'},
  {k:'choose',say:'18 : 24 = 3 : ? Which way now?',pic:table('18','24','3','?','','',['red','blue']),options:[{t:'4',ok:true},{t:'9',why:'That takes 15 from each. Divide instead.'},{t:'8',why:'24 ÷ 3 is 8. What was 18 divided by?'}],then:table('18','24','3','4','÷ 6','÷ 6',['red','blue']),after:'18 ÷ 6 = 3, so 24 ÷ 6 = 4. Missing numbers can be smaller.',hint:'18 became 3. What was it divided by?'},
  {k:'many',say:'These drinks taste like 3 juice to 5 water. Tap them.',cards:['6 : 10','5 : 7','9 : 15','8 : 10','30 : 50','5 : 3'],ok:[0,2,4],wrong:{1:'2 was added to each. That changes the taste.',3:'5 was added to each. That changes the taste.',5:'Juice and water are swapped.'},after:'Each right one is × 2, × 3 or × 10 on both sides.',hint:'Find one number that multiplies both 3 and 5.'},
  {k:'type',story:'A recipe uses 3 cups of rice for every 8 people. A party has 40 people.',say:'How many cups of rice?',pic:table('3','8','?','40','','',['rice','people']),answer:'15',wrong:{'35':'That subtracts 5 from 40. Find the times instead.','5':'5 is how many times. Now multiply 3 by it.','120':'40 people is 5 groups of 8, not 40 groups.'},then:table('3','8','15','40','× 5','× 5',['rice','people']),after:'40 is 8 × 5, so the rice is 3 × 5 = 15 cups.',hint:'Start with the column that has both numbers.'},
  {k:'type',story:'A map shows 2 cm for every 5 km. Two MRT stops are 12 cm apart on it.',say:'How many km apart are they?',pic:table('2','5','12','?','','',['cm','km']),answer:'30',wrong:{'15':'That adds 10 to 5. Find how many times 2 became 12.','6':'6 is the times. Multiply 5 by it.','60':'12 cm is 6 lots of 2 cm, not 12 lots.'},then:table('2','5','12','30','× 6','× 6',['cm','km']),after:'× 6 on both: 12 cm stands for 30 km.',hint:'2 × ? = 12.'},
 ],
 film:{scenes:[
  {say:'Aisha makes a drink with two cups of juice and three of water.',pic:cups('j0',46,45,[{n:2,fill:'orange'},{n:3,fill:'sky'}],12),then:table('2','3','','')},
  {say:'Today she pours ten cups of juice. The water number is a mystery.',pic:table('2','3','10','?','')},
  {say:'Her brother says, juice went up by eight, so water does too. Eleven!',pic:table('2','3','10','?',''),then:table('2','3','10','11','+8')},
  {say:'Would that taste the same?',pic:table('2','3','10','11','+8'),ask:{options:['No','Yes'],ok:0,no:{1:'Ten juice with eleven water is nearly half and half. Two with three is not so close.'}}},
  {say:'No. Look at the groups. Two became ten, that is five times.',pic:table('2','3','10','?',''),then:table('2','3','10','?','× 5','')},
  {say:'So how much water?',pic:table('2','3','10','?','× 5',''),ask:{options:['Fifteen','Eight','Thirty'],ok:0,no:{1:'That is three plus five. Every group of water comes five times.',2:'That is three times ten. How many times did the juice grow?'}}},
  {say:'Fifteen. Three times five, just like the juice.',pic:table('2','3','10','?','× 5',''),then:table('2','3','10','15','× 5')},
  {say:'It works downwards too. Sixteen to twelve is four to what?',pic:table('16','12','4','?',''),then:table('16','12','4','?','÷ 4','')},
  {say:'Divide both by four. The missing number is three.',pic:table('16','12','4','?','÷ 4',''),then:table('16','12','4','3','÷ 4')},
  {say:'Find how many times one number changed. Then do the same to the other.',pic:table('2','3','10','15','× 5',''),then:table('2','3','10','15','× 5')},
 ]},
};
export default lesson;
