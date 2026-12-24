import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {made,say} from './shared-early';

/** The idea: add and take away tens and ones; ten ones make one ten and a ten can open into ten ones. What children get wrong: 17 + 18 = 215, and 52 − 27 = 35. */
/** Tens sticks and ones cubes, with the number sentence underneath. */
const blk=(t:number,o:number,x=80,u=4.6):Picture=>made('b',t,o,x,62,u);
const under=(parts:(string|number)[]):Picture=>say('s',parts,80,11);
const show=(t:number,o:number,parts:(string|number)[]):Picture=>[...blk(t,o),...under(parts)];
/** Two piles side by side. */
const two=(a:number,b:number,parts:(string|number)[]):Picture=>[...made('a',Math.floor(a/10),a%10,44,62,4.4),...made('z',Math.floor(b/10),b%10,116,62,4.4),text('pl',80,42,'+',18),...under(parts)];
const lesson:FlowLesson={
 can:'add and take away numbers up to 100, changing tens and ones',
 beats:[
  {k:'slide',say:'Add ones to 28. Watch what happens at 30.',min:0,max:9,start:0,goal:5,pic:v=>show(Math.floor((28+v)/10),(28+v)%10,[28,'+',v,'=',28+v]),off:v=>`You added ${v}. Add 5.`,after:'10 ones became 1 ten. 28 + 5 = 33.',hint:'Count 5 ones.'},
  {k:'choose',say:'34 + 25. Which is right?',pic:two(34,25,[34,'+',25]),options:[{t:'59',ok:true},{t:'14',why:'3, 4, 2, 5 are not all ones. 3 and 2 are tens.'},{t:'509',why:'Add tens with tens, ones with ones. 5 tens is 50.'}],then:show(5,9,[34,'+',25,'=',59]),after:'Tens: 30 + 20. Ones: 4 + 5. That makes 59.',hint:'Join the sticks, then the cubes.'},
  {k:'choose',story:'Jay adds 17 + 18. He writes 215.',say:'What is the right answer?',pic:two(17,18,[17,'+',18]),options:[{t:'35',ok:true},{t:'215',why:'15 ones hold a ten! Move it over to the tens.'},{t:'25',why:'Do not lose the new ten from the ones.'}],then:show(3,5,[17,'+',18,'=',35]),after:'7 + 8 = 15, so one more ten. 35.',hint:'Ten ones make one ten.'},
  {k:'slide',say:'Take 6 from 40. Open a stick.',min:0,max:9,start:0,goal:6,pic:v=>show(v?3:4,v?10-v:0,[40,'−',v,'=',40-v]),off:v=>`You took ${v}. Take 6.`,after:'A ten opened into 10 cubes. 40 − 6 = 34.',hint:'Take 6 ones.'},
  {k:'choose',say:'52 − 27. There are only 2 ones. What now?',pic:show(5,2,[52,'−',27]),options:[{t:'Open a ten into ones',ok:true},{t:'Do 7 − 2',why:'We take 7 away from the ones we have, not the other way.'},{t:'Stop, it cannot be done',why:'52 is bigger than 27, so there is a way!'}],then:show(4,12,[52,'−',27]),after:'Now there are 4 tens and 12 ones.',hint:'Swap one stick for cubes.'},
  {k:'type',say:'Now 4 tens 12 ones. Take 27.',pic:show(4,12,[52,'−',27]),answer:'25',wrong:{'35':'The 7 ones come from 12 ones, not 2.','79':'We take away, so it gets smaller.'},then:show(2,5,[52,'−',27,'=',25]),after:'12 − 7 = 5, 4 tens − 2 tens = 2 tens.',hint:'Take 7 cubes, then 2 sticks.'},
  {k:'type',say:'63 + 9 = ?',pic:show(6,3,[63,'+',9]),answer:'72',wrong:{'62':'You lost the new ten.','612':'3 and 9 make 12. Move the ten to the tens.'},then:show(7,2,[63,'+',9,'=',72]),after:'3 + 9 = 12 makes one more ten. 72.',hint:'3 ones and 9 ones.'},
  {k:'type',story:'Aunty Siti baked 80 tarts. She sells 48.',say:'How many tarts are left?',pic:show(8,0,[80,'−',48]),answer:'32',wrong:{'48':'48 are sold. How many are left?','42':'You opened a ten, so only 7 tens remain before taking 4.','128':'Selling takes away.'},then:show(3,2,[80,'−',48,'=',32]),after:'80 − 48 = 32.',hint:'Open one ten first.'},
  {k:'many',say:'Tap every sum that makes a new ten.',cards:['25 + 4','36 + 7','48 + 2','51 + 6'],ok:[1,2],wrong:{0:'5 and 4 are only 9 ones.',3:'1 and 6 are only 7 ones.'},after:'6 + 7 and 8 + 2 reach ten or more.',hint:'Add just the ones.'},
  {k:'drag',say:'Put the numbers in order, smallest first.',pic:[...['a','b','c'].map((id,i)=>box(id,30+i*50,24,40,28,'pale','',{flat:true,line:true})),text('lo',30,47,'smallest',8,'blue'),text('hi',130,47,'biggest',8,'orange'),box('p',30,70,38,20,'white','30 + 8',{size:9,line:true}),box('q',80,70,38,20,'white','45 − 9',{size:9,line:true}),box('r',130,70,38,20,'white','29 + 5',{size:9,line:true})],move:['p','q','r'],into:{a:['r'],b:['q'],c:['p']},wrong:'Work out each one first.',after:'34, 36, 38: in order.',hint:'29 + 5 is 34.'},
 ],
 film:{scenes:[
  {say:'Jun is counting his stickers. He has twenty-eight.',pic:show(2,8,[28])},
  {say:'A friend gives him five more. Now the ones are getting crowded!',pic:show(2,8,[28,'+',5]),then:show(2,13,[28,'+',5])},
  {say:'Thirteen ones! What should we do with ten of them?',pic:show(2,13,[28,'+',5]),ask:{options:['Make one ten','Throw them away'],ok:0,no:{1:'They are still Jun’s stickers. Keep every one.'}}},
  {say:'Ten ones hop together into one new ten. Thirty-three!',pic:show(2,13,[28,'+',5]),then:show(3,3,[28,'+',5,'=',33])},
  {say:'Now he gives seven away. But he only has three ones.',pic:show(3,3,[33,'−',7])},
  {say:'How can he give away seven ones?',pic:show(3,3,[33,'−',7]),ask:{options:['Open one ten','Use only three'],ok:0,no:{1:'He needs to give seven. Three is not enough.'}}},
  {say:'He opens a ten into ten ones. Now he has thirteen ones.',pic:show(3,3,[33,'−',7]),then:show(2,13,[33,'−',7])},
  {say:'Give away seven. Twenty-six left. Tens and ones can always swap!',pic:show(2,13,[33,'−',7]),then:show(2,6,[33,'−',7,'=',26])},
 ]},
};
export default lesson;
